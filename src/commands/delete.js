const { loadTasks, saveTasks } = require('../taskStore');

async function del(args) {
  const id = Number(args[0]);
  if (!id) {
    console.log('Usage: node index.js delete <id>');
    return;
  }

  const tasks = await loadTasks();
  if (!tasks.some(t => t.id === id)) {
    console.log(`Task ${id} not found.`);
    return;
  }

  await saveTasks(tasks.filter(t => t.id !== id));
  console.log(`Deleted task ${id}.`);
}

module.exports = del;