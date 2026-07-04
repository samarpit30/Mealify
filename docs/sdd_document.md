# Software Design Document (SDD): Cooking To-Do List App

This document details the software design, architecture, and coding specifications for the Cooking To-Do List micro-app.

---

## 1. System Architecture & Design Patterns
To ensure that the codebase is highly modular, cohesive, and easy to extend over time without breaking existing features, we will apply a strict **Model-View-Presenter (MVP)** or **Model-View-Controller (MVC) Separation** using Vanilla ES6 Modules.

```mermaid
graph TD
    A[App Core State Manager] --> B[API Controller - Gemini client]
    A --> C[View Switcher / Router]
    C --> D[Checklist View]
    C --> E[AI Chat View]
    C --> F[Schedule Editor View]
    C --> G[Settings View]
    D --> H[Nested Detail Overlay Component]
```

### Architectural Principles
- **Single Source of Truth**: All dynamic state (daily meals, task check-off items, substitutions, budget limitations, API keys) resides in a single `Store` object.
- **Publish-Subscribe State Pattern**: The `Store` will broadcast events (e.g., `state:updated`) whenever the data model changes. Individual UI views subscribe to this state and re-render independently. This makes the addition of new tabs or components trivial.
- **API Decoupling**: The communication with Gemini is encapsulated within an `AIClient` service. Changing the model, request structure, or platform API will not affect the layout or storage logic.

---

## 2. File Directory Map
We will set up the workspace in the `warm_up` folder using the following structure:

```text
warm_up/
│
├── index.html                   # Core single-page structure
├── index.css                    # Main design system & HSL layout
├── app.js                       # Entry point & Initializer
│
├── js/
│   ├── store.js                 # Global reactive State Store
│   ├── ai-client.js             # Gemini API communication handler
│   │
│   └── views/
│       ├── view-manager.js      # Bottom tab router & view lifecycle
│       ├── checklist-view.js    # Tab 1: Checklist & Nested Detail Panels
│       ├── chat-view.js         # Tab 2: Talk to AI conversational panel
│       ├── editor-view.js       # Tab 3: Manual schedule CRUD manager
│       └── settings-view.js     # Tab 4: Preferences & API keys manager
```

---

## 3. Detailed Module Specifications

### A. State Manager (`js/store.js`)
Manages the application state, local storage persistence, and dynamic calculations:
- **Methods**:
  - `loadState()` / `saveState()`: Handles local browser caching.
  - `toggleSubStep(taskId, stepIndex)`: Checks/unchecks a step. Automatically computes the parent's three-state status (`Not Touched`, `In Progress`, `Completed`).
  - `applySubstitution(taskId, ingredientIndex, substitutionName, costDelta)`: Updates task ingredients and estimated cost.
  - `updateBudget(newBudget)`: Modifies the user's limit.
  - `calculateTotalCost()`: Sums current estimated costs of all active tasks.
  - `setSchedule(newSchedule)`: Replaces/merges timeline data.

### B. AI API Client (`js/ai-client.js`)
Encapsulates all communication with the Gemini API using structured JSON parameters:
- **System Prompt Instructions**: Instructs Gemini to parse user language requests and output a specific JSON schema matching our Store data format.
- **Schema Format**:
  ```json
  {
    "tasks": [
      {
        "id": "string",
        "name": "string",
        "time": "string",
        "duration": "string",
        "cost": number,
        "steps": ["string"],
        "substitutions": [
          { "original": "string", "alternative": "string", "costDelta": number }
        ]
      }
    ]
  }
  ```

### C. Views Lifecycle (`js/views/`)
Every view class implements a standard interface:
- `render(container, state)`: Mounts/updates HTML components in its viewport.
- `bindEvents(container, store)`: Attaches necessary event handlers to buttons, toggles, and checkboxes.

---

## 4. Coding & Commenting Guidelines
- **Self-Documenting Code**: Variable and function names must be descriptive.
- **Comprehensive Inline Documentation**: Every function, callback, state transition, and DOM query must have extremely clear comments explaining *what* it is doing and *why* for maximum readability.
- **Robust Failure Handling**: Gracefully intercept API timeouts, network failures, missing local storage data, or incorrect Gemini API configurations by presenting clean visual feedback alerts.
