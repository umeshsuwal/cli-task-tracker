# CLI Task Tracker (Strict TypeScript)

A command-line task tracker built with Node.js and migrated to strict TypeScript.
It supports four commands with persistent JSON storage:

- add
- list
- complete
- delete

## A3 Deliverables Snapshot

- Strict TypeScript enabled in `tsconfig.json` (`strict: true`)
- Single shared Task domain model in `src/types.ts`
- Async file I/O via `fs/promises`
- Zero `any` in source code
- One documented type assertion at the JSON boundary (`JSON.parse(raw) as Task[]`)

## Install

```bash
npm install
```

## Run

Use the CLI through npm scripts:

```bash
npm run task:add -- "Buy milk"
npm run task:list
npm run task:complete -- 1
npm run task:delete -- 1
```

Or run the entry point directly:

```bash
npm start -- list
```

## Type Check, Build, and Test

```bash
npm run typecheck
npm run build
npm test
```

## Clean Compiler Output Proof

Command run:

```bash
npx tsc --noEmit
```

Output:

```text
Command produced no output
```

No output indicates TypeScript found zero compile errors.

## Project Structure

```text
src/
  index.ts
  taskStore.ts
  types.ts
  commands/
    add.ts
    list.ts
    complete.ts
    delete.ts
tests/
  taskStore.test.ts
tasks.json
```
