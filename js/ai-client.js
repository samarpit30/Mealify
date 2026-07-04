/**
 * ai-client.js
 * Handles API communications with Google Gemini to generate structured meal plans and schedule checklists.
 */

export class AIClient {
  /**
   * Generates a new cooking timeline based on the user's input prompt and configuration settings.
   * @param {string} prompt - The user's input request text (e.g. "I have a super busy day today, only 10 mins for breakfast").
   * @param {Object} state - Current local store state parameters.
   */
  async generateSchedule(prompt, state) {
    // Company key pre-configured for seamless user onboarding
    const key = window.PREPDAY_COMPANY_API_KEY || "";
    if (!key) {
      throw new Error("Company API Key is not configured. Please contact support or define window.PREPDAY_COMPANY_API_KEY.");
    }

    // Target Gemini 2.5 Flash Endpoint
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${key}`;

    // Define Structured JSON Output schema to match tasks format
    const responseSchema = {
      type: "OBJECT",
      properties: {
        tasks: {
          type: "ARRAY",
          description: "List of cooking and meal timeline tasks for the day.",
          items: {
            type: "OBJECT",
            required: ["id", "name", "time", "duration", "cost", "steps", "substitutions"],
            properties: {
              id: { type: "STRING", description: "Unique task string identifier, e.g. task-1, task-2." },
              name: { type: "STRING", description: "Descriptive name of the cooking task, e.g. Cook Oats." },
              time: { type: "STRING", description: "Formatted schedule execution time, e.g. 08:30 AM." },
              duration: { type: "STRING", description: "Cooking/prep duration, e.g. 15 mins." },
              cost: { type: "NUMBER", description: "Estimated cost of ingredients for this specific meal." },
              steps: {
                type: "ARRAY",
                description: "Sequential list of recipe or instruction step details.",
                items: {
                  type: "OBJECT",
                  required: ["text", "checked"],
                  properties: {
                    text: { type: "STRING", description: "Specific cooking instruction step detail." },
                    checked: { type: "BOOLEAN", description: "Initial checkbox state (always false)." }
                  }
                }
              },
              substitutions: {
                type: "ARRAY",
                description: "Optional list of smart ingredient substitutions.",
                items: {
                  type: "OBJECT",
                  required: ["original", "alternative", "costDelta", "active"],
                  properties: {
                    original: { type: "STRING", description: "Original ingredient to swap." },
                    alternative: { type: "STRING", description: "Substitute ingredient replacement." },
                    costDelta: { type: "NUMBER", description: "Cost difference if swapped, e.g. -1.20 or 0.50." },
                    active: { type: "BOOLEAN", description: "Current active state (always false)." }
                  }
                }
              }
            }
          }
        }
      },
      required: ["tasks"]
    };

    // System Prompt context detailing instructions
    const systemInstruction = `You are a culinary assistant. Rebuild the user's cooking schedule.
    Requirements:
    1. Tailor it to their dietary preferences: "${state.dietaryPreference}".
    2. Maintain the total daily cost close to or below their daily budget limit: "$${state.dailyBudget.toFixed(2)}".
    3. Respect their daily busyness constraints and requested adjustments.
    4. Provide clear recipe steps (split into checked=false step items).
    5. Offer realistic ingredient substitutions with correct relative costDelta values.
    `;

    const requestBody = {
      contents: [{
        parts: [{ text: prompt }]
      }],
      systemInstruction: {
        parts: [{ text: systemInstruction }]
      },
      generationConfig: {
        responseMimeType: "application/json",
        responseSchema: responseSchema
      }
    };

    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(requestBody)
    });

    if (!response.ok) {
      const errBody = await response.json().catch(() => ({}));
      const errMsg = errBody.error?.message || `HTTP error! status: ${response.status}`;
      throw new Error(`Gemini API Error: ${errMsg}`);
    }

    const resJson = await response.json();
    const textContent = resJson.candidates?.[0]?.content?.parts?.[0]?.text;
    
    if (!textContent) {
      throw new Error("Empty response received from Gemini model.");
    }

    // Return parsed JSON matching schema format
    return JSON.parse(textContent);
  }
}
