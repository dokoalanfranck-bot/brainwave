"use client";

import { useState, useEffect } from "react";

interface Agent {
  id: string;
  name: string;
  tone: string;
  escalationEmail: string | null;
  instructions: string | null;
  welcomeMessage: string | null;
}

interface Subscription {
  plan: string;
  conversationsUsed: number;
  conversationsLimit: number;
  status: string;
}

export default function SettingsPage() {
  const [agent, setAgent] = useState<Agent | null>(null);
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [agentName, setAgentName] = useState("");
  const [tone, setTone] = useState("professional");
  const [escalationEmail, setEscalationEmail] = useState("");
  const [instructions, setInstructions] = useState("");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [upgrading, setUpgrading] = useState(false);

  useEffect(() => {
    // Fetch agent data
    fetch("/api/agents")
      .then((res) => res.json())
      .then((data) => {
        if (data.agents?.length > 0) {
          const a = data.agents[0];
          setAgent(a);
          setAgentName(a.name || "");
          setTone(a.tone || "professional");
          setEscalationEmail(a.escalationEmail || "");
          setInstructions(a.instructions || "");
        }
      })
      .catch(() => {});

    // Fetch subscription
    fetch("/api/dashboard")
      .then((res) => res.json())
      .then((data) => {
        if (data.subscription) setSubscription(data.subscription);
      })
      .catch(() => {});
  }, []);

  const handleSave = async () => {
    if (!agent) return;
    setSaving(true);
    try {
      const res = await fetch("/api/agents", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          agentId: agent.id,
          name: agentName,
          tone,
          escalationEmail,
          instructions,
        }),
      });
      if (res.ok) {
        setSaved(true);
        setTimeout(() => setSaved(false), 2000);
      }
    } catch { /* ignore */ }
    setSaving(false);
  };

  const handleUpgrade = async (plan: string) => {
    setUpgrading(true);
    try {
      const res = await fetch("/api/billing/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan }),
      });
      const data = await res.json();
      if (data.url) {
        window.location.href = data.url;
      }
    } catch { /* ignore */ }
    setUpgrading(false);
  };

  const planPrices: Record<string, number> = { free: 0, starter: 49, growth: 149, business: 399 };
  const nextPlan = subscription?.plan === "free" ? "starter" : subscription?.plan === "starter" ? "growth" : subscription?.plan === "growth" ? "business" : null;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
        <p className="text-gray-500 text-sm mt-1">
          Configure your AI agent and account
        </p>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {/* AI Agent Settings */}
          <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm space-y-5">
            <h2 className="font-semibold text-gray-900">AI Agent Configuration</h2>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Agent Name
              </label>
              <input
                type="text"
                value={agentName}
                onChange={(e) => setAgentName(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-300 focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 outline-none transition text-sm"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Response Tone
              </label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { value: "professional", label: "Professional", emoji: "👔" },
                  { value: "friendly", label: "Friendly", emoji: "😊" },
                  { value: "casual", label: "Casual", emoji: "✌️" },
                ].map((t) => (
                  <button
                    key={t.value}
                    onClick={() => setTone(t.value)}
                    className={`p-3 rounded-xl text-sm font-medium border transition ${
                      tone === t.value
                        ? "border-brand-500 bg-brand-50 text-brand-700"
                        : "border-gray-200 text-gray-600 hover:bg-gray-50"
                    }`}
                  >
                    <span className="text-lg block mb-1">{t.emoji}</span>
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Escalation Email
              </label>
              <input
                type="email"
                value={escalationEmail}
                onChange={(e) => setEscalationEmail(e.target.value)}
                placeholder="support@company.com"
                className="w-full px-4 py-2.5 rounded-xl border border-gray-300 focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 outline-none transition text-sm"
              />
              <p className="text-xs text-gray-400 mt-1">
                Complex questions will be forwarded to this email
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Custom Instructions
              </label>
              <textarea
                rows={4}
                value={instructions}
                onChange={(e) => setInstructions(e.target.value)}
                placeholder="Always be helpful and accurate. If you're not sure about something, let the customer know and offer to connect them with a human agent."
                className="w-full px-4 py-2.5 rounded-xl border border-gray-300 focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 outline-none transition text-sm resize-none"
              />
            </div>

            <button
              onClick={handleSave}
              disabled={saving}
              className="gradient-bg text-white px-6 py-2.5 rounded-xl text-sm font-semibold hover:opacity-90 transition shadow-lg shadow-brand-500/25 disabled:opacity-50"
            >
              {saved ? "✓ Saved!" : saving ? "Saving..." : "Save Changes"}
            </button>
          </div>

          {/* Danger Zone */}
          <div className="bg-white rounded-2xl p-6 border border-red-100 shadow-sm">
            <h2 className="font-semibold text-red-600 mb-2">Danger Zone</h2>
            <p className="text-sm text-gray-500 mb-4">
              Permanently delete your agent and all associated data.
            </p>
            <button className="px-4 py-2 border border-red-300 text-red-600 rounded-xl text-sm font-medium hover:bg-red-50 transition">
              Delete Agent
            </button>
          </div>
        </div>

        {/* Billing sidebar */}
        <div className="space-y-6">
          <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
            <h2 className="font-semibold text-gray-900 mb-4">Current Plan</h2>
            <div className="gradient-bg rounded-xl p-4 text-white mb-4">
              <div className="text-lg font-bold capitalize">
                {subscription?.plan || "Free"}
              </div>
              <div className="text-2xl font-extrabold mt-1">
                ${planPrices[subscription?.plan || "free"] || 0}
                <span className="text-sm font-normal opacity-80">/mo</span>
              </div>
            </div>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between text-gray-600">
                <span>Conversations</span>
                <span className="font-medium">
                  {subscription
                    ? `${subscription.conversationsUsed} / ${subscription.conversationsLimit}`
                    : "0 / 50"}
                </span>
              </div>
              <div className="w-full bg-gray-100 rounded-full h-1.5">
                <div
                  className="bg-brand-600 h-1.5 rounded-full"
                  style={{
                    width: `${subscription ? Math.min((subscription.conversationsUsed / subscription.conversationsLimit) * 100, 100) : 0}%`,
                  }}
                />
              </div>
            </div>
            {nextPlan && (
              <button
                onClick={() => handleUpgrade(nextPlan)}
                disabled={upgrading}
                className="w-full mt-4 gradient-bg text-white py-2.5 rounded-xl text-sm font-semibold hover:opacity-90 transition disabled:opacity-50"
              >
                {upgrading
                  ? "Redirecting..."
                  : `Upgrade to ${nextPlan.charAt(0).toUpperCase() + nextPlan.slice(1)} — $${planPrices[nextPlan]}/mo`}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
