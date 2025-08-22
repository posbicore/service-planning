import {genkit} from 'genkit';
import {googleAI} from '@genkit-ai/googleai';
import {next} from 'genkit/next';

export const ai = genkit({
  plugins: [googleAI(), next({basePath: '/api/genkit'})],
  model: 'googleai/gemini-2.0-flash',
});
