"use client";

import { useState, useEffect, useCallback } from "react";

interface Conversation {
  id: string;
  customer: string;
  email: string | null;
  lastMessage: string;
  status: string;
  messageCount: number;
  lastMessageTime: string;
  satisfaction: number | null;
}

interface Message {
  id: string;
  role: string;
  content: string;
  createdAt: string;
}

function timeAgo(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

export default function ConversationsPage() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedConv, setSelectedConv] = useState<string | null>(null);
  const [selectedConvData, setSelectedConvData] = useState<{ customer: string; email: string | null; status: string } | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [filter, setFilter] = useState<"all" | "active" | "resolved" | "escalated">("all");
  const [loading, setLoading] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);

  const fetchConversations = useCallback(() => {
    const params = new URLSearchParams();
    if (filter !== "all") params.set("status", filter);
    
    fetch(`/api/conversations?${params.toString()}`)
      .then((res) => res.json())
      .then((data) => {
        setConversations(data.conversations || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [filter]);

  useEffect(() => {
    fetchConversations();
  }, [fetchConversations]);

  const handleSelectConv = async (id: string) => {
    setSelectedConv(id);
    setLoadingMessages(true);
    try {
      const res = await fetch(`/api/conversations/${id}/messages`);
      const data = await res.json();
      setMessages(data.messages || []);
      setSelectedConvData(data.conversation || null);
    } catch {
      setMessages([]);
    }
    setLoadingMessages(false);
  };

  const initials = (name: string) =>
    name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Conversations</h1>
        <p className="text-gray-500 text-sm mt-1">
          View and manage all customer conversations
        </p>
      </div>

      <div className="flex gap-6 h-[calc(100vh-220px)]">
        {/* Conversation list */}
        <div className="w-96 bg-white rounded-2xl border border-gray-100 shadow-sm flex flex-col">
          <div className="p-4 border-b border-gray-100 space-y-3">
            <input
              type="text"
              placeholder="Search conversations..."
              className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm focus:border-brand-500 focus:ring-1 focus:ring-brand-500/20 outline-none"
            />
            <div className="flex gap-1">
              {(["all", "active", "resolved", "escalated"] as const).map(
                (f) => (
                  <button
                    key={f}
                    onClick={() => setFilter(f)}
                    className={`px-3 py-1 rounded-lg text-xs font-medium transition ${
                      filter === f
                        ? "bg-brand-100 text-brand-700"
                        : "text-gray-500 hover:bg-gray-100"
                    }`}
                  >
                    {f.charAt(0).toUpperCase() + f.slice(1)}
                  </button>
                )
              )}
            </div>
          </div>
          <div className="flex-1 overflow-y-auto divide-y divide-gray-50">
            {loading ? (
              <div className="p-8 flex justify-center">
                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-brand-600" />
              </div>
            ) : conversations.length === 0 ? (
              <div className="p-8 text-center text-sm text-gray-400">
                No conversations yet
              </div>
            ) : (
              conversations.map((conv) => (
                <button
                  key={conv.id}
                  onClick={() => handleSelectConv(conv.id)}
                  className={`w-full text-left px-4 py-3 hover:bg-gray-50 transition ${
                    selectedConv === conv.id ? "bg-brand-50" : ""
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-gray-900">
                      {conv.customer}
                    </span>
                    <span className="text-xs text-gray-400">
                      {timeAgo(conv.lastMessageTime)}
                    </span>
                  </div>
                  <div className="text-xs text-gray-500 truncate mt-0.5">
                    {conv.lastMessage}
                  </div>
                  <div className="flex items-center gap-2 mt-1">
                    <span
                      className={`text-xs px-1.5 py-0.5 rounded font-medium ${
                        conv.status === "resolved"
                          ? "bg-green-100 text-green-700"
                          : conv.status === "active"
                          ? "bg-blue-100 text-blue-700"
                          : "bg-orange-100 text-orange-700"
                      }`}
                    >
                      {conv.status}
                    </span>
                    <span className="text-xs text-gray-400">
                      {conv.messageCount} messages
                    </span>
                  </div>
                </button>
              ))
            )}
          </div>
        </div>

        {/* Chat view */}
        <div className="flex-1 bg-white rounded-2xl border border-gray-100 shadow-sm flex flex-col">
          {selectedConv && selectedConvData ? (
            <>
              <div className="p-4 border-b border-gray-100 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-brand-100 flex items-center justify-center text-brand-700 font-bold text-sm">
                    {initials(selectedConvData.customer)}
                  </div>
                  <div>
                    <div className="font-semibold text-gray-900">
                      {selectedConvData.customer}
                    </div>
                    <div className="text-xs text-gray-500">
                      {selectedConvData.email || "No email"}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span
                    className={`text-xs px-2.5 py-1 rounded-full font-medium ${
                      selectedConvData.status === "resolved"
                        ? "bg-green-100 text-green-700"
                        : selectedConvData.status === "active"
                        ? "bg-blue-100 text-blue-700"
                        : "bg-orange-100 text-orange-700"
                    }`}
                  >
                    {selectedConvData.status.charAt(0).toUpperCase() + selectedConvData.status.slice(1)}
                  </span>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {loadingMessages ? (
                  <div className="flex justify-center py-8">
                    <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-brand-600" />
                  </div>
                ) : (
                  messages.map((msg) => (
                    <div
                      key={msg.id}
                      className={`flex gap-3 ${
                        msg.role === "assistant" ? "justify-end" : ""
                      }`}
                    >
                      {msg.role === "user" && (
                        <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center text-xs font-bold text-gray-600 flex-shrink-0">
                          {initials(selectedConvData.customer)}
                        </div>
                      )}
                      <div
                        className={`max-w-md px-4 py-3 rounded-2xl text-sm ${
                          msg.role === "assistant"
                            ? "bg-brand-600 text-white"
                            : "bg-gray-100 text-gray-900"
                        }`}
                      >
                        <div className="whitespace-pre-wrap">{msg.content}</div>
                        <div
                          className={`text-xs mt-1 ${
                            msg.role === "assistant"
                              ? "text-white/60"
                              : "text-gray-400"
                          }`}
                        >
                          {new Date(msg.createdAt).toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </div>
                      </div>
                      {msg.role === "assistant" && (
                        <div className="w-8 h-8 rounded-full gradient-bg flex items-center justify-center flex-shrink-0">
                          <svg
                            className="w-4 h-4 text-white"
                            fill="none"
                            viewBox="0 0 24 24"
                            strokeWidth={2}
                            stroke="currentColor"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09z"
                            />
                          </svg>
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center text-gray-400">
              Select a conversation to view
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
