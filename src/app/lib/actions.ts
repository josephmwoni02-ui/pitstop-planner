
'use server';

import {
  generateDayPlanningIdeas,
  GenerateDayPlanningIdeasInput,
} from '@/ai/flows/generate-day-planning-ideas';
import {
  suggestDailyActivities,
  SuggestDailyActivitiesInput,
} from '@/ai/flows/suggest-daily-activities';
import { z } from 'zod';

const suggestActivitiesSchema = z.object({
  date: z.string(),
  weather: z.string(),
  userPreferences: z.string(),
});

export async function getAiSuggestions(data: SuggestDailyActivitiesInput) {
  const parsedData = suggestActivitiesSchema.safeParse(data);

  if (!parsedData.success) {
    throw new Error('Invalid input for AI suggestions.');
  }

  try {
    const result = await suggestDailyActivities(parsedData.data);
    return result;
  } catch (error) {
    console.error('Error in suggestDailyActivities flow:', error);
    throw new Error('Failed to get AI suggestions. Please try again later.');
  }
}

const planningIdeasSchema = z.object({
  interests: z.string(),
  currentDate: z.string(),
  weatherDescription: z.string(),
});

export async function getDayPlanningIdeas(data: GenerateDayPlanningIdeasInput) {
  const parsedData = planningIdeasSchema.safeParse(data);

  if (!parsedData.success) {
    throw new Error('Invalid input for day planning ideas.');
  }

  try {
    const result = await generateDayPlanningIdeas(parsedData.data);
    return result;
  } catch (error) {
    console.error('Error in generateDayPlanningIdeas flow:', error);
    throw new Error('Failed to get day planning ideas. Please try again later.');
  }
}
