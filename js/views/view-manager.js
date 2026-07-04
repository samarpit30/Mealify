/**
 * view-manager.js
 * Manages view registration, routing lifecycle, and tab state switches.
 */

export class ViewManager {
  /**
   * Initializes the ViewManager with the mounting container.
   * @param {HTMLElement} viewport - The main container element.
   * @param {Store} store - The central reactive data store.
   */
  constructor(viewport, store) {
    this.viewport = viewport; // Where active view layouts render
    this.store = store; // Reference to state store
    this.views = {}; // Holds views matched by string keys
    this.currentViewKey = null; // Currently rendered view key
  }

  /**
   * Registers a view key mapping to a specific view instance.
   * @param {string} key - View path identifier (e.g. 'checklist', 'chat').
   * @param {Object} viewInstance - Instance implementing render() and bindEvents().
   */
  registerView(key, viewInstance) {
    this.views[key] = viewInstance;
  }

  /**
   * Switches the active viewport view.
   * @param {string} key - View key identifier.
   */
  switchTo(key) {
    // If targeted view key is missing or not registered, default gracefully
    if (!this.views[key]) {
      console.warn(`View key "${key}" is not registered.`);
      return;
    }

    this.currentViewKey = key;
    
    // Switch active state highlight on bottom navigation bar elements
    document.querySelectorAll('.app-nav .nav-item').forEach(button => {
      if (button.getAttribute('data-view') === key) {
        button.classList.add('active');
      } else {
        button.classList.remove('active');
      }
    });

    // Refresh view content
    this.renderCurrentView();
  }

  /**
   * Performs rendering of the currently selected view inside the viewport.
   */
  renderCurrentView() {
    if (!this.currentViewKey || !this.views[this.currentViewKey]) return;

    // Fetch active view instance
    const view = this.views[this.currentViewKey];
    
    // Render HTML payload
    view.render(this.viewport, this.store.state);
    
    // Bind all user interactive elements (buttons, forms, clicks)
    view.bindEvents(this.viewport, this.store);
  }
}
