/**
 * app.js
 * Core initializer, state router coordinator, and pub-sub binder.
 */

import { Store } from './js/store.js';
import { AIClient } from './js/ai-client.js';
import { ViewManager } from './js/views/view-manager.js';

import { ChecklistView } from './js/views/checklist-view.js';
import { ChatView } from './js/views/chat-view.js';
import { EditorView } from './js/views/editor-view.js';
import { SettingsView } from './js/views/settings-view.js';

document.addEventListener('DOMContentLoaded', () => {
  // 1. Initialize State Store and AI client
  const store = new Store();
  const aiClient = new AIClient();

  // Attach instances globally for runtime triggers (views, click events)
  window.appStore = store;
  window.appAIClient = aiClient;

  // 2. Locate viewport container
  const viewport = document.getElementById('view-viewport');
  
  // 3. Initialize View Router Manager
  const viewManager = new ViewManager(viewport, store);

  // Register views
  viewManager.registerView('checklist', new ChecklistView());
  viewManager.registerView('chat', new ChatView());
  viewManager.registerView('editor', new EditorView());
  viewManager.registerView('settings', new SettingsView());

  // 4. Register Pub-Sub state updates callback listener
  store.subscribe((state) => {
    // Re-render header budget tracking values
    renderHeader(state, store);
    // Re-render current viewport layout
    viewManager.renderCurrentView();
  });

  // 5. Initialize Navigation Click Handlers
  document.querySelectorAll('.app-nav .nav-item').forEach(button => {
    button.addEventListener('click', () => {
      const viewKey = button.getAttribute('data-view');
      viewManager.switchTo(viewKey);
    });
  });

  // 6. Trigger first render & default view tab
  renderHeader(store.state, store);
  viewManager.switchTo('checklist');
});

/**
 * Render app header greeting values and daily budget progress bar.
 * @param {Object} state - Store state instance.
 * @param {Store} store - Store instance.
 */
function renderHeader(state, store) {
  // Update name greeting
  const greeting = document.getElementById('user-greeting');
  if (greeting) {
    greeting.textContent = `Hi, ${state.username || 'Chef'}!`;
  }

  // Recalculate daily costs
  const totalCost = store.calculateTotalCost();
  const budgetCap = state.dailyBudget;

  const budgetValues = document.getElementById('budget-values');
  if (budgetValues) {
    budgetValues.textContent = `$${totalCost.toFixed(2)} / $${budgetCap.toFixed(2)}`;
  }

  // Calculate percentage and fill gauge width
  const progressFill = document.getElementById('budget-progress-fill');
  const statusText = document.getElementById('budget-status-text');

  if (progressFill && statusText) {
    const percentage = budgetCap > 0 ? Math.min((totalCost / budgetCap) * 100, 100) : 0;
    progressFill.style.width = `${percentage}%`;

    // Apply color highlights based on limit
    if (totalCost > budgetCap) {
      progressFill.style.background = 'var(--accent-red)';
      statusText.textContent = "⚠️ Over daily budget! Re-optimize tasks or substitutions.";
      statusText.style.color = 'var(--accent-red)';
    } else if (totalCost >= budgetCap * 0.85) {
      progressFill.style.background = 'var(--accent-amber)';
      statusText.textContent = "Approaching daily budget limit.";
      statusText.style.color = 'var(--accent-amber)';
    } else {
      progressFill.style.background = 'var(--gradient-gemini)';
      statusText.textContent = "Daily budget is looking good!";
      statusText.style.color = 'var(--text-muted)';
    }
  }
}
