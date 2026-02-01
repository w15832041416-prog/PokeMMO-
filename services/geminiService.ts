import { GoogleGenAI, Type as SchemaType } from "@google/genai";
import { Pokemon, Type } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// Using Flash for quick data retrieval
const DATA_MODEL = "gemini-3-flash-preview"; 
// Using Flash for advice as well to avoid hitting Pro quotas (429 errors) and improve latency
const ADVICE_MODEL = "gemini-3-flash-preview";

export const fetchPokemonData = async (pokemonName: string): Promise<any> => {
  try {
    const response = await ai.models.generateContent({
      model: DATA_MODEL,
      contents: `Return the base stats, types (max 2), and common ability for the Pokemon "${pokemonName}" as valid JSON. 
      Use this schema: { baseStats: { hp, atk, def, spa, spd, spe }, types: string[], ability: string }. 
      Types must be standard English types (e.g. "Fire", "Water").
      If the pokemon does not exist, return null.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: SchemaType.OBJECT,
          properties: {
            baseStats: {
              type: SchemaType.OBJECT,
              properties: {
                hp: { type: SchemaType.INTEGER },
                atk: { type: SchemaType.INTEGER },
                def: { type: SchemaType.INTEGER },
                spa: { type: SchemaType.INTEGER },
                spd: { type: SchemaType.INTEGER },
                spe: { type: SchemaType.INTEGER },
              }
            },
            types: {
              type: SchemaType.ARRAY,
              items: { type: SchemaType.STRING }
            },
            ability: { type: SchemaType.STRING }
          }
        }
      }
    });

    const text = response.text;
    if (!text) return null;
    return JSON.parse(text);
  } catch (error: any) {
    // Check for quota exceeded errors
    if (error.status === 429 || error.message?.includes('429') || error.toString().includes('RESOURCE_EXHAUSTED')) {
        console.warn("Gemini API Quota Exceeded (429) fetching Pokemon Data.");
    } else {
        console.error("Gemini fetch error:", error);
    }
    return null;
  }
};

export const getMatchupAdvice = async (attacker: Pokemon, defender: Pokemon): Promise<string> => {
  try {
    const prompt = `
    Analyze this Pokemon matchup for PokeMMO (Gen 5 mechanics mostly).
    Attacker: ${attacker.name} (Level ${attacker.level})
    Defender: ${defender.name} (Level ${defender.level})
    
    Briefly suggest the best strategy for the attacker. 
    Is the attacker faster? Does it have a type advantage? 
    What specific move type should be used?
    Keep it under 3 sentences. Tactical tone.
    Please answer in Chinese (Simplified).
    `;

    const response = await ai.models.generateContent({
      model: ADVICE_MODEL,
      contents: prompt,
    });
    
    return response.text || "暂无建议。";
  } catch (error: any) {
    console.error("Gemini advice error:", error);
    if (error.status === 429 || error.message?.includes('429') || error.toString().includes('RESOURCE_EXHAUSTED')) {
         return "API 调用配额已耗尽，请稍后重试。(Quota Exceeded)";
    }
    return "战术分析系统离线。";
  }
};