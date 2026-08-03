const fs = require('fs').promises;
const path = require('path');

function createStore(filePath) {
  async function loadTasks() {
    let raw;
    try {
      raw = await fs.readFile(filePath, 'utf-8');
    } catch (err) {
      if (err.code === 'ENOENT') return []; // first run, no file yet
      throw err;
    }

    try {
      return JSON.parse(raw);
    } catch (err) {
      throw new Error(
        `${path.basename(filePath)} is corrupted and could not be parsed. ` +
        `Back it up and delete it to start fresh. (${err.message})`
      );
    }
  }

  async function saveTasks(tasks) {
    await fs.writeFile(filePath, JSON.stringify(tasks, null, 2));
  }

  return { loadTasks, saveTasks, filePath };
}

function nextId(tasks) {
  if (tasks.length === 0) return 1;
  return Math.max(...tasks.map((t) => t.id)) + 1;
}

function addTask(tasks, text) {
  const task = {
    id: nextId(tasks),
    text,
    completed: false,
    createdAt: new Date().toISOString(),
  };
  return { success: true, task, tasks: [...tasks, task] };
}

function completeTask(tasks, id) {
  const task = tasks.find((t) => t.id === id);
  if (!task) {
    return { success: false, error: `Task with id ${id} not found`, tasks };
  }
  const updated = tasks.map((t) => (t.id === id ? { ...t, completed: true } : t));
  return { success: true, tasks: updated };
}

function deleteTask(tasks, id) {
  const exists = tasks.some((t) => t.id === id);
  if (!exists) {
    return { success: false, error: `Task with id ${id} not found`, tasks };
  }
  return { success: true, tasks: tasks.filter((t) => t.id !== id) };
}

const defaultStore = createStore(path.join(__dirname, '..', 'tasks.json'));

module.exports = {
  createStore,     
  nextId,
  addTask,
  completeTask,
  deleteTask,
  loadTasks: defaultStore.loadTasks,
  saveTasks: defaultStore.saveTasks,
  TASKS_FILE: defaultStore.filePath,
};