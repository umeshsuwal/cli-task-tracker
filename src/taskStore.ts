import * as fs from 'fs/promises';
import * as path from 'path';
import { NewTask, Task } from './types';

export interface TaskStore {
  loadTasks: () => Promise<Task[]>;
  saveTasks: (tasks: Task[]) => Promise<void>;
  filePath: string;
}

export type TaskMutationResult =
  | { success: true; tasks: Task[] }
  | { success: false; error: string; tasks: Task[] };

export interface AddTaskResult {
  success: true;
  task: Task;
  tasks: Task[];
}

export function createStore(filePath: string): TaskStore {
  async function loadTasks(): Promise<Task[]> {
    let raw: string;

    try {
      raw = await fs.readFile(filePath, 'utf-8');
    } catch (err: unknown) {
      if (isNodeError(err) && err.code === 'ENOENT') return [];
      throw err;
    }

    try {
      // JSON.parse cannot be proven to return Task[] at compile time, so this
      // assertion is the narrow, intentional boundary between raw disk data and typed app state.
      return JSON.parse(raw) as Task[];
    } catch (err: unknown) {
      if (err instanceof Error) {
        throw new Error(
          `${path.basename(filePath)} is corrupted and could not be parsed. ` +
            `Back it up and delete it to start fresh. (${err.message})`
        );
      }

      throw new Error(
        `${path.basename(filePath)} is corrupted and could not be parsed. ` +
          'Back it up and delete it to start fresh.'
      );
    }
  }

  async function saveTasks(tasks: Task[]): Promise<void> {
    await fs.writeFile(filePath, JSON.stringify(tasks, null, 2));
  }

  return { loadTasks, saveTasks, filePath };
}

export function nextId(tasks: Task[]): number {
  if (tasks.length === 0) return 1;
  return Math.max(...tasks.map((task) => task.id)) + 1;
}

export function addTask(tasks: Task[], text: string): AddTaskResult {
  const draft: NewTask = {
    text,
    completed: false,
  };

  const task: Task = {
    id: nextId(tasks),
    ...draft,
    createdAt: new Date().toISOString(),
  };

  return { success: true, task, tasks: [...tasks, task] };
}

export function completeTask(tasks: Task[], id: number): TaskMutationResult {
  const task = tasks.find((currentTask) => currentTask.id === id);
  if (!task) {
    return { success: false, error: `Task with id ${id} not found`, tasks };
  }

  const updatedTasks = tasks.map((currentTask) =>
    currentTask.id === id ? { ...currentTask, completed: true } : currentTask
  );
  return { success: true, tasks: updatedTasks };
}

export function deleteTask(tasks: Task[], id: number): TaskMutationResult {
  const exists = tasks.some((task) => task.id === id);
  if (!exists) {
    return { success: false, error: `Task with id ${id} not found`, tasks };
  }

  return { success: true, tasks: tasks.filter((task) => task.id !== id) };
}

const defaultStore = createStore(path.join(__dirname, '..', 'tasks.json'));

export const loadTasks = defaultStore.loadTasks;
export const saveTasks = defaultStore.saveTasks;
export const TASKS_FILE = defaultStore.filePath;

function isNodeError(error: unknown): error is NodeJS.ErrnoException {
  return typeof error === 'object' && error !== null && 'code' in error;
}