"use client";

import { useState, useEffect } from "react";

interface AnalyticsData {
  metrics: {
    totalConversations: number;
    convChange: string;
    resolved: number;
    resolutionRate: string;
    escalated: number;
    escalationChange: string;
    avgSatisfaction: string;
    satChange: string;
  };
  dailyData: { date: string; count: number }[];
  topQuestions: { question: string; count: number }[];
  satDistribution: { stars: number; count: number; pct: number }[];
}

export default function AnalyticsPage() {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState("30");

  useEffect(() => {
    setLoading(true);
    fetch(`/api/analytics?period=${period}`)
      .then((r) => r.json())
      .then((d) => setData(d))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [period]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand-600"></div>
      </div>
    );
  }

  const metrics = data?.metrics;
  const dailyData = data?.dailyData || [];
  const maxDaily = Math.max(...dailyData.map((d) => d.count), 1);
  const topQuestions = data?.topQuestions || [];
  const maxQ = topQuestions[0]?.count || 1;
  const satDistribution = data?.satDistribution || [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Analytics</h1>
          <p className="text-gray-500 text-sm mt-1">
            Track your AI agent&apos;s performance and impact
          </p>
        </div>
        <select
          value={period}
          onChange={(e) => setPeriod(e.target.value)}
          className="text-sm border border-gray-200 rounded-lg px-3 py-2 bg-white text-gray-700"
        >
          <option value="7">Last 7 days</option>
          <option value="30">Last 30 days</option>
          <option value="90">Last 90 days</option>
        </select>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            label: "Total Conversations",
            value: metrics?.totalConversations.toLocaleString() || "0",
            change: metrics?.convChange || "0%",
            period: "vs previous period",
          },
          {
            label: "Resolved by AI",
            value: metrics?.resolved.toLocaleString() || "0",
            change: metrics?.resolutionRate || "0%",
            period: "resolution rate",
          },
          {
            label: "Escalated to Human",
            value: metrics?.escalated.toLocaleString() || "0",
            change: metrics?.escalationChange || "0%",
            period: "vs previous period",
          },
          {
            label: "Avg. Satisfaction",
            value: metrics?.avgSatisfaction || "N/A",
            change: metrics?.satChange || "0",
            period: "vs previous period",
          },
        ].map((m) => (
          <div
            key={m.label}
            className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm"
          >
            <div className="text-sm text-gray-500">{m.label}</div>
            <div className="text-3xl font-bold text-gray-900 mt-1">
              {m.value}
            </div>
            <div
              className={`text-sm font-medium mt-1 ${
                m.change.startsWith("-") ? "text-red-500" : "text-green-600"
              }`}
            >
              {m.change}{" "}
              <span className="text-gray-400 font-normal">{m.period}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
          <h3 className="font-semibold text-gray-900 mb-4">
            Conversations Over Time
          </h3>
          {dailyData.length === 0 ? (
            <div className="h-64 flex items-center justify-center text-gray-400 text-sm">
              No data for this period
            </div>
          ) : (
            <>
              <div className="h-64 flex items-end gap-1">
                {dailyData.map((d, i) => (
                  <div
                    key={i}
                    className="flex-1 gradient-bg rounded-t opacity-80 hover:opacity-100 transition cursor-pointer group relative"
                    style={{
                      height: `${Math.max((d.count / maxDaily) * 100, 2)}%`,
                    }}
                    title={`${d.date}: ${d.count} conversations`}
                  />
                ))}
              </div>
              <div className="flex justify-between text-xs text-gray-400 mt-2">
                <span>{dailyData[0]?.date}</span>
                {dailyData.length > 2 && (
                  <span>
                    {dailyData[Math.floor(dailyData.length / 2)]?.date}
                  </span>
                )}
                <span>{dailyData[dailyData.length - 1]?.date}</span>
              </div>
            </>
          )}
        </div>

        <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
          <h3 className="font-semibold text-gray-900 mb-4">Top Questions</h3>
          {topQuestions.length === 0 ? (
            <div className="flex items-center justify-center h-48 text-gray-400 text-sm">
              No questions yet
            </div>
          ) : (
            <div className="space-y-3">
              {topQuestions.map((item, i) => (
                <div key={i} className="flex items-center gap-3">
                  <span className="text-xs text-gray-400 w-6 text-right">
                    {i + 1}.
                  </span>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-700 truncate max-w-[80%]">
                        {item.question}
                      </span>
                      <span className="text-xs text-gray-400">
                        {item.count}
                      </span>
                    </div>
                    <div className="w-full bg-gray-100 rounded-full h-1.5 mt-1">
                      <div
                        className="bg-brand-500 h-1.5 rounded-full"
                        style={{
                          width: `${(item.count / maxQ) * 100}%`,
                        }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Satisfaction */}
      <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
        <h3 className="font-semibold text-gray-900 mb-4">
          Customer Satisfaction Distribution
        </h3>
        {satDistribution.every((d) => d.count === 0) ? (
          <div className="h-40 flex items-center justify-center text-gray-400 text-sm">
            No ratings yet
          </div>
        ) : (
          <div className="flex items-end gap-4 h-40">
            {satDistribution.map((item) => (
              <div
                key={item.stars}
                className="flex-1 flex flex-col items-center gap-2"
              >
                <span className="text-sm font-semibold text-gray-900">
                  {item.pct}%
                </span>
                <div
                  className="w-full bg-gray-100 rounded-t-lg relative"
                  style={{ height: "100%" }}
                >
                  <div
                    className="absolute bottom-0 w-full gradient-bg rounded-t-lg transition-all"
                    style={{ height: `${item.pct}%` }}
                  />
                </div>
                <div className="flex items-center gap-0.5">
                  <span className="text-sm font-medium text-gray-600">
                    {item.stars}
                  </span>
                  <svg
                    className="w-3.5 h-3.5 text-yellow-400 fill-current"
                    viewBox="0 0 20 20"
                  >
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                  </svg>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
