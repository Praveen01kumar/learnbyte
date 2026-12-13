// The Node.js event loop: who runs first?
// Scenario: a parcel sorting belt that schedules work in every possible way.
//
// The order Node follows after your script finishes:
//   1. process.nextTick callbacks      (the "tick queue", drained completely first)
//   2. promise callbacks / queueMicrotask (the microtask queue, drained completely)
//   3. then the loop turns: timers phase -> I/O callbacks -> check phase (setImmediate) -> close callbacks
//   4. after EVERY callback from step 3, nextTicks and microtasks run again

const fs = require('fs');

// ---- Part 1: the main script --------------------------------------------------------
console.log('1. script start (synchronous)');

setTimeout(() => console.log('8. setTimeout 0 (timers phase)'), 0);
setImmediate(() => console.log('9. setImmediate (check phase)'));

process.nextTick(() => console.log('4. process.nextTick'));
Promise.resolve().then(() => console.log('5. promise.then'));
queueMicrotask(() => console.log('6. queueMicrotask'));

(async () => {
  console.log('2. async function body runs synchronously until the first await');
  await null;
  console.log('7. code after await is a microtask');
})();

console.log('3. script end (synchronous)');

// ---- Part 2: timers are ordered by their delay, not by when you wrote them ------------
setTimeout(() => console.log('   timer 40ms'), 40);
setTimeout(() => console.log('   timer 20ms'), 20);
setTimeout(() => console.log('   timer 30ms'), 30);

// ---- Part 3: inside an I/O callback, setImmediate beats a 0ms timer -----------------
// We are now past the timers phase of this loop turn, so the check phase comes next.
setTimeout(() => {
  console.log('--- reading a file (I/O callback) ---');
  fs.readFile('main.js', () => {
    setImmediate(() => console.log('   io: setImmediate'));
    setTimeout(() => console.log('   io: setTimeout 0'), 0);
    process.nextTick(() => console.log('   io: nextTick runs before both'));
  });
}, 60);

// ---- Part 4: a long synchronous task delays every timer --------------------------------
setTimeout(() => {
  console.log('--- blocking the loop for 50ms ---');
  const start = Date.now();
  setTimeout(() => console.log(`   timer asked for 10ms, ran after ${Date.now() - start >= 50 ? '50+' : '<50'}ms`), 10);
  while (Date.now() - start < 50) {
    // busy-wait: nothing else can run, not even the 10ms timer that is already due
  }
}, 120);

// Output:
// 1. script start (synchronous)
// 2. async function body runs synchronously until the first await
// 3. script end (synchronous)
// 4. process.nextTick
// 5. promise.then
// 6. queueMicrotask
// 7. code after await is a microtask
// 8. setTimeout 0 (timers phase)
// 9. setImmediate (check phase)
//    timer 20ms
//    timer 30ms
//    timer 40ms
// --- reading a file (I/O callback) ---
//    io: nextTick runs before both
//    io: setImmediate
//    io: setTimeout 0
// --- blocking the loop for 50ms ---
//    timer asked for 10ms, ran after 50+ms
//
// Note: from the main script the order of "setTimeout 0" and "setImmediate" is not guaranteed
// (it depends on how fast the process starts). Inside an I/O callback it always is.
