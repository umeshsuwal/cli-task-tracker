const { loadTasks, saveTasks } = require('../taskStore');

async function complete(args) {
  const id = Number(args[0]);
  if (!id) {
    console.log('Usage: node index.js complete <id>');
    return;
  }

  const tasks = await loadTasks();
  const task = tasks.find(t => t.id === id);
  if (!task) {
    console.log(`Task ${id} not found.`);
    return;
  }

  task.completed = true;
  await saveTasks(tasks);
  console.log(`Completed task ${id}: ${task.text}`);
}

module.exports = complete;