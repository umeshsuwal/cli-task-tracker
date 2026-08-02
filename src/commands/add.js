const { loadTasks, saveTasks, nextId } = require('../taskStore');

async function add(args) {
  const text = args.join(' ').trim();
  if (!text) {
    console.log('Usage: node index.js add "<task text>"');
    return;
  }

  const tasks = await loadTasks();
  const task = {
    id: nextId(tasks),
    text,
    completed: false,
    createdAt: new Date().toISOString(),
  };
  tasks.push(task);
  await saveTasks(tasks);

  console.log(`Added task ${task.id}: ${task.text}`);
}

module.exports = add;