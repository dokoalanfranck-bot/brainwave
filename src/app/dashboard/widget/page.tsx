"use client";

import { useState, useEffect } from "react";

export default function WidgetPage() {
  const [color, setColor] = useState("#4f46e5");
  const [position, setPosition] = useState<"right" | "left">("right");
  const [greeting, setGreeting] = useState(
    "Hi there! 👋 How can I help you today?"
  );
  const [copied, setCopied] = useState(false);
  const [agentId, setAgentId] = useState("YOUR_AGENT_ID");
  const [apiKey, setApiKey] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch("/api/agents")
      .then((res) => res.json())
      .then((data) => {
        if (data.agents?.length > 0) {
          const a = data.agents[0];
          setAgentId(a.id);
          if (a.apiKey) setApiKey(a.apiKey);
          if (a.primaryColor) setColor(a.primaryColor);
          if (a.position) setPosition(a.position);
          if (a.welcomeMessage) setGreeting(a.welcomeMessage);
        }
      })
      .catch(() => {});
  }, []);

  const handleSaveWidget = async () => {
    setSaving(true);
    try {
      await fetch("/api/agents", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          agentId,
          primaryColor: color,
          position,
          welcomeMessage: greeting,
        }),
      });
    } catch { /* ignore */ }
    setSaving(false);
  };

  const embedCode = `<script src="${typeof window !== 'undefined' ? window.location.origin : ''}/widget.js" data-agent-id="${agentId}" data-color="${color}" data-position="${position}"></script>`;

  const handleCopy = () => {
    navigator.clipboard.writeText(embedCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Widget Setup</h1>
        <p className="text-gray-500 text-sm mt-1">
          Customize and install your chat widget
        </p>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Configuration */}
        <div className="space-y-6">
          <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm space-y-5">
            <h2 className="font-semibold text-gray-900">Appearance</h2>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Brand Color
              </label>
              <div className="flex items-center gap-3">
                <input
                  type="color"
                  value={color}
                  onChange={(e) => setColor(e.target.value)}
                  className="w-10 h-10 rounded-lg cursor-pointer border-0"
                />
                <input
                  type="text"
                  value={color}
                  onChange={(e) => setColor(e.target.value)}
                  className="w-28 px-3 py-2 rounded-lg border border-gray-300 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Position
              </label>
              <div className="flex gap-2">
                <button
                  onClick={() => setPosition("right")}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                    position === "right"
                      ? "bg-brand-100 text-brand-700"
                      : "bg-gray-100 text-gray-600"
                  }`}
                >
                  Bottom Right
                </button>
                <button
                  onClick={() => setPosition("left")}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                    position === "left"
                      ? "bg-brand-100 text-brand-700"
                      : "bg-gray-100 text-gray-600"
                  }`}
                >
                  Bottom Left
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Welcome Message
              </label>
              <textarea
                value={greeting}
                onChange={(e) => setGreeting(e.target.value)}
                rows={2}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-300 focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 outline-none transition text-sm resize-none"
              />
            </div>
          </div>

          {/* API Key & Embed Code */}
          <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm space-y-5">
            <div>
              <h2 className="font-semibold text-gray-900 mb-3">API Key</h2>
              <p className="text-sm text-gray-500 mb-2">
                Keep this key secret. It authenticates your widget.
              </p>
              <div className="flex items-center gap-2">
                <code className="flex-1 bg-gray-100 rounded-lg px-4 py-2.5 text-sm text-gray-700 font-mono truncate">
                  {apiKey || "Loading..."}
                </code>
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(apiKey);
                  }}
                  className="px-3 py-2.5 bg-gray-200 text-gray-600 rounded-lg text-xs font-medium hover:bg-gray-300 transition"
                >
                  Copy
                </button>
              </div>
            </div>

            <div>
              <h2 className="font-semibold text-gray-900 mb-3">
                Installation Code
              </h2>
              <p className="text-sm text-gray-500 mb-3">
                Paste this code before the closing{" "}
                <code className="bg-gray-100 px-1 rounded">&lt;/body&gt;</code>{" "}
                tag of your website.
              </p>
            <div className="relative">
              <pre className="bg-gray-900 text-gray-300 rounded-xl p-4 text-sm overflow-x-auto">
                <code>{embedCode}</code>
              </pre>
              <button
                onClick={handleCopy}
                className="absolute top-2 right-2 px-3 py-1.5 bg-gray-700 text-gray-200 rounded-lg text-xs font-medium hover:bg-gray-600 transition"
              >
                {copied ? "Copied!" : "Copy"}
              </button>
            </div>
            </div>
          </div>

          {/* Save Button */}
          <button
            onClick={handleSaveWidget}
            disabled={saving}
            className="w-full py-3 gradient-bg text-white rounded-xl font-semibold hover:opacity-90 transition disabled:opacity-50"
          >
            {saving ? "Saving..." : "Save Widget Settings"}
          </button>
        </div>

        {/* Preview */}
        <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
          <h2 className="font-semibold text-gray-900 mb-4">Preview</h2>
          <div className="relative bg-gray-100 rounded-xl h-[500px] overflow-hidden">
            {/* Mock website */}
            <div className="p-6">
              <div className="w-32 h-4 bg-gray-300 rounded mb-3" />
              <div className="w-full h-3 bg-gray-200 rounded mb-2" />
              <div className="w-full h-3 bg-gray-200 rounded mb-2" />
              <div className="w-3/4 h-3 bg-gray-200 rounded mb-6" />
              <div className="w-48 h-3 bg-gray-300 rounded mb-3" />
              <div className="w-full h-3 bg-gray-200 rounded mb-2" />
              <div className="w-full h-3 bg-gray-200 rounded" />
            </div>

            {/* Chat widget */}
            <div
              className={`absolute bottom-4 ${
                position === "right" ? "right-4" : "left-4"
              }`}
            >
              {/* Chat window */}
              <div className="w-80 bg-white rounded-2xl shadow-2xl border border-gray-200 overflow-hidden mb-3">
                <div
                  className="p-4 text-white"
                  style={{ backgroundColor: color }}
                >
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center">
                      <svg
                        className="w-4 h-4"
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
                    <div>
                      <div className="font-semibold text-sm">Brainwave AI</div>
                      <div className="text-xs opacity-80">Online</div>
                    </div>
                  </div>
                </div>
                <div className="p-4 space-y-3 h-48">
                  <div className="flex gap-2">
                    <div
                      className="w-6 h-6 rounded-full flex-shrink-0 flex items-center justify-center"
                      style={{ backgroundColor: color }}
                    >
                      <svg
                        className="w-3 h-3 text-white"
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
                    <div className="bg-gray-100 rounded-xl px-3 py-2 text-sm text-gray-700 max-w-[85%]">
                      {greeting}
                    </div>
                  </div>
                </div>
                <div className="p-3 border-t border-gray-100">
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      placeholder="Type your message..."
                      className="flex-1 px-3 py-2 bg-gray-50 rounded-lg text-sm border-0 outline-none"
                      readOnly
                    />
                    <button
                      className="p-2 rounded-lg text-white"
                      style={{ backgroundColor: color }}
                    >
                      <svg
                        className="w-4 h-4"
                        fill="none"
                        viewBox="0 0 24 24"
                        strokeWidth={2}
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M6 12L3.269 3.126A59.768 59.768 0 0121.485 12 59.77 59.77 0 013.27 20.876L5.999 12zm0 0h7.5"
                        />
                      </svg>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
