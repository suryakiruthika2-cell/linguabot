"use server";

import { respondToUserMessage, type RespondToUserMessageInput } from "@/ai/flows/respond-to-user-message";
import { translateText, type TranslateTextInput } from "@/ai/flows/translate-text";
import { textToSpeech, type TextToSpeechInput } from "@/ai/flows/text-to-speech";
import noticeBoardData from "@/lib/notice-board-data.json";

export async function getAiResponse(input: Omit<RespondToUserMessageInput, 'noticeBoardData'> & { language: string }) {
  try {
    const { language, ...chatInput } = input;
    
    // Augment the input with notice board data
    const fullInput: RespondToUserMessageInput = {
      ...chatInput,
      noticeBoardData: JSON.stringify(noticeBoardData),
    };
    
    const output = await respondToUserMessage(fullInput);

    if (language && language !== 'en') {
       const translatedOutput = await translateText({ text: output.response, language });
       return { success: true, response: translatedOutput.translatedText };
    }

    return { success: true, response: output.response };
  } catch (error) {
    console.error("AI response error:", error);
    return { success: false, error: "I'm sorry, I encountered an error. Please try again." };
  }
}

export async function getAudioResponse(input: TextToSpeechInput) {
  try {
    const output = await textToSpeech(input);
    return { success: true, audio: output.audio };
  } catch (error) {
    console.error("Text-to-speech error:", error);
    return { success: false, error: "I'm sorry, I couldn't generate audio for that message." };
  }
}
