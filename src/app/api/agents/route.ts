import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// GET /api/agents — List user's agents
export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = (session.user as Record<string, unknown>).id as string;

    const agents = await prisma.agent.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      include: {
        _count: {
          select: { conversations: true, knowledgeItems: true },
        },
      },
    });

    // Map schema fields to API field names
    const mapped = agents.map((a) => ({
      ...a,
      welcomeMessage: a.greeting,
      primaryColor: a.widgetColor,
      position: a.widgetPosition,
    }));

    return NextResponse.json({ agents: mapped });
  } catch (error) {
    console.error("Agents API error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

// PUT /api/agents — Update an agent
export async function PUT(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = (session.user as Record<string, unknown>).id as string;
    const body = await request.json();
    const { agentId, name, welcomeMessage, tone, instructions, escalationEmail, primaryColor, position } = body;

    if (!agentId) {
      return NextResponse.json({ error: "Agent ID required" }, { status: 400 });
    }

    // Verify ownership
    const agent = await prisma.agent.findFirst({
      where: { id: agentId, userId },
    });

    if (!agent) {
      return NextResponse.json({ error: "Agent not found" }, { status: 404 });
    }

    const updated = await prisma.agent.update({
      where: { id: agentId },
      data: {
        ...(name !== undefined && { name }),
        ...(welcomeMessage !== undefined && { greeting: welcomeMessage }),
        ...(tone !== undefined && { tone }),
        ...(instructions !== undefined && { instructions }),
        ...(escalationEmail !== undefined && { escalationEmail }),
        ...(primaryColor !== undefined && { widgetColor: primaryColor }),
        ...(position !== undefined && { widgetPosition: position }),
      },
    });

    // Map schema fields back to API field names for frontend
    return NextResponse.json({
      agent: {
        ...updated,
        welcomeMessage: updated.greeting,
        primaryColor: updated.widgetColor,
        position: updated.widgetPosition,
      },
    });
  } catch (error) {
    console.error("Update agent error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
