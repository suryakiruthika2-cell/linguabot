'use server';

/**
 * @fileOverview This file defines a Genkit flow for translating text.
 * @exports { translateText }
 */

import { ai } from '@/ai/genkit';
import {
  TranslateTextInputSchema,
  TranslateTextOutputSchema,
  type TranslateTextInput,
  type TranslateTextOutput,
} from './shared-types';

/**
 * Translates the given text to the specified language.
 *
 * @param {TranslateTextInput} input The text to translate and the target language.
 * @returns {Promise<TranslateTextOutput>} The translated text.
 */
export async function translateText(
  input: TranslateTextInput
): Promise<TranslateTextOutput> {
  return translateTextFlow(input);
}

const prompt = ai.definePrompt({
  name: 'translateTextPrompt',
  input: { schema: TranslateTextInputSchema },
  output: { schema: TranslateTextOutputSchema },
  prompt: `Translate the following text to {{language}}.

Text:
{{text}}
`,
});

const translateTextFlow = ai.defineFlow(
  {
    name: 'translateTextFlow',
    inputSchema: TranslateTextInputSchema,
    outputSchema: TranslateTextOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);
