'use server';

/**
 * @fileOverview AI chatbot that suggests daily activities based on the current date, weather, and user preferences.
 *
 * - suggestDailyActivities - A function that suggests daily activities.
 * - SuggestDailyActivitiesInput - The input type for the suggestDailyActivities function.
 * - SuggestDailyActivitiesOutput - The return type for the suggestDailyActivities function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestDailyActivitiesInputSchema = z.object({
  date: z.string().describe('The current date.'),
  weather: z.string().describe('The current weather conditions.'),
  userPreferences: z.string().describe('The user preferences and interests.'),
});
export type SuggestDailyActivitiesInput = z.infer<typeof SuggestDailyActivitiesInputSchema>;

const SuggestDailyActivitiesOutputSchema = z.object({
  suggestions: z.array(z.string()).describe('A list of suggested daily activities.'),
  reasoning: z.string().describe('The reasoning behind the suggestions.'),
});
export type SuggestDailyActivitiesOutput = z.infer<typeof SuggestDailyActivitiesOutputSchema>;

export async function suggestDailyActivities(input: SuggestDailyActivitiesInput): Promise<SuggestDailyActivitiesOutput> {
  return suggestDailyActivitiesFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestDailyActivitiesPrompt',
  input: {schema: SuggestDailyActivitiesInputSchema},
  output: {schema: SuggestDailyActivitiesOutputSchema},
  prompt: `You are a personal daily activity planner. Consider the current date, weather, and user preferences to suggest daily activities.

Current Date: {{{date}}}
Weather: {{{weather}}}
User Preferences: {{{userPreferences}}}

Suggest a list of daily activities and provide reasoning for each suggestion.`,
});

const suggestDailyActivitiesFlow = ai.defineFlow(
  {
    name: 'suggestDailyActivitiesFlow',
    inputSchema: SuggestDailyActivitiesInputSchema,
    outputSchema: SuggestDailyActivitiesOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
