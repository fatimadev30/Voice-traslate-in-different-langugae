
import { GoogleGenAI, Type, Modality } from "@google/genai";
import { TranslationResult } from '../types';

if (!process.env.API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const translationSchema = {
  type: Type.OBJECT,
  properties: {
    detectedLanguage: {
      type: Type.STRING,
      description: 'The language detected from the original text. e.g. "Urdu"',
    },
    translatedText: {
      type: Type.STRING,
      description: 'The translated text.',
    },
  },
  required: ['detectedLanguage', 'translatedText'],
};

export async function detectAndTranslate(text: string, targetLanguage: string): Promise<TranslationResult> {
  try {
    const prompt = `First, identify the language of the following text. Second, translate it to ${targetLanguage}. Text: "${text}"`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: translationSchema,
      },
    });

    const jsonString = response.text.trim();
    const result = JSON.parse(jsonString);

    if (result && result.detectedLanguage && result.translatedText) {
      return result as TranslationResult;
    } else {
      throw new Error('Invalid response structure from Gemini API');
    }

  } catch (error) {
    console.error("Error in translation service:", error);
    throw new Error("Failed to translate text. Please try again.");
  }
}

export async function textToSpeech(text: string): Promise<string> {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [{ parts: [{ text: text }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: 'Kore' },
          },
        },
      },
    });
    
    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (!base64Audio) {
      throw new Error('No audio data received from Gemini API');
    }
    return base64Audio;
  } catch (error) {
    console.error("Error in text-to-speech service:", error);
    throw new Error("Failed to generate audio. Please try again.");
  }
}
