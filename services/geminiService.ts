
import { GoogleGenAI } from "@google/genai";

export const geminiService = {
  async askConcierge(question: string, menuItems: any[]) {
    // Initialize inside the call to ensure we use the correct environment state
    // Fixed: Use process.env.API_KEY directly without fallback as per SDK guidelines
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    try {
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `You are a virtual concierge for LuxeStay Hotel. 
        The current menu is: ${JSON.stringify(menuItems)}.
        User asks: "${question}". 
        Provide a helpful, polite, and premium response. If they ask for recommendations, suggest items from the menu.`,
        config: {
          systemInstruction: "You are a professional hotel concierge in a 5-star resort. Be elegant, brief, and extremely helpful. Never mention you are an AI."
        }
      });
      return response.text;
    } catch (error) {
      console.error("Gemini Service Error:", error);
      return "I'm currently attending to another guest's request. How else may I assist you with the menu today?";
    }
  }
};
