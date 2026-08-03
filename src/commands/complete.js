const { loadTasks, saveTasks, completeTask } = require('../taskStore');

async function complete(args) {
  const id = Number(args[0]);
  if (!id) {
    console.log('Usage: node index.js complete <id>');
    return;
  }

  const tasks = await loadTasks();
  const result = completeTask(tasks, id);

  if (!result.success) {
    console.log(result.error);
    return;
  }

  await saveTasks(result.tasks);
  console.log(`Completed task ${id}`);
}

module.exports = complete;