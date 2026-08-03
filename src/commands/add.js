const { loadTasks, saveTasks, addTask } = require('../taskStore');

async function add(args) {
  const text = args.join(' ').trim();
  if (!text) {
    console.log('Usage: node index.js add "<task text>"');
    return;
  }

  const tasks = await loadTasks();
  const result = addTask(tasks, text);
  await saveTasks(result.tasks);

  console.log(`Added task ${result.task.id}: ${result.task.text}`);
}

module.exports = add;