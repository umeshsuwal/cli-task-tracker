import { Task } from '../types';
import { addTask, loadTasks, saveTasks } from '../taskStore';

export async function add(args: string[]): Promise<void> {
  const text = args.join(' ').trim();
  if (!text) {
    console.log('Usage: node index.js add "<task text>"');
    return;
  }

  const tasks: Task[] = await loadTasks();
  const result = addTask(tasks, text);
  await saveTasks(result.tasks);

  console.log(`Added task ${result.task.id}: ${result.task.text}`);
}