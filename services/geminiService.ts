
import { GoogleGenAI, Type } from "@google/genai";
import { StoryConfig, StoryTheme, StoryLength } from "../types";

// Simulação de verificação de quota (Seria substituído por chamadas reais ao Supabase)
const checkQuota = async (config: StoryConfig) => {
  // Em produção, aqui verificaríamos o perfil no DB
  // Simulando limite Free:
  const isFree = true; 
  const storiesToday = 0; // Pegaria do DB
  const libraryCount = 2; // Pegaria do DB

  if (isFree) {
    if (storiesToday >= 1) throw new Error("LIMIT_EXCEEDED");
    if (config.length !== StoryLength.SHORT) throw new Error("CREDITS_INSUFFICIENT");
    if (libraryCount >= 3) throw new Error("LIBRARY_FULL");
  }
};

const getAI = () => new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const generateStory = async (config: StoryConfig): Promise<{ title: string; content: string }> => {
  await checkQuota(config);
  
  const ai = getAI();
  const prompt = `Você é um contador de histórias infantis especialista... (JSON format) ...`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            content: { type: Type.STRING }
          },
          required: ["title", "content"]
        }
      }
    });

    return JSON.parse(response.text);
  } catch (error: any) {
    if (["LIMIT_EXCEEDED", "CREDITS_INSUFFICIENT", "LIBRARY_FULL"].includes(error.message)) {
      throw error;
    }
    return {
      title: "Uma Aventura Inesperada",
      content: "Houve um soluço na magia, tente novamente!"
    };
  }
};

// ... resto das funções generateStoryImage e generateAudio permanecem iguais ...
export const generateStoryImage = async (theme: StoryTheme, title: string): Promise<string | undefined> => {
  const ai = getAI();
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: { parts: [{ text: `Ilustração infantil digital: ${theme}, ${title}` }] },
      config: { imageConfig: { aspectRatio: "1:1" } }
    });
    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) return `data:image/png;base64,${part.inlineData.data}`;
    }
  } catch (e) {}
  return undefined;
};

export const generateAudio = async (text: string): Promise<string | undefined> => {
  const ai = getAI();
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [{ parts: [{ text: text.substring(0, 1000) }] }],
      config: {
        responseModalities: ["AUDIO"],
        speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } } }
      }
    });
    return response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
  } catch (e) {}
  return undefined;
};
