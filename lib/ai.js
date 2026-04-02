import { GoogleGenAI } from '@google/genai';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function generateSummary(content) {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Summarize this blog in ~200 words:\n${content}`
    });
    return response.text;
  } catch (error) {
    console.error('Error generating summary:', error);
    return 'Summary could not be generated.';
  }
}
