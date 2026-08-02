const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs').promises;
const { loadTasks, saveTasks, nextId, TASKS_FILE } = require('../src/taskStore');

// Each test cleans up tasks.json afterward so tests don't interfere with
// real usage or each other.
async function cleanup() {
  try {
    await fs.unlink(TASKS_FILE);
  } catch (err) {
    if (err.code !== 'ENOENT') throw err;
  }
}

test('loadTasks returns [] when tasks.json does not exist', async () => {
  await cleanup();
  const tasks = await loadTasks();
  assert.deepStrictEqual(tasks, []);
});

test('saveTasks then loadTasks round-trips data', async () => {
  await cleanup();
  const sample = [{ id: 1, text: 'Buy milk', completed: false, createdAt: new Date().toISOString() }];
  await saveTasks(sample);
  const loaded = await loadTasks();
  assert.deepStrictEqual(loaded, sample);
  await cleanup();
});

test('nextId returns 1 for an empty list', () => {
  assert.strictEqual(nextId([]), 1);
});

test('nextId returns max(id) + 1 for a non-empty list', () => {
  const tasks = [{ id: 1 }, { id: 5 }, { id: 3 }];
  assert.strictEqual(nextId(tasks), 6);
});

test('loadTasks throws a clear error on corrupted JSON', async () => {
  await cleanup();
  await fs.writeFile(TASKS_FILE, '{ not valid json');
  await assert.rejects(loadTasks(), /corrupted/);
  await cleanup();
});