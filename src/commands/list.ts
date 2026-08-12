import { Task } from '../types';
import { loadTasks } from '../taskStore';

export async function list(): Promise<void> {
  const tasks: Task[] = await loadTasks();
  if (tasks.length === 0) {
    console.log('No tasks yet.');
    return;
  }

  const sortedTasks = [...tasks].sort((left, right) => left.id - right.id);
  for (const task of sortedTasks) {
    console.log(`${task.completed ? '[x]' : '[ ]'} ${task.id}  ${task.text}`);
  }
}