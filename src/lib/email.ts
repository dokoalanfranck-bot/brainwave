// Email notification helper for escalation
// Uses a simple HTTP approach compatible with Resend, SendGrid, or any SMTP relay

interface EscalationEmail {
  to: string;
  customerName: string | null;
  customerEmail: string | null;
  conversationId: string;
  lastMessages: { role: string; content: string }[];
  agentName: string;
}

export async function sendEscalationEmail(data: EscalationEmail) {
  const apiKey = process.env.RESEND_API_KEY;
  const fromEmail = process.env.EMAIL_FROM || "noreply@brainwave.ai";

  if (!apiKey) {
    console.warn("RESEND_API_KEY not set — skipping escalation email");
    return false;
  }

  const messageHistory = data.lastMessages
    .map(
      (m) =>
        `${m.role === "user" ? "Customer" : "AI Agent"}: ${m.content}`
    )
    .join("\n\n");

  const customerInfo = data.customerName
    ? `${data.customerName}${data.customerEmail ? ` (${data.customerEmail})` : ""}`
    : data.customerEmail || "Anonymous visitor";

  const html = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto;">
      <div style="background: linear-gradient(135deg, #4f46e5, #7c3aed); padding: 24px; border-radius: 12px 12px 0 0;">
        <h1 style="color: white; margin: 0; font-size: 20px;">⚡ Conversation Escalated</h1>
        <p style="color: rgba(255,255,255,0.8); margin: 8px 0 0; font-size: 14px;">${data.agentName}</p>
      </div>
      <div style="background: #f9fafb; padding: 24px; border: 1px solid #e5e7eb; border-top: none; border-radius: 0 0 12px 12px;">
        <div style="background: white; padding: 16px; border-radius: 8px; border: 1px solid #e5e7eb; margin-bottom: 16px;">
          <p style="margin: 0 0 4px; font-size: 12px; color: #6b7280; text-transform: uppercase; letter-spacing: 0.05em;">Customer</p>
          <p style="margin: 0; font-size: 15px; color: #111827; font-weight: 500;">${customerInfo}</p>
        </div>
        <div style="background: white; padding: 16px; border-radius: 8px; border: 1px solid #e5e7eb;">
          <p style="margin: 0 0 12px; font-size: 12px; color: #6b7280; text-transform: uppercase; letter-spacing: 0.05em;">Conversation History</p>
          ${data.lastMessages
            .map(
              (m) => `
            <div style="margin-bottom: 12px; padding: 10px; border-radius: 8px; background: ${
              m.role === "user" ? "#eff6ff" : "#f3f4f6"
            };">
              <p style="margin: 0 0 4px; font-size: 11px; font-weight: 600; color: ${
                m.role === "user" ? "#3b82f6" : "#6b7280"
              };">${m.role === "user" ? "Customer" : "AI Agent"}</p>
              <p style="margin: 0; font-size: 14px; color: #374151; line-height: 1.5;">${m.content}</p>
            </div>`
            )
            .join("")}
        </div>
        <div style="margin-top: 16px; text-align: center;">
          <p style="font-size: 12px; color: #9ca3af;">Conversation ID: ${data.conversationId}</p>
        </div>
      </div>
    </div>
  `;

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        from: fromEmail,
        to: data.to,
        subject: `[Escalation] ${customerInfo} needs help — ${data.agentName}`,
        html,
        text: `Conversation escalated for ${data.agentName}\n\nCustomer: ${customerInfo}\n\n${messageHistory}`,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("Resend API error:", errorText);
      return false;
    }

    return true;
  } catch (error) {
    console.error("Failed to send escalation email:", error);
    return false;
  }
}
