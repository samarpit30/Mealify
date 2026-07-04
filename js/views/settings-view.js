/**
 * settings-view.js
 * Implements user preferences, target daily budget, and local Gemini API key configuration settings.
 */

export class SettingsView {
  render(container, state) {
    container.innerHTML = `
      <div class="view-panel">
        <form id="settings-form" style="display: flex; flex-direction: column; gap: 16px;">
          
          <div class="form-group">
            <label for="settings-username">Your Name</label>
            <input type="text" id="settings-username" class="form-control" value="${state.username}" placeholder="e.g. Chef Sam">
          </div>

          <div class="form-group">
            <label for="settings-budget">Daily Budget Limit ($)</label>
            <input type="number" id="settings-budget" class="form-control" value="${state.dailyBudget}" step="0.01">
          </div>

          <div class="form-group">
            <label for="settings-diet">Dietary Preference</label>
            <select id="settings-diet" class="form-control">
              <option value="None" ${state.dietaryPreference === 'None' ? 'selected' : ''}>No Restrictions</option>
              <option value="Vegetarian" ${state.dietaryPreference === 'Vegetarian' ? 'selected' : ''}>Vegetarian</option>
              <option value="Vegan" ${state.dietaryPreference === 'Vegan' ? 'selected' : ''}>Vegan</option>
              <option value="Gluten-Free" ${state.dietaryPreference === 'Gluten-Free' ? 'selected' : ''}>Gluten-Free</option>
              <option value="Keto" ${state.dietaryPreference === 'Keto' ? 'selected' : ''}>Ketogenic</option>
            </select>
          </div>

          <button type="submit" class="btn-primary" style="background: var(--accent-blue); color: var(--bg-primary); margin-top: 8px;">Save Settings</button>
        </form>

        <button class="btn-primary" id="btn-reset-app" style="margin-top: 24px; border-color: rgba(242, 139, 130, 0.4); color: var(--accent-red); background: transparent;">
          Reset App to Default Data
        </button>
      </div>
    `;
  }

  bindEvents(container, store) {
    const form = container.querySelector('#settings-form');
    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();

        // Collect preference updates
        const username = container.querySelector('#settings-username').value.trim();
        const dailyBudget = parseFloat(container.querySelector('#settings-budget').value) || 0.00;
        const dietaryPreference = container.querySelector('#settings-diet').value;

        // Save preferences to state store
        store.updateSettings({
          username,
          dailyBudget,
          dietaryPreference
        });

        alert("Settings updated successfully!");
      });
    }

    // Reset default app state trigger
    const resetBtn = container.querySelector('#btn-reset-app');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        if (confirm("Reset application? All custom schedules and configuration details will be lost.")) {
          store.resetState();
        }
      });
    }
  }
}
