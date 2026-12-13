// Iterators and generators
// Scenario: a pizza kitchen that processes orders one at a time, lazily.

// 1. The iterator protocol by hand: an object with next() returning { value, done }.
const topping = ['onion', 'olives', 'paneer'];
const it = topping[Symbol.iterator]();
console.log(it.next(), it.next(), it.next(), it.next());

// 2. Making your own class iterable with [Symbol.iterator]
class OrderQueue {
  #orders = [];
  add(...orders) { this.#orders.push(...orders); return this; }
  [Symbol.iterator]() {
    let index = 0;
    const orders = this.#orders;
    return {
      next: () => index < orders.length ? { value: orders[index++], done: false } : { value: undefined, done: true },
    };
  }
}
const queue = new OrderQueue().add('Margherita', 'Farmhouse', 'Peppy Paneer');
for (const order of queue) console.log('baking', order);
console.log([...queue], Array.from(queue).length);
const [firstOrder, ...rest] = queue;
console.log(firstOrder, rest);

// 3. Generators: a function that can pause with yield
function* orderNumbers(start) {
  let n = start;
  while (true) yield `#${n++}`;     // infinite, but only computes on demand
}
const numbers = orderNumbers(101);
console.log(numbers.next().value, numbers.next().value, numbers.next().value);

// Helper to take the first n items from any iterable
function* take(iterable, n) {
  if (n <= 0) return;
  let count = 0;
  for (const item of iterable) {
    yield item;
    if (++count >= n) return;       // return() on the source runs when we leave the for-of
  }
}
console.log([...take(orderNumbers(500), 4)]);

// 4. Lazy pipelines: map/filter without building big arrays
function* mapIter(iterable, fn) { for (const x of iterable) yield fn(x); }
function* filterIter(iterable, fn) { for (const x of iterable) if (fn(x)) yield x; }
function* naturals() { let i = 1; while (true) yield i++; }

const evenSlices = take(filterIter(mapIter(naturals(), (n) => n * 3), (n) => n % 2 === 0), 4);
console.log([...evenSlices]);     // slices counted in threes, only the even ones

// 5. Two-way communication: next(value) becomes the result of yield
function* billingSession() {
  let total = 0;
  while (true) {
    const price = yield total;
    if (price === undefined) return `Final bill: ${total}`;
    total += price;
  }
}
const bill = billingSession();
bill.next();                 // run to the first yield
console.log(bill.next(250).value, bill.next(180).value, bill.next(90).value);
console.log(bill.next());    // { value: 'Final bill: 520', done: true }

// 6. yield* delegates to another iterable
function* fullMenu() {
  yield* ['Starter: soup'];
  yield* ['Main: lasagne', 'Main: calzone'];
  return 'closed';             // return values are NOT part of for-of
}
console.log([...fullMenu()]);

// 7. Generators are single-use
const spent = take(['a', 'b'], 2);
console.log([...spent], [...spent]);   // second spread is empty

// 8. Async generators + for await: values that arrive over time
async function* hourlyStock() {
  for (const qty of [40, 32, 25]) {
    await new Promise((resolve) => setTimeout(resolve, 5));
    yield qty;
  }
}
for await (const qty of hourlyStock()) console.log('dough balls left:', qty);

// 9. Object entries are iterable too
for (const [size, price] of Object.entries({ small: 199, large: 349 })) console.log(size, price);
