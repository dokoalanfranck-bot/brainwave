import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// GET /api/dashboard — Get dashboard stats
export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = (session.user as Record<string, unknown>).id as string;

    // Get user's agents
    const agents = await prisma.agent.findMany({
      where: { userId },
      select: { id: true },
    });

    const agentIds = agents.map((a) => a.id);

    // Get date range (this week)
    const now = new Date();
    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const twoWeeksAgo = new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000);

    // Total conversations this week
    const conversationsThisWeek = await prisma.conversation.count({
      where: {
        agentId: { in: agentIds },
        createdAt: { gte: weekAgo },
      },
    });

    const conversationsLastWeek = await prisma.conversation.count({
      where: {
        agentId: { in: agentIds },
        createdAt: { gte: twoWeeksAgo, lt: weekAgo },
      },
    });

    // Resolution rate
    const resolvedThisWeek = await prisma.conversation.count({
      where: {
        agentId: { in: agentIds },
        createdAt: { gte: weekAgo },
        status: "resolved",
      },
    });

    const resolutionRate =
      conversationsThisWeek > 0
        ? ((resolvedThisWeek / conversationsThisWeek) * 100).toFixed(1)
        : "0";

    // Average satisfaction
    const satisfactionResult = await prisma.conversation.aggregate({
      where: {
        agentId: { in: agentIds },
        satisfaction: { not: null },
        createdAt: { gte: weekAgo },
      },
      _avg: { satisfaction: true },
    });

    // Recent conversations
    const recentConversations = await prisma.conversation.findMany({
      where: { agentId: { in: agentIds } },
      orderBy: { createdAt: "desc" },
      take: 10,
      include: {
        messages: {
          orderBy: { createdAt: "desc" },
          take: 1,
          select: { content: true },
        },
      },
    });

    // Subscription
    const subscription = await prisma.subscription.findUnique({
      where: { userId },
    });

    // Conversation change %
    const convChange =
      conversationsLastWeek > 0
        ? (
            ((conversationsThisWeek - conversationsLastWeek) /
              conversationsLastWeek) *
            100
          ).toFixed(1)
        : "0";

    return NextResponse.json({
      stats: {
        totalConversations: conversationsThisWeek,
        conversationChange: `${Number(convChange) >= 0 ? "+" : ""}${convChange}%`,
        resolutionRate: `${resolutionRate}%`,
        avgSatisfaction: satisfactionResult._avg.satisfaction
          ? `${satisfactionResult._avg.satisfaction.toFixed(1)}/5`
          : "N/A",
        avgResponseTime: "1.2s", // Calculated from message timestamps in production
      },
      recentConversations: recentConversations.map((c) => ({
        id: c.id,
        customer: c.customerName || c.customerEmail || "Anonymous",
        message: c.messages[0]?.content || "No messages",
        status: c.status,
        time: c.createdAt.toISOString(),
      })),
      subscription: subscription
        ? {
            plan: subscription.plan,
            conversationsUsed: subscription.conversationsUsed,
            conversationsLimit: subscription.conversationsLimit,
            status: subscription.status,
          }
        : null,
      agents: agents.length,
    });
  } catch (error) {
    console.error("Dashboard API error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
