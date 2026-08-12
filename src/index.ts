#!/usr/bin/env node
import { add } from './commands/add';
import { complete } from './commands/complete';
import { del } from './commands/delete';
import { list } from './commands/list';

export async function main(): Promise<void> {
  const args = process.argv.slice(2);
  const command = args[0];
  const rest = args.slice(1);

  try {
    if (command === 'add') {
      await add(rest);
    } else if (command === 'list') {
      await list();
    } else if (command === 'complete') {
      await complete(rest);
    } else if (command === 'delete') {
      await del(rest);
    } else {
      console.log('Usage: node index.js <add|list|complete|delete> [args]');
    }
  } catch (err: unknown) {
    if (err instanceof Error) {
      console.error('Error:', err.message);
    } else {
      console.error('Error:', String(err));
    }
    process.exitCode = 1;
  }
}

main();