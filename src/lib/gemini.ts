import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });

export async function generateMotherTribute(motherName: string, userPrompt: string = "") {
  if (!motherName) return "";

  const prompt = `Write a beautiful, heartfelt, and deeply personalized Mother's Day tribute message for a mother named "${motherName}". 
  ${userPrompt ? `Incorporate these themes or details: ${userPrompt}` : "The message should be poetic, emotional, and express eternal love."}
  
  Keep the message concise (2-4 sentences max) so it fits beautifully in a digital tribute card. 
  Do not include any placeholders like [Your Name]. 
  Focus on her strength, love, and light.`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        temperature: 0.8,
        topP: 0.95,
      }
    });

    return response.text || "";
  } catch (error) {
    console.error("Error generating tribute:", error);
    return "To the world, you are a mother. To our family, you are the world. We love you endlessly, Mom.";
  }
}
