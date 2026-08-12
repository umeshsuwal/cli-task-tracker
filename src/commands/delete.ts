import { Task } from '../types';
import { deleteTask, loadTasks, saveTasks } from '../taskStore';

export async function del(args: string[]): Promise<void> {
  const id = Number(args[0]);
  if (!id) {
    console.log('Usage: node index.js delete <id>');
    return;
  }

  const tasks: Task[] = await loadTasks();
  const result = deleteTask(tasks, id);

  if (!result.success) {
    console.log(result.error);
    return;
  }

  await saveTasks(result.tasks);
  console.log(`Deleted task ${id}`);
}