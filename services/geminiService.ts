import { GoogleGenAI, Chat, GenerateContentResponse } from "@google/genai";
import { ChatMessage } from '../types';

let ai: GoogleGenAI | null = null;
const getAI = () => {
    if (!ai) {
        // This relies on the execution environment correctly providing the API_KEY.
        const API_KEY = process.env.API_KEY;
        if (API_KEY) {
            ai = new GoogleGenAI({ apiKey: API_KEY });
        } else {
            // Log a warning instead of throwing, so the app doesn't crash.
            console.warn("API_KEY is not configured. AI features are unavailable.");
        }
    }
    return ai;
}

let chat: Chat | null = null;

function initializeChat(): Chat | null {
    if (chat) return chat;
    
    const geminiAI = getAI();
    if (!geminiAI) return null;

    chat = geminiAI.chats.create({
        model: 'gemini-2.5-flash',
        config: {
            systemInstruction: 'You are "Wedad AI", a friendly and helpful healthcare assistant for the Wedad Health Platform. Provide supportive and informative answers about general health, wellness, and nutrition. You are not a doctor and cannot give medical advice. If a user asks for a diagnosis or treatment, you must advise them to consult a real healthcare professional. Keep your answers concise and easy to understand. Respond in the language of the user\'s query.',
        },
    });
    return chat;
}

export const getChatbotResponseStream = async (message: string): Promise<AsyncGenerator<GenerateContentResponse>> => {
    const activeChat = initializeChat();
    if (!activeChat) {
        async function* errorStream() {
            yield { text: "AI service is not configured correctly." } as unknown as GenerateContentResponse;
        }
        return errorStream();
    }
    return activeChat.sendMessageStream({ message });
};

export const analyzeImageWithPrompt = async (prompt: string, imageBase64: string, mimeType: string): Promise<string> => {
    const geminiAI = getAI();
    if (!geminiAI) {
        return "AI service is not configured correctly.";
    }

    try {
        const imagePart = {
            inlineData: { data: imageBase64, mimeType },
        };
        const textPart = {
            text: `System instruction: You are a helpful medical analysis assistant. Analyze the following image based on the user's query. Provide a general observation and potential next steps. IMPORTANT: You must include a clear disclaimer that you are an AI assistant, not a medical professional, and your analysis is not a substitute for a professional medical diagnosis. The user must consult a qualified doctor.
            
            User query: "${prompt}"`,
        };

        const response = await geminiAI.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: { parts: [imagePart, textPart] },
        });

        return response.text;
    } catch (error) {
        const errorMessage = `An error occurred: ${(error as Error).message}`;
        console.error("Error analyzing image:", errorMessage);
        return errorMessage;
    }
};

export const performOCR = async (imageBase64: string, mimeType: string): Promise<string> => {
    const geminiAI = getAI();
    if (!geminiAI) {
        return "AI service is not configured correctly.";
    }
    try {
        const imagePart = {
            inlineData: { data: imageBase64, mimeType },
        };
        const textPart = {
            text: "Extract all the text from this image of a medical document or lab report. Format the output clearly.",
        };

        const response = await geminiAI.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: { parts: [textPart, imagePart] },
        });
        
        return response.text;
    } catch (error) {
        const errorMessage = `An error occurred: ${(error as Error).message}`;
        console.error("Error performing OCR:", errorMessage);
        return errorMessage;
    }
};
