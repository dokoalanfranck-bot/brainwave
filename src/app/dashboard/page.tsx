"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

interface DashboardData {
  stats: {
    totalConversations: number;
    conversationChange: string;
    resolutionRate: string;
    avgSatisfaction: string;
    avgResponseTime: string;
  };
  recentConversations: {
    id: string;
    customer: string;
    message: string;
    status: string;
    time: string;
  }[];
  agents: number;
}

function timeAgo(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins} min ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/dashboard")
      .then((res) => res.json())
      .then((d) => {
        setData(d);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const stats = data
    ? [
        {
          label: "Total Conversations",
          value: data.stats.totalConversations.toLocaleString(),
          change: data.stats.conversationChange,
          up: !data.stats.conversationChange.startsWith("-"),
        },
        {
          label: "Resolution Rate",
          value: data.stats.resolutionRate,
          change: "",
          up: true,
        },
        {
          label: "Avg Response Time",
          value: data.stats.avgResponseTime,
          change: "",
          up: true,
        },
        {
          label: "Customer Satisfaction",
          value: data.stats.avgSatisfaction,
          change: "",
          up: true,
        },
      ]
    : [];
  const recentConversations = data?.recentConversations || [];

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand-600" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-500 text-sm mt-1">
            Overview of your AI support agent performance
          </p>
        </div>
        <Link
          href="/dashboard/knowledge-base"
          className="gradient-bg text-white px-4 py-2 rounded-xl text-sm font-semibold hover:opacity-90 transition shadow-lg shadow-brand-500/25"
        >
          + Add Knowledge
        </Link>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm"
          >
            <div className="text-sm text-gray-500">{stat.label}</div>
            <div className="text-3xl font-bold text-gray-900 mt-1">
              {stat.value}
            </div>
            <div
              className={`text-sm mt-1 font-medium ${
                stat.up ? "text-green-600" : "text-red-600"
              }`}
            >
              {stat.change} vs last week
            </div>
          </div>
        ))}
      </div>

      {/* Recent Conversations */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm">
        <div className="p-5 border-b border-gray-100 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-900">
            Recent Conversations
          </h2>
          <Link
            href="/dashboard/conversations"
            className="text-sm text-brand-600 font-medium hover:text-brand-700"
          >
            View all →
          </Link>
        </div>
        <div className="divide-y divide-gray-50">
          {recentConversations.length === 0 ? (
            <div className="px-5 py-8 text-center text-sm text-gray-400">
              No conversations yet. Deploy your widget to get started!
            </div>
          ) : (
            recentConversations.map((conv) => (
              <div
                key={conv.id}
                className="px-5 py-4 flex items-center justify-between hover:bg-gray-50 transition"
              >
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center text-sm font-bold text-gray-600">
                    {conv.customer
                      .split(" ")
                      .map((n) => n[0])
                      .join("")
                      .slice(0, 2)}
                  </div>
                  <div>
                    <div className="text-sm font-medium text-gray-900">
                      {conv.customer}
                    </div>
                    <div className="text-sm text-gray-500 truncate max-w-xs">
                      {conv.message}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span
                    className={`text-xs px-2.5 py-1 rounded-full font-medium ${
                      conv.status === "resolved"
                        ? "bg-green-100 text-green-700"
                        : conv.status === "escalated"
                        ? "bg-orange-100 text-orange-700"
                        : "bg-blue-100 text-blue-700"
                    }`}
                  >
                    {conv.status}
                  </span>
                  <span className="text-xs text-gray-400">
                    {timeAgo(conv.time)}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid md:grid-cols-3 gap-4">
        <Link
          href="/dashboard/knowledge-base"
          className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm hover:shadow-md transition group"
        >
          <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center mb-3 group-hover:bg-blue-600 group-hover:text-white transition">
            <svg
              className="w-5 h-5"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={1.5}
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 4.5v15m7.5-7.5h-15"
              />
            </svg>
          </div>
          <h3 className="font-semibold text-gray-900">Upload Documents</h3>
          <p className="text-sm text-gray-500 mt-1">
            Train your AI with new knowledge
          </p>
        </Link>
        <Link
          href="/dashboard/widget"
          className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm hover:shadow-md transition group"
        >
          <div className="w-10 h-10 rounded-xl bg-purple-100 text-purple-600 flex items-center justify-center mb-3 group-hover:bg-purple-600 group-hover:text-white transition">
            <svg
              className="w-5 h-5"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={1.5}
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M17.25 6.75L22.5 12l-5.25 5.25m-10.5 0L1.5 12l5.25-5.25m7.5-3l-4.5 16.5"
              />
            </svg>
          </div>
          <h3 className="font-semibold text-gray-900">Get Embed Code</h3>
          <p className="text-sm text-gray-500 mt-1">
            Add the chat widget to your site
          </p>
        </Link>
        <Link
          href="/dashboard/analytics"
          className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm hover:shadow-md transition group"
        >
          <div className="w-10 h-10 rounded-xl bg-green-100 text-green-600 flex items-center justify-center mb-3 group-hover:bg-green-600 group-hover:text-white transition">
            <svg
              className="w-5 h-5"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={1.5}
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75z"
              />
            </svg>
          </div>
          <h3 className="font-semibold text-gray-900">View Analytics</h3>
          <p className="text-sm text-gray-500 mt-1">
            See how your AI is performing
          </p>
        </Link>
      </div>
    </div>
  );
}
