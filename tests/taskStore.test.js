const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs').promises;
const path = require('path');
const {
  createStore,
  nextId,
  addTask,
  completeTask,
  deleteTask,
} = require('../src/taskStore');

// A separate test file — never the real tasks.json a human might be using.
const TEST_FILE = path.join(__dirname, 'tasks.test.json');
const store = createStore(TEST_FILE);

async function resetTestFile() {
  try {
    await fs.unlink(TEST_FILE);
  } catch (err) {
    if (err.code !== 'ENOENT') throw err;
  }
}

// --- Pure logic tests (no file I/O) ---

test('nextId returns 1 for an empty list', () => {
  assert.strictEqual(nextId([]), 1);
});

test('nextId returns max(id) + 1 for a non-empty list', () => {
  assert.strictEqual(nextId([{ id: 1 }, { id: 5 }, { id: 3 }]), 6);
});

test('addTask creates a task with the expected shape', () => {
  const result = addTask([], 'Buy milk');
  assert.strictEqual(result.success, true);
  assert.strictEqual(result.task.text, 'Buy milk');
  assert.strictEqual(result.task.completed, false);
  assert.strictEqual(result.task.id, 1);
  assert.strictEqual(typeof result.task.createdAt, 'string');
});

test('completeTask marks the matching task completed', () => {
  const tasks = [{ id: 1, text: 'Buy milk', completed: false }];
  const result = completeTask(tasks, 1);
  assert.strictEqual(result.success, true);
  assert.strictEqual(result.tasks[0].completed, true);
});

test('completeTask on a non-existent id returns a clear failure result', () => {
  const tasks = [{ id: 1, text: 'Buy milk', completed: false }];
  const result = completeTask(tasks, 999);
  assert.strictEqual(result.success, false);
  assert.strictEqual(result.error, 'Task with id 999 not found');
});

test('deleteTask removes the matching task', () => {
  const tasks = [{ id: 1, text: 'Buy milk', completed: false }];
  const result = deleteTask(tasks, 1);
  assert.strictEqual(result.success, true);
  assert.strictEqual(result.tasks.length, 0);
});

test('deleteTask on a non-existent id returns a clear failure result', () => {
  const tasks = [{ id: 1, text: 'Buy milk', completed: false }];
  const result = deleteTask(tasks, 999);
  assert.strictEqual(result.success, false);
  assert.strictEqual(result.error, 'Task with id 999 not found');
});

// --- File I/O tests, using the separate test store ---

test('loadTasks returns [] when the test file does not exist', async () => {
  await resetTestFile();
  const tasks = await store.loadTasks();
  assert.deepStrictEqual(tasks, []);
});

test('saveTasks then loadTasks round-trips data (list behavior)', async () => {
  await resetTestFile();
  const sample = [{ id: 1, text: 'Buy milk', completed: false, createdAt: new Date().toISOString() }];
  await store.saveTasks(sample);
  const loaded = await store.loadTasks();
  assert.deepStrictEqual(loaded, sample);
  await resetTestFile();
});

test('loadTasks throws a clear error on corrupted JSON', async () => {
  await resetTestFile();
  await fs.writeFile(TEST_FILE, '{ not valid json');
  await assert.rejects(store.loadTasks(), /corrupted/);
  await resetTestFile();
});