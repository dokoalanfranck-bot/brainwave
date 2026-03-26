import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { generateAIResponse, estimateTokenCount } from "@/lib/openai";
import { searchKnowledge } from "@/lib/embeddings";
import { checkRateLimit, getRateLimitHeaders } from "@/lib/rate-limit";
import { sendEscalationEmail } from "@/lib/email";

// CORS headers for widget cross-origin requests
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, X-API-Key",
};

export async function OPTIONS() {
  return NextResponse.json({}, { headers: corsHeaders });
}

// POST /api/chat — Handle incoming chat messages from the widget
export async function POST(request: NextRequest) {
  try {
    // Rate limit by IP
    const ip =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      request.headers.get("x-real-ip") ||
      "unknown";
    const rateLimitResult = checkRateLimit(ip, "chat");

    if (!rateLimitResult.allowed) {
      return NextResponse.json(
        { error: "Too many requests. Please slow down." },
        {
          status: 429,
          headers: {
            ...corsHeaders,
            ...getRateLimitHeaders(rateLimitResult),
          },
        }
      );
    }

    const body = await request.json();
    const { message, agentId, conversationId, customerName, customerEmail } = body;

    if (!message || typeof message !== "string") {
      return NextResponse.json(
        { error: "Message is required" },
        { status: 400, headers: corsHeaders }
      );
    }

    // Prevent oversized messages
    if (message.length > 2000) {
      return NextResponse.json(
        { error: "Message is too long (max 2000 characters)" },
        { status: 400, headers: corsHeaders }
      );
    }

    if (!agentId || typeof agentId !== "string") {
      return NextResponse.json(
        { error: "Agent ID is required" },
        { status: 400, headers: corsHeaders }
      );
    }

    // Validate agent exists and is active
    const agent = await prisma.agent.findUnique({
      where: { id: agentId },
      include: {
        user: {
          include: { subscription: true },
        },
      },
    });

    if (!agent || !agent.isActive) {
      return NextResponse.json(
        { error: "Agent not found or inactive" },
        { status: 404, headers: corsHeaders }
      );
    }

    // Check usage limits
    const subscription = agent.user.subscription;
    if (subscription && subscription.conversationsUsed >= subscription.conversationsLimit) {
      return NextResponse.json(
        { error: "Conversation limit reached. Please upgrade your plan." },
        { status: 429, headers: corsHeaders }
      );
    }

    // Get or create conversation
    let conversation;
    if (conversationId) {
      conversation = await prisma.conversation.findUnique({
        where: { id: conversationId },
        include: { messages: { orderBy: { createdAt: "asc" }, take: 20 } },
      });
    }

    if (!conversation) {
      conversation = await prisma.conversation.create({
        data: {
          agentId,
          customerName: customerName || null,
          customerEmail: customerEmail || null,
          status: "active",
        },
        include: { messages: true },
      });

      // Increment usage counter for new conversations
      if (subscription) {
        await prisma.subscription.update({
          where: { id: subscription.id },
          data: { conversationsUsed: { increment: 1 } },
        });
      }
    }

    // Store user message
    await prisma.message.create({
      data: {
        conversationId: conversation.id,
        role: "user",
        content: message,
        tokenCount: estimateTokenCount(message),
      },
    });

    // Search knowledge base for relevant context
    let knowledgeContext = "";
    try {
      knowledgeContext = await searchKnowledge(agentId, message);
    } catch (err) {
      console.error("Knowledge search failed, continuing without context:", err);
    }

    // Build conversation history
    const conversationHistory = conversation.messages.map((msg) => ({
      role: msg.role as "user" | "assistant",
      content: msg.content,
    }));

    // Generate AI response
    let aiResponse: string;
    try {
      aiResponse = await generateAIResponse(message, {
        agentName: agent.name,
        agentTone: agent.tone,
        agentInstructions: agent.instructions,
        knowledgeContext,
        conversationHistory,
      });
    } catch {
      // Fallback to mock response if OpenAI fails
      aiResponse = generateFallbackResponse(message);
    }

    // Store AI response
    const aiMessage = await prisma.message.create({
      data: {
        conversationId: conversation.id,
        role: "assistant",
        content: aiResponse,
        tokenCount: estimateTokenCount(aiResponse),
      },
    });

    // Detect escalation triggers
    const lowerMsg = message.toLowerCase();
    const escalationPhrases = [
      "talk to a human",
      "speak to someone",
      "real person",
      "agent please",
      "escalate",
      "not helpful",
      "this is useless",
      "talk to support",
      "human agent",
      "speak to a manager",
    ];

    const shouldEscalate = escalationPhrases.some((phrase) =>
      lowerMsg.includes(phrase)
    );

    if (shouldEscalate && agent.escalationEmail) {
      // Mark conversation as escalated
      await prisma.conversation.update({
        where: { id: conversation.id },
        data: { status: "escalated" },
      });

      // Get recent messages for the email
      const recentMsgs = await prisma.message.findMany({
        where: { conversationId: conversation.id },
        orderBy: { createdAt: "desc" },
        take: 10,
      });

      // Send escalation email (non-blocking)
      sendEscalationEmail({
        to: agent.escalationEmail,
        customerName: conversation.customerName,
        customerEmail: conversation.customerEmail,
        conversationId: conversation.id,
        lastMessages: recentMsgs.reverse().map((m) => ({
          role: m.role,
          content: m.content,
        })),
        agentName: agent.name,
      }).catch(console.error);
    }

    return NextResponse.json(
      {
        id: aiMessage.id,
        conversationId: conversation.id,
        message: aiResponse,
        role: "assistant",
        timestamp: aiMessage.createdAt.toISOString(),
      },
      { headers: corsHeaders }
    );
  } catch (error) {
    console.error("Chat API error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500, headers: corsHeaders }
    );
  }
}

function generateFallbackResponse(message: string): string {
  const lower = message.toLowerCase();
  if (lower.includes("password") || lower.includes("reset")) {
    return "To reset your password, go to Settings → Security → Reset Password. If you've forgotten your current password, click 'Forgot Password?' on the login page.";
  }
  if (lower.includes("pricing") || lower.includes("plan") || lower.includes("cost")) {
    return "Please visit our pricing page for the most up-to-date plans and pricing. Would you like me to connect you with someone who can help?";
  }
  return "Thanks for your question! I'm here to help. Could you provide a bit more detail so I can give you the most accurate answer?";
}
