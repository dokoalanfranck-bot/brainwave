import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export interface ChatContext {
  agentName: string;
  agentTone: string;
  agentInstructions: string | null;
  knowledgeContext: string;
  conversationHistory: { role: "user" | "assistant"; content: string }[];
}

export async function generateAIResponse(
  userMessage: string,
  context: ChatContext
): Promise<string> {
  const toneInstructions = {
    professional:
      "You are professional, clear, and concise. Use proper grammar and structured answers.",
    friendly:
      "You are warm, friendly, and approachable. Use a conversational tone with occasional emoji.",
    casual:
      "You are casual and relaxed. Keep answers short and use simple language.",
  };

  const systemPrompt = `You are ${context.agentName}, an AI customer support agent.

${toneInstructions[context.agentTone as keyof typeof toneInstructions] || toneInstructions.professional}

${context.agentInstructions ? `Additional instructions from the business:\n${context.agentInstructions}\n` : ""}

IMPORTANT RULES:
- Only answer based on the knowledge base provided below.
- If the answer is not in the knowledge base, say you don't have that information and offer to connect the customer with a human agent.
- Never make up information or provide inaccurate answers.
- Keep responses concise but complete.
- If the customer seems frustrated or asks for a human, suggest escalation.
- Use markdown formatting for structured answers (bold, lists, etc).

KNOWLEDGE BASE:
${context.knowledgeContext || "No knowledge base content has been uploaded yet. Let the customer know you're still being set up and offer to connect them with a human agent."}`;

  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: systemPrompt },
        ...context.conversationHistory.slice(-10), // Last 10 messages for context
        { role: "user", content: userMessage },
      ],
      max_tokens: 500,
      temperature: 0.3, // Low temp for accurate support answers
    });

    return (
      response.choices[0]?.message?.content ||
      "I'm sorry, I encountered an error. Let me connect you with a human agent."
    );
  } catch (error) {
    console.error("OpenAI API error:", error);
    throw new Error("Failed to generate AI response");
  }
}

export function estimateTokenCount(text: string): number {
  // Rough estimation: ~4 chars per token
  return Math.ceil(text.length / 4);
}
