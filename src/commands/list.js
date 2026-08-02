const { loadTasks } = require('../taskStore');

async function list() {
  const tasks = await loadTasks();
  if (tasks.length === 0) {
    console.log('No tasks yet.');
    return;
  }
  const sorted = [...tasks].sort((a, b) => a.id - b.id);
  for (const task of sorted) {
    console.log(`${task.completed ? '[x]' : '[ ]'} ${task.id}  ${task.text}`);
  }
}

module.exports = list;