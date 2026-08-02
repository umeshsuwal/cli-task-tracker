#!/usr/bin/env node
const add = require('./commands/add');
const list = require('./commands/list');
const complete = require('./commands/complete');
const del = require('./commands/delete');

async function main() {
  const args = process.argv.slice(2);
  const command = args[0];
  const rest = args.slice(1);

  try {
    if (command === 'add') {
      await add(rest);
    } else if (command === 'list') {
      await list(rest);
    } else if (command === 'complete') {
      await complete(rest);
    } else if (command === 'delete') {
      await del(rest);
    } else {
      console.log('Usage: node index.js <add|list|complete|delete> [args]');
    }
  } catch (err) {
    console.error('Error:', err.message);
    process.exitCode = 1;
  }
}

main();