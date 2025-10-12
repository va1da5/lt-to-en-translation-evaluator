import { GoogleGenAI } from "@google/genai";

export const getAiInstance = (apiKey: string) => {
  return new GoogleGenAI({
    apiKey: apiKey,
  });
};
