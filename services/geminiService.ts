import { GoogleGenAI, Type } from "@google/genai";
import { AISuggestion } from "../types.ts";

/**
 * Fetches a smart breakdown of a task using the Gemini API.
 * The API_KEY must be provided via the environment (e.g., Vercel Environment Variables).
 */
export const getSmartBreakdown = async (taskTitle: string, taskDescription: string): Promise<AISuggestion | null> => {
  // Use the environment variable directly. 
  // Vite's 'define' config will replace this with the actual key string in the browser.
  const apiKey = process.env.API_KEY;
  
  if (!apiKey) {
    console.error("Gemini API Key is missing. Please set the API_KEY environment variable in your Vercel dashboard.");
    return null;
  }

  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Break down the following task into 3-5 manageable, actionable steps for a student: "${taskTitle}". Description: "${taskDescription}"`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: {
              type: Type.STRING,
              description: 'The title of the breakdown.',
            },
            steps: {
              type: Type.ARRAY,
              items: {
                type: Type.STRING,
              },
              description: 'The actionable steps.',
            },
          },
          required: ["title", "steps"],
        },
      },
    });

    if (response.text) {
      return JSON.parse(response.text.trim()) as AISuggestion;
    }
    return null;
  } catch (error) {
    console.error("Gemini breakdown error:", error);
    return null;
  }
};