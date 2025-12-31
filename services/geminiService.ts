
import { GoogleGenAI, Type } from "@google/genai";
import { ItemType, ClipboardItem } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const analyzeClipboardItem = async (item: ClipboardItem): Promise<{ summary?: string, tags: string[] }> => {
  try {
    const isImage = item.type === ItemType.IMAGE;
    const model = 'gemini-3-flash-preview';

    const prompt = isImage 
      ? "Analyze this image. Provide a very short 1-sentence summary of what it is and 3 keywords for tags."
      : `Analyze this text: "${item.content.substring(0, 1000)}". Provide a 1-sentence summary and 3 relevant tags.`;

    const contents = isImage ? {
      parts: [
        { inlineData: { mimeType: 'image/png', data: item.content.split(',')[1] } },
        { text: prompt }
      ]
    } : prompt;

    const response = await ai.models.generateContent({
      model,
      contents,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: { type: Type.STRING },
            tags: { type: Type.ARRAY, items: { type: Type.STRING } }
          },
          required: ["summary", "tags"]
        }
      }
    });

    const result = JSON.parse(response.text);
    return {
      summary: result.summary,
      tags: result.tags || []
    };
  } catch (error) {
    console.error("AI Analysis failed:", error);
    return { tags: [] };
  }
};

export const performSmartAction = async (item: ClipboardItem, action: string): Promise<string> => {
  try {
    const model = 'gemini-3-flash-preview';
    const prompt = `Perform this action: "${action}" on the following content: "${item.content.substring(0, 2000)}". Return ONLY the result.`;
    
    const response = await ai.models.generateContent({
      model,
      contents: prompt,
    });

    return response.text || "No result generated.";
  } catch (error) {
    console.error("Smart action failed:", error);
    return "Failed to perform action.";
  }
};
