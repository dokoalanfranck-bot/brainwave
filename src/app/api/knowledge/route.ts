import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { processKnowledgeContent } from "@/lib/embeddings";

// POST /api/knowledge — Upload knowledge base content
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = (session.user as Record<string, unknown>).id as string;
    const body = await request.json();
    const { type, content, title, url, agentId } = body;

    if (!type || !["text", "url", "file"].includes(type)) {
      return NextResponse.json(
        { error: "Valid type (text, url, file) is required" },
        { status: 400 }
      );
    }

    // Get the agent (verify ownership)
    const agent = await prisma.agent.findFirst({
      where: { id: agentId, userId },
    });

    if (!agent) {
      // If no agentId, get the user's first agent
      const defaultAgent = await prisma.agent.findFirst({
        where: { userId },
      });
      if (!defaultAgent) {
        return NextResponse.json(
          { error: "No agent found" },
          { status: 404 }
        );
      }
    }

    const targetAgentId = agent?.id || (await prisma.agent.findFirst({ where: { userId } }))!.id;

    if (type === "text" && (!content || typeof content !== "string")) {
      return NextResponse.json(
        { error: "Content is required for text type" },
        { status: 400 }
      );
    }

    if (type === "url" && (!url || typeof url !== "string")) {
      return NextResponse.json(
        { error: "URL is required for url type" },
        { status: 400 }
      );
    }

    // Create knowledge item
    const knowledgeItem = await prisma.knowledgeItem.create({
      data: {
        agentId: targetAgentId,
        title: title || url || "Untitled",
        type,
        content: type === "text" ? content : null,
        url: type === "url" ? url : null,
        status: "processing",
      },
    });

    // Process content in the background (for text type)
    if (type === "text" && content) {
      // In production, use a job queue (Bull, Inngest, etc.)
      processKnowledgeContent(knowledgeItem.id, content).catch((err) =>
        console.error("Background processing failed:", err)
      );
    }

    // For URL type, we would crawl the URL here
    if (type === "url") {
      // TODO: Implement URL crawler
      // For now, mark as processing
    }

    return NextResponse.json({
      id: knowledgeItem.id,
      type: knowledgeItem.type,
      title: knowledgeItem.title,
      status: knowledgeItem.status,
      createdAt: knowledgeItem.createdAt.toISOString(),
    });
  } catch (error) {
    console.error("Knowledge API error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

// GET /api/knowledge — List all knowledge base items
export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = (session.user as Record<string, unknown>).id as string;

    const items = await prisma.knowledgeItem.findMany({
      where: {
        agent: { userId },
      },
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        title: true,
        type: true,
        status: true,
        pages: true,
        createdAt: true,
      },
    });

    return NextResponse.json({ items });
  } catch (error) {
    console.error("Knowledge GET error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
