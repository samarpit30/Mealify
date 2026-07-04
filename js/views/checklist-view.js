/**
 * checklist-view.js
 * Renders daily timeline schedule checklist and detail overlays.
 */

export class ChecklistView {
  constructor() {
    this.activeOverlayTaskId = null; // Track open nested overlay ID
  }

  /**
   * Render HTML of Checklist timeline.
   */
  render(container, state) {
    // Generate card list HTML
    const cardsHtml = state.tasks.length === 0 
      ? `<div class="empty-state">
           <p style="color: var(--text-secondary); text-align: center; margin-top: 40px; font-size: 14px;">
             No tasks planned yet. Add tasks manually in the <strong>Editor</strong> or talk to <strong>AI</strong> to generate a plan!
           </p>
         </div>`
      : state.tasks.map(task => {
          // Determine parent status CSS class name
          const statusClass = task.status || "not-touched";
          const isCompleted = statusClass === "completed";
          
          // Count checked sub-steps
          const totalSteps = task.steps.length;
          const checkedSteps = task.steps.filter(s => s.checked).length;
          const progressLabel = totalSteps > 0 ? `${checkedSteps}/${totalSteps}` : '0/0';

          return `
            <div class="task-card ${isCompleted ? 'completed' : ''}" data-task-id="${task.id}">
              <div class="state-indicator ${statusClass}">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
                  <polyline points="20 6 9 17 4 12"></polyline>
                </svg>
              </div>
              <div class="task-info">
                <div class="task-title">${task.name}</div>
                <div class="task-meta">
                  <span>
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
                    ${task.time}
                  </span>
                  <span class="task-meta-dot"></span>
                  <span>
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path></svg>
                    $${task.cost.toFixed(2)}
                  </span>
                  <span class="task-meta-dot"></span>
                  <span style="color: var(--text-secondary); font-weight: 500;">
                    ${progressLabel}
                  </span>
                </div>
              </div>
            </div>
          `;
        }).join('');

    // Inject timeline view structure
    container.innerHTML = `
      <div class="view-panel">
        <div class="timeline-list">
          ${cardsHtml}
        </div>
      </div>
      
      <!-- Slide-in Nested Details Overlay Pane -->
      <div class="detail-overlay" id="task-detail-overlay">
        <!-- Injected Dynamically by openOverlay() -->
      </div>
    `;

    // Re-open overlay if state updated while detail overlay was active
    if (this.activeOverlayTaskId) {
      this.openOverlay(container, state.tasks.find(t => t.id === this.activeOverlayTaskId));
    }
  }

  /**
   * Bind event click listeners for tasks, check-offs, and swaps.
   */
  bindEvents(container, store) {
    // Listen for task card click to trigger detail view overlay
    container.querySelectorAll('.task-card').forEach(card => {
      card.addEventListener('click', () => {
        const taskId = card.getAttribute('data-task-id');
        const task = store.state.tasks.find(t => t.id === taskId);
        if (task) {
          this.activeOverlayTaskId = taskId;
          this.openOverlay(container, task);
        }
      });
    });
  }

  /**
   * Populate details and slide-in the nested detail page overlay.
   */
  openOverlay(container, task) {
    const overlay = container.querySelector('#task-detail-overlay');
    if (!overlay) return;

    // Build sub-steps checkbox HTML
    const stepsHtml = task.steps.length === 0
      ? `<p style="font-size: 13px; color: var(--text-muted);">No detailed instruction steps provided.</p>`
      : task.steps.map((step, idx) => `
          <div class="step-item" data-step-index="${idx}">
            <div class="step-checkbox ${step.checked ? 'checked' : ''}">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
                <polyline points="20 6 9 17 4 12"></polyline>
              </svg>
            </div>
            <span class="step-text">${step.text}</span>
          </div>
        `).join('');

    // Build substitutions checklist HTML
    const subsHtml = task.substitutions.length === 0
      ? `<p style="font-size: 13px; color: var(--text-muted);">No ingredient substitutions available.</p>`
      : task.substitutions.map((sub, idx) => `
          <div class="sub-item-row" style="margin-bottom: 12px;">
            <div class="sub-details">
              <span class="sub-original">Use instead of: ${sub.original}</span>
              <span class="sub-swap-label">${sub.alternative} (${sub.costDelta >= 0 ? '+' : ''}$${sub.costDelta.toFixed(2)})</span>
            </div>
            <button class="btn-swap ${sub.active ? 'active' : ''}" data-sub-index="${idx}">
              ${sub.active ? 'Swapped' : 'Swap'}
            </button>
          </div>
        `).join('');

    // Inject Overlay Layout
    overlay.innerHTML = `
      <div class="overlay-header">
        <button class="btn-back" id="btn-overlay-close">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="19" y1="12" x2="5" y2="12"></line><polyline points="12 19 5 12 12 5"></polyline></svg>
        </button>
        <div class="overlay-title">
          <h2>${task.name}</h2>
          <span style="font-size: 12px; color: var(--text-secondary);">${task.time} • ${task.duration}</span>
        </div>
      </div>
      <div class="overlay-content">
        <div class="steps-section">
          <h3>Prep & Cooking Steps</h3>
          <div class="steps-list">
            ${stepsHtml}
          </div>
        </div>
        <div class="sub-section" style="margin-top: 16px;">
          <h3>Smart Substitutions</h3>
          <div class="sub-card">
            ${subsHtml}
          </div>
        </div>
      </div>
    `;

    // Slide-in overlay container
    overlay.classList.add('active');

    // Bind Close Button action
    overlay.querySelector('#btn-overlay-close').addEventListener('click', () => {
      overlay.classList.remove('active');
      this.activeOverlayTaskId = null;
    });

    // Bind sub-step check-off clicks
    overlay.querySelectorAll('.step-item').forEach(item => {
      item.addEventListener('click', () => {
        const stepIdx = Number(item.getAttribute('data-step-index'));
        // Trigger pub-sub update (which automatically triggers re-render)
        window.appStore.toggleSubStep(task.id, stepIdx);
      });
    });

    // Bind ingredient substitutions clicks
    overlay.querySelectorAll('.btn-swap').forEach(btn => {
      btn.addEventListener('click', () => {
        const subIdx = Number(btn.getAttribute('data-sub-index'));
        // Trigger substitution state swap
        window.appStore.toggleSubstitution(task.id, subIdx);
      });
    });
  }
}
