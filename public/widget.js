// Brainwave AI — Embeddable Chat Widget
// Usage: <script src="https://cdn.brainwave.ai/widget.js" data-agent-id="YOUR_ID"></script>

(function () {
  "use strict";

  const script = document.currentScript;
  const agentId = script?.getAttribute("data-agent-id") || "";
  const color = script?.getAttribute("data-color") || "#4f46e5";
  const position = script?.getAttribute("data-position") || "right";
  const API_URL =
    script?.getAttribute("data-api-url") || "https://app.brainwave.ai/api/chat";

  if (!agentId) {
    console.warn("Brainwave AI: Missing data-agent-id attribute");
    return;
  }

  let conversationId = null;
  let isOpen = false;
  let messages = [];

  // Create styles
  const style = document.createElement("style");
  style.textContent = `
    #bw-widget * { box-sizing: border-box; margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; }
    #bw-widget { position: fixed; bottom: 20px; ${position}: 20px; z-index: 99999; }
    
    #bw-toggle {
      width: 56px; height: 56px; border-radius: 50%; background: ${color};
      border: none; cursor: pointer; display: flex; align-items: center; justify-content: center;
      box-shadow: 0 4px 20px rgba(0,0,0,0.15); transition: transform 0.2s, box-shadow 0.2s;
    }
    #bw-toggle:hover { transform: scale(1.05); box-shadow: 0 6px 25px rgba(0,0,0,0.2); }
    #bw-toggle svg { width: 24px; height: 24px; fill: white; }
    
    #bw-chat {
      position: absolute; bottom: 70px; ${position}: 0;
      width: 380px; max-height: 550px; background: white; border-radius: 16px;
      box-shadow: 0 10px 40px rgba(0,0,0,0.15); overflow: hidden;
      display: none; flex-direction: column; animation: bw-slide-up 0.3s ease;
    }
    #bw-chat.bw-open { display: flex; }
    
    @keyframes bw-slide-up {
      from { opacity: 0; transform: translateY(10px); }
      to { opacity: 1; transform: translateY(0); }
    }
    
    #bw-header {
      background: ${color}; padding: 16px; color: white; display: flex; align-items: center; gap: 10px;
    }
    #bw-header-avatar {
      width: 36px; height: 36px; border-radius: 50%; background: rgba(255,255,255,0.2);
      display: flex; align-items: center; justify-content: center;
    }
    #bw-header-info h3 { font-size: 14px; font-weight: 600; }
    #bw-header-info p { font-size: 11px; opacity: 0.8; }
    
    #bw-messages {
      flex: 1; overflow-y: auto; padding: 16px; display: flex; flex-direction: column; gap: 12px;
      max-height: 380px; min-height: 200px;
    }
    
    .bw-msg { max-width: 85%; padding: 10px 14px; border-radius: 14px; font-size: 13px; line-height: 1.5; word-wrap: break-word; }
    .bw-msg-ai { background: #f3f4f6; color: #111827; align-self: flex-start; border-bottom-left-radius: 4px; }
    .bw-msg-user { background: ${color}; color: white; align-self: flex-end; border-bottom-right-radius: 4px; }
    .bw-msg-typing { background: #f3f4f6; color: #9ca3af; align-self: flex-start; border-bottom-left-radius: 4px; }
    
    #bw-input-area {
      padding: 12px; border-top: 1px solid #f3f4f6; display: flex; gap: 8px; align-items: center;
    }
    #bw-input {
      flex: 1; border: 1px solid #e5e7eb; border-radius: 10px; padding: 8px 12px;
      font-size: 13px; outline: none; transition: border-color 0.2s;
    }
    #bw-input:focus { border-color: ${color}; }
    #bw-send {
      width: 36px; height: 36px; border-radius: 10px; background: ${color};
      border: none; cursor: pointer; display: flex; align-items: center; justify-content: center;
      transition: opacity 0.2s;
    }
    #bw-send:hover { opacity: 0.9; }
    #bw-send svg { width: 16px; height: 16px; fill: white; }

    #bw-powered { text-align: center; padding: 6px; font-size: 10px; color: #9ca3af; }
    #bw-powered a { color: #6366f1; text-decoration: none; font-weight: 600; }
  `;
  document.head.appendChild(style);

  // Create widget HTML
  const widget = document.createElement("div");
  widget.id = "bw-widget";
  widget.innerHTML = `
    <div id="bw-chat">
      <div id="bw-header">
        <div id="bw-header-avatar">
          <svg viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2">
            <path d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09z"/>
          </svg>
        </div>
        <div id="bw-header-info">
          <h3>Brainwave AI</h3>
          <p>Usually replies instantly</p>
        </div>
      </div>
      <div id="bw-messages">
        <div class="bw-msg bw-msg-ai">Hi there! 👋 How can I help you today?</div>
      </div>
      <div id="bw-input-area">
        <input id="bw-input" type="text" placeholder="Type your message..." />
        <button id="bw-send">
          <svg viewBox="0 0 24 24"><path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/></svg>
        </button>
      </div>
      <div id="bw-powered">Powered by <a href="https://brainwave.ai" target="_blank">Brainwave AI</a></div>
    </div>
    <button id="bw-toggle">
      <svg viewBox="0 0 24 24"><path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm0 14H6l-2 2V4h16v12z"/></svg>
    </button>
  `;
  document.body.appendChild(widget);

  // Event handlers
  const toggle = document.getElementById("bw-toggle");
  const chat = document.getElementById("bw-chat");
  const input = document.getElementById("bw-input");
  const send = document.getElementById("bw-send");
  const messagesContainer = document.getElementById("bw-messages");

  toggle.addEventListener("click", function () {
    isOpen = !isOpen;
    chat.classList.toggle("bw-open", isOpen);
    if (isOpen) input.focus();
  });

  function addMessage(content, role) {
    const div = document.createElement("div");
    div.className = "bw-msg " + (role === "user" ? "bw-msg-user" : "bw-msg-ai");
    div.textContent = content;
    messagesContainer.appendChild(div);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
    return div;
  }

  function showTyping() {
    const div = document.createElement("div");
    div.className = "bw-msg bw-msg-typing";
    div.id = "bw-typing";
    div.textContent = "Typing...";
    messagesContainer.appendChild(div);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
  }

  function removeTyping() {
    const el = document.getElementById("bw-typing");
    if (el) el.remove();
  }

  async function sendMessage() {
    const text = input.value.trim();
    if (!text) return;

    input.value = "";
    addMessage(text, "user");
    showTyping();

    try {
      const res = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: text,
          agentId: agentId,
          conversationId: conversationId,
        }),
      });
      const data = await res.json();
      removeTyping();
      conversationId = data.conversationId;
      addMessage(data.message, "ai");
    } catch {
      removeTyping();
      addMessage(
        "Sorry, I'm having trouble connecting. Please try again.",
        "ai"
      );
    }
  }

  send.addEventListener("click", sendMessage);
  input.addEventListener("keypress", function (e) {
    if (e.key === "Enter") sendMessage();
  });
})();
