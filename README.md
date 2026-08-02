# CLI Task Tracker

A persistent command-line task tracker built using only Node.js core modules
(`fs.promises`, `path`, `process.argv`) — no npm dependencies.

## Usage

```bash
node src/index.js add "Buy milk"
node src/index.js list
node src/index.js complete 1
node src/index.js delete 1
```

Tasks are stored in `tasks.json` in the project root and persist between
separate runs of the script.

## Design Notes

### 1. Command Interface

| Command | Example | What it does |
|---|---|---|
| `add` | `node index.js add "Buy milk"` | Loads existing tasks, computes the next id as `(max existing id) + 1` (or `1` if empty), creates `{ id, text, completed: false, createdAt }`, appends it, writes the file back. |
| `list` | `node index.js list` | Loads tasks and prints each as `[ ] 3  Buy milk` (pending) or `[x] 2  Walk dog` (completed), sorted by id. Prints `No tasks yet.` if the list is empty. |
| `complete` | `node index.js complete 3` | Finds the task by id and sets `completed: true`. If the id doesn't exist, prints `Task 3 not found.` and leaves the file untouched. |
| `delete` | `node index.js delete 3` | Removes the task with that id. If the id doesn't exist, prints `Task 3 not found.` and leaves the file untouched. |

### 2. Data Shape

```json
{ "id": 1, "text": "Buy milk", "completed": false, "createdAt": "2026-01-15T10:00:00.000Z" }
```

**Id generation:** incrementing counter (`max(existing ids) + 1`), not
`Date.now()` or a random id. Ids stay small and easy to type on the command
line (`complete 3` vs `complete 1737000000123`), and using `max + 1` instead
of `length + 1` avoids id collisions after a task has been deleted.

### 3. File Structure

cli-task-tracker/
README.md
package.json
src/
index.js
taskStore.js
commands/
add.js
list.js
complete.js
delete.js
tests/
taskStore.test.js
tasks.json (gitignored — generated at runtime)


### 4. Error Cases

- **`tasks.json` doesn't exist yet (first run):** `taskStore.loadTasks`
  catches `ENOENT` specifically and returns `[]`. Treated as normal startup
  state, not an error.
- **`tasks.json` exists but contains invalid/corrupted JSON:** `JSON.parse`
  failure is caught and re-thrown as a clear error message telling the user
  to back up and delete the file to start fresh. `index.js` catches this at
  the top level and prints a clean one-line error instead of a stack trace.
- **`complete`/`delete` on a non-existent id:** prints `Task <id> not found.`
  and exits normally without writing to disk — a no-op, not a crash.
- **No command, or an unrecognized command:** prints a usage message listing
  all four commands.

## Tests

```bash
npm test
```

## Status

- [x] `add`
- [x] `list`
- [x] `complete`
- [x] `delete`