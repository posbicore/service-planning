'use server';

/**
 * @fileOverview AI-powered project optimization suggestions flow.
 *
 * - getProjectOptimizationSuggestions - A function that provides project optimization suggestions.
 * - ProjectOptimizationSuggestionsInput - The input type for the getProjectOptimizationSuggestions function.
 * - ProjectOptimizationSuggestionsOutput - The return type for the getProjectOptimizationSuggestions function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ProjectOptimizationSuggestionsInputSchema = z.object({
  projectData: z.string().describe('Detailed data about the project, including current status, timeline, and key metrics.'),
  userQuery: z.string().describe('Specific questions or areas of concern from the user regarding project optimization.'),
});
export type ProjectOptimizationSuggestionsInput = z.infer<typeof ProjectOptimizationSuggestionsInputSchema>;

const ProjectOptimizationSuggestionsOutputSchema = z.object({
  suggestions: z.string().describe('AI-powered suggestions for project optimizations and improvements, tailored to the user query.'),
  reasoning: z.string().describe('Explanation of why the suggestions are beneficial and how they can improve project outcomes.'),
});
export type ProjectOptimizationSuggestionsOutput = z.infer<typeof ProjectOptimizationSuggestionsOutputSchema>;

export async function getProjectOptimizationSuggestions(input: ProjectOptimizationSuggestionsInput): Promise<ProjectOptimizationSuggestionsOutput> {
  return projectOptimizationSuggestionsFlow(input);
}

const projectOptimizationSuggestionsPrompt = ai.definePrompt({
  name: 'projectOptimizationSuggestionsPrompt',
  input: {schema: ProjectOptimizationSuggestionsInputSchema},
  output: {schema: ProjectOptimizationSuggestionsOutputSchema},
  prompt: `You are an AI project management assistant. Analyze the provided project data and user query to generate actionable suggestions for project optimization and improvements.

Project Data: {{{projectData}}}
User Query: {{{userQuery}}}

Provide clear and concise suggestions, along with a brief explanation of the reasoning behind each suggestion. Focus on providing practical advice that the user can implement to enhance project outcomes.
\nSuggestions:
Reasoning:`, // Use newline to separate suggestions and reasoning in the prompt
});

const projectOptimizationSuggestionsFlow = ai.defineFlow(
  {
    name: 'projectOptimizationSuggestionsFlow',
    inputSchema: ProjectOptimizationSuggestionsInputSchema,
    outputSchema: ProjectOptimizationSuggestionsOutputSchema,
  },
  async input => {
    const {output} = await projectOptimizationSuggestionsPrompt(input);
    return output!;
  }
);
