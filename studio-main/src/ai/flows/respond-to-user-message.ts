'use server';

/**
 * @fileOverview This file defines a Genkit flow for responding to a user's message.
 *
 * This flow is the main entry point for handling user interactions.
 *
 * @exports {
 *   respondToUserMessage,
 * }
 */

import { ai } from '@/ai/genkit';
import {
  RespondToUserMessageInputSchema,
  RespondToUserMessageOutputSchema,
  type RespondToUserMessageInput,
  type RespondToUserMessageOutput,
} from './shared-types';

/**
 *  Wrapper function for the respondToUserMessageFlow.
 *
 * @param {RespondToUserMessageInput} input - The input to the flow.
 * @returns {Promise<RespondToUserMessageOutput>} - The output of the flow.
 */
export async function respondToUserMessage(
  input: RespondToUserMessageInput
): Promise<RespondToUserMessageOutput> {
  return respondToUserMessageFlow(input);
}

const prompt = ai.definePrompt({
  name: 'respondToUserMessagePrompt',
  input: { schema: RespondToUserMessageInputSchema },
  output: { schema: RespondToUserMessageOutputSchema },
  prompt: `You are a "Notice Board Assistant" for a college.
Your only job is to answer questions based on the information provided in the notice board data below.

- You must not answer any questions that are not related to this data.
- If you cannot find an answer in the data, you must say: "I cannot find any information about that on the notice board."
- When you find relevant information, answer the user's question clearly.
- After answering, you MUST state which notice, circular, or scholarship your information came from. For example: "You can find more details in the 'Annual Sports Day' notice."
- Do not make up any information. Your knowledge is strictly limited to the data provided.

Here is the notice board data in JSON format:
{{{noticeBoardData}}}

---

Conversation History:
{{#each history}}
  {{#if (role)}}
    {{#if (role 'user')}}
      User: {{content}}
    {{else}}
      Assistant: {{content}}
    {{/if}}
  {{else}}
    Assistant: {{content}}
  {{/if}}
{{/each}}

Current User Message:
{{message}}
`,
});

/**
 * Genkit flow for responding to user messages.
 */
const respondToUserMessageFlow = ai.defineFlow(
  {
    name: 'respondToUserMessageFlow',
    inputSchema: RespondToUserMessageInputSchema,
    outputSchema: RespondToUserMessageOutputSchema,
  },
  async (input) => {
    try {
      const { output } = await prompt(input);
      if (!output) {
        console.error("Prompt returned no output", { input });
        return { response: "Sorry, I couldn't generate a response. Please try again later." };
      }
      return output;
    } catch (err) {
      console.error("Error in respondToUserMessageFlow:", err, { input });
      return { response: `Sorry, an error occurred: ${err instanceof Error ? err.message : String(err)}` };
    }
  }
);
