import { genkit } from 'genkit';
import { googleAI } from '@genkit-ai/googleai';
import 'dotenv/config'; // Load environment variables from .env
console.log(process.env.GEMINI_API_KEY);
export const ai = genkit({
  plugins: [
    googleAI({
      apiKey: process.env.GEMINI_API_KEY, // Use API key from .env
    }),
  ],
  model: 'googleai/gemini-2.5-flash',
});
