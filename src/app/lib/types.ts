export interface Task {
  id: string;
  title: string;
  time: string; // "HH:MM"
  description: string;
  completed: boolean;
}

export interface AiSuggestions {
  suggestions: string[];
  reasoning: string;
}

export interface DayPlanIdeas {
  ideas: string[];
}
