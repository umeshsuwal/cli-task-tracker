const fs = require('fs').promises;
const path = require('path');

const TASKS_FILE = path.join(__dirname, '..', 'tasks.json');

async function loadTasks() {
  let raw;
  try {
    raw = await fs.readFile(TASKS_FILE, 'utf-8');
  } catch (err) {
    if (err.code === 'ENOENT') return []; // first run, no file yet
    throw err;
  }

  try {
    return JSON.parse(raw);
  } catch (err) {
    throw new Error(
      `tasks.json is corrupted and could not be parsed. ` +
      `Back it up and delete it to start fresh. (${err.message})`
    );
  }
}

async function saveTasks(tasks) {
  await fs.writeFile(TASKS_FILE, JSON.stringify(tasks, null, 2));
}

function nextId(tasks) {
  if (tasks.length === 0) return 1;
  return Math.max(...tasks.map(t => t.id)) + 1;
}

module.exports = { loadTasks, saveTasks, nextId, TASKS_FILE };