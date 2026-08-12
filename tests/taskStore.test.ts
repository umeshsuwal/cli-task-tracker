import assert from 'node:assert/strict';
import fs from 'fs/promises';
import path from 'path';
import test from 'node:test';
import {
  addTask,
  completeTask,
  createStore,
  deleteTask,
  nextId,
} from '../src/taskStore';
import { Task } from '../src/types';

// A separate test file — never the real tasks.json a human might be using.
const TEST_FILE = path.join(__dirname, 'tasks.test.json');
const store = createStore(TEST_FILE);

async function resetTestFile(): Promise<void> {
  try {
    await fs.unlink(TEST_FILE);
  } catch (err: unknown) {
    if (isNodeError(err) && err.code !== 'ENOENT') throw err;
  }
}

function isNodeError(error: unknown): error is NodeJS.ErrnoException {
  return typeof error === 'object' && error !== null && 'code' in error;
}

// --- Pure logic tests (no file I/O) ---

test('nextId returns 1 for an empty list', () => {
  assert.strictEqual(nextId([]), 1);
});

test('nextId returns max(id) + 1 for a non-empty list', () => {
  const tasks: Task[] = [{ id: 1, text: 'a', completed: false, createdAt: '2026-01-01T00:00:00.000Z' }, { id: 5, text: 'b', completed: false, createdAt: '2026-01-02T00:00:00.000Z' }, { id: 3, text: 'c', completed: false, createdAt: '2026-01-03T00:00:00.000Z' }];
  assert.strictEqual(nextId(tasks), 6);
});

test('addTask creates a task with the expected shape', () => {
  const result = addTask([], 'Buy milk');
  assert.strictEqual(result.success, true);
  if (!result.success) {
    throw new Error('Expected addTask to succeed');
  }
  assert.strictEqual(result.task.text, 'Buy milk');
  assert.strictEqual(result.task.completed, false);
  assert.strictEqual(result.task.id, 1);
  assert.strictEqual(typeof result.task.createdAt, 'string');
});

test('completeTask marks the matching task completed', () => {
  const tasks: Task[] = [{ id: 1, text: 'Buy milk', completed: false, createdAt: '2026-01-01T00:00:00.000Z' }];
  const result = completeTask(tasks, 1);
  assert.strictEqual(result.success, true);
  if (!result.success) {
    throw new Error('Expected completeTask to succeed');
  }
  assert.strictEqual(result.tasks[0].completed, true);
});

test('completeTask on a non-existent id returns a clear failure result', () => {
  const tasks: Task[] = [{ id: 1, text: 'Buy milk', completed: false, createdAt: '2026-01-01T00:00:00.000Z' }];
  const result = completeTask(tasks, 999);
  assert.strictEqual(result.success, false);
  if (result.success) {
    throw new Error('Expected completeTask to fail');
  }
  assert.strictEqual(result.error, 'Task with id 999 not found');
});

test('deleteTask removes the matching task', () => {
  const tasks: Task[] = [{ id: 1, text: 'Buy milk', completed: false, createdAt: '2026-01-01T00:00:00.000Z' }];
  const result = deleteTask(tasks, 1);
  assert.strictEqual(result.success, true);
  if (!result.success) {
    throw new Error('Expected deleteTask to succeed');
  }
  assert.strictEqual(result.tasks.length, 0);
});

test('deleteTask on a non-existent id returns a clear failure result', () => {
  const tasks: Task[] = [{ id: 1, text: 'Buy milk', completed: false, createdAt: '2026-01-01T00:00:00.000Z' }];
  const result = deleteTask(tasks, 999);
  assert.strictEqual(result.success, false);
  if (result.success) {
    throw new Error('Expected deleteTask to fail');
  }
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
  const sample: Task[] = [{ id: 1, text: 'Buy milk', completed: false, createdAt: new Date().toISOString() }];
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