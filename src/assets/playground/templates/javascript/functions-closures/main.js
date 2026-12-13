'use strict';
// Functions and closures
// Scenario: a bus-ticket counter that hands out numbered tickets and remembers state privately.

// Declarations are hoisted, expressions are not.
console.log(fare(12));
function fare(km) { return 10 + km * 1.5; }

const discounted = (km) => fare(km) * 0.9;
console.log(discounted(12));

// Default and rest parameters
function bookSeats(route, count = 1, ...passengerNames) {
  return `${route}: ${count} seat(s) for ${passengerNames.join(', ') || 'nobody yet'}`;
}
console.log(bookSeats('Pune-Mumbai'));
console.log(bookSeats('Pune-Mumbai', 2, 'Asha', 'Ravi'));

// A closure = a function + the variables it was born next to.
function createTicketCounter(prefix) {
  let last = 0;                       // private: nothing outside can touch it
  return function nextTicket() {
    last += 1;
    return `${prefix}-${String(last).padStart(3, '0')}`;
  };
}
const express = createTicketCounter('EXP');
const local = createTicketCounter('LOC');
console.log(express(), express(), local(), express());
// Each call to createTicketCounter makes its own `last`.

// Module pattern: several functions sharing one private state
function createCashDesk(opening) {
  let cash = opening;
  return {
    sell(amount) { cash += amount; return cash; },
    refund(amount) {
      if (amount > cash) throw new RangeError(`Cannot refund ${amount}, only ${cash} in drawer`);
      cash -= amount; return cash;
    },
    get balance() { return cash; },
  };
}
const desk = createCashDesk(500);
desk.sell(120);
console.log(desk.balance, desk.cash); // 620 undefined
try { desk.refund(9999); } catch (e) { console.log(e.name + ': ' + e.message); }

// Classic pitfall: var in a loop shares one variable
const wrong = [];
for (var i = 0; i < 3; i++) wrong.push(() => i);
console.log(wrong.map((f) => f()));  // [3, 3, 3]
const right = [];
for (let j = 0; j < 3; j++) right.push(() => j);
console.log(right.map((f) => f()));  // [0, 1, 2]

// Higher-order functions: functions that take or return functions
const compose = (...fns) => (x) => fns.reduceRight((acc, f) => f(acc), x);
const addGst = (x) => Math.round(x * 1.18);
const roundToTen = (x) => Math.ceil(x / 10) * 10;
console.log(compose(roundToTen, addGst)(231));   // 273 -> 280

// Memoization with a closure
function memoize(fn) {
  const cache = new Map();
  return (n) => {
    if (cache.has(n)) return cache.get(n);
    const result = fn(n);
    cache.set(n, result);
    return result;
  };
}
let calls = 0;
const slowSquare = memoize((n) => { calls++; return n * n; });
slowSquare(9); slowSquare(9); slowSquare(9);
console.log('square calls:', calls);   // 1

// Arrow functions have no own `this`; a regular function gets one decided by HOW it is called.
// Inside map() the callback is a plain call, so (in strict mode) `this` is undefined.
const route = {
  name: 'Route 21',
  stops: ['Depot', 'Market', 'College'],
  listRegular() {
    try { return this.stops.map(function (s) { return this.name + ': ' + s; }); }
    catch (e) { return e.message; }
  },
  listArrow() { return this.stops.map((s) => `${this.name}: ${s}`); },
};
console.log(route.listRegular());
console.log(route.listArrow());
