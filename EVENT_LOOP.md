# Understanding the JavaScript Event Loop

## The Call Stack

JavaScript runs on a single thread — only one piece of code executes at any moment. The call stack tracks that execution: calling a function pushes a frame onto the stack, returning pops it off. While anything sits on the stack, JavaScript won't check for other pending work. This is exactly why async patterns exist: JavaScript can't run two things at once, so it needs a way to start something slow and move on without blocking everything else.

## The Microtask Queue

When a Promise settles, its `.then()` callback isn't run immediately — it's placed into the microtask queue. Microtasks only run once the call stack is completely empty, and once that happens, JavaScript drains the entire queue, not just the first item — even if handling one microtask schedules another.

A quick example of that draining behavior:

```js
Promise.resolve().then(() => {
  console.log('first');
  Promise.resolve().then(() => console.log('nested'));
});
Promise.resolve().then(() => console.log('second'));
```

This logs "first", "second", then "nested" — both top-level callbacks were already queued before either ran, so they go first, in order. "nested" gets added partway through but still runs before the queue is considered empty, just last, since it was scheduled last.

## The Macrotask Queue

`setTimeout`, `setInterval`, and I/O callbacks (a finished file read, for instance) go into a separate macrotask queue. These are handled one at a time: JavaScript runs a single macrotask to completion, then checks the microtask queue again before picking up the next one.

A short example showing that "one at a time" behavior:

```js
setTimeout(() => console.log('first timer'), 0);
setTimeout(() => console.log('second timer'), 0);
```

Both log in the order scheduled — "first timer" then "second timer" — because macrotasks come off the queue strictly one at a time, in order, even with identical 0ms delays.

## The Rule That Ties It Together

After the call stack empties, all pending microtasks run before the next macrotask is even considered. This isn't because microtasks are inherently "faster" — they're prioritized as a complete batch, every cycle, ahead of the next timer or I/O callback, no matter how short that timer's delay was.

## A Concrete Example

```js
console.log('A');
setTimeout(() => console.log('B'), 0);
Promise.resolve().then(() => console.log('C'));
console.log('D');
```

This logs A, D, C, B — not A, B, C, D. Here's why, step by step:

1. `console.log('A')` is synchronous, runs immediately. Logs "A".
2. `setTimeout` schedules its callback into the macrotask queue. Even at 0ms, it waits its turn.
3. `Promise.resolve().then(...)` schedules its callback into the microtask queue.
4. `console.log('D')` runs immediately, same as step 1. Logs "D".
5. The call stack is now empty. Before touching the macrotask queue, JavaScript checks the microtask queue first and runs the Promise callback. Logs "C".
6. Only now, with the microtask queue empty, does JavaScript pick up the macrotask — the `setTimeout` callback. Logs "B".

The synchronous logs always happen first, and the microtask always wins the race against the macrotask — even though both were scheduled before the synchronous code finished.

**The takeaway:** a 0ms `setTimeout` doesn't mean "run immediately." It means "run as soon as possible, after the call stack clears and every pending microtask has drained." Once that clicks, Promise-heavy code stops feeling unpredictable — it's just an orderly, well-defined queue.