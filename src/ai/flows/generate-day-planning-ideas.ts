'use server';
/**
 * @fileOverview Generates creative and unique ideas for planning the day.
 *
 * - generateDayPlanningIdeas - A function that generates day planning ideas.
 * - GenerateDayPlanningIdeasInput - The input type for the generateDayPlanningIdeas function.
 * - GenerateDayPlanningIdeasOutput - The return type for the generateDayPlanningIdeas function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateDayPlanningIdeasInputSchema = z.object({
  interests: z
    .string()
    .describe('A comma-separated list of the user\u2019s interests.'),
  currentDate: z
    .string()
    .describe('The current date in ISO format (YYYY-MM-DD).'),
  weatherDescription: z
    .string()
    .describe('A description of the current weather.'),
});
export type GenerateDayPlanningIdeasInput = z.infer<
  typeof GenerateDayPlanningIdeasInputSchema
>;

const GenerateDayPlanningIdeasOutputSchema = z.object({
  ideas: z.array(z.string()).describe('A list of creative day planning ideas.'),
});
export type GenerateDayPlanningIdeasOutput = z.infer<
  typeof GenerateDayPlanningIdeasOutputSchema
>;

export async function generateDayPlanningIdeas(
  input: GenerateDayPlanningIdeasInput
): Promise<GenerateDayPlanningIdeasOutput> {
  return generateDayPlanningIdeasFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateDayPlanningIdeasPrompt',
  input: {schema: GenerateDayPlanningIdeasInputSchema},
  output: {schema: GenerateDayPlanningIdeasOutputSchema},
  prompt: `You are a creative day planning assistant. Generate a list of unique and interesting ideas for planning the user's day, taking into account their interests, the current date, and the weather.

Interests: {{{interests}}}
Current Date: {{{currentDate}}}
Weather: {{{weatherDescription}}}

Ideas:`,
});

const generateDayPlanningIdeasFlow = ai.defineFlow(
  {
    name: 'generateDayPlanningIdeasFlow',
    inputSchema: GenerateDayPlanningIdeasInputSchema,
    outputSchema: GenerateDayPlanningIdeasOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
