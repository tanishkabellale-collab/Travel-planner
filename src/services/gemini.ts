import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export async function generateItinerary(destination: string, days: string, budget: string) {
  const model = "gemini-3-flash-preview";
  
  const prompt = `You are an expert travel planner.

Create a detailed and structured travel itinerary based on the following inputs:

Destination: ${destination}
Number of days: ${days}
Budget: ${budget}

Instructions:
- Generate a day-wise itinerary
- Keep it clear, structured, and easy to read
- Do NOT write long paragraphs

Format strictly like this:

Day 1:
- Places to visit:
- Food to try:
- Tips:

Day 2:
- Places to visit:
- Food to try:
- Tips:

Continue for all days.

Additional rules:
- Suggest realistic places and activities
- Match recommendations to the given budget
- Include local food suggestions
- Add useful travel tips (transport, timing, safety)

Keep the response concise but informative.`;

  try {
    const response = await ai.models.generateContent({
      model,
      contents: [{ parts: [{ text: prompt }] }],
    });

    return response.text;
  } catch (error) {
    console.error("Error generating itinerary:", error);
    throw error;
  }
}
