import { JavaScriptLesson } from '../fundamentals-lesson/fundamentals-lesson.interface';

export const dataTypesCollectionsLessons: Record<string, JavaScriptLesson> = {
  'arrays': {
    title: `JavaScript Arrays Explained: Creation, Length and Loops`,
    subtitle: `Everything you need to know about how JavaScript arrays are built, how length really behaves, and where the traps hide.`,
    introduction: [
      `Sooner or later every program needs an ordered list: the books on a shelf, the items in a cart, the readings from a sensor. JavaScript arrays are the tool for that job, and most beginners learn them in ten minutes and then get bitten for years by details they never saw. Why does new Array(3).map do nothing? Why does setting length to zero wipe the data for everyone holding the same array? Why does for..in print the string "0"?`,
      `This lesson walks through JavaScript arrays from the ground up. You will start with the different ways to create one, move on to the quirky rules of the length property, look at what push, pop, shift and unshift actually cost, and finish with the fact that an array is an object, which explains how comparison and Array.isArray behave.`,
      `Each topic starts with plain language, then shows runnable code, then explains what the engine is doing underneath. Every snippet is written for Node 20 and prints exactly what the output block says.`
    ],
    sections: [
      {
        heading: `1. Creating arrays`,
        paragraphs: [
          `An array is an ordered collection where each value sits at a numeric position called an index, starting at zero. The array literal, square brackets with comma-separated values, is what you will use ninety-nine percent of the time. It is short, it is fast, and it cannot surprise you.`,
          `There are other ways in, and each exists because the literal cannot do something. Array.of builds an array from its arguments. The Array constructor with a single number creates an array of that length but with nothing inside. Array.from builds an array from anything that looks like a list or can be iterated.`,
          `Internally, V8 and other engines do not store your array as a hash table the way a plain object is stored. They choose an elements kind: a packed list of small integers, a packed list of doubles, a packed list of anything. As long as you keep filling the array in order with similar values, access stays a straight memory lookup. Strange creation patterns can push the engine into a slower mode.`,
          `The syntax you should memorise is small: [a, b, c], Array.of(a, b), new Array(length), Array.from(source, mapFn). The constructor with one numeric argument is the odd one out, and it is the source of the classic mistake in this topic.`
        ],
        analogy: `Think of a bookshelf with numbered slots. A literal is like putting books on the shelf yourself in the order you want. new Array(10) is like buying an empty shelf with ten slots and no books. Array.from is like asking an assistant to photocopy an index card list and shelve each card.`,
        code: `const shelf = ['Dune', 'Emma', 'Ulysses'];
const single = Array.of(7);
const blanks = new Array(3);
const zeros = new Array(3).fill(0);

console.log(shelf.length, shelf[1]);
console.log(single);
console.log(blanks);
console.log(zeros);`,
        output: `The first line prints 3 Emma. Array.of(7) gives [ 7 ], a one-item array containing the number seven. new Array(3) prints [ <3 empty items> ], three slots with no values at all. The filled version prints [ 0, 0, 0 ].`,
        diagram: `index:   0        1        2
       +--------+--------+--------+
shelf  | 'Dune' | 'Emma' | 'Ulysses' |
       +--------+--------+--------+
length = 3  (always highest index + 1)`,
        note: `Array(7) and Array.of(7) look alike and are not. The first is seven empty slots, the second is the single value 7.`,
        mistakes: [
          `Calling new Array(5).map(() => 'x') and expecting five strings. map skips empty slots, so you get the same five empty slots back.`,
          `Passing a non-integer to the constructor: new Array(2.5) throws RangeError: Invalid array length.`,
          `Building a lookup table with new Array(1000000) up front "for speed" and then filling it in random order. Engines may switch to a slower dictionary mode for big sparse arrays.`
        ],
        subsections: [
          {
            heading: `1.1 Array.from with a mapping function`,
            paragraphs: [
              `Array.from takes something list-like (an object with a length) or iterable (a string, a Set, a Map) and returns a real array. The second argument is an optional mapping function that runs on each element as the array is built, which saves you from creating an intermediate array.`,
              `The trick to remember is that Array.from({ length: n }, fn) gives you n callbacks with the index as the second argument. That is the cleanest way to generate a sequence of values without a loop and without the holes you get from new Array(n).`
            ],
            analogy: `A theatre usher printing seat labels for row A: they do not start with a list, they just count from one to the number of seats and print a label for each.`,
            code: `const seatLabels = Array.from({ length: 4 }, (_, i) => 'A' + (i + 1));
console.log(seatLabels);

const letters = Array.from('abc');
console.log(letters);

// Wrong way: empty slots are skipped by map
const broken = new Array(3).map((_, i) => i);
console.log(broken);

// Right way
const fixed = Array.from({ length: 3 }, (_, i) => i);
console.log(fixed);`,
            output: `[ 'A1', 'A2', 'A3', 'A4' ] first, then [ 'a', 'b', 'c' ]. The broken version prints [ <3 empty items> ] and the fixed one prints [ 0, 1, 2 ].`,
            note: `The mapping function receives (value, index). When the source is { length: n } the value is always undefined, so name it underscore and use the index.`
          },
          {
            heading: `1.2 Holes and sparse arrays`,
            paragraphs: [
              `A hole is a slot that exists inside the length but was never assigned. You get one by writing two commas in a row, by assigning past the end, or by using the delete operator on an element. A hole is not the same as the value undefined: the index is simply missing from the object, which is why 1 in attendance reports false.`,
              `Different methods treat holes differently. forEach, map, filter and reduce skip them. for..of and spread visit them and hand you undefined. includes treats a hole as undefined, while indexOf does not find it. This inconsistency is a long-standing quirk, so the safest rule is to avoid creating holes at all.`
            ],
            analogy: `A class attendance sheet where the teacher skipped the line for student number two. The sheet still has three lines, but one of them has no name, not even the word absent.`,
            code: `const attendance = [1, , 3];
console.log(attendance, attendance.length, 1 in attendance);

attendance.forEach((v, i) => console.log('forEach', i, v));
for (const v of attendance) console.log('for..of', v);

console.log(attendance.includes(undefined), attendance.indexOf(undefined));`,
            output: `The first line prints [ 1, <1 empty item>, 3 ] 3 false. forEach prints only two lines, "forEach 0 1" and "forEach 2 3". for..of prints three lines: 1, undefined, 3. The last line prints true -1.`,
            note: `If you need "no value yet", store null or undefined explicitly. Holes make behaviour depend on which method you call.`
          }
        ]
      },
      {
        heading: `2. How length really works`,
        paragraphs: [
          `Most people assume length is a counter the engine keeps up to date as you add items. It is not a count of items. It is always one more than the highest valid index, and you can write to it. That one fact explains most of the weird array behaviour you will ever see.`,
          `Because length is writable, setting it smaller chops off the tail permanently, and setting it larger adds empty slots. Assigning to an index beyond the current end also bumps length automatically. The spec guarantees length is an integer between 0 and 2^32 - 1; anything else throws a RangeError.`,
          `Under the hood, length is a special own property of array exotic objects. Whenever you set an index that is a valid array index, the engine checks whether the index is greater than or equal to length and, if so, updates length. Whenever you set length itself, it deletes every index at or above the new value.`
        ],
        analogy: `A train with numbered carriages. The announcement says "this train has six carriages" because the last occupied carriage is number five, even if carriages two to four are empty. Cutting the train down to two carriages detaches and discards everything behind them.`,
        code: `const queue = ['Asha', 'Ben', 'Chen', 'Dara'];
queue.length = 2;
console.log(queue);

queue[5] = 'Esha';
console.log(queue.length, queue);`,
        output: `The first print is [ 'Asha', 'Ben' ]. After assigning to index 5, the second print is 6 [ 'Asha', 'Ben', <3 empty items>, 'Esha' ].`,
        note: `Shrinking length is destructive. There is no way to get the removed elements back.`,
        mistakes: [
          `Assuming length is the number of real items. For a sparse array, length can be a million while only one element exists.`,
          `Setting a negative or fractional length: it throws RangeError: Invalid array length.`,
          `Using array.length = array.length - 1 to "remove the last item" when you also needed the removed value. pop() gives it back, length does not.`
        ],
        subsections: [
          {
            heading: `2.1 Truncating and clearing safely`,
            paragraphs: [
              `Setting length to zero empties the array in place. That matters when other variables point at the same array, because they all see the change. Assigning a brand new empty array to your variable does something different: your variable points somewhere new while the old array lives on for anyone else holding it.`,
              `Pick the one that matches your intent. If a function owns the array and others read it, clearing in place keeps everyone in sync. If you just want a fresh start for yourself, reassigning is cleaner and cannot surprise other holders.`
            ],
            analogy: `A shared whiteboard in an office. Wiping it clears the board for everyone. Walking away and getting yourself a new notepad leaves the whiteboard as it was.`,
            code: `const cart = ['pen', 'book', 'bag'];
const sameCart = cart;
cart.length = 0;
console.log(sameCart, cart.length);

let draft = ['a'];
const viewOfDraft = draft;
draft = [];
console.log(viewOfDraft, draft);`,
            output: `The first line prints [] 0, because both names point at the cleared array. The second prints [ 'a' ] [], because reassigning draft left the original array untouched.`,
            note: `const only stops you from reassigning the variable. It does nothing to stop cart.length = 0.`
          },
          {
            heading: `2.2 Length follows the highest index`,
            paragraphs: [
              `Only keys that look like canonical array indexes affect length. The string '2' is an index, so marks['2'] = 90 behaves exactly like marks[2] = 90. A key like 'topper' is just an ordinary property sitting on the array object. It prints after the elements and is ignored by length, forEach and JSON.stringify.`,
              `The 32-bit limit is real. Index 4294967294 is the largest valid index, which makes the largest length 4294967295. Try to go beyond that with the length property and you get a RangeError.`
            ],
            analogy: `A hotel with room numbers on doors and a plaque in the lobby with the manager's name. Only the room numbers affect how many floors the building is said to have, the plaque is just extra decoration on the wall.`,
            code: `const marks = [];
marks['2'] = 90;
marks.topper = 'Ira';
console.log(marks.length, marks);

try {
  marks.length = -1;
} catch (err) {
  console.log(err.name + ': ' + err.message);
}`,
            output: `The first line prints 3 [ <2 empty items>, 90, topper: 'Ira' ]. The second prints RangeError: Invalid array length.`,
            note: `Extra named properties on arrays are legal but make the code confusing. Use an object or a Map when you need keys.`
          }
        ]
      },
      {
        heading: `3. Adding and removing at the ends`,
        paragraphs: [
          `Four methods handle the ends of an array. push adds to the end and pop removes from the end. unshift adds to the front and shift removes from the front. All four change the array in place and return something useful: push and unshift return the new length, pop and shift return the removed value, or undefined when the array is empty.`,
          `Working at the end is the natural, cheap operation. The engine usually has spare capacity behind the last element, so push just writes into it and bumps length. When capacity runs out it allocates a bigger block and copies once, which is why push is called amortised constant time.`,
          `Working at the front is conceptually expensive, because every other element has to slide one position. Modern engines cut this cost with tricks like moving the start pointer for shift on large arrays, but you should not count on it. Treat shift and unshift as O(n) in your design, and measure before using them in a hot loop.`
        ],
        analogy: `A stack of plates in a canteen: you add and take from the top, which is quick. A queue at a ticket counter is different: people join at the back and leave from the front, and if the line were literally a row of shuffling chairs, every departure would make everyone shift one seat forward.`,
        code: `const stack = [];
stack.push('login', 'search');
stack.push('checkout');
console.log(stack.pop(), stack);

const line = ['Mia', 'Noah', 'Omar'];
console.log(line.shift(), line);
line.unshift('VIP');
console.log(line);`,
        output: `The first print is checkout [ 'login', 'search' ]. The second is Mia [ 'Noah', 'Omar' ]. The last is [ 'VIP', 'Noah', 'Omar' ].`,
        note: `Pushing many values in one call, push(a, b, c), is better than three calls, but spreading a huge array into push can overflow the call stack.`,
        mistakes: [
          `Writing result = array.push(x) and expecting result to be the array. It is the new length, so chaining like .push(x).map(...) throws TypeError: array.push(...).map is not a function.`,
          `Using shift in a loop over a very large array. Each call can cost time proportional to the length.`,
          `Calling pop on a const array and thinking const protects it. The array still changes.`
        ],
        subsections: [
          {
            heading: `3.1 Return values worth remembering`,
            paragraphs: [
              `push and unshift hand back the new length. pop and shift hand back the removed element. On an empty array the removers give back undefined and leave the array empty, no error. That last behaviour is convenient but it also hides bugs, because undefined looks the same as a legitimately stored undefined.`,
              `If your array can hold undefined or null as valid data, check length before removing instead of testing the returned value.`
            ],
            analogy: `A receipt printer at a shop: when you add items, it tells you how many items are on the bill now. When you cancel an item, it hands you the cancelled item slip.`,
            code: `const tickets = ['T1'];
const newLength = tickets.push('T2', 'T3');
console.log(newLength, tickets);

console.log([].pop(), [].shift());

// Right way when undefined is a valid value
const slots = [undefined];
if (slots.length > 0) {
  console.log('removed:', slots.pop());
}`,
            output: `The first line prints 3 [ 'T1', 'T2', 'T3' ]. The second prints undefined undefined. The last prints removed: undefined.`,
            note: `Truthy checks like if (stack.pop()) break on zero, empty strings and other falsy but valid values.`
          },
          {
            heading: `3.2 A cheap queue without shift`,
            paragraphs: [
              `When a queue gets big, repeated shift is the part you notice first in a profiler. A common fix is to keep a head index that moves forward as you dequeue, instead of moving the data. You free the slot so the garbage collector can reclaim the old value, and you occasionally slice off the dead prefix so memory does not grow forever.`,
              `This is the pattern behind most real queue implementations. The array stays append-only, so push stays cheap, and reads happen at a moving pointer. Private fields keep the head index from leaking out.`
            ],
            analogy: `A deli counter with a ticket number display. The counter does not make the whole line shuffle forward after each customer, it just updates the number on the display.`,
            code: `class TicketQueue {
  #items = [];
  #head = 0;
  enqueue(ticket) { this.#items.push(ticket); }
  dequeue() {
    if (this.#head >= this.#items.length) return undefined;
    const ticket = this.#items[this.#head];
    this.#items[this.#head] = undefined;
    this.#head++;
    if (this.#head > 32 && this.#head * 2 > this.#items.length) {
      this.#items = this.#items.slice(this.#head);
      this.#head = 0;
    }
    return ticket;
  }
  get size() { return this.#items.length - this.#head; }
}

const q = new TicketQueue();
for (let i = 0; i < 100; i++) q.enqueue('t' + i);
for (let i = 0; i < 70; i++) q.dequeue();
console.log(q.size, q.dequeue());`,
            output: `It prints 30 t70. After 70 removals thirty tickets remain, and the next one in line is t70.`,
            note: `For small queues, plain shift is fine and easier to read. Reach for the head-index version only after measuring.`
          }
        ]
      },
      {
        heading: `4. Reading values and looping`,
        paragraphs: [
          `You read an element with bracket notation and an index. Out of range indexes do not throw, they give undefined. That keeps scripts running, but it also means a typo in an index silently produces undefined three functions later.`,
          `For walking through an array, you have several options. The classic indexed for loop gives you the index and lets you break, continue and skip around. for..of gives you the values directly and also supports break and continue. forEach is a method with a callback: it is fine for side effects, but you cannot break out of it and await inside it does not pause the outer function.`,
          `The one to be careful with is for..in. It was designed for enumerating object keys, so on an array it hands you the indexes as strings, and it also includes any extra properties added to the array or inherited from the prototype chain. Use it on arrays almost never.`
        ],
        analogy: `Walking along a row of letter boxes. Standing at box four and asking for box ten gives you nothing, but you do not fall off a cliff. And if somebody stuck a sticky note on the whole row, for..in would read the sticky note as if it were a box.`,
        code: `const temps = [18, 21, 19, 25];
console.log(temps[0], temps[temps.length - 1], temps[10]);

for (const t of temps) {
  if (t > 20) console.log('warm', t);
}

for (const [day, t] of temps.entries()) {
  if (t < 20) console.log('cool on day', day);
}`,
        output: `The first line prints 18 25 undefined. Then warm 21 and warm 25 are printed. After that, cool on day 0 and cool on day 2.`,
        note: `entries() gives you [index, value] pairs and pairs well with destructuring inside for..of.`,
        mistakes: [
          `Looping with for (let i = 0; i <= arr.length; i++), an off-by-one that reads one past the end and gives undefined.`,
          `Using for..in on an array and doing arithmetic with the key, since the key is the string '1' and '1' + 1 is '11'.`,
          `Putting await inside forEach and expecting the loop to wait. The callbacks start together and forEach returns immediately.`
        ],
        subsections: [
          {
            heading: `4.1 Negative positions with at()`,
            paragraphs: [
              `The at method accepts negative indexes and counts back from the end. at(-1) is the last element, at(-2) the second last. It replaces the old arr[arr.length - 1] pattern and is especially nice when the array comes from a function call, because you no longer need a temporary variable.`,
              `Bracket notation with a negative number does not work that way. arr[-1] looks for a property literally named "-1", and finds nothing.`
            ],
            analogy: `Counting pages from the back of a book instead of the front: "the third page from the end" is easier than working out the total page count first.`,
            code: `const lastReadings = [4.1, 4.3, 4.2];
console.log(lastReadings.at(-1));
console.log(lastReadings.at(-3));
console.log(lastReadings.at(-4));
console.log(lastReadings[-1]);

const latest = Array.from({ length: 5 }, (_, i) => i * 10).at(-1);
console.log(latest);`,
            output: `The prints in order are 4.2, 4.1, undefined, undefined, and finally 40.`,
            note: `at() is ES2022, so it works in Node 16.6+ and every current browser. Older environments need a fallback.`
          },
          {
            heading: `4.2 Why for..in is a trap, and what to use instead`,
            paragraphs: [
              `for..in walks enumerable string keys, in order: integer-like keys first in ascending order, then the other string keys in creation order. For an array with a stray property that means you get the indexes plus the stray one, all as strings. If someone has patched Array.prototype with an enumerable method, that shows up too.`,
              `for..of walks the values through the array iterator, which only cares about indexes. If you want the index and the value together, use entries(). If you want the early-exit behaviour of a loop and the readability of a method, some() or find() often do it.`
            ],
            analogy: `Asking a receptionist for "everything on the desk" will get you the paperwork and also the stapler and the coffee mug. Asking for "the papers in the tray" gets you only the papers.`,
            code: `const chores = ['dishes', 'laundry'];
chores.owner = 'Sam';

for (const key in chores) {
  console.log(key, typeof key);
}
for (const chore of chores) {
  console.log(chore);
}

const scores = [40, 55, 90, 30];
let firstPass = -1;
for (const [i, s] of scores.entries()) {
  if (s >= 50) { firstPass = i; break; }
}
console.log(firstPass);`,
            output: `for..in prints 0 string, 1 string, owner string. for..of prints dishes and laundry. The last line prints 1, the index of the first score of 50 or more.`,
            note: `Unlike a loop, forEach cannot break. A return inside the callback just ends that one call.`
          }
        ]
      },
      {
        heading: `5. Arrays are objects: comparison and detection`,
        paragraphs: [
          `An array is an object with a special length behaviour and a prototype full of methods. That is why typeof [] gives 'object', which is not very helpful when you want to know if something is a list. To detect an array properly, use Array.isArray, which checks the internal type and works across iframes and realms where instanceof can fail.`,
          `Because arrays are objects, == and === compare identity, not contents. Two separate arrays with the same elements are never equal. They are equal only when both names point at the very same array in memory. If you want to compare contents you have to write a loop, use every, or serialise both sides and compare strings.`,
          `Copying works the same way. Assigning an array to another variable copies the reference. Spread and slice make a shallow copy: new top-level array, same inner objects. For a deep copy, structuredClone is the built-in answer.`
        ],
        analogy: `Two printed copies of the same shopping list are two pieces of paper even though they say the same thing. Handing a friend the original piece of paper is not the same as giving them a photocopy.`,
        code: `const a = [1, 2];
const b = [1, 2];
const c = a;

console.log(a === b, a == b, a === c);
console.log(JSON.stringify(a) === JSON.stringify(b));
console.log(typeof a, Array.isArray(a));`,
        output: `The first line prints false false true. The second prints true. The third prints object true.`,
        note: `JSON.stringify comparison drops undefined, turns NaN into null and cares about key order for objects, so it is a shortcut, not a rule.`,
        mistakes: [
          `Using if (arr == []) to test for an empty array. That is always false. Check arr.length === 0 instead.`,
          `Using typeof to check for an array. You get 'object', same as null and plain objects.`,
          `Assuming that [...cart] gives you independent items. Objects inside the array are still shared.`
        ],
        subsections: [
          {
            heading: `5.1 Shallow copies versus deep copies`,
            paragraphs: [
              `The spread operator, slice() and Array.from() each produce a new array holding the same element references. For numbers and strings that is perfect, since primitives are copied by value. For objects, the copy and the original share each inner object, so changing a property through one changes it for both.`,
              `structuredClone makes a genuinely independent copy of nested data, including Dates, Maps and Sets. It cannot clone functions or class instances with methods, so it is for data, not for objects with behaviour.`
            ],
            analogy: `Photocopying a folder of forms is different from photocopying a folder of sticky notes that point at the same filing cabinet drawers: if the notes only say where to look, everyone still opens the same drawer.`,
            code: `const original = [{ item: 'tea', qty: 1 }];
const copy = [...original];
copy[0].qty = 5;
console.log(original[0].qty, copy === original);

const deep = structuredClone(original);
deep[0].qty = 9;
console.log(original[0].qty, deep[0].qty);`,
            output: `The first line prints 5 false, which shows the arrays are different but the inner object is shared. The second prints 5 9.`,
            note: `A shallow copy is usually enough when you only add or remove top-level items.`
          },
          {
            heading: `5.2 Detecting arrays correctly`,
            paragraphs: [
              `Array.isArray is the reliable test. An object that merely looks like an array, with numeric keys and a length, is an array-like, and Array.isArray says false for it. Interestingly Array.prototype itself is an array according to the spec, so Array.isArray(Array.prototype) is true.`,
              `Reach for Array.isArray in functions that accept either a single value or a list, because it avoids the typeof trap and the cross-frame problem with instanceof.`
            ],
            analogy: `A security guard checking a membership card, not just whether someone is wearing a similar-looking uniform. A fake with the right look is still not a member.`,
            code: `const fake = { length: 2, 0: 'a', 1: 'b' };
console.log(Array.isArray(fake), Array.isArray([]), Array.isArray(Array.prototype));
console.log(typeof [], typeof null);

function toList(input) {
  return Array.isArray(input) ? input : [input];
}
console.log(toList('solo'), toList([1, 2]));`,
            output: `The first line prints false true true. The second prints object object. The last prints [ 'solo' ] [ 1, 2 ].`,
            note: `Array.from(fake) turns an array-like into a real array.`
          },
          {
            heading: `5.3 Comparing contents the right way`,
            paragraphs: [
              `If you really need content equality, write a small helper and decide what equal means for your case. Checking lengths first is a cheap early exit. Then compare each position. Object.is treats NaN as equal to itself, which is usually what people want, while === does not.`,
              `For nested data, you either recurse or reach for a library. The point of seeing it here is to realise there is no built-in operator for the job.`
            ],
            analogy: `Two teachers checking if two class lists are the same: first they compare how many names are on each, then they go line by line.`,
            code: `const sameItems = (x, y) =>
  x.length === y.length && x.every((v, i) => Object.is(v, y[i]));

console.log(sameItems([1, 2, NaN], [1, 2, NaN]));
console.log(sameItems([1, 2], [2, 1]));
console.log([1, 2, NaN].includes(NaN), [NaN].indexOf(NaN));`,
            output: `It prints true, then false, then true -1. includes finds NaN, indexOf uses strict equality and does not.`,
            note: `Order matters in this helper. Sort copies first if order should not count.`
          }
        ]
      }
    ],
    challenge: `Write a function rotate(list, steps) that returns a new array where the elements are moved left by steps positions, wrapping around, without changing the original array. rotate(['a','b','c','d'], 1) should give ['b','c','d','a'], and a step count larger than the length should still work.`,
    solution: `function rotate(list, steps) {
  if (list.length === 0) return [];
  const k = ((steps % list.length) + list.length) % list.length;
  return [...list.slice(k), ...list.slice(0, k)];
}

const original = ['a', 'b', 'c', 'd'];
console.log(rotate(original, 1));
console.log(rotate(original, 6));
console.log(rotate(original, -1));
console.log(original);
// [ 'b', 'c', 'd', 'a' ]
// [ 'c', 'd', 'a', 'b' ]
// [ 'd', 'a', 'b', 'c' ]
// [ 'a', 'b', 'c', 'd' ]`,
    miniProject: {
      title: `Parking lot slot tracker`,
      description: [
        `Build a tiny parking lot with five slots. Each slot holds a plate number or null. You will create the array with fill, find a free slot with indexOf, release one by plate, and report the state using length, at and filter.`,
        `It touches creation, length, indexing, search and the Array.isArray guard from this lesson.`
      ],
      code: `const lot = new Array(5).fill(null);

function park(plate) {
  const slot = lot.indexOf(null);
  if (slot === -1) return 'full';
  lot[slot] = plate;
  return slot;
}

function leave(plate) {
  const slot = lot.indexOf(plate);
  if (slot === -1) return false;
  lot[slot] = null;
  return true;
}

console.log(park('KA-01'), park('KA-02'), park('KA-03'));
console.log(leave('KA-02'), leave('ZZ-99'));
console.log(park('KA-04'));
console.log(lot);
const free = lot.filter((s) => s === null).length;
console.log(free, lot.at(-1), Array.isArray(lot), lot.length);`,
      output: `Line one prints 0 1 2. Line two prints true false. Line three prints 1, because the slot freed by KA-02 is the first empty one. The array prints [ 'KA-01', 'KA-04', 'KA-03', null, null ]. The last line prints 2 null true 5.`
    },
    commonMistakes: [
      `Treating new Array(n) as an array of n usable values. It has n holes, and map, forEach and filter skip them.`,
      `Believing length counts elements. It is the highest index plus one, and you can set it directly.`,
      `Looping with for..in over an array and getting string keys plus extra properties.`,
      `Comparing arrays with == or === and expecting content equality.`,
      `Calling shift in a loop over a large array and then being surprised by slowness.`,
      `Using typeof to detect an array instead of Array.isArray.`,
      `Assuming a spread copy is independent when the elements are objects.`
    ],
    bestPractices: [
      `Prefer array literals. Reach for Array.from({ length: n }, fn) when you need generated values.`,
      `Fill arrays in order and keep element types consistent so the engine can keep them in a fast representation.`,
      `Avoid holes. Store null or undefined explicitly when a value is missing.`,
      `Use at(-1) for the last item instead of arr[arr.length - 1].`,
      `Use for..of for reading, and a plain for loop when you need the index and the chance to break.`,
      `Use Array.isArray for detection and write a helper for content equality.`,
      `Do not mutate arrays that belong to someone else. Copy first, then change the copy.`
    ],
    prerequisites: [
      `You should be comfortable with variables, the difference between const and let, and the basic data types.`,
      `You need to know what an object is and that objects are passed around by reference, since that is how arrays behave.`,
      `Knowing how a for loop and a basic function work will make the code samples easy to follow.`
    ],
    summary: [
      `An array is an ordered list of values addressed by index, and it is also an object with a prototype of methods.`,
      `length is the highest index plus one, it is writable, and shrinking it deletes data.`,
      `Holes are not undefined. They are missing indexes, and different methods treat them differently.`,
      `push and pop are cheap. shift and unshift may need to move every element.`,
      `for..of reads values, for..in reads keys as strings, and forEach cannot be stopped early.`,
      `at() reads from the end with negative numbers. Bracket access with -1 does not.`,
      `Arrays compare by reference. Use Array.isArray to detect them and write your own content comparison.`,
      `Spread and slice make shallow copies. structuredClone makes a deep copy of plain data.`
    ],
    reviewQuestions: [
      {
        question: `What is the difference between new Array(3) and Array.of(3)?`,
        answer: `new Array(3) creates an array with length 3 and no elements, just holes. Array.of(3) creates an array with one element, the number 3. The constructor is overloaded: a single number argument means length, anything else means items.`,
        code: `console.log(new Array(3));
console.log(Array.of(3));
// [ <3 empty items> ]
// [ 3 ]`
      },
      {
        question: `What does arr.length = 0 do, and how is it different from arr = []?`,
        answer: `Setting length to 0 empties the same array object in place, so every variable that references it sees an empty array. Assigning arr = [] points your variable at a new array and leaves the old array intact for anyone else holding it.`
      },
      {
        question: `Why does [1, 2, 3] === [1, 2, 3] return false?`,
        answer: `Arrays are objects, and === compares object identity. Each literal creates a distinct object in memory, so the references differ even though the contents match.`
      },
      {
        question: `How do you reliably check whether a value is an array?`,
        answer: `Use Array.isArray(value). typeof returns 'object' for arrays, and instanceof Array can give a wrong answer for arrays created in another frame or realm.`
      },
      {
        question: `Why is shift usually slower than pop?`,
        answer: `pop removes the last element, so nothing else moves. shift removes the first element and, in the general case, every remaining element has to move down by one index. Engines have optimisations, but the cost model to assume is linear.`
      }
    ],
    faq: [
      {
        question: `How do I create an array of a given size in JavaScript?`,
        answer: `Use Array.from({ length: n }, fn) when you want generated values, or new Array(n).fill(value) when every slot gets the same value. Avoid new Array(n) on its own because the slots are empty holes. With objects as the fill value, remember fill reuses the same reference for every slot.`,
        code: `const rows = Array.from({ length: 2 }, () => []);
rows[0].push('x');
console.log(rows);
// [ [ 'x' ], [] ]`
      },
      {
        question: `How do I get the last element of an array?`,
        answer: `Use array.at(-1). The older form is array[array.length - 1]. Both return undefined for an empty array.`
      },
      {
        question: `Is an array in JavaScript really an object?`,
        answer: `Yes. It is an exotic object with a special length property and Array.prototype in its chain. That is why typeof gives 'object' and why you can attach named properties, though you should not.`
      },
      {
        question: `How do I empty an array in JavaScript?`,
        answer: `If other code holds a reference and must see the change, set arr.length = 0. If you just want your variable to start fresh, assign a new array, which needs a let binding.`
      }
    ],
    furtherReading: [
      { label: `MDN: Array`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array` },
      { label: `MDN: Indexed collections guide`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Indexed_collections` },
      { label: `MDN: Array.from`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/from` },
      { label: `ECMAScript specification: Array objects`, url: `https://tc39.es/ecma262/#sec-array-objects` }
    ],
    metaTitle: `JavaScript Arrays: Creation, Length and Loops | Learnbyte`,
    metaDescription: `Learn JavaScript arrays: creation, holes, how length really works, push and shift costs, at(), loops, and why arrays compare by reference. With runnable code.`,
    keywords: [`javascript arrays`, `array length`, `sparse arrays`, `array.from`, `array.isarray`, `for of vs for in`, `push pop shift unshift`],
    level: 'beginner',
    readTime: 15,
    related: [
      { label: `Array methods`, path: `/javascript/v1/primitives-data-types/array-methods` },
      { label: `Iterables`, path: `/javascript/v1/primitives-data-types/iterables` },
      { label: `Map and Set`, path: `/javascript/v1/primitives-data-types/map-and-set` },
      { label: `Object references`, path: `/javascript/v1/objects/object-references` }
    ]
  },
  'array-methods': {
    title: `JavaScript Array Methods: map, filter, reduce, sort and More`,
    subtitle: `A working tour of the array methods you will use every day, with the pitfalls that catch people out.`,
    introduction: [
      `The first time you loop over a list with a for loop and push results into a second list, it feels fine. The fifth time, you notice you are writing the same skeleton over and over. JavaScript array methods exist to name those skeletons: transform every item, keep some items, add them up, find one, sort them. Learning them well is the difference between reading code in a glance and decoding a loop line by line.`,
      `This lesson covers the array methods that matter most. You will start with splice, slice and concat, move on to map, filter and reduce, then searching, flattening, sorting and chaining. Along the way you will see which methods change the array they are called on and which return a fresh one, a distinction that causes more bugs than any other detail in this area.`,
      `Every snippet below was run on Node 20, and the output blocks describe exactly what the console shows.`
    ],
    sections: [
      {
        heading: `1. Cutting, inserting and joining: splice, slice, concat`,
        paragraphs: [
          `These three methods reshape an array, and two of them look almost identical. splice changes the array you call it on. slice and concat leave it alone and give you a new array. If you remember only one thing from this topic, remember which is which: the name with the p-l-i-c-e-s is the surgeon, the other is the photocopier.`,
          `splice(start, deleteCount, ...items) removes deleteCount elements beginning at start, inserts any extra items in their place, and returns the removed elements as an array. A negative start counts from the end. If you leave out deleteCount, everything from start to the end is removed. That single method can delete, insert or replace depending on the arguments.`,
          `Internally splice has to shift every element after the change point, so cutting near the front of a large array costs time proportional to its length. It also updates length for you. slice(start, end) copies the elements from start up to but not including end, and concat builds a new array out of the receiver and each argument, spreading array arguments by one level.`
        ],
        analogy: `A film editor working on a reel. splice is cutting the actual film, removing a scene and taping in another. slice is making a copy of a few scenes for a trailer while the original reel stays intact.`,
        code: `const playlist = ['Intro', 'Rain', 'Echo', 'Outro'];
const removed = playlist.splice(1, 2);
console.log(removed, playlist);

playlist.splice(1, 0, 'Wind', 'Fog');
console.log(playlist);`,
        output: `The first print is [ 'Rain', 'Echo' ] [ 'Intro', 'Outro' ]: the two removed songs and the shortened playlist. After inserting with a deleteCount of 0, the second print is [ 'Intro', 'Wind', 'Fog', 'Outro' ].`,
        note: `splice returns an array even when it removed a single item, so pull the item out with [0] or destructuring.`,
        mistakes: [
          `Calling splice when you only wanted to look at a range. It deletes those items from the original.`,
          `Forgetting that splice(2) with no second argument deletes everything from index 2 onward.`,
          `Using splice inside a forward for loop. After each removal the next element slides into the current index and gets skipped.`
        ],
        subsections: [
          {
            heading: `1.1 splice versus slice: the classic mix-up`,
            paragraphs: [
              `Both methods take a start index, which is why they get confused. The second argument is where they part ways: for splice it is a count of items to remove, for slice it is an end index that is excluded. slice(1, 3) means "positions one and two". splice(1, 3) means "three items starting at one".`,
              `The easiest way to avoid the confusion is to decide what you want first. If you want a copy of a range, use slice. If you want to change the array, use splice, and be sure the array is yours to change.`
            ],
            analogy: `Ordering from a menu: slice is asking the waiter to read you the items from number two to four. splice is asking the kitchen to pull those dishes off the menu permanently.`,
            code: `const lanes = ['L1', 'L2', 'L3', 'L4', 'L5'];
// Wrong way: splice to read a range removes it
const wrong = lanes.splice(1, 2);
console.log(wrong, lanes);

// Right way: slice leaves the source alone
const lanes2 = ['L1', 'L2', 'L3', 'L4', 'L5'];
const right = lanes2.slice(1, 3);
console.log(right, lanes2);`,
            output: `The wrong way prints [ 'L2', 'L3' ] [ 'L1', 'L4', 'L5' ], so the source lost two lanes. The right way prints [ 'L2', 'L3' ] [ 'L1', 'L2', 'L3', 'L4', 'L5' ] with the source untouched.`,
            note: `slice() with no arguments is a quick shallow copy of the whole array.`
          },
          {
            heading: `1.2 concat, spread and negative positions`,
            paragraphs: [
              `concat joins arrays and values. If an argument is an array, its elements are added one by one, but only one level deep: a nested array inside it stays nested. Non-array arguments are appended as they are. Spread, [...a, ...b], reads more clearly in most code and behaves the same way for the top level.`,
              `slice accepts negative numbers for both arguments, which lets you grab the last few items without computing the length. slice(-2) returns the last two elements.`
            ],
            analogy: `Merging two grocery lists into one: you copy each item from the second onto the first, but if the second list has a sub-list written inside a box, the box is copied as a single item.`,
            code: `const morning = ['bread', 'milk'];
const evening = ['rice'];
const all = morning.concat(evening, 'tea', ['egg', ['nested']]);
console.log(all);
console.log(all.slice(-2));
console.log([...morning, ...evening].length);`,
            output: `The array prints as [ 'bread', 'milk', 'rice', 'tea', 'egg', [ 'nested' ] ]. The slice of the last two prints [ 'egg', [ 'nested' ] ]. The final line prints 3.`,
            note: `Neither concat nor slice copies deeply. Inner objects are shared with the original.`
          }
        ]
      },
      {
        heading: `2. Transforming data: map, filter and reduce`,
        paragraphs: [
          `Three methods do the bulk of day-to-day data work. map returns a new array of the same length where each element has been replaced by the callback result. filter returns a new array that keeps only the elements for which the callback returned a truthy value. reduce walks the array carrying an accumulator and returns whatever the accumulator is at the end.`,
          `None of the three changes the array they are called on. The callback receives the element, the index and the array, but most of the time you only need the first. map and filter always return arrays. reduce can return anything: a number, a string, an object, another array.`,
          `Because each call runs a callback per element, these methods are O(n). They are fast enough for almost any list in a normal web app. The cost to watch is allocating many intermediate arrays in a long chain, which we cover at the end of the lesson.`
        ],
        analogy: `A bakery production line. map is the oven stage: every dough ball goes in and a loaf comes out. filter is quality control, where bad loaves are set aside. reduce is the cashier adding the price of every loaf into one total.`,
        code: `const basket = [
  { name: 'apple', price: 30, qty: 4 },
  { name: 'rice', price: 80, qty: 1 },
  { name: 'soap', price: 25, qty: 0 },
];
const names = basket.map((item) => item.name);
const inStock = basket.filter((item) => item.qty > 0);
const total = basket.reduce((sum, item) => sum + item.price * item.qty, 0);
console.log(names, inStock.length, total);`,
        output: `It prints [ 'apple', 'rice', 'soap' ] 2 200. Two items have stock, and the total is 30 times 4 plus 80 times 1.`,
        note: `If your map callback does not return anything, you get an array full of undefined. That is a hint that you wanted forEach.`,
        mistakes: [
          `Using map just to run side effects and ignoring the returned array. forEach or a for..of loop says what you mean.`,
          `Forgetting the return in a multi-line arrow function body with braces. The result is an array of undefined.`,
          `Calling reduce on a possibly empty array without an initial value. It throws TypeError: Reduce of empty array with no initial value.`
        ],
        subsections: [
          {
            heading: `2.1 reduce beyond sums: grouping and the initial value`,
            paragraphs: [
              `The accumulator in reduce does not have to be a number. Starting from an empty object, you can build a lookup table or group records by a key. The second argument to reduce is the initial accumulator value, and you should nearly always provide it. Without it, the first element becomes the accumulator and the callback starts from the second, which breaks for empty arrays and for cases where the accumulator type differs from the element type.`,
              `The logical assignment operator ??= keeps the grouping code short: create the bucket only if it does not exist yet, then push into it.`
            ],
            analogy: `A teacher sorting a pile of test papers into one tray per student. The trays do not exist until the first paper for that student shows up.`,
            code: `const marks = [
  { student: 'Ana', subject: 'math', score: 80 },
  { student: 'Raj', subject: 'math', score: 60 },
  { student: 'Ana', subject: 'art', score: 90 },
];
const byStudent = marks.reduce((groups, { student, score }) => {
  (groups[student] ??= []).push(score);
  return groups;
}, {});
console.log(byStudent);

try {
  [].reduce((a, b) => a + b);
} catch (err) {
  console.log(err.message);
}`,
            output: `The grouped object prints as { Ana: [ 80, 90 ], Raj: [ 60 ] }. The failing reduce prints Reduce of empty array with no initial value.`,
            note: `When your keys come from user data, use a Map or Object.create(null) as the accumulator so a key like "constructor" cannot collide with inherited properties.`
          },
          {
            heading: `2.2 map and the parseInt surprise`,
            paragraphs: [
              `map calls the callback with three arguments: value, index and array. If you pass a function that happens to accept a second parameter, it will receive the index there. parseInt takes a radix as its second parameter, so passing it straight to map makes it parse each string in a different base.`,
              `The fix is a one-line wrapper that passes only what you mean to pass. Number is safe because it ignores extra arguments.`
            ],
            analogy: `Handing a cashier your coupon, and the shop automatically stapling the queue position to it. The cashier reads the staple as part of the coupon and gets confused.`,
            code: `const raw = ['10', '10', '10'];
// Wrong way: index becomes the radix
console.log(raw.map(parseInt));

// Right way
console.log(raw.map(Number));
console.log(raw.map((s) => parseInt(s, 10)));`,
            output: `The wrong way prints [ 10, NaN, 2 ] because the radixes are 0, 1 and 2. The two right ways both print [ 10, 10, 10 ].`,
            note: `This bites any function with optional extra parameters, not only parseInt. When in doubt, write the arrow wrapper.`
          }
        ]
      },
      {
        heading: `3. Finding and testing: find, some, every, includes`,
        paragraphs: [
          `When you need a single element or a yes/no answer, you do not need to build a filtered array. find returns the first element that satisfies a test, or undefined. findIndex returns its position, or -1. findLast and findLastIndex do the same from the right. includes and indexOf look for an exact value rather than a test.`,
          `some asks "does at least one element pass?" and every asks "do all of them pass?". Both stop as soon as the answer is known: some stops at the first pass, every stops at the first failure. That short-circuiting is also why find stops early while filter always visits everything.`,
          `Equality matters here. includes uses SameValueZero, which treats NaN as equal to NaN. indexOf uses strict equality, so it never finds NaN. Neither of them can find an object by its contents, only by identity.`
        ],
        analogy: `Looking for a particular book on a shelf. find is walking along until you spot it and then stopping. filter is pulling every matching book off the shelf, even after you found one.`,
        code: `const books = [
  { id: 1, title: 'Emma', out: false },
  { id: 2, title: 'Dune', out: true },
  { id: 3, title: 'Ulysses', out: true },
];
console.log(books.find((b) => b.out)?.title);
console.log(books.findIndex((b) => b.title === 'Zed'));
console.log(books.findLast((b) => b.out).title);
console.log(books.some((b) => b.out), books.every((b) => b.out));`,
        output: `The lines print Dune, then -1, then Ulysses, then true false.`,
        note: `find returns undefined when nothing matches, so a bare books.find(...).title throws TypeError: Cannot read properties of undefined (reading 'title'). Use optional chaining.`,
        mistakes: [
          `Using filter(...)[0] to find one item. It scans the whole array and builds a throwaway list.`,
          `Using find to check existence when the element could be falsy, such as 0. Use findIndex or some for that.`,
          `Expecting includes to match an object by contents. It compares references.`
        ],
        subsections: [
          {
            heading: `3.1 Early exit: find versus filter`,
            paragraphs: [
              `On a short list the difference is invisible. On a large list, or when the callback is expensive, stopping early is a real saving. Counting calls shows what happens.`,
              `If you only want the first match, find is both shorter and cheaper. If you want all matches, filter is right and the full scan is unavoidable.`
            ],
            analogy: `Finding a free hotel room: you stop knocking at doors as soon as one opens. A hotel inspector, on the other hand, has to visit every room.`,
            code: `const rooms = [101, 102, 103, 104];
let calls = 0;
const first = rooms.find((r) => { calls++; return r > 101; });
console.log(first, calls);

calls = 0;
const all = rooms.filter((r) => { calls++; return r > 101; });
console.log(all, calls);`,
            output: `The find version prints 102 2, the callback ran twice. The filter version prints [ 102, 103, 104 ] 4, it ran four times.`,
            note: `Side effects like counters inside callbacks are only for demonstration. Keep real callbacks pure.`
          },
          {
            heading: `3.2 some and every on empty arrays, includes with objects`,
            paragraphs: [
              `On an empty array, some always returns false and every always returns true. The second one is called vacuous truth: nothing fails the test because there is nothing to test. This surprises people who write every to validate a list and forget to check for emptiness.`,
              `includes and indexOf compare by value for primitives and by reference for objects. That is the same identity rule that makes two equal-looking arrays unequal.`
            ],
            analogy: `A rule that says "all guests at the table must be adults". An empty table satisfies it. Nobody is breaking the rule, but you would not call the table well attended either.`,
            code: `console.log([].some((x) => x > 0), [].every((x) => x > 0));

const point = { x: 1 };
console.log([point].includes({ x: 1 }), [point].includes(point));
console.log([NaN].includes(NaN), [NaN].indexOf(NaN));`,
            output: `The first line prints false true. The second prints false true, since only the same object reference matches. The third prints true -1.`,
            note: `If an empty list should count as invalid, test length first.`
          }
        ]
      },
      {
        heading: `4. Flattening nested arrays: flat and flatMap`,
        paragraphs: [
          `Data often arrives as lists of lists: orders containing items, folders containing files, rows containing cells. flat collapses nesting by a given depth. With no argument it goes one level, flat(2) goes two, and flat(Infinity) removes all nesting.`,
          `flatMap is map followed by a one-level flat, done in a single pass. The callback returns either a value or an array of values, and whatever comes back is spread into the result. Returning an empty array drops the element, which makes flatMap a neat way to filter and transform at once.`,
          `Both methods build new arrays and leave the original alone. Neither can flatten objects that merely look like arrays, only real arrays. Because flat goes deeper by recursion, a very deep or cyclic structure can be a problem, so keep an eye on the data you feed it.`
        ],
        analogy: `A building with wings, floors and rooms. flat is converting a nested floor plan into one list of every room number.`,
        code: `const wings = [['A1', 'A2'], ['B1', ['B2', 'B3']], 'C1'];
console.log(wings.flat());
console.log(wings.flat(2));
console.log(wings.flat(Infinity));`,
        output: `The first line prints [ 'A1', 'A2', 'B1', [ 'B2', 'B3' ], 'C1' ], one level only. The other two both print [ 'A1', 'A2', 'B1', 'B2', 'B3', 'C1' ].`,
        note: `Non-array elements, like the string 'C1', pass through flat untouched.`,
        mistakes: [
          `Using flat() and expecting all nesting to be removed. The default depth is 1.`,
          `Using map(...).flat() everywhere. flatMap does the same in one pass and reads better.`,
          `Expecting flatMap to flatten deeper than one level. It never does.`
        ],
        subsections: [
          {
            heading: `4.1 flat and holes`,
            paragraphs: [
              `flat has a side effect that is easy to miss: it removes holes from the arrays it walks. A sparse array becomes dense. That can be useful for cleanup, but it also means the positions of elements change.`,
              `If you need to drop undefined and null as well, flat will not do it. Use filter for that.`
            ],
            analogy: `Flattening a stack of forms where some pages were torn out: the gaps disappear and the remaining pages are renumbered.`,
            code: `const sparse = [1, , 3, [4, , 6]];
console.log(sparse.flat());
console.log([1, undefined, 3].flat());`,
            output: `The first line prints [ 1, 3, 4, 6 ] since both holes are gone. The second prints [ 1, undefined, 3 ], because an explicit undefined is a real value.`,
            note: `Holes and undefined look alike in many outputs but behave differently here.`
          },
          {
            heading: `4.2 flatMap as map plus filter`,
            paragraphs: [
              `Returning an array from the flatMap callback is how you emit zero, one or many results per input. Return [] to skip, return [value] to keep one, return [a, b] to expand into two. This is often clearer than chaining filter and map, and it only walks the list once.`,
              `Only one level is flattened, so if your callback returns an array of arrays you will still have inner arrays in the result.`
            ],
            analogy: `A mail sorter who opens each envelope: some envelopes have nothing worth keeping, some have one letter, some have several, and everything useful goes into one tray.`,
            code: `const orders = [
  { id: 1, items: ['pen', 'ink'] },
  { id: 2, items: [] },
  { id: 3, items: ['pad'] },
];
console.log(orders.flatMap((o) => o.items));
console.log(orders.flatMap((o) => (o.items.length ? [o.id] : [])));
console.log([[1], [2]].flatMap((x) => [x]));`,
            output: `The prints are [ 'pen', 'ink', 'pad' ], then [ 1, 3 ], then [ [ 1 ], [ 2 ] ] because only one level gets flattened.`,
            note: `Your callback can return a non-array. A plain value is placed into the result as it is.`
          }
        ]
      },
      {
        heading: `5. Sorting without surprises`,
        paragraphs: [
          `sort rearranges the array in place and returns the same array. Without a comparator it converts every element to a string and compares by UTF-16 code units. That is fine for words in one case and a disaster for numbers: 100 sorts before 9 because "1" comes before "9".`,
          `A comparator is a function (a, b) that returns a negative number if a should come first, positive if b should come first, and zero if they are equal. For numbers, a - b sorts ascending and b - a descending. For text in human languages, use localeCompare, which understands accents and case rules. Elements that are undefined are always moved to the end and never passed to the comparator.`,
          `Since ES2019 the sort has to be stable: items that compare equal keep their original order. That is what makes multi-pass sorting reliable. Recent engines also provide toSorted, toReversed, with and toSpliced, which return changed copies instead of modifying the original. Node 20 and current browsers support them.`
        ],
        analogy: `Alphabetising a card catalogue by sorting the spines as text. The card labelled "100" ends up before "9" for the same reason that "Apple" would come before "Banana": the first character decides.`,
        code: `const points = [10, 9, 100, 1];
console.log(points.sort());

const words = ['banana', 'apple', 'Cherry'];
console.log([...words].sort());
console.log([...points].sort((a, b) => a - b));`,
        output: `The default sort prints [ 1, 10, 100, 9 ], and note that it changed points itself. The words print [ 'Cherry', 'apple', 'banana' ], capital letters first. The numeric comparator prints [ 1, 9, 10, 100 ].`,
        note: `A comparator like (a, b) => a > b is a boolean, not a number. It happens to work in some engines for some inputs and not in others. Always return a number.`,
        mistakes: [
          `Sorting numbers without a comparator and getting [ 1, 10, 100, 9 ].`,
          `Assuming sort returns a new array. It returns the same array, now reordered, so the original is gone.`,
          `Returning a boolean from the comparator, which treats false as zero and loses ordering information.`
        ],
        subsections: [
          {
            heading: `5.1 Text, accents and undefined`,
            paragraphs: [
              `The default sort puts uppercase letters before lowercase and accented letters after z, because it compares code units. For anything a human will read, pass a comparator built on localeCompare. You can also give it a locale and options, for example numeric: true to sort "file2" before "file10".`,
              `undefined values never reach your comparator. They are pushed to the end regardless of what the comparator would say, so you cannot reverse that behaviour by flipping the numbers.`
            ],
            analogy: `A phone contacts app that sorts "Émile" after "Zoe" would feel broken. People expect it to sit near the Es.`,
            code: `const names = ['émile', 'zoe', 'Anna', 'eve'];
console.log([...names].sort());
console.log([...names].sort((a, b) => a.localeCompare(b)));

const mixed = [3, undefined, 1, 2];
console.log(mixed.sort((a, b) => a - b));`,
            output: `The default order is [ 'Anna', 'eve', 'zoe', 'émile' ]. The localeCompare order is [ 'Anna', 'émile', 'eve', 'zoe' ]. The mixed array prints [ 1, 2, 3, undefined ].`,
            note: `localeCompare results can differ slightly between environments depending on the ICU data available.`
          },
          {
            heading: `5.2 toSorted, toReversed and friends`,
            paragraphs: [
              `The change-by-copy methods mirror their mutating cousins but leave the source array alone. toSorted replaces sort, toReversed replaces reverse, toSpliced replaces splice, and with(index, value) replaces assigning to an index. They are ideal inside state updates where mutation is a bug.`,
              `If you must support older runtimes, spread into a new array first and then sort the copy: [...scores].sort(...).`
            ],
            analogy: `Photocopying the leaderboard before you rank it, so the original scoresheet stays in the order the judges wrote it.`,
            code: `const scores = [72, 95, 60];
const ranked = scores.toSorted((a, b) => b - a);
console.log(ranked, scores);
console.log(scores.toReversed(), scores.with(1, 99), scores);
console.log(scores.toSpliced(0, 1));`,
            output: `The first line prints [ 95, 72, 60 ] [ 72, 95, 60 ]. The second prints [ 60, 95, 72 ] [ 72, 99, 60 ] [ 72, 95, 60 ]. The last prints [ 95, 60 ].`,
            note: `with() throws RangeError for an index outside the array, which is stricter than assigning to arr[99].`
          },
          {
            heading: `5.3 Sorting by several keys and relying on stability`,
            paragraphs: [
              `To sort by more than one field, chain comparisons with ||. The first comparison returns zero when the first keys tie, which is falsy, so the second comparison gets its turn. Because sort is stable, you can also sort in passes: first by the less important key, then by the more important one.`,
              `Stability is also why sorting by a single key never scrambles the original order of equal items, something you can observe in the second print below.`
            ],
            analogy: `A race results table sorted by team first and then by finish time within each team, like the sorted list a coach hangs on the wall.`,
            code: `const runners = [
  { n: 'Kim', team: 'B', t: 31 },
  { n: 'Lee', team: 'A', t: 29 },
  { n: 'Pat', team: 'B', t: 29 },
  { n: 'Quin', team: 'A', t: 31 },
];
const label = (r) => r.n + '-' + r.team + '-' + r.t;

console.log(runners.toSorted((a, b) => a.t - b.t).map(label).join(', '));
runners.sort((a, b) => a.team.localeCompare(b.team) || a.t - b.t);
console.log(runners.map(label).join(', '));`,
            output: `The time-only sort prints Lee-A-29, Pat-B-29, Kim-B-31, Quin-A-31, where equal times keep their original order. The two-key sort prints Lee-A-29, Quin-A-31, Pat-B-29, Kim-B-31.`,
            note: `Subtraction as a comparator is fine for small integers. For very large numbers or Infinity it can overflow or give NaN, so compare with < and > instead.`
          }
        ]
      },
      {
        heading: `6. Chaining and performance`,
        paragraphs: [
          `Because map, filter and friends return arrays, you can chain them in the order you think about the data: keep these, turn them into those, sort, take the top few. Done well, a chain reads like a sentence describing the result. Done badly, it hides a lot of work.`,
          `Every step in a chain that returns an array creates a new array and walks it fully. A chain of filter, map and filter walks the data three times and allocates three arrays. For a few hundred items that is invisible. For hundreds of thousands, or in a render loop, it adds up. Putting the filter that removes the most items first shrinks the work for every later step.`,
          `The honest advice is to write the clear chain first and measure. If it turns out to be a hot path, rewrite it as a single reduce or a plain for loop. Most of the time you will not need to.`
        ],
        analogy: `A document going through an office: each desk makes its own copy before passing it on. Handy when each desk needs a clean version, wasteful when the stack is a thousand pages thick.`,
        code: `const sales = [
  { city: 'Pune', amt: 120 },
  { city: 'Goa', amt: 80 },
  { city: 'Pune', amt: 60 },
  { city: 'Delhi', amt: 200 },
];
const report = sales
  .filter((s) => s.amt >= 80)
  .map((s) => s.city)
  .filter((city, i, arr) => arr.indexOf(city) === i)
  .sort();
console.log(report);`,
        output: `It prints [ 'Delhi', 'Goa', 'Pune' ]: cities with at least one sale of 80 or more, without duplicates, in alphabetical order.`,
        note: `The indexOf trick for removing duplicates is quadratic. For long lists use new Set(...) instead.`,
        mistakes: [
          `Chaining many passes over a huge array inside a loop that itself runs many times.`,
          `Putting sort in the middle of a chain on an array that other code shares, which reorders it for everyone.`,
          `Using a long chain with side effects, so that the order of execution becomes the only way to understand the result.`
        ],
        subsections: [
          {
            heading: `6.1 Counting the passes: chain versus single reduce`,
            paragraphs: [
              `Counting callback invocations makes the cost visible. A filter followed by a map calls a callback once per element for the filter and once per surviving element for the map. A single reduce touches each element once.`,
              `Do not rush to rewrite every chain. The reduce version is harder to read, and the gain only matters on big inputs. Treat this as a tool for when profiling points at the chain.`
            ],
            analogy: `Two ways to prepare vegetables: wash everything, then chop everything, or wash and chop each one in turn. The second saves handling but takes more care to describe.`,
            code: `let passes = 0;
const nums = Array.from({ length: 6 }, (_, i) => i + 1);

const chained = nums
  .filter((n) => { passes++; return n % 2 === 0; })
  .map((n) => { passes++; return n * n; });
console.log(chained, passes);

passes = 0;
const single = nums.reduce((acc, n) => {
  passes++;
  if (n % 2 === 0) acc.push(n * n);
  return acc;
}, []);
console.log(single, passes);`,
            output: `The chained version prints [ 4, 16, 36 ] 9: six filter calls and three map calls. The reduce version prints [ 4, 16, 36 ] 6.`,
            note: `Readability usually wins. Measure with a real dataset before trading it away.`
          },
          {
            heading: `6.2 Mutation hiding inside a chain`,
            paragraphs: [
              `sort and reverse mutate the array and return the same array, so they look innocent inside an expression. If that array is shared, for example it is a prop, a cached result or module-level data, you just reordered it for every other reader.`,
              `The fix is to copy before sorting, or to use toSorted. When you only need the smallest or largest value, you do not need to sort at all: Math.min and Math.max do the job in one pass.`
            ],
            analogy: `Borrowing a colleague's printed schedule to find the earliest meeting, and re-ordering their pages while you looked. They now cannot find their afternoon.`,
            code: `const stockLevels = [30, 10, 20];
// Wrong way: sort mutates the source
const lowest = stockLevels.sort((a, b) => a - b)[0];
console.log(lowest, stockLevels);

// Right way: no mutation needed
const levels = [30, 10, 20];
console.log(Math.min(...levels), levels);`,
            output: `The wrong way prints 10 [ 10, 20, 30 ], the original was reordered. The right way prints 10 [ 30, 10, 20 ], the original is unchanged.`,
            note: `Spreading a very large array into Math.min can exceed the argument limit. For huge arrays, use reduce.`
          }
        ]
      }
    ],
    challenge: `Write topWords(words, n) that takes an array of lowercase words and returns the n most frequent as [word, count] pairs. Sort by count descending, and break ties alphabetically. Use reduce to count, then sort and slice.`,
    solution: `function topWords(words, n) {
  const counts = words.reduce((map, word) => {
    map[word] = (map[word] ?? 0) + 1;
    return map;
  }, {});
  return Object.entries(counts)
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, n);
}

console.log(topWords(['tea', 'cup', 'tea', 'pot', 'cup', 'tea'], 2));
console.log(topWords(['b', 'a', 'b', 'a', 'c'], 3));
// [ [ 'tea', 3 ], [ 'cup', 2 ] ]
// [ [ 'a', 2 ], [ 'b', 2 ], [ 'c', 1 ] ]`,
    miniProject: {
      title: `Bookshop inventory report`,
      description: [
        `You get a list of books with tags, price and stock. Produce a short report: which books are available, the unique tags among them, the total value of stock, and the available titles from cheapest to most expensive.`,
        `The project combines filter, flatMap, reduce, find, some and the non-mutating sort from this lesson.`
      ],
      code: `const inventory = [
  { sku: 'B1', title: 'Dune', tags: ['scifi', 'classic'], price: 12, stock: 4 },
  { sku: 'B2', title: 'Emma', tags: ['romance', 'classic'], price: 9, stock: 0 },
  { sku: 'B3', title: 'Neuromancer', tags: ['scifi'], price: 15, stock: 2 },
  { sku: 'B4', title: 'Persuasion', tags: ['romance'], price: 8, stock: 7 },
];

const available = inventory.filter((b) => b.stock > 0);
const tags = [...new Set(available.flatMap((b) => b.tags))].sort();
const value = available.reduce((sum, b) => sum + b.price * b.stock, 0);
const cheapestFirst = available
  .toSorted((a, b) => a.price - b.price)
  .map((b) => b.title);
const hasEmpty = inventory.some((b) => b.stock === 0);
const firstScifi = inventory.find((b) => b.tags.includes('scifi'));

console.log(tags);
console.log(value);
console.log(cheapestFirst);
console.log(hasEmpty, firstScifi.title);`,
      output: `Four lines print. The tags are [ 'classic', 'romance', 'scifi' ]. The value is 134 (48 + 30 + 56). The cheapest-first titles are [ 'Persuasion', 'Dune', 'Neuromancer' ]. The last line prints true Dune.`
    },
    commonMistakes: [
      `Using splice when you wanted slice, and losing items from the original array.`,
      `Sorting numbers without a comparator and getting string order.`,
      `Passing parseInt directly to map, so the index becomes the radix.`,
      `Calling reduce on a possibly empty array without an initial value.`,
      `Forgetting the return statement in a map or filter callback with braces.`,
      `Using map for side effects and ignoring the result.`,
      `Sorting a shared array in place and reordering it for every other reader.`,
      `Expecting flat or flatMap to remove all nesting by default.`
    ],
    bestPractices: [
      `Know which methods mutate: push, pop, shift, unshift, splice, sort, reverse, fill. Everything else here returns a new array or a value.`,
      `Prefer toSorted, toReversed and with, or copy first, when the array is shared.`,
      `Always give reduce an initial value.`,
      `Use find, some and every for early exit instead of filter when you only need one answer.`,
      `Use localeCompare for human-readable text and a numeric comparator for numbers.`,
      `Keep callbacks pure and small. Extract a named function when the arrow grows beyond a line or two.`,
      `Put the most selective filter first in a chain, and measure before rewriting a chain into a loop.`,
      `Use a Set for deduplication of large lists instead of indexOf inside filter.`
    ],
    prerequisites: [
      `You should know how arrays store values, how length works, and what it means to loop over an array.`,
      `You should be comfortable writing arrow functions and passing a function as an argument to another function.`,
      `Understanding the difference between mutating a value and creating a new one will make the choice between splice and slice obvious.`
    ],
    summary: [
      `splice, sort, reverse, push, pop, shift, unshift and fill change the array. slice, concat, map, filter, flat and flatMap return new ones.`,
      `map transforms, filter keeps, reduce combines. Give reduce an initial value every time.`,
      `find and findLast return an element, some and every return booleans, and all of them stop early.`,
      `Do not pass a function with optional extra parameters, like parseInt, directly to map.`,
      `The default sort compares strings. Write a comparator for numbers and use localeCompare for text.`,
      `sort is stable and keeps undefined at the end. toSorted gives you a sorted copy.`,
      `flat goes one level by default. flatMap is map plus one level of flat in one pass.`,
      `Chains create an intermediate array per step. Optimise only when measurement says so.`
    ],
    reviewQuestions: [
      {
        question: `Which array methods mutate the original array?`,
        answer: `push, pop, shift, unshift, splice, sort, reverse, fill and copyWithin change the array in place. map, filter, slice, concat, flat, flatMap, toSorted, toReversed, toSpliced and with return new arrays and leave the original alone.`
      },
      {
        question: `Why does [10, 9, 100].sort() return [10, 100, 9]?`,
        answer: `With no comparator, sort converts each element to a string and compares code units. The string "10" starts with "1" and sorts before "9". Pass (a, b) => a - b to sort numerically.`,
        code: `console.log([10, 9, 100].sort());
console.log([10, 9, 100].sort((a, b) => a - b));
// [ 10, 100, 9 ]
// [ 9, 10, 100 ]`
      },
      {
        question: `What happens when you call reduce on an empty array with no initial value?`,
        answer: `It throws a TypeError with the message "Reduce of empty array with no initial value". With an initial value, reduce returns that value for an empty array.`
      },
      {
        question: `What is the difference between map and flatMap?`,
        answer: `map keeps one output per input. flatMap lets the callback return an array and then flattens the result by one level, so each input can produce zero, one or several outputs.`,
        code: `const lists = [[1, 2], [], [3]];
console.log(lists.map((l) => l.length));
console.log(lists.flatMap((l) => l));
// [ 2, 0, 1 ]
// [ 1, 2, 3 ]`
      },
      {
        question: `Why does ['1', '2', '3'].map(parseInt) return [1, NaN, NaN]?`,
        answer: `map passes the index as the second argument, and parseInt uses its second argument as the radix. So the calls are parseInt('1', 0), parseInt('2', 1) and parseInt('3', 2). Radix 0 means default base 10, radix 1 is invalid and gives NaN, and the digit 3 does not exist in base 2.`
      }
    ],
    faq: [
      {
        question: `How do I sort an array of numbers in JavaScript?`,
        answer: `Pass a comparator: array.sort((a, b) => a - b) for ascending, (a, b) => b - a for descending. Without it, JavaScript sorts numbers as strings. Use toSorted if you want a copy instead of changing the original.`
      },
      {
        question: `What is the difference between slice and splice?`,
        answer: `slice(start, end) returns a copy of a range and does not change the array. splice(start, deleteCount, ...items) removes and inserts items in the original array and returns the removed elements.`
      },
      {
        question: `How do I remove duplicates from an array?`,
        answer: `The shortest way is a Set: [...new Set(list)]. It keeps the first occurrence of each value, using SameValueZero equality, and is much faster than filter with indexOf for big arrays. It does not deduplicate objects by content.`,
        code: `console.log([...new Set([3, 1, 3, 2, 1])]);
// [ 3, 1, 2 ]`
      },
      {
        question: `Should I use reduce or a for loop?`,
        answer: `Use whichever is clearer. reduce suits summing and grouping when the accumulator is simple. A for..of loop is easier to read for multi-step logic, and it allows break, continue and await. Performance differences are rarely the deciding factor.`
      }
    ],
    furtherReading: [
      { label: `MDN: Array instance methods`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array#instance_methods` },
      { label: `MDN: Array.prototype.sort`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/sort` },
      { label: `MDN: Array.prototype.reduce`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/reduce` },
      { label: `ECMAScript specification: Array.prototype`, url: `https://tc39.es/ecma262/#sec-properties-of-the-array-prototype-object` }
    ],
    metaTitle: `JavaScript Array Methods: map, filter, sort | Learnbyte`,
    metaDescription: `JavaScript array methods in depth: splice vs slice, map, filter, reduce, find, flat, flatMap, the default sort trap, toSorted and chaining performance.`,
    keywords: [`javascript array methods`, `map filter reduce`, `splice vs slice`, `array sort`, `flatmap`, `toSorted`, `array chaining`],
    level: 'intermediate',
    readTime: 17,
    related: [
      { label: `Arrays`, path: `/javascript/v1/primitives-data-types/arrays` },
      { label: `Iterables`, path: `/javascript/v1/primitives-data-types/iterables` },
      { label: `Map and Set`, path: `/javascript/v1/primitives-data-types/map-and-set` },
      { label: `Destructuring`, path: `/javascript/v1/primitives-data-types/destructuring` }
    ]
  },
  'iterables': {
    title: `JavaScript Iterables and the Iterator Protocol Explained`,
    subtitle: `How for..of, spread and destructuring actually walk through data, and how to make your own objects work with them.`,
    introduction: [
      `You have probably written for (const item of list) a thousand times without asking how the loop knows what to do. It works on arrays, strings, Sets and Maps, but throws on a plain object with the message "config is not iterable". Something is different about the first group, and that something is the iteration protocol. JavaScript iterables are objects that agree to hand out their values one at a time in a standard way.`,
      `This matters beyond for..of. Spread, destructuring, Array.from, Promise.all, new Map and new Set all consume iterables. Once you know the protocol, you can plug your own data structures into every one of them, and you can build sequences that produce values lazily instead of all at once.`,
      `In this lesson you will step through the protocol by hand, look at the built-in iterables, learn how array-likes differ from iterables, write your own, and finish with early exit, cleanup and one-shot behaviour. All output shown comes from Node 20.`
    ],
    sections: [
      {
        heading: `1. The iteration protocol, step by step`,
        paragraphs: [
          `There are two small contracts. An iterable is an object with a method stored under the key Symbol.iterator. Calling that method returns an iterator. An iterator is an object with a next() method, and each call to next() returns an object shaped like { value, done }. While done is false, value is the next item. When done becomes true, the sequence is over.`,
          `for..of is just a polite wrapper around this. It calls obj[Symbol.iterator]() once, then keeps calling next() until done is true, handing you value each time. Spread and destructuring do the same thing with different consumers of the values.`,
          `The reason for the two layers is state. The iterable is the collection, which can be walked many times. Each walk gets its own iterator that remembers where it is. If the iterable and the iterator were the same object, two loops over the same data would trample each other.`
        ],
        analogy: `A library with a book on a shelf is the iterable. Every reader who wants to go through it gets their own bookmark, that is the iterator. The bookmark moves forward each time the reader asks for the next page, and when it reaches the end the reader is told there is nothing left.`,
        code: `const shelf = ['Dune', 'Emma'];
const it = shelf[Symbol.iterator]();
console.log(it.next());
console.log(it.next());
console.log(it.next());
console.log(typeof it[Symbol.iterator]);`,
        output: `Three result objects print: { value: 'Dune', done: false }, then { value: 'Emma', done: false }, then { value: undefined, done: true }. The last line prints function, because built-in iterators are themselves iterable.`,
        diagram: `iterable  --[Symbol.iterator]()-->  iterator
                                     |
                                  next() -> { value: 'Dune', done: false }
                                  next() -> { value: 'Emma', done: false }
                                  next() -> { value: undefined, done: true }`,
        note: `Once done is true, a well-behaved iterator keeps returning done: true on every later call.`,
        mistakes: [
          `Writing for..of over a plain object and getting TypeError: config is not iterable. Use Object.keys, Object.values or Object.entries.`,
          `Returning a bare value from next() instead of an object with value and done. The loop throws TypeError: Iterator result 5 is not an object.`,
          `Forgetting that done: true ends the loop before value is looked at, so a value returned together with done: true is never seen by for..of.`
        ],
        subsections: [
          {
            heading: `1.1 Driving an iterator by hand`,
            paragraphs: [
              `Sometimes you want control that for..of does not give: stepping a few items, pausing, then resuming from the same position. Because the iterator holds the position, you can call next() whenever you like. Sets, Maps and arrays all give you iterator objects through values(), keys() and entries().`,
              `The classic hand-written loop is a while that tests done. It looks old-fashioned, but it is exactly what the engine runs on your behalf.`
            ],
            analogy: `Using a remote control to advance slides one click at a time instead of letting the presentation autoplay.`,
            code: `const visited = new Set(['home', 'cart', 'pay']);
const step = visited.values();
let result = step.next();
while (!result.done) {
  console.log('page:', result.value);
  result = step.next();
}
console.log(step.next());`,
            output: `It prints page: home, page: cart, page: pay, and then { value: undefined, done: true } for the extra call after the end.`,
            note: `Calling next() after the end is safe. It just keeps reporting done.`
          },
          {
            heading: `1.2 What for..of does underneath`,
            paragraphs: [
              `Writing the desugared version once makes the magic disappear. Get the iterator, call next in a loop, stop when done. The real loop also handles one more thing: if the body exits early through break, return or a throw, it calls the iterator's return method if one exists, so the iterator can clean up.`,
              `When the thing after of is not iterable, the very first step fails because there is no Symbol.iterator method to call. That is the origin of the "is not iterable" message.`
            ],
            analogy: `A cashier who scans each item and says "next". When there is nothing left, they stop. If you walk away midway, they tidy the till before the next customer.`,
            code: `const ticketIds = [101, 102];
const iterator = ticketIds[Symbol.iterator]();
for (let res = iterator.next(); !res.done; res = iterator.next()) {
  console.log('ticket', res.value);
}

const config = { retries: 3 };
try {
  for (const entry of config) console.log(entry);
} catch (err) {
  console.log(err.message);
}`,
            output: `It prints ticket 101, ticket 102, then config is not iterable.`,
            note: `Object.entries(config) returns an array of pairs, and arrays are iterable, so for (const [k, v] of Object.entries(config)) works.`
          }
        ]
      },
      {
        heading: `2. Built-in iterables and who consumes them`,
        paragraphs: [
          `Arrays, strings, Maps, Sets, typed arrays and the arguments object are iterable out of the box. So are the objects returned by array.entries(), map.keys() and similar methods, and the objects that generator functions return. Plain objects and numbers are not.`,
          `Consumers are everywhere. for..of, spread in arrays and calls, array destructuring, Array.from, the Map and Set constructors, Promise.all and its siblings, and Object.fromEntries all accept any iterable. This is why you can write new Set('hello') or Math.max(...new Set([1, 2])) without any conversion step.`,
          `What each iterable yields depends on its type. An array yields its elements, a string yields characters, a Set yields its values, a Map yields [key, value] pairs. Knowing that last one explains why destructuring in for (const [k, v] of map) works.`
        ],
        analogy: `A set of standard plugs and sockets in a house. Anything with the standard plug, a lamp, a kettle or a laptop charger, fits any socket. Consumers are the sockets, iterables are the appliances.`,
        code: `const inputs = [
  ['array', [1, 2]],
  ['string', 'hi'],
  ['set', new Set([5, 6])],
  ['map', new Map([['k', 'v']])],
];
for (const [name, value] of inputs) {
  console.log(name, [...value]);
}`,
        output: `Four lines print: array [ 1, 2 ], string [ 'h', 'i' ], set [ 5, 6 ], map [ [ 'k', 'v' ] ].`,
        note: `The outer loop itself destructures each inner pair. That is the iteration protocol working twice in one line.`,
        mistakes: [
          `Spreading a plain object into an array, [...obj], which throws TypeError: obj is not iterable. Spreading an object into an object literal is different and is allowed.`,
          `Assuming a Map yields values. It yields [key, value] pairs, so the loop variable is an array.`,
          `Using Array.from on a huge or infinite iterable and waiting forever. The consumer pulls until done is true.`
        ],
        subsections: [
          {
            heading: `2.1 Strings iterate by code point`,
            paragraphs: [
              `The string iterator yields whole Unicode code points, while indexing and length work on UTF-16 code units. For characters outside the basic plane, such as rare mathematical letters or most emoji, one visible character takes two code units. That is why length can exceed what you see, and why split('') can tear a character in half.`,
              `If you need to count or reverse user-visible text, iterate with for..of or spread. Even that is not perfect for combined characters like flags or accents built from several code points, but it is far better than indexing.`
            ],
            analogy: `A packing box that fits one regular item per slot, but a big item occupies two slots. Counting slots and counting items give different answers.`,
            code: `const note = 'a𝒳';
console.log(note.length, [...note].length);
for (const ch of note) console.log(ch);
console.log('𝒳'.split(''));`,
            output: `The first line prints 3 2. The loop prints a and then 𝒳. The split prints [ '\\ud835', '\\udcb3' ], two lone surrogate halves.`,
            note: `Intl.Segmenter is the tool for user-perceived characters when even code points are not enough.`
          },
          {
            heading: `2.2 Spread, destructuring and friends`,
            paragraphs: [
              `Destructuring an iterable with square brackets takes only as many items as it needs. With a rest element it drains the rest into an array. Because destructuring uses the protocol, it works on Sets and strings, not only arrays.`,
              `Spread in a function call, such as Math.max(...values), pulls every value out and passes them as arguments. Array.from(iterable, mapFn) does the same into a new array and lets you transform on the way.`
            ],
            analogy: `Dealing cards from a deck: you take the first card into your hand, and the rest of the deck goes into a pile.`,
            code: `const slots = new Set(['A1', 'A2', 'A3']);
const [first, ...rest] = slots;
console.log(first, rest);
console.log(Math.max(...new Set([4, 9, 2])));
console.log(Array.from(new Map([['x', 1]]).keys()));
const [a, b] = 'hi';
console.log(a, b);`,
            output: `It prints A1 [ 'A2', 'A3' ], then 9, then [ 'x' ], then h i.`,
            note: `Sets have no index access, so destructuring or spread is the simplest way to grab the first element.`
          }
        ]
      },
      {
        heading: `3. Array-likes versus iterables`,
        paragraphs: [
          `These two ideas are easy to mix up. An array-like is an object with a numeric length and elements stored under index keys, like { 0: 'a', 1: 'b', length: 2 }. An iterable is an object with a Symbol.iterator method. They are independent properties. Some things are both, like arrays and strings. Some are one only.`,
          `An array-like that is not iterable cannot be spread or used in for..of. The error is the familiar "arrayLike is not iterable". A Set or a generator, on the other hand, is iterable but has no length and no index access.`,
          `Array.from accepts both kinds, and that is its great strength. If the input has Symbol.iterator, it uses it. Otherwise it falls back to reading length and the numeric keys. That makes it the bridge between old-style array-likes, such as the arguments object, and modern array methods.`
        ],
        analogy: `A row of numbered lockers is array-like: you can open locker 3 directly. A conveyor belt is iterable: items arrive one after another, but you cannot ask for the third one without waiting for the first two.`,
        code: `const arrayLike = { 0: 'mon', 1: 'tue', length: 2 };
console.log(Array.from(arrayLike));

try {
  console.log([...arrayLike]);
} catch (err) {
  console.log(err.message);
}

for (let i = 0; i < arrayLike.length; i++) {
  console.log(i, arrayLike[i]);
}`,
        output: `Array.from prints [ 'mon', 'tue' ]. The spread fails with arrayLike is not iterable. The indexed loop prints 0 mon and 1 tue.`,
        note: `Spread and for..of need Symbol.iterator. Array.from and indexed loops need length.`,
        mistakes: [
          `Calling arrayLike.map(...) directly. Array-likes do not inherit array methods, giving TypeError: arrayLike.map is not a function.`,
          `Assuming everything with a length is iterable. Plain objects with a length property are not.`,
          `Using set.length to count a Set. It is undefined, and the property you want is size.`
        ],
        subsections: [
          {
            heading: `3.1 Borrowing array methods and converting array-likes`,
            paragraphs: [
              `There are two ways to use array methods on an array-like. Convert first with Array.from and then use methods normally. Or borrow the method with call: Array.prototype.map.call(obj, fn). Borrowing works because most array methods only read length and indexes, nothing else.`,
              `In old code you will see Array.prototype.slice.call(arguments). Today, rest parameters make the arguments object nearly unnecessary, but you will still meet array-likes from DOM APIs and from other libraries.`
            ],
            analogy: `Borrowing a neighbour's ladder instead of buying your own. The ladder does not care whose wall it leans on.`,
            code: `function sum() {
  return Array.from(arguments).reduce((a, b) => a + b, 0);
}
console.log(sum(1, 2, 3));

const nodes = { length: 3, 0: 'a', 1: 'b', 2: 'c' };
console.log(Array.prototype.map.call(nodes, (x) => x.toUpperCase()));`,
            output: `It prints 6, then [ 'A', 'B', 'C' ].`,
            note: `In new code, write function sum(...numbers) and skip arguments entirely.`
          },
          {
            heading: `3.2 Iterables that are not array-like, and objects that are both`,
            paragraphs: [
              `A Set has size, not length, and no numeric keys, so tags[0] is undefined. It is still perfectly iterable. To get indexed access you convert it to an array first.`,
              `You can turn an array-like into an iterable by giving it a Symbol.iterator method. Borrowing the one from Array.prototype is enough, because the array iterator only reads length and indexes.`
            ],
            analogy: `A raffle drum. You can draw tickets one after another, but you cannot ask for ticket number 3 by position.`,
            code: `const tags = new Set(['x', 'y']);
console.log(tags.length, tags[0]);
console.log(Array.from(tags).length, [...tags][0]);

const both = {
  0: 'a',
  length: 1,
  [Symbol.iterator]: Array.prototype[Symbol.iterator],
};
console.log([...both], Array.from(both));`,
            output: `The first line prints undefined undefined. The second prints 2 x. The last prints [ 'a' ] [ 'a' ].`,
            note: `Converting a Set to an array to read one element is wasteful for big sets. If you only need the first, destructure it.`
          }
        ]
      },
      {
        heading: `4. Writing your own iterables`,
        paragraphs: [
          `To make an object iterable, add a method under Symbol.iterator that returns an iterator. The iterator needs a next method that returns { value, done }. Because the method is called afresh for every loop, state such as the current position should live inside it, not on the iterable itself.`,
          `If you store the position on the object, a second loop starts where the first one ended, or two nested loops fight over it. Creating a new closure per call to Symbol.iterator keeps walks independent.`,
          `Generators, written with function* and yield, are a much shorter way to do the same. A generator function returns an object that is both iterator and iterable, and the engine writes the state machine for you. Most of the time you should write a generator method and be done.`
        ],
        analogy: `A museum that hands each visitor an audio guide player. Every visitor starts at stop one and keeps their own progress, no matter how many visitors are inside.`,
        code: `const seatRange = {
  from: 1,
  to: 4,
  [Symbol.iterator]() {
    let current = this.from;
    const last = this.to;
    return {
      next() {
        return current <= last
          ? { value: current++, done: false }
          : { value: undefined, done: true };
      },
    };
  },
};
console.log([...seatRange]);
for (const seat of seatRange) {
  if (seat === 3) console.log('found seat', seat);
}`,
        output: `The first line prints [ 1, 2, 3, 4 ]. The second prints found seat 3.`,
        note: `Using this.from inside the iterator's next would break, because this there is the iterator, not the range. Copy values you need into local variables.`,
        mistakes: [
          `Keeping the position on the iterable object so the second loop starts at the end and yields nothing.`,
          `Returning the iterable's own next from Symbol.iterator without resetting state.`,
          `Forgetting the done: true branch, which makes the loop run forever.`
        ],
        subsections: [
          {
            heading: `4.1 A reusable class with an iterator per walk`,
            paragraphs: [
              `Real collections hide their storage behind private fields and expose iteration through Symbol.iterator. The method creates a local index and returns an object with next, so each loop gets fresh state.`,
              `The proof of reusability is spreading the same object twice and getting the same result both times.`
            ],
            analogy: `A jukebox that can play its song list from the top for each new customer, regardless of what the previous customer heard.`,
            code: `class Playlist {
  #songs;
  constructor(...songs) {
    this.#songs = songs;
  }
  [Symbol.iterator]() {
    let i = 0;
    const songs = this.#songs;
    return {
      next: () =>
        i < songs.length
          ? { value: songs[i++], done: false }
          : { value: undefined, done: true },
    };
  }
}

const pl = new Playlist('Rain', 'Echo');
console.log([...pl], [...pl]);
const [firstSong] = pl;
console.log(firstSong);`,
            output: `The first line prints [ 'Rain', 'Echo' ] [ 'Rain', 'Echo' ]. The second prints Rain.`,
            note: `Because the playlist is iterable, it works with Array.from, Set and Promise.all with no extra code.`
          },
          {
            heading: `4.2 The generator shortcut`,
            paragraphs: [
              `A method written as *[Symbol.iterator]() is a generator. Each yield produces one value and pauses until the consumer asks for the next. The engine keeps the local variables and the position for you, so there is no next, no done flag and no manual state.`,
              `yield* delegates to another iterable, which is a convenient way to forward iteration to an inner array or Set.`
            ],
            analogy: `A chef who prepares one dish at a time on request, instead of cooking the whole menu in advance.`,
            code: `class Recipe {
  constructor(steps) {
    this.steps = steps;
  }
  *[Symbol.iterator]() {
    for (const [i, step] of this.steps.entries()) {
      yield (i + 1) + '. ' + step;
    }
  }
}
const pancakes = new Recipe(['mix', 'pour', 'flip']);
console.log([...pancakes]);
console.log(Array.from(pancakes, (line) => line.toUpperCase()));`,
            output: `It prints [ '1. mix', '2. pour', '3. flip' ] and then [ '1. MIX', '2. POUR', '3. FLIP' ].`,
            note: `Generators get their own full lesson, but this pattern, a generator as Symbol.iterator, covers most real needs.`
          }
        ]
      },
      {
        heading: `5. Early exit, one-shot iterators and lazy sequences`,
        paragraphs: [
          `Built-in iterators are one-shot. Once exhausted they stay exhausted, so spreading the same iterator twice gives the full list the first time and an empty one the second. An iterable, by contrast, can be walked again because each call to Symbol.iterator produces a new iterator. When a function takes an iterable, you can iterate it more than once only if you got a real collection and not just an iterator.`,
          `The optional return method of an iterator is the cleanup hook. When a for..of loop ends early, via break, return or an exception, or when destructuring takes fewer items than exist, the engine calls return so the iterator can release resources such as file handles or database cursors. Generators implement it for you and run any finally blocks.`,
          `Iteration is pull-based, which makes lazy sequences possible. An iterator can be infinite, as long as the consumer stops. The danger is the consumer that does not: spreading an infinite iterator never returns and eventually runs out of memory.`
        ],
        analogy: `A water tap versus a water tank. The tap can run forever, and you take what you need. The tank holds a fixed amount, and once it is empty it stays empty until someone refills it.`,
        code: `const readings = [10, 20, 30].values();
console.log([...readings]);
console.log([...readings]);
console.log(readings[Symbol.iterator]() === readings);`,
        output: `It prints [ 10, 20, 30 ], then [] because the iterator is spent, then true because an array iterator returns itself from Symbol.iterator.`,
        note: `Calling values() again on the array gives you a fresh iterator.`,
        mistakes: [
          `Spreading or Array.from on an infinite iterator, which never finishes.`,
          `Passing an iterator where a function walks it twice. The second walk sees nothing.`,
          `Writing an iterator that holds a resource but has no return method, so an early break leaks it.`
        ],
        subsections: [
          {
            heading: `5.1 Cleanup with return()`,
            paragraphs: [
              `Add a return method that releases whatever the iterator holds. The loop calls it after a break, and so does array destructuring that stops before the end. It is not called when the iterator finishes normally, since done: true already told it the walk is over.`,
              `The method should return an object, conventionally { done: true }. Returning a non-object makes the engine throw a TypeError.`
            ],
            analogy: `A library reading room that closes the lamp and puts the book back when you stand up and leave, whether you finished the chapter or not.`,
            code: `function openLog() {
  let n = 0;
  return {
    [Symbol.iterator]() { return this; },
    next() {
      n++;
      return { value: 'line' + n, done: n > 5 };
    },
    return() {
      console.log('file closed');
      return { done: true };
    },
  };
}

for (const line of openLog()) {
  console.log(line);
  if (line === 'line2') break;
}
const [only] = openLog();
console.log(only);`,
            output: `The loop prints line1, line2, and then file closed when it breaks. The destructuring prints file closed first, then line1.`,
            note: `A generator with a try/finally gets this behaviour for free: the finally block runs on early exit.`
          },
          {
            heading: `5.2 Infinite sequences consumed lazily`,
            paragraphs: [
              `An infinite generator is safe as long as the consumer pulls a bounded number of values. A small take helper, itself a generator, stops after a given count. Because both are lazy, only the values actually requested are ever computed.`,
              `Newer runtimes ship iterator helper methods like take and map on iterators, but Node 20 does not have them, so writing the helper yourself is the portable choice.`
            ],
            analogy: `A ticket machine that can print numbered tokens forever, and a clerk who takes only the first three for the customers waiting.`,
            code: `function* ids(prefix) {
  let n = 1;
  while (true) yield prefix + '-' + n++;
}

function* take(source, count) {
  if (count <= 0) return;
  let taken = 0;
  for (const value of source) {
    yield value;
    if (++taken >= count) return;
  }
}

console.log([...take(ids('ORD'), 3)]);
// Wrong way: [...ids('ORD')] never finishes`,
            output: `It prints [ 'ORD-1', 'ORD-2', 'ORD-3' ].`,
            note: `When take returns, the for..of inside it calls return on the infinite generator, so the source is closed properly.`
          }
        ]
      }
    ],
    challenge: `Write a generator function zip(a, b) that takes two iterables and yields [x, y] pairs, stopping when the shorter one runs out. It must work with different iterable types, such as an array and a Set, without converting them to arrays first.`,
    solution: `function* zip(a, b) {
  const ia = a[Symbol.iterator]();
  const ib = b[Symbol.iterator]();
  while (true) {
    const x = ia.next();
    const y = ib.next();
    if (x.done || y.done) return;
    yield [x.value, y.value];
  }
}

console.log([...zip(['a', 'b', 'c'], new Set([1, 2]))]);
console.log([...zip('xy', [true, false, true])]);
// [ [ 'a', 1 ], [ 'b', 2 ] ]
// [ [ 'x', true ], [ 'y', false ] ]`,
    miniProject: {
      title: `Library catalogue with pages`,
      description: [
        `Build a BookCatalog class that is iterable and can also hand out titles in pages. Feed it from an array-like, consume it with spread and destructuring, and print each page of two titles.`,
        `The project uses a custom iterable, a generator, yield*, Array.from on an array-like and destructuring from this lesson.`
      ],
      code: `class BookCatalog {
  #titles;
  constructor(titles) {
    this.#titles = titles;
  }
  *pages(size) {
    for (let i = 0; i < this.#titles.length; i += size) {
      yield this.#titles.slice(i, i + size);
    }
  }
  *[Symbol.iterator]() {
    yield* this.#titles;
  }
}

const catalog = new BookCatalog(['Dune', 'Emma', 'Ulysses', 'Persuasion', 'Kim']);
console.log([...catalog].length);
for (const [n, page] of [...catalog.pages(2)].entries()) {
  console.log('page', n + 1, page);
}
const [firstTitle, ...others] = catalog;
console.log(firstTitle, others.length);

const raw = { 0: 'Hamlet', 1: 'Macbeth', length: 2 };
const extra = new BookCatalog(Array.from(raw));
console.log(Array.from(extra, (t) => t.length));`,
      output: `Five lines or more print. First 5. Then page 1 [ 'Dune', 'Emma' ], page 2 [ 'Ulysses', 'Persuasion' ], page 3 [ 'Kim' ]. Then Dune 4. The last line prints [ 6, 7 ], the lengths of Hamlet and Macbeth.`
    },
    commonMistakes: [
      `Iterating a plain object with for..of and getting "is not iterable".`,
      `Confusing array-like with iterable, then spreading an object that only has a length.`,
      `Storing the iteration position on the iterable instead of creating state per call.`,
      `Walking an iterator twice and getting nothing the second time.`,
      `Spreading or collecting an infinite iterator.`,
      `Returning a primitive from next() instead of an object with value and done.`,
      `Counting characters with string length or split('') for text that has characters outside the basic plane.`
    ],
    bestPractices: [
      `Make collections iterable through a generator method *[Symbol.iterator]() unless you need something special.`,
      `Return a fresh iterator from every call to Symbol.iterator.`,
      `Accept iterables, not arrays, in utility functions, so callers can pass Sets, Maps and generators.`,
      `Use Array.from for array-likes and when you need a real array from any iterable.`,
      `Add a return method, or use try/finally in a generator, when iteration holds a resource.`,
      `Keep infinite sequences lazy and bound them with a take helper.`,
      `Use Object.entries, Object.keys or Object.values to iterate plain objects.`
    ],
    prerequisites: [
      `You should be comfortable with arrays, for loops and the for..of loop at a basic level.`,
      `You should know how objects and methods work, including computed property names written in square brackets.`,
      `A passing familiarity with closures helps, since iterators keep their state in captured variables.`
    ],
    summary: [
      `An iterable has a Symbol.iterator method that returns an iterator. An iterator has next() returning { value, done }.`,
      `for..of, spread, destructuring, Array.from, Set, Map and Promise.all all consume iterables through the same protocol.`,
      `Strings iterate by code point, Maps yield [key, value] pairs, and plain objects are not iterable.`,
      `Array-likes have length and indexes. Iterables have Symbol.iterator. Array.from handles both.`,
      `Keep state inside the iterator so each walk starts fresh.`,
      `Generators are the shortest way to write an iterator.`,
      `Built-in iterators are one-shot, and return() is the cleanup hook on early exit.`,
      `Iteration is lazy, so infinite sequences work as long as you stop consuming.`
    ],
    reviewQuestions: [
      {
        question: `What is the difference between an iterable and an iterator?`,
        answer: `An iterable is an object with a Symbol.iterator method that returns an iterator. An iterator is the object with a next() method that returns { value, done } and remembers the current position. Arrays are iterables, and array.values() returns an iterator.`
      },
      {
        question: `Why does for (const x of { a: 1 }) throw?`,
        answer: `A plain object has no Symbol.iterator method, so for..of has nothing to call. It throws TypeError with a message ending in "is not iterable". Iterate Object.entries(obj) instead.`,
        code: `const stock = { pens: 4, ink: 2 };
for (const [name, qty] of Object.entries(stock)) {
  console.log(name, qty);
}
// pens 4
// ink 2`
      },
      {
        question: `What is an array-like, and how do you convert one to an array?`,
        answer: `An array-like has a numeric length and index keys but is not necessarily iterable and lacks array methods. Convert it with Array.from(obj) or Array.prototype.slice.call(obj).`
      },
      {
        question: `Why does spreading the same iterator twice give an empty array the second time?`,
        answer: `An iterator holds its position and does not rewind. After the first spread it is exhausted and keeps returning done: true. Call the iterable's Symbol.iterator again, or values() on the array, to get a new one.`,
        code: `const it = [1, 2].values();
console.log([...it], [...it]);
// [ 1, 2 ] []`
      },
      {
        question: `When is an iterator's return method called?`,
        answer: `When the consumer stops early: break or return inside for..of, a thrown error in the loop body, or destructuring that takes fewer items than the sequence has. It is not called when the iterator finishes by itself.`
      }
    ],
    faq: [
      {
        question: `How do I make a JavaScript object iterable?`,
        answer: `Add a Symbol.iterator method that returns an object with next(), or write it as a generator: *[Symbol.iterator]() { yield ... }. After that, for..of, spread and destructuring all work on your object.`
      },
      {
        question: `What is the difference between for..of and for..in?`,
        answer: `for..of walks the values produced by an iterable. for..in walks the enumerable string keys of an object, including inherited ones. Use for..of for arrays, strings, Sets and Maps.`
      },
      {
        question: `Why is my object "not iterable" when I use the spread operator?`,
        answer: `Spreading into an array or function call needs Symbol.iterator, which plain objects lack. Spreading into an object literal, { ...obj }, uses a different mechanism and works. If you meant to get the values, use Object.values(obj).`,
        code: `const prices = { tea: 3, cake: 5 };
console.log([...Object.values(prices)]);
// [ 3, 5 ]`
      },
      {
        question: `Does for..of work on the arguments object or a NodeList?`,
        answer: `arguments is iterable in modern engines, and so are NodeList and HTMLCollection in browsers. Older code may still contain array-likes that are not iterable, and Array.from handles those.`
      }
    ],
    furtherReading: [
      { label: `MDN: Iteration protocols`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Iteration_protocols` },
      { label: `MDN: for...of`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/for...of` },
      { label: `MDN: Array.from`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/from` },
      { label: `ECMAScript specification: Iteration`, url: `https://tc39.es/ecma262/#sec-iteration` }
    ],
    metaTitle: `JavaScript Iterables and Iterators Explained | Learnbyte`,
    metaDescription: `Understand JavaScript iterables: the Symbol.iterator protocol, how for..of works, array-likes versus iterables, Array.from and building your own iterable.`,
    keywords: [`javascript iterables`, `symbol.iterator`, `iterator protocol`, `for of loop`, `array-like objects`, `custom iterable`, `array.from`],
    level: 'intermediate',
    readTime: 17,
    related: [
      { label: `Arrays`, path: `/javascript/v1/primitives-data-types/arrays` },
      { label: `Map and Set`, path: `/javascript/v1/primitives-data-types/map-and-set` },
      { label: `Generators`, path: `/javascript/v1/advanced-iteration/generators` },
      { label: `Destructuring`, path: `/javascript/v1/primitives-data-types/destructuring` }
    ]
  },
  'map-and-set': {
    title: `JavaScript Map and Set: When to Use Them Over Objects and Arrays`,
    subtitle: `Two built-in collections that fix the awkward parts of using objects as dictionaries and arrays as bags of unique values.`,
    introduction: [
      `For years, JavaScript developers used plain objects as dictionaries and arrays as sets, and worked around the rough edges by hand. Object keys are always strings or symbols. A key like "constructor" collides with inherited properties. Checking whether an array already contains a value means scanning the whole thing. JavaScript Map and Set were added to remove those workarounds.`,
      `A Map stores key-value pairs where the key can be anything, remembers insertion order and knows its own size. A Set stores unique values with fast membership checks. Both are iterable, so they plug into for..of, spread and destructuring.`,
      `This lesson covers when to pick a Map over an object, how iteration order works, what makes a Set unique, how to do set arithmetic like union and intersection, and a few patterns such as caches that depend on the ordering guarantees. All snippets ran on Node 20.`
    ],
    sections: [
      {
        heading: `1. Map basics and how it differs from an object`,
        paragraphs: [
          `A Map is created with new Map(), optionally from an iterable of [key, value] pairs. You use set(key, value) to store, get(key) to read, has(key) to check, delete(key) to remove, and the size property to count. set returns the map itself, so calls chain. get returns undefined for a missing key, which means you cannot tell a missing key from a stored undefined without has.`,
          `The big differences from an object are these. Map keys can be any value: objects, functions, numbers, NaN. The map does not inherit anything that could collide with your data. size is a property, not something you compute by counting keys. And iteration follows insertion order for every key type.`,
          `Internally engines implement Map and Set as hash tables that also remember insertion order. Lookup, insert and delete are on average constant time, and they are tuned for frequent additions and removals, which plain objects are not. Objects, in turn, are optimised for a fixed shape with known property names.`
        ],
        analogy: `A coat check desk. You hand over a coat and get a numbered tag, and the tag can be anything unique. A plain object is like a desk that only accepts name labels written on paper, so two different people called Sam get the same slot.`,
        code: `const stock = new Map();
stock.set('apples', 12).set('pears', 5);
stock.set('apples', 9);
console.log(stock.get('apples'), stock.get('kiwi'), stock.has('pears'), stock.size);
console.log(stock.delete('pears'), stock.delete('pears'), stock);`,
        output: `The first line prints 9 undefined true 2. The second prints true false Map(1) { 'apples' => 9 }, where the first delete found the key and the second found nothing.`,
        note: `Do not write map['apples'] = 9. That sets an ordinary property on the Map object and bypasses the storage entirely.`,
        mistakes: [
          `Using bracket assignment on a Map. It runs without error but the data is not in the map, so size stays 0.`,
          `Testing for presence with if (map.get(key)), which fails when the stored value is 0, an empty string or false. Use has.`,
          `Expecting JSON.stringify(map) to produce the entries. It returns {}.`
        ],
        subsections: [
          {
            heading: `1.1 Keys of any type`,
            paragraphs: [
              `A Map compares keys by identity for objects and by value for primitives, using the SameValueZero rule. That means you can attach information to an object without touching the object, for example a last-visit time for a user record that you do not own.`,
              `An object used as a key must be the exact same reference when you look it up. A new object with equal-looking contents is a different key.`
            ],
            analogy: `A hotel key card system that records which guest holds which room. The guest is the key, and it is the actual person, not someone who shares their name.`,
            code: `const lastVisit = new Map();
const alice = { name: 'Alice' };
const bob = { name: 'Bob' };
lastVisit.set(alice, 'Mon').set(bob, 'Tue');
console.log(lastVisit.get(alice), lastVisit.get({ name: 'Alice' }));

// Wrong way: object keys are converted to strings
const asObject = {};
asObject[alice] = 'Mon';
asObject[bob] = 'Tue';
console.log(Object.keys(asObject), asObject[alice]);`,
            output: `The first line prints Mon undefined. The object version prints [ '[object Object]' ] Tue, because both keys became the same string and the second write replaced the first.`,
            note: `If you need to attach data to objects without preventing garbage collection, a WeakMap is the right tool. It has its own lesson.`
          },
          {
            heading: `1.2 Why a Map beats an object as a dictionary`,
            paragraphs: [
              `A plain object inherits properties from Object.prototype. If user input becomes a key, a word like constructor or toString already exists, and your counting code reads the inherited function instead of an empty slot. This is a famous source of bugs and even security problems in code that builds objects from untrusted keys.`,
              `A Map has no such inherited keys. It also keeps size cheap and lets you add and remove frequently without the performance cliffs that objects can hit when used as hash tables.`
            ],
            analogy: `A notebook where you tally words. With the object approach, the notebook already comes with a few pre-printed entries you did not write, and one of them clashes with a word you are counting.`,
            code: `const words = ['constructor', 'tea'];

// Wrong way: inherited property sneaks in
const wordCount = {};
for (const w of words) wordCount[w] = (wordCount[w] ?? 0) + 1;
console.log(wordCount);

// Right way
const counts = new Map();
for (const w of words) counts.set(w, (counts.get(w) ?? 0) + 1);
console.log(counts, counts.size);`,
            output: `The object version prints { constructor: 'function Object() { [native code] }1', tea: 1 }, which is garbage. The Map prints Map(2) { 'constructor' => 1, 'tea' => 1 } 2.`,
            note: `Object.create(null) also avoids inherited keys, but it still limits you to string and symbol keys and has no size.`
          }
        ]
      },
      {
        heading: `2. Iteration order and converting between shapes`,
        paragraphs: [
          `Maps iterate in insertion order, and the order is part of the specification. for..of over a map gives [key, value] pairs. keys(), values() and entries() give iterators over each. forEach also exists and calls your function with (value, key), which is the opposite order from the pairs.`,
          `Updating the value of an existing key does not move it. Deleting a key and adding it again moves it to the end. That second rule is what makes a Map suitable for cache eviction policies, as the last topic shows.`,
          `Converting between maps, objects and arrays is a regular chore. new Map(Object.entries(obj)) turns an object into a map. Object.fromEntries(map) turns a map back into an object, with keys converted to strings. Spreading a map gives an array of pairs. And JSON cannot represent a Map directly, so you serialise the array of pairs.`
        ],
        analogy: `A waiting room with a sign-in sheet. People are called in the order they signed in. If someone updates the phone number on their line, they keep their place. If they cross their name out and sign again, they join the back of the queue.`,
        code: `const queue = new Map([['t1', 'Asha'], ['t2', 'Ben'], ['t3', 'Chen']]);
queue.set('t1', 'Asha K.');
queue.delete('t2');
queue.set('t2', 'Ben');
console.log([...queue.keys()]);
for (const [id, name] of queue) console.log(id, name);`,
        output: `The keys print [ 't1', 't3', 't2' ]. The loop prints t1 Asha K., t3 Chen, t2 Ben.`,
        note: `forEach on a Map passes (value, key, map). It is easy to swap those by accident when you are used to destructured pairs.`,
        mistakes: [
          `Assuming that re-setting an existing key moves it to the end. It stays where it was.`,
          `Using map.forEach((key, value) => ...) with the arguments reversed.`,
          `Forgetting that Object.fromEntries turns every key into a string, so numeric and object keys are lost.`
        ],
        subsections: [
          {
            heading: `2.1 Order in objects versus Maps`,
            paragraphs: [
              `Objects also have an order, but it is not what most people expect. Keys that look like array indexes, non-negative integers, come first in ascending numeric order. All other string keys follow in insertion order. Symbols come last.`,
              `A Map has no such special case. A number key and a string key sit wherever they were inserted. If your data uses numeric IDs and you want to preserve arrival order, a Map is the safe choice.`
            ],
            analogy: `A shelf where the librarian always puts numbered volumes first in order, and only afterwards places the lettered ones. A Map shelf simply keeps books in the order they arrived.`,
            code: `const obj = { b: 1, 2: 'x', a: 2, 1: 'y' };
console.log(Object.keys(obj));

const m = new Map([['b', 1], [2, 'x'], ['a', 2], [1, 'y']]);
console.log([...m.keys()]);`,
            output: `The object prints [ '1', '2', 'b', 'a' ], and note they are all strings. The Map prints [ 'b', 2, 'a', 1 ] with the original types and order.`,
            note: `Order guarantees for objects have been in the spec since ES2020 for for..in and Object.keys. Older code should not rely on them.`
          },
          {
            heading: `2.2 Converting between Map, object and array`,
            paragraphs: [
              `Object.entries gives an array of pairs, and the Map constructor accepts exactly that shape. Going the other way, Object.fromEntries accepts any iterable of pairs, which includes a Map directly. You do not need to spread first.`,
              `For JSON, a Map becomes {} because it has no enumerable own properties. Convert to an array of pairs, or to an object if the keys are strings, before stringifying, and rebuild with new Map when parsing.`
            ],
            analogy: `Moving the contents of a filing cabinet into a different brand of cabinet: the folders are the same, only the housing changes.`,
            code: `const prices = { tea: 3, cake: 5 };
const priceMap = new Map(Object.entries(prices));
priceMap.set('milk', 2);
console.log(Object.fromEntries(priceMap));
console.log([...priceMap]);
console.log(JSON.stringify(priceMap), JSON.stringify([...priceMap]));

const restored = new Map(JSON.parse('[["tea",3],["cake",5]]'));
console.log(restored.get('cake'));`,
            output: `The lines print { tea: 3, cake: 5, milk: 2 }, then [ [ 'tea', 3 ], [ 'cake', 5 ], [ 'milk', 2 ] ], then {} [["tea",3],["cake",5],["milk",2]], and finally 5.`,
            note: `A Map with non-string keys cannot round-trip through a plain object. Use the pair-array form.`
          }
        ]
      },
      {
        heading: `3. Set: a collection of unique values`,
        paragraphs: [
          `A Set holds values with no duplicates. add puts a value in, has checks membership, delete removes, and size reports how many there are. add returns the set, so it chains. Adding a value that is already present does nothing. Sets iterate in insertion order, and values(), keys() and entries() all exist for symmetry with Map, with keys being an alias of values.`,
          `The main reason to reach for a Set is has. Checking whether an array includes a value scans the array, so cost grows with its size. A Set check is a hash lookup, effectively constant on average. If you test membership many times, build the Set once.`,
          `Sets have no index access. You cannot write set[0], and there is no sort or map method on them. Convert to an array when you need those, then convert back if necessary.`
        ],
        analogy: `A guest list at the door. The bouncer does not care how many times a name was written down, only whether it is on the list, and the check takes the same effort whether the list has ten names or ten thousand.`,
        code: `const guests = new Set();
guests.add('Ira').add('Omar').add('Ira');
console.log(guests.size, guests.has('Omar'), guests);
guests.delete('Ira');
console.log([...guests]);`,
        output: `The first line prints 2 true Set(2) { 'Ira', 'Omar' }. The second prints [ 'Omar' ].`,
        note: `Set has no length property. Writing guests.length gives undefined, and a loop that depends on it never runs.`,
        mistakes: [
          `Using set.length instead of set.size.`,
          `Calling set.map or set.filter. Sets have neither, so spread into an array first.`,
          `Rebuilding a Set inside a loop and so losing the performance advantage.`
        ],
        subsections: [
          {
            heading: `3.1 Removing duplicates from a list`,
            paragraphs: [
              `Passing an array to new Set and spreading the result back is the shortest way to deduplicate. The first occurrence of every value is kept and the original order is preserved. Strings are iterable too, so new Set(text) counts distinct characters.`,
              `Remember that equality is decided by the Set, not by you. If emails differ only in case, normalise before adding, for instance by mapping to lowercase first.`
            ],
            analogy: `Collecting names for a raffle where each person may only enter once, even if they dropped several tickets into the box.`,
            code: `const rolls = [3, 1, 3, 2, 1];
console.log([...new Set(rolls)]);

const emails = ['A@x.com', 'a@x.com', 'b@x.com'];
console.log([...new Set(emails.map((e) => e.toLowerCase()))]);
console.log(new Set('mississippi').size);`,
            output: `The prints are [ 3, 1, 2 ], then [ 'a@x.com', 'b@x.com' ], then 4, for the letters m, i, s and p.`,
            note: `Deduplicating objects by a field, like an id, needs a Map keyed by that field instead.`
          },
          {
            heading: `3.2 What counts as the same value: SameValueZero`,
            paragraphs: [
              `Sets and Maps use an equality rule called SameValueZero. It is like === with one change: NaN equals NaN. It also treats +0 and -0 as the same, and a -0 added to a Set is stored as +0. Objects are compared by reference, so two empty object literals are different values.`,
              `This is the same rule that Array.prototype.includes uses, which is why includes can find NaN while indexOf cannot.`
            ],
            analogy: `Treating two blank forms as the same form no matter how they were produced, but treating two filled-in forms with identical answers as separate sheets of paper.`,
            code: `const s = new Set([NaN, NaN, 0, -0, {}, {}]);
console.log(s.size);
console.log(s.has(NaN), s.has(-0), Object.is([...s][1], 0));`,
            output: `The first line prints 4: one NaN, one zero, and two distinct objects. The second prints true true true.`,
            note: `If you need case-insensitive or content-based uniqueness, build a key string and store it in the Set.`
          }
        ]
      },
      {
        heading: `4. Set operations: union, intersection, difference`,
        paragraphs: [
          `Mathematical set operations are common in real code: which tags do two posts share, which users are in group A but not group B. For a long time you had to write them yourself, and in Node 20 you still do. The pattern is the same each time: spread one or both sets into arrays, filter using has on the other set, and wrap the result in a new Set.`,
          `The cost is roughly linear in the size of the sets, since each element is checked against a hash lookup. That is a real improvement over writing the same logic with arrays and includes, which would be quadratic.`,
          `Newer runtimes added built-in methods: union, intersection, difference, symmetricDifference, isSubsetOf, isSupersetOf and isDisjointFrom. They are not in Node 20, so check for them before using them, or keep your own helpers for portability.`
        ],
        analogy: `Two clubs with membership lists. The union is everyone who belongs to at least one club, the intersection is the people who belong to both, and the difference is the people in the first club who are not in the second.`,
        code: `const frontend = new Set(['html', 'css', 'js']);
const backend = new Set(['js', 'sql', 'node']);

const union = new Set([...frontend, ...backend]);
const both = new Set([...frontend].filter((s) => backend.has(s)));
const onlyFront = new Set([...frontend].filter((s) => !backend.has(s)));
console.log(union);
console.log(both);
console.log(onlyFront);`,
        output: `Three lines print: Set(5) { 'html', 'css', 'js', 'sql', 'node' }, then Set(1) { 'js' }, then Set(2) { 'html', 'css' }.`,
        note: `Filter the smaller set against the larger one when you can. The cost follows the set you iterate.`,
        mistakes: [
          `Using array includes inside a filter to compute intersections, which makes the work quadratic.`,
          `Modifying a set while building the result from it, instead of creating a new Set.`,
          `Calling set.union on Node 20 and getting TypeError: frontend.union is not a function.`
        ],
        subsections: [
          {
            heading: `4.1 Subset checks and symmetric difference`,
            paragraphs: [
              `A subset check is every element of A having a match in B. Symmetric difference is everything that is in exactly one of the sets, which you get by combining the two one-sided differences.`,
              `Permissions are a natural fit: a role is allowed to act on something if the required permissions form a subset of the role's permissions.`
            ],
            analogy: `Checking whether a recipe can be cooked from the pantry: every ingredient on the recipe must be in the pantry.`,
            code: `const editor = new Set(['read', 'write']);
const admin = new Set(['read', 'write', 'delete']);

const isSubset = (a, b) => [...a].every((x) => b.has(x));
const symmetric = (a, b) =>
  new Set([...[...a].filter((x) => !b.has(x)), ...[...b].filter((x) => !a.has(x))]);

console.log(isSubset(editor, admin), isSubset(admin, editor));
console.log(symmetric(editor, new Set(['write', 'audit'])));`,
            output: `The first line prints true false. The second prints Set(2) { 'read', 'audit' }.`,
            note: `An empty set is a subset of every set, for the same vacuous-truth reason as every on an empty array.`
          },
          {
            heading: `4.2 Fast lookups and the built-in methods`,
            paragraphs: [
              `Often you need just a membership test against a fixed collection, such as a blocklist. Build the Set once outside the loop and call has inside. That keeps each check cheap no matter how big the list grows.`,
              `If you want to use the newer built-in methods while still running on older engines, feature-detect them and fall back to a helper. The result is the same either way.`
            ],
            analogy: `A bouncer with a printed blocklist at the door who looks up names instead of re-reading the whole list from the top for each visitor.`,
            code: `const a = new Set([1, 2, 3]);
const b = new Set([2, 3, 4]);
const common =
  typeof a.intersection === 'function'
    ? a.intersection(b)
    : new Set([...a].filter((x) => b.has(x)));
console.log(common);

const blocked = new Set(['spam@x.com', 'bot@x.com']);
const inbox = ['hi@x.com', 'spam@x.com', 'pal@x.com'];
console.log(inbox.filter((email) => !blocked.has(email)));`,
            output: `The first line prints Set(2) { 2, 3 } whichever branch ran. The second prints [ 'hi@x.com', 'pal@x.com' ].`,
            note: `Feature detection like this avoids hard failures on older runtimes.`
          }
        ]
      },
      {
        heading: `5. Patterns that rely on Map and Set behaviour`,
        paragraphs: [
          `The ordering and hashing guarantees let you build small but useful structures. A Map keyed by function arguments is a memoisation cache. A Map where you delete and re-insert on every read is a least-recently-used cache, because the first key in iteration order is always the oldest. A Set of pending jobs avoids scheduling the same job twice.`,
          `You also need to know how Maps and Sets behave while you iterate them. Deleting an entry during iteration is safe: the deleted item is simply not visited if you had not reached it. Adding an entry during iteration is also allowed, and the new entry will be visited later in the same loop. That second rule can produce infinite loops if each visit adds another entry.`,
          `On memory: a Map holds strong references to its keys and values, so entries keep objects alive until you delete them. For caches keyed by objects you do not control, a WeakMap or an explicit size limit prevents leaks.`
        ],
        analogy: `A desk with a fixed number of spots for recently used folders. Each time you use a folder you put it on top. When the desk is full, the folder at the very bottom goes back to the archive.`,
        code: `const cache = new Map();
function slowSquare(n) {
  if (cache.has(n)) return cache.get(n) + ' (cached)';
  const value = n * n;
  cache.set(n, value);
  return String(value);
}
console.log(slowSquare(4), slowSquare(4), cache.size);`,
        output: `It prints 16 16 (cached) 1.`,
        note: `Use has before get when a cached value can legitimately be undefined or falsy.`,
        mistakes: [
          `Letting a memoisation Map grow forever in a long-running server. Add a size limit or expiry.`,
          `Adding items to a Set inside a loop over that same Set without an end condition, which never terminates.`,
          `Using objects as keys in a long-lived Map and then expecting them to be garbage collected.`
        ],
        subsections: [
          {
            heading: `5.1 A least-recently-used cache`,
            paragraphs: [
              `The trick is that a Map iterates oldest first. On every read, delete the key and set it again so it moves to the end, and on every write do the same. When the size passes the limit, the first key from keys().next() is the one nobody has touched for the longest time. Remove it.`,
              `This is about fifteen lines and gives constant-time reads, writes and eviction on average.`
            ],
            analogy: `A browser's tab strip when memory is low: the tab you have not looked at for longest gets unloaded first.`,
            code: `class LruCache {
  #max;
  #map = new Map();
  constructor(max) {
    this.#max = max;
  }
  get(key) {
    if (!this.#map.has(key)) return undefined;
    const value = this.#map.get(key);
    this.#map.delete(key);
    this.#map.set(key, value);
    return value;
  }
  set(key, value) {
    this.#map.delete(key);
    this.#map.set(key, value);
    if (this.#map.size > this.#max) {
      this.#map.delete(this.#map.keys().next().value);
    }
  }
  get keys() {
    return [...this.#map.keys()];
  }
}

const c = new LruCache(2);
c.set('a', 1);
c.set('b', 2);
c.get('a');
c.set('c', 3);
console.log(c.keys, c.get('b'));`,
            output: `It prints [ 'a', 'c' ] undefined. Reading a moved it behind b, so b was the one evicted when c arrived.`,
            note: `Production caches also need expiry times. This version only limits the size.`
          },
          {
            heading: `5.2 Changing a Set while looping over it`,
            paragraphs: [
              `The iteration is live. If you delete an element you have not reached yet, it will not be visited. If you add one, it will be visited after the current end. Deleting the element you are on is always safe.`,
              `This makes work-queue patterns easy, such as crawling pages where each page can add new pages to the same Set, but you must make sure the work eventually stops, usually by checking has before adding.`
            ],
            analogy: `A to-do list you are working through while colleagues keep crossing items off and adding new ones at the bottom. You will still see anything that is added before you reach the end.`,
            code: `const pending = new Set(['a', 'b', 'c']);
for (const job of pending) {
  if (job === 'a') pending.add('d');
  if (job === 'b') pending.delete('c');
  console.log('run', job);
}
console.log([...pending]);`,
            output: `It prints run a, run b, run d, and then [ 'a', 'b', 'd' ]. Job c was deleted before it was reached and d was added during the loop.`,
            note: `If you want a stable pass, iterate over a copy: for (const job of [...pending]).`
          }
        ]
      }
    ],
    challenge: `Write firstDuplicate(items) that returns the first value in the array that has already appeared earlier, or undefined if every value is unique. It should run in one pass using a Set, and it should treat NaN values as equal.`,
    solution: `function firstDuplicate(items) {
  const seen = new Set();
  for (const item of items) {
    if (seen.has(item)) return item;
    seen.add(item);
  }
  return undefined;
}

console.log(firstDuplicate([4, 2, 7, 2, 4]));
console.log(firstDuplicate([1, 2, 3]));
console.log(firstDuplicate([NaN, 1, NaN]));
// 2
// undefined
// NaN`,
    miniProject: {
      title: `Event seat booking with a waitlist`,
      description: [
        `Track seat bookings in a Map from seat number to person. People who try to book a taken seat go into a waitlist Set, and are removed from it when they successfully book something else.`,
        `Then group the booked people by row using a Map of Sets, and export the bookings as a plain object. It uses Map, Set, has, delete, iteration order and conversion from this lesson.`
      ],
      code: `const seats = new Map();
const waitlist = new Set();

function book(seat, person) {
  if (seats.has(seat)) {
    waitlist.add(person);
    return 'taken';
  }
  seats.set(seat, person);
  waitlist.delete(person);
  return 'booked';
}

console.log(book('A1', 'Ira'), book('A1', 'Omar'), book('A1', 'Omar'));
console.log(waitlist.size);
console.log(book('A2', 'Omar'), book('B1', 'Pat'));
console.log(waitlist.size);

const byRow = new Map();
for (const [seat, person] of seats) {
  const row = seat[0];
  if (!byRow.has(row)) byRow.set(row, new Set());
  byRow.get(row).add(person);
}
console.log(byRow);
console.log(Object.fromEntries(seats));`,
      output: `The lines print: booked taken taken, then 1 (Omar is on the waitlist once, even though he tried twice), then booked booked, then 0 after Omar got A2. Then the grouped map, Map(2) { 'A' => Set(2) { 'Ira', 'Omar' }, 'B' => Set(1) { 'Pat' } }, and finally { A1: 'Ira', A2: 'Omar', B1: 'Pat' }.`
    },
    commonMistakes: [
      `Using a plain object as a dictionary for user-supplied keys and hitting inherited properties like constructor.`,
      `Writing map[key] = value on a Map instead of map.set(key, value).`,
      `Checking for presence with a truthy test on get, which breaks on 0, empty strings and false.`,
      `Using set.length or map.length. Both collections use size.`,
      `Expecting two equal-looking objects to be the same key or the same Set member.`,
      `Calling JSON.stringify on a Map and getting {}.`,
      `Calling Set methods like union on older Node versions without feature detection.`,
      `Letting a Map cache grow without limit.`
    ],
    bestPractices: [
      `Use a Map when keys are not known ahead of time, are not strings, or are added and removed often. Use an object for fixed records with known fields.`,
      `Use a Set for membership checks and deduplication, and build it once outside the loop.`,
      `Call has before get when the stored value could be falsy or undefined.`,
      `Use new Map(Object.entries(obj)) and Object.fromEntries(map) for conversions, and be aware of the string-key limitation.`,
      `Keep your own small set-operation helpers, or feature-detect the built-in ones.`,
      `Limit the size of caches built on Map, using an LRU policy or expiry times.`,
      `Prefer WeakMap or WeakSet when you attach data to objects you do not own.`,
      `Iterate over a copy when you plan to modify a collection in a way you do not want to see mid-loop.`
    ],
    prerequisites: [
      `You should be comfortable with arrays, objects and the difference between a primitive and a reference value.`,
      `You should know how for..of, spread and array destructuring work, since Maps and Sets lean on them.`,
      `Some familiarity with the iteration protocol from the previous lesson helps explain why these collections work with so many consumers.`
    ],
    summary: [
      `A Map stores key-value pairs with keys of any type, tracks size, and iterates in insertion order.`,
      `A Set stores unique values and checks membership in roughly constant time.`,
      `Both use SameValueZero: NaN equals NaN, +0 equals -0, and objects match only by reference.`,
      `Updating an existing Map key keeps its position, and delete followed by set moves it to the end.`,
      `Maps avoid the inherited-key problem of plain objects and handle frequent additions and removals well.`,
      `Convert with new Map(Object.entries(obj)), Object.fromEntries(map) and [...collection].`,
      `Union, intersection and difference are a spread, a filter with has, and a new Set. Newer runtimes have built-in versions.`,
      `Iteration over Maps and Sets is live, and strong references mean caches need a size limit.`
    ],
    reviewQuestions: [
      {
        question: `When would you use a Map instead of a plain object?`,
        answer: `When keys are not known in advance, when they are not strings or symbols, when you add and delete entries frequently, when you need the entry count cheaply, or when keys come from user input and could collide with inherited property names. For a fixed record with known fields an object is simpler.`
      },
      {
        question: `How does a Set decide whether two values are the same?`,
        answer: `It uses SameValueZero. Primitives are equal when they have the same value, NaN is equal to NaN, +0 and -0 are equal, and objects are equal only when they are the same reference.`,
        code: `const s = new Set([NaN, NaN, {}, {}]);
console.log(s.size);
// 3`
      },
      {
        question: `Why does JSON.stringify(new Map([['a', 1]])) return '{}'?`,
        answer: `A Map keeps its entries in internal storage, not as enumerable own properties, and JSON.stringify only reads own enumerable properties. Convert first, for example JSON.stringify([...map]), and rebuild with new Map(JSON.parse(text)).`
      },
      {
        question: `How do you implement an LRU cache with a Map?`,
        answer: `Maps iterate in insertion order. On every get or set, delete the key and set it again to move it to the end. When size exceeds the limit, delete the first key from map.keys().next().value, since that is the least recently used.`
      },
      {
        question: `What happens if you add to a Set while iterating over it?`,
        answer: `The new element is appended to the end of the iteration order and will be visited later in the same loop. Deleted elements that have not yet been reached are skipped. A loop that keeps adding new values can run forever.`,
        code: `const queue = new Set(['a']);
for (const item of queue) {
  if (queue.size < 3) queue.add(item + 'x');
}
console.log([...queue]);
// [ 'a', 'ax', 'axx' ]`
      }
    ],
    faq: [
      {
        question: `What is the difference between a Map and an object in JavaScript?`,
        answer: `An object has string or symbol keys, inherits properties from its prototype, and has no size property. A Map accepts any value as a key, has no inherited keys, tracks size, and iterates in insertion order. Objects are better for fixed-shape records and JSON data, Maps for dynamic lookup tables.`
      },
      {
        question: `How do I remove duplicates from an array using a Set?`,
        answer: `Wrap the array in a Set and spread it back into an array: [...new Set(list)]. The first occurrence of each value is kept, and the original order is preserved.`,
        code: `console.log([...new Set(['a', 'b', 'a'])]);
// [ 'a', 'b' ]`
      },
      {
        question: `Is a Set faster than an array for checking if a value exists?`,
        answer: `For large collections, yes. Set.has is a hash lookup that takes roughly constant time, while Array.includes scans elements one by one. For very small lists the difference is invisible, and the array may be just as quick.`
      },
      {
        question: `How do I convert a Map to an object, and back?`,
        answer: `Use Object.fromEntries(map) to get an object, and new Map(Object.entries(obj)) to get a Map. Keys become strings in the object, so only string-keyed maps convert without loss.`
      }
    ],
    furtherReading: [
      { label: `MDN: Map`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Map` },
      { label: `MDN: Set`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Set` },
      { label: `MDN: Keyed collections guide`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Keyed_collections` },
      { label: `ECMAScript specification: Keyed collections`, url: `https://tc39.es/ecma262/#sec-keyed-collections` }
    ],
    metaTitle: `JavaScript Map and Set: Complete Usage Guide | Learnbyte`,
    metaDescription: `Learn JavaScript Map and Set: Map vs object, any-type keys, insertion order, Set uniqueness, SameValueZero, union and intersection, and an LRU cache example.`,
    keywords: [`javascript map`, `javascript set`, `map vs object`, `set operations`, `samevaluezero`, `lru cache`, `remove duplicates`],
    level: 'intermediate',
    readTime: 18,
    related: [
      { label: `Arrays`, path: `/javascript/v1/primitives-data-types/arrays` },
      { label: `Iterables`, path: `/javascript/v1/primitives-data-types/iterables` },
      { label: `WeakMap and WeakSet`, path: `/javascript/v1/primitives-data-types/weakmap` },
      { label: `Object.keys, values, entries`, path: `/javascript/v1/primitives-data-types/values-entries` }
    ]
  },
};
