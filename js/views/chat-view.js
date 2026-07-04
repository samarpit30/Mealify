/**
 * chat-view.js
 * Renders the AI interactive assistant chat interface.
 */

export class ChatView {
  constructor() {
    this.userInputCached = ""; // Cache user text across renders
  }

  /**
   * Render HTML of chat console.
   */
  render(container, state) {
    const historyHtml = state.chatHistory.map(msg => `
      <div class="chat-msg ${msg.sender}">
        ${msg.text}
      </div>
    `).join('');

    container.innerHTML = `
      <div class="view-panel" style="height: 100%;">
        <div class="chat-container">
          <div class="chat-history" id="chat-history-container">
            ${historyHtml}
          </div>
          <div class="chat-input-bar">
            <input type="text" class="form-control" id="chat-text-input" placeholder="Ask AI to reschedule your day..." value="${this.userInputCached}">
            <button class="btn-send" id="chat-btn-send">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                <line x1="22" y1="2" x2="11" y2="13"></line>
                <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
              </svg>
            </button>
          </div>
        </div>
      </div>
    `;

    // Auto-scroll chat console to latest message
    const historyBox = container.querySelector('#chat-history-container');
    if (historyBox) {
      historyBox.scrollTop = historyBox.scrollHeight;
    }
  }

  /**
   * Bind event listeners for input submissions.
   */
  bindEvents(container, store) {
    const textInput = container.querySelector('#chat-text-input');
    const sendBtn = container.querySelector('#chat-btn-send');

    if (!textInput || !sendBtn) return;

    // Track input updates in memory cache
    textInput.addEventListener('input', (e) => {
      this.userInputCached = e.target.value;
    });

    const triggerSubmit = async () => {
      const query = textInput.value.trim();
      if (!query) return;

      // Add user message to state store
      store.addChatMessage("user", query);
      this.userInputCached = ""; // Clear input cache

      // Show temporary cooking AI thinking state indicator
      store.addChatMessage("ai", `<span class="loading-dots"><span class="loading-dot"></span><span class="loading-dot"></span><span class="loading-dot"></span></span>`);

      try {
        // Dispatch query request to Gemini client
        const newSchedule = await window.appAIClient.generateSchedule(query, store.state);
        
        // Remove thinking message bubble
        store.state.chatHistory.pop();

        if (newSchedule && newSchedule.tasks) {
          // Re-write store checklist schedule
          store.setTasks(newSchedule.tasks);
          store.addChatMessage("ai", "Perfect! I've updated your daily cooking checklist based on your request. Tap the <strong>Checklist</strong> tab to see it!");
        } else {
          store.addChatMessage("ai", "I parsed your instructions but couldn't update the schedule. Try repeating your request!");
        }
      } catch (err) {
        console.error("AI Generation Error:", err);
        // Clear loading bubble
        store.state.chatHistory.pop();
        store.addChatMessage("ai", `Oops! ${err.message || "Failed to contact AI. Please check your API Key in Settings."}`);
      }
    };

    // Trigger action on button click
    sendBtn.addEventListener('click', triggerSubmit);

    // Trigger action on Enter press
    textInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        triggerSubmit();
      }
    });
  }
}
