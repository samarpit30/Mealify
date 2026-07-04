/**
 * editor-view.js
 * Implements the Schedule Editor view.
 * Allows manually adding, editing, and deleting schedule tasks.
 */

export class EditorView {
  constructor() {
    this.editingTaskId = null; // ID of task currently being edited in modal
  }

  /**
   * Render HTML structure of the schedule editor.
   */
  render(container, state) {
    const listHtml = state.tasks.length === 0
      ? `<p style="color: var(--text-secondary); text-align: center; margin: 40px 0; font-size: 14px;">No tasks available to edit.</p>`
      : state.tasks.map(task => `
          <div class="editor-card" data-task-id="${task.id}">
            <div class="editor-left">
              <div class="editor-name">${task.name}</div>
              <div class="editor-meta">${task.time} • ${task.duration} • $${task.cost.toFixed(2)}</div>
            </div>
            <div class="editor-actions">
              <button class="btn-action-icon edit" data-task-id="${task.id}">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"></path><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path></svg>
              </button>
              <button class="btn-action-icon delete" data-task-id="${task.id}">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg>
              </button>
            </div>
          </div>
        `).join('');

    container.innerHTML = `
      <div class="view-panel">
        <button class="btn-primary" id="btn-add-task">+ Create New Task</button>
        <div class="editor-list" style="margin-top: 16px;">
          ${listHtml}
        </div>
      </div>

      <!-- Slide-over Overlay for Editing/Adding Tasks -->
      <div class="detail-overlay" id="editor-form-overlay">
        <!-- Forms dynamically injected by openForm() -->
      </div>
    `;
  }

  /**
   * Bind DOM event listeners.
   */
  bindEvents(container, store) {
    // Bind Add Task button click
    const addBtn = container.querySelector('#btn-add-task');
    if (addBtn) {
      addBtn.addEventListener('click', () => {
        this.editingTaskId = null;
        this.openForm(container, store, null);
      });
    }

    // Bind Edit click action on cards
    container.querySelectorAll('.btn-action-icon.edit').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const taskId = btn.getAttribute('data-task-id');
        const task = store.state.tasks.find(t => t.id === taskId);
        if (task) {
          this.editingTaskId = taskId;
          this.openForm(container, store, task);
        }
      });
    });

    // Bind Delete click action on cards
    container.querySelectorAll('.btn-action-icon.delete').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const taskId = btn.getAttribute('data-task-id');
        if (confirm("Are you sure you want to delete this task?")) {
          store.deleteTask(taskId);
        }
      });
    });
  }

  /**
   * Open the Editor slide-over overlay form.
   */
  openForm(container, store, task) {
    const overlay = container.querySelector('#editor-form-overlay');
    if (!overlay) return;

    // Check if task exists (editing) or not (new creation)
    const isEdit = !!task;
    const taskName = isEdit ? task.name : "";
    const taskTime = isEdit ? task.time : "12:00 PM";
    const taskDuration = isEdit ? task.duration : "20 mins";
    const taskCost = isEdit ? task.cost : 5.00;
    
    // Convert sub-steps and substitutions to comma/newline lists
    const stepsListText = isEdit ? task.steps.map(s => s.text).join('\n') : "";
    const substitutionsText = isEdit ? task.substitutions.map(s => `${s.original}, ${s.alternative}, ${s.costDelta.toFixed(2)}`).join('\n') : "";

    overlay.innerHTML = `
      <div class="overlay-header">
        <button class="btn-back" id="btn-editor-close">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="19" y1="12" x2="5" y2="12"></line><polyline points="12 19 5 12 12 5"></polyline></svg>
        </button>
        <div class="overlay-title">
          <h2>${isEdit ? 'Edit Cooking Task' : 'New Cooking Task'}</h2>
        </div>
      </div>
      <div class="overlay-content">
        <form id="editor-form" style="display: flex; flex-direction: column; gap: 16px;">
          <div class="form-group">
            <label for="form-task-name">Task / Meal Name</label>
            <input type="text" id="form-task-name" class="form-control" placeholder="e.g. Prep Dinner Salmon" value="${taskName}" required>
          </div>
          <div class="form-group">
            <label for="form-task-time">Scheduled Time</label>
            <input type="text" id="form-task-time" class="form-control" placeholder="e.g. 06:30 PM" value="${taskTime}" required>
          </div>
          <div class="form-group">
            <label for="form-task-duration">Duration</label>
            <input type="text" id="form-task-duration" class="form-control" placeholder="e.g. 30 mins" value="${taskDuration}" required>
          </div>
          <div class="form-group">
            <label for="form-task-cost">Estimated Cost ($)</label>
            <input type="number" id="form-task-cost" class="form-control" step="0.01" value="${taskCost}" required>
          </div>
          <div class="form-group">
            <label for="form-task-steps">Recipe / Instruction Steps (One step per line)</label>
            <textarea id="form-task-steps" class="form-control" rows="4" placeholder="Chop vegetables&#10;Saute garlic&#10;Steam fish" style="resize: vertical;">${stepsListText}</textarea>
          </div>
          <div class="form-group">
            <label for="form-task-subs">Ingredient Substitutions (Format: Original, Swap, CostDifference. One per line)</label>
            <textarea id="form-task-subs" class="form-control" rows="3" placeholder="Salmon, Cod, -2.50&#10;Olive Oil, Butter, 0.40" style="resize: vertical;">${substitutionsText}</textarea>
          </div>
          <button type="submit" class="btn-primary" style="margin-top: 12px; background: var(--accent-blue); color: var(--bg-primary);">Save Task</button>
        </form>
      </div>
    `;

    overlay.classList.add('active');

    // Close button click binding
    overlay.querySelector('#btn-editor-close').addEventListener('click', () => {
      overlay.classList.remove('active');
    });

    // Form submit binding
    overlay.querySelector('#editor-form').addEventListener('submit', (e) => {
      e.preventDefault();

      // Retrieve form values
      const name = overlay.querySelector('#form-task-name').value.trim();
      const time = overlay.querySelector('#form-task-time').value.trim();
      const duration = overlay.querySelector('#form-task-duration').value.trim();
      const cost = parseFloat(overlay.querySelector('#form-task-cost').value) || 0.00;

      // Re-parse steps text lines into sub-steps array
      const rawSteps = overlay.querySelector('#form-task-steps').value.split('\n');
      const steps = rawSteps
        .map(line => line.trim())
        .filter(line => line.length > 0)
        .map((line, idx) => {
          // Preserve checked state if editing and step already exists
          const existingChecked = isEdit && task.steps[idx] ? task.steps[idx].checked : false;
          return { text: line, checked: existingChecked };
        });

      // Parse substitutions CSV formatted lines
      const rawSubs = overlay.querySelector('#form-task-subs').value.split('\n');
      const substitutions = rawSubs
        .map(line => line.trim())
        .filter(line => line.length > 0)
        .map(line => {
          const parts = line.split(',');
          if (parts.length >= 2) {
            const original = parts[0].trim();
            const alternative = parts[1].trim();
            const costDelta = parts[2] ? parseFloat(parts[2].trim()) || 0.00 : 0.00;
            return { original, alternative, costDelta, active: false };
          }
          return null;
        })
        .filter(sub => sub !== null);

      // Create new unique ID if creating new task
      const taskId = isEdit ? task.id : `task-${Date.now()}`;

      const savedData = {
        id: taskId,
        name,
        time,
        duration,
        cost,
        steps,
        substitutions
      };

      // Push update to store
      store.saveTask(savedData);

      // Close Form overlay panel
      overlay.classList.remove('active');
    });
  }
}
