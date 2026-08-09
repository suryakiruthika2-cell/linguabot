import { z } from 'genkit';

export const ConversationMessageSchema = z.object({
  role: z.enum(['user', 'bot']),
  content: z.string(),
});
export type ConversationMessage = z.infer<typeof ConversationMessageSchema>;

export const RespondToUserMessageInputSchema = z.object({
  message: z.string().describe('The current user message.'),
  history: z
    .array(ConversationMessageSchema)
    .describe('The history of previous messages in the conversation.'),
  noticeBoardData: z
    .string()
    .describe(
      'A JSON string representing all the data from the notice board.'
    ),
});
export type RespondToUserMessageInput = z.infer<
  typeof RespondToUserMessageInputSchema
>;

export const RespondToUserMessageOutputSchema = z.object({
  response: z.string().describe('The chatbot response.'),
});
export type RespondToUserMessageOutput = z.infer<
  typeof RespondToUserMessageOutputSchema
>;

export const TranslateTextInputSchema = z.object({
  text: z.string().describe('The text to be translated.'),
  language: z.string().describe('The target language for translation.'),
});
export type TranslateTextInput = z.infer<typeof TranslateTextInputSchema>;

export const TranslateTextOutputSchema = z.object({
  translatedText: z.string().describe('The translated text.'),
});
export type TranslateTextOutput = z.infer<typeof TranslateTextOutputSchema>;

export const TextToSpeechInputSchema = z.object({
  text: z.string().describe('The text to be converted to speech.'),
});
export type TextToSpeechInput = z.infer<typeof TextToSpeechInputSchema>;

export const TextToSpeechOutputSchema = z.object({
  audio: z
    .string()
    .describe(
      "The generated audio as a data URI. Expected format: 'data:audio/wav;base64,<encoded_data>'."
    ),
});
export type TextToSpeechOutput = z.infer<typeof TextToSpeechOutputSchema>;
