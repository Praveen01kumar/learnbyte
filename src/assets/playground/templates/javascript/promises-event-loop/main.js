// Promises, async/await and the event loop
// Scenario: an online order that checks stock, takes payment and ships. First, the ordering rules.

// ---- Part 1: who runs first? ----------------------------------------------
// Rule: all synchronous code, then every microtask (promise callbacks), then ONE timer task, then
// microtasks again, and so on.
console.log('1. sync: script starts');

setTimeout(() => console.log('7. macrotask: setTimeout 0'), 0);
setTimeout(() => console.log('8. macrotask: setTimeout 10'), 10);

Promise.resolve().then(() => console.log('4. microtask: promise.then'));
queueMicrotask(() => console.log('5. microtask: queueMicrotask'));

(async () => {
  console.log('2. sync: async function runs synchronously until its first await');
  await null;
  console.log('6. microtask: code after await');
})();

console.log('3. sync: script ends');

// Wait until the whole demo above has finished before part 2
await new Promise((resolve) => setTimeout(resolve, 30));
console.log('--- part 2 ---');

// ---- Part 2: promise basics ------------------------------------------------
const wait = (ms, value) => new Promise((resolve) => setTimeout(resolve, ms, value));
const checkStock = async (item) => { await wait(20); return { item, inStock: item !== 'lamp' }; };
const takePayment = async (amount) => { await wait(10); if (amount <= 0) throw new Error('invalid amount'); return `paid ${amount}`; };

// Chaining returns a NEW promise every time
const chain = await Promise.resolve(5).then((n) => n * 2).then((n) => n + 1);
console.log('chain result:', chain);

// Sequential: each step waits for the previous one
console.log(await checkStock('kettle'), await takePayment(799));

// Parallel: start everything first, then wait together (about 20ms instead of 30ms)
const [stock, payment] = await Promise.all([checkStock('kettle'), takePayment(799)]);
console.log(stock.inStock, payment);

// Promise.race and Promise.any
console.log(await Promise.race([wait(30, 'slow'), wait(5, 'fast')]));
console.log(await Promise.any([Promise.reject(new Error('x')), wait(5, 'first success')]));

// Errors: a rejection skips .then until a .catch
await takePayment(0).then(() => console.log('never printed')).catch((e) => console.log('caught:', e.message)).finally(() => console.log('cleanup done'));

// Pitfall: forgetting await inside a loop does not wait
const orders = ['kettle', 'lamp', 'fan'];
const wrong = orders.map(async (o) => (await checkStock(o)).inStock);
console.log(typeof wrong[0].then);   // function - these are Promises, not booleans
console.log(await Promise.all(wrong));

// Pitfall: forEach ignores the promises you return
const log = [];
orders.forEach(async (o) => { await wait(5); log.push(o); });
console.log('after forEach:', log.length);
await wait(15);
console.log('later:', log);

// Timeout helper using Promise.race
const withTimeout = (promise, ms) => Promise.race([promise, new Promise((_, reject) => setTimeout(() => reject(new Error(`timed out after ${ms}ms`)), ms))]);
try { await withTimeout(wait(50), 10); } catch (e) { console.log(e.message); }
