import { JavaScriptLesson } from '../fundamentals-lesson/fundamentals-lesson.interface';

export const objectsAdvancedLessons: Record<string, JavaScriptLesson> = {
  'object-references': {
    title: `Object References and Copying in JavaScript: Shallow vs Deep Copy`,
    subtitle: `Understand why changing one variable can silently change another, and pick the right way to copy data.`,
    introduction: [
      `You copy an object, change the copy, and the original changes too. Nearly everyone hits this within their first month of JavaScript, and it usually shows up as a bug that is far away from its cause: a shopping cart total that is wrong on a different page, a settings screen that "remembers" edits you never saved. The cause is always the same. Objects are not stored in variables the way numbers are. Variables hold references to them.`,
      `This lesson explains object references and copying from the ground up. You will see how primitives and objects behave differently on assignment, why two objects with identical contents are not equal, and how shallow copies made with spread and Object.assign differ from deep copies made with structuredClone. We also look at the traps that catch people who reach for JSON.parse(JSON.stringify(x)) or write their own recursive cloner.`,
      `By the end you should be able to look at any assignment, function call, or array operation and say, with confidence, whether it creates a new object or hands out another door to the same room.`
    ],
    sections: [
      {
        heading: `1. Values and references: what a variable really holds`,
        paragraphs: [
          `JavaScript has two families of data. Primitives (numbers, strings, booleans, bigint, symbol, undefined, null) are stored as the value itself. Everything else, meaning plain objects, arrays, functions, dates, maps and sets, is an object. When you write const shelf = { copies: 3 }, the variable shelf does not contain the copies. It contains a reference, a kind of address, pointing to a block of memory where the object lives.`,
          `Assignment copies whatever the variable contains. For a primitive that means the value is duplicated, and the two variables are independent from then on. For an object it means the address is duplicated, so you now have two variables pointing at one object. There is no second object. Mutating it through either name is visible through both.`,
          `Internally an engine like V8 keeps primitives directly in the variable slot (small integers are even packed into the pointer itself) and allocates objects on the heap. The slot for an object variable just stores a pointer into that heap. That is why passing an object to a function is cheap no matter how big it is: only the pointer travels. It is also why that function can change your data behind your back.`
        ],
        analogy: `Think of a library catalogue card. A primitive is like writing a book title on a sticky note and handing the note to a friend; they can scribble on it and your note is unaffected. An object is like handing your friend a card that says "Dune is on shelf 4, row 2". Both of you now walk to the same shelf. If your friend removes two copies, you will find them missing too.`,
        code: `const shelfA = { title: 'Dune', copies: 3 };
const shelfB = shelfA;      // copies the reference, not the object

shelfB.copies = 1;
console.log(shelfA.copies); // the change is visible through shelfA
console.log(shelfA === shelfB);`,
        output: `Prints 1, then true. There was only ever one object, so shelfA and shelfB see the same data.`,
        diagram: `shelfA ──┐
         ├──▶ { title: 'Dune', copies: 1 }   (one object on the heap)
shelfB ──┘`,
        note: `Reassigning a variable (shelfB = somethingElse) only moves that variable's pointer. Mutating through the variable (shelfB.copies = 1) changes the shared object. Keep those two actions separate in your head.`,
        mistakes: [
          `Assuming const target = source copies an object. It does not; it creates a second name for the same object, and later edits to either name leak into the other.`,
          `Believing that "copying" an array with const backup = items protects the original. Calling backup.push(4) then changes items as well.`,
          `Debugging by logging the object once and trusting it. In a browser console the printed object is live and may show later mutations, which hides the moment it actually changed.`
        ],
        subsections: [
          {
            heading: `1.1 Copying a primitive gives you an independent value`,
            paragraphs: [
              `With a number, string, or boolean, assignment is a true copy. After let backupBalance = walletBalance, the two variables are unrelated; you can change one without touching the other. This is the behaviour most people expect from "copying", which is why object behaviour feels like a betrayal.`,
              `Strings are a small special case worth knowing. They are immutable, so methods like toUpperCase() and replace() never alter the original; they return a new string. You cannot "mutate through a reference" on a string even if the engine internally shares the characters between variables.`
            ],
            analogy: `You photocopy a bank statement and write notes on the photocopy. The original in your drawer stays clean.`,
            code: `let walletBalance = 120;
let backupBalance = walletBalance;  // value copied
backupBalance += 30;

console.log(walletBalance, backupBalance);

let label = 'wallet';
const shout = label.toUpperCase();
console.log(label, shout);`,
            output: `Prints "120 150" and then "wallet WALLET". The original values never change.`,
            note: `Rule of thumb: primitives are copied by value, objects by reference. Everything else in this lesson follows from that sentence.`
          },
          {
            heading: `1.2 Passing objects into functions hands over the original`,
            paragraphs: [
              `Function arguments are passed the same way assignments are: the value of the variable is copied into the parameter. For an object variable that value is the reference. So a function that writes to a property of its parameter changes the caller's object. A function that merely reassigns its parameter changes nothing outside, because the parameter is just a local variable.`,
              `This is the root of the "mutating function" bug class. If a helper is called applyDiscount(cart) and quietly edits cart.total, every caller who still holds that cart sees the new total. Sometimes that is exactly what you want. It should always be a decision, not an accident, and the function name or documentation should say so.`
            ],
            analogy: `You lend a colleague the key to your filing cabinet. They can rearrange the files inside. If they say "forget this cabinet, I'll use a different one", you still have your cabinet untouched.`,
            code: `function applyDiscount(cart) {
  cart.total = cart.total * 0.9;   // mutates the caller's object
  return cart;
}
function resetNumber(n) {
  n = 0;                           // only changes the local copy
}

const myCart = { items: 3, total: 200 };
applyDiscount(myCart);
console.log(myCart.total);

let count = 5;
resetNumber(count);
console.log(count);`,
            output: `Prints 180 and then 5. The object was changed through the parameter; the number was not.`,
            note: `If a function should not alter its input, build and return a new object instead: return { ...cart, total: cart.total * 0.9 }.`
          }
        ]
      },
      {
        heading: `2. Comparing objects: equality is identity`,
        paragraphs: [
          `The operators === and == compare objects by reference. They ask "are these the same object in memory?", not "do these have the same properties?". Two separately created objects are never equal, even if every property matches, because each literal evaluation allocates a new object.`,
          `The only time two object expressions are equal is when both sides hold the same reference. That makes === on objects a cheap pointer comparison, which is useful: frameworks use it to detect "did this object change?" without walking the whole structure. Angular's OnPush change detection and React's memoisation both lean on this.`,
          `Relational operators like < and > are different. They convert objects to primitives first (we cover that in the primitive-conversion lesson), which is why [10] > [9] gives true for odd, string-compare reasons. Do not use them on objects unless you control the conversion.`
        ],
        analogy: `Two identical-looking flats in the same apartment block are still two different flats with different door numbers. Comparing "same flat?" is a question about the door number, not about the furniture.`,
        code: `const a = { room: 'B2' };
const b = { room: 'B2' };
const c = a;

console.log(a === b, a === c, a == b);
console.log([] === [], [1, 2] === [1, 2]);
console.log(Object.is(a, c), Object.is(NaN, NaN));`,
        output: `Prints "false true false", then "false false", then "true true". Lookalikes are different objects; c is another name for a.`,
        mistakes: [
          `Writing if (userInput === []) or if (settings === {}) to check for emptiness. These are always false. Test array.length === 0 or Object.keys(obj).length === 0.`,
          `Using indexOf or includes on an array of objects with a freshly built object as the argument; it never matches because the reference is new.`,
          `Using == on objects hoping it does a deep compare. It does not; it only adds type coercion when one side is a primitive.`
        ],
        subsections: [
          {
            heading: `2.1 Comparing contents by hand`,
            paragraphs: [
              `When you really need "same data" semantics, you write the comparison yourself. A shallow comparison checks that both objects have the same keys and that each value is identical by Object.is. That is enough for flat records, and it is exactly what React.memo does for props.`,
              `Deep comparison is harder: you must recurse, handle arrays, dates, cycles, and decide how NaN and -0 behave. For production code reach for a tested helper or compare a stable id instead. Resist the temptation to compare JSON.stringify output; key order and undefined values make it unreliable.`
            ],
            analogy: `A cashier compares two receipts by reading line by line: same items, same prices. That takes effort, unlike checking whether two receipts are literally the same piece of paper.`,
            code: `function shallowEqual(x, y) {
  const kx = Object.keys(x);
  const ky = Object.keys(y);
  return kx.length === ky.length &&
    kx.every(k => Object.hasOwn(y, k) && Object.is(x[k], y[k]));
}

console.log(shallowEqual({ id: 1, tag: 'a' }, { id: 1, tag: 'a' }));
console.log(shallowEqual({ id: 1, tag: { x: 1 } }, { id: 1, tag: { x: 1 } }));
console.log(shallowEqual({ id: 1, tag: 'a' }, { id: 1 }));`,
            output: `Prints true, false, false. The nested tag objects differ by reference, so a shallow check rejects them.`,
            note: `Compare by a stable identifier (order.id) whenever you can. It is faster and more honest than comparing every field.`
          },
          {
            heading: `2.2 const and Object.freeze: what they actually protect`,
            paragraphs: [
              `const locks the binding, not the object. You cannot reassign the variable, but you can still change the object's properties. People often learn this the hard way after declaring const config = {} and being surprised that config.debug = true works.`,
              `Object.freeze goes one level further: it stops adding, deleting, and changing own properties of that one object. It is shallow, so nested objects stay mutable unless you freeze them too. In strict mode (modules, classes) writes to a frozen object throw a TypeError; in sloppy scripts they fail silently, which is worse.`
            ],
            analogy: `const is a name tag glued to a locker; you cannot swap the tag but you can still change what is inside. Object.freeze seals the locker door, though the boxes inside it can still be rummaged through.`,
            code: `const ticket = { seat: 'A1', meta: { gate: 4 } };
ticket.seat = 'A2';
console.log(ticket.seat);

try {
  ticket = { seat: 'C3' };
} catch (err) {
  console.log(err.name + ': ' + err.message);
}

Object.freeze(ticket);
ticket.meta.gate = 9;           // nested object is not frozen
console.log(Object.isFrozen(ticket), Object.isFrozen(ticket.meta), ticket.meta.gate);`,
            output: `Prints "A2", then "TypeError: Assignment to constant variable.", then "true false 9".`,
            note: `Write a small deepFreeze if you need full immutability for constants, or simply never mutate and copy on change instead.`
          }
        ]
      },
      {
        heading: `3. Shallow copies: spread, Object.assign, and what they miss`,
        paragraphs: [
          `A shallow copy creates a new top-level object and copies each own enumerable property across. For primitive properties that gives you independent values. For properties that hold objects it copies the reference, so the new object and the old one share their nested parts.`,
          `That is the trade-off. A shallow copy is fast and covers a huge share of real use: updating one field in a flat record, adding an item to an array, merging options with defaults. It falls over when you change something nested and assume the original is safe.`,
          `Three tools make shallow copies: the object spread syntax { ...obj }, Object.assign({}, obj), and for arrays [...arr], arr.slice(), or Array.from(arr). All of them copy only own enumerable properties, so inherited methods on the prototype are not copied as properties, and the prototype of the result is plain Object.prototype with the spread form.`
        ],
        analogy: `You photocopy a folder's table of contents, but the folder's tabs still point to the same shared binders in the archive room. Edit a page in a binder and both table-of-contents copies lead you to the edited page.`,
        code: `const original = { name: 'Asha', marks: { math: 90, art: 75 } };
const copy = { ...original };

copy.name = 'Ravi';        // top level: independent
copy.marks.math = 10;      // nested: shared with original

console.log(original.name, original.marks.math);
console.log(original.marks === copy.marks);`,
        output: `Prints "Asha 10" and then true. The name stayed separate; the marks object is shared.`,
        diagram: `original ──▶ { name: 'Asha', marks ──┐
                                        ├──▶ { math: 10, art: 75 }
copy ─────▶ { name: 'Ravi', marks ──┘`,
        mistakes: [
          `Using spread to "clone" a record with nested arrays or objects and then pushing into the nested array. Both objects change.`,
          `Spreading a class instance and expecting methods: const c2 = { ...account } gives you a plain object with own fields only, and account.deposit is gone from the copy.`,
          `Forgetting that spread skips non-enumerable and symbol-keyed non-enumerable properties, so some data silently disappears.`
        ],
        subsections: [
          {
            heading: `3.1 Spread for arrays and immutable updates`,
            paragraphs: [
              `The same spread syntax works on arrays and is the standard way to "change" a list without mutating it: [...basket, newItem] makes a longer copy, and map() can replace one element with an updated copy of itself. This pattern powers state handling in most front-end code.`,
              `Notice what happens to untouched elements: they are the same objects in both arrays. Only the changed line is recreated. That is called structural sharing, and it keeps updates cheap and lets you compare old and new elements by reference.`
            ],
            analogy: `A restaurant reprints one page of the menu when a price changes and reuses all the other pages as they are.`,
            code: `const basket = [{ sku: 'tea', qty: 1 }, { sku: 'jam', qty: 2 }];

const added = [...basket, { sku: 'bread', qty: 1 }];
const bumped = basket.map(line =>
  line.sku === 'jam' ? { ...line, qty: line.qty + 1 } : line
);

console.log(basket.length, added.length);
console.log(basket[1].qty, bumped[1].qty);
console.log(bumped[0] === basket[0]);`,
            output: `Prints "2 3", then "2 3", then true. The original array and the jam line are unchanged; the tea line is shared.`,
            note: `Spread order matters: { ...defaults, ...overrides } lets overrides win; reverse them and the defaults stomp your overrides.`
          },
          {
            heading: `3.2 Object.assign and its quirks`,
            paragraphs: [
              `Object.assign(target, ...sources) copies own enumerable properties from each source onto the target and returns the target. With {} as the first argument it behaves like spread. With an existing object as the first argument it mutates that object, which is why people occasionally get burned by Object.assign(defaults, userOptions) and end up changing the shared defaults.`,
              `Two real differences from spread: Object.assign calls setters on the target, while spread defines fresh data properties; and Object.assign reads getters on the source and copies the returned value, not the getter. In everyday code the difference rarely matters, but it explains odd bugs when copying objects that define accessors.`
            ],
            analogy: `Object.assign is like pasting entries onto an existing form: whichever form you hand in first is the one that gets written over.`,
            code: `const defaults = { theme: 'light', fontSize: 14 };
const prefs = Object.assign({}, defaults, { fontSize: 18 });
console.log(prefs, defaults);

const target = { a: 1 };
const result = Object.assign(target, { b: 2 });
console.log(result === target, target);`,
            output: `Prints "{ theme: 'light', fontSize: 18 } { theme: 'light', fontSize: 14 }" and then "true { a: 1, b: 2 }". The second call mutated and returned its first argument.`,
            note: `Always put {} first when you want a new object. Putting a real object first is a mutation.`
          }
        ]
      },
      {
        heading: `4. Deep copies with structuredClone`,
        paragraphs: [
          `A deep copy duplicates the whole reachable graph: the object, its nested objects, their nested objects, all the way down. Modern JavaScript has a built-in for this, structuredClone(value), available in current browsers, Node 17+, Deno, and Bun. It replaced most of the home-made clone helpers and the JSON round-trip trick.`,
          `structuredClone follows the HTML structured clone algorithm, the same one that postMessage and IndexedDB use. It walks the value, creates fresh copies, and remembers what it already visited, so circular references are copied correctly. It supports Date, RegExp, Map, Set, ArrayBuffer and typed arrays, Error objects, and plain objects and arrays.`,
          `It has limits by design. It cannot copy functions, DOM nodes, or class instances with their behaviour; those either throw or lose their prototype. Property descriptors, getters, and setters are not preserved. Knowing this list in advance saves you from nasty surprises.`
        ],
        analogy: `Deep copying is like photographing every page of a binder and printing a whole new binder. Nothing in the new binder is physically shared with the old one, but the printer cannot copy a pop-up element glued to a page.`,
        code: `const profile = {
  name: 'Meera',
  joined: new Date('2024-03-01T00:00:00Z'),
  tags: new Set(['admin', 'editor']),
  scores: { quiz: [8, 9] }
};
const clone = structuredClone(profile);
clone.scores.quiz.push(10);

console.log(profile.scores.quiz.length, clone.scores.quiz.length);
console.log(clone.joined instanceof Date, clone.tags instanceof Set);
console.log(clone.joined === profile.joined);`,
        output: `Prints "2 3", then "true true", then false. Dates and Sets survive and nothing is shared.`,
        mistakes: [
          `Calling structuredClone on an object that contains a function and being surprised by a DataCloneError. Strip or replace functions first.`,
          `Using it on a class instance and expecting methods back; you get a plain object with the same fields.`,
          `Assuming it exists in very old runtimes. On Node 16 or older browsers it is undefined (ReferenceError: structuredClone is not defined), so check your targets.`
        ],
        subsections: [
          {
            heading: `4.1 Circular references and shared nodes`,
            paragraphs: [
              `Real data often contains cycles: a team knows its members and each member knows their team. A naive recursive copy would loop forever and crash with "RangeError: Maximum call stack size exceeded". structuredClone keeps a map of originals to their clones, so when it meets an object a second time it reuses the clone it already made.`,
              `The same bookkeeping preserves shared structure. If two properties point at one object in the source, they point at one (new) object in the copy. The shape of the graph, not just its values, is reproduced.`
            ],
            analogy: `A family tree where child and parent point at each other: a good photocopier marks "already copied" on each person so it does not copy the same person twice.`,
            code: `const team = { name: 'Platform', members: [] };
const lead = { name: 'Kiran', team };
team.members.push(lead);              // cycle: team -> lead -> team

const copy = structuredClone(team);
console.log(copy.members[0].team === copy);
console.log(copy === team, copy.members[0] === lead);`,
            output: `Prints true, then "false false". The cycle is reproduced inside the copy, and no object is shared with the original.`,
            note: `JSON.stringify on the same team object throws "TypeError: Converting circular structure to JSON", one more reason to prefer structuredClone.`
          },
          {
            heading: `4.2 What structuredClone refuses or changes`,
            paragraphs: [
              `Functions cannot be cloned, so an object with a method throws a DataCloneError (a DOMException). Symbols as property keys are skipped. The prototype chain is not carried across, so class instances arrive as plain objects.`,
              `This is worth checking against your data model. If your records are plain data (ids, strings, numbers, dates, nested arrays), structuredClone is ideal. If your records are rich class instances, write a clone method on the class, or rebuild instances from plain data after cloning.`
            ],
            analogy: `A fax machine can transmit the text of a letter but not the perfume on it. The shape of the data travels; the behaviour does not.`,
            code: `try {
  structuredClone({ id: 1, format() {} });
} catch (err) {
  console.log(err.name);
}

class Money {
  constructor(amount) { this.amount = amount; }
  double() { return this.amount * 2; }
}
const copy = structuredClone(new Money(5));
console.log(copy.amount, typeof copy.double, copy instanceof Money);`,
            output: `Prints "DataCloneError", then "5 undefined false". The field survived, the method and the class link did not.`,
            note: `If you only need to skip a few functions, clone a plain-data view of the object (for example the result of a toJSON-like method) instead of the object itself.`
          }
        ]
      },
      {
        heading: `5. Deep copy pitfalls and when to avoid deep copying`,
        paragraphs: [
          `Before structuredClone, the standard hack was JSON.parse(JSON.stringify(obj)). It still appears in countless tutorials and codebases. It works for pure JSON-shaped data and quietly corrupts everything else: undefined properties vanish, NaN becomes null, dates become strings, Maps and Sets become empty objects, and BigInt values throw.`,
          `The deeper question is whether you need a deep copy at all. Cloning a big object graph on every keystroke is expensive in both time and memory, and it throws away reference equality, so change-detection that relies on it can no longer tell what actually changed. Often a targeted immutable update, copying only the path you modify, is faster and clearer.`,
          `Performance notes: structuredClone is implemented natively and is usually faster than a JSON round trip for large structures, but it is still O(size of the graph). A hand-written recursive cloner is the slowest and the easiest to get wrong. Measure before optimising, and when in doubt, copy less.`
        ],
        analogy: `Moving house by packing every single item into new boxes is safe but slow. If only the kitchen changed, you repack the kitchen and keep the sealed boxes from the other rooms.`,
        code: `const record = {
  id: 7,
  created: new Date('2025-01-15T10:00:00Z'),
  note: undefined,
  ratio: NaN,
  tags: new Set(['a']),
  lookup: new Map([['x', 1]])
};
const viaJson = JSON.parse(JSON.stringify(record));
console.log(viaJson);`,
        output: `Prints { id: 7, created: '2025-01-15T10:00:00.000Z', ratio: null, tags: {}, lookup: {} }. The note property is gone, the Date is now a string, NaN is null, and the Set and Map are empty objects.`,
        mistakes: [
          `Using the JSON trick on data that contains dates and then calling created.getFullYear(), which fails with "TypeError: viaJson.created.getFullYear is not a function".`,
          `Deep cloning inside a loop or on every render of a UI, which turns a cheap update into a performance problem.`,
          `Writing a recursive clone that does not track visited objects, which overflows the stack on circular data.`
        ],
        subsections: [
          {
            heading: `5.1 Writing your own recursive clone safely`,
            paragraphs: [
              `Sometimes you must write one, for example when targeting an old runtime or when you want to clone class instances in a special way. The core is simple: return primitives as they are, create a new array or object for everything else, and recurse over the children. The important extra is a WeakMap that records every object you have already copied.`,
              `Register the new container in the map before recursing into its children. That ordering is what stops infinite loops on cycles. A WeakMap is the right structure because it holds the original objects weakly and does not stop them from being garbage collected.`
            ],
            analogy: `A guide leading a museum tour marks each room on a map as soon as she enters it, so she never walks in circles through connected rooms.`,
            code: `function deepClone(value, seen = new WeakMap()) {
  if (value === null || typeof value !== 'object') return value;
  if (seen.has(value)) return seen.get(value);

  const copy = Array.isArray(value) ? [] : {};
  seen.set(value, copy);                    // register before recursing
  for (const key of Object.keys(value)) {
    copy[key] = deepClone(value[key], seen);
  }
  return copy;
}

const node = { label: 'root', children: [{ label: 'leaf' }] };
node.children[0].parent = node;
const dup = deepClone(node);
console.log(dup.children[0].parent === dup, dup.children[0] !== node.children[0]);`,
            output: `Prints "true true". The cycle is preserved in the copy and no node is shared with the original.`,
            note: `This version ignores Dates, Maps, Sets, and prototypes on purpose. That list is exactly why the built-in is better when it is available.`
          },
          {
            heading: `5.2 Updating nested data by copying only the path`,
            paragraphs: [
              `If you only need to change one nested value, copy each object along the path to that value and reuse everything else. You write the spread out level by level. It looks verbose, but it is cheap, predictable, and keeps the identity of every untouched branch, which lets UI frameworks skip work.`,
              `When the nesting gets deep and the spreads get tiring, libraries such as Immer let you write mutating-looking code against a draft and produce the same structural sharing for you. Before adding one, check whether flattening your state would fix the pain.`
            ],
            analogy: `When a hotel changes one room number on the directory board, it only reprints that floor's list. Every other floor's sign stays exactly as it was.`,
            code: `const state = {
  user: { name: 'Dev', address: { city: 'Pune', pin: '411001' } },
  cart: { items: [1, 2] }
};

const next = {
  ...state,
  user: { ...state.user, address: { ...state.user.address, city: 'Mumbai' } }
};

console.log(state.user.address.city, next.user.address.city);
console.log(next.cart === state.cart, next.user === state.user);`,
            output: `Prints "Pune Mumbai", then "true false". The cart branch is shared; the changed path is new.`,
            note: `Sharing untouched branches is only safe if nobody mutates them. Pair this style with a team rule of never mutating state in place.`
          }
        ]
      }
    ],
    challenge: `Write a function withMark(student, subject, mark) that returns a NEW student object where student.marks[subject] is set to mark. The original student object, its marks object, and any other nested data must not be changed. Then prove it by showing that the original still has the old mark and that the untouched "address" object is shared between old and new.`,
    solution: `function withMark(student, subject, mark) {
  return {
    ...student,
    marks: { ...student.marks, [subject]: mark }
  };
}

const lena = { name: 'Lena', address: { city: 'Oslo' }, marks: { math: 70, art: 88 } };
const updated = withMark(lena, 'math', 95);

console.log(lena.marks.math, updated.marks.math);
console.log(updated.address === lena.address);
console.log(updated.marks === lena.marks);
// Output: 70 95 / true / false`,
    miniProject: {
      title: `Gradebook with undo snapshots`,
      description: [
        `You are building the history feature of a teacher's gradebook. Every time the teacher commits, you store a deep snapshot with structuredClone. Later you can compare the live book with an old snapshot, and restore one.`,
        `The project uses references (the live gradebook), deep copies (snapshots), and the idea that snapshots must never share nested arrays with the live data.`
      ],
      code: `const history = [];
let gradebook = {
  course: 'Physics',
  students: [
    { name: 'Lena', marks: [70, 80] },
    { name: 'Omar', marks: [60] }
  ]
};

function commit(label) {
  history.push({ label, snapshot: structuredClone(gradebook) });
}
function addMark(name, mark) {
  gradebook.students.find(s => s.name === name).marks.push(mark);
}
function average(book, name) {
  const { marks } = book.students.find(s => s.name === name);
  return marks.reduce((sum, m) => sum + m, 0) / marks.length;
}

commit('start');
addMark('Lena', 95);
commit('lena 95');
addMark('Omar', 40);

console.log(average(gradebook, 'Omar'));
console.log(average(history[1].snapshot, 'Omar'));
gradebook = structuredClone(history[0].snapshot);
console.log(average(gradebook, 'Lena'));
console.log(history.map(h => h.label).join(' > '));`,
      output: `Prints 50, then 60, then 75, then "start > lena 95". The live book moved on, the snapshot kept the old marks, and restoring went back to the first state.`
    },
    commonMistakes: [
      `Treating const copy = original as a copy. It is an alias, and any mutation through either name changes both.`,
      `Using === to compare objects or arrays by content, including checks like if (list === []).`,
      `Making a shallow copy and then editing nested data, so the original changes too.`,
      `Using JSON.parse(JSON.stringify(x)) on data that includes Dates, Maps, Sets, undefined, NaN, or BigInt.`,
      `Passing objects to helper functions that mutate them without saying so in the function name.`,
      `Deep cloning large structures on every event or render instead of updating only the changed path.`,
      `Spreading a class instance and expecting the methods to come along.`
    ],
    bestPractices: [
      `Decide at design time whether a function mutates its input. Default to returning new objects and name mutating functions clearly.`,
      `Use spread, map, and filter for shallow immutable updates; copy only the path you change.`,
      `Use structuredClone for true deep copies of plain data, and check your runtime supports it.`,
      `Compare records by a stable id instead of deep-comparing every field.`,
      `Freeze configuration constants with Object.freeze (and deepFreeze if nested) so accidental mutation fails loudly in strict mode.`,
      `Keep data shapes flat where you can; shallow copies are enough for flat data.`,
      `When you log an object to debug aliasing, log a snapshot (structuredClone or JSON.stringify) rather than the live reference.`
    ],
    prerequisites: [
      `You should be comfortable with variables, const and let, and the difference between primitive values and objects at a basic level.`,
      `You should have read the basics of objects: creating them with literals, reading and writing properties.`,
      `Knowing the spread syntax and array methods such as map and filter helps, though the lesson explains the pieces it uses.`
    ],
    summary: [
      `Variables holding objects store references; assignment and argument passing copy the reference, not the object.`,
      `=== on objects asks whether both sides are the same object, never whether the contents match.`,
      `const protects the binding, Object.freeze protects one level of properties, and neither makes data deeply immutable.`,
      `Spread, Object.assign, slice, and Array.from make shallow copies: nested objects remain shared.`,
      `structuredClone makes deep copies of plain data including Date, Map, Set, and cycles, but rejects functions and drops prototypes.`,
      `JSON round trips corrupt dates, undefined, NaN, Maps, and Sets, and throw on cycles and BigInt.`,
      `Copying only the changed path is often faster and keeps reference equality useful.`
    ],
    reviewQuestions: [
      {
        question: `Why does changing a property on a "copy" of an object sometimes change the original?`,
        answer: `Because assignment copies the reference. Both variables point at one object. A shallow copy has the same effect for nested objects: the outer object is new but its nested objects are shared.`,
        code: `const a = { n: { v: 1 } };
const b = { ...a };
b.n.v = 2;
console.log(a.n.v); // 2`
      },
      {
        question: `What is the difference between a shallow copy and a deep copy, and how do you make each?`,
        answer: `A shallow copy duplicates only the top level; nested objects are shared. Make it with { ...obj }, Object.assign({}, obj), [...arr], or arr.slice(). A deep copy duplicates everything reachable. Use structuredClone(obj) for plain data.`
      },
      {
        question: `Why does structuredClone throw on some objects, and what does it lose?`,
        answer: `It follows the structured clone algorithm, which cannot serialise functions or DOM nodes (DataCloneError) and does not preserve prototypes, getters, or setters. Class instances come back as plain objects.`
      },
      {
        question: `How do you compare two objects by content?`,
        answer: `There is no built-in way. For flat objects write a shallow equality that compares keys and values with Object.is. For nested data use a tested deep-equal helper, or compare a unique id. JSON.stringify comparison is unreliable because of key order and dropped values.`,
        code: `const same = (x, y) => Object.keys(x).length === Object.keys(y).length &&
  Object.keys(x).every(k => Object.is(x[k], y[k]));
console.log(same({ a: 1 }, { a: 1 })); // true`
      }
    ],
    faq: [
      {
        question: `How do I copy an object in JavaScript without changing the original?`,
        answer: `For a flat object use { ...original } or Object.assign({}, original). If it contains nested objects or arrays that you also plan to modify, use structuredClone(original), or copy each nested level you change with spread.`,
        code: `const original = { id: 1, status: 'open' };
const copy = { ...original, status: 'done' };
console.log(original.status, copy.status); // open done`
      },
      {
        question: `Does the spread operator make a deep copy?`,
        answer: `No. Spread copies one level. Nested objects and arrays are still shared between the original and the copy, so mutating them affects both.`
      },
      {
        question: `Is JSON.parse(JSON.stringify(obj)) a good way to deep copy?`,
        answer: `Only for data that is purely JSON: strings, numbers, booleans, null, arrays, and plain objects. It turns Dates into strings, drops undefined and functions, converts NaN to null, empties Maps and Sets, and throws on cycles and BigInt. Prefer structuredClone.`
      },
      {
        question: `Why is [] === [] false in JavaScript?`,
        answer: `Each array literal creates a new object, and === compares references. Two separate arrays are two separate objects, so the comparison is false even though both are empty.`
      }
    ],
    furtherReading: [
      { label: `MDN: structuredClone()`, url: `https://developer.mozilla.org/en-US/docs/Web/API/Window/structuredClone` },
      { label: `MDN: Spread syntax`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Spread_syntax` },
      { label: `MDN: Object.assign()`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/assign` },
      { label: `MDN: Object.freeze()`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/freeze` }
    ],
    related: [
      { label: `Objects: the basics`, path: `/javascript/v1/objects/basics-objects` },
      { label: `Object methods and this`, path: `/javascript/v1/objects/object-methods` },
      { label: `Garbage collection`, path: `/javascript/v1/objects/garbage-collection` }
    ],
    metaTitle: `Object References and Copying in JavaScript | Learnbyte`,
    metaDescription: `Learn how JavaScript object references work, why copies share data, and how to make shallow and deep copies with spread, Object.assign and structuredClone.`,
    keywords: [`javascript object references`, `shallow copy vs deep copy`, `structuredClone`, `copy object javascript`, `spread operator copy`, `object equality`],
    level: 'intermediate',
    readTime: 16
  },
  'garbage-collection': {
    title: `JavaScript Garbage Collection: Reachability, Mark-and-Sweep and Memory Leaks`,
    subtitle: `See how the engine decides what to free, and learn the real mistakes that make memory grow forever.`,
    introduction: [
      `You never call free() in JavaScript, and yet your page or Node server does not run out of memory after the first hour. Something is cleaning up behind you. That something is garbage collection, and understanding it turns vague advice like "avoid memory leaks" into concrete things you can look for in code review.`,
      `This lesson explains how JavaScript garbage collection decides what is garbage, using the idea of reachability. We walk through the mark-and-sweep algorithm that engines such as V8 build on, why cycles are not a problem, and which everyday mistakes keep memory alive when you never meant to: unbounded caches, forgotten listeners, accidental globals, stale slots in hand-built structures.`,
      `You will also meet WeakMap, WeakSet, WeakRef, and FinalizationRegistry, the tools that let you hold something without keeping it alive. They are powerful and easy to misuse, so we spend time on when not to reach for them.`
    ],
    sections: [
      {
        heading: `1. Reachability: the single rule behind garbage collection`,
        paragraphs: [
          `The engine frees an object when your program can no longer reach it. That is the whole rule. An object is reachable if some chain of references leads to it from a root. Roots are the things the engine always considers alive: global variables, the local variables and parameters of functions currently on the call stack, and a few internal references such as the callbacks waiting in the timer and event queues.`,
          `Notice what the rule does not say. It does not say "the object is no longer used" because the engine cannot read your mind. It only knows about references. If a long-lived array still lists an object you finished with an hour ago, the object is reachable, so it stays. A "leak" in JavaScript is almost always an unintended reference, not a bug in the collector.`,
          `You also do not control when collection happens. The engine runs it when allocation pressure builds up or when it is idle. Setting a variable to null does not free anything immediately; it removes one reference, and the object becomes eligible once no other path leads to it.`
        ],
        analogy: `Picture a company directory with a CEO at the top. Anyone you can trace upward to the CEO through a chain of managers still works there. When a department loses its only link to the rest, its staff still talk to each other, but nobody on the main chart can reach them, so facilities clears the office.`,
        code: `let ticketDesk = { queue: ['A1', 'A2'] };
const queueRef = ticketDesk.queue;

ticketDesk = null;   // the desk object has no references left
console.log(queueRef); // the queue array is still reachable via queueRef`,
        output: `Prints [ 'A1', 'A2' ]. The desk object can be collected, but the queue array survives because queueRef still points at it.`,
        diagram: `roots (globals, stack, ...)
   │
   ├──▶ queueRef ──▶ [ 'A1', 'A2' ]     reachable, kept
   │
   X   ticketDesk = null
        { queue }   ◀── no path from any root: collectible`,
        mistakes: [
          `Thinking that assigning null frees the memory right now. It only removes a reference; collection happens later and only if nothing else points at the object.`,
          `Believing a function's local variables always die when it returns. If an inner function (a closure) captured them and that closure is still reachable, they live on.`,
          `Searching for a way to force collection in app code. There is no standard API for it, and tests that rely on it are fragile.`
        ],
        subsections: [
          {
            heading: `1.1 Roots and closures: what keeps a function's data alive`,
            paragraphs: [
              `When a function runs, its local variables live in an environment record. Normally that environment is dropped when the call ends. But if the function returned another function that mentions one of those variables, the inner function keeps a link to the environment, and the variable stays alive as long as the inner function is reachable.`,
              `That is what a closure is, and it is the most common way data outlives the code that created it. Modern engines are clever: V8 only keeps the variables the inner function actually uses, not the whole scope. Still, one sloppy reference can hold a large array that nobody remembers.`
            ],
            analogy: `A parking attendant leaves the booth, but hands a customer a card with the booth's phone number on it. As long as the customer holds the card, the booth's logbook can still be reached and has to be kept.`,
            code: `function makeLot() {
  const log = [];                      // captured by park()
  return {
    park(plate) {
      log.push(plate);
      return log.length;
    }
  };
}

const lot = makeLot();
lot.park('KA01');
console.log(lot.park('KA02'));`,
            output: `Prints 2. makeLot has returned, yet its log array is still alive because lot.park refers to it.`,
            note: `When you debug a "mystery" retained object, look for closures first: callbacks stored in arrays, maps, timers, and event listeners.`
          },
          {
            heading: `1.2 Islands of objects are collected, even with cycles`,
            paragraphs: [
              `Two objects that point at each other are not "in use" just because they hold references. Reachability is measured from the roots, not from other garbage. If neither object can be reached from a root, the whole island is collected together.`,
              `This is the property older reference-counting systems struggled with and is one reason modern JavaScript engines use tracing. You are free to build graphs, parent and child links, doubly linked lists; the collector handles the cycles.`
            ],
            analogy: `Two friends on an abandoned island holding hands. They are connected to each other, but with no bridge to the mainland the rescue boat treats the island as unreachable.`,
            code: `let a = { name: 'a' };
let b = { name: 'b' };
a.peer = b;
b.peer = a;                         // a cycle

const watcher = new WeakRef(a);     // observes without keeping alive
a = null;
b = null;                           // island now unreachable
console.log(watcher.deref() !== undefined);`,
            output: `Prints true. Within the same synchronous run the engine keeps the target alive, so deref() still answers. After the current job ends the island may be collected at any time.`,
            note: `Do not use WeakRef to "test" whether collection ran. Its answer depends on timing, and you cannot observe it deterministically.`
          }
        ]
      },
      {
        heading: `2. Mark-and-sweep: how the engine finds garbage`,
        paragraphs: [
          `The classic algorithm has two phases. In the mark phase, the collector starts at the roots, follows every reference it finds, and marks each object it visits as alive. In the sweep phase it walks over memory and reclaims every object that was not marked. Anything unmarked is, by definition, unreachable.`,
          `Real engines do much more. V8 uses a generational design (young and old spaces), marks incrementally in small slices so pages do not freeze, runs parts concurrently on helper threads, and often compacts memory afterwards to reduce fragmentation. The principle, however, is still: trace from roots, free what you did not touch.`,
          `One practical consequence is that collection cost depends on how much live data you have, not how much garbage. A program with a huge live heap pays more for each major collection even if it allocates little, which is why trimming long-lived structures helps performance as well as memory.`
        ],
        analogy: `A teacher collects permission slips: she starts from the class roster, ticks every student who handed one in, and anyone left unticked at the end gets a reminder. She never needs to look for the students who were absent; the ticks do the work.`,
        code: `// A toy heap: each id lists the ids it points to.
const heap = new Map([
  ['root', ['a']], ['a', ['b']], ['b', []],
  ['c', ['d']], ['d', ['c']]          // an unreachable cycle
]);

function mark(roots) {
  const seen = new Set();
  const stack = [...roots];
  while (stack.length > 0) {
    const id = stack.pop();
    if (seen.has(id)) continue;
    seen.add(id);
    stack.push(...heap.get(id));
  }
  return seen;
}

const live = mark(['root']);
const garbage = [...heap.keys()].filter(id => !live.has(id));
console.log([...live], garbage);`,
        output: `Prints [ 'root', 'a', 'b' ] [ 'c', 'd' ]. The cycle between c and d is swept because nothing from the root leads to it.`,
        mistakes: [
          `Assuming collection is instant and deterministic, then writing tests that check memory right after setting a variable to null.`,
          `Allocating huge temporary arrays in hot loops, which forces frequent collections and causes visible pauses.`,
          `Keeping giant, mostly unused structures alive "just in case", which makes every major collection slower.`
        ],
        subsections: [
          {
            heading: `2.1 Generations: why short-lived objects are cheap`,
            paragraphs: [
              `Most objects die young: a temporary order object inside a loop, a string built for one log line. Generational collectors exploit this by giving new objects their own small region (the young generation, called the nursery in some engines). That region is collected often and quickly, because most of what is in it is dead and the collector only copies the survivors.`,
              `Objects that survive a couple of young collections are promoted to the old generation, which is collected less often and with more careful algorithms. For you, the takeaway is practical: creating many short-lived objects is usually fine; retaining many medium-lived ones in big structures is what hurts.`
            ],
            analogy: `A cafe wipes the counter every few minutes, but only scrubs the storeroom once a month. Crumbs are frequent and cheap to clear; the storeroom is rarely touched.`,
            code: `function sumOrders(n) {
  let total = 0;
  for (let i = 0; i < n; i++) {
    const order = { id: i, price: i % 10 };   // dies at the end of each iteration
    total += order.price;
  }
  return total;
}

console.log(sumOrders(1_000_000));`,
            output: `Prints 4500000. A million temporary objects are created and discarded; the young generation handles that quickly. (Escape analysis may even avoid the allocations entirely.)`,
            note: `Do not rewrite readable code to avoid short-lived allocations unless a profiler shows GC time in the hot path.`
          },
          {
            heading: `2.2 Why reference counting cannot do this job`,
            paragraphs: [
              `An older strategy keeps a counter on every object: how many references point here? When the count reaches zero, free it. It is simple and frees memory promptly, but cycles defeat it. Two objects that refer to each other each have a count of at least one forever, even when the rest of the program has forgotten them.`,
              `Old versions of Internet Explorer used reference counting for DOM nodes, which is why circular references between DOM elements and JavaScript objects were a famous source of leaks. Modern engines all use tracing, so cycles are no longer your problem. It is useful to know the history because that advice still floats around the internet.`
            ],
            analogy: `Two coworkers each keep the other's name on their "people I depend on" list. Counting lists says both are still needed, so nobody ever clears their desks, even after the company closed the project.`,
            code: `const counts = new Map([['a', 0], ['b', 0]]);
const link = (from, to) => counts.set(to, counts.get(to) + 1);

link('root', 'a');
link('a', 'b');
link('b', 'a');                       // cycle
console.log(Object.fromEntries(counts));

counts.set('a', counts.get('a') - 1); // root lets go of a
console.log(Object.fromEntries(counts));`,
            output: `Prints { a: 2, b: 1 } and then { a: 1, b: 1 }. Neither count reaches zero, so a naive reference counter would never free them.`,
            note: `You will still see "break circular references to help the GC" in old blog posts. For JavaScript engines today it is unnecessary.`
          }
        ]
      },
      {
        heading: `3. Memory leaks you can actually cause`,
        paragraphs: [
          `If the collector is this good, how do leaks happen? Every real leak is a reference you forgot about. The program keeps growing because something reachable from a root keeps adding things and never removes them. Three patterns account for most of what you will see in practice: unbounded caches and registries, listeners and timers that are never removed, and accidental globals.`,
          `Leaks are rarely dramatic at first. A cache that stores one report per user looks harmless with 50 users and fatal with 5 million. A listener left on window by a component that mounts and unmounts 200 times a day is invisible until the tab has been open for a week. That slow growth is why leaks pass code review and tests, and why bounded data structures are a good default.`
        ],
        analogy: `A kitchen drawer called "might need later". Each week something goes in and nothing comes out. Nobody decides to hoard; the drawer just never has a rule about when to throw things away.`,
        code: `const cache = new Map();

function getReport(userId) {
  if (!cache.has(userId)) {
    cache.set(userId, { userId, rows: new Array(100).fill(userId) });
  }
  return cache.get(userId);
}

for (let id = 0; id < 5000; id++) getReport(id);
console.log(cache.size);       // grows with every new user, forever`,
        output: `Prints 5000. Nothing ever leaves the Map, so memory grows linearly with the number of distinct users.`,
        mistakes: [
          `Using a plain object or Map as a cache with no size limit or expiry. Every key you ever see stays reachable.`,
          `Logging or collecting data "for debugging" into a module-level array and shipping it to production.`,
          `Storing DOM nodes or large response bodies in a long-lived store, then removing the nodes from the page without removing the reference.`
        ],
        subsections: [
          {
            heading: `3.1 Listeners and timers that never get removed`,
            paragraphs: [
              `An event emitter holds a reference to every handler registered with it. Each handler closes over whatever it uses, often a component and all its data. If a component registers a handler when it appears and forgets to remove it when it disappears, the emitter keeps the component alive. Do that a thousand times and you have a thousand zombie components still reacting to events.`,
              `Timers behave the same way: setInterval keeps its callback, and everything the callback captured, reachable until you call clearInterval. Angular developers know this as the forgotten subscription. The fix is symmetrical code: whoever adds a listener returns or stores the function that removes it, and a cleanup hook always calls it.`
            ],
            analogy: `Subscribing to a newsletter with an old email address. The sender keeps writing to it long after you stopped reading, and the mailbox keeps filling up until you unsubscribe.`,
            code: `class Emitter {
  #handlers = new Set();
  on(fn) {
    this.#handlers.add(fn);
    return () => this.#handlers.delete(fn);   // unsubscribe function
  }
  get size() { return this.#handlers.size; }
}

const bus = new Emitter();
const offs = [1, 2, 3].map(n => bus.on(() => n));
console.log(bus.size);          // 3 widgets "mounted"

offs.forEach(off => off());     // Right way: unmount cleans up
console.log(bus.size);`,
            output: `Prints 3 and then 0. Skipping the cleanup calls would leave all three handlers, and everything they captured, reachable from bus.`,
            note: `Returning an unsubscribe function from every subscribe call makes the cleanup path hard to forget.`
          },
          {
            heading: `3.2 Accidental globals`,
            paragraphs: [
              `In sloppy-mode scripts, assigning to a name that was never declared creates a property on the global object. Globals are roots, so whatever they point to lives until the page closes. A typo or a forgotten const inside a function can quietly turn a temporary array into permanent state.`,
              `Strict mode, which ES modules and class bodies use automatically, turns that mistake into a ReferenceError instead. Always run your code in strict mode, or in modules, so the language catches the bug for you.`
            ],
            analogy: `Leaving your coat on a chair in the lobby instead of the cloakroom. It is now part of the lobby furniture and nobody will clear it until closing time.`,
            code: `function sloppyTotal() {
  total = 10;                       // no let/const: creates a global in sloppy mode
}
sloppyTotal();
console.log(typeof total);

function strictTotal() {
  'use strict';
  try {
    missing = 10;
  } catch (err) {
    console.log(err.name + ': ' + err.message);
  }
}
strictTotal();`,
            output: `Prints "number" and then "ReferenceError: missing is not defined". Sloppy mode leaked a global; strict mode refused. (Inside an ES module the first call would throw as well.)`,
            note: `ESLint's no-undef and no-implicit-globals rules catch this class of bug before you ever run the code.`
          }
        ]
      },
      {
        heading: `4. Weak references: holding data without owning it`,
        paragraphs: [
          `Sometimes you want to attach information to an object without extending its life. Metadata about a DOM node, a memoised result for a given object, a "have I seen this?" marker. A normal Map keeps its keys alive, so using it for this makes the leak you were trying to avoid. WeakMap and WeakSet exist for exactly this case: their keys are held weakly, so the entry vanishes when the key becomes unreachable elsewhere.`,
          `There are limits that follow from the design. Keys must be objects (or non-registered symbols). You cannot iterate a WeakMap, read its size, or clear it, because the answer could change at any moment as the collector runs. All you can do is get, set, has, and delete with a key you already hold.`,
          `The newer WeakRef and FinalizationRegistry go further, and the specification itself warns to avoid them where possible. A WeakRef lets you read an object if it is still alive, and a registry lets you run a callback after an object has been collected. Timing is up to the engine, so correctness must never depend on them.`
        ],
        analogy: `A museum guide's notes on sticky tags attached to exhibits. When an exhibit leaves the museum, its tag leaves with it. A separate notebook listing every exhibit by name would, instead, keep a record of items long gone.`,
        code: `const visits = new WeakMap();
let page = { url: '/home' };

visits.set(page, 1);
visits.set(page, visits.get(page) + 1);

console.log(visits.get(page));
console.log(visits.has({ url: '/home' }));   // a different object: no entry`,
        output: `Prints 2 and then false. Entries are keyed by object identity, so a lookalike object has no entry.`,
        mistakes: [
          `Trying to use a string as a WeakMap key. It throws "TypeError: Invalid value used as weak map key".`,
          `Expecting to loop over a WeakMap or read weakMap.size; neither exists by design.`,
          `Using WeakRef as a general cache and assuming objects survive. The engine may drop them whenever it likes.`
        ],
        subsections: [
          {
            heading: `4.1 A WeakMap cache keyed by the input object`,
            paragraphs: [
              `Memoising a function that takes an object is a perfect WeakMap job. You store the computed result against the argument object. While the caller still has the object, the cache works. When the caller drops it, the cache entry disappears automatically, with no eviction code of your own.`,
              `This only helps when the input is an object. For primitive keys such as ids you need a normal Map and an eviction policy, which we build in the last section.`
            ],
            analogy: `A tailor pins the measurements onto the garment itself. When the garment leaves the shop, the measurements go with it, and no separate ledger ever needs updating.`,
            code: `const areaCache = new WeakMap();

function area(shape) {
  if (areaCache.has(shape)) return areaCache.get(shape) + ' (cached)';
  const value = shape.w * shape.h;
  areaCache.set(shape, value);
  return value;
}

const room = { w: 3, h: 4 };
console.log(area(room));
console.log(area(room));`,
            output: `Prints 12 and then "12 (cached)". The second call finds the entry keyed by the same room object.`,
            note: `A mutated object keeps its old cached value. Only cache results for objects you treat as immutable.`
          },
          {
            heading: `4.2 WeakRef and FinalizationRegistry, used carefully`,
            paragraphs: [
              `A WeakRef wraps an object and offers deref(), which returns the object if it is still alive or undefined if it was collected. A FinalizationRegistry lets you register a callback that may run after the target is collected, useful for releasing external resources like handles in a wasm module.`,
              `Rules of thumb: callbacks might never run (for example when the process exits), they run at some later task, and you may not rely on them for program logic. They are tools for optional optimisation and cleanup of things outside the JavaScript heap, not for application behaviour.`
            ],
            analogy: `Leaving a note "return this library book if no one has borrowed it". Maybe someone took it, maybe the library closed first; your plan must work either way.`,
            code: `const registry = new FinalizationRegistry(label => {
  console.log('cleaned up', label);   // may run later, or not at all
});

let session = { user: 'dev' };
const ref = new WeakRef(session);
registry.register(session, 'session-1');

console.log(ref.deref()?.user);
session = null;                        // now eligible for collection`,
            output: `Prints "dev". After session = null the object becomes collectible; the "cleaned up" message might appear later or never, depending on the engine and how long the process lives.`,
            note: `If you catch yourself designing logic around when a callback fires, step back and use an explicit dispose() method instead.`
          }
        ]
      },
      {
        heading: `5. Fixing leaks and keeping memory bounded`,
        paragraphs: [
          `The best fix for a leak is a bound. Decide how many entries a structure may hold and what happens when it is full. A least-recently-used cache does that: reading an entry makes it fresh, and inserting past the limit evicts the entry nobody touched for the longest time. A Map keeps insertion order, which gives you the bookkeeping for free.`,
          `When something does leak, you need evidence. In Chrome DevTools take heap snapshots before and after repeating the suspect action, and compare them. Node can do the same through node --inspect or by writing snapshots on demand. Look for object counts that rise with each cycle and follow the "retainers" path, which shows the exact chain of references from a root to the object.`,
          `Finally, build cleanup into your design. Anything that registers something (a listener, a timer, a subscription, a cache entry) should have a documented way to unregister it, and your framework's destroy hook should call it.`
        ],
        analogy: `A bookshelf with a fixed number of slots. When a new book arrives and the shelf is full, the book that was read least recently goes back to the storeroom.`,
        code: `class LruCache {
  #max;
  #map = new Map();
  constructor(max) { this.#max = max; }
  get(key) {
    if (!this.#map.has(key)) return undefined;
    const value = this.#map.get(key);
    this.#map.delete(key);          // re-insert to mark as most recent
    this.#map.set(key, value);
    return value;
  }
  set(key, value) {
    this.#map.delete(key);
    this.#map.set(key, value);
    if (this.#map.size > this.#max) {
      this.#map.delete(this.#map.keys().next().value);   // oldest key
    }
  }
  get size() { return this.#map.size; }
  keys() { return [...this.#map.keys()]; }
}

const reports = new LruCache(3);
['a', 'b', 'c'].forEach(k => reports.set(k, k.toUpperCase()));
reports.get('a');
reports.set('d', 'D');
console.log(reports.size, reports.keys());`,
        output: `Prints "3 [ 'c', 'a', 'd' ]". Key b was the least recently used when d arrived, so it was evicted.`,
        mistakes: [
          `Adding a cache without a maximum size or time limit "to be fixed later". Later rarely comes.`,
          `Measuring memory with a single reading. Garbage builds up between collections; compare readings taken at the same point after repeated cycles.`,
          `Clearing a variable but leaving the same object in an array, Map, or closure elsewhere.`
        ],
        subsections: [
          {
            heading: `5.1 Stale slots in hand-built structures`,
            paragraphs: [
              `If you implement a stack, queue, or ring buffer on top of an array and manage a length counter yourself, removing an element just by decreasing the counter leaves the old value sitting in the array slot. The slot is still reachable through the array, so the object stays alive even though the structure considers it gone. Built-in methods like pop() do clear the slot; hand-rolled ones often do not.`,
              `The fix is to overwrite the slot (with undefined) when you logically remove the element. This matters most when the stored values are large.`
            ],
            analogy: `Crossing a name off the guest count without removing the name tag from the table. The guest left, but the tag is still taking up the seat.`,
            code: `class LeakyStack {
  items = []; length = 0;
  push(x) { this.items[this.length++] = x; }
  pop() { return this.items[--this.length]; }       // slot keeps the value
}
class TidyStack extends LeakyStack {
  pop() {
    const value = this.items[--this.length];
    this.items[this.length] = undefined;            // release the reference
    return value;
  }
}

const leaky = new LeakyStack();
const tidy = new TidyStack();
for (const s of [leaky, tidy]) { s.push({ big: 1 }); s.pop(); }
console.log(leaky.items[0] !== undefined, tidy.items[0] !== undefined);`,
            output: `Prints "true false". The leaky stack still references the popped object; the tidy one let go.`,
            note: `The same trap appears in object pools, ring buffers, and manual "free lists". If you manage indexes yourself, you manage references too.`
          },
          {
            heading: `5.2 Recognising a leak from growth over time`,
            paragraphs: [
              `A healthy program has a heap that goes up and down. After each collection the low points return to roughly the same level. A leaking program shows a staircase: each low point is a little higher than the last. You are looking at the trend of the minimums, not at the spikes.`,
              `You can sample heap size yourself (process.memoryUsage().heapUsed in Node, performance.memory in some Chrome builds), or use an APM tool. The code below captures the idea of "most samples climb" with a tiny helper. Real tooling does it better, but the reasoning is the same.`
            ],
            analogy: `Looking at a car's fuel gauge across several trips. One fill-up at a time tells you little; a steady drop in the starting level of each trip tells you there is a leak.`,
            code: `function looksLikeLeak(samplesMb) {
  const rises = samplesMb.slice(1).filter((v, i) => v > samplesMb[i]).length;
  return rises >= samplesMb.length - 2;
}

// readings taken at the same point of each cycle
console.log(looksLikeLeak([40, 41, 43, 44, 47, 50]));
console.log(looksLikeLeak([40, 52, 41, 45, 40, 43]));`,
            output: `Prints true and then false. The first series climbs almost every time; the second bounces around the same level.`,
            note: `Always profile with the same work repeated. One long idle period then a spike is not a leak; a staircase under constant work is.`
          }
        ]
      }
    ],
    challenge: `Write a class SessionStore that keeps at most 2 sessions in memory (use a Map and evict the oldest inserted session when a third arrives). Add a method touch(id) that marks a session as recently used so it is not the next to be evicted. Show that after adding s1, s2, touching s1, and adding s3, the store contains s1 and s3.`,
    solution: `class SessionStore {
  #sessions = new Map();
  #limit;
  constructor(limit = 2) { this.#limit = limit; }

  add(id, data) {
    this.#sessions.delete(id);
    this.#sessions.set(id, data);
    if (this.#sessions.size > this.#limit) {
      const oldest = this.#sessions.keys().next().value;
      this.#sessions.delete(oldest);
    }
  }
  touch(id) {
    if (!this.#sessions.has(id)) return;
    const data = this.#sessions.get(id);
    this.#sessions.delete(id);
    this.#sessions.set(id, data);
  }
  ids() { return [...this.#sessions.keys()]; }
}

const store = new SessionStore(2);
store.add('s1', {});
store.add('s2', {});
store.touch('s1');
store.add('s3', {});
console.log(store.ids());
// Output: [ 's1', 's3' ]`,
    miniProject: {
      title: `Leak-safe dashboard widgets`,
      description: [
        `You are building a small dashboard host. Widgets subscribe to a shared event bus, and each widget must unsubscribe when destroyed. Extra metadata about each widget is kept in a WeakMap so it never keeps a destroyed widget alive.`,
        `The project exercises roots, closures, listener cleanup, and weak references from the lesson.`
      ],
      code: `class Bus {
  #handlers = new Set();
  on(fn) {
    this.#handlers.add(fn);
    return () => this.#handlers.delete(fn);
  }
  emit(value) { for (const fn of [...this.#handlers]) fn(value); }
  get listeners() { return this.#handlers.size; }
}

class Widget {
  constructor(bus, name) {
    this.name = name;
    this.log = [];
    this.off = bus.on(value => this.log.push(value));
  }
  destroy() {
    this.off();
    this.log = null;
  }
}

const bus = new Bus();
const widgets = ['clock', 'weather', 'stocks'].map(n => new Widget(bus, n));
bus.emit('tick1');
console.log(bus.listeners);

widgets[0].destroy();
bus.emit('tick2');
console.log(bus.listeners, widgets[1].log);

const meta = new WeakMap();
widgets.forEach((w, i) => meta.set(w, { slot: i }));
console.log(meta.get(widgets[2]).slot);

widgets.forEach(w => w.destroy());
console.log(bus.listeners);`,
      output: `Prints 3, then "2 [ 'tick1', 'tick2' ]", then 2, then 0. Destroying a widget removes its listener, and the final destroy loop leaves the bus empty.`
    },
    commonMistakes: [
      `Thinking that setting a variable to null frees memory immediately; it only removes one reference.`,
      `Leaving listeners, intervals, and subscriptions registered after a component is destroyed.`,
      `Using unbounded Maps and arrays as caches or logs in long-running processes.`,
      `Creating accidental globals by assigning to undeclared names in sloppy-mode code.`,
      `Using a normal Map keyed by objects to hold metadata, which keeps every key alive forever.`,
      `Relying on WeakRef or FinalizationRegistry callbacks for program logic.`,
      `Removing items from a hand-built stack or buffer without clearing the stale slot.`,
      `Trusting a single memory reading instead of looking at the trend across repeated work.`
    ],
    bestPractices: [
      `Give every cache and registry a maximum size or a time-to-live from day one.`,
      `Return an unsubscribe function from every subscription API and call it in the matching teardown hook.`,
      `Prefer WeakMap and WeakSet for per-object metadata and memoisation keyed by objects.`,
      `Run code in strict mode or ES modules so accidental globals throw.`,
      `Keep module-level state small; anything reachable from the module scope lives as long as the app.`,
      `Profile with heap snapshots and compare before and after repeated user actions.`,
      `Treat WeakRef and FinalizationRegistry as last-resort tools and document why they are needed.`
    ],
    prerequisites: [
      `You should understand how objects and references behave on assignment, as covered in the object references lesson.`,
      `You should know what a closure is and how functions can return other functions that remember their scope.`,
      `Basic familiarity with Map, Set, and classes helps with the examples.`
    ],
    summary: [
      `The engine frees objects that are unreachable from roots: globals, the call stack, and queued callbacks.`,
      `Mark-and-sweep traces from the roots and reclaims everything unmarked, so cycles among garbage are harmless.`,
      `Modern engines add generations, incremental and concurrent marking, and compaction; short-lived objects are cheap.`,
      `Real leaks are forgotten references: unbounded caches, listeners and timers never removed, accidental globals, stale slots.`,
      `WeakMap and WeakSet hold keys weakly, so use them for per-object metadata; they cannot be iterated.`,
      `WeakRef and FinalizationRegistry timing is up to the engine, so never build program logic on them.`,
      `Bound your data structures, pair every subscribe with an unsubscribe, and look for staircase growth in heap snapshots.`
    ],
    reviewQuestions: [
      {
        question: `How does JavaScript decide that an object can be garbage collected?`,
        answer: `An object is collectible when it is unreachable: no chain of references leads to it from a root such as a global variable, a local variable on the call stack, or a pending callback. Engines find this with a tracing algorithm like mark-and-sweep.`
      },
      {
        question: `Do circular references cause memory leaks in modern JavaScript?`,
        answer: `No. Tracing collectors start at the roots, so a cycle that is not reachable from any root is collected as a group. Cycles were a problem for old reference-counting implementations.`
      },
      {
        question: `Name three common causes of memory leaks in JavaScript apps and how to fix each.`,
        answer: `Unbounded caches (add a size limit or an LRU policy), listeners and timers never removed (unsubscribe in teardown), and accidental globals (use strict mode and let or const). Retained closures and detached DOM references are also common.`
      },
      {
        question: `What is the difference between a Map and a WeakMap?`,
        answer: `A Map holds its keys strongly, keeps them alive, and can be iterated and sized. A WeakMap holds object keys weakly, so entries disappear when the key is unreachable elsewhere, and it cannot be iterated or measured.`,
        code: `const wm = new WeakMap();
const key = {};
wm.set(key, 'meta');
console.log(wm.get(key), wm.has({})); // meta false`
      }
    ],
    faq: [
      {
        question: `How do I force garbage collection in JavaScript?`,
        answer: `You cannot in portable code. In Node you can start with --expose-gc and call global.gc() for experiments, and DevTools has a "collect garbage" button, but application code should never depend on it.`
      },
      {
        question: `Does setting a variable to null free memory?`,
        answer: `It removes the reference held by that variable. The object is freed later, and only if nothing else references it. Setting a local variable to null right before the function ends does nothing useful.`
      },
      {
        question: `How can I find a memory leak in a Node.js or browser app?`,
        answer: `Take a heap snapshot, repeat the suspect action several times, take another snapshot, and compare. Look at objects whose count grows and inspect the retainers path to find the reference that keeps them alive.`
      },
      {
        question: `When should I use WeakMap instead of Map?`,
        answer: `Use WeakMap when you attach data to objects you do not own and want the data to disappear when the object does, for example metadata for DOM nodes or memoised results keyed by an object.`,
        code: `const meta = new WeakMap();
const node = { id: 1 };
meta.set(node, { clicks: 0 });
console.log(meta.get(node).clicks); // 0`
      }
    ],
    furtherReading: [
      { label: `MDN: Memory management`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Memory_management` },
      { label: `MDN: WeakMap`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/WeakMap` },
      { label: `MDN: WeakRef`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/WeakRef` },
      { label: `Node.js: Diagnostics and heap snapshots`, url: `https://nodejs.org/en/learn/diagnostics/memory` }
    ],
    related: [
      { label: `Object references and copying`, path: `/javascript/v1/objects/object-references` },
      { label: `Objects: the basics`, path: `/javascript/v1/objects/basics-objects` },
      { label: `Symbol type`, path: `/javascript/v1/objects/symbol-type` }
    ],
    metaTitle: `JavaScript Garbage Collection Explained | Learnbyte`,
    metaDescription: `Learn how JavaScript garbage collection works: reachability, mark-and-sweep, common memory leaks, and how WeakMap and WeakRef help you manage memory.`,
    keywords: [`javascript garbage collection`, `mark and sweep`, `memory leak javascript`, `reachability`, `WeakMap`, `WeakRef`, `heap snapshot`],
    level: 'intermediate',
    readTime: 15
  },
  'constructor': {
    title: `JavaScript Constructor Functions and the new Operator Explained`,
    subtitle: `Learn what new really does, how constructors build objects, and how new.target and return values change the result.`,
    introduction: [
      `Sooner or later you need many objects of the same shape: a hundred library members, a thousand tickets, a fleet of vehicles. Writing a literal for each one is tedious and error-prone. A JavaScript constructor function, called with the new operator, is the original answer to that problem, and it still sits underneath the class syntax you use today.`,
      `This lesson covers constructor functions and the new operator from the plain version to the engine-level detail. You will see the exact steps new performs, how the prototype link is set up, how new.target lets a function know how it was called, and what happens when a constructor returns something. We also cover the common failures, like forgetting new and the error messages that go with it.`,
      `Even if you write only classes, this knowledge pays off. Every "class constructor" bug, every strange instanceof result, and every inheritance puzzle comes back to the rules explained here.`
    ],
    sections: [
      {
        heading: `1. Constructor functions: the blueprint pattern`,
        paragraphs: [
          `A constructor function is an ordinary function that you intend to call with new. By convention its name starts with a capital letter, which is a signal to readers, not a rule enforced by the language. Inside it, this refers to the brand new object being built, and you assign the properties you want on it.`,
          `Calling it with new means each call gives back a fresh, independent object. Properties set on this belong to that one instance, so arrays and nested objects created inside the constructor are not shared between instances. That is exactly why you create mutable state like a borrowed-books list inside the constructor and not outside.`,
          `Under the hood nothing special marks the function as a constructor. Any regular function declaration or function expression can be used with new. Arrow functions, methods defined with shorthand, and async functions cannot, which we cover later.`
        ],
        analogy: `A constructor is a stamped membership form at a library desk. Every new member fills in a copy of the same form: name, card number, an empty list of borrowed books. The form is shared, but each filled-in copy belongs to one person.`,
        code: `function LibraryMember(name, cardNo) {
  this.name = name;
  this.cardNo = cardNo;
  this.borrowed = [];          // each member gets their own list
}

const mia = new LibraryMember('Mia', 4021);
const raj = new LibraryMember('Raj', 4022);
mia.borrowed.push('Dune');

console.log(mia, raj.borrowed.length);`,
        output: `Prints "LibraryMember { name: 'Mia', cardNo: 4021, borrowed: [ 'Dune' ] } 0". Raj's list is untouched because every call to new creates a separate object.`,
        mistakes: [
          `Using a lowercase name for a constructor and then calling it without new, so nobody (including linters) notices.`,
          `Putting a mutable array on the prototype instead of in the constructor, which shares it across every instance.`,
          `Using arrow functions as constructors: new fn() throws "TypeError: fn is not a constructor".`
        ],
        subsections: [
          {
            heading: `1.1 What happens when you forget new`,
            paragraphs: [
              `Call a constructor like a normal function and this is no longer a fresh object. In strict mode it is undefined, so the first assignment fails with "TypeError: Cannot set properties of undefined (setting 'seat')". In sloppy mode, this is the global object, so your properties silently land on globalThis and the function returns undefined.`,
              `The strict-mode failure is the friendlier one, because it happens right at the mistake. Class bodies and ES modules are always strict, which is one more reason to write modules.`
            ],
            analogy: `Handing in a form without a clerk to register it: in a sloppy office the details get scribbled on the public noticeboard; in a strict office the receptionist says "there is nobody to file this".`,
            code: `function Ticket(seat) {
  'use strict';
  this.seat = seat;
}

try {
  const t = Ticket('A1');       // Wrong way: no new
} catch (err) {
  console.log(err.name + ': ' + err.message);
}

const ok = new Ticket('A1');    // Right way
console.log(ok.seat);`,
            output: `Prints "TypeError: Cannot set properties of undefined (setting 'seat')" and then A1.`,
            note: `We will see in section 3 how new.target lets a constructor protect itself against this mistake.`
          },
          {
            heading: `1.2 Methods: per-instance copies versus the prototype`,
            paragraphs: [
              `You can attach a method inside the constructor with this.deposit = function () {...}. It works, but every instance gets its own function object, which wastes memory and means two instances never share a method. The usual approach is to put methods on Constructor.prototype once, and let instances find them through the prototype chain.`,
              `The lookup is cheap: the engine checks the instance, does not find deposit, follows the hidden prototype link, and finds it on the shared prototype object. Engines optimise this path heavily with inline caches.`
            ],
            analogy: `Each employee has their own desk (instance data), but the photocopier in the corridor (the prototype) is shared by everybody. You do not buy a copier per employee.`,
            code: `function WalletOwn(owner) {
  this.owner = owner;
  this.balance = 0;
  this.deposit = function (n) { this.balance += n; };   // new function per wallet
}

function Wallet(owner) {
  this.owner = owner;
  this.balance = 0;
}
Wallet.prototype.deposit = function (n) {
  this.balance += n;
  return this;
};

const w1 = new Wallet('Asha');
const w2 = new Wallet('Ben');
console.log(w1.deposit === w2.deposit);
console.log(new WalletOwn('x').deposit === new WalletOwn('y').deposit);
console.log(w1.deposit(50).balance);`,
            output: `Prints true, then false, then 50. Prototype methods are shared; per-instance methods are separate function objects.`,
            note: `Returning this from a method lets callers chain calls: wallet.deposit(10).deposit(5).`
          }
        ]
      },
      {
        heading: `2. What new does, step by step`,
        paragraphs: [
          `When you write new Plant('Fern'), the engine follows a fixed recipe. It creates a new empty object. It sets that object's internal prototype link to Plant.prototype. It calls Plant with this bound to the new object and with your arguments. If the function returns an object, that object becomes the result. Otherwise the new object is the result.`,
          `Because of the second step, an instance can use anything on the prototype, and instanceof can later check the link. Because of the fourth step, a constructor does not normally need a return statement at all.`,
          `Knowing the recipe lets you reason about odd cases: why changing Plant.prototype after creating instances affects them only if you mutate it (not replace it), why every instance has a constructor property (it comes from the default prototype object), and why calling Plant.call(obj) does not create a new object by itself.`
        ],
        analogy: `A bakery with a cake mould: take a fresh empty tin, label it with the bakery's recipe card, bake the cake with the ingredients you were given, and hand over the finished cake. If the baker hands you a different cake instead, that one is what you get.`,
        code: `function Plant(name) {
  this.name = name;
}
Plant.prototype.water = function () {
  return this.name + ' watered';
};

const fern = new Plant('Fern');
console.log(Object.getPrototypeOf(fern) === Plant.prototype);
console.log(fern.water());
console.log(Object.keys(fern));`,
        output: `Prints true, then "Fern watered", then [ 'name' ]. Only name is an own property; water is found through the prototype.`,
        diagram: `new Plant('Fern')
  1. obj = {}
  2. obj.[[Prototype]] = Plant.prototype
  3. Plant.call(obj, 'Fern')      // this = obj
  4. return obj (unless Plant returned an object)`,
        mistakes: [
          `Replacing Plant.prototype with a new object after creating instances. Existing instances keep pointing at the old prototype, so they do not see the new methods.`,
          `Forgetting that a replaced prototype loses its constructor property, which breaks code that reads obj.constructor.`,
          `Assuming new copies methods onto the instance. It only links the prototype.`
        ],
        subsections: [
          {
            heading: `2.1 Re-implementing new in ten lines`,
            paragraphs: [
              `The best way to prove you understand a recipe is to cook it yourself. A function myNew can follow the four steps: create an object with Object.create(Ctor.prototype), call the constructor with apply, and pick between the constructor's return value and the new object.`,
              `The only subtlety is the choice at the end: a returned object or function replaces the new object, while any primitive return value is ignored. Real new also handles new.target and class constructors, which myNew skips.`
            ],
            analogy: `Cooking the dish yourself from the recipe card in order to find out which step the restaurant never mentioned.`,
            code: `function myNew(Ctor, ...args) {
  const obj = Object.create(Ctor.prototype);        // steps 1 and 2
  const result = Ctor.apply(obj, args);             // step 3
  const isObject = (typeof result === 'object' && result !== null)
    || typeof result === 'function';
  return isObject ? result : obj;                   // step 4
}

function Recipe(title, mins) {
  this.title = title;
  this.mins = mins;
}
Recipe.prototype.describe = function () {
  return this.title + ' takes ' + this.mins + ' min';
};

const soup = myNew(Recipe, 'Soup', 30);
console.log(soup.describe(), soup instanceof Recipe);`,
            output: `Prints "Soup takes 30 min true". The home-made version behaves like the real operator for normal constructors.`,
            note: `It will not work with class constructors, which refuse to be called with apply: use Reflect.construct for those.`
          },
          {
            heading: `2.2 instanceof, constructor, and replaced prototypes`,
            paragraphs: [
              `instanceof walks the prototype chain of the left-hand object and checks whether Constructor.prototype appears in it. The constructor property is a separate, much weaker convention: the default prototype object has a constructor property pointing back to the function, and nothing else maintains it.`,
              `If you assign a whole new object to Car.prototype, instances created before that still link to the old prototype and fail instanceof, while new instances link to the new one but now report constructor as Object. Prefer adding methods to the existing prototype, or fix constructor yourself.`
            ],
            analogy: `A passport stamp says which country issued the passport. If the country changes its design, old passports still work as theirs, but a check for "does it have the new design" will fail.`,
            code: `function Car() {}
const c = new Car();
console.log(c.constructor === Car, c instanceof Car);

Car.prototype = { honk() { return 'beep'; } };   // replaced, not extended
const d = new Car();
console.log(c instanceof Car, d instanceof Car);
console.log(d.constructor === Car, d.constructor === Object);`,
            output: `Prints "true true", then "false true", then "false true". The earlier instance no longer matches the replaced prototype, and the new instance has lost the Car constructor link.`,
            note: `If you must replace the prototype, add constructor: Car (non-enumerable ideally) to the new object.`
          }
        ]
      },
      {
        heading: `3. new.target: knowing how you were called`,
        paragraphs: [
          `Inside any function, new.target is a meta-property. When the function was invoked with new, it holds a reference to the constructor that new was applied to. When the function was called normally, it is undefined. That gives constructors a reliable way to detect misuse, which the older trick of testing this instanceof Ctor never did cleanly.`,
          `In inheritance chains new.target always points at the class that new was actually called on, even inside a parent constructor. This is how base classes can discover which subclass they are building, and how abstract classes can block direct instantiation.`,
          `It is available in functions and class constructors, but not at the top level of a script, and it is lexically inherited by arrow functions, which have no new.target of their own.`
        ],
        analogy: `A receptionist who checks the visitor log: was this person invited through the front desk (new) or did they just wander in through the back door (a plain call)?`,
        code: `function Invoice(total) {
  if (!new.target) {
    return new Invoice(total);   // forgive the missing new
  }
  this.total = total;
}

const a = Invoice(100);
const b = new Invoice(200);
console.log(a instanceof Invoice, a.total, b.total);`,
        output: `Prints "true 100 200". Both call styles produce proper Invoice instances.`,
        mistakes: [
          `Silently forgiving missing new in a codebase that also uses classes. Class constructors throw "TypeError: Class constructor X cannot be invoked without 'new'", so mixing the two styles confuses people.`,
          `Using new.target at the top level and getting "SyntaxError: new.target expression is not allowed here".`,
          `Reading new.target inside an arrow function expecting its own value; it gives the enclosing function's value.`
        ],
        subsections: [
          {
            heading: `3.1 Abstract base classes`,
            paragraphs: [
              `JavaScript has no abstract keyword, but new.target gives the same effect. The base constructor checks whether new.target is the base class itself and throws if so. Subclass instantiation reaches the base constructor with new.target set to the subclass, and the check passes.`,
              `This is useful for base types that only make sense as a parent, such as a Shape that has no area on its own.`
            ],
            analogy: `A job title "Vehicle Inspector" that nobody can be hired as directly, only as "Truck Inspector" or "Bus Inspector".`,
            code: `class Shape {
  constructor() {
    if (new.target === Shape) {
      throw new TypeError('Shape is abstract');
    }
  }
}
class Circle extends Shape {
  constructor(r) {
    super();
    this.r = r;
  }
}

try { new Shape(); } catch (err) { console.log(err.message); }
console.log(new Circle(2).r);`,
            output: `Prints "Shape is abstract" and then 2.`,
            note: `Also require subclasses to implement their methods by throwing from the base method, for example area() { throw new Error('not implemented'); }.`
          },
          {
            heading: `3.2 Discovering the actual class being built`,
            paragraphs: [
              `Because new.target names the class new was called on, a base constructor can record it. It is handy for logging, for registries that map a class name to its instances, and for debugging inheritance.`,
              `Note that the name comes from the function's name property, which minifiers may rename. Do not use it as a stable identifier in production data.`
            ],
            analogy: `The delivery slip on a parcel carries the final address, not the address of the warehouse it passed through.`,
            code: `class Vehicle {
  constructor() {
    this.kind = new.target.name;
  }
}
class Truck extends Vehicle {}

console.log(new Vehicle().kind, new Truck().kind);`,
            output: `Prints "Vehicle Truck". The base constructor ran in both cases but saw different new.target values.`,
            note: `Minified code may turn Truck into a short name like t. Store an explicit string if you need stable identifiers.`
          }
        ]
      },
      {
        heading: `4. Returning values from constructors`,
        paragraphs: [
          `Normally a constructor has no return statement, and new gives you the object it built. If you do write one, the rule is narrow. Returning an object (including arrays and functions) replaces the result of new. Returning a primitive, or nothing, is ignored and you get the new object as usual.`,
          `This is a quirk with real uses, such as singletons and object pools, and real hazards, such as returning an object by accident and discarding this. When you see a constructor with a return statement during code review, stop and read it twice.`,
          `Derived class constructors are stricter: they must call super() before touching this, and if they return something it must be an object or undefined, otherwise you get a TypeError.`
        ],
        analogy: `You order a cake from a bakery, but the baker hands you a ready-made pie instead. You got something edible, just not what the recipe would have produced. If he hands you a receipt (a primitive), you still get your cake.`,
        code: `function A() { this.v = 1; return 42; }       // primitive: ignored
function B() { this.v = 1; return { v: 2 }; }  // object: replaces
function C() { this.v = 1; return [9]; }       // array is an object too

console.log(new A().v, new B().v, new C());`,
        output: `Prints "1 2 [ 9 ]". Only the object and array returns replaced the new object.`,
        mistakes: [
          `Writing return this.value in a constructor, hoping to expose a result. If value is a primitive it is ignored; if it is an object you suddenly lose the instance.`,
          `Returning an object from a derived class constructor without calling super() first, which throws "ReferenceError: Must call super constructor in derived class before accessing 'this' or returning from derived constructor".`,
          `Returning from an async constructor-like function and expecting new to wait. Constructors cannot be async; use a static async factory method.`
        ],
        subsections: [
          {
            heading: `4.1 Returning an existing object: the singleton`,
            paragraphs: [
              `Since an object return replaces the result, a constructor can hand back an instance it created earlier. Every new Settings() call after the first returns the original. This gives you a singleton without any extra machinery.`,
              `Be careful: it surprises people who expect new to always create something new. Document it, and consider a plain module-level object instead, since ES modules are evaluated once and already behave like singletons.`
            ],
            analogy: `A company has one front-desk phone number. Anyone who calls "a new receptionist" is connected to the same person who is already working there.`,
            code: `function Settings() {
  if (Settings.instance) return Settings.instance;
  this.theme = 'dark';
  Settings.instance = this;
}

const s1 = new Settings();
const s2 = new Settings();
s1.theme = 'light';
console.log(s1 === s2, s2.theme);`,
            output: `Prints "true light". Both variables refer to the same object, so the change is seen through both.`,
            note: `For most apps a module that exports one object is simpler and easier to test than a singleton constructor.`
          },
          {
            heading: `4.2 Things that cannot be constructed`,
            paragraphs: [
              `Arrow functions, object-literal method shorthand, getters, async functions, and generators are not constructors. They have no [[Construct]] internal method and no prototype property, so new on them throws a TypeError like "arrow is not a constructor".`,
              `Only ordinary functions (declared with function), and classes, can be used with new. That is why moving a constructor to an arrow function during a refactor breaks code in a confusing place, at the call site.`
            ],
            analogy: `A cookie cutter has a hole to press the dough into; some utensils, like a spoon, simply cannot be used as moulds.`,
            code: `const arrow = () => {};
const obj = { method() {} };

for (const [name, fn] of [['arrow', arrow], ['method', obj.method]]) {
  try {
    new fn();
  } catch (err) {
    console.log(name + ': ' + err.name);
  }
}`,
            output: `Prints "arrow: TypeError" and "method: TypeError". The exact message text differs between engines, so test the error type.`,
            note: `You can check constructability cheaply with Reflect.construct on a wrapped Proxy, but in practice you just know which functions you wrote as constructors.`
          }
        ]
      },
      {
        heading: `5. Constructors and classes: how they relate and where they differ`,
        paragraphs: [
          `The class syntax is mostly a cleaner way to write a constructor function plus prototype methods. typeof SomeClass is still 'function', the methods you write in the class body end up on SomeClass.prototype, and instances link to that prototype exactly as in section 2.`,
          `The differences are deliberate guard rails. A class cannot be called without new, its methods are not enumerable, its body is always strict, and subclass constructors must call super before using this. The internal slot that stores the "derived" flag and the home object also makes class inheritance work with built-ins like Array and Error, which plain function inheritance never handled well.`,
          `For advanced use, Reflect.construct(Target, args, NewTarget) lets you run one constructor's code while setting new.target to another, which is how frameworks and proxies create instances dynamically. Parameter defaults and private fields make constructors safer places to validate input.`
        ],
        analogy: `A class is a printed, bound handbook version of the same recipe the cook used to scribble on index cards: same cooking, but pages you cannot accidentally tear out and use in the wrong order.`,
        code: `class Locker {
  constructor(num) { this.num = num; }
  open() { return 'Locker ' + this.num + ' open'; }
}

console.log(typeof Locker, Object.getOwnPropertyNames(Locker.prototype));
try {
  Locker(5);
} catch (err) {
  console.log(err.message);
}`,
        output: `Prints "function [ 'constructor', 'open' ]" and then "Class constructor Locker cannot be invoked without 'new'".`,
        mistakes: [
          `Believing classes are a different object system. They are syntax over constructors and prototypes, so instanceof and the prototype chain work identically.`,
          `Doing real work (network calls, heavy loops) inside a constructor. Constructors should set up state; do the work in separate methods.`,
          `Mixing function-style inheritance (Parent.call(this)) with class parents, which throws the "cannot be invoked without 'new'" error.`
        ],
        subsections: [
          {
            heading: `5.1 Reflect.construct and a custom new.target`,
            paragraphs: [
              `Reflect.construct(Ctor, argsArray, newTarget) is the functional form of new. The optional third argument changes what new.target is, and therefore which prototype the instance gets. It is how you build subclass-like instances from a function that does not know about the subclass.`,
              `It is also the only correct way to instantiate a class when the constructor is a variable and the arguments are an array, and it is what Proxy construct traps use.`
            ],
            analogy: `A franchise kitchen following the head office recipe but stamping the local branch's name on the box.`,
            code: `function Base() {
  this.kind = new.target.name;
}
class Derived {}

const obj = Reflect.construct(Base, [], Derived);
console.log(obj.kind, obj instanceof Derived, obj instanceof Base);`,
            output: `Prints "Derived true false". The object was initialised by Base but links to Derived.prototype.`,
            note: `This is advanced machinery. If you are not writing a library or a proxy, plain new is almost always the right call.`
          },
          {
            heading: `5.2 Validating inside the constructor`,
            paragraphs: [
              `A constructor is the one place where every instance passes through, so it is a good place to reject bad input and to apply defaults. Throw early with a specific error type and a clear message. Combine it with private fields (#row) so callers cannot later put the object into an invalid state.`,
              `Keep the validation cheap and synchronous. If creating the object needs a network call or a file read, use a static async factory such as Seat.load(id) that awaits the data and then calls new.`
            ],
            analogy: `A ticket booth that checks the seat letter before printing a ticket, instead of letting you board and finding out the seat does not exist.`,
            code: `class Seat {
  #row;
  #num;
  constructor(row, num = 1) {
    if (!/^[A-Z]$/.test(row)) throw new RangeError('row must be A-Z');
    this.#row = row;
    this.#num = num;
  }
  get label() { return this.#row + this.#num; }
}

console.log(new Seat('B', 7).label, new Seat('C').label);
try { new Seat('9'); } catch (err) { console.log(err.name + ': ' + err.message); }`,
            output: `Prints "B7 C1" and then "RangeError: row must be A-Z".`,
            note: `Throwing in a constructor means no instance is ever returned, so you cannot end up holding a half-built object.`
          }
        ]
      }
    ],
    challenge: `Write a constructor function Stopwatch(label) that works with or without new (use new.target), starts with an empty laps array, and has a prototype method lap(seconds) that stores the value and returns this. Add a prototype method best() returning the smallest lap or null if there are none. Create two stopwatches and show their laps arrays are separate.`,
    solution: `function Stopwatch(label) {
  if (!new.target) return new Stopwatch(label);
  this.label = label;
  this.laps = [];
}
Stopwatch.prototype.lap = function (seconds) {
  this.laps.push(seconds);
  return this;
};
Stopwatch.prototype.best = function () {
  return this.laps.length ? Math.min(...this.laps) : null;
};

const sprint = Stopwatch('sprint');
const swim = new Stopwatch('swim');
sprint.lap(12.4).lap(11.9);
console.log(sprint.best(), swim.best(), swim.laps.length);
// Output: 11.9 null 0`,
    miniProject: {
      title: `Parking lot ticket desk`,
      description: [
        `Build a ParkingLot constructor that works with or without new, hands out numbered tickets, refuses entries when full, and releases spots. All methods live on the prototype so every lot shares them.`,
        `The project uses constructor functions, the prototype, new.target, and instance state kept per object.`
      ],
      code: `function ParkingLot(capacity) {
  if (!new.target) return new ParkingLot(capacity);
  this.capacity = capacity;
  this.spots = new Map();
  this.issued = 0;
}

ParkingLot.prototype.park = function (plate) {
  if (this.spots.size >= this.capacity) throw new Error('Lot full');
  const ticket = 'T' + (++this.issued);
  this.spots.set(ticket, plate);
  return ticket;
};

ParkingLot.prototype.leave = function (ticket) {
  const plate = this.spots.get(ticket);
  this.spots.delete(ticket);
  return plate;
};

const lot = ParkingLot(2);                 // no new: still works
console.log(lot instanceof ParkingLot);
console.log(lot.park('KA01'), lot.park('KA02'));
try { lot.park('KA03'); } catch (err) { console.log(err.message); }
console.log(lot.leave('T1'), lot.spots.size);
console.log(lot.park('KA04'), Object.keys(lot));`,
      output: `Prints true, then "T1 T2", then "Lot full", then "KA01 1", then "T3 [ 'capacity', 'spots', 'issued' ]".`
    },
    commonMistakes: [
      `Calling a constructor without new and ending up with undefined this, or with properties on the global object in sloppy mode.`,
      `Defining methods inside the constructor so every instance gets its own copy.`,
      `Putting shared mutable state (arrays, objects) on the prototype and being surprised that instances share it.`,
      `Replacing Constructor.prototype after creating instances and losing the constructor link.`,
      `Using arrow functions or method shorthand as constructors and hitting "is not a constructor".`,
      `Returning objects from constructors by accident and losing the instance that new would have produced.`,
      `Doing asynchronous work inside a constructor instead of using a static async factory.`,
      `Mixing function-style parents with class children, or the other way around.`
    ],
    bestPractices: [
      `Name constructors with a capital first letter and put methods on the prototype or, better, write a class.`,
      `Create per-instance mutable state inside the constructor, never on the prototype.`,
      `Guard against missing new with new.target in function constructors, or use classes, which throw automatically.`,
      `Keep constructors cheap and synchronous; validate input and throw specific errors early.`,
      `Avoid return statements in constructors unless you are deliberately building a singleton or pool.`,
      `Extend the existing prototype instead of replacing it, so constructor stays correct.`,
      `Use static async factory methods when construction requires I/O.`
    ],
    prerequisites: [
      `You should know how to write functions and understand what this refers to in a method call.`,
      `A basic grasp of objects and properties is needed, including adding properties after creation.`,
      `It helps to have seen the idea of a prototype, though section 2 explains the parts you need.`
    ],
    summary: [
      `A constructor function is a normal function called with new; this refers to the object being built.`,
      `new creates an object, links it to Constructor.prototype, runs the function with this bound, and returns the object unless an object was returned.`,
      `Put shared methods on the prototype and per-instance state inside the constructor.`,
      `new.target is the constructor new was applied to, or undefined for plain calls; use it to guard or to build abstract classes.`,
      `Returning an object from a constructor replaces the instance; returning a primitive is ignored.`,
      `Arrow functions, methods, and async functions cannot be constructors.`,
      `Classes are syntax over the same mechanism, with stricter rules like mandatory new and strict mode.`
    ],
    reviewQuestions: [
      {
        question: `What are the steps the new operator performs?`,
        answer: `It creates an empty object, sets that object's prototype to Constructor.prototype, calls the constructor with this bound to the new object, and returns the object, unless the constructor returned a different object, in which case that object is returned.`
      },
      {
        question: `What happens if you call a constructor function without new?`,
        answer: `In strict mode this is undefined, so assigning to it throws a TypeError. In sloppy mode this is the global object, so properties leak onto it and the call returns undefined. Classes always throw if called without new.`,
        code: `function User(name) { 'use strict'; this.name = name; }
try { User('a'); } catch (e) { console.log(e.name); } // TypeError`
      },
      {
        question: `What does new.target do and when is it undefined?`,
        answer: `It holds the constructor that new was invoked on, which lets code detect new-style calls and discover the real subclass in inheritance chains. It is undefined when the function is called without new.`
      },
      {
        question: `What happens when a constructor returns a value?`,
        answer: `An object return value (including arrays and functions) replaces the instance. A primitive return value is ignored and the newly created object is returned.`,
        code: `function P() { this.a = 1; return { a: 2 }; }
console.log(new P().a); // 2`
      }
    ],
    faq: [
      {
        question: `What is the difference between a constructor function and a class in JavaScript?`,
        answer: `A class is syntax over a constructor function plus prototype methods. The differences are guard rails: classes must be called with new, run in strict mode, have non-enumerable methods, and support super and extends cleanly.`
      },
      {
        question: `Why do I get "is not a constructor" in JavaScript?`,
        answer: `You used new on something that cannot be constructed, such as an arrow function, a method shorthand, an async function, or a value that is not a function at all. Use a regular function or a class.`,
        code: `const make = () => ({});
try { new make(); } catch (e) { console.log(e.name); } // TypeError`
      },
      {
        question: `Can a JavaScript constructor return a value?`,
        answer: `Yes, but only returned objects matter: they replace the new instance. Returning a primitive has no effect. Most constructors do not return anything.`
      },
      {
        question: `Why should methods go on the prototype instead of inside the constructor?`,
        answer: `Methods on the prototype exist once and are shared by every instance, which saves memory. Methods created inside the constructor are new function objects for each instance.`
      }
    ],
    furtherReading: [
      { label: `MDN: new operator`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/new` },
      { label: `MDN: new.target`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/new.target` },
      { label: `MDN: Reflect.construct()`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Reflect/construct` },
      { label: `MDN: Inheritance and the prototype chain`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Inheritance_and_the_prototype_chain` }
    ],
    related: [
      { label: `Object methods and this`, path: `/javascript/v1/objects/object-methods` },
      { label: `Objects: the basics`, path: `/javascript/v1/objects/basics-objects` },
      { label: `Object references and copying`, path: `/javascript/v1/objects/object-references` }
    ],
    metaTitle: `JavaScript Constructor and new Operator | Learnbyte`,
    metaDescription: `Understand JavaScript constructor functions and the new operator: the steps new performs, new.target, return values, and how classes build on them.`,
    keywords: [`javascript constructor`, `new operator`, `new.target`, `constructor function`, `javascript prototype`, `javascript class constructor`],
    level: 'intermediate' as const,
    readTime: 14
  },
  'optional-chaining': {
    title: `JavaScript Optional Chaining (?.): Safe Property Access Explained`,
    subtitle: `Read deeply nested data without a wall of guards, and learn where the operator helps and where it hides bugs.`,
    introduction: [
      `Data coming from an API, a form, or a config file is rarely complete. The customer has no address, the station has no readings yet, the callback was never supplied. Reading customer.address.city on such data crashes with "TypeError: Cannot read properties of undefined (reading 'city')", and the old cure was a staircase of && checks that buried the real logic.`,
      `Optional chaining, written ?., is the modern fix. This lesson covers optional chaining in JavaScript in all three forms (property, bracket, and call), how short-circuiting really works, how to combine it with the nullish coalescing operator for defaults, and, just as important, when using it is a mistake because it swallows errors you wanted to see.`,
      `Every example uses small, invented data such as weather stations, price lists, and ticket carts, so you can paste each snippet into Node 14 or later and watch it behave.`
    ],
    sections: [
      {
        heading: `1. The basic operator: stop at null or undefined`,
        paragraphs: [
          `Writing a?.b means: if a is null or undefined, the whole expression evaluates to undefined; otherwise read b as usual. That is the entire idea. The operator checks only the value on its left, and only for those two "nothing here" values.`,
          `It does not check whether the property exists, and it does not catch other errors. If a is a number or a string, a?.b reads b normally, giving undefined for a missing property because that is what reading a missing property always did. The error you were avoiding, reading a property of null or undefined, is the only one it prevents.`,
          `You can chain it: order.customer?.address?.city checks customer, then address, and returns undefined as soon as one of them is nullish. Each ?. guards the step directly after it.`
        ],
        analogy: `A courier delivers to a flat on the third floor. If the building has no third floor, he does not pound on a wall; he stops, writes "not found" on the slip, and goes home. Optional chaining is that sensible stop.`,
        code: `const order = { customer: { address: { city: 'Pune' } } };
const empty = {};

console.log(order.customer?.address?.city);
console.log(empty.customer?.address?.city);`,
        output: `Prints "Pune" and then "undefined". The second chain stops at customer, which is undefined, and never touches address.`,
        mistakes: [
          `Believing ?. also handles empty strings, 0, or false. It only stops for null and undefined.`,
          `Putting ?. after every dot "to be safe". Each one claims that value may legitimately be missing, and too many of them stop telling the reader which ones matter.`,
          `Expecting it to prevent errors when a is an unusual object, such as a function missing a property you then call, which still fails.`
        ],
        subsections: [
          {
            heading: `1.1 The problem it replaces`,
            paragraphs: [
              `Before the operator, you wrote guards: student.profile && student.profile.name. That works but repeats the path, and it returns the falsy value you tested (null, 0, an empty string) instead of undefined, which causes subtle differences.`,
              `The example shows the error you are avoiding, the guard version, and the optional chaining version side by side. Notice the guard returns null while the chain returns undefined.`
            ],
            analogy: `Asking "is the door open?" before every single room versus walking down the corridor and politely stopping at the first closed door.`,
            code: `const student = { profile: null };

try {
  console.log(student.profile.name);            // Wrong way
} catch (err) {
  console.log(err.message);
}
console.log(student.profile?.name);             // Right way
console.log(student.profile && student.profile.name);  // old guard`,
            output: `Prints "Cannot read properties of null (reading 'name')", then undefined, then null. The old guard returns the null it tested; the chain returns undefined.`,
            note: `Different engines word the TypeError differently; older Node versions say "Cannot read property 'name' of null".`
          },
          {
            heading: `1.2 Only null and undefined count as missing`,
            paragraphs: [
              `Falsy is not the same as nullish. 0, an empty string, false, and NaN are all falsy, but they are real values, and ?. continues past them. That is the main difference from the && guard, which stops on any falsy value.`,
              `This behaviour makes optional chaining safe on data where 0 or '' are meaningful, such as a discount of zero or an empty coupon code.`
            ],
            analogy: `An empty shopping bag is still a bag: you can look inside it. Only "no bag at all" should stop you.`,
            code: `const cart = { discount: 0, coupon: '' };

console.log(cart.discount?.toFixed(1));
console.log(cart.coupon?.length);
console.log(null?.size, undefined?.size);`,
            output: `Prints "0.0", then 0, then "undefined undefined". The zero and the empty string were treated as real values; null and undefined stopped the chain.`,
            note: `If you wanted to stop on every falsy value, optional chaining is the wrong tool; write an explicit if.`
          }
        ]
      },
      {
        heading: `2. The three forms: ?., ?.[], and ?.()`,
        paragraphs: [
          `Optional chaining comes in three shapes. a?.b reads a property. a?.[expr] reads a property by a computed key, which is how you safely index arrays and dynamic keys. a?.(args) calls a function only if it is not nullish, which is the clean way to invoke optional callbacks.`,
          `All three follow the same rule. The thing on the left of the question mark is tested once. If it is nullish, the expression gives undefined, otherwise evaluation continues. For ?.() the thing tested is the function value, so obj.method?.() asks whether method exists, not whether obj exists.`,
          `Note the syntax: the dot is part of the operator in ?.[ and ?.( too. a?[0] is not valid, because the engine would confuse it with a conditional expression; that is why you see the odd-looking ?.[ and ?.( forms.`
        ],
        analogy: `Three ways of asking a hotel receptionist: "is there a room 12?" (property), "what is behind the door numbered whatever I tell you?" (computed key), and "if you have a bell, please ring it" (call).`,
        code: `const weather = {
  stations: [{ name: 'North', readings: { temp: 21 } }],
  format(v) { return v + 'C'; }
};

console.log(weather.stations?.[0]?.name);
console.log(weather.stations?.[3]?.name);
console.log(weather.format?.(21));
console.log(weather.report?.(21));`,
        output: `Prints "North", then undefined, then "21C", then undefined. Missing index and missing method both yield undefined instead of an error.`,
        diagram: `a?.b       property
a?.[key]   computed property / array index
a?.(args)  optional call

all three:  nullish on the left  ->  whole chain = undefined`,
        mistakes: [
          `Writing a?[0] or a?(x). Those are syntax errors; the dot stays: a?.[0] and a?.(x).`,
          `Using fn?.() to guard against a value that is present but not a function. A number or string there still throws "TypeError: fn is not a function".`,
          `Reading an array element with arr?.[0] when arr is guaranteed to exist but may be empty. Indexing an empty array already gives undefined; the ?. is noise.`
        ],
        subsections: [
          {
            heading: `2.1 Bracket form for dynamic keys and array positions`,
            paragraphs: [
              `The bracket form is for computed keys and array indexes, such as prices[item]?.[size]. The first lookup may give undefined for an unknown item; the second would then crash without the ?.. Using ?.[] on the second hop keeps lookups safe even with user-typed keys.`,
              `Combined with ?? it makes a very compact "lookup with fallback", as in the price table below. It is also the usual replacement for patterns like data && data[0] && data[0].name.`
            ],
            analogy: `A restaurant price board: first find the dish on the board, then look up the size. If the dish is not on the board, there is no size to look up.`,
            code: `const prices = { tea: { small: 2, large: 3 } };

function price(item, size) {
  return prices[item]?.[size] ?? 'n/a';
}

console.log(price('tea', 'large'));
console.log(price('coffee', 'small'));
console.log(price('tea', 'xl'));`,
            output: `Prints 3, then "n/a", then "n/a". Both an unknown dish and an unknown size fall through to the default.`,
            note: `User-controlled keys like "constructor" or "__proto__" can reach inherited properties; use Object.hasOwn or a Map for untrusted keys.`
          },
          {
            heading: `2.2 Optional calls for callbacks and hooks`,
            paragraphs: [
              `Many APIs accept optional callbacks: onStart, onDone, onError. Inside, you used to write if (options.onDone) options.onDone(result). With the call form it becomes options.onDone?.(result), one expression and clearer intent.`,
              `Keep its limit in mind. It only checks for null and undefined. If a caller accidentally passes the string 'off' as a callback, the call still throws. That is fine; it is a caller bug that deserves to be loud.`
            ],
            analogy: `A fire alarm panel with an optional sprinkler connection: if it is wired, trigger it; if the building has none, carry on. If somebody wired a lamp to the sprinkler socket, you want to know.`,
            code: `function runHooks(options) {
  options.onStart?.();
  options.onDone?.('ok');
}
runHooks({ onDone: result => console.log('done', result) });

const bad = { cb: 5 };
try {
  bad.cb?.();
} catch (err) {
  console.log(err.message);
}`,
            output: `Prints "done ok" and then "bad.cb is not a function". Missing hooks are skipped; a wrong type is still an error.`,
            note: `onStart was undefined, so options.onStart?.() skipped the call without evaluating any arguments.`
          }
        ]
      },
      {
        heading: `3. Short-circuiting: what gets skipped`,
        paragraphs: [
          `Optional chaining short-circuits. When the left side is nullish, the engine stops evaluating the rest of that chain: later property reads, later calls, and even the arguments of a call are not evaluated. That is why obj.a?.b.c.d does not need a ?. on every dot after the first one; once a is nullish, the whole tail is skipped.`,
          `The skipped part is the "chain" only. Its boundaries are the grouping parentheses and the end of the member and call expression. Whatever follows outside the chain, such as an operator or an assignment, runs normally on the resulting undefined.`,
          `Internally the specification treats the optional chain as a special node. If the guard fails it jumps to the end of the chain and produces undefined; otherwise it continues as ordinary member access. Nothing about the objects themselves changes.`
        ],
        analogy: `A tour guide who finds the first museum room locked and skips the whole wing behind it, not just that one room.`,
        code: `let calls = 0;
const side = () => { calls++; return 'x'; };

const user = null;
console.log(user?.[side()], calls);

const obj = { a: null };
console.log(obj.a?.b.c.d);
console.log(obj.a?.b.c.d.e());`,
        output: `Prints "undefined 0", then undefined, then undefined. The side() call never ran, and no error happened further down the chain.`,
        mistakes: [
          `Relying on a function argument being evaluated inside a short-circuited call, such as obj.save?.(log()). If save is missing, log() never runs.`,
          `Adding ?. on every dot in the tail of a chain. Only the dot after the possibly-missing value needs it.`,
          `Assuming short-circuiting protects expressions outside the chain, like (obj.a?.b).c.`
        ],
        subsections: [
          {
            heading: `3.1 Where the chain ends: parentheses break it`,
            paragraphs: [
              `If you wrap part of a chain in parentheses, the short-circuit ends at the closing parenthesis. The grouped expression evaluates to undefined, and the next dot then works on undefined, which crashes.`,
              `This is a classic cause of "I used optional chaining and it still threw". Look for parentheses, or for the chain being split into temporary variables.`
            ],
            analogy: `A fence around part of the garden: the gate guard inside only controls that section, and walking out the other side puts you in front of a different locked door.`,
            code: `const box = { inner: null };

console.log(box.inner?.size.width);

try {
  console.log((box.inner?.size).width);
} catch (err) {
  console.log(err.message);
}`,
            output: `Prints undefined, then "Cannot read properties of undefined (reading 'width')". The parenthesised version stops the short-circuit early.`,
            note: `The same applies if you assign the first half to a variable: const size = box.inner?.size; size.width throws.`
          },
          {
            heading: `3.2 delete works, assignment does not`,
            paragraphs: [
              `You can use delete with an optional chain: delete reg.user?.temp removes the property if user exists and quietly does nothing otherwise. That is one of the few places where optional chaining appears in a statement rather than a value.`,
              `You cannot assign through an optional chain. reg.ghost?.name = 'x' is a SyntaxError (Invalid left-hand side in assignment), because there would be no object to write to if the chain short-circuited. Create the intermediate object explicitly instead.`
            ],
            analogy: `You can ask a clerk to throw away a document if the folder exists, but you cannot ask him to write on a page in a folder that might not exist.`,
            code: `const reg = { user: { temp: 1 } };
delete reg.user?.temp;
delete reg.ghost?.temp;
console.log(reg);

try {
  new Function('a', 'a?.b = 1');
} catch (err) {
  console.log(err.name);
}`,
            output: `Prints "{ user: {} }" and then "SyntaxError". The delete calls were safe; the assignment was rejected before it could run.`,
            note: `To set a nested value safely, ensure the parent first: reg.ghost ??= {}; reg.ghost.name = 'x'.`
          }
        ]
      },
      {
        heading: `4. Pairing optional chaining with ?? for defaults`,
        paragraphs: [
          `Optional chaining gives you undefined when something is missing. Usually you do not want undefined to travel further; you want a default. The nullish coalescing operator ?? returns its right side only when the left side is null or undefined. Together they form the idiom: a?.b?.c ?? defaultValue.`,
          `The choice of ?? over || matters. || replaces every falsy value, so a font size of 0 or an empty string you meant to keep will be thrown away. ?? only replaces missing values. The same logic as with ?. applies: it treats only null and undefined as missing.`,
          `You can also use ??= (logical nullish assignment) to fill in a missing property without touching an existing one, such as cfg.retries ??= 3. All three operators together replace most hand-written existence checks in modern code.`
        ],
        analogy: `A form with a default value in pencil: if the field is left entirely blank, the pencil value applies; if the user wrote 0, that is their answer and it stays.`,
        code: `const settings = { theme: { fontSize: 0 }, lang: '' };

console.log(settings.theme?.fontSize ?? 16, settings.theme?.fontSize || 16);
console.log(settings.lang?.length ?? -1, settings.layout?.columns ?? 3);`,
        output: `Prints "0 16" and "0 3". The ?? kept the legitimate zero; || replaced it with 16.`,
        mistakes: [
          `Using || for defaults where 0, '', or false are valid. A volume of 0 silently becomes the default volume.`,
          `Mixing ?? with && or || without parentheses. The language refuses: "SyntaxError: Unexpected token '??'" or similar. Wrap each side in parentheses.`,
          `Providing a default that hides a missing required value, for example email ?? '', which turns "not provided" into a valid empty string.`
        ],
        subsections: [
          {
            heading: `4.1 Defaults when processing API responses`,
            paragraphs: [
              `Real responses nest arrays inside objects, with missing pieces that the contract says "might be absent". A typical read looks like response.data?.items?.map(...). If data is absent the whole expression is undefined, which you can default to an empty array with ??.`,
              `It is worth deciding where in the pipeline missing data is acceptable. Normalise it once near the boundary, then pass clean data onward, instead of scattering ?. everywhere downstream.`
            ],
            analogy: `A customs desk that fills in "none declared" on a form once at the border, instead of every office inside the country asking again.`,
            code: `const response = {
  data: { items: [{ title: 'Sleeve', tags: ['a', 'b'] }, {}] }
};

const titles = response.data?.items?.map(item => item.title ?? 'untitled');
const firstTag = response.data?.items?.[1]?.tags?.[0] ?? 'none';
console.log(titles, firstTag);`,
            output: `Prints "[ 'Sleeve', 'untitled' ] none". The second item has no title and no tags, and both gaps were handled.`,
            note: `Note that .map is called through ?., so if items were missing the whole expression would give undefined, not an empty array. Add ?? [] if you need a list.`
          },
          {
            heading: `4.2 Maps, lookups and ??=`,
            paragraphs: [
              `Map.prototype.get returns undefined for a missing key, so map.get(key)?.field ?? fallback is a natural pairing. It is the standard way to read one field of an optional record.`,
              `The assignment form ??= fills a missing value only. It is handy for configuration objects: the first assignment sets the property, and later ones leave it alone. Unlike obj.x = obj.x || 3 it will not overwrite a legitimate 0 or empty string.`
            ],
            analogy: `A stockroom clerk who answers "twelve pens" if the shelf exists and "zero" if there is no shelf for that item.`,
            code: `const stock = new Map([['pen', { qty: 12 }]]);
const qty = name => stock.get(name)?.qty ?? 0;
console.log(qty('pen'), qty('ink'));

const cfg = {};
cfg.retries ??= 3;
cfg.retries ??= 5;      // already set: untouched
console.log(cfg.retries);`,
            output: `Prints "12 0" and then 3. The second ??= did not overwrite the first value.`,
            note: `??= short-circuits too: the right-hand side is only evaluated when the left is nullish.`
          }
        ]
      },
      {
        heading: `5. Overuse, hidden bugs, and how it behaves internally`,
        paragraphs: [
          `Optional chaining makes code more tolerant, which is not always what you want. If a field is required and you read it with ?., a typo or a broken API contract produces undefined and the program carries on, producing a wrong result far from the cause. Crashing at the first read of something that must exist is a feature.`,
          `A useful test: if the value is missing, is that a legitimate state or a bug? Use ?. for legitimate states (optional profile data, optional callbacks, partially loaded data). Do not use it for values your own code is supposed to have created. Too many question marks hide the places where data genuinely may be absent.`,
          `On cost: ?. compiles to a simple null-and-undefined check and runs about as fast as the manual guard. The one real behavioural difference is that the left operand is evaluated once, so side effects and getters run once. For older runtimes, bundlers transpile it into ternaries; check your build target if you ship to very old browsers.`
        ],
        analogy: `A smoke detector that never beeps. The house is quieter, but when something is wrong you find out much later and at greater cost.`,
        code: `function totalPrice(cart) {
  return cart?.items?.reduce((sum, i) => sum + i.price, 0) ?? 0;
}

console.log(totalPrice({ items: [{ price: 5 }, { price: 7 }] }));
console.log(totalPrice(undefined));
console.log(totalPrice({ itms: [{ price: 5 }] }));   // typo in the key`,
        output: `Prints 12, then 0, then 0. The last call has a typo in the property name, and the total is silently reported as zero.`,
        mistakes: [
          `Using ?. on a property that your own code always sets, so a real bug returns undefined instead of crashing.`,
          `Hiding missing required config behind ?? 'default' and shipping with the wrong value.`,
          `Using ?. in an if condition and treating "undefined" as "false" without thinking about whether the value could legitimately be false.`
        ],
        subsections: [
          {
            heading: `5.1 Required data should fail loudly`,
            paragraphs: [
              `When a value is required, check it explicitly at the boundary, and throw a descriptive error naming the missing field. Optional chaining is still useful inside the check, to walk a path without crashing, but the decision to throw is yours.`,
              `Validation libraries do this for entire payloads, and TypeScript's strictNullChecks pushes you towards deciding which fields are optional. In plain JavaScript a small helper like the one below is enough.`
            ],
            analogy: `A pilot's checklist: if the fuel gauge reads blank you stop and investigate; you do not assume zero and take off.`,
            code: `function requireField(obj, path) {
  const value = path.split('.').reduce((o, key) => o?.[key], obj);
  if (value === undefined) throw new Error('Missing field: ' + path);
  return value;
}

const payload = { user: { id: 7 } };
console.log(requireField(payload, 'user.id'));
try {
  requireField(payload, 'user.email');
} catch (err) {
  console.log(err.message);
}`,
            output: `Prints 7 and then "Missing field: user.email". The path walk is safe; the missing value is reported clearly.`,
            note: `The error message names the path, so the log line tells you which field to look at.`
          },
          {
            heading: `5.2 Evaluated once: a difference from manual guards`,
            paragraphs: [
              `holder.node && holder.node.id reads holder.node twice. If node is a getter, it runs twice; if it has side effects or is expensive, that is a bug. holder.node?.id reads it once and reuses the result. The language specification guarantees this, which makes optional chaining safer with getters, function results, and DOM lookups.`,
              `The same single-evaluation rule applies to calls: getUser()?.name calls getUser exactly once. With the manual pattern you would need a temporary variable.`
            ],
            analogy: `Asking a receptionist once and remembering the answer, versus phoning the front desk twice for the same piece of information.`,
            code: `let reads = 0;
const holder = {
  get node() {
    reads++;
    return { id: 9 };
  }
};

console.log(holder.node?.id, reads);

reads = 0;
console.log(holder.node && holder.node.id, reads);`,
            output: `Prints "9 1" and then "9 2". The optional chain evaluated the getter once, the manual guard twice.`,
            note: `A tiny quirk: document.all is nullish for ?. purposes in browsers, a legacy exception you will almost never meet.`
          }
        ]
      }
    ],
    challenge: `Write a function get(obj, path, fallback) that reads a dotted path such as 'user.tags.0' from any object and returns fallback when any step is missing (null or undefined). It must keep legitimate falsy values: a value of 0 or an empty string must be returned, not replaced by the fallback. Test it with a missing path, a present array index, and a zero.`,
    solution: `function get(obj, path, fallback) {
  const value = path.split('.').reduce((current, key) => current?.[key], obj);
  return value ?? fallback;
}

const data = { user: { tags: ['a'], visits: 0 } };
console.log(get(data, 'user.tags.0'));
console.log(get(data, 'user.name', 'anon'));
console.log(get(data, 'user.visits', 99));
console.log(get(data, 'x.y.z', 0));
// Output: a / anon / 0 / 0`,
    miniProject: {
      title: `Weather station report formatter`,
      description: [
        `A network of weather stations sends records of uneven quality: some have no location, some have no readings, and only a few have an alert function. You will write a formatter that prints one line per station without crashing and without hiding the genuinely wrong record.`,
        `The code uses ?., ?.[], and ?.() together with ??, and shows where a type check is still the better choice.`
      ],
      code: `const stations = [
  { id: 'N1', location: { city: 'Oslo' }, readings: [{ temp: 4 }, { temp: 6 }],
    alert(msg) { return 'N1 alert: ' + msg; } },
  { id: 'S2', location: null, readings: [] },
  { id: 'E3', readings: [{ temp: null }], alert: 'off' }
];

function describe(station) {
  const city = station.location?.city ?? 'unknown city';
  const latest = station.readings?.at(-1)?.temp ?? 'no data';
  // 'off' is a string, not a function: ?.() would throw, so check the type
  const alertText = typeof station.alert === 'function'
    ? station.alert?.('check')
    : undefined;
  return station.id + ' | ' + city + ' | ' + latest + ' | ' + (alertText ?? 'no alert');
}

stations.forEach(s => console.log(describe(s)));`,
      output: `Prints three lines: "N1 | Oslo | 6 | N1 alert: check", "S2 | unknown city | no data | no alert", and "E3 | unknown city | no data | no alert".`
    },
    commonMistakes: [
      `Using ?. everywhere, including on values your own code guarantees, so real bugs turn into silent undefined results.`,
      `Expecting ?. to stop on 0, an empty string, or false; it only stops on null and undefined.`,
      `Using || instead of ?? for defaults and losing legitimate falsy values.`,
      `Writing a?[0] or a?(x) without the dot after the question mark.`,
      `Breaking the chain with parentheses or temporary variables and then being surprised by a TypeError.`,
      `Trying to assign through an optional chain, which is a SyntaxError.`,
      `Calling fn?.() on a value that is present but not callable, and expecting it to be skipped.`
    ],
    bestPractices: [
      `Use ?. only where missing data is a legitimate state; let required data fail loudly.`,
      `Put ?. only after the value that may be missing, not on every dot of the chain.`,
      `Prefer ?? over || for defaults, so 0, '', and false survive.`,
      `Normalise incoming data once at the boundary instead of sprinkling ?. through every function.`,
      `Use options.callback?.() for optional callbacks, but keep the type check for untrusted input.`,
      `Throw descriptive errors for required fields instead of defaulting them away.`,
      `Check your build target; older browsers need a transpiler for ?. and ??.`
    ],
    prerequisites: [
      `You should be comfortable reading and writing object properties with dot and bracket notation.`,
      `You should know the difference between null and undefined and have seen the TypeError that comes from reading a property of either.`,
      `Knowing the basics of arrow functions and array methods helps with the examples.`
    ],
    summary: [
      `a?.b returns undefined if a is null or undefined; otherwise it reads b normally.`,
      `The three forms are a?.b, a?.[key], and a?.(args); the dot stays in all of them.`,
      `Only null and undefined stop the chain; 0, '', false, and NaN are treated as real values.`,
      `When the guard trips, the rest of the chain, including call arguments, is skipped; parentheses end the chain.`,
      `You can delete through an optional chain but cannot assign through one.`,
      `Pair ?. with ?? and ??= to supply defaults without discarding legitimate falsy values.`,
      `Overuse hides bugs: do not use ?. on data your code is supposed to have created.`,
      `The left operand is evaluated once, which makes the operator safer than manual && guards with getters and calls.`
    ],
    reviewQuestions: [
      {
        question: `What does optional chaining do, and which values does it treat as missing?`,
        answer: `It short-circuits and returns undefined when the value before ?. is null or undefined. Other falsy values such as 0, '', false, and NaN are not treated as missing.`,
        code: `const cart = { total: 0 };
console.log(cart.total?.toFixed(2)); // "0.00"
console.log(cart.coupon?.code);      // undefined`
      },
      {
        question: `What is the difference between ?. and &&-based guards?`,
        answer: `&& stops on any falsy value and returns that value, and it repeats the path expression. ?. stops only for null and undefined, always yields undefined when stopping, and evaluates the left operand once.`
      },
      {
        question: `Why might (a?.b).c throw even though a?.b.c does not?`,
        answer: `Short-circuiting applies to the whole unparenthesised chain. Parentheses end the chain, so (a?.b) evaluates to undefined when a is nullish and then .c is read from undefined, which throws.`,
        code: `const a = null;
console.log(a?.b.c);          // undefined
try { (a?.b).c; } catch (e) { console.log(e.name); } // TypeError`
      },
      {
        question: `When should you avoid optional chaining?`,
        answer: `When the value is required and its absence is a bug. Using ?. there turns a loud crash into silent wrong output. Validate required data explicitly and throw a clear error.`
      }
    ],
    faq: [
      {
        question: `How do I check if a nested property exists in JavaScript?`,
        answer: `Read it with optional chaining and compare to undefined: obj.a?.b?.c !== undefined. If the value may legitimately be undefined, use the in operator or Object.hasOwn on the parent object instead.`,
        code: `const config = { db: { port: 5432 } };
console.log(config.db?.port !== undefined); // true`
      },
      {
        question: `What is the difference between ?? and || in JavaScript?`,
        answer: `|| returns the right side for any falsy left side. ?? returns the right side only if the left side is null or undefined, so it keeps 0, an empty string, and false.`
      },
      {
        question: `Does optional chaining work with function calls and arrays?`,
        answer: `Yes. Use fn?.() to call an optional function and arr?.[index] for optional arrays or computed keys.`,
        code: `const hooks = {};
hooks.onSave?.();                // skipped
console.log(hooks.items?.[0]);   // undefined`
      },
      {
        question: `Which browsers and Node versions support optional chaining?`,
        answer: `All current browsers and Node.js 14 or newer support it natively. For older targets, build tools such as TypeScript or Babel compile it to equivalent guards.`
      }
    ],
    furtherReading: [
      { label: `MDN: Optional chaining (?.)`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Optional_chaining` },
      { label: `MDN: Nullish coalescing operator (??)`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Nullish_coalescing` },
      { label: `MDN: Logical nullish assignment (??=)`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Nullish_coalescing_assignment` },
      { label: `ECMAScript specification`, url: `https://tc39.es/ecma262/` }
    ],
    related: [
      { label: `Objects: the basics`, path: `/javascript/v1/objects/basics-objects` },
      { label: `Object methods and this`, path: `/javascript/v1/objects/object-methods` },
      { label: `Object to primitive conversion`, path: `/javascript/v1/objects/primitive-conversion` }
    ],
    metaTitle: `JavaScript Optional Chaining (?.) Explained | Learnbyte`,
    metaDescription: `Learn JavaScript optional chaining (?.): safe property access, ?.[] and ?.() forms, short-circuiting, pairing with ?? defaults, and the pitfalls to avoid.`,
    keywords: [`javascript optional chaining`, `optional chaining operator`, `nullish coalescing`, `safe property access`, `short-circuiting`, `cannot read properties of undefined`],
    level: 'beginner',
    readTime: 15
  },
  'primitive-conversion': {
    title: `JavaScript Object to Primitive Conversion: Symbol.toPrimitive, valueOf and toString`,
    subtitle: `Find out why an object turns into "[object Object]" or NaN, and how to control exactly what it becomes.`,
    introduction: [
      `You add two objects and get a string that says [object Object]. You multiply an object by two and get NaN. You subtract two dates and get a clean number of milliseconds, yet adding them gives a long text. None of this is random. It is object to primitive conversion, a small set of rules the engine runs whenever an object is used where a string, number, or other primitive is expected.`,
      `This lesson explains those rules in the order the engine applies them: the three type hints (string, number, default), the legacy toString and valueOf methods, and the modern Symbol.toPrimitive that overrides both. You will learn how to give your own classes sensible behaviour in templates, sorting, comparisons, and arithmetic, and why Date behaves differently from everything else.`,
      `The practical payoff is predictable output. Once you know which hint an operator sends, you can design a Money, Duration, or Temperature class that behaves well everywhere, and you can explain the odd results that show up in interviews.`
    ],
    sections: [
      {
        heading: `1. Why objects get converted, and what you get by default`,
        paragraphs: [
          `Many operations only know how to work with primitives. The + operator needs numbers or strings. A property key must be a string or symbol. A template literal wants text. When you hand one of these operations an object, the engine first converts the object into a primitive and then continues with that primitive.`,
          `With a plain object the result is rarely useful. The default conversion gives the string "[object Object]" for ordinary objects, a comma-joined list for arrays, and the readable text of the function for functions. If a numeric result is needed, that string is then converted to a number, and "[object Object]" is not a number, which is where NaN comes from.`,
          `Conversion never produces an object. The result of the whole process must be a primitive, and the process fails with a TypeError if it cannot find one. Also remember that conversion is automatic: you do not call it; the operator calls it for you, which is why the surprising results feel like they come from nowhere.`
        ],
        analogy: `A vending machine that only accepts coins. If you offer a wallet, someone has to decide which coin to take out of it. The rules for choosing that coin are exactly what this lesson covers.`,
        code: `const ticket = { id: 7 };

console.log(String(ticket));
console.log(ticket + '!');
console.log(ticket * 2);
console.log([1, 2] + [3]);`,
        output: `Prints "[object Object]", then "[object Object]!", then NaN, then "1,23". Arrays turn into comma-joined text, so adding two arrays concatenates their text forms.`,
        mistakes: [
          `Logging an object with string concatenation, such as 'Order: ' + order, and getting "Order: [object Object]". Use JSON.stringify, console.log with the object as a separate argument, or define toString.`,
          `Assuming an object coerces to true or false based on its contents. Every object is truthy, including empty objects and empty arrays.`,
          `Calling arithmetic on objects expecting the engine to find a number inside them. It will not unless you tell it how.`
        ],
        subsections: [
          {
            heading: `1.1 Where conversion happens without you asking`,
            paragraphs: [
              `Conversion fires in more places than the plus sign. Using an object as a property key converts it to a string. Sorting without a comparator converts elements to strings. Comparing with <, >, <= or >= converts objects to primitives. Template literals, String(), Number(), join(), and many built-ins do the same.`,
              `The classic accident is using an object as a key in a plain object: bag[key] = 1 stores the value under "[object Object]", so every object key collides. A Map keyed by the object itself is the right tool.`
            ],
            analogy: `Every form at a government office wants plain text in each box. If you hand over a folder instead of text, a clerk will summarise it into a single line, usually a useless one.`,
            code: `const key = { name: 'k' };
const bag = {};
bag[key] = 1;

console.log(Object.keys(bag));
console.log([10, 9, 1].sort());
console.log([] + {}, [2] * [3]);`,
            output: `Prints "[ '[object Object]' ]", then "[ 1, 10, 9 ]", then "[object Object] 6". The default sort compares text, so 10 comes before 9, and [2] * [3] works because each one-element array converts to a numeric-looking string.`,
            note: `Use new Map() when objects must be keys, and always pass a comparator to sort for numbers.`
          },
          {
            heading: `1.2 Objects are always truthy, and wrappers are objects`,
            paragraphs: [
              `Boolean conversion does not call any of the methods in this lesson. Every object, even a wrapper like new Number(0), converts to true. Only the primitive falsy values (false, 0, -0, 0n, '', null, undefined, NaN) are false.`,
              `Wrapper objects created with new Number, new String, or new Boolean are the confusing case. They look like primitives when printed, but they are objects: typeof says "object", === with the primitive is false, while == converts the wrapper and finds equality.`
            ],
            analogy: `A gift-wrapped coin is still a coin inside, but you cannot put the wrapped gift in a vending machine until someone unwraps it.`,
            code: `const empty = {};
const zero = new Number(0);

console.log(Boolean(empty), Boolean(zero));
console.log(zero == 0, zero === 0);
console.log(typeof zero, typeof zero.valueOf());`,
            output: `Prints "true true", then "true false", then "object number". The wrapper is truthy even though it contains 0.`,
            note: `Avoid new Number, new String, and new Boolean. Use the plain functions Number(x), String(x), Boolean(x) when you need conversion.`
          }
        ]
      },
      {
        heading: `2. The conversion algorithm: hints and method order`,
        paragraphs: [
          `The engine runs an abstract operation called ToPrimitive. It receives the object and a hint, one of "string", "number", or "default". The hint says what kind of primitive the caller prefers. The algorithm tries, in order: an object's [Symbol.toPrimitive] method, if it has one; otherwise, for hint "string" it tries toString and then valueOf; for "number" and "default" it tries valueOf and then toString. The first call that returns a primitive wins, and if neither does, a TypeError is thrown.`,
          `Plain objects and arrays do not have a toPrimitive method. Their valueOf returns the object itself, which is not a primitive, so the algorithm moves on to toString. That is why plain objects "turn into strings" no matter which hint is used. It is not that they prefer strings; their valueOf just has nothing useful to give.`,
          `The hint comes from the operator, not from your object. String(x), template literals, and property keys send "string". Unary +, Number(x), subtraction, multiplication, and relational comparisons send "number". The binary + and the == operator send "default", because they cannot tell whether you want text or a number yet. For ordinary objects "default" behaves like "number"; Date is the one built-in that treats it as "string".`
        ],
        analogy: `A bank teller with two ways to read a cheque. For a "write the amount in words" request she reads the words field first, for a "number" request she reads the digits field first. If the first field is blank, she checks the other.`,
        code: `const stop = {
  toString() { console.log('toString'); return 'stop'; },
  valueOf() { console.log('valueOf'); return 5; }
};

console.log(String(stop));
console.log(stop * 2);
console.log(stop + 1);`,
        output: `Prints these lines in order: toString, stop, valueOf, 10, valueOf, 6. The string hint called toString first; the number and default hints called valueOf first.`,
        diagram: `hint "string":    toString()  ->  valueOf()
hint "number":    valueOf()   ->  toString()
hint "default":   valueOf()   ->  toString()   (Date: toString first)
if [Symbol.toPrimitive] exists it replaces all of the above`,
        mistakes: [
          `Returning an object from toString or valueOf. The method is skipped, and if no method gives a primitive you get "TypeError: Cannot convert object to primitive value".`,
          `Defining only valueOf and being surprised that template literals still show "[object Object]". Templates send the string hint, which calls the default toString first, so define toString too or use Symbol.toPrimitive.`,
          `Forgetting that + uses the default hint, so a class with a numeric valueOf and a text toString adds numerically when you expected text.`
        ],
        subsections: [
          {
            heading: `2.1 Why plain objects end up as "[object Object]"`,
            paragraphs: [
              `Object.prototype.valueOf returns the object itself. Object.prototype.toString returns "[object Object]" (or "[object Array]" and so on based on an internal tag). Since the first method returns a non-primitive, the algorithm falls back to the second one every time.`,
              `You can see this directly by calling the methods by hand. It also explains why adding a number to an object gives a string: the object becomes "[object Object]", and string plus number concatenates.`
            ],
            analogy: `Ask someone for their phone number and they hand you their entire address book. You ignore it and read their business card instead, which says "a person".`,
            code: `const o = {};

console.log(o.valueOf() === o, o.toString());
console.log(o + 1);
console.log(Object.prototype.toString.call([]));`,
            output: `Prints "true [object Object]", then "[object Object]1", then "[object Array]". The last line shows the internal tag that toString reports.`,
            note: `Object.prototype.toString.call(value) is an old trick for detecting built-in types such as Array, Date, and Null.`
          },
          {
            heading: `2.2 Spying on the hint with Symbol.toPrimitive`,
            paragraphs: [
              `The simplest way to learn which hint each operator sends is to write an object that records it. A method keyed by Symbol.toPrimitive receives the hint as its only argument. Each statement below triggers one conversion, and the array shows them in order.`,
              `Two entries are worth memorising: the comparison with > sends "number", while == and binary + send "default". Using an object as a property key sends "string".`
            ],
            analogy: `A receptionist who writes down which department each visitor asked for, so at the end of the day you can see the pattern.`,
            code: `const hints = [];
const probe = {
  [Symbol.toPrimitive](hint) {
    hints.push(hint);
    return 1;
  }
};

String(probe);
+probe;
probe + 1;
probe == 1;
probe > 0;
const holder = {};
holder[probe];
console.log(hints);`,
            output: `Prints [ 'string', 'number', 'default', 'default', 'number', 'string' ]. Order matches the statements: String, unary plus, plus, equals, greater-than, property key.`,
            note: `Math.max(probe) and subtraction also send "number", and template literals send "string".`
          }
        ]
      },
      {
        heading: `3. Symbol.toPrimitive: one method to control everything`,
        paragraphs: [
          `Symbol.toPrimitive is a well-known symbol. If an object has a method stored under that key, the conversion algorithm calls it first with the hint and uses its result, and ignores toString and valueOf completely. It is the modern way to define conversions, because one method can answer differently for each hint without a hidden priority between two separate methods.`,
          `The method must return a primitive. Returning an object throws a TypeError, as does returning nothing that is a primitive for the operation you attempted. Inside the method, this is the object being converted, so you can read any of its fields. A common shape is a switch or if chain on hint, returning the amount as a number for "number" and "default", and a formatted string for "string".`,
          `Design tip: if your class behaves like a quantity (money, length, time), return the numeric value for "number" and "default", and a formatted string only for "string". Then sorting, summing, and comparing work, while String(x) and template literals look good.`
        ],
        analogy: `A multilingual guide at a station: ask in the "text" language and she reads the sign aloud, ask in the "numbers" language and she gives the platform number. One person, one rulebook, different answers.`,
        code: `const price = {
  amount: 19.5,
  currency: 'EUR',
  [Symbol.toPrimitive](hint) {
    if (hint === 'string') return this.amount.toFixed(2) + ' ' + this.currency;
    return this.amount;      // 'number' and 'default'
  }
};

console.log(String(price));
console.log(price * 2);
console.log(price + 1);
console.log(price > 10);`,
        output: `Prints "19.50 EUR", then 39, then 20.5, then true. The same object produced text for String and numbers for arithmetic and comparison.`,
        mistakes: [
          `Returning an object from [Symbol.toPrimitive]. You get "TypeError: Cannot convert object to primitive value".`,
          `Writing the method as toPrimitive instead of [Symbol.toPrimitive]. The engine ignores a method with a plain string name.`,
          `Using an arrow function for the method and then reading this, which is not the object.`
        ],
        subsections: [
          {
            heading: `3.1 What happens if you return an object`,
            paragraphs: [
              `The result of toPrimitive is checked. If it is not a primitive the engine throws immediately, without falling back to valueOf or toString. That is different from valueOf and toString, where a non-primitive result just means "try the next method".`,
              `Catch this in tests by calling String(obj) and Number(obj) on every class you add the method to.`
            ],
            analogy: `A clerk asked for a number who returns a folder: the supervisor does not search for a number inside the folder, she just rejects it.`,
            code: `const bad = {
  [Symbol.toPrimitive]() {
    return {};              // not a primitive
  }
};

try {
  +bad;
} catch (err) {
  console.log(err.name + ': ' + err.message);
}`,
            output: `Prints "TypeError: Cannot convert object to primitive value".`,
            note: `The same error appears for Object.create(null) objects, which have no toString or valueOf at all.`
          },
          {
            heading: `3.2 A class that sorts, maxes, and prints correctly`,
            paragraphs: [
              `Because "number" is the hint for subtraction and Math.max, a class with Symbol.toPrimitive can be sorted with (a, b) => a - b and fed straight into Math.max(...items). Array.prototype.map(String) uses the string hint to display them.`,
              `Without the method you would need a comparator that reads a field by hand everywhere. With it, the class works in generic code written by someone who never heard of your class.`
            ],
            analogy: `A thermometer that shows a number for the weather chart and a nicely formatted label for the display board, depending on who looks at it.`,
            code: `class Celsius {
  constructor(degrees) { this.degrees = degrees; }
  [Symbol.toPrimitive](hint) {
    return hint === 'string' ? this.degrees + ' C' : this.degrees;
  }
}

const temps = [new Celsius(30), new Celsius(5), new Celsius(18)];
temps.sort((a, b) => a - b);
console.log(temps.map(String).join(', '), Math.max(...temps));`,
            output: `Prints "5 C, 18 C, 30 C 30". The array is sorted numerically, shown as text, and Math.max returned 30.`,
            note: `The comparator a - b relies on the "number" hint. It breaks the moment you change the method to return a string for "number".`
          }
        ]
      },
      {
        heading: `4. toString and valueOf: the older, split-up approach`,
        paragraphs: [
          `Before Symbol.toPrimitive existed, you customised conversion by defining toString for the text form and valueOf for the numeric form. They are still everywhere in older code and libraries, and the rules from section 2 apply unchanged: the string hint prefers toString, the others prefer valueOf.`,
          `The weakness is that the default hint (used by + and ==) prefers valueOf. If your class defines both, then obj + ' text' uses the number and not the text, which surprises people. That is the main reason to use Symbol.toPrimitive in new code, where you can send each hint to the right place explicitly.`,
          `toString has another job: it is what the engine calls for debugging output in many contexts, and what Array.prototype.join uses for each element. A readable toString is cheap and makes logs better even if you never touch valueOf.`
        ],
        analogy: `Two separate drawers, one labelled "words" and one labelled "numbers". The clerk's habit decides which drawer she opens for a vague request, and the default habit is the numbers drawer.`,
        code: `class Duration {
  constructor(minutes) { this.minutes = minutes; }
  valueOf() { return this.minutes; }
  toString() { return this.minutes + ' min'; }
}

const a = new Duration(30);
const b = new Duration(45);
console.log(a + b, a < b);
console.log(String(a), a + ' total');`,
        output: `Prints "75 true" and then "30 min 30 total". The text form appears only with the string hint; plus with a string uses valueOf and gives "30 total".`,
        mistakes: [
          `Expecting 'Total: ' + duration to use toString. It uses valueOf first, so you get the number.`,
          `Defining valueOf to return a formatted string, which breaks arithmetic and comparisons.`,
          `Making toString depend on another object's conversion in a loop, causing infinite recursion and "RangeError: Maximum call stack size exceeded".`
        ],
        subsections: [
          {
            heading: `4.1 toString for readable logs and joins`,
            paragraphs: [
              `Defining toString on a class makes it print well wherever the engine needs text: in join, in template literals, and in concatenation (as long as no valueOf is defined, since valueOf comes first for the default hint).`,
              `This is a cheap, no-risk upgrade. When valueOf is not defined, it returns the object itself, so the algorithm falls through to toString for every hint, which is exactly what you want for non-numeric objects like books or users.`
            ],
            analogy: `A name badge on a conference attendee: you do not have to ask the person to introduce themselves because the badge says it all.`,
            code: `class Book {
  constructor(title, author) {
    this.title = title;
    this.author = author;
  }
  toString() { return this.title + ' by ' + this.author; }
}

const shelf = [new Book('Dune', 'Herbert'), new Book('Emma', 'Austen')];
console.log(String(shelf));
console.log('Shelf: ' + shelf[0]);`,
            output: `Prints "Dune by Herbert,Emma by Austen" and then "Shelf: Dune by Herbert". The array join called toString on each book.`,
            note: `console.log(book) in Node ignores toString and prints the object structure; use String(book) or a template literal when you want the text.`
          },
          {
            heading: `4.2 toJSON is not part of conversion`,
            paragraphs: [
              `JSON.stringify has its own hook. If an object has a toJSON method, stringify calls it and serialises the result. It does not call toString, valueOf, or Symbol.toPrimitive. Mixing the two ideas is a common source of bugs when you expect "the string form" to appear in JSON.`,
              `Keep them separate in your mind: conversion is about operators and built-ins asking for a primitive; toJSON is about producing data for a serialisation format.`
            ],
            analogy: `A passport photo and a boarding pass both come from the same person, but different desks ask for different documents.`,
            code: `const coupon = {
  code: 'SAVE5',
  toString() { return 'coupon:SAVE5'; },
  toJSON() { return { c: 'SAVE5' }; }
};

console.log(JSON.stringify({ coupon }));
console.log(String(coupon));`,
            output: `Prints '{"coupon":{"c":"SAVE5"}}' and then "coupon:SAVE5". Each mechanism ran only its own hook.`,
            note: `Date works the same way: JSON.stringify uses Date.prototype.toJSON (an ISO string), unrelated to its conversion rules.`
          }
        ]
      },
      {
        heading: `5. Built-in quirks: Date, arrays, and objects with no prototype`,
        paragraphs: [
          `Most built-ins follow the algorithm of section 2 with no surprises. Arrays convert through toString, which joins elements with commas. Functions give their source text. The notable exception is Date, which defines its own Symbol.toPrimitive with a twist: the "default" hint is treated as "string".`,
          `That means date + 1 produces text (the long date string followed by 1), while date - 1 produces a number, because subtraction sends the "number" hint. It is the only built-in with this behaviour, and it is deliberate: adding a date to something most often means building a message.`,
          `Objects without a prototype, created with Object.create(null), have neither toString nor valueOf, so conversion fails with a TypeError. They are used as safe dictionaries, so remember never to concatenate them directly.`
        ],
        analogy: `A date is like a train ticket. Add it to a message and it prints the full schedule; subtract another ticket and you get the number of minutes between departures.`,
        code: `const d = new Date(Date.UTC(2025, 0, 15));
const dayBefore = new Date(Date.UTC(2025, 0, 14));

console.log(typeof (d + 1));
console.log(typeof (d - 1));
console.log(d - dayBefore);`,
        output: `Prints "string", then "number", then 86400000. Adding used the string form, subtracting used the number, and one day is 86,400,000 milliseconds.`,
        mistakes: [
          `Using date1 + date2 expecting a number. You get two long date strings joined together.`,
          `Comparing dates with == and expecting equality of the instants. Two Date objects are never == because the comparison is by reference.`,
          `Concatenating an Object.create(null) object into a message, which throws "TypeError: Cannot convert object to primitive value".`
        ],
        subsections: [
          {
            heading: `5.1 Comparing dates safely`,
            paragraphs: [
              `Relational operators (<, >, <=, >=) send the "number" hint, so they compare the underlying timestamps and work. Equality with == or === compares references, and since == uses the "default" hint only when comparing an object to a primitive, two Date objects are just two different objects.`,
              `The reliable ways to check equality are comparing getTime() values or using unary plus. Relational comparison happening to work is why sorting dates with (a, b) => a - b is a safe idiom.`
            ],
            analogy: `Two identical train tickets are two pieces of paper. To know whether they are for the same departure you compare the time printed on them, not the tickets.`,
            code: `const d1 = new Date(0);
const d2 = new Date(0);

console.log(d1 == d2);
console.log(d1 <= d2 && d1 >= d2);
console.log(+d1 === +d2, d1.getTime() === d2.getTime());`,
            output: `Prints false, then true, then "true true". Relational operators compare time values; == compares object identity.`,
            note: `Inside a sort, return a - b for ascending order, and never return a boolean from a comparator.`
          },
          {
            heading: `5.2 Arrays and null-prototype objects`,
            paragraphs: [
              `Array conversion joins elements with commas using each element's own text form, and treats null and undefined as empty strings. That is why [null, undefined, 1] becomes ",,1" and an empty array becomes an empty string, which explains many "[] + []" interview puzzles.`,
              `A null-prototype object has no toString at all. The engine has nothing to call, so concatenation and String() throw. If you use such objects as dictionaries, never print them with +; use JSON.stringify or Object.entries.`
            ],
            analogy: `A list of names where some lines are blank: the printed list keeps the commas but skips the missing names. An object with no template has nothing to print at all.`,
            code: `const bare = Object.create(null);
try {
  bare + '';
} catch (err) {
  console.log(err.message);
}

console.log(JSON.stringify([[] + [], [1, [2, 3]] + '', [null, undefined, 1] + '']));`,
            output: `Prints "Cannot convert object to primitive value" and then ["","1,2,3",",,1"]. Nested arrays are flattened into text; null and undefined vanish.`,
            note: `JSON.stringify(bare) works fine, since it never needs a primitive from the object itself.`
          }
        ]
      }
    ],
    challenge: `Create a class Volume that stores millilitres. Make it print as litres when converted to a string (1500 ml -> "1.5 L") and act as the millilitre number in arithmetic and comparisons. Use Symbol.toPrimitive. Show String(tank), tank * 2, and tank > 1000.`,
    solution: `class Volume {
  constructor(ml) { this.ml = ml; }
  [Symbol.toPrimitive](hint) {
    return hint === 'string' ? (this.ml / 1000) + ' L' : this.ml;
  }
}

const tank = new Volume(1500);
console.log(String(tank), tank * 2, tank > 1000);
// Output: 1.5 L 3000 true`,
    miniProject: {
      title: `Shopping cart money class`,
      description: [
        `You are modelling prices in cents so floating point errors never creep in. The Money class must sum, sort, compare, print, and serialise correctly, with no helper functions at the call sites.`,
        `It uses Symbol.toPrimitive for the numeric and string forms, toJSON for serialisation, and shows the default-hint gotcha with string concatenation.`
      ],
      code: `class Money {
  constructor(cents, currency = 'USD') {
    this.cents = cents;
    this.currency = currency;
  }
  [Symbol.toPrimitive](hint) {
    if (hint === 'string') return (this.cents / 100).toFixed(2) + ' ' + this.currency;
    return this.cents;
  }
  toJSON() { return { cents: this.cents, currency: this.currency }; }
}

const lines = [new Money(1999), new Money(500), new Money(2550)];
const total = new Money(lines.reduce((sum, m) => sum + m, 0));

console.log(String(total));
lines.sort((a, b) => a - b);
console.log(lines.map(String));
console.log(lines[2] > lines[1], lines[0] == 500);
console.log(JSON.stringify(total));
console.log('Total: ' + total, '|', ['Total:', total].join(' '));`,
      output: `Prints "50.49 USD", then [ '5.00 USD', '19.99 USD', '25.50 USD' ], then "true true", then {"cents":5049,"currency":"USD"}, then "Total: 5049 | Total: 50.49 USD". The last line shows that + sends the default hint (a number) while join sends the string hint.`
    },
    commonMistakes: [
      `Concatenating objects into messages and getting "[object Object]" instead of defining toString or using JSON.stringify.`,
      `Forgetting that + and == send the default hint, so valueOf wins over toString for them.`,
      `Returning an object from toString, valueOf, or Symbol.toPrimitive.`,
      `Using objects as keys in plain objects, which collapses them all onto "[object Object]".`,
      `Using wrapper objects like new Number(0) and relying on their truthiness.`,
      `Adding two Date objects expecting a number, or comparing them with == expecting equal instants.`,
      `Sorting numbers without a comparator and getting string order.`,
      `Confusing toJSON with toString: JSON.stringify never uses the conversion methods.`
    ],
    bestPractices: [
      `Prefer Symbol.toPrimitive in new classes; branch on the hint and return a primitive each time.`,
      `For quantity-like classes return a number for "number" and "default", and a formatted string for "string".`,
      `Give every domain class a readable toString so logs and joins stay useful.`,
      `Avoid defining only one of valueOf and toString unless you have thought through all three hints.`,
      `Use Map when objects must be keys, and JSON.stringify or Object.entries for printing plain data.`,
      `Compare dates with getTime() or unary plus, and always pass a comparator to sort.`,
      `Test conversions explicitly: String(x), Number(x), x + '', x * 1, and x > 0.`
    ],
    prerequisites: [
      `You should understand what primitives and objects are, and the difference between them, from the data types lessons.`,
      `You should know how the + operator behaves with strings and numbers, and what NaN means.`,
      `Basic familiarity with classes and Symbol (just that symbols are unique keys) will help for the Symbol.toPrimitive sections.`
    ],
    summary: [
      `Operators and built-ins that need a primitive convert objects using a hint: string, number, or default.`,
      `The algorithm tries [Symbol.toPrimitive] first, then toString and valueOf in an order that depends on the hint.`,
      `Plain objects fall back to toString, giving "[object Object]", because their valueOf returns the object itself.`,
      `String(x), template literals and property keys use the string hint; arithmetic and relational comparison use number; binary + and == use default.`,
      `Symbol.toPrimitive must return a primitive; anything else throws a TypeError.`,
      `Defining both valueOf and toString makes + prefer the numeric form, which often surprises people.`,
      `Date treats the default hint as string, and null-prototype objects cannot be converted at all.`,
      `toJSON is a separate hook for JSON.stringify and does not take part in conversion.`
    ],
    reviewQuestions: [
      {
        question: `What are the three hints in object to primitive conversion, and which operators use which?`,
        answer: `"string" is used by String(), template literals, and property keys. "number" is used by unary +, Number(), subtraction, multiplication, and relational comparison. "default" is used by binary + and ==, where the engine cannot tell which type is wanted.`
      },
      {
        question: `Why does {} + 1 give a string, and [] + {} give "[object Object]"?`,
        answer: `A plain object's valueOf returns the object itself, which is not a primitive, so the algorithm falls back to toString and gets "[object Object]". Adding a number to a string concatenates. An empty array converts to an empty string, so [] + {} is "" + "[object Object]".`,
        code: `console.log({} + 1);  // [object Object]1
console.log([] + {}); // [object Object]`
      },
      {
        question: `How do you make an object behave like a number in arithmetic and like text in templates?`,
        answer: `Define [Symbol.toPrimitive](hint) and return a number for "number" and "default" and a string for "string". Alternatively define valueOf and toString, with the caveat that + uses valueOf.`,
        code: `const v = { n: 4, [Symbol.toPrimitive](h) { return h === 'string' ? 'four' : this.n; } };
console.log(v * 2, String(v)); // 8 four`
      },
      {
        question: `Why does date + 1 return a string while date - 1 returns a number?`,
        answer: `Date defines Symbol.toPrimitive so that the "default" hint is treated as "string". Binary + sends the default hint and gets text; subtraction sends "number" and gets the timestamp.`
      }
    ],
    faq: [
      {
        question: `Why do I get [object Object] when I print an object in JavaScript?`,
        answer: `String concatenation converts the object using the default toString, which returns "[object Object]". Use JSON.stringify(obj), pass the object as a separate argument to console.log, or define a toString method on your class.`,
        code: `const user = { name: 'Ana' };
console.log('User: ' + JSON.stringify(user)); // User: {"name":"Ana"}`
      },
      {
        question: `What is Symbol.toPrimitive used for?`,
        answer: `It is a method you add to an object or class to control how the object converts to a string, number, or default primitive. It receives the hint and replaces the legacy toString and valueOf lookup.`
      },
      {
        question: `What is the difference between toString and valueOf?`,
        answer: `toString should return a text form, valueOf a primitive value (usually numeric). The engine picks toString first for the string hint and valueOf first for number and default.`
      },
      {
        question: `Why does [] == ![] evaluate to true?`,
        answer: `![] is false, so the comparison becomes [] == false. The array converts to an empty string, then both sides become numbers: 0 == 0 is true. It is an interview classic, not behaviour to rely on.`,
        code: `console.log([] == ![]); // true`
      }
    ],
    furtherReading: [
      { label: `MDN: Symbol.toPrimitive`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Symbol/toPrimitive` },
      { label: `MDN: Object.prototype.valueOf()`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/valueOf` },
      { label: `MDN: Object.prototype.toString()`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/toString` },
      { label: `ECMAScript specification: ToPrimitive`, url: `https://tc39.es/ecma262/` }
    ],
    related: [
      { label: `Symbol type`, path: `/javascript/v1/objects/symbol-type` },
      { label: `Object methods and this`, path: `/javascript/v1/objects/object-methods` },
      { label: `Objects: the basics`, path: `/javascript/v1/objects/basics-objects` }
    ],
    metaTitle: `JavaScript Object to Primitive Conversion | Learnbyte`,
    metaDescription: `Learn how JavaScript object to primitive conversion works: Symbol.toPrimitive, toString, valueOf, the string, number and default hints, and the Date quirk.`,
    keywords: [`object to primitive conversion`, `Symbol.toPrimitive`, `valueOf and toString`, `javascript type coercion`, `[object Object]`, `Date addition`],
    level: 'advanced',
    readTime: 16
  },
};
