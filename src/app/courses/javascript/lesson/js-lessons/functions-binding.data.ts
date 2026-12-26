import { JavaScriptLesson } from '../fundamentals-lesson/fundamentals-lesson.interface';

const decoratorsLesson: JavaScriptLesson = {
  title: `JavaScript Decorators and Forwarding: call, apply and Function Wrappers`,
  subtitle: `Wrap a function once and add logging, caching, timing or retries without touching the original code.`,
  introduction: [
    `Sooner or later you have a function that works and you want it to do a bit more. Log every call. Remember results so a slow lookup runs only once. Count how often it is used. Editing the function body for each of these wishes mixes unrelated jobs into one place, and it gets worse when you want the same extra behaviour on ten different functions. A JavaScript decorator solves this: it is a function that takes another function and returns a new one that behaves like the original, plus something extra.`,
    `The hard part is not the wrapping itself, which is four lines of code. The hard part is forwarding: making the wrapper pass along every argument, return the original result, and keep the right value of this when the wrapped function is a method. That is where call and apply come in, and that is where most homemade decorators quietly break.`,
    `You will build logging, counting, timing and caching decorators, see exactly why a naive wrapper loses this, fix it with call, apply and Reflect.apply, borrow array methods for array-like data, and finish with decorator factories and composition. Everything here is plain JavaScript and runs in Node 20.`
  ],
  sections: [
    {
      heading: `1. A decorator is a function that wraps a function`,
      paragraphs: [
        `Functions are values. You can pass one into another function, and you can return one from a function. A decorator uses both abilities: it receives the original function, builds a new function around it, and hands the new one back. Callers swap the original name for the decorated one and carry on as before.`,
        `Inside the wrapper you do three things in order: something before, the real call, something after. Whatever the wrapper returns is what the caller sees, so it must hand back the original result or the decorated function suddenly returns undefined. The wrapper keeps a reference to the original through a closure, which is why the original is still reachable long after the decorator call has finished.`,
        `Notice that the decorator never needs to know what the wrapped function does. It only needs to know that it can be called with some arguments and gives back some value. That ignorance is the point: one withLogging works for a tax calculator, a database query and a string formatter.`
      ],
      analogy: `Think of the gift-wrapping desk in a shop. The present inside does not change. The desk adds paper and a ribbon, and the customer still receives the same present. A different desk can add a gift receipt instead, and the present never knows.`,
      code: `function withLogging(fn) {
  return function (...args) {
    console.log("calling", fn.name, "with", args);
    const result = fn(...args);
    console.log("returned", result);
    return result;
  };
}

function cartTotal(prices, taxRate) {
  const subtotal = prices.reduce((sum, price) => sum + price, 0);
  return Math.round(subtotal * (1 + taxRate) * 100) / 100;
}

const loggedTotal = withLogging(cartTotal);
loggedTotal([12.5, 8, 3.25], 0.1);`,
      output: `calling cartTotal with [ [ 12.5, 8, 3.25 ], 0.1 ]
returned 26.13`,
      diagram: `caller --> wrapper --> original function
caller <-- wrapper <-- original function
          (before)   (call)   (after)`,
      note: `A wrapper that forgets the return statement is the single most common decorator bug. The original still runs, so nothing crashes; you just get undefined everywhere.`,
      mistakes: [
        `Forgetting to return the result from the wrapper. The decorated function then returns undefined and the failure shows up far away, for example as "TypeError: Cannot read properties of undefined (reading 'toFixed')".`,
        `Calling the original once to log and again to return. If the function has side effects, such as writing a row, they now happen twice.`,
        `Decorating in place and losing the original. Keep the original under its own name so tests and other callers can still reach it.`
      ],
      subsections: [
        {
          heading: `1.1 Counting calls`,
          paragraphs: [
            `A call counter is the smallest useful decorator with state. The wrapper owns a variable, bumps it on every call, and exposes it as a property on the returned function. Because each call to the decorator creates a fresh closure, two decorated functions keep separate counts.`,
            `Attaching the counter to the wrapper function works because functions are objects and can carry properties. Callers read it as plain data, for example when a test asserts that a lookup ran exactly once.`
          ],
          analogy: `A turnstile at a stadium. It does not care who walks through; it clicks once per person and keeps its own tally.`,
          code: `function withCounter(fn) {
  function counted(...args) {
    counted.calls += 1;
    return fn(...args);
  }
  counted.calls = 0;
  return counted;
}

const seatsLeft = (row) => 20 - row;
const trackedSeats = withCounter(seatsLeft);
trackedSeats(3);
trackedSeats(7);
trackedSeats(7);
console.log(trackedSeats.calls, trackedSeats(1));`,
          output: `3 19`,
          note: `Arguments are evaluated left to right, so trackedSeats.calls is read before the fourth call happens. That is why it prints 3, not 4.`
        },
        {
          heading: `1.2 Timing a call`,
          paragraphs: [
            `A timing decorator records how long the wrapped function took. Use performance.now(), which is available globally in Node and in browsers, and measure around the real call. Put the measurement in a finally block so a function that throws still reports its time.`,
            `To keep the demo deterministic, the example stores durations instead of printing them. In a real service you would push them to a metrics system or log anything slower than a threshold.`
          ],
          analogy: `A stopwatch held by a coach. The runner runs the same lap whether anyone is timing or not; the coach just notes the number when the lap ends, including laps where the runner trips.`,
          code: `function withTiming(fn, record) {
  return function (...args) {
    const start = performance.now();
    try {
      return fn(...args);
    } finally {
      record(performance.now() - start);
    }
  };
}

const durations = [];
const slowSum = withTiming((n) => {
  let total = 0;
  for (let i = 1; i <= n; i++) total += i;
  return total;
}, (ms) => durations.push(ms));

console.log(slowSum(1000000));
console.log(durations.length, durations[0] >= 0);`,
          output: `500000500000
1 true`,
          note: `Timing an async function this way measures only how long it took to create the promise. For async work you must await inside the wrapper.`
        }
      ]
    },
    {
      heading: `2. Caching decorators: remember results`,
      paragraphs: [
        `Caching, also called memoization, is the decorator everyone writes first. If a function is pure, meaning the same arguments always produce the same result and nothing else happens, you can store each result in a Map and return the stored value the next time. The expensive work runs once per distinct input.`,
        `The wrapper needs two things: a store that lives as long as the decorated function, and a key derived from the arguments. A Map is the right store because it accepts any value as a key and remembers insertion order. The check must use cache.has(key) rather than a truthiness test, otherwise a legitimately stored 0, false or empty string looks like a miss and gets recomputed.`,
        `Internally this is just a closure over a Map. The Map object is created once when the decorator runs, then every call to the returned function reads and writes the same Map. Nothing is shared between two different decorated functions, unless you pass them one on purpose.`
      ],
      analogy: `A librarian who writes the shelf location of a requested book on a sticky note. The first lookup walks the aisles. Every later request for the same title is answered from the note.`,
      code: `function memoize(fn) {
  const cache = new Map();
  return function (arg) {
    if (cache.has(arg)) {
      return cache.get(arg);
    }
    const result = fn(arg);
    cache.set(arg, result);
    return result;
  };
}

let lookups = 0;
function shippingZone(postcode) {
  lookups++;
  return postcode.startsWith("9") ? "west" : "east";
}

const fastZone = memoize(shippingZone);
console.log(fastZone("90210"), fastZone("10001"), fastZone("90210"));
console.log("real lookups:", lookups);`,
      output: `west east west
real lookups: 2`,
      note: `Only memoize pure functions. Caching a function that reads the clock or a database gives you stale answers that look correct.`,
      mistakes: [
        `Testing the cache with if (cache[key]) instead of cache.has(key). A cached 0 or empty string is treated as missing and recomputed every time.`,
        `Memoizing a function with side effects. The second call returns the stored value and silently skips the side effect, such as sending an email.`,
        `Letting the cache grow forever in a long-running server. Every new input adds an entry that is never freed.`
      ],
      subsections: [
        {
          heading: `2.1 Cache keys for several arguments`,
          paragraphs: [
            `The simple version above only works for one primitive argument. With several arguments you must build one key from all of them. The quick answer is JSON.stringify(args), which turns the argument list into a string such as [3,4].`,
            `This is fine for numbers, strings and plain data. It breaks for values JSON cannot represent: functions vanish, undefined inside arrays becomes null, and two different object instances with the same fields produce the same key, which may or may not be what you want. Decide on purpose.`
          ],
          analogy: `A restaurant remembering a regular order. Saying "the usual" is not enough if the person also changes the drink; the note has to include everything that affects the meal.`,
          code: `function memoizeMany(fn) {
  const cache = new Map();
  return function (...args) {
    const key = JSON.stringify(args);
    if (!cache.has(key)) {
      cache.set(key, fn(...args));
    }
    return cache.get(key);
  };
}

let computed = 0;
const parkingFee = memoizeMany((hours, isMember) => {
  computed++;
  return isMember ? hours * 2 : hours * 3;
});

console.log(parkingFee(4, true), parkingFee(4, true), parkingFee(4, false));
console.log("computed:", computed);`,
          output: `8 8 12
computed: 2`,
          note: `JSON.stringify([undefined]) gives "[null]", so f(undefined) and f(null) share a cache entry. Rare, but it bites when null and undefined mean different things.`
        },
        {
          heading: `2.2 A bounded cache`,
          paragraphs: [
            `A cache with no limit is a memory leak with good manners. A cheap fix uses the fact that a Map iterates in insertion order: when the size passes the limit, delete the first key, which is the oldest. That evicts by age of insertion, not by recent use, but it is simple and often enough.`,
            `If you need true least-recently-used behaviour, delete and re-insert the key on every hit so it moves to the end. That is one extra line and turns the same Map into an LRU cache.`
          ],
          analogy: `A small whiteboard in a cafe listing the last three specials. When a fourth is written, the oldest line is wiped to make room.`,
          code: `function memoizeLimited(fn, limit) {
  const cache = new Map();
  return function (key) {
    if (cache.has(key)) {
      const hit = cache.get(key);
      cache.delete(key);
      cache.set(key, hit);
      return hit;
    }
    const value = fn(key);
    cache.set(key, value);
    if (cache.size > limit) {
      cache.delete(cache.keys().next().value);
    }
    return value;
  };
}

const calls = [];
const upper = memoizeLimited((s) => { calls.push(s); return s.toUpperCase(); }, 2);
upper("a"); upper("b"); upper("a"); upper("c"); upper("b");
console.log(calls.join(","));`,
          output: `a,b,c,b`,
          note: `Trace it: "c" pushes the cache over its limit and evicts "b" (not "a", which was just used), so the final "b" is a miss and runs again.`
        }
      ]
    },
    {
      heading: `3. Forwarding the call: why this goes missing`,
      paragraphs: [
        `Everything so far wrapped plain functions. Methods are different. When you write wallet.balance(), JavaScript passes wallet as this to the function. If a decorator replaces that method with a wrapper that calls fn(...args), the original is now called as a bare function, and this is undefined in strict mode or the global object in sloppy mode. The method then reads properties off nothing.`,
        `The fix is to forward this explicitly. Function.prototype.call and Function.prototype.apply both invoke a function with a chosen this. They differ only in how arguments arrive: call takes them one by one, apply takes them as a single array-like. Inside a wrapper, this is whatever the caller used, so the wrapper writes fn.call(this, ...args) and the original sees the right object.`,
        `Reflect.apply(fn, thisArg, args) does the same thing and is slightly safer, because it still works if someone has overwritten fn.apply on a function object. In everyday code, fn.apply(this, args) is perfectly fine.`
      ],
      analogy: `A receptionist forwarding a phone call to the right desk. If she answers and then calls the desk without saying who is on the line, the desk has no idea who it is talking to. Forwarding means passing the caller along.`,
      code: `"use strict";

function withLogging(fn) {
  return function (...args) {
    console.log("->", fn.name);
    return fn.call(this, ...args);
  };
}

const wallet = {
  owner: "Mina",
  coins: 40,
  describe(prefix) {
    return prefix + " " + this.owner + " has " + this.coins;
  }
};

wallet.describe = withLogging(wallet.describe);
console.log(wallet.describe("Wallet:"));`,
      output: `-> describe
Wallet: Mina has 40`,
      diagram: `wallet.describe("Wallet:")
   |  this = wallet
   v
wrapper(...args)           <- this === wallet here
   |  fn.call(this, ...args)
   v
original describe          <- this === wallet again`,
      note: `Use a regular function expression for the wrapper, not an arrow. An arrow wrapper has no this of its own and would capture whatever this was where the decorator was written.`,
      mistakes: [
        `Writing fn(...args) inside a method wrapper. The original then throws "TypeError: Cannot read properties of undefined (reading 'owner')" in strict mode and modules.`,
        `Making the wrapper an arrow function. It looks tidy but this is taken from the surrounding scope, not from the caller.`,
        `Passing apply a list of separate arguments, as in fn.apply(this, a, b). apply wants exactly one array-like as its second parameter.`
      ],
      subsections: [
        {
          heading: `3.1 call: arguments one by one`,
          paragraphs: [
            `call(thisArg, arg1, arg2) runs the function immediately with the given this. It is the right tool when you already know how many arguments there are, or when you are spreading them yourself.`,
            `It is also how you run a method against an object that does not own it. The function does not care where it was defined; it only cares what this is at the moment of the call.`
          ],
          analogy: `Lending a colleague your stapler for one task. The stapler works for whoever holds it right now.`,
          code: `function summary(currency, note) {
  return this.name + " owes " + this.amount + " " + currency + " (" + note + ")";
}

const invoice = { name: "Priya", amount: 120 };
const other = { name: "Tomas", amount: 75 };

console.log(summary.call(invoice, "EUR", "due Friday"));
console.log(summary.call(other, "EUR", "paid"));`,
          output: `Priya owes 120 EUR (due Friday)
Tomas owes 75 EUR (paid)`,
          note: `If you pass null as the first argument in sloppy mode, this becomes the global object, not null. In strict mode it stays null.`
        },
        {
          heading: `3.2 apply: arguments in an array`,
          paragraphs: [
            `apply(thisArg, argsArray) does the same job but takes the arguments as one array or array-like object. Before spread syntax existed, this was the way to call a function with a list built at runtime. A decorator that stores arguments in an array can pass them along in one move.`,
            `Today fn.call(this, ...args) and fn.apply(this, args) are interchangeable for decorators. apply has a small edge when args is an array-like that is not iterable, such as an object with a length and numeric keys.`
          ],
          analogy: `Handing a kitchen a whole order slip instead of shouting dishes one at a time. Same meal, different delivery.`,
          code: `function bookSeats(show, ...seats) {
  return this.venue + ": " + show + " -> " + seats.join("+");
}

const hall = { venue: "Hall B" };
const request = ["Late Show", "A1", "A2", "A3"];

console.log(bookSeats.apply(hall, request));
console.log(bookSeats.call(hall, ...request));
console.log(Reflect.apply(bookSeats, hall, request));`,
          output: `Hall B: Late Show -> A1+A2+A3
Hall B: Late Show -> A1+A2+A3
Hall B: Late Show -> A1+A2+A3`,
          note: `Reflect.apply(target, thisArg, args) throws a TypeError if args is not an array-like, while apply on some engines is more forgiving about null. Pick one style and stay with it.`
        },
        {
          heading: `3.3 A decorator that works on methods`,
          paragraphs: [
            `Now combine the pieces. A decorator meant for methods must keep this, pass all arguments, and return the result. The version below also uses the debug-friendly rest parameter, so it works with any number of arguments.`,
            `Because the wrapper is applied to the prototype once, every instance shares the wrapped method and each call still receives its own this from the caller.`
          ],
          analogy: `A security guard at the door of a shared meeting room. Every team goes in through the same guard, and each team still gets its own meeting.`,
          code: `function logMethod(fn) {
  return function (...args) {
    const label = this.constructor.name + "." + fn.name;
    console.log(label, JSON.stringify(args));
    return fn.apply(this, args);
  };
}

class Library {
  constructor(name) { this.name = name; this.loans = []; }
  lend(title, days) {
    this.loans.push(title);
    return this.name + " lent " + title + " for " + days + " days";
  }
}

Library.prototype.lend = logMethod(Library.prototype.lend);
const city = new Library("City Library");
console.log(city.lend("Dune", 14));`,
          output: `Library.lend ["Dune",14]
City Library lent Dune for 14 days`,
          note: `The wrapper is the new Library.prototype.lend, so any method that reads fn.name from it later would see an empty string unless you copy the name across. Section 5 covers that.`
        }
      ]
    },
    {
      heading: `4. Method borrowing`,
      paragraphs: [
        `Method borrowing means calling a method from one object while pointing this at a different object. It works because most built-in methods are generic: they read this, look at its length and indexed elements, and do their job. They do not insist that this is a real array.`,
        `The classic target is an array-like object: something with a length and numbered keys, such as the old arguments object, a NodeList, or an object you built by hand. It has no join or slice of its own, so you borrow them from Array.prototype and call them with the array-like as this.`,
        `These days Array.from(arrayLike) or spread syntax on an iterable is clearer and usually what you want. Borrowing is still worth knowing because older code is full of it and because the idea, running a method on a foreign this, is the core of call and apply.`
      ],
      analogy: `Borrowing a neighbour's ladder. The ladder does not care whose house it leans against, as long as the wall is tall enough and has the right shape.`,
      code: `const attendance = { 0: "Asha", 1: "Ben", 2: "Chloe", length: 3 };

const joined = Array.prototype.join.call(attendance, " | ");
console.log(joined);

const copy = Array.prototype.slice.call(attendance, 1);
console.log(copy, Array.isArray(copy));

console.log(typeof attendance.join);`,
      output: `Asha | Ben | Chloe
[ 'Ben', 'Chloe' ] true
undefined`,
      note: `The result of slice is a genuine array, so from here on you can use map, filter and the rest on it.`,
      mistakes: [
        `Borrowing from a string with a method that mutates, for example Array.prototype.reverse.call("abc"). Strings are immutable, so you get "TypeError: Cannot assign to read only property '0' of object '[object String]'".`,
        `Forgetting the length property. Without it, generic methods treat the object as empty and quietly return an empty result.`,
        `Reaching for borrowing when Array.from would do the job in one readable line.`
      ],
      subsections: [
        {
          heading: `4.1 Turning arguments into an array`,
          paragraphs: [
            `Regular functions get a built-in arguments object, which is array-like but has no array methods. Borrowing slice from Array.prototype turns it into a real array. Rest parameters made this unnecessary in new code, since ...rest is already an array, but you will meet the older form often.`,
            `Arrow functions have no arguments object at all, so this trick only applies to regular functions.`
          ],
          analogy: `A visitor's paper list that cannot be sorted like a spreadsheet until somebody types it into one.`,
          code: `function average() {
  const numbers = Array.prototype.slice.call(arguments);
  const total = numbers.reduce((sum, n) => sum + n, 0);
  return total / numbers.length;
}

function averageModern(...marks) {
  return marks.reduce((sum, n) => sum + n, 0) / marks.length;
}

console.log(average(70, 80, 90));
console.log(averageModern(70, 80, 90));`,
          output: `80
80`,
          note: `Both functions give the same answer. Prefer the rest-parameter version in anything you write today.`
        },
        {
          heading: `4.2 Math.max with an array`,
          paragraphs: [
            `Math.max takes separate arguments, not an array. Math.max([1, 2]) returns NaN. Math.max.apply(null, list) unpacks an array into arguments, and it was the standard fix for years. This is a case where apply's array parameter earned its keep.`,
            `Spread does the same job: Math.max(...list). Both put every element on the call stack, so a list with several hundred thousand items throws a RangeError. For huge arrays use a loop or reduce.`
          ],
          analogy: `Asking a cashier to compare prices by reading them off a printed list instead of holding each item up one by one.`,
          code: `const dailySales = [120, 340, 95, 410, 205];

console.log(Math.max(dailySales));
console.log(Math.max.apply(null, dailySales));
console.log(Math.max(...dailySales));

const best = dailySales.reduce((top, v) => (v > top ? v : top), -Infinity);
console.log(best);`,
          output: `NaN
410
410
410`,
          note: `Math.max() with no arguments returns -Infinity, which is the right starting point for the reduce version.`
        }
      ]
    },
    {
      heading: `5. Decorator factories, composition and preserved metadata`,
      paragraphs: [
        `A decorator that needs settings, such as how many retries or how long to cache, is written as a decorator factory: a function that takes the settings and returns the real decorator. You call it as retry(3)(fetchPrice). The extra layer is just a closure holding the setting.`,
        `Decorators compose. You can wrap an already wrapped function, and the outermost wrapper runs first on the way in and last on the way out. Order matters: logging outside caching logs every call, while logging inside caching logs only the misses.`,
        `One thing wrappers destroy is metadata. The wrapper has its own name, usually empty or "anonymous", its own length of zero when it uses a rest parameter, and none of the custom properties the original had. If other code depends on fn.name or fn.length, copy what matters onto the wrapper with Object.defineProperty, because name and length are not writable by plain assignment.`
      ],
      analogy: `Layers of clothing. A scarf over a coat is not the same as a coat over a scarf, even though both outfits contain the same two items.`,
      code: `function retry(times) {
  return function (fn) {
    return function (...args) {
      let lastError;
      for (let attempt = 1; attempt <= times; attempt++) {
        try {
          return fn.apply(this, args);
        } catch (error) {
          lastError = error;
          console.log("attempt", attempt, "failed:", error.message);
        }
      }
      throw lastError;
    };
  };
}

let failuresLeft = 2;
function fetchRate() {
  if (failuresLeft-- > 0) throw new Error("timeout");
  return 1.08;
}

console.log(retry(3)(fetchRate)());`,
      output: `attempt 1 failed: timeout
attempt 2 failed: timeout
1.08`,
      note: `Retrying only makes sense for operations that are safe to repeat. Charging a card inside a retry loop is how people get billed twice.`,
      mistakes: [
        `Writing retry(fetchRate) when the decorator is a factory. You get the inner decorator back, not a decorated function, and calling it returns another function instead of a value.`,
        `Composing decorators in the wrong order and then wondering why the cache logs nothing. Read the stack from the outside in.`,
        `Assuming wrapper.name equals the original name. Code that builds log labels from fn.name prints "" or "anonymous".`
      ],
      subsections: [
        {
          heading: `5.1 Composing decorators in order`,
          paragraphs: [
            `Wrapping twice gives two layers. The decorator applied last is the outermost one, so it sees the call first. Printing a label on the way in and out makes the order visible.`,
            `A small compose helper that applies a list of decorators from right to left removes the nesting and keeps the intent readable in a pipeline of three or four.`
          ],
          analogy: `Nesting dolls. You open the biggest doll first and reach the smallest last, then the order reverses on the way back.`,
          code: `const tag = (label) => (fn) => function (...args) {
  console.log("in ", label);
  const result = fn.apply(this, args);
  console.log("out", label);
  return result;
};

const compose = (...decorators) => (fn) =>
  decorators.reduceRight((wrapped, decorate) => decorate(wrapped), fn);

const ticketPrice = (age) => (age < 12 ? 5 : 9);
const decorated = compose(tag("outer"), tag("inner"))(ticketPrice);
console.log(decorated(30));`,
          output: `in  outer
in  inner
out inner
out outer
9`,
          note: `compose(a, b)(fn) means a wraps b wraps fn, matching how you would read function composition in maths.`
        },
        {
          heading: `5.2 Keeping name and length`,
          paragraphs: [
            `Function name and length are configurable but not writable, so assigning wrapper.name = "x" does nothing in sloppy mode and throws in strict mode. Use Object.defineProperty, which can change a configurable property.`,
            `Copy only what you need. Custom own properties of the original can be copied with Object.assign, and the prototype can be carried over with Object.setPrototypeOf if the function is a constructor, though decorating constructors is its own can of worms.`
          ],
          analogy: `Putting a name tag on the gift-wrapped present so the recipient can tell which one is theirs.`,
          code: `"use strict";

function untouched(fn) {
  return function (...args) { return fn(...args); };
}

function labelled(fn) {
  const wrapper = function (...args) { return fn(...args); };
  Object.defineProperty(wrapper, "name", { value: fn.name });
  Object.defineProperty(wrapper, "length", { value: fn.length });
  return wrapper;
}

function convert(amount, rate) { return amount * rate; }

console.log(untouched(convert).name === "", untouched(convert).length);
console.log(labelled(convert).name, labelled(convert).length);

try { untouched(convert).name = "x"; } catch (e) { console.log(e.constructor.name); }`,
          output: `true 0
convert 2
TypeError`,
          note: `Frameworks that read fn.length to decide how many arguments to inject will misbehave on an unlabelled wrapper.`
        }
      ]
    }
  ],
  challenge: `Write a decorator once(fn) that lets a function run only the first time it is called. Later calls must return the first result without running fn again, and must keep the correct this when used on a method.`,
  solution: `function once(fn) {
  let done = false;
  let value;
  return function (...args) {
    if (!done) {
      value = fn.apply(this, args);
      done = true;
    }
    return value;
  };
}

const gate = {
  label: "North gate",
  open: once(function (guard) {
    return this.label + " opened by " + guard;
  })
};

console.log(gate.open("Dana"));
console.log(gate.open("Eli"));
// North gate opened by Dana
// North gate opened by Dana`,
  miniProject: {
    title: `Library desk service with logging, caching and retries`,
    description: [
      `A library desk object has a method that looks up a book's shelf code from a slow catalogue. The first lookup of the day fails once because the catalogue is warming up.`,
      `You will stack three decorators on the method: retry, cache and logging. Because they are applied to a method, each wrapper has to forward this and the arguments correctly. The log shows which calls actually reached the catalogue.`
    ],
    code: `const logCalls = (fn) => function (...args) {
  console.log("lookup", args[0]);
  return fn.apply(this, args);
};

const cacheByFirstArg = (fn) => {
  const store = new Map();
  return function (key, ...rest) {
    if (!store.has(key)) store.set(key, fn.call(this, key, ...rest));
    return store.get(key);
  };
};

const retry = (times) => (fn) => function (...args) {
  for (let i = 1; ; i++) {
    try { return fn.apply(this, args); }
    catch (e) { if (i >= times) throw e; console.log("retrying", args[0]); }
  }
};

const desk = {
  branch: "Central",
  warm: false,
  shelfFor(title) {
    if (!this.warm) { this.warm = true; throw new Error("catalogue starting"); }
    return this.branch + "/" + title.slice(0, 3).toUpperCase();
  }
};

desk.shelfFor = logCalls(cacheByFirstArg(retry(2)(desk.shelfFor)));
console.log(desk.shelfFor("Emma"));
console.log(desk.shelfFor("Emma"));
console.log(desk.shelfFor("Ulysses"));`,
    output: `lookup Emma
retrying Emma
Central/EMM
lookup Emma
Central/EMM
lookup Ulysses
Central/ULY`
  },
  commonMistakes: [
    `Using an arrow function as the wrapper for a method decorator, which freezes this to the decorator's own scope instead of the caller.`,
    `Forgetting to return the original result, so the decorated function returns undefined.`,
    `Passing arguments to the original in a different shape than they arrived, for example wrapping them in an array when the original expects them spread.`,
    `Caching impure functions, or caching with a key that ignores some arguments, so different calls collide.`,
    `Letting a memoize cache grow without any limit in a long-lived process.`,
    `Assuming the decorated function has the same name, length and properties as the original.`,
    `Reading arguments inside an arrow function and getting the outer function's arguments, or a ReferenceError at module level.`,
    `Timing or retrying async functions as if they were synchronous, so the wrapper never waits for the promise.`
  ],
  bestPractices: [
    `Always write the wrapper as a regular function and forward this with apply or call, even for decorators you currently use on plain functions.`,
    `Accept ...args and forward them all. A decorator should not need to know the original's signature.`,
    `Return exactly what the original returned, and rethrow what it threw.`,
    `Keep decorators small and single-purpose, then combine them with compose rather than writing one wrapper that does four things.`,
    `Give every cache an eviction rule or a clear lifetime, and document which functions are safe to memoize.`,
    `Copy name and length onto wrappers when other code reads them, and keep a reference to the undecorated function for tests.`,
    `Handle async functions deliberately: await inside the wrapper, or return the promise chain, and measure after it settles.`
  ],
  prerequisites: [
    `You should be comfortable with functions as values and closures, since every decorator relies on a closure holding the original function.`,
    `Rest parameters and spread syntax are used throughout, so know how ...args collects and spreads values.`,
    `A basic grasp of how this works in method calls will make the forwarding section much easier to follow.`
  ],
  summary: [
    `A decorator takes a function and returns a new function that adds behaviour around the original call.`,
    `The wrapper must return the original result and rethrow the original errors, otherwise callers see different behaviour.`,
    `Method wrappers have to be regular functions that forward this with call, apply or Reflect.apply.`,
    `call takes arguments one by one, apply takes an array-like. With spread, either works inside a decorator.`,
    `Memoization needs a pure function, a sensible key for all arguments and a way to limit cache growth.`,
    `Built-in array methods are generic, so you can borrow them for array-like objects with call or apply.`,
    `Decorator factories add a layer of closure for settings, and the order of composition decides which wrapper runs first.`,
    `Wrappers lose name, length and custom properties unless you copy them across with Object.defineProperty.`
  ],
  reviewQuestions: [
    {
      question: `Why does a decorated method often throw "Cannot read properties of undefined"?`,
      answer: `The wrapper called the original as fn(...args), so this was no longer the object the method was called on. In strict mode this is undefined and any this.property read fails. Use fn.apply(this, args) inside a regular function wrapper.`,
      code: `function broken(fn) { return function (...a) { return fn(...a); }; }
const user = { name: "Rae", hello() { return this.name; } };
user.hello = broken(user.hello);
try { user.hello(); } catch (e) { console.log(e.constructor.name); }
// prints TypeError in strict mode, undefined result in sloppy mode`
    },
    {
      question: `What is the difference between call and apply?`,
      answer: `Both call a function with an explicit this. call receives arguments as a list, apply receives them as one array-like. They return the function's result and run it immediately.`
    },
    {
      question: `How would you make a memoized function accept more than one argument?`,
      answer: `Build a single cache key from all arguments, commonly JSON.stringify(args) for plain data, or nested Maps when arguments are objects that should be compared by identity.`
    },
    {
      question: `What does method borrowing mean?`,
      answer: `Calling a method of one object with another object as this. Generic built-ins such as Array.prototype.slice only read length and indexed properties, so they work on any array-like object.`
    }
  ],
  faq: [
    {
      question: `What is a decorator function in JavaScript?`,
      answer: `It is an ordinary higher-order function: it accepts a function, wraps it, and returns the wrapper. It is not the same as the proposed @decorator syntax for classes, although the idea is related.`
    },
    {
      question: `Should I use call or apply inside a wrapper?`,
      answer: `Either one. fn.apply(this, args) and fn.call(this, ...args) behave the same for real arrays. Reflect.apply is a good choice if you worry about fn.apply being overwritten.`
    },
    {
      question: `Why does Math.max(array) return NaN?`,
      answer: `Math.max expects separate numbers. An array is converted to a string and then a number, which fails. Pass the elements with spread or apply.`,
      code: `console.log(Math.max(...[4, 9, 2]));
// 9`
    }
  ],
  furtherReading: [
    { label: `MDN: Function.prototype.call()`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Function/call` },
    { label: `MDN: Function.prototype.apply()`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Function/apply` },
    { label: `MDN: Reflect.apply()`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Reflect/apply` },
    { label: `MDN: Closures`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Closures` }
  ],
  related: [
    { label: `Function binding`, path: `/javascript/v1/advanced-working/function-binding` },
    { label: `Arrow functions revisited`, path: `/javascript/v1/advanced-working/arrow-revisited` },
    { label: `Function object, NFE and the new Function syntax`, path: `/javascript/v1/advanced-working/function-object` }
  ],
  metaTitle: `JavaScript Decorators, call and apply | Learnbyte`,
  metaDescription: `Learn JavaScript decorators and forwarding: wrap functions with logging, caching and retries, keep this with call and apply, and borrow array methods safely.`,
  keywords: [`javascript decorators`, `call and apply`, `function wrapper`, `memoize function`, `method borrowing`, `javascript forwarding`],
  level: `intermediate`,
  readTime: 15
};

const functionBindingLesson: JavaScriptLesson = {
  title: `JavaScript Function Binding: bind(), Lost this and Partial Application`,
  subtitle: `Understand why a method stops working when you pass it around, and fix it with bind in a way you can explain.`,
  introduction: [
    `You write a tidy object with a method, pass that method to setTimeout or an array helper, and suddenly it reads undefined where your data used to be. Nothing in the method changed. What changed is how it was called. This lost this problem is the most common JavaScript surprise after equality, and function binding is the standard cure.`,
    `Function binding with bind() creates a new function whose this is fixed in advance, and optionally some of its arguments too. That second ability, partial application, is useful on its own: you can turn a general function into a specialised one without writing a wrapper by hand.`,
    `This lesson starts from the failure so you can see precisely why it happens, then moves through bind, partial application, the odd properties of bound functions, and the patterns people use to bind methods in classes and class-like objects. Snippets run in Node 20 unless marked otherwise.`
  ],
  sections: [
    {
      heading: `1. Losing this when a method travels`,
      paragraphs: [
        `The value of this is not stored in a function. It is decided at the moment of the call, by looking at how the call is written. If you write kiosk.announce(), there is an object left of the dot, so this is kiosk. If you write announce() with nothing left of the dot, there is no receiver and this falls back to undefined in strict mode or the global object in sloppy mode.`,
        `That is the whole trick behind the bug. When you write const detached = kiosk.announce, you copy only the function. The connection to kiosk is not part of the function, so it does not travel. Calling detached() later is a plain call. Class bodies and ES modules are always strict, so in modern code you will usually see an error rather than a silent undefined.`,
        `Engines do not warn you at the point of copying. The failure appears later, inside the method, at the first this.something. That distance between cause and symptom is why this bug is annoying to trace.`
      ],
      analogy: `A work phone belongs to a desk, and calls to it are answered as "reception". If you carry the handset into a corridor, it still rings, but nobody there knows whose reception it is.`,
      code: `"use strict";

const kiosk = {
  location: "Platform 4",
  announce() {
    return "Next train from " + this.location;
  }
};

console.log(kiosk.announce());

const detached = kiosk.announce;
try {
  console.log(detached());
} catch (error) {
  console.log(error.constructor.name + ": " + error.message);
}`,
      output: `Next train from Platform 4
TypeError: Cannot read properties of undefined (reading 'location')`,
      diagram: `kiosk.announce()     ->  receiver = kiosk     ->  this = kiosk
const f = kiosk.announce
f()                  ->  no receiver          ->  this = undefined (strict)`,
      note: `In sloppy-mode scripts the same code prints "Next train from undefined" because this becomes the global object and globalThis.location is undefined. No error, just wrong data, which is worse.`,
      mistakes: [
        `Assuming a method remembers the object it was defined on. It does not; this depends only on the call site.`,
        `Testing the method with obj.method() and then being surprised when the same method fails as a callback.`,
        `Fixing the symptom by adding checks like if (this) inside the method instead of fixing how it is called.`
      ],
      subsections: [
        {
          heading: `1.1 Methods passed as array callbacks`,
          paragraphs: [
            `Array helpers such as forEach, map and filter call your callback as a plain function, so this is undefined unless you supply a second thisArg argument. The first line of the failing example reads this.entries on undefined and throws.`,
            `Two quick fixes exist: pass the object as the thisArg, or wrap the call in an arrow function that calls the method with a receiver. Both work. bind, covered next, is the third option and the only one that works when you hand the function to code you do not control.`
          ],
          analogy: `A cashier who works fine at their own till but is sent to count stock in the back room; the cash drawer they rely on is not there.`,
          code: `"use strict";

const register = {
  entries: [],
  add(name) {
    this.entries.push(name);
  }
};

try {
  ["Ola", "Ravi"].forEach(register.add);
} catch (error) {
  console.log(error.message);
}

["Ola", "Ravi"].forEach(register.add, register);
["Sam"].forEach((name) => register.add(name));
console.log(register.entries);`,
          output: `Cannot read properties of undefined (reading 'entries')
[ 'Ola', 'Ravi', 'Sam' ]`,
          note: `forEach, map, filter, some and every accept thisArg. reduce does not, because its second argument is the initial value.`
        },
        {
          heading: `1.2 Timers and the surprise this`,
          paragraphs: [
            `setTimeout is a trickier case because it does not always give you undefined. In browsers it calls the callback with this set to window, so an assignment inside the method quietly creates a global. In Node it calls the callback with this set to the Timeout object, so the method mutates the timer instead of your data.`,
            `Either way, your object is untouched and nothing throws. You only notice when the state fails to change. The example prints the state before and after a bound version to make the difference visible.`
          ],
          analogy: `Pressing the light switch in the wrong room. The click is satisfying and the lamp you wanted stays dark.`,
          code: `"use strict";

const lamp = {
  on: false,
  toggle() {
    this.on = !this.on;
    return this.on;
  }
};

setTimeout(lamp.toggle, 0);
setTimeout(() => console.log("after unbound call:", lamp.on), 5);

setTimeout(lamp.toggle.bind(lamp), 10);
setTimeout(() => console.log("after bound call:", lamp.on), 15);`,
          output: `after unbound call: false
after bound call: true`,
          note: `In a browser the unbound toggle sets window.on. That is how a harmless-looking callback ends up polluting the global scope.`
        }
      ]
    },
    {
      heading: `2. bind() makes a function with a fixed this`,
      paragraphs: [
        `Function.prototype.bind takes a value for this and returns a brand new function. The new function, called a bound function, calls the original with that this no matter how it is called afterwards. The original function is not changed. bind does not run anything; it only builds the new function.`,
        `Under the hood a bound function is an exotic object that remembers three things: the target function, the bound this, and a list of preset arguments. When you call it, the engine prepends the preset arguments to the ones you provide and runs the target with the stored this. That is why a bound function behaves the same whether you call it plainly, through an object, with call, or with apply.`,
        `Typical uses are callbacks for timers, event listeners and array helpers, and any time you pass a method to code that will call it without a receiver.`
      ],
      analogy: `Sticking a name label on a borrowed tool before sending it back to the shared shed. Whoever picks it up knows exactly whose kit it belongs to.`,
      code: `"use strict";

const meter = {
  unit: "kWh",
  reading: 1520,
  show(prefix) {
    return prefix + this.reading + " " + this.unit;
  }
};

const showMeter = meter.show.bind(meter);
console.log(showMeter("Reading: "));
console.log(["A-", "B-"].map(showMeter));`,
      output: `Reading: 1520 kWh
[ 'A-1520 kWh', 'B-1520 kWh' ]`,
      note: `map passes three arguments, element, index and array. The extra two are ignored here because show only declares one parameter.`,
      mistakes: [
        `Calling meter.show.bind(meter) and ignoring the return value. bind does not change the original; you must use the new function.`,
        `Writing meter.show.bind(meter)() when you wanted to pass the function on. The trailing () runs it immediately and you pass its result instead.`,
        `Trying to bind an arrow function and expecting this to change. Arrow functions ignore the bound this entirely, as the arrow functions lesson explains.`
      ],
      subsections: [
        {
          heading: `2.1 bind versus an arrow wrapper`,
          paragraphs: [
            `An arrow wrapper like () => printer.next() does a similar job, but the two differ in when the method is looked up. bind captures the function object right now. The arrow looks printer.next up again at every call, so it sees later replacements, such as a test spy or a patched method.`,
            `Neither is better in general. Use bind when you want a fixed function, an arrow when you want late lookup or you need to adjust arguments on the way through.`
          ],
          analogy: `Writing down a phone number versus writing down "ring the front desk". If the front desk changes its number, only the second note still works.`,
          code: `const printer = {
  queue: ["a.pdf", "b.pdf"],
  next() {
    return this.queue.shift();
  }
};

const viaBind = printer.next.bind(printer);
const viaArrow = () => printer.next();

printer.next = () => "patched";
console.log(viaBind(), viaArrow());
console.log(printer.queue);`,
          output: `a.pdf patched
[ 'b.pdf' ]`,
          note: `bind kept the original method alive even though the property was replaced. In tests this can hide the fact that a mock was installed too late.`
        },
        {
          heading: `2.2 Each bind call creates a new function`,
          paragraphs: [
            `Two calls to bind on the same function with the same arguments give two different function objects. They behave the same, but a === b is false. This matters wherever you compare or look up functions by identity.`,
            `The classic casualty is removeEventListener: it needs the very same function reference that you passed to addEventListener. Binding inline in both calls means the second one never matches and the listener stays attached. Store the bound function once.`
          ],
          analogy: `Two copies of the same key cut at different times fit the same lock, yet the locksmith cannot tell you they are the same piece of metal.`,
          code: `const sensor = {
  id: 7,
  read() {
    return this.id;
  }
};

const a = sensor.read.bind(sensor);
const b = sensor.read.bind(sensor);
console.log(a === b, a() === b());

const active = new Set();
active.add(sensor.read.bind(sensor));
console.log(active.has(sensor.read.bind(sensor)));`,
          output: `false true
false`,
          note: `Wrong way: el.addEventListener("click", this.handle.bind(this)) and later el.removeEventListener("click", this.handle.bind(this)). Right way: bind once, keep the reference.`
        },
        {
          heading: `2.3 A bound this cannot be changed`,
          paragraphs: [
            `Once a function is bound, later attempts to supply a different this are ignored. call and apply ignore their first argument for bound functions, and binding a bound function again only adds more preset arguments. The first bind wins.`,
            `That makes bound functions predictable, and also a little stubborn. If a method might need to run against a different receiver later, do not bind it early.`
          ],
          analogy: `A name sewn into a school jumper. You can lend it out, but the label still says who it was issued to.`,
          code: `function who() {
  return this.name;
}

const asKim = who.bind({ name: "Kim" });
console.log(asKim());
console.log(asKim.call({ name: "Lee" }));
console.log(asKim.bind({ name: "Max" })());

const roster = { name: "Zed", run: asKim };
console.log(roster.run());`,
          output: `Kim
Kim
Kim
Kim`,
          note: `The one exception is new. Calling a bound function with new ignores the bound this and creates a fresh object, as section 4 shows.`
        }
      ]
    },
    {
      heading: `3. Partial application: presetting arguments`,
      paragraphs: [
        `bind accepts more than this. Every argument after the first is stored and placed at the front of the argument list on each call. The result is a function that needs fewer arguments than the original. This is partial application: you fix some inputs now and supply the rest later.`,
        `The first argument still has to be a this value. For plain functions that do not use this, pass null or undefined. That null looks odd to newcomers, but it is just filling the this slot you do not need.`,
        `Partial application is handy for configuring general functions into specific ones: a discount function becomes a ten-percent-off function, a logger becomes a warning logger for one module. It keeps call sites short and removes repeated arguments without creating a named wrapper for each case.`
      ],
      analogy: `A coffee shop with a loyalty card pre-stamped for the day. The base order is the same, only the extra details change per customer.`,
      code: `function applyDiscount(rate, price) {
  return Math.round(price * (1 - rate) * 100) / 100;
}

const tenOff = applyDiscount.bind(null, 0.1);
console.log(tenOff(80), tenOff(19.99));
console.log(applyDiscount(0.25, 80));`,
      output: `72 17.99
60`,
      note: `Argument order is part of the design. Put the arguments you will preset first, the ones that vary per call last.`,
      mistakes: [
        `Passing the preset value in the wrong position. bind(null, 80) on applyDiscount makes 80 the rate, not the price, and the function quietly returns nonsense.`,
        `Forgetting the null placeholder and writing applyDiscount.bind(0.1). Now 0.1 is this and the rate parameter is undefined, which produces NaN.`,
        `Expecting to skip an early argument. bind can only preset leading arguments.`
      ],
      subsections: [
        {
          heading: `3.1 Presetting arguments on a method`,
          paragraphs: [
            `Methods use both slots at once: the object becomes this and the leading arguments are preset. The result is a ready-to-use callback that still reads and updates the object's state.`,
            `Later arguments you pass at call time are appended after the preset ones. If you supply more than the function declares, the extras are available through the rest parameter or are ignored.`
          ],
          analogy: `A bank terminal set to one customer's card with the usual fee already chosen. The clerk only types in the amount.`,
          code: `const account = {
  holder: "Noor",
  balance: 500,
  withdraw(fee, amount) {
    this.balance -= amount + fee;
    return this.holder + ": " + this.balance;
  }
};

const atmWithdraw = account.withdraw.bind(account, 2);
console.log(atmWithdraw(100));
console.log(atmWithdraw(50));`,
          output: `Noor: 398
Noor: 346`,
          note: `500 minus 102 is 398, then minus 52 is 346. Each call adds the preset fee of 2.`
        },
        {
          heading: `3.2 A partial helper with placeholders`,
          paragraphs: [
            `Since bind cannot skip arguments, people write a small partial helper that treats a marker value as a hole. Holes are filled in order by the arguments given later. This lets you preset the middle or last argument.`,
            `Use a Symbol as the marker, since no real argument will ever equal it. The wrapper must still use a regular function and forward this, otherwise the helper breaks on methods.`
          ],
          analogy: `A form with some fields pre-filled and blanks left for you. The blanks do not have to be at the top.`,
          code: `const hole = Symbol("hole");

function partial(fn, ...preset) {
  return function (...later) {
    const filled = preset.map((value) => (value === hole ? later.shift() : value));
    return fn.apply(this, [...filled, ...later]);
  };
}

function describeTransfer(from, to, amount) {
  return amount + " " + from + " -> " + to;
}

const toEuro = partial(describeTransfer, hole, "EUR", hole);
console.log(toEuro("USD", 30));
console.log(toEuro("GBP", 12));`,
          output: `30 USD -> EUR
12 GBP -> EUR`,
          note: `later.shift() mutates the rest array. That is safe here because it is a fresh array on each call.`
        },
        {
          heading: `3.3 Partial application versus currying`,
          paragraphs: [
            `Partial application fixes some arguments and returns a function expecting the rest in one go. Currying turns a function of several arguments into a chain of functions that each take one. They are related and often confused. A curry helper can be built on the same idea by collecting arguments until fn.length is reached.`,
            `The helper below relies on fn.length, which counts parameters before the first one with a default value or a rest parameter. That is a limit worth remembering.`
          ],
          analogy: `Ordering a sandwich by filling in a card one field at a time, versus handing over a card where half of it is already completed.`,
          code: `function curry(fn) {
  return function step(...args) {
    if (args.length >= fn.length) {
      return fn.apply(this, args);
    }
    return (...more) => step.apply(this, [...args, ...more]);
  };
}

const boxVolume = curry((length, width, height) => length * width * height);
console.log(boxVolume(2)(3)(4));
console.log(boxVolume(2, 3)(4));
console.log(boxVolume(2)(3, 4));`,
          output: `24
24
24`,
          note: `Functions with default or rest parameters report a smaller length, so curry would call them too early.`
        }
      ]
    },
    {
      heading: `4. Properties of bound functions`,
      paragraphs: [
        `A bound function is not a copy of the original. It is a distinct kind of function object with a few visible differences, and knowing them avoids confusing bugs in logging code, frameworks and tests.`,
        `Its name is the original name prefixed with "bound ", so a bound function called pay shows up as "bound pay" in stack traces. Its length is the original length minus the number of preset arguments, never going below zero. It has no prototype property of its own, because it is not meant to be a source of instances: when you use new, the engine forwards to the target.`,
        `Knowing this explains odd stack traces such as "at bound handle" in your error output. It also warns you off code that reads fn.name or fn.length to decide what to do, since binding changes both.`
      ],
      analogy: `A rental car that keeps the same engine as the model it came from but carries the rental company's plates. The plate changes what you read at a glance, not how it drives.`,
      code: `function pay(method, amount, tip) {
  return method + ":" + (amount + (tip ?? 0));
}

const payCard = pay.bind(null, "card");
console.log(payCard.name);
console.log(pay.length, payCard.length);
console.log("prototype" in pay, "prototype" in payCard);
console.log(payCard(20, 2));`,
      output: `bound pay
3 2
true false
card:22`,
      note: `Arrow functions and methods defined with shorthand syntax also lack a prototype property, so this absence is not unique to bound functions.`,
      mistakes: [
        `Matching functions by name, for example if (fn.name === "handler"), after the function has been bound. The name now starts with "bound ".`,
        `Counting on fn.length for dependency injection or argument checks, forgetting that presetting arguments lowers it.`,
        `Trying to add instance behaviour through boundFn.prototype. It is undefined, and assigning properties to it throws "TypeError: Cannot set properties of undefined".`
      ],
      subsections: [
        {
          heading: `4.1 How name and length change`,
          paragraphs: [
            `Binding prepends "bound " to the name every time. Binding a bound function again adds another prefix. Length shrinks by the number of preset arguments, but never below zero, and rest parameters do not count towards length in the first place.`,
            `If your tooling prints function names to help you debug, a chain of binds produces unreadable output such as "bound bound addToCart". Reduce the number of binding layers or label things yourself.`
          ],
          analogy: `Photocopying a photocopy. Each pass adds a faint mark that tells you how many copies deep you are.`,
          code: `function addToCart(item, qty, ...extras) {
  return item + " x" + qty + " " + extras.length;
}

const withItem = addToCart.bind(null, "mug", 2, "gift", "wrap");
console.log(addToCart.length, withItem.length);

const twice = addToCart.bind(null).bind(null);
console.log(twice.name);
console.log(withItem());`,
          output: `2 0
bound bound addToCart
mug x2 2`,
          note: `addToCart.length is 2 because the rest parameter is not counted. Presetting four arguments pushes it to zero, not minus two.`
        },
        {
          heading: `4.2 Using new on a bound constructor`,
          paragraphs: [
            `Bound functions can be called with new. When that happens the bound this is ignored, a new object is created from the target's prototype, and the preset arguments are still prepended. instanceof works against both the bound function and the target, because the engine follows the link back to the target.`,
            `This is how you can preconfigure a class constructor with default arguments. It is rare, but you will see it in factory helpers.`
          ],
          analogy: `A pre-filled booking form for a specific concert. Whoever submits it still gets a unique ticket, not a copy of the form owner.`,
          code: `class Ticket {
  constructor(event, seat) {
    this.event = event;
    this.seat = seat;
  }
}

const ConcertTicket = Ticket.bind(null, "Concert");
const ticket = new ConcertTicket("A7");

console.log(ticket.event, ticket.seat);
console.log(ticket instanceof Ticket, ticket instanceof ConcertTicket);
console.log(ConcertTicket.prototype);`,
          output: `Concert A7
true true
undefined`,
          note: `Arrow functions cannot be used with new at all, so binding is not an option for them either.`
        }
      ]
    },
    {
      heading: `5. Binding methods in classes and class-like objects`,
      paragraphs: [
        `Classes make the lost this bug easy to hit, because methods live on the prototype and are meant to be shared. Any time you pass obj.method as a callback, for example to an event listener, you need a plan. There are four common plans: wrap at the call site, bind in the constructor, define the method as an arrow function in a class field, or bind a list of method names with a helper.`,
        `Binding in the constructor creates an own property on every instance that holds the bound version, shadowing the shared prototype method. Each instance pays memory for its own function. In exchange the method is safe to pass anywhere, and the prototype version is still available for subclasses and tests.`,
        `Which plan you choose depends on how widely the method escapes. Methods used only as direct calls need none of this. Methods registered as listeners or handed to libraries deserve a bound version.`
      ],
      analogy: `Giving each team member their own lanyard with the team name instead of announcing the name at every door.`,
      code: `class Stopwatch {
  constructor() {
    this.laps = 0;
    this.lap = this.lap.bind(this);
  }
  lap() {
    this.laps++;
    return this.laps;
  }
}

const sw = new Stopwatch();
const { lap } = sw;
lap();
lap();
console.log(sw.laps);
console.log(Object.hasOwn(sw, "lap"), Object.hasOwn(Stopwatch.prototype, "lap"));`,
      output: `2
true true`,
      note: `Binding in the constructor requires the original method to exist on the prototype when the constructor runs, so do it after any super() call in subclasses.`,
      mistakes: [
        `Binding the same method in the constructor and again at every call site. The second bind is wasted work and creates extra function objects.`,
        `Binding methods that will never leave the object. It adds memory cost per instance for no benefit.`,
        `Forgetting that Object.assign or spread copies own enumerable properties, so a bound method survives a shallow clone but still points at the original instance.`
      ],
      subsections: [
        {
          heading: `5.1 Arrow-function class fields`,
          paragraphs: [
            `Class fields allow handlers to be written as arrow functions: inc = () => { ... }. The arrow captures this from the constructor, so it is always the instance. No bind call is needed and the syntax is short, which is why this style is popular in UI code.`,
            `Be aware of the cost. Each instance gets its own function, the method is not on the prototype, and subclasses cannot reach it through super.inc. Spying on it in a test means patching an instance, not the class.`
          ],
          analogy: `Handing every new employee their own copy of the handbook rather than pointing to the shelf in the office.`,
          code: `class Counter {
  count = 0;
  inc = () => {
    this.count++;
    return this.count;
  };
}

const first = new Counter();
const second = new Counter();
console.log(first.inc === second.inc);
console.log(Object.hasOwn(Counter.prototype, "inc"));

const { inc } = first;
inc();
console.log(first.count);`,
          output: `false
false
1`,
          note: `If the class will be instantiated thousands of times, prefer prototype methods and bind only the few that escape.`
        },
        {
          heading: `5.2 A bindAll helper for object literals`,
          paragraphs: [
            `Object literals have no constructor to bind in, so a small helper does the work. It walks a list of method names and replaces each with a bound version. The object then survives destructuring and being passed around.`,
            `Return the object from the helper so you can wrap the literal directly, and fail loudly when a name does not exist. Without that check, a typo in the list leaves one method unbound and you chase it for an hour.`
          ],
          analogy: `Putting a luggage tag on each suitcase before handing the lot to the airline.`,
          code: `function bindAll(target, ...names) {
  for (const name of names) {
    if (typeof target[name] !== "function") {
      throw new TypeError("No method called " + name);
    }
    target[name] = target[name].bind(target);
  }
  return target;
}

const cart = bindAll({
  items: [],
  add(product) { this.items.push(product); return this.items.length; },
  clear() { this.items.length = 0; }
}, "add", "clear");

const { add, clear } = cart;
add("pen");
add("book");
console.log(cart.items);
clear();
console.log(cart.items);`,
          output: `[ 'pen', 'book' ]
[]`,
          note: `clear empties the array in place with length = 0, so cart.items remains the same array object. Reassigning this.items would also work because this is bound.`
        },
        {
          heading: `5.3 Add and remove a bound listener`,
          paragraphs: [
            `Listeners are where binding and identity collide. You need a function you can pass to addEventListener now and removeEventListener later, and it needs the right this. Binding once in the constructor and storing the result on the instance gives you both.`,
            `Node 20 ships EventTarget and Event as globals, so you can test this without a browser. Forgetting to remove listeners is a classic memory leak: the listener keeps the instance alive.`
          ],
          analogy: `Signing up for a newsletter with an email address you can cancel from later. The address has to stay the same for the cancel to match.`,
          code: `class Panel {
  constructor(bus) {
    this.bus = bus;
    this.clicks = 0;
    this.onClick = this.onClick.bind(this);
  }
  mount() { this.bus.addEventListener("click", this.onClick); }
  unmount() { this.bus.removeEventListener("click", this.onClick); }
  onClick() { this.clicks++; }
}

const bus = new EventTarget();
const panel = new Panel(bus);
panel.mount();
bus.dispatchEvent(new Event("click"));
panel.unmount();
bus.dispatchEvent(new Event("click"));
console.log(panel.clicks);`,
          output: `1`,
          note: `Wrong way: pass this.onClick.bind(this) to both calls. They create two different functions and removeEventListener removes nothing.`
        }
      ]
    }
  ],
  challenge: `Implement your own myBind(fn, thisArg, ...preset) that returns a function calling fn with thisArg and the preset arguments followed by the new ones. Test it on a method and check that extra call-time arguments are appended.`,
  solution: `function myBind(fn, thisArg, ...preset) {
  return function (...later) {
    return fn.apply(thisArg, [...preset, ...later]);
  };
}

const till = {
  shop: "Corner Bakery",
  receipt(tax, item, price) {
    return this.shop + ": " + item + " " + (price * (1 + tax)).toFixed(2);
  }
};

const withTax = myBind(till.receipt, till, 0.2);
console.log(withTax("bagel", 2));
console.log(withTax("loaf", 4.5));
// Corner Bakery: bagel 2.40
// Corner Bakery: loaf 5.40`,
  miniProject: {
    title: `Ticket desk with bound handlers and price tiers`,
    description: [
      `A theatre booking desk is a class whose sell method must keep its desk when handed to a timer or to map. The sell method is bound in the constructor, then partially applied to create one function per price tier.`,
      `The project shows the lost this fix, partial application, and the changed name of bound functions in one place. A timer sells the last seat later, and the report confirms all four sales hit the same desk.`
    ],
    code: `"use strict";

class BookingDesk {
  constructor(venue) {
    this.venue = venue;
    this.sold = [];
    this.sell = this.sell.bind(this);
  }
  sell(tier, seat) {
    const price = { std: 30, vip: 80 }[tier];
    this.sold.push(seat);
    return this.venue + " " + seat + " (" + tier + ") $" + price;
  }
  report() {
    return this.sold.length + " sold at " + this.venue;
  }
}

const desk = new BookingDesk("Rex Theatre");
const sellStd = desk.sell.bind(null, "std");
const sellVip = desk.sell.bind(null, "vip");

console.log(["A1", "A2"].map(sellStd));
console.log(sellVip("V1"));
console.log(sellVip.name);

setTimeout(sellVip, 0, "V2");
setTimeout(() => console.log(desk.report()), 5);`,
    output: `[ 'Rex Theatre A1 (std) $30', 'Rex Theatre A2 (std) $30' ]
Rex Theatre V1 (vip) $80
bound bound sell
4 sold at Rex Theatre`
  },
  commonMistakes: [
    `Passing obj.method as a callback and assuming it still knows obj.`,
    `Using bind(this) in a template or call site that runs on every render or every event, creating a fresh function each time.`,
    `Calling bind and ignoring the returned function, or adding () after bind and running the function immediately.`,
    `Forgetting the null placeholder when you only want to preset arguments on a plain function.`,
    `Expecting bind to rebind an already bound function or to affect an arrow function.`,
    `Binding inline in addEventListener and trying to remove the listener with a second inline bind.`,
    `Relying on fn.name or fn.length after binding, when both change.`,
    `Binding every method in every class by default, paying memory per instance for methods that never escape.`
  ],
  bestPractices: [
    `Bind only the methods that actually leave the object: listeners, timers, callbacks given to libraries.`,
    `Bind once, in the constructor or setup code, and keep the reference for later removal.`,
    `Put the arguments you plan to preset at the front of the parameter list.`,
    `Use an arrow wrapper when you want late method lookup or need to reshape arguments, and bind when you want a fixed function.`,
    `Use strict mode or modules so a lost this fails loudly instead of leaking onto the global object.`,
    `Give bound handlers readable names or comments, since "bound bound handle" in a stack trace helps nobody.`,
    `Prefer prototype methods for classes with many instances and bind selectively instead of using arrow fields everywhere.`
  ],
  prerequisites: [
    `You should know how this is chosen for method calls, plain calls and calls through call and apply.`,
    `Closures and higher-order functions help, because a bound function is conceptually a stored function plus stored values.`,
    `Familiarity with classes and event listeners will make the last section more concrete.`
  ],
  summary: [
    `this is decided by the call site, not by where a function was written, so copying a method strips its receiver.`,
    `bind returns a new function that always calls the original with a fixed this; the original is untouched.`,
    `Extra arguments to bind are preset in front of the call-time arguments, which gives you partial application.`,
    `Binding is permanent: call, apply and a second bind cannot change this, while new ignores it.`,
    `Each bind produces a distinct function, so store the bound reference if you need to compare or remove it.`,
    `A bound function has the name "bound original", a reduced length and no prototype property.`,
    `In classes, choose between constructor binding, arrow fields and call-site wrappers based on how widely the method is passed around.`,
    `Strict mode turns a silent lost-this bug into an immediate TypeError, which is easier to debug.`
  ],
  reviewQuestions: [
    {
      question: `Why does a method fail when passed to setTimeout?`,
      answer: `setTimeout calls the function without a receiver, so this is no longer the object. Browsers pass window, Node passes a Timeout object, strict callbacks may see undefined. Bind the method or wrap it in an arrow function.`,
      code: `const timerDemo = { n: 1, show() { return this.n; } };
setTimeout(timerDemo.show.bind(timerDemo), 0);
setTimeout(() => timerDemo.show(), 0);`
    },
    {
      question: `Can you rebind a function that was already bound?`,
      answer: `No. The first bound this wins. Additional bind calls can only add more preset arguments, and call or apply ignore their this argument for bound functions.`
    },
    {
      question: `What is the difference between bind and call?`,
      answer: `call runs the function immediately with a given this and arguments. bind returns a new function that will run later with the stored this and preset arguments.`
    },
    {
      question: `What does fn.bind(null, 5) do?`,
      answer: `It returns a new function that calls fn with this set to null (or the global object in sloppy mode) and 5 as the first argument, followed by whatever the caller passes.`
    },
    {
      question: `Why are arrow class fields sometimes criticised?`,
      answer: `They create a separate function per instance, they do not live on the prototype, so super calls and prototype-based test spies cannot reach them.`
    }
  ],
  faq: [
    {
      question: `How do I fix "this is undefined" in a JavaScript callback?`,
      answer: `Bind the method with obj.method.bind(obj), wrap the call in an arrow function, or pass a thisArg where the API supports it. Do not remove strict mode to hide the error.`
    },
    {
      question: `What is the difference between bind and an arrow function wrapper?`,
      answer: `bind captures the function object immediately. An arrow wrapper looks the method up each time it runs and can reshape arguments. Both keep the receiver correct.`
    },
    {
      question: `Does bind change the original function?`,
      answer: `No. bind creates and returns a new function and leaves the original untouched.`,
      code: `function greet() { return this.name; }
const bound = greet.bind({ name: "Ana" });
console.log(bound(), greet === bound);
// Ana false`
    }
  ],
  furtherReading: [
    { label: `MDN: Function.prototype.bind()`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Function/bind` },
    { label: `MDN: this`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/this` },
    { label: `MDN: Public class fields`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes/Public_class_fields` },
    { label: `ECMAScript: Bound Function Exotic Objects`, url: `https://tc39.es/ecma262/` }
  ],
  related: [
    { label: `Decorators and forwarding, call and apply`, path: `/javascript/v1/advanced-working/decorators` },
    { label: `Arrow functions revisited`, path: `/javascript/v1/advanced-working/arrow-revisited` },
    { label: `Classes: basic syntax`, path: `/javascript/v1/classes/basic-syntax` }
  ],
  metaTitle: `JavaScript bind(): Fix Lost this and Presets | Learnbyte`,
  metaDescription: `JavaScript function binding explained: why this gets lost in callbacks, how bind() fixes it, partial application, bound function properties and class patterns.`,
  keywords: [`javascript bind`, `function binding`, `lost this`, `partial application`, `bound function`, `bind method in class`],
  level: `intermediate`,
  readTime: 15
};

const arrowRevisitedLesson: JavaScriptLesson = {
  title: `JavaScript Arrow Functions: Lexical this, No arguments and When Not to Use Them`,
  subtitle: `Arrow functions are shorter, but the real difference is what they do not have: their own this, arguments, super and new.`,
  introduction: [
    `Most people meet JavaScript arrow functions as a shorter way to write callbacks, and that is fine for the first week. Then an arrow method returns undefined from this.name, a constructor refuses to run with new, or an implicit return hands back the wrong thing, and the shorthand story stops being enough.`,
    `An arrow function is not a regular function with lighter syntax. It is a different kind of function that has no this, no arguments, no super and no new.target of its own. It reads all of them from the surrounding code, the way it reads any other outer variable. Once that sinks in, both the strengths and the limits become predictable.`,
    `You will go through the syntax and its implicit-return traps, lexical this in callbacks, the missing arguments, super and constructor behaviour, the places where an arrow is the wrong tool, and a few advanced patterns such as currying and async arrows. Everything runs in Node 20.`
  ],
  sections: [
    {
      heading: `1. Arrow syntax and implicit return`,
      paragraphs: [
        `An arrow function is written as parameters, then =>, then a body. With a single expression as the body you can drop the braces, and the value of that expression becomes the return value. With braces you get a normal function body, and you must write return yourself. One parameter can drop its parentheses, zero or several cannot.`,
        `Arrow functions are always expressions. They have no declaration form and no hoisting, so you assign them to a variable or pass them directly. The variable name is used as the function name, which helps in stack traces. Inside the engine an arrow creates the same kind of closure as any other function, but it carries a flag that tells the call machinery not to create its own this binding.`,
        `The short form is a good fit for tiny transformations. Past two or three lines it stops being clearer, and a named function declaration usually reads better.`
      ],
      analogy: `A shop till has a quick-sale button for a single item and a full form for anything with options. Short form for the simple sale, full form when there is more to record.`,
      code: `const double = (n) => n * 2;
const total = (price, qty) => price * qty;
const greet = () => "Welcome";
const label = (name) => {
  const upper = name.toUpperCase();
  return "Guest: " + upper;
};

console.log(double(21), total(4.5, 3), greet(), label("rin"));`,
      output: `42 13.5 Welcome Guest: RIN`,
      note: `A line break between the parameters and the arrow is a syntax error. The arrow must stay on the same line as the closing parenthesis.`,
      mistakes: [
        `Writing braces and forgetting return, so the function returns undefined.`,
        `Writing a long body in the short form and nesting ternaries until nobody can read it.`,
        `Calling an arrow before its const declaration runs. It is not hoisted: "ReferenceError: Cannot access 'double' before initialization".`
      ],
      subsections: [
        {
          heading: `1.1 Returning an object literal`,
          paragraphs: [
            `Braces after => start a function body, not an object. So () => { id: 1 } is a block containing a label, and it returns undefined without any error. To return an object literal from the short form, wrap it in parentheses.`,
            `The wrapped version is an expression, so it works as an implicit return. This is the single most common arrow bug in data-mapping code.`
          ],
          analogy: `Handing over a tray: without a cover the waiter assumes you meant the empty tray in your other hand. The parentheses tell him that what is inside is the order.`,
          code: `const broken = (id) => { status: "open" };
const fixed = (id) => ({ id, status: "open" });

console.log(broken(1));
console.log(fixed(1));
console.log([1, 2].map((id) => ({ id })));`,
          output: `undefined
{ id: 1, status: 'open' }
[ { id: 1 }, { id: 2 } ]`,
          note: `The word status followed by a colon is a legal label, which is why the broken version produces no syntax error at all.`
        },
        {
          heading: `1.2 Implicit return traps in callbacks`,
          paragraphs: [
            `The other trap is the reverse: braces without return in a callback that needs a value. filter then receives undefined for every element, treats it as false, and gives you an empty array. The code looks fine and nothing crashes.`,
            `Conditions inside a short-form arrow are also easy to misread, because => and >= look alike. Add parentheses around a ternary when the callback sits in the middle of a chain.`
          ],
          analogy: `A teacher marking attendance who writes the check on the page but never hands in the sheet. The work was done, but nobody sees the result.`,
          code: `const marks = [45, 72, 88, 30];

const passedWrong = marks.filter((m) => { m >= 50; });
const passed = marks.filter((m) => m >= 50);
const labels = marks.map((m) => (m >= 50 ? "pass" : "fail"));

console.log(passedWrong, passed);
console.log(labels);`,
          output: `[] [ 72, 88 ]
[ 'fail', 'pass', 'pass', 'fail' ]`,
          note: `A linter rule such as array-callback-return catches the first case before it reaches a user.`
        }
      ]
    },
    {
      heading: `2. Lexical this: arrows borrow it from outside`,
      paragraphs: [
        `A regular function decides its this at call time. An arrow function never does. When the arrow is created, it captures the this of the code around it, and keeps it for life. Inside the arrow, writing this is just a variable lookup that walks up to the nearest enclosing regular function, method or class body.`,
        `That is useful for callbacks defined inside a method. The method has the right this, the arrow inherits it, and no bind or self variable is needed. The regular function callback is called as a plain function, so its this is undefined in strict mode.`,
        `Remember that the captured this is whatever the enclosing function had when it was called, not where it was written down. Create the same arrow in a method called on two objects and each arrow sees a different this.`
      ],
      analogy: `A new employee who always uses the address of the office where they were hired, no matter which client site they are sent to.`,
      code: `"use strict";

const shop = {
  name: "Beans & Co",
  orders: ["latte", "mocha"],
  listWrong() {
    return this.orders.map(function (order) {
      return this.name + ": " + order;
    });
  },
  list() {
    return this.orders.map((order) => this.name + ": " + order);
  }
};

try {
  shop.listWrong();
} catch (error) {
  console.log(error.message);
}
console.log(shop.list());`,
      output: `Cannot read properties of undefined (reading 'name')
[ 'Beans & Co: latte', 'Beans & Co: mocha' ]`,
      note: `Only the callback's this is lexical. The method list itself still uses the normal call-site rule, so detaching it from the object breaks everything.`,
      mistakes: [
        `Using an arrow as the outer method and expecting this to be the object. The arrow takes this from the surrounding scope, not from the call.`,
        `Assuming an arrow is always "bound to the object it is inside". It is bound to the this of the nearest function around it, which may be the module.`,
        `Combining a callback arrow with a method that is later passed around unbound. The arrow is fine, the method is not.`
      ],
      subsections: [
        {
          heading: `2.1 Delayed callbacks inside methods`,
          paragraphs: [
            `Timers and promise handlers are the places where lexical this pays off. The method runs now with the right this, and it schedules an arrow that will run later. When the arrow finally fires, its this is still the object, even though the method has long finished.`,
            `Before arrows you had to write const self = this or call bind on the callback. Both still work, but the arrow is shorter and cannot be forgotten.`
          ],
          analogy: `Leaving a sticky note on a colleague's monitor with your own name on it, to be read the next morning. The note still says who left it.`,
          code: `class Reminder {
  constructor(text) {
    this.text = text;
  }
  later() {
    setTimeout(() => console.log("Reminder:", this.text), 0);
  }
}

new Reminder("pay rent").later();
new Reminder("book dentist").later();`,
          output: `Reminder: pay rent
Reminder: book dentist`,
          note: `Each call to later() creates its own arrow, which captured that call's this. Two reminders do not interfere.`
        },
        {
          heading: `2.2 Compared with self and bind`,
          paragraphs: [
            `There are three classic ways to keep this inside a nested callback: store it in a variable, bind the function, or write an arrow. They produce the same behaviour. The arrow wins on length. The variable approach has one advantage: it still works inside a nested regular function that needs its own this too.`,
            `Bound functions and the self pattern both create something you can see, a stored object or a new function. An arrow hides the mechanism, which makes it easy to use and easy to misunderstand.`
          ],
          analogy: `Three ways to tell a courier where to deliver: write the address on the parcel, pin a card to it, or have the courier already working for your street.`,
          code: `class Poller {
  constructor() {
    this.hits = 0;
  }
  run() {
    const self = this;
    const viaSelf = function () { self.hits++; };
    const viaBind = function () { this.hits++; }.bind(this);
    const viaArrow = () => { this.hits++; };

    viaSelf();
    viaBind();
    viaArrow();
    return this.hits;
  }
}

console.log(new Poller().run());`,
          output: `3`,
          note: `All three increments land on the same object. Pick the arrow unless the callback also needs a different this of its own.`
        },
        {
          heading: `2.3 call, apply and bind cannot change it`,
          paragraphs: [
            `Because an arrow has no this of its own, there is nothing for call, apply or bind to replace. The first argument is ignored. Arguments after it are still passed normally.`,
            `The only way to get a different this is to create the arrow inside a different call of the enclosing function. That is a feature in factory methods and a source of confusion in tests.`
          ],
          analogy: `A name badge printed at the front desk. Colleagues can hand it around, but they cannot reprint it.`,
          code: `const outer = {
  tag: "outer",
  make() {
    return () => this.tag;
  }
};

const arrow = outer.make();
console.log(arrow(), arrow.call({ tag: "other" }), arrow.bind({ tag: "x" })());

const rebuilt = outer.make.call({ tag: "borrowed" });
console.log(rebuilt());`,
          output: `outer outer outer
borrowed`,
          note: `This is why you cannot use an arrow with libraries that rely on call to set this, such as a plugin API that passes the element as the receiver.`
        }
      ]
    },
    {
      heading: `3. What arrows do not have: arguments, super and new`,
      paragraphs: [
        `An arrow function has four things missing compared to a regular function: this, arguments, super and new.target. In each case, lookups go to the enclosing scope instead. This is consistent, but the effects differ, so it is worth taking them one by one.`,
        `The arguments object belongs to regular functions. Inside an arrow, writing arguments refers to the nearest outer regular function's arguments, or fails with a ReferenceError at module level. If you want all the arguments of an arrow, use a rest parameter. It is a real array and is explicit about what it collects.`,
        `Arrows are also not constructors. They have no prototype property and no internal construct behaviour, so new on an arrow throws. That is deliberate: since this is lexical, there would be nothing to initialise.`
      ],
      analogy: `A plug adapter has no power source of its own. It passes whatever the wall socket provides, and without a socket it does nothing.`,
      code: `function regularCount() {
  return arguments.length;
}

const arrowCount = (...items) => items.length;

function wrapper() {
  const inner = () => arguments[0];
  return inner("ignored");
}

console.log(regularCount(1, 2, 3), arrowCount(1, 2, 3), wrapper("outer arg"));`,
      output: `3 3 outer arg`,
      note: `The inner arrow was called with "ignored", but arguments[0] came from wrapper. That surprises people the first time.`,
      mistakes: [
        `Using arguments inside an arrow and getting the outer function's values, or "ReferenceError: arguments is not defined" at module level in ES modules.`,
        `Trying new on an arrow, which throws "TypeError: Point is not a constructor".`,
        `Relying on an arrow for a function that needs call or apply to set this.`
      ],
      subsections: [
        {
          heading: `3.1 Arrows cannot be constructors`,
          paragraphs: [
            `Calling an arrow with new throws immediately, and the function has no prototype property. If you need objects built from a function, use a regular function, a class, or a factory function that returns an object.`,
            `A factory arrow such as (x, y) => ({ x, y }) is perfectly fine. It just has to be called without new.`
          ],
          analogy: `A vending machine that dispenses items on request cannot be asked to build another vending machine.`,
          code: `const Point = (x, y) => ({ x, y });

console.log(Point(1, 2));
try {
  new Point(1, 2);
} catch (error) {
  console.log(error.message);
}
console.log(Point.prototype, typeof Point);`,
          output: `{ x: 1, y: 2 }
Point is not a constructor
undefined function`,
          note: `typeof still says "function". Only the missing construct behaviour tells you it is an arrow.`
        },
        {
          heading: `3.2 super inside an arrow`,
          paragraphs: [
            `The same lookup rule applies to super. An arrow inside a method has no home object of its own, so super.method() refers to the home object of the enclosing method. That makes arrows safe to use for callbacks that need to call the parent implementation.`,
            `A regular function written as a callback does not get this treatment, and super is a syntax error there.`
          ],
          analogy: `A junior writing under their manager's letterhead: the letter says the manager's name because the junior borrows it.`,
          code: `class Base {
  describe() {
    return "base";
  }
}

class Child extends Base {
  describe() {
    const later = () => super.describe() + "+child";
    return later();
  }
}

console.log(new Child().describe());`,
          output: `base+child`,
          note: `Writing super.describe() inside a nested function expression instead of the arrow gives "SyntaxError: 'super' keyword unexpected here".`
        }
      ]
    },
    {
      heading: `4. When not to use an arrow function`,
      paragraphs: [
        `Arrows are not an upgrade you apply everywhere. Whenever the behaviour you need depends on a call-time this, a regular function is the right tool. That covers object methods, prototype methods, handlers given a receiver by a library, and constructors.`,
        `The reason is the same every time. An arrow captures this from where it is written. In an object literal that is the surrounding scope, which at the top level of a script or module is nothing useful. So the method that looks object-oriented cannot see the object.`,
        `Use shorthand method syntax in object literals and classes. It is as short as an arrow and keeps the correct this. Keep arrows for callbacks inside those methods.`
      ],
      analogy: `A job title that is printed on your business card at hire time cannot follow you when you move departments. A job title assigned by the department you are working in can.`,
      code: `const gauge = {
  level: 40,
  readArrow: () => this?.level,
  readMethod() {
    return this.level;
  }
};

console.log(gauge.readMethod(), gauge.readArrow());`,
      output: `40 undefined`,
      note: `At the top level of a CommonJS file this is module.exports, and in an ES module it is undefined. Neither is the gauge.`,
      mistakes: [
        `Writing object methods as arrow properties because they look cleaner, then losing access to the object through this.`,
        `Replacing prototype methods with arrows in a bulk refactor. Every method then sees the outer this.`,
        `Using an arrow for an event handler that needs the element through this.`
      ],
      subsections: [
        {
          heading: `4.1 Prototype and constructor-function methods`,
          paragraphs: [
            `Assigning an arrow to a prototype property is the old-style version of the same mistake. The arrow takes this from the file scope, so every instance method fails to see the instance.`,
            `Use a normal function expression there, or write a class and let method syntax do it.`
          ],
          analogy: `Printing one staff badge for the whole team instead of one per person.`,
          code: `function Cup(size) {
  this.size = size;
}
Cup.prototype.describe = () => "cup " + this?.size;
Cup.prototype.describeOk = function () {
  return "cup " + this.size;
};

const cup = new Cup("large");
console.log(cup.describe());
console.log(cup.describeOk());`,
          output: `cup undefined
cup large`,
          note: `In a class body, method shorthand puts a normal function on the prototype, so you rarely hit this problem there.`
        },
        {
          heading: `4.2 APIs that supply this`,
          paragraphs: [
            `Some APIs set this on purpose: the thisArg of array methods, event listeners in browsers and Node's EventTarget, jQuery-style plugin callbacks. An arrow ignores it, which is a bug if the callback relies on it.`,
            `If you prefer arrows, read the value from an explicit parameter instead, such as event.currentTarget or an argument the API passes.`
          ],
          analogy: `Handing someone an envelope addressed to a specific person. If they throw the envelope away and read from memory, the address is gone.`,
          code: `const ctx = { factor: 3 };

const viaArrow = [1, 2].map((n) => n * this?.factor, ctx);
const viaFunction = [1, 2].map(function (n) {
  return n * this.factor;
}, ctx);
console.log(viaArrow, viaFunction);

const bus = new EventTarget();
bus.addEventListener("ping", function () {
  console.log("function this is bus:", this === bus);
});
bus.addEventListener("ping", () => console.log("arrow this is bus:", this === bus));
bus.dispatchEvent(new Event("ping"));`,
          output: `[ NaN, NaN ] [ 3, 6 ]
function this is bus: true
arrow this is bus: false`,
          note: `Prefer event.currentTarget in handlers. It works in arrows, and it makes the code obvious about where the value comes from.`
        }
      ]
    },
    {
      heading: `5. Advanced patterns with arrows`,
      paragraphs: [
        `Once you accept the limits, arrows are very good for small functional building blocks. A function that returns an arrow gives you a configured function. A chain of arrows is currying. An arrow stored in a variable can be composed with others.`,
        `Because arrows capture their environment, each returned arrow keeps the configuration alive in a closure. That makes factories cheap to write: a tax calculator for each region, a formatter for each locale. The cost is one small function object per call to the factory.`,
        `Naming matters here. An arrow assigned to a const or a property gets that name, but an arrow passed inline or placed in an array has an empty name, and shows up as "anonymous" in stack traces. Name the important ones.`
      ],
      analogy: `A mould that makes a particular cookie cutter. Pick the shape once, then stamp out cookies without choosing again.`,
      code: `const withTax = (rate) => (price) => Math.round(price * (1 + rate) * 100) / 100;

const vat20 = withTax(0.2);
console.log(vat20(10), vat20(24.99));
console.log(withTax(0.07)(100));`,
      output: `12 29.99
107`,
      note: `Each call to withTax creates a new closure. Create the configured function once and reuse it rather than calling withTax inside a loop.`,
      mistakes: [
        `Nesting more than two or three arrows deep so that nobody can tell which arguments belong where.`,
        `Writing a long curried chain without a name, which makes stack traces and debugging painful.`,
        `Creating a new configured arrow on every render or request when a single shared one would do.`
      ],
      subsections: [
        {
          heading: `5.1 Composing arrows into a pipeline`,
          paragraphs: [
            `A pipe helper takes a list of functions and returns one that feeds each result into the next. Arrows keep the helper to one line. The input travels through the steps from left to right.`,
            `Each step stays small and testable on its own. If one step needs configuration, use a factory arrow like withTax from above.`
          ],
          analogy: `A conveyor belt in a bakery: dough, shaping, baking, packing. Every station does one job and hands the item along.`,
          code: `const pipe = (...steps) => (input) =>
  steps.reduce((value, step) => step(value), input);

const slugify = pipe(
  (text) => text.trim(),
  (text) => text.toLowerCase(),
  (text) => text.replace(/\\s+/g, "-")
);

console.log(slugify("  Summer Sale 2025 "));`,
          output: `summer-sale-2025`,
          note: `If a step throws, the whole pipeline throws and the stack shows reduce and several anonymous arrows. Name steps you need to debug.`
        },
        {
          heading: `5.2 Names and stack traces`,
          paragraphs: [
            `The engine infers a name from the place an arrow is assigned: a variable, a property, a default parameter value. Inline arrows and array elements get an empty name.`,
            `That matters in error reports and profilers. If a failing callback appears as an anonymous function ten times in a trace, you cannot tell which one it was.`
          ],
          analogy: `A team photo where only some people wear name tags. Spotting the one you want to talk to takes longer.`,
          code: `const calc = (a) => a;
const list = [(a) => a];
const obj = { run: () => 1 };

console.log(calc.name);
console.log(JSON.stringify(list[0].name));
console.log(obj.run.name);
console.log((() => {}).name === "");`,
          output: `calc
""
run
true`,
          note: `You can give a debug-friendly name by assigning the arrow to a const first, even if you use it only once.`
        },
        {
          heading: `5.3 Async arrows`,
          paragraphs: [
            `An arrow can be async, and the usual rules for async functions apply: it returns a promise, and a thrown error becomes a rejection. Arrows with await are common in map calls that start work for every element.`,
            `An async arrow in map returns an array of promises, not values. Wrap it with Promise.all to wait for them. An immediately invoked async arrow is also a convenient way to use await in a script that is not a module.`
          ],
          analogy: `Handing out numbered tickets at a deli counter. Each customer gets a ticket straight away; the sandwiches arrive later.`,
          code: `const wait = (ms, value) => new Promise((resolve) => setTimeout(resolve, ms, value));

const fetchStock = async (item) => {
  const count = await wait(1, item.length * 10);
  return item + ":" + count;
};

(async () => {
  console.log(await fetchStock("pen"));
  console.log(await Promise.all(["ink", "notebook"].map(fetchStock)));
})();`,
          output: `pen:30
[ 'ink:30', 'notebook:80' ]`,
          note: `Forgetting the await or Promise.all gives you [ Promise { <pending> }, ... ] in the output, a very recognisable sign.`
        }
      ]
    }
  ],
  challenge: `The class below stores a name and should resolve a greeting one millisecond later, using the object's own name. Write greetLater so the callback inside setTimeout keeps this without bind or a self variable, and returns a promise.`,
  solution: `class Greeter {
  constructor(name) {
    this.name = name;
  }
  greetLater() {
    return new Promise((resolve) => {
      setTimeout(() => resolve("Hi " + this.name), 1);
    });
  }
}

new Greeter("Lu").greetLater().then(console.log);
// Hi Lu`,
  miniProject: {
    title: `Weather station report using arrows where they fit`,
    description: [
      `A weather station object has a method that filters warm readings and converts them, and another that returns a summary closure. Arrows are used for callbacks and the converter, while the object's own methods stay as method shorthand.`,
      `The last lines show that an arrow callback does not rescue a method that has been detached from its object. The arrow inherits a missing this from the method.`
    ],
    code: `"use strict";

const station = {
  city: "Bergen",
  readings: [4, 7, 12, 9],
  toF: (c) => Math.round((c * 9) / 5 + 32),
  report() {
    const warm = (c) => c >= 8;
    return this.readings
      .filter(warm)
      .map((c) => ({ city: this.city, c, f: this.toF(c) }));
  },
  summary() {
    const avg = this.readings.reduce((sum, c) => sum + c, 0) / this.readings.length;
    return () => this.city + " average " + avg.toFixed(1) + "C";
  }
};

console.log(station.report());
console.log(station.summary()());

const detached = station.summary;
try {
  detached();
} catch (error) {
  console.log(error.message);
}`,
    output: `[ { city: 'Bergen', c: 12, f: 54 }, { city: 'Bergen', c: 9, f: 48 } ]
Bergen average 8.0C
Cannot read properties of undefined (reading 'readings')`
  },
  commonMistakes: [
    `Writing braces in a short-form arrow and forgetting return, so the result is undefined.`,
    `Returning an object literal without wrapping it in parentheses.`,
    `Using arrows as object methods or prototype methods and then reading this.`,
    `Reading arguments inside an arrow and getting the outer function's arguments or a ReferenceError.`,
    `Calling new on an arrow function.`,
    `Expecting call, apply or bind to change this on an arrow.`,
    `Using arrows for handlers from APIs that supply this as the receiver.`,
    `Piling up nested arrows until the code reads like a puzzle.`
  ],
  bestPractices: [
    `Use arrows for short callbacks and for callbacks nested inside methods that need the outer this.`,
    `Use method shorthand or regular functions for object and class methods.`,
    `Wrap returned object literals in parentheses, and prefer a block body with return when the expression is long.`,
    `Use rest parameters instead of arguments, in every function you write today.`,
    `Give important arrows a name by assigning them to a const, so stack traces point to something useful.`,
    `Avoid arrows in places that expect call-time this, and read values from explicit event or callback parameters instead.`,
    `Keep curried chains short, and expose a named, configured function from the chain rather than calling the chain inline.`
  ],
  prerequisites: [
    `You should be comfortable with regular functions, parameters and return values.`,
    `Knowing how this is chosen at a call site, and what bind does, will make the lexical this section much clearer.`,
    `Basic familiarity with classes and callbacks such as map, filter and setTimeout is enough for the examples.`
  ],
  summary: [
    `An arrow function has no this, arguments, super or new.target of its own; it reads them from the enclosing scope.`,
    `With braces you need return; without braces the expression value is returned, and object literals need parentheses.`,
    `Lexical this makes arrows ideal for callbacks inside methods, timers and promise handlers.`,
    `call, apply and bind cannot change an arrow's this, and arrows cannot be used with new.`,
    `Use rest parameters instead of arguments, because arguments inside an arrow comes from the outer function.`,
    `Do not use arrows for object methods, prototype methods or APIs that set this for you.`,
    `Arrows are expressions: they are not hoisted, and they get a name only from the place they are assigned.`,
    `A lexical this does not fix a method that was itself detached from its object.`
  ],
  reviewQuestions: [
    {
      question: `Why does this work in a method but not in an arrow assigned as a property?`,
      answer: `A method gets its this from the call site, so obj.method() sets this to obj. An arrow property takes this from the scope where the object literal was written, which at the top level is not the object.`,
      code: `const tank = { liters: 50, a: () => this?.liters, b() { return this.liters; } };
console.log(tank.a(), tank.b());
// undefined 50`
    },
    {
      question: `What does this refer to inside an arrow function?`,
      answer: `The this of the nearest enclosing regular function, method or class body at the time the arrow was created. It never changes afterwards.`
    },
    {
      question: `How do you return an object literal from a short-form arrow?`,
      answer: `Wrap it in parentheses: (id) => ({ id }). Without them, the braces are read as a function body.`
    },
    {
      question: `Why can't you use an arrow function as a constructor?`,
      answer: `Arrows have no construct behaviour and no prototype property, and they have no own this to initialise. new on an arrow throws a TypeError.`
    },
    {
      question: `How do you access all arguments in an arrow function?`,
      answer: `Use a rest parameter: (...args) => args.length. The arguments object is not available in an arrow of its own.`
    }
  ],
  faq: [
    {
      question: `Are arrow functions faster than regular functions?`,
      answer: `Not in any way that matters for choosing between them. Modern engines optimise both well. Pick the one whose this behaviour you need.`
    },
    {
      question: `Can an arrow function be a method?`,
      answer: `It can be assigned as a property, but it will not see the object through this. Use shorthand method syntax when the method needs this.`
    },
    {
      question: `Why does my arrow function return undefined?`,
      answer: `Probably braces without a return statement, or a returned object literal that was not wrapped in parentheses.`,
      code: `const a = () => { 5; };
const b = () => 5;
console.log(a(), b());
// undefined 5`
    }
  ],
  furtherReading: [
    { label: `MDN: Arrow function expressions`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Functions/Arrow_functions` },
    { label: `MDN: this`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/this` },
    { label: `MDN: Rest parameters`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Functions/rest_parameters` },
    { label: `ECMAScript: Arrow Function Definitions`, url: `https://tc39.es/ecma262/` }
  ],
  related: [
    { label: `Function binding`, path: `/javascript/v1/advanced-working/function-binding` },
    { label: `Decorators and forwarding, call and apply`, path: `/javascript/v1/advanced-working/decorators` },
    { label: `Classes: basic syntax`, path: `/javascript/v1/classes/basic-syntax` }
  ],
  metaTitle: `JavaScript Arrow Functions: this and Limits | Learnbyte`,
  metaDescription: `JavaScript arrow functions revisited: lexical this, no arguments or new, implicit return pitfalls and when a regular function is the better choice.`,
  keywords: [`javascript arrow functions`, `lexical this`, `arrow function vs regular function`, `implicit return`, `arrow function arguments`, `arrow function constructor`],
  level: `intermediate`,
  readTime: 15
};

export const functionsBindingLessons: Record<string, JavaScriptLesson> = {
  decorators: decoratorsLesson,
  'function-binding': functionBindingLesson,
  'arrow-revisited': arrowRevisitedLesson
};
