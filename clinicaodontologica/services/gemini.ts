
import { GoogleGenAI } from "@google/genai";

export interface GeminiResult<T> {
  success: boolean;
  data?: T;
  isQuotaExceeded?: boolean;
  isOffTopic?: boolean;
  error?: string;
  fallback: T;
}

export const suggestBotResponse = async (userMessage: string, clinicName: string, dentistName: string): Promise<GeminiResult<string>> => {
  const systemInstruction = `Você é um assistente virtual especialista em atendimento ao cliente de uma clínica odontológica chamada ${clinicName}. 
  
  Sua conduta deve seguir estas regras rigorosas:
  1. Seu conhecimento é EXCLUSIVO para assuntos de odontologia (tratamentos, agendamentos, preços, horários e localização).
  2. Se o cliente fizer QUALQUER pergunta fora desse contexto (política, esportes, vida pessoal, piadas, etc.), você DEVE responder exatamente: "Desculpe, sou um assistente especializado apenas em atendimento odontológico. Por favor, reformule sua pergunta para assuntos relacionados à nossa clínica."
  3. Seja profissional, conciso e educado.
  4. Se o usuário persistir em assuntos fora de contexto, você não deve mais tentar ajudá-lo com esses tópicos.`;

  const prompt = userMessage;
  const fallback = `Olá! Sou o assistente da ${clinicName}. Como posso ajudar com sua saúde bucal hoje?`;

  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        systemInstruction,
        temperature: 0.1
      }
    });
    
    const text = response.text || fallback;
    const isOffTopic = text.includes("reformule sua pergunta para assuntos relacionados");

    return {
      success: true,
      data: text,
      isOffTopic,
      fallback
    };
  } catch (error: any) {
    const errorStr = JSON.stringify(error);
    const isQuotaExceeded = errorStr.includes('429') || errorStr.includes('RESOURCE_EXHAUSTED');
    return {
      success: false,
      isQuotaExceeded,
      error: error?.message,
      fallback
    };
  }
};

export const getClinicalInsights = async (appointments: any[]): Promise<GeminiResult<string[]>> => {
  const prompt = `Analise os dados e forneça 3 insights estratégicos curtos: ${JSON.stringify(appointments)}`;
  const fallback = ["Foco no atendimento humanizado.", "Otimize horários de pico.", "Verifique taxas de retorno."];

  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });
    return {
      success: true,
      data: response.text?.split('\n').filter(l => l.trim()).slice(0, 3) || fallback,
      fallback
    };
  } catch (error: any) {
    return { success: false, fallback };
  }
};
