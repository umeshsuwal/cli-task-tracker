import { Task } from '../types';
import { completeTask, loadTasks, saveTasks } from '../taskStore';

export async function complete(args: string[]): Promise<void> {
  const id = Number(args[0]);
  if (!id) {
    console.log('Usage: node index.js complete <id>');
    return;
  }

  const tasks: Task[] = await loadTasks();
  const result = completeTask(tasks, id);

  if (!result.success) {
    console.log(result.error);
    return;
  }

  await saveTasks(result.tasks);
  console.log(`Completed task ${id}`);
}