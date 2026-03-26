import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// GET /api/analytics — Get analytics data for the current user
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = (session.user as Record<string, unknown>).id as string;
    const { searchParams } = new URL(request.url);
    const period = searchParams.get("period") || "30"; // days
    const days = Math.min(parseInt(period), 90);

    const agents = await prisma.agent.findMany({
      where: { userId },
      select: { id: true },
    });
    const agentIds = agents.map((a) => a.id);

    const now = new Date();
    const periodStart = new Date(now.getTime() - days * 24 * 60 * 60 * 1000);
    const prevPeriodStart = new Date(
      periodStart.getTime() - days * 24 * 60 * 60 * 1000
    );

    // Current period metrics
    const [
      totalConversations,
      resolvedConversations,
      escalatedConversations,
      prevTotalConversations,
      prevEscalatedConversations,
      satisfactionData,
      prevSatisfactionData,
    ] = await Promise.all([
      prisma.conversation.count({
        where: { agentId: { in: agentIds }, createdAt: { gte: periodStart } },
      }),
      prisma.conversation.count({
        where: {
          agentId: { in: agentIds },
          createdAt: { gte: periodStart },
          status: "resolved",
        },
      }),
      prisma.conversation.count({
        where: {
          agentId: { in: agentIds },
          createdAt: { gte: periodStart },
          status: "escalated",
        },
      }),
      prisma.conversation.count({
        where: {
          agentId: { in: agentIds },
          createdAt: { gte: prevPeriodStart, lt: periodStart },
        },
      }),
      prisma.conversation.count({
        where: {
          agentId: { in: agentIds },
          createdAt: { gte: prevPeriodStart, lt: periodStart },
          status: "escalated",
        },
      }),
      prisma.conversation.aggregate({
        where: {
          agentId: { in: agentIds },
          createdAt: { gte: periodStart },
          satisfaction: { not: null },
        },
        _avg: { satisfaction: true },
        _count: true,
      }),
      prisma.conversation.aggregate({
        where: {
          agentId: { in: agentIds },
          createdAt: { gte: prevPeriodStart, lt: periodStart },
          satisfaction: { not: null },
        },
        _avg: { satisfaction: true },
      }),
    ]);

    // Conversation change %
    const convChange =
      prevTotalConversations > 0
        ? Math.round(
            ((totalConversations - prevTotalConversations) /
              prevTotalConversations) *
              100
          )
        : 0;

    const resolutionRate =
      totalConversations > 0
        ? ((resolvedConversations / totalConversations) * 100).toFixed(1)
        : "0";

    const escalationChange =
      prevEscalatedConversations > 0
        ? Math.round(
            ((escalatedConversations - prevEscalatedConversations) /
              prevEscalatedConversations) *
              100
          )
        : 0;

    const avgSat = satisfactionData._avg.satisfaction || 0;
    const prevAvgSat = prevSatisfactionData._avg.satisfaction || 0;
    const satChange = (avgSat - prevAvgSat).toFixed(1);

    // Daily conversation counts for chart
    const dailyData: { date: string; count: number }[] = [];
    for (let i = days - 1; i >= 0; i--) {
      const dayStart = new Date(now.getTime() - (i + 1) * 24 * 60 * 60 * 1000);
      const dayEnd = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
      const count = await prisma.conversation.count({
        where: {
          agentId: { in: agentIds },
          createdAt: { gte: dayStart, lt: dayEnd },
        },
      });
      dailyData.push({
        date: dayStart.toISOString().split("T")[0],
        count,
      });
    }

    // Top questions (first user messages)
    const recentMessages = await prisma.message.findMany({
      where: {
        role: "user",
        conversation: {
          agentId: { in: agentIds },
          createdAt: { gte: periodStart },
        },
      },
      orderBy: { createdAt: "asc" },
      distinct: ["conversationId"],
      select: { content: true },
      take: 500,
    });

    // Simple frequency analysis of first messages
    const questionCounts: Record<string, number> = {};
    for (const msg of recentMessages) {
      // Normalize: lowercase, trim, take first 80 chars
      const normalized = msg.content.toLowerCase().trim().slice(0, 80);
      questionCounts[normalized] = (questionCounts[normalized] || 0) + 1;
    }

    const topQuestions = Object.entries(questionCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 7)
      .map(([question, count]) => ({ question, count }));

    // Satisfaction distribution
    const satisfactionDist = await Promise.all(
      [5, 4, 3, 2, 1].map(async (stars) => {
        const count = await prisma.conversation.count({
          where: {
            agentId: { in: agentIds },
            createdAt: { gte: periodStart },
            satisfaction: stars,
          },
        });
        return { stars, count };
      })
    );

    const totalRated = satisfactionDist.reduce((sum, d) => sum + d.count, 0);
    const satDistribution = satisfactionDist.map((d) => ({
      stars: d.stars,
      count: d.count,
      pct: totalRated > 0 ? Math.round((d.count / totalRated) * 100) : 0,
    }));

    return NextResponse.json({
      metrics: {
        totalConversations,
        convChange: `${convChange >= 0 ? "+" : ""}${convChange}%`,
        resolved: resolvedConversations,
        resolutionRate: `${resolutionRate}%`,
        escalated: escalatedConversations,
        escalationChange: `${escalationChange >= 0 ? "+" : ""}${escalationChange}%`,
        avgSatisfaction: avgSat > 0 ? `${avgSat.toFixed(1)}/5` : "N/A",
        satChange: `${Number(satChange) >= 0 ? "+" : ""}${satChange}`,
      },
      dailyData,
      topQuestions,
      satDistribution,
    });
  } catch (error) {
    console.error("Analytics API error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
