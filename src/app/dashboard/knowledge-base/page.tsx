"use client";

import { useState, useEffect, useCallback } from "react";

interface KnowledgeItem {
  id: string;
  title: string;
  type: string;
  status: string;
  sourceUrl?: string;
  createdAt: string;
}

export default function KnowledgeBasePage() {
  const [items, setItems] = useState<KnowledgeItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [showUpload, setShowUpload] = useState(false);
  const [uploadType, setUploadType] = useState<"file" | "url" | "text">("file");
  const [urlInput, setUrlInput] = useState("");
  const [textInput, setTextInput] = useState("");
  const [textTitle, setTextTitle] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const fetchItems = useCallback(() => {
    fetch("/api/knowledge")
      .then((res) => res.json())
      .then((data) => {
        setItems(data.items || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  useEffect(() => {
    fetchItems();
  }, [fetchItems]);

  const handleAddUrl = async () => {
    if (!urlInput.trim()) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/knowledge", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: urlInput, type: "url", content: urlInput, sourceUrl: urlInput }),
      });
      if (res.ok) {
        setUrlInput("");
        fetchItems();
      }
    } catch { /* ignore */ }
    setSubmitting(false);
  };

  const handleAddText = async () => {
    if (!textTitle.trim() || !textInput.trim()) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/knowledge", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: textTitle, type: "text", content: textInput }),
      });
      if (res.ok) {
        setTextTitle("");
        setTextInput("");
        fetchItems();
      }
    } catch { /* ignore */ }
    setSubmitting(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Knowledge Base</h1>
          <p className="text-gray-500 text-sm mt-1">
            Train your AI agent with your business data
          </p>
        </div>
        <button
          onClick={() => setShowUpload(!showUpload)}
          className="gradient-bg text-white px-4 py-2 rounded-xl text-sm font-semibold hover:opacity-90 transition shadow-lg shadow-brand-500/25"
        >
          + Add Source
        </button>
      </div>

      {/* Upload Panel */}
      {showUpload && (
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6">
          <div className="flex gap-2 mb-6">
            {(["file", "url", "text"] as const).map((type) => (
              <button
                key={type}
                onClick={() => setUploadType(type)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                  uploadType === type
                    ? "bg-brand-100 text-brand-700"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
              >
                {type === "file"
                  ? "📄 Upload File"
                  : type === "url"
                  ? "🔗 Website URL"
                  : "📝 Paste Text"}
              </button>
            ))}
          </div>

          {uploadType === "file" && (
            <div className="border-2 border-dashed border-gray-300 rounded-xl p-12 text-center hover:border-brand-400 transition">
              <svg
                className="w-12 h-12 text-gray-400 mx-auto mb-4"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={1}
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 16.5V9.75m0 0l3 3m-3-3l-3 3M6.75 19.5a4.5 4.5 0 01-1.41-8.775 5.25 5.25 0 0110.233-2.33 3 3 0 013.758 3.848A3.752 3.752 0 0118 19.5H6.75z"
                />
              </svg>
              <p className="text-gray-600 font-medium">
                Drop your files here, or{" "}
                <span className="text-brand-600 cursor-pointer">browse</span>
              </p>
              <p className="text-sm text-gray-400 mt-1">
                PDF, DOCX, TXT — Max 50MB
              </p>
            </div>
          )}

          {uploadType === "url" && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Website URL
                </label>
                <div className="flex gap-2">
                  <input
                    type="url"
                    value={urlInput}
                    onChange={(e) => setUrlInput(e.target.value)}
                    placeholder="https://your-website.com/docs"
                    className="flex-1 px-4 py-2.5 rounded-xl border border-gray-300 focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 outline-none transition text-sm"
                  />
                  <button
                    onClick={handleAddUrl}
                    disabled={submitting}
                    className="gradient-bg text-white px-6 py-2.5 rounded-xl text-sm font-semibold hover:opacity-90 transition disabled:opacity-50"
                  >
                    {submitting ? "Adding..." : "Crawl"}
                  </button>
                </div>
                <p className="text-xs text-gray-400 mt-1">
                  We will crawl the page and all linked pages automatically
                </p>
              </div>
            </div>
          )}

          {uploadType === "text" && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Title
                </label>
                <input
                  type="text"
                  value={textTitle}
                  onChange={(e) => setTextTitle(e.target.value)}
                  placeholder="e.g., Return Policy"
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-300 focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 outline-none transition text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Content
                </label>
                <textarea
                  value={textInput}
                  onChange={(e) => setTextInput(e.target.value)}
                  rows={8}
                  placeholder="Paste your FAQ, policies, documentation here..."
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-300 focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 outline-none transition text-sm resize-none"
                />
              </div>
              <button
                onClick={handleAddText}
                disabled={submitting}
                className="gradient-bg text-white px-6 py-2.5 rounded-xl text-sm font-semibold hover:opacity-90 transition disabled:opacity-50"
              >
                {submitting ? "Adding..." : "Add to Knowledge Base"}
              </button>
            </div>
          )}
        </div>
      )}

      {/* Knowledge Base Items */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm">
        <div className="p-5 border-b border-gray-100">
          <h2 className="text-lg font-semibold text-gray-900">
            Sources ({items.length})
          </h2>
        </div>
        {loading ? (
          <div className="p-8 text-center">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-brand-600 mx-auto" />
          </div>
        ) : items.length === 0 ? (
          <div className="p-8 text-center text-sm text-gray-400">
            No knowledge sources yet. Add your first source above!
          </div>
        ) : (
        <div className="divide-y divide-gray-50">
          {items.map((item) => (
            <div
              key={item.id}
              className="px-5 py-4 flex items-center justify-between hover:bg-gray-50 transition"
            >
              <div className="flex items-center gap-4">
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center text-lg ${
                    item.type === "pdf"
                      ? "bg-red-100"
                      : item.type === "url"
                      ? "bg-blue-100"
                      : "bg-green-100"
                  }`}
                >
                  {item.type === "pdf"
                    ? "📄"
                    : item.type === "url"
                    ? "🔗"
                    : "📝"}
                </div>
                <div>
                  <div className="text-sm font-medium text-gray-900">
                    {item.title}
                  </div>
                  <div className="text-xs text-gray-500">
                    Added {new Date(item.createdAt).toLocaleDateString()}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span
                  className={`text-xs px-2.5 py-1 rounded-full font-medium ${
                    item.status === "processed"
                      ? "bg-green-100 text-green-700"
                      : item.status === "processing"
                      ? "bg-yellow-100 text-yellow-700"
                      : "bg-red-100 text-red-700"
                  }`}
                >
                  {item.status}
                </span>
              </div>
            </div>
          ))}
        </div>
        )}
      </div>
    </div>
  );
}
