export interface Task {
  id: number;
  text: string;
  completed: boolean;
  createdAt: string;
}

export type NewTask = Omit<Task, 'id' | 'createdAt'>;