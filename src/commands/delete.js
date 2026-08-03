const { loadTasks, saveTasks, deleteTask } = require('../taskStore');

async function del(args) {
  const id = Number(args[0]);
  if (!id) {
    console.log('Usage: node index.js delete <id>');
    return;
  }

  const tasks = await loadTasks();
  const result = deleteTask(tasks, id);

  if (!result.success) {
    console.log(result.error);
    return;
  }

  await saveTasks(result.tasks);
  console.log(`Deleted task ${id}`);
}

module.exports = del;