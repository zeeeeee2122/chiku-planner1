
export type Priority = 'low' | 'medium' | 'high';

export interface Task {
  id: string;
  title: string;
  description: string;
  completed: boolean;
  priority: Priority;
  createdAt: number;
  startTime?: string;
  endTime?: string;
}

export interface AISuggestion {
  title: string;
  steps: string[];
}
