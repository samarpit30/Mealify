# Product Requirement Document (PRD): Cooking To-Do List App

## 1. Introduction & Objectives
The Cooking To-Do List App is a premium, AI-powered micro-app designed to help users organize their cooking schedule based on their busy day. This app balances minimalist check-off task lists with dynamic AI interactions and manual controls.

The application incorporates a four-tab bottom navigation layout with Gemini-inspired aesthetics, giving the user full flexibility over how their meals are generated, tracked, and modified.

---

## 2. Navigation & Screen Breakdown
The application uses a **Bottom Navigation Bar** with the following four pages:

### A. To-Do Checklist (Default Screen)
- **Daily Timeline View**: A sequential list of cooking tasks for the day (e.g., "Soak Sprouts" at 8:00 AM, "Prep & Cook Lunch" at 12:00 PM).
- **Listing Attributes**: Each list item displays:
  - **Action Name** (e.g., "Cook Quinoa Salad")
  - **Scheduled Time** (e.g., "12:30 PM")
  - **Duration** (e.g., "30 mins")
  - **Estimated Cost** (e.g., "$4.50")
- **Three-State Progress Action**:
  - `Not Touched` (Default state, standard unchecked styling).
  - `In Progress` (Some inner steps completed. Indicated with a visual half-filled progress ring).
  - `Completed` (All inner steps checked off. Fully checked, struck-through, dimmed).
- **Nested Detail Panel**: Clicking an item slides in a detail sheet listing:
  - **Sub-step check-off instructions** (e.g., "Chop tomatoes", "Boil pasta"). Checking sub-steps dynamically updates the parent task's three-state progress.
  - **Ingredient Substitutions**: Toggle-able alternatives that instantly adjust the action's estimated cost and overall daily budget status.

### B. Talk to AI Screen
- **Conversational Interface**: A Gemini-inspired prompt area where the user can talk or type directly to the AI (e.g., "Make today super busy, I only have 10 minutes to cook dinner" or "Reduce my budget to $10").
- **Intent Execution**: The AI parses the request, modifies the underlying schedule/data model (time, duration, cost, and ingredients), and updates the To-Do checklist automatically.

### C. Schedule Editor (Manual Data View)
- **Manual Control**: Since AI handles the heavy lifting, this page lets the user manually review, edit, add, or delete daily timeline items, times, durations, and costs to customize their day.
- **Data Synchronization**: Any edits made here immediately reflect in the checklist and budget tracking.

### D. Settings & Profile Screen
- **User Settings**: Editable name, profile info, default dietary preferences (Vegan, Vegetarian, Gluten-Free, None), and daily budget caps.
- **API Key Configuration**: Secure textbox to save the Gemini API key locally inside the browser (`localStorage`).

---

## 3. UI/UX & Aesthetics
- **Visual Design**: Sleek, glassmorphic dark-mode interface styled like Google Gemini's recent web/chat designs (flowing gradient borders, soft glows, deep charcoal containers, and harmonious HSL accents).
- **Transitions**: Native-feeling smooth slide transitions between bottom navigation views, satisfying micro-interactions on check-offs, and real-time progress bar recalculations.
- **Budget Gauge**: A prominent top header bar displaying total day cost compared against the budget cap with warning colors (Green = fine, Red = warning).
