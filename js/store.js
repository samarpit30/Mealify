/**
 * store.js
 * Central pub-sub state management with local storage persistence.
 */

export class Store {
  constructor() {
    // Default fallback state configuration
    this.defaultState = {
      username: "Chef",
      dailyBudget: 15.00,
      dietaryPreference: "None",
      apiKey: "",
      tasks: [
        {
          id: "task-1",
          name: "Soak Sprouts & Seeds",
          time: "08:00 AM",
          duration: "5 mins",
          cost: 1.50,
          status: "not-touched", // "not-touched", "in-progress", "completed"
          steps: [
            { text: "Rinse organic mung beans and chickpeas in cold water", checked: false },
            { text: "Fill a clean glass jar with water and submerge seeds", checked: false },
            { text: "Cover with cheesecloth and secure with a rubber band", checked: false }
          ],
          substitutions: [
            { original: "Mung Beans", alternative: "Lentils", costDelta: -0.20, active: false }
          ]
        },
        {
          id: "task-2",
          name: "Cook Balanced Quinoa Lunch",
          time: "12:30 PM",
          duration: "25 mins",
          cost: 5.50,
          status: "not-touched",
          steps: [
            { text: "Rinse 1 cup of white quinoa thoroughly", checked: false },
            { text: "Boil water, add quinoa, and simmer for 15 minutes", checked: false },
            { text: "Chop organic cucumber, spinach, and cherry tomatoes", checked: false },
            { text: "Toss with olive oil, lemon juice, and sea salt", checked: false }
          ],
          substitutions: [
            { original: "Quinoa", alternative: "Brown Rice", costDelta: -1.10, active: false },
            { original: "Organic Spinach", alternative: "Kale", costDelta: 0.30, active: false }
          ]
        },
        {
          id: "task-3",
          name: "Light Dinner Prep",
          time: "07:00 PM",
          duration: "15 mins",
          cost: 4.00,
          status: "not-touched",
          steps: [
            { text: "Slice whole grain sourdough bread", checked: false },
            { text: "Mash ripe avocado with red pepper flakes", checked: false },
            { text: "Prepare a warm cup of herbal chamomile tea", checked: false }
          ],
          substitutions: [
            { original: "Sourdough Bread", alternative: "Gluten-Free Bread", costDelta: 0.80, active: false }
          ]
        }
      ],
      chatHistory: [
        { sender: "ai", text: "Hello! I am your PrepDay kitchen assistant. Type your busy schedule here and I will rebuild your cooking checklist!" }
      ]
    };

    // Load persisted state or write default state
    this.state = this.loadState();
    this.listeners = [];
  }

  /**
   * Subscribe to state updates.
   * @param {Function} listener 
   */
  subscribe(listener) {
    this.listeners.push(listener);
    // Return unsubscribe function
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  /**
   * Notify all subscribers of state updates.
   */
  notify() {
    this.listeners.forEach(listener => listener(this.state));
    this.saveState();
  }

  /**
   * Read state from localStorage.
   */
  loadState() {
    try {
      const data = localStorage.getItem("prepday_state");
      if (data) {
        return JSON.parse(data);
      }
    } catch (e) {
      console.error("Error reading localStorage state:", e);
    }
    return { ...this.defaultState };
  }

  /**
   * Write state to localStorage.
   */
  saveState() {
    try {
      localStorage.setItem("prepday_state", JSON.stringify(this.state));
    } catch (e) {
      console.error("Error writing localStorage state:", e);
    }
  }

  /**
   * Reset state to defaults.
   */
  resetState() {
    this.state = JSON.parse(JSON.stringify(this.defaultState));
    this.notify();
  }

  /**
   * Set entire list of tasks (e.g. when generated via AI).
   * @param {Array} newTasks 
   */
  setTasks(newTasks) {
    this.state.tasks = newTasks.map(task => {
      // Ensure status is recalculated initially
      const checkedCount = task.steps.filter(s => s.checked).length;
      let status = "not-touched";
      if (checkedCount === task.steps.length && task.steps.length > 0) {
        status = "completed";
      } else if (checkedCount > 0) {
        status = "in-progress";
      }
      return {
        ...task,
        status: status
      };
    });
    this.notify();
  }

  /**
   * Edit or Create an individual task.
   */
  saveTask(taskData) {
    const idx = this.state.tasks.findIndex(t => t.id === taskData.id);
    
    // Auto-calculate parent task check status
    const checkedCount = taskData.steps.filter(s => s.checked).length;
    let status = "not-touched";
    if (checkedCount === taskData.steps.length && taskData.steps.length > 0) {
      status = "completed";
    } else if (checkedCount > 0) {
      status = "in-progress";
    }
    taskData.status = status;

    if (idx !== -1) {
      this.state.tasks[idx] = taskData;
    } else {
      this.state.tasks.push(taskData);
    }
    this.notify();
  }

  /**
   * Delete an individual task.
   */
  deleteTask(taskId) {
    this.state.tasks = this.state.tasks.filter(t => t.id !== taskId);
    this.notify();
  }

  /**
   * Toggle checkbox state of a sub-step.
   */
  toggleSubStep(taskId, stepIndex) {
    const task = this.state.tasks.find(t => t.id === taskId);
    if (!task) return;

    task.steps[stepIndex].checked = !task.steps[stepIndex].checked;

    // Recalculate parent progress state
    const total = task.steps.length;
    const checkedCount = task.steps.filter(s => s.checked).length;

    if (checkedCount === 0) {
      task.status = "not-touched";
    } else if (checkedCount === total) {
      task.status = "completed";
    } else {
      task.status = "in-progress";
    }

    this.notify();
  }

  /**
   * Toggle ingredient substitution state.
   */
  toggleSubstitution(taskId, subIndex) {
    const task = this.state.tasks.find(t => t.id === taskId);
    if (!task) return;

    const sub = task.substitutions[subIndex];
    if (!sub) return;

    // Toggle swap state
    sub.active = !sub.active;

    // Adjust cost dynamically based on toggle state
    if (sub.active) {
      task.cost += sub.costDelta;
    } else {
      task.cost -= sub.costDelta;
    }

    this.notify();
  }

  /**
   * Re-calculate total cost of all timeline tasks.
   */
  calculateTotalCost() {
    return this.state.tasks.reduce((sum, task) => sum + task.cost, 0);
  }

  /**
   * Save user configuration details.
   */
  updateSettings({ username, dailyBudget, dietaryPreference, apiKey }) {
    this.state.username = username || "Chef";
    this.state.dailyBudget = Number(dailyBudget) || 15.00;
    this.state.dietaryPreference = dietaryPreference || "None";
    this.state.apiKey = apiKey || "";
    this.notify();
  }

  /**
   * Add a chat message to conversation history.
   */
  addChatMessage(sender, text) {
    this.state.chatHistory.push({ sender, text });
    this.notify();
  }
}
