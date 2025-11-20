import { GoogleGenAI, Type, Schema } from "@google/genai";
import { Product, Language } from "../types";
import { MOCK_PRODUCTS } from "../constants";

const getClient = () => {
    return new GoogleGenAI({ apiKey: process.env.API_KEY });
};

export const analyzeHandImage = async (base64Image: string, lang: Language) => {
  const ai = getClient();
  const langContext = lang === 'ar' ? "Respond with the reasoning in Arabic." : "Respond with the reasoning in English.";
  
  const schema: Schema = {
    type: Type.OBJECT,
    properties: {
      estimatedSizeUS: { type: Type.NUMBER, description: "Estimated US Ring Size (e.g., 6, 7, 8, 9)" },
      skinTone: { type: Type.STRING, enum: ["Fair", "Medium", "Dark", "Olive"] },
      fingerShape: { type: Type.STRING, enum: ["Slender", "Average", "Thick"] },
      nailShape: { type: Type.STRING, enum: ["Rounded", "Square", "Almond", "Stiletto"], description: "Shape of the fingernails" },
      confidence: { type: Type.NUMBER, description: "Confidence score between 0 and 1" },
      recommendationReasoning: { type: Type.STRING, description: "Short text explaining what style suits this hand. " + langContext }
    },
    required: ["estimatedSizeUS", "skinTone", "fingerShape", "confidence", "recommendationReasoning"]
  };

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: {
        parts: [
            { inlineData: { mimeType: 'image/jpeg', data: base64Image } },
            { text: `Analyze this hand for a jewelry ring fitting app. Estimate the ring finger size, skin tone, finger shape, and nail shape. ${langContext} Provide a JSON response.` }
        ]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: schema
      }
    });

    const text = response.text;
    if (!text) throw new Error("No response from AI");
    return JSON.parse(text);
  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    throw error;
  }
};

export const analyzeOutfitMatch = async (base64Image: string, lang: Language) => {
    const ai = getClient();
    const langContext = lang === 'ar' ? "Reasoning must be in Arabic." : "Reasoning must be in English.";
    
    const schema: Schema = {
      type: Type.OBJECT,
      properties: {
        style: { type: Type.STRING, description: "e.g., Casual, Formal, Bohemian, Edgy" },
        colors: { type: Type.ARRAY, items: { type: Type.STRING } },
        suggestedRingTags: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Tags to filter catalog: minimalist, bold, classic, etc." },
        reasoning: { type: Type.STRING, description: langContext }
      }
    };
  
    try {
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: {
          parts: [
              { inlineData: { mimeType: 'image/jpeg', data: base64Image } },
              { text: `Analyze this outfit. Suggest jewelry ring styles that would match perfectly. ${langContext}` }
          ]
        },
        config: {
          responseMimeType: "application/json",
          responseSchema: schema
        }
      });
  
      return JSON.parse(response.text || "{}");
    } catch (error) {
      console.error("Gemini Outfit Error:", error);
      throw error;
    }
};

export const findSimilarRing = async (base64Image: string, lang: Language): Promise<{matchPercentage: number, productId: string, reasoning: string}> => {
    const ai = getClient();
    const langContext = lang === 'ar' ? "Reasoning must be in Arabic." : "Reasoning must be in English.";
    
    const catalogDescription = MOCK_PRODUCTS.map(p => `ID: ${p.id}, Name: ${p.name}, Desc: ${p.description}`).join('\n');

    const schema: Schema = {
        type: Type.OBJECT,
        properties: {
            matchPercentage: { type: Type.NUMBER },
            productId: { type: Type.STRING },
            reasoning: { type: Type.STRING, description: langContext }
        }
    };

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: {
                parts: [
                    { inlineData: { mimeType: 'image/jpeg', data: base64Image } },
                    { text: `Look at this ring image. Find the closest match in this catalog:\n${catalogDescription}\n${langContext}` }
                ]
            },
            config: {
                responseMimeType: "application/json",
                responseSchema: schema
            }
        });
        return JSON.parse(response.text || "{}");
    } catch (error) {
        console.error(error);
        return { matchPercentage: 0, productId: "1", reasoning: "Could not analyze" };
    }
};

export const chatWithSalesAI = async (history: {role: string, parts: {text: string}[]}[], newMessage: string, lang: Language) => {
    const ai = getClient();
    const langInstruction = lang === 'ar' ? "ALWAYS reply in Arabic (Egyptian dialect preferred for warmth)." : "Reply in English.";
    
    const chat = ai.chats.create({
        model: 'gemini-2.5-flash',
        config: {
            systemInstruction: `You are "Deshret Assistant", a luxury jewelry AI expert. 
            Tone: Elegant, helpful, slightly formal but warm.
            Your goal: Help customers find the perfect silver ring.
            Knowledge: 
            - Silver 925 is premium. Stainless steel is durable/affordable.
            - For slender fingers: Suggest thin bands or minimalist designs.
            - For thick fingers: Suggest bold, statement rings.
            - Mention "The Red Crown" (Deshret) as the inspiration for the brand.
            Keep responses concise (under 50 words) unless asked for detail.
            ${langInstruction}`
        },
        history: history
    });

    const result = await chat.sendMessage({ message: newMessage });
    return result.text;
}