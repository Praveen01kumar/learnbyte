import { JavaScriptLesson } from '../fundamentals-lesson/fundamentals-lesson.interface';

export const dataTypesUtilitiesLessons: Record<string, JavaScriptLesson> = {
  weakmap: {
    title: `JavaScript WeakMap and WeakSet Explained: Weak References in Practice`,
    subtitle: `Attach data to objects, build self-cleaning caches, and understand what the garbage collector will and will not do for you.`,
    introduction: [
      `A normal Map is a loyal friend. Once you use an object as a key, the Map holds on to that object for as long as the Map itself is alive, even if every other part of your program has forgotten the object exists. In a short script that does not matter. In a long-running page or a Node server that handles thousands of requests, it is how memory slowly climbs until someone opens the profiler and asks why.`,
      `JavaScript WeakMap and WeakSet exist for this exact situation. They let you associate extra data with an object, or mark an object as "seen", without becoming one of the things that keep that object in memory. When the rest of the program lets go, the entry can go too. You pay for that convenience with restrictions: no iteration, no size, and keys must be objects.`,
      `This lesson starts with the memory problem, walks through the API and its rules, then shows the patterns where weak collections actually earn their place: private data, metadata on objects you do not own, per-object caches, and cycle-safe traversal. The last section is blunt about garbage collection, because most explanations of WeakMap oversell what you can observe.`
    ],
    sections: [
      {
        heading: `1. Strong references and why a Map can leak`,
        paragraphs: [
          `A reference is strong when it is enough to keep an object alive. Variables, object properties, array elements, closures, and the keys and values stored in a Map are all strong references. The garbage collector starts from the roots (global scope, the current call stack, pending callbacks) and follows strong references. Anything it can reach is kept. Anything it cannot reach is eligible to be freed.`,
          `That is the whole story behind Map leaks. Suppose you keep a Map from user session objects to the time of their last action. When the user logs out you set your own variable to null and think the session is gone. But the Map still points at it, the Map is reachable, so the session is reachable, so it stays. The only fix with a Map is to remember to call delete at every exit path, which is exactly the kind of bookkeeping people forget.`,
          `A weak reference is a reference that does not count when the collector decides what is reachable. WeakMap and WeakSet hold their keys weakly. If the only thing pointing at a key is the weak collection, the key is garbage, and the entry disappears along with it.`
        ],
        analogy: `Think of a library desk that keeps index cards about borrowed books. With a strong index, the card itself keeps the book on the shelf: you can never discard a book because a card still mentions it. With a weak index, the card is a pencil note on the book's own slip. If the book is removed from the collection, the note goes with it and nobody has to tidy up.`,
        code: `const lastSeen = new Map();

let session = { user: "mira", token: "a1b2" };
lastSeen.set(session, Date.now());

session = null; // our variable lets go

console.log(lastSeen.size);
// The Map still holds the old session object, so it cannot be collected.
for (const [key] of lastSeen) {
  console.log(key.user);
}`,
        output: `The first line prints 1. The loop then prints mira, because the Map kept the session object alive even after the variable was set to null.`,
        note: `Setting a variable to null only removes one reference. Anything else that points at the object, including a Map, keeps it alive.`,
        mistakes: [
          `Using a Map as a side table for objects and assuming it cleans up when the objects go out of scope. It never does; entries stay until you delete them.`,
          `Believing that setting a variable to null "frees" the object. It only drops that one reference. The collector decides about the rest.`
        ],
        subsections: [
          {
            heading: `1.1 Seeing the leak without a profiler`,
            paragraphs: [
              `You do not need heap snapshots to understand the problem. If you can still reach the object through some path, the collector cannot touch it, and a Map's own contents are such a path. The easiest way to feel this is to count entries after you believe the owners are gone.`,
              `The code below simulates a parking lot that stores a record per car object. Cars leave, but the lot keeps its record, so the table only grows. In a real service this table would be per-request or per-connection data, and "only grows" is what turns into an out-of-memory crash at three in the morning.`
            ],
            analogy: `A parking attendant writes each car's plate on a clipboard when it enters. Nobody ever crosses a plate off when the car drives away. After a month the clipboard is huge and describes cars that left weeks ago.`,
            code: `const parkingLog = new Map();

function carEntersLot(plate) {
  const car = { plate };
  parkingLog.set(car, { enteredAt: "09:00" });
  return car;
}

for (let i = 1; i <= 3; i++) {
  carEntersLot("KA-0" + i); // the returned car is never stored anywhere
}

// Wrong way: no variable refers to any car, yet:
console.log(parkingLog.size);`,
            output: `Prints 3. Three cars are unreachable from your own code, but the Map keeps all three records and all three car objects.`,
            note: `If a Map's keys are objects whose lifetime is controlled by someone else, ask who will delete the entries. If the answer is "nobody", you want a WeakMap.`
          },
          {
            heading: `1.2 Cleaning up by hand, and why it is fragile`,
            paragraphs: [
              `The manual fix is to call delete when the owner is finished. It works, and for a Map you control from start to finish it is perfectly fine. The weakness is that cleanup has to be written in every place where the object can stop being needed: normal exit, error exit, timeout, early return.`,
              `Forgetting one of those paths brings the leak back, and the symptom shows up far from the cause. That is the argument for letting the language do it. With a WeakMap there is no exit path to forget.`
            ],
            analogy: `You can keep a hotel tidy by asking every guest to return their key card to a bin on the way out. It works until the first guest leaves through the fire exit.`,
            code: `const roomNotes = new Map();

function checkIn(guest) {
  roomNotes.set(guest, { pillow: "firm" });
}

function checkOut(guest) {
  roomNotes.delete(guest); // must be called on every exit path
}

const guestA = { name: "Imran" };
checkIn(guestA);
checkOut(guestA);
console.log(roomNotes.size);

const guestB = { name: "Lena" };
checkIn(guestB);
// Wrong way: guestB leaves through an error path and checkOut never runs
console.log(roomNotes.size);`,
            output: `Prints 0, then 1. The second guest never had their note removed.`,
            note: `Manual delete is fine when one function owns the whole lifecycle. It is a liability when several code paths can end it.`
          }
        ]
      },
      {
        heading: `2. The WeakMap API and its rules`,
        paragraphs: [
          `A WeakMap has four methods: set, get, has, and delete. That is the full list. It is created with new WeakMap(), optionally from an array of [key, value] pairs whose keys are objects. set returns the WeakMap itself, so calls can be chained, just like Map.`,
          `The restrictions come straight from the purpose. A weak collection cannot promise a stable list of keys, because any key might vanish between two statements, at a moment you cannot predict. So the engine does not offer size, keys(), values(), entries(), forEach, clear, or iteration. If you could loop over the keys you would be handing out strong references and defeating the point.`,
          `Keys are compared by identity, the same way objects compare with ===. Two objects that look identical are two different keys. Values, on the other hand, can be anything, including primitives.`
        ],
        analogy: `A coat check that gives you a claim ticket for your exact coat. It cannot tell you how many coats are hanging in the back, and it cannot list them. You hand over the ticket for your coat and either get it back or get nothing.`,
        code: `const gradeNotes = new WeakMap();

const studentA = { name: "Aarav" };
const studentB = { name: "Zoya" };

gradeNotes.set(studentA, "needs help with fractions");
gradeNotes.set(studentB, "ready for the advanced set");

console.log(gradeNotes.get(studentA));
console.log(gradeNotes.has(studentB));
console.log(gradeNotes.delete(studentB));
console.log(gradeNotes.has(studentB));
console.log(gradeNotes.get({ name: "Aarav" }));`,
        output: `Five lines: needs help with fractions, then true, then true, then false, then undefined. The last lookup used a different object that merely looks the same.`,
        diagram: `WeakMap
  key (object)  ──weak──>  value
  studentA      ......>    "needs help..."
  studentB      ......>    (deleted)

  if nothing else refers to studentA, the pair can vanish`,
        mistakes: [
          `Calling gradeNotes.size and getting undefined. WeakMap has no size property at all, so arithmetic on it quietly turns into NaN.`,
          `Looking up with a freshly built object literal. It is a new identity, so you always get undefined.`
        ],
        subsections: [
          {
            heading: `2.1 Keys must be objects`,
            paragraphs: [
              `Primitive values cannot be weak keys. A string like "KA-01" has no identity: every "KA-01" in your program is interchangeable, so there is no particular instance whose death could be observed. Passing a primitive throws a TypeError.`,
              `Functions, arrays, class instances, DOM nodes, and Maps themselves all count as objects. In current engines, non-registered symbols (made with Symbol(), not Symbol.for()) are accepted as weak keys too, but treat that as a newer feature and check your target runtime before relying on it.`
            ],
            analogy: `You can pin a sticky note to a specific suitcase on the carousel. You cannot pin a sticky note to the number 42, because there is no single 42 to attach it to.`,
            code: `const seatNotes = new WeakMap();

try {
  seatNotes.set("12B", "window seat"); // Wrong way: a string key
} catch (error) {
  console.log(error.name + ": " + error.message);
}

const seat = { row: 12, letter: "B" };
seatNotes.set(seat, "window seat"); // Right way: wrap the identity in an object
console.log(seatNotes.get(seat));`,
            output: `The first line is TypeError: Invalid value used as weak map key. The second is window seat.`,
            note: `If your natural key is a string or number, a WeakMap is the wrong tool. Use a plain Map and manage the lifetime yourself.`
          },
          {
            heading: `2.2 No size, no loops, no clear`,
            paragraphs: [
              `People often ask how to "just list what is in the WeakMap" for debugging. You cannot, by design. The set of keys is not a stable thing, and exposing it would let your code observe the moment the collector runs, which would make programs behave differently depending on memory pressure.`,
              `If you need to enumerate your entries, you want a Map. If you need both enumeration and automatic cleanup, the usual answer is to keep a Set of WeakRef objects, which comes with its own complexity (the last section touches on this). Most of the time you do not actually need to enumerate, you only need to look up by object, and that is what a WeakMap does well.`
            ],
            analogy: `A hotel safe that only opens when you present your own room key. It cannot print a list of what every guest stored, and the staff cannot empty all the safes at once.`,
            code: `const roomSafe = new WeakMap();
roomSafe.set({ room: 204 }, "passport");

console.log(roomSafe.size);
console.log(typeof roomSafe.forEach);
console.log(typeof roomSafe.clear);
console.log(typeof roomSafe[Symbol.iterator]);
console.log(Object.getOwnPropertyNames(WeakMap.prototype).sort().join(", "));`,
            output: `Four lines of undefined: the size and the three typeof results all print undefined. The last line lists the real methods: constructor, delete, get, has, set.`,
            note: `To empty a WeakMap you replace the variable with a new WeakMap and let the old one be collected.`
          },
          {
            heading: `2.3 Identity decides the lookup`,
            paragraphs: [
              `Because lookup is by identity, you have to hold on to the very object you used as the key, or be able to reach it again. This sounds obvious until you pass cloned data around. A structuredClone of an order, or the result of JSON.parse on a stored copy, is a different object and will not find the entry.`,
              `That is an advantage when you want per-instance data, and a trap when the same logical thing arrives as a fresh copy on every call. In that second situation, key by an id in a Map instead.`
            ],
            analogy: `Two identical-looking blue umbrellas hang in a cloakroom. The ticket matches only one of them, no matter how alike they are.`,
            code: `const orderFlags = new WeakMap();

const order = { id: 7, total: 40 };
orderFlags.set(order, { flagged: true });

const copy = structuredClone(order);
const sameThing = order;

console.log(orderFlags.has(order));
console.log(orderFlags.has(sameThing));
console.log(orderFlags.has(copy));`,
            output: `Prints true, true, false. A second variable pointing to the same object works, a structured clone does not.`,
            note: `A key that you cannot get hold of again is a key you will never read. Make sure the object is shared on purpose.`
          }
        ]
      },
      {
        heading: `3. Private data and metadata on objects you do not own`,
        paragraphs: [
          `The first practical use of a WeakMap is to store information about an object somewhere other than on the object. That sounds odd until you list the cases where you cannot or should not write to the object: it is frozen, it comes from a library, it is a DOM node you do not want to pollute with expando properties, or you want the data hidden from anyone who can see the object.`,
          `Before class fields with a hash prefix existed, a module-level WeakMap was the standard way to get genuinely private instance state. The class closed over the WeakMap, nothing outside could reach it, and when an instance was collected its private record went with it. Today you would normally write the hash syntax, but you will still meet the WeakMap version in older libraries, and it remains useful when the data has to be attached from outside a class.`,
          `Under the hood nothing exotic happens. The engine stores each value in a table that is owned by the key: the value is only reachable while the key is. That is why the entry dies with the key instead of the other way around.`
        ],
        analogy: `A hospital keeps charts in a locked cabinet instead of writing diagnoses on the patient's wristband. Staff who hold the cabinet key can look up a patient's chart; anyone who just sees the patient learns nothing.`,
        code: `const walletBalance = new WeakMap();

class Wallet {
  constructor(owner, opening) {
    this.owner = owner;
    walletBalance.set(this, opening);
  }
  deposit(amount) {
    walletBalance.set(this, walletBalance.get(this) + amount);
  }
  get summary() {
    return this.owner + " has " + walletBalance.get(this);
  }
}

const wallet = new Wallet("Noor", 50);
wallet.deposit(25);
console.log(wallet.summary);
console.log(Object.keys(wallet));
console.log(wallet.balance);`,
        output: `Three lines: Noor has 75, then the array ["owner"], then undefined. The balance is not a property of the wallet object at all.`,
        mistakes: [
          `Exporting the WeakMap from the module. Once outside code can reach it, the data is no longer private.`,
          `Sharing one module-level WeakMap between unrelated classes with different record shapes. Give each class its own table so a lookup never returns the wrong kind of record.`
        ],
        subsections: [
          {
            heading: `3.1 Hidden state without class fields`,
            paragraphs: [
              `A module that wants private state creates its WeakMap at the top and never exports it. Every method looks up this and reads or writes the record. If you store a single object per instance you only pay for one lookup per method and can keep several fields together.`,
              `Compare this with hash-prefixed fields. Those are faster to write, checked by the language, and visible in debugger tools, so prefer them in new class code. The WeakMap approach is still what you reach for when the class is not yours to edit or when you are attaching a record to many unrelated kinds of object.`
            ],
            analogy: `A school keeps a private notebook of each student's learning needs. Teachers consult the notebook with the student's name; the student's own backpack has nothing about it.`,
            code: `const records = new WeakMap();

function openAccount(holder) {
  const account = { holder };
  records.set(account, { history: [], limit: 500 });
  return account;
}

function recordSpend(account, amount) {
  const data = records.get(account);
  if (amount > data.limit) throw new RangeError("over limit by " + (amount - data.limit));
  data.history.push(amount);
  return data.history.length;
}

const acct = openAccount("Joel");
console.log(recordSpend(acct, 120));
try { recordSpend(acct, 900); } catch (e) { console.log(e.name + ": " + e.message); }`,
            output: `Prints 1, then RangeError: over limit by 400.`,
            note: `Check for a missing record when the function can receive any object. records.get returns undefined for strangers, and data.limit then throws a TypeError.`
          },
          {
            heading: `3.2 Annotating frozen or foreign objects`,
            paragraphs: [
              `Object.freeze makes an object's properties read-only and blocks new ones, but it has no say over a WeakMap that points at the object. You can attach as much metadata as you like from outside. This is handy with configuration objects, library return values, and data you want to keep immutable.`,
              `It also keeps your annotations out of JSON.stringify, out of Object.keys, and out of equality checks that compare properties. The metadata simply is not part of the object's surface.`
            ],
            analogy: `A museum sticks catalogue numbers on the display case, not on the painting. The painting stays untouched, and the museum can still find its records.`,
            code: `const reviewState = new WeakMap();

const invoice = Object.freeze({ id: "INV-12", amount: 320 });

reviewState.set(invoice, { reviewedBy: "Dana", approved: false });

console.log(Object.isFrozen(invoice));
console.log(JSON.stringify(invoice));
console.log(reviewState.get(invoice).reviewedBy);

console.log(Reflect.set(invoice, "note", "late"));
console.log(invoice.note);`,
            output: `Prints true, then {"id":"INV-12","amount":320}, then Dana, then false (the frozen object refused the new property), then undefined.`,
            note: `A plain assignment like invoice.note = "late" fails silently in sloppy mode and throws a TypeError in strict mode, including inside ES modules. The WeakMap route works in both.`
          }
        ]
      },
      {
        heading: `4. Per-object caches that clean themselves up`,
        paragraphs: [
          `The other classic job for a WeakMap is memoization keyed by an object. You have an expensive function whose result depends only on one object: resizing an image description, building a lookup index for a settings object, parsing a template. Store the result in a WeakMap keyed by that object and return it on the next call.`,
          `When the input object is no longer used anywhere else, its cached result becomes garbage together with it. You get a cache that never needs an eviction policy for dead inputs, which is the part people usually get wrong with a Map-based cache.`,
          `Know the limits. A WeakMap cache is only a good fit when the lifetime of the cached value should match the lifetime of the input object. It does not limit memory while objects are alive, it has no expiry time, and it cannot be queried for its size. For a size-limited cache with eviction you still want a Map and a policy such as least-recently-used.`
        ],
        analogy: `A recipe card box where the "tried it" note is stapled to each recipe card. When you throw a card away, the staple and note go too, and you never have to go through a separate list of notes.`,
        code: `const priceCache = new WeakMap();
let computeCount = 0;

function cartTotal(cart) {
  if (priceCache.has(cart)) return priceCache.get(cart);
  computeCount++;
  const total = cart.items.reduce((sum, item) => sum + item.price * item.qty, 0);
  priceCache.set(cart, total);
  return total;
}

const cart = { items: [{ price: 12, qty: 2 }, { price: 5, qty: 3 }] };
console.log(cartTotal(cart));
console.log(cartTotal(cart));
console.log(computeCount);`,
        output: `Prints 39, then 39, then 1. The calculation ran only once.`,
        mistakes: [
          `Caching a result and then mutating the input. The cache returns the old total because the key is the same object. Either treat inputs as immutable or invalidate on change.`,
          `Using a WeakMap as a bounded cache. It never limits how many live objects it holds, so it cannot protect you from using too much memory while objects are alive.`
        ],
        subsections: [
          {
            heading: `4.1 A reusable memoize helper for single-object arguments`,
            paragraphs: [
              `The caching logic is the same every time, so wrap it in a higher-order function. The helper below takes any one-argument function whose argument is an object, and returns a version that remembers its results per argument.`,
              `Notice it has to guard against primitives. Passing a string would throw inside set, so the wrapper falls through and calls the original function without caching.`
            ],
            analogy: `A tailor who writes measurements on the inside tag of each client's jacket. The next time the same jacket arrives, no measuring is needed.`,
            code: `function memoizeByObject(fn) {
  const results = new WeakMap();
  return function (target) {
    if (target === null || typeof target !== "object") return fn(target);
    if (!results.has(target)) results.set(target, fn(target));
    return results.get(target);
  };
}

let parsed = 0;
const countWords = memoizeByObject(doc => {
  parsed++;
  return doc.text.split(" ").length;
});

const chapter = { text: "the quick brown fox jumps" };
console.log(countWords(chapter), countWords(chapter), parsed);`,
            output: `Prints 5 5 1.`,
            note: `A function that returns undefined is also cached here, because the check uses has instead of testing the value.`
          },
          {
            heading: `4.2 Invalidating a stale entry`,
            paragraphs: [
              `Automatic cleanup handles dead objects, not stale ones. If the object stays alive but changes, the cached value is wrong and you must clear it yourself with delete. The cleanest design is to make the mutation go through one function that also invalidates the cache.`,
              `If your data mostly changes by replacement (a new object for each version), the problem goes away: the new object is a new key, and the old one drops out when nobody holds it.`
            ],
            analogy: `A weather station posts a daily summary on the notice board. When new readings come in, someone has to take down the old summary, or people will plan their day around yesterday's forecast.`,
            code: `const summaryCache = new WeakMap();

function summarize(station) {
  if (!summaryCache.has(station)) {
    const avg = station.readings.reduce((a, b) => a + b, 0) / station.readings.length;
    summaryCache.set(station, avg.toFixed(1));
  }
  return summaryCache.get(station);
}

function addReading(station, value) {
  station.readings.push(value);
  summaryCache.delete(station); // Right way: invalidate with the change
}

const station = { readings: [18, 20, 22] };
console.log(summarize(station));
addReading(station, 30);
console.log(summarize(station));`,
            output: `Prints 20.0, then 22.5.`,
            note: `Without the delete call the second line would print 20.0 again, a classic stale cache bug.`
          }
        ]
      },
      {
        heading: `5. WeakSet: remembering "I have seen this object"`,
        paragraphs: [
          `A WeakSet is the one-bit version of a WeakMap. It stores objects, answers has, and supports add and delete, and that is all. It does not store a value; membership is the information. Like WeakMap it has no size and no iteration, and its elements must be objects.`,
          `Reach for it when the question is yes or no about an object: has this order been processed, is this node already visited, has this listener already been attached, is this object one that my factory made. Because the set is weak, you do not have to clear it when the objects retire.`,
          `Inside the engine a WeakSet behaves like a WeakMap whose values are all the same placeholder. Everything said about identity, reachability, and collection applies equally.`
        ],
        analogy: `A bouncer's wristband stamp. A guest either has the stamp or does not. The bouncer does not care what the guest ordered, and when the guest goes home the stamp goes with them.`,
        code: `const checkedIn = new WeakSet();

const ticketA = { seat: "A1" };
const ticketB = { seat: "A2" };

function admit(ticket) {
  if (checkedIn.has(ticket)) return "already inside: " + ticket.seat;
  checkedIn.add(ticket);
  return "welcome: " + ticket.seat;
}

console.log(admit(ticketA));
console.log(admit(ticketA));
console.log(admit(ticketB));`,
        output: `Prints welcome: A1, then already inside: A1, then welcome: A2.`,
        mistakes: [
          `Adding a primitive: checkedIn.add("A1") throws TypeError: Invalid value used in weak set. Use a Set of strings, or wrap the id in an object.`,
          `Expecting to count how many tickets were admitted. A WeakSet cannot tell you, so keep a separate counter if you need the number.`
        ],
        subsections: [
          {
            heading: `5.1 Guarding against double work`,
            paragraphs: [
              `Event wiring is a very common source of "ran twice" bugs. A component's setup function gets called again after a re-render, and every call attaches another listener. Recording the element in a WeakSet the first time makes setup idempotent.`,
              `The element can be removed from the page and discarded, and nothing in your module keeps it alive, since the WeakSet does not count.`
            ],
            analogy: `A cashier sticks a "paid" sticker on each item bag. Seeing the sticker, the next cashier knows not to ring it up again.`,
            code: `const wired = new WeakSet();
let handlersAttached = 0;

function wireUp(button) {
  if (wired.has(button)) return false;
  wired.add(button);
  handlersAttached++;
  return true;
}

const saveButton = { label: "Save" };
console.log(wireUp(saveButton));
console.log(wireUp(saveButton));
console.log(handlersAttached);`,
            output: `Prints true, false, 1.`,
            note: `In real DOM code, calling addEventListener twice with the same function reference is already ignored, so a WeakSet helps most when the handler is a new closure each time.`
          },
          {
            heading: `5.2 Safe traversal of circular data`,
            paragraphs: [
              `Graph-like data, such as employees who report to each other or pages that link back, can contain cycles. A naive recursive walk never finishes and ends with RangeError: Maximum call stack size exceeded. The cure is to remember what you have visited.`,
              `A WeakSet works for the visited marker because it is local to one walk, and when the walk finishes and the set variable goes out of scope, it simply disappears. A regular Set would do the same job here, so the weak version is a choice about intent more than a necessity.`
            ],
            analogy: `A tourist in a city of one-way loops chalks a mark on each street corner. Seeing a chalk mark means the route has come back around.`,
            code: `function countPeople(person, seen = new WeakSet()) {
  if (seen.has(person)) return 0;
  seen.add(person);
  return 1 + person.reports.reduce((n, p) => n + countPeople(p, seen), 0);
}

const asha = { name: "Asha", reports: [] };
const ravi = { name: "Ravi", reports: [asha] };
const meena = { name: "Meena", reports: [ravi] };
asha.reports.push(meena); // creates a cycle: asha -> meena -> ravi -> asha

console.log(countPeople(meena));`,
            output: `Prints 3. Without the seen check the call would recurse until the stack overflows.`,
            note: `Pass the set as a default parameter so every top-level call starts with a fresh one.`
          }
        ]
      },
      {
        heading: `6. Garbage collection: what you can and cannot count on`,
        paragraphs: [
          `Here is the honest part. The language specification does not say when a garbage collector must run, or even that it must run at all. A small script that exits in a few milliseconds may never trigger a collection. You cannot write a normal test that says "after this line the WeakMap entry is gone", and you should be suspicious of any tutorial that shows one.`,
          `What you can rely on is the rule: if a key is unreachable through strong references, the engine is allowed to remove the entry, and it will do so eventually when it needs memory. What you cannot rely on is the timing. That is also why a WeakMap has no size, since the number would flicker at moments you cannot control.`,
          `One detail that surprises people: a WeakMap value is allowed to refer back to its own key without keeping the key alive. The pair is judged as a unit (the engine calls this an ephemeron), so a record that mentions its owner does not cause a leak. The real way to leak is to keep the key reachable from somewhere else, such as a global array of "all widgets", an event listener closure, or a long-lived cache.`
        ],
        analogy: `A tidy-up crew that comes through the office when the bins are full, not at a fixed time. If you throw something out at noon you cannot promise that it will be gone by 12:05, only that it is allowed to go.`,
        code: `const wm = new WeakMap();

let profile = { user: "tariq" };
wm.set(profile, { visits: 3 });

// Wrong way to think: profile = null; then wm.has(...) becomes false immediately.
// There is no key left to test with, which is the point.
const probe = new WeakRef(profile);
console.log(probe.deref().user);

profile = null;
console.log(wm instanceof WeakMap);`,
        output: `Prints tariq, then true. After profile is set to null the entry becomes collectable, but nothing in the program can ask about it any more.`,
        note: `Never write code whose correctness depends on a weak entry having disappeared. Treat the cleanup as a memory optimization, not as a signal.`,
        mistakes: [
          `Using WeakRef or FinalizationRegistry callbacks to run important logic such as saving data. Callbacks may run late, or never.`,
          `Keeping a hidden strong reference (an array of all objects, a closure that captures the key) and then wondering why the "weak" entries never go away.`
        ],
        subsections: [
          {
            heading: `6.1 WeakRef: a single weak pointer`,
            paragraphs: [
              `WeakRef wraps one object and lets you hold it weakly. Its deref method returns the object if it is still around, or undefined if it has been collected. A WeakRef is the low-level building block; WeakMap and WeakSet are the structured versions of it.`,
              `One rule keeps results consistent: once deref returns an object, the engine keeps it alive until the end of the current synchronous run of code (the current job). So two calls to deref in the same function body give the same answer. Only across awaits or timers can the answer change.`
            ],
            analogy: `A sticky note that says "the blue folder is in the second drawer". If somebody has taken the folder away, the note is still readable but the folder is not there anymore, and you must be ready for that.`,
            code: `let draft = { title: "Quarterly notes", words: 1200 };
const draftRef = new WeakRef(draft);

const first = draftRef.deref();
const second = draftRef.deref();
console.log(first === second);
console.log(first?.title);

try {
  new WeakRef("a string");
} catch (e) {
  console.log(e.name + ": " + e.message);
}`,
            output: `Prints true, then Quarterly notes, then TypeError: WeakRef: invalid target (the exact wording differs between engines, for example Node 20 uses that text).`,
            note: `Always handle the undefined case from deref, even when it never happens in your tests.`
          },
          {
            heading: `6.2 When not to use weak collections`,
            paragraphs: [
              `Weak collections are not a general-purpose "memory safe Map". If you need to list contents, count them, expire entries after some time, use strings as keys, or limit memory, a Map with an explicit policy is the right tool. Use a WeakMap when the thing you key by is an object with its own lifetime and the data should share that lifetime.`,
              `A rule of thumb: if you can write the sentence "this data only matters while that object exists", you have a WeakMap case. If the sentence needs the word "until" and a time or a count, you do not.`
            ],
            analogy: `A leash is for dogs and not for sheep. Both are animals, but only one of them needs it, and using the wrong one is a bad afternoon.`,
            code: `// Right tool: lifetime of data == lifetime of the object
const formDirty = new WeakMap();
const signupForm = { fields: ["email"] };
formDirty.set(signupForm, true);

// Right tool for string ids, counting, listing: a Map
const sessionCount = new Map();
for (const id of ["u1", "u2", "u1"]) {
  sessionCount.set(id, (sessionCount.get(id) ?? 0) + 1);
}
console.log([...sessionCount.entries()]);
console.log(formDirty.get(signupForm));`,
            output: `Prints [["u1", 2], ["u2", 1]] in array form, then true.`,
            note: `Choosing the wrong collection is cheap to fix early and annoying once other code depends on the shape.`
          }
        ]
      }
    ],
    challenge: `Build a tiny "recently opened" tracker for document objects. Write a function openDocument(doc) that records how many times each document object has been opened, using a WeakMap, and returns the new count. Add a function hasBeenOpened(doc) that uses a WeakSet. Show that two different objects with the same title are counted separately.`,
    solution: `const openCounts = new WeakMap();
const everOpened = new WeakSet();

function openDocument(doc) {
  const next = (openCounts.get(doc) ?? 0) + 1;
  openCounts.set(doc, next);
  everOpened.add(doc);
  return next;
}

function hasBeenOpened(doc) {
  return everOpened.has(doc);
}

const reportA = { title: "Budget" };
const reportB = { title: "Budget" };

console.log(openDocument(reportA));
console.log(openDocument(reportA));
console.log(openDocument(reportB));
console.log(hasBeenOpened(reportA), hasBeenOpened({ title: "Budget" }));`,
    miniProject: {
      title: `Library desk: loans, notes, and a self-cleaning cache`,
      description: [
        `You will build the back end of a small library desk. Each book is an object. A WeakMap holds private loan history, a second WeakMap caches a formatted label per book, and a WeakSet remembers which books have already been flagged as overdue so the desk does not warn twice.`,
        `The code ties together object-only keys, private metadata, per-object caching, invalidation, and the visited-marker pattern from WeakSet.`
      ],
      code: `const loanHistory = new WeakMap();
const labelCache = new WeakMap();
const overdueFlagged = new WeakSet();
let labelsBuilt = 0;

function lend(book, member, day) {
  const history = loanHistory.get(book) ?? [];
  history.push({ member, day });
  loanHistory.set(book, history);
  labelCache.delete(book); // title card changes when the loan changes
}

function label(book) {
  if (!labelCache.has(book)) {
    labelsBuilt++;
    const last = loanHistory.get(book)?.at(-1);
    labelCache.set(book, book.title + (last ? " (with " + last.member + ")" : " (on shelf)"));
  }
  return labelCache.get(book);
}

function warnIfOverdue(book, today) {
  const last = loanHistory.get(book)?.at(-1);
  if (!last || today - last.day <= 14 || overdueFlagged.has(book)) return null;
  overdueFlagged.add(book);
  return book.title + " is " + (today - last.day - 14) + " days overdue";
}

const novel = { title: "The Salt Road" };
console.log(label(novel));
lend(novel, "Priya", 3);
console.log(label(novel), label(novel));
console.log(warnIfOverdue(novel, 25));
console.log(warnIfOverdue(novel, 26));
console.log(labelsBuilt);`,
      output: `Five lines: The Salt Road (on shelf), then The Salt Road (with Priya) printed twice on one line, then The Salt Road is 8 days overdue, then null, then 2 for the number of labels built (the second label call after lending reused the cached one).`
    },
    commonMistakes: [
      `Trying to use a string or number as a WeakMap key and getting TypeError: Invalid value used as weak map key. Wrap the identity in an object or use a Map.`,
      `Expecting size, forEach, keys, or clear to exist. They do not, and the omission is deliberate.`,
      `Writing tests that wait for garbage collection to remove an entry. The collector's timing is not part of the language contract, so such tests are flaky.`,
      `Looking up with a clone, a JSON round-trip copy, or an object literal that only resembles the original key.`,
      `Keeping a second strong reference to the key (a global list, a closure) and then believing the WeakMap leaks.`,
      `Putting the WeakMap in an exported variable and treating the data as private.`,
      `Forgetting to invalidate cached values when the keyed object is mutated in place.`
    ],
    bestPractices: [
      `Ask who owns the lifetime of the data. If it is the same as the object's, use a WeakMap. If it is something else, use a Map and clean up explicitly.`,
      `Keep module-level WeakMaps unexported and expose small functions that read and write them.`,
      `Prefer hash-prefixed class fields for new private state. Use WeakMap when the class is not yours or the data is added from outside.`,
      `Make mutation go through one function that also clears derived caches, so stale results cannot sneak in.`,
      `Never base program correctness on a weak entry disappearing. Treat it as a memory optimization.`,
      `Handle undefined from WeakRef.deref every time, even when your local test never hits it.`,
      `Use a WeakSet for yes-or-no marks on objects instead of adding flag properties that leak into JSON output and equality checks.`
    ],
    prerequisites: [
      `You should be comfortable with objects and know that assignment copies a reference, not the object.`,
      `Knowing how Map and Set work will help, because WeakMap and WeakSet are their restricted cousins.`,
      `A rough idea of garbage collection (an object is freed when nothing can reach it) is enough; the lesson fills in the rest.`
    ],
    summary: [
      `A strong reference keeps an object alive. Keys inside a Map and a Set are strong references, which is why they can leak.`,
      `A WeakMap or WeakSet holds its keys weakly. If nothing else refers to the key, the entry can be removed.`,
      `Keys must be objects (and, in newer engines, non-registered symbols). Primitives throw a TypeError.`,
      `There is no size, no iteration, and no clear, because the contents are allowed to change at moments you cannot observe.`,
      `Good uses are private per-instance data, metadata on frozen or foreign objects, per-object caches, and "seen" markers.`,
      `A cache keyed by object lifetime does not limit size or age; invalidate it when the object mutates.`,
      `The specification does not promise when cleanup happens, so never rely on timing, in code or in tests.`
    ],
    reviewQuestions: [
      {
        question: `Why can a WeakMap not be iterated or measured?`,
        answer: `Because its keys can be collected at any time the engine chooses, the contents would not be stable between two operations. Exposing size or iteration would also let programs observe garbage collection, which would make behavior depend on memory pressure and engine internals. By leaving those out, the language keeps weak collections safe and predictable.`
      },
      {
        question: `What happens when you store a value that references its own key in a WeakMap?`,
        answer: `Nothing bad. The engine treats key and value as an ephemeron pair: the value is only considered reachable if the key is reachable by some other path. A back-reference from value to key therefore does not keep the key alive.`,
        code: `const owners = new WeakMap();
let node = { id: 1 };
owners.set(node, { parent: node });
console.log(owners.get(node).parent === node);`
      },
      {
        question: `When would you choose a WeakMap over a Map for caching?`,
        answer: `When the cache key is an object and the cached result should live exactly as long as that object, for example a computed summary of a configuration object. Choose a Map when you need a size limit, expiry, string keys, or the ability to list entries.`
      },
      {
        question: `Can you write a unit test that proves a WeakMap entry was garbage collected?`,
        answer: `Not portably. The collector's timing is unspecified, and the entry cannot be queried without a key. Engines expose test-only hooks (such as running Node with a flag that exposes a manual collection function), but that is for diagnosing memory, not for asserting program behavior.`
      }
    ],
    faq: [
      {
        question: `What is the difference between Map and WeakMap in JavaScript?`,
        answer: `A Map holds its keys strongly, accepts any type of key, and can be iterated and measured. A WeakMap holds its keys weakly, accepts only objects as keys, and offers just get, set, has, and delete. Use a Map when you manage entries yourself and a WeakMap when entries should disappear with their key objects.`
      },
      {
        question: `Why does WeakMap not have a size property?`,
        answer: `The number of live entries can change whenever the garbage collector runs, and the language does not allow programs to observe that moment. A size would be either stale or unpredictable, so the property does not exist.`
      },
      {
        question: `Can a WeakMap key be a string?`,
        answer: `No. Strings are primitives and have no identity, so passing one throws a TypeError. Wrap the id in an object, or use a regular Map if the string is the real key.`,
        code: `try {
  new WeakMap().set("id-1", 1);
} catch (e) {
  console.log(e.message);
}`
      },
      {
        question: `Does WeakSet prevent memory leaks?`,
        answer: `It does not hold its members alive, so using it for marks like "already processed" will not leak those objects. It cannot fix leaks caused by other strong references elsewhere in your program.`
      }
    ],
    furtherReading: [
      { label: `MDN: WeakMap`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/WeakMap` },
      { label: `MDN: WeakSet`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/WeakSet` },
      { label: `MDN: WeakRef`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/WeakRef` },
      { label: `MDN: Memory management`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Memory_management` }
    ],
    related: [
      { label: `Map and Set`, path: `/javascript/v1/primitives-data-types/map-and-set` },
      { label: `Garbage collection`, path: `/javascript/v1/objects/garbage-collection` },
      { label: `Object references and copying`, path: `/javascript/v1/objects/object-references` }
    ],
    metaTitle: `JavaScript WeakMap and WeakSet Explained | Learnbyte`,
    metaDescription: `Learn JavaScript WeakMap and WeakSet: weak references, object-only keys, private data, self-cleaning caches, and what garbage collection really guarantees.`,
    keywords: [`javascript weakmap`, `javascript weakset`, `weak references`, `weakmap vs map`, `weakref`, `garbage collection javascript`, `private data javascript`],
    level: `intermediate`,
    readTime: 18
  },
  'values-entries': {
    title: `Object.keys, Object.values and Object.entries in JavaScript`,
    subtitle: `Turn objects into arrays you can loop over, filter and total, then turn them back into objects with fromEntries.`,
    introduction: [
      `Objects are great at storing named data and awkward at being processed. You cannot call map on a price list, you cannot ask for its length, and a plain for loop does not work on one. Object.keys, Object.values and Object.entries solve that by handing you arrays that describe the object, and arrays come with every tool you already know.`,
      `This lesson covers the three methods, the exact rules about what they include and what they silently skip, the key ordering that surprises almost everyone the first time, and Object.fromEntries, the method that completes the round trip. After that you will use them for tallies, filters, inversions and sorting, and finish with the performance and edge-case notes that decide when not to reach for them.`
    ],
    sections: [
      {
        heading: `1. The three methods: keys, values and entries`,
        paragraphs: [
          `Each of the three takes an object and returns a fresh array. Object.keys gives you the property names as strings. Object.values gives you the property values. Object.entries gives you pairs: an array of two-element arrays, each holding a name and its value. The arrays are new every time, so changing them does not touch the original object.`,
          `Think of them as three views of the same table. Keys is the left column, values is the right column, entries is the full rows. Which one you pick depends on what the next step in your code needs. If you only count or test for names, keys. If you only add up or search the data, values. If you need both at once, entries.`,
          `Internally the engine walks the object's own property table and collects what qualifies (we will pin down "qualifies" in the next section). Because the result is a plain array, the usual toolbox applies: map, filter, reduce, some, every, sort, and the length property.`
        ],
        analogy: `A restaurant menu pinned on the wall lists dish names next to prices. Reading only the dish column gives you keys. Reading only the price column gives you values. Copying each row, name and price together, onto a notepad gives you entries.`,
        code: `const dailyMenu = { soup: 4.5, curry: 9, salad: 6.25 };

console.log(Object.keys(dailyMenu));
console.log(Object.values(dailyMenu));
console.log(Object.entries(dailyMenu));
console.log(Object.keys(dailyMenu).length);`,
        output: `Four lines: ["soup", "curry", "salad"], then [4.5, 9, 6.25], then [["soup", 4.5], ["curry", 9], ["salad", 6.25]], then 3. Node prints the nested array across a few lines, but the content is the same.`,
        note: `The returned arrays are snapshots. If you add a property to the object afterwards, an array you already have will not change.`,
        mistakes: [
          `Writing dailyMenu.length to count properties. Plain objects have no length, so you get undefined. Use Object.keys(dailyMenu).length.`,
          `Calling dailyMenu.map(...) and getting TypeError: dailyMenu.map is not a function. Convert first: Object.values(dailyMenu).map(...).`
        ],
        subsections: [
          {
            heading: `1.1 Object.keys for counting and emptiness checks`,
            paragraphs: [
              `The most common use of Object.keys is a question about size. How many settings did the user override? Is this filter object empty? An empty object literal is truthy, so a plain if check never catches it, and comparing to {} always fails because it compares identity.`,
              `Checking the length of the keys array is the idiomatic test for emptiness. For a very large object that allocates an array just to read its length, which is wasteful, but for configuration-sized objects it is perfectly fine.`
            ],
            analogy: `You open a locker and want to know whether anything is inside. You do not care what, only whether there is something. Counting the items is the question.`,
            code: `const activeFilters = {};

function hasFilters(filters) {
  return Object.keys(filters).length > 0;
}

console.log(hasFilters(activeFilters)); // empty
activeFilters.category = "books";
activeFilters.inStock = true;
console.log(hasFilters(activeFilters));
console.log(Object.keys(activeFilters).length);
// Wrong way: this is always false, two different objects
console.log(activeFilters === {});`,
            output: `Prints false, true, 2, false.`,
            note: `if (filters) is true even for {}. Never use it to test whether an object has content.`
          },
          {
            heading: `1.2 Object.values for totals and searches`,
            paragraphs: [
              `When the names do not matter, values saves you a step. Summing, finding the maximum, checking whether any value matches a condition: all of these only need the right-hand column.`,
              `The values come out in the same order as the keys would, so a total is independent of the order but a "first match" is not. If you rely on the first element, read the ordering section below before you commit to that.`
            ],
            analogy: `A cashier adding up a receipt cares about the amounts, not about which line item each amount came from.`,
            code: `const marks = { maths: 82, physics: 74, chemistry: 91, history: 68 };

const total = Object.values(marks).reduce((sum, mark) => sum + mark, 0);
const average = total / Object.values(marks).length;
const best = Math.max(...Object.values(marks));
const anyFailing = Object.values(marks).some(mark => mark < 70);

console.log(total, average, best, anyFailing);`,
            output: `Prints 315 78.75 91 true.`,
            note: `Math.max(...Object.values(x)) is fine for small objects, but spreading a huge array can hit an argument-count limit. Use reduce for large data.`
          },
          {
            heading: `1.3 Object.entries with destructuring in a loop`,
            paragraphs: [
              `The pair form shines in a for...of loop, because you can destructure each pair right in the loop header and get readable names for both halves. It is less typing than for...in plus a lookup, and it avoids the inherited-property problem that for...in has.`,
              `The same trick works inside map and filter callbacks: write the parameter as [name, value] and the code explains itself.`
            ],
            analogy: `A teacher calls out each row of the attendance sheet: name, then status. Both halves arrive together, so there is no need to look the status up separately.`,
            code: `const attendance = { Asha: "present", Bruno: "absent", Chen: "late" };

for (const [student, status] of Object.entries(attendance)) {
  console.log(student.padEnd(6) + "-> " + status);
}

const absentees = Object.entries(attendance)
  .filter(([, status]) => status === "absent")
  .map(([student]) => student);
console.log(absentees);`,
            output: `Prints "Asha  -> present", "Bruno -> absent", "Chen  -> late" on three lines, then ["Bruno"].`,
            note: `The leading comma in [, status] skips the first element. It looks odd but is common.`
          }
        ]
      },
      {
        heading: `2. What is included and what is skipped`,
        paragraphs: [
          `All three methods report the same set of properties: the object's own, enumerable properties whose keys are strings. Each of those words removes something. "Own" removes anything inherited through the prototype chain. "Enumerable" removes properties flagged as non-enumerable, which is how built-in methods and many library internals hide from loops. "String keys" removes symbols completely.`,
          `For beginners the practical effect is: what you see when you print a plain data object is generally what you get, and the surprises come from class instances (methods live on the prototype), objects created with defineProperty, and anything keyed by symbols.`,
          `If you need the rest, there are separate tools. Object.getOwnPropertyNames includes non-enumerable string keys. Object.getOwnPropertySymbols lists symbols. Reflect.ownKeys returns both in one array. for...in goes the other way: it includes inherited enumerable string keys, which is why it is the one with the most gotchas.`
        ],
        analogy: `Imagine counting the books on your own shelf. The ones your parents left on the family shelf downstairs do not count (inherited), neither do books in your locked drawer (non-enumerable), and neither do the ones you filed under symbols instead of titles.`,
        code: `const base = { species: "cat" };
const pet = Object.create(base);
pet.name = "Miso";
pet.age = 3;
Object.defineProperty(pet, "microchip", { value: "9921", enumerable: false });
pet[Symbol("owner")] = "Rhea";

console.log(Object.keys(pet));
console.log(Object.getOwnPropertyNames(pet));
console.log(Reflect.ownKeys(pet).length);
const inherited = [];
for (const key in pet) inherited.push(key);
console.log(inherited);`,
        output: `Four lines: ["name", "age"], then ["name", "age", "microchip"], then 4, then ["name", "age", "species"] from the for...in loop that includes the inherited key.`,
        diagram: `own + enumerable + string key  ->  keys / values / entries
own + non-enumerable           ->  getOwnPropertyNames only
own + symbol key               ->  getOwnPropertySymbols / Reflect.ownKeys
inherited + enumerable         ->  for...in only`,
        mistakes: [
          `Expecting methods defined in a class body to show up in Object.keys(instance). They live on the prototype and are skipped.`,
          `Assuming that a property missing from Object.keys does not exist. It may be a symbol or non-enumerable.`
        ],
        subsections: [
          {
            heading: `2.1 Inherited properties stay out`,
            paragraphs: [
              `Anything that comes from the prototype chain is invisible to these methods, including all the methods you write in a class. That is usually what you want. When you serialize an instance or copy its data, you want the fields, not the behavior.`,
              `It also means Object.entries is safe to use on objects that someone has extended through Object.prototype, which is a bad habit but exists in old code. for...in would hand you those extra names.`
            ],
            analogy: `A student's own notebook contains their own notes. The textbook the whole class shares is not in it, even though they use it every day.`,
            code: `class Student {
  constructor(name, year) {
    this.name = name;
    this.year = year;
  }
  describe() {
    return this.name + " (year " + this.year + ")";
  }
}

const student = new Student("Farah", 2);
console.log(Object.keys(student));
console.log(Object.entries(student));
console.log(typeof student.describe);`,
            output: `Prints ["name", "year"], then [["name", "Farah"], ["year", 2]], then function. The method works on the instance but is not an own property.`,
            note: `For "give me everything including methods", you are in prototype-walking territory, which is a different tool.`
          },
          {
            heading: `2.2 Symbols and non-enumerable properties`,
            paragraphs: [
              `Symbol keys are intentionally outside the usual loops. A library can attach bookkeeping under a symbol and be sure that casual iteration, JSON.stringify and Object.keys will not trip over it. The flip side is that your own symbol-keyed data will be silently dropped by Object.entries and by JSON.stringify.`,
              `Non-enumerable properties are the same idea with a different switch. Built-in properties such as an array's length are non-enumerable, which is why Object.keys of an array prints only the indices.`
            ],
            analogy: `A hotel's master key list does not appear in the brochure of rooms guests can book. It exists, but it is deliberately not on the public list.`,
            code: `const audit = Symbol("audit");
const invoice = { id: 301, total: 54, [audit]: "checked by Lena" };

console.log(Object.keys(invoice));
console.log(JSON.stringify(invoice));
console.log(invoice[audit]);
console.log(Object.getOwnPropertySymbols(invoice).length);
console.log(Object.keys([10, 20, 30]));`,
            output: `Prints ["id", "total"], then {"id":301,"total":54}, then checked by Lena, then 1, then ["0", "1", "2"].`,
            note: `If a value disappears from a loop, check whether its key is a symbol before you hunt for a bug elsewhere.`
          },
          {
            heading: `2.3 Strings, arrays and values that are not objects`,
            paragraphs: [
              `These methods convert their argument to an object first. Primitives such as strings and numbers are wrapped, so Object.keys("abc") returns the indices "0", "1", "2" and Object.entries([7, 8]) works as you would hope. A number gives an empty array because it has no own enumerable properties.`,
              `The only inputs that throw are null and undefined, because they cannot be converted. That is the error you will meet in real code when an API returns nothing, and it is worth guarding with a default value.`
            ],
            analogy: `Handing a postal worker an empty envelope is fine, they treat it as a blank letter. Handing them nothing at all, not even an envelope, stops the whole process.`,
            code: `console.log(Object.keys("abc"));
console.log(Object.entries([7, 8]));
console.log(Object.keys(42));

function safeKeys(maybeObject) {
  return Object.keys(maybeObject ?? {});
}

try {
  Object.entries(null);
} catch (error) {
  console.log(error.name + ": " + error.message);
}
console.log(safeKeys(undefined));`,
            output: `Prints ["0","1","2"], then [["0", 7], ["1", 8]], then [], then TypeError: Cannot convert undefined or null to object, then [].`,
            note: `A default of ?? {} at the point where data enters the function is cheaper than a try/catch later.`
          }
        ]
      },
      {
        heading: `3. Key ordering rules`,
        paragraphs: [
          `Objects look unordered, but they have a precise order, and these methods expose it. The rule has three layers. First come keys that look like array indices, meaning non-negative integers up to 4294967294, in ascending numeric order. Then the other string keys in the order they were first added. Symbols come last, in insertion order, but the three methods in this lesson do not return them anyway.`,
          `That rule has been the real behavior in engines for a long time, and the language specification now fixes the order for Object.keys, values, entries and for...in. You can rely on it. What you cannot do is rely on insertion order for keys that look like integers, because the engine moves them to the front, sorted.`,
          `Why does the engine do this? Integer-like keys are stored in an array-like part of the object for speed, separate from the table of named properties. Walking the object means walking the array part first, which is naturally ascending.`
        ],
        analogy: `A school registers pupils with a roll number first, sorted from low to high. Pupils who have not been given a number yet are listed after, in the order they joined.`,
        code: `const shelf = {};
shelf.novel = "A";
shelf[20] = "B";
shelf.atlas = "C";
shelf[3] = "D";
shelf["07"] = "E";

console.log(Object.keys(shelf));
console.log(Object.values(shelf));`,
        output: `Prints ["3", "20", "novel", "atlas", "07"], then ["D", "B", "A", "C", "E"]. Note that "07" is not an integer index, so it stays among the named keys in insertion order.`,
        mistakes: [
          `Using numeric ids as keys and then expecting the entries to come back in the order you inserted them. They will be sorted numerically instead.`,
          `Assuming "01" and 1 are the same key. The first is a string that is not a canonical index, so it lives with the named keys.`
        ],
        subsections: [
          {
            heading: `3.1 Integer-like keys jump the queue`,
            paragraphs: [
              `Canonical integer strings, such as "5" or "120", count as indices. A string like "05", "-1" or "1.5" does not. Only a canonical non-negative integer string (no leading zeros) up to 4294967294 is promoted.`,
              `If you use ids from a database as keys, the ascending order is probably harmless. If you use them to represent a user-chosen order, such as a ranking, it will quietly scramble things.`
            ],
            analogy: `In a theatre queue, ticket-holders with seat numbers are called in numeric order first. Anyone with a named reservation follows in the order they arrived.`,
            code: `const raffle = { "10": "ticket ten", "2": "ticket two", "-1": "negative", "1.5": "fraction", bonus: "extra" };
console.log(Object.keys(raffle));

const big = { "4294967294": "last index", "4294967295": "not an index", "1": "first" };
console.log(Object.keys(big));`,
            output: `Prints ["2", "10", "-1", "1.5", "bonus"], then ["1", "4294967294", "4294967295"].`,
            note: `The cut-off is the largest valid array index, 2 to the power 32 minus 2.`
          },
          {
            heading: `3.2 Insertion order for everything else`,
            paragraphs: [
              `Named keys keep the order in which they were first created. Reassigning an existing key does not move it. Deleting a key and adding it again does, since the second addition is a new creation.`,
              `That makes plain objects a workable ordered record for small, string-keyed data, as long as you remember the rule about integer-like keys. When the order is the point of the data, reach for an array of pairs or a Map.`
            ],
            analogy: `A queue at a bakery: someone who steps out and rejoins goes to the back, but changing what you order does not change your place.`,
            code: `const queue = {};
queue.priya = "bread";
queue.omar = "cake";
queue.lena = "rolls";

queue.priya = "baguette"; // update: same position
delete queue.omar;
queue.omar = "cake"; // re-added: goes to the end

console.log(Object.entries(queue));`,
            output: `Prints [["priya", "baguette"], ["lena", "rolls"], ["omar", "cake"]].`,
            note: `Updating a value never changes the order. Only delete followed by add does.`
          },
          {
            heading: `3.3 When order matters, use a Map`,
            paragraphs: [
              `A Map keeps pure insertion order for any key type, integers included. If your data is "a list of things, keyed by id, in the order the user arranged them", a Map is a more honest representation than an object and removes the surprise.`,
              `You can still use entries thinking: Map has its own entries() method that returns pairs in insertion order, and the pairs convert to an object with Object.fromEntries when you need one for output.`
            ],
            analogy: `A playlist remembers the order you dragged tracks into, regardless of what number each track carries.`,
            code: `const asObject = {};
const asMap = new Map();
for (const rank of [3, 1, 2]) {
  asObject[rank] = "slot " + rank;
  asMap.set(rank, "slot " + rank);
}
console.log(Object.keys(asObject));
console.log([...asMap.keys()]);`,
            output: `Prints ["1", "2", "3"] for the object (sorted), then [3, 1, 2] for the Map (insertion order, and the keys stay numbers).`,
            note: `Notice the object also turned the numbers into strings. A Map preserves the key type.`
          }
        ]
      },
      {
        heading: `4. Object.fromEntries: going back from pairs to an object`,
        paragraphs: [
          `Object.fromEntries is the inverse of Object.entries. You give it any iterable of [key, value] pairs and it builds a plain object. Combine the two and you can transform an object with array methods: entries, then map or filter, then fromEntries.`,
          `Keys are converted to property keys, so non-string keys become strings (symbols stay symbols). If two pairs have the same key, the later one wins. The input can be an array, a Map, a generator, or the result of URLSearchParams entries; anything that yields two-element pairs.`,
          `It builds ordinary data properties on a new object, so no setters and no prototype pollution through the key "__proto__" (that name becomes an ordinary own property here, unlike in an object literal). It is still worth validating where the pairs come from.`
        ],
        analogy: `Fold a paper chart into a list of cards, one per row, edit or remove cards as needed, and then glue the cards back into a chart. Entries folds, fromEntries glues.`,
        code: `const priceList = { pen: 1.2, notebook: 3.5, stapler: 7 };

const withTax = Object.fromEntries(
  Object.entries(priceList).map(([item, price]) => [item, +(price * 1.18).toFixed(2)])
);
console.log(withTax);

const pairs = [["a", 1], ["b", 2], ["a", 99]];
console.log(Object.fromEntries(pairs));`,
        output: `Prints { pen: 1.42, notebook: 4.13, stapler: 8.26 }, then { a: 99, b: 2 }. The duplicate key a took the later value.`,
        mistakes: [
          `Passing a flat array such as ["a", 1, "b", 2]. You get TypeError: Iterator value a is not an entry object.`,
          `Forgetting that duplicate keys overwrite, and losing data when merging two lists of pairs.`
        ],
        subsections: [
          {
            heading: `4.1 Mapping values while keeping the keys`,
            paragraphs: [
              `The standard recipe for "apply this function to every value": convert to entries, map each pair to a new pair with the same key and a changed value, convert back. The key stays, only the value changes.`,
              `Write it once as a small helper and name it clearly. It reads much better than a for...in with a result object being filled in.`
            ],
            analogy: `A shop announces a 10 percent discount. Every price on the board is rewritten, but the product names stay put.`,
            code: `function mapValues(obj, fn) {
  return Object.fromEntries(
    Object.entries(obj).map(([key, value]) => [key, fn(value, key)])
  );
}

const stock = { apples: 40, pears: 12, plums: 0 };
console.log(mapValues(stock, count => count * 2));
console.log(mapValues(stock, (count, name) => name + ":" + count));`,
            output: `Prints { apples: 80, pears: 24, plums: 0 }, then { apples: 'apples:40', pears: 'pears:12', plums: 'plums:0' }.`,
            note: `This copies shallowly. If the values are objects, the new object points to the same inner objects.`
          },
          {
            heading: `4.2 Filtering properties`,
            paragraphs: [
              `Filtering works the same way: filter the entries, then rebuild. It is the neat answer to "give me a copy of this object without the empty fields" or "pick only these keys".`,
              `Checking against a list of allowed keys also makes a decent defence for incoming data: only properties you named get through.`
            ],
            analogy: `Going through a coat pocket and keeping only the things you want to carry onward, leaving the lint behind.`,
            code: `const formInput = { name: "Kiran", phone: "", city: "Pune", note: null };

const cleaned = Object.fromEntries(
  Object.entries(formInput).filter(([, value]) => value !== "" && value !== null)
);
console.log(cleaned);

const allowed = ["name", "city"];
const picked = Object.fromEntries(
  Object.entries(formInput).filter(([key]) => allowed.includes(key))
);
console.log(picked);`,
            output: `Prints { name: 'Kiran', city: 'Pune' } twice.`,
            note: `A filter on truthiness would also drop 0 and false, which are often valid values. Test for the exact empties you mean.`
          },
          {
            heading: `4.3 Building objects from Maps and URL query strings`,
            paragraphs: [
              `Because fromEntries takes any iterable of pairs, a Map converts straight into an object, and so does a URLSearchParams. That makes it a one-liner for turning a query string into a settings object.`,
              `The catch with query strings is repeated keys. ?tag=a&tag=b has two pairs with the same key, and fromEntries keeps the last. If you need all of them, use getAll on the params instead.`
            ],
            analogy: `Collecting the fields from a filled-in paper form into a single record card. If the same box was ticked twice, the later tick wins.`,
            code: `const roomRates = new Map([["single", 80], ["double", 120]]);
console.log(Object.fromEntries(roomRates));

const params = new URLSearchParams("sort=price&page=2&tag=sale&tag=new");
console.log(Object.fromEntries(params));
console.log(params.getAll("tag"));`,
            output: `Prints { single: 80, double: 120 }, then { sort: 'price', page: '2', tag: 'new' }, then ['sale', 'new']. Note that page is the string '2'.`,
            note: `Query parameter values are always strings. Convert numbers explicitly.`
          }
        ]
      },
      {
        heading: `5. Everyday patterns: tallies, inversion, sorting and grouping`,
        paragraphs: [
          `Once you are comfortable with the round trip, many small jobs reduce to the same shape. Build an object as you go (a tally), convert to entries, sort or filter, and print or send. These patterns appear in dashboards, reports and API handlers all the time.`,
          `A note on sorting: sort the entries array, not the object. An object cannot be re-ordered; you can only build a new one, and the integer-like key rule applies again when you do. If the output order matters for display, keep the sorted array and render that.`,
          `Grouping deserves a mention. A newer built-in, Object.groupBy, does the grouping in one call, but it arrived in recent engines (Node 21 and newer, and recent browsers). Node 20 does not have it, so write a small fallback unless your runtime is known to support it.`
        ],
        analogy: `A teacher tallying votes for the class trip writes a mark beside each destination as hands go up, then reads the tally from the biggest to the smallest.`,
        code: `const votes = ["zoo", "museum", "zoo", "beach", "zoo", "museum"];

const tally = {};
for (const choice of votes) {
  tally[choice] = (tally[choice] ?? 0) + 1;
}

const ranking = Object.entries(tally).sort(([, a], [, b]) => b - a);
console.log(tally);
console.log(ranking);`,
        output: `Prints { zoo: 3, museum: 2, beach: 1 }, then [['zoo', 3], ['museum', 2], ['beach', 1]].`,
        mistakes: [
          `Using tally[choice]++ without a starting value. undefined plus one is NaN, so every count becomes NaN.`,
          `Using a plain object as a tally when the keys come from users. A key like "constructor" can collide with inherited names; use Object.create(null) or a Map.`
        ],
        subsections: [
          {
            heading: `5.1 Inverting an object`,
            paragraphs: [
              `Swap keys and values with entries, reverse each pair, then fromEntries. It is the quick way to build a reverse lookup from a code table, as long as the values are unique and string-like. If two keys share a value, the later one wins.`,
              `Values become keys, so they are converted to strings. A value of 1 and a value of "1" end up as the same key.`
            ],
            analogy: `A phone book looks up a number from a name. Flip it and you have a reverse directory that finds a name from a number.`,
            code: `const statusCodes = { ok: 200, created: 201, notFound: 404 };

const byCode = Object.fromEntries(
  Object.entries(statusCodes).map(([name, code]) => [code, name])
);
console.log(byCode);
console.log(byCode[404]);
console.log(Object.keys(byCode));`,
            output: `Prints { '200': 'ok', '201': 'created', '404': 'notFound' }, then notFound, then ['200', '201', '404'].`,
            note: `If values might repeat, build an object of arrays instead of losing the earlier entries.`
          },
          {
            heading: `5.2 Sorting by value and rebuilding`,
            paragraphs: [
              `Sort entries with a comparator that looks at the value half of the pair. The result is an array, which is fine for display. If you convert it back to an object, remember that integer-like keys will be promoted back to the front regardless of your sorting.`,
              `For the common "top N" request, sort, slice, and then map to the format you need. You rarely need an object at the end of that chain.`
            ],
            analogy: `A leaderboard is a sorted list of players, not a different filing system for the players themselves.`,
            code: `const laps = { dev: 74.2, mei: 71.8, tomas: 75.9, ines: 71.1 };

const podium = Object.entries(laps)
  .sort(([, a], [, b]) => a - b)
  .slice(0, 3)
  .map(([name, time], i) => (i + 1) + ". " + name + " " + time + "s");

console.log(podium);`,
            output: `Prints ['1. ines 71.1s', '2. mei 71.8s', '3. dev 74.2s'].`,
            note: `sort mutates the array it is called on, but the array from Object.entries is a fresh copy, so the original object is untouched.`
          },
          {
            heading: `5.3 Grouping with reduce, and Object.groupBy where available`,
            paragraphs: [
              `Grouping means turning a list into an object whose keys are categories and whose values are arrays of members. The reduce version works everywhere. Object.groupBy is shorter, and returns an object with a null prototype, but it is missing in Node 20, so feature-test it before using it.`,
              `The snippet below picks the native method when it exists and falls back otherwise, and prints the same thing either way.`
            ],
            analogy: `Sorting laundry into piles: whites, darks, delicates. Every item goes to exactly one pile, and each pile grows as items arrive.`,
            code: `const orders = [
  { id: 1, city: "Delhi" },
  { id: 2, city: "Pune" },
  { id: 3, city: "Delhi" },
];

const grouped = typeof Object.groupBy === "function"
  ? Object.groupBy(orders, order => order.city)
  : orders.reduce((groups, order) => {
      (groups[order.city] ??= []).push(order.id);
      return groups;
    }, {});

const view = Object.fromEntries(
  Object.entries(grouped).map(([city, list]) => [city, list.map(o => o.id ?? o)])
);
console.log(JSON.stringify(view));`,
            output: `Prints {"Delhi":[1,3],"Pune":[2]} whether or not your Node version has Object.groupBy.`,
            note: `On Node 20 the fallback runs. On Node 21 and later the native method runs, and the final printed result is identical.`
          }
        ]
      },
      {
        heading: `6. Pitfalls, edge cases and performance`,
        paragraphs: [
          `The three methods are easy to use and easy to misuse in a few specific ways. They create new arrays on each call, they only look one level deep, they treat Maps as empty objects, and they say nothing about changes that happen while you loop.`,
          `On the cost side: each call allocates an array proportional to the number of properties, and entries allocates a small array per property as well. For configuration objects and typical API payloads this is trivial. In a hot loop over a large object, or a function that runs thousands of times per second, prefer for...in with hasOwn, or restructure the data.`,
          `Remember also that these are shallow. A value that is itself an object is returned as a reference. Modifying it through the returned array modifies the original, which is the same reference behavior you already know from assignment.`
        ],
        analogy: `Photocopying a stack of folders gives you a new stack of covers, but if the folders themselves are shared, someone scribbling inside one changes it for everybody.`,
        code: `const cart = { owner: "Ila", items: ["tea", "rice"] };

const copy = Object.fromEntries(Object.entries(cart));
copy.owner = "Jai";
copy.items.push("salt");

console.log(cart.owner);
console.log(cart.items);
console.log(copy.items === cart.items);`,
        output: `Prints Ila, then ['tea', 'rice', 'salt'], then true. The top level was copied, the inner array was shared.`,
        mistakes: [
          `Treating the entries copy as a deep clone. Use structuredClone when nested data must be independent.`,
          `Adding or deleting keys while iterating the entries array and expecting the loop to notice. The array is a snapshot.`
        ],
        subsections: [
          {
            heading: `6.1 A Map is not an object`,
            paragraphs: [
              `Object.entries(new Map(...)) returns an empty array, because a Map keeps its data in internal slots rather than as properties. The mistake is easy to make when the data comes from a function that sometimes returns a Map and sometimes an object.`,
              `Use map.entries() or spread the Map for pairs, and Object.fromEntries to convert. For a quick sanity check, print the type before you transform it.`
            ],
            analogy: `Asking a library for the books on your shelf at home. The library has its own shelves, not yours.`,
            code: `const cities = new Map([["Oslo", 700000], ["Bergen", 290000]]);

console.log(Object.entries(cities)); // Wrong way: []
console.log([...cities.entries()]); // Right way
console.log(Object.fromEntries(cities));`,
            output: `Prints [], then [['Oslo', 700000], ['Bergen', 290000]], then { Oslo: 700000, Bergen: 290000 }.`,
            note: `An empty result from Object.entries on a data structure you thought was full is a sign you were handed a Map or a Set.`
          },
          {
            heading: `6.2 Choosing between the methods and plain loops`,
            paragraphs: [
              `For small data, readability wins: entries with map and filter tells the story in a few lines. For very large objects or hot paths, avoid creating intermediate arrays. A for...in loop with Object.hasOwn(obj, key) avoids allocating a keys array and an entry array per property.`,
              `Do not optimize before you measure. Most of the time the allocation cost is dwarfed by whatever you do with the data afterwards.`
            ],
            analogy: `Photocopying a three-page form for each applicant is fine. Photocopying a hundred-page ledger for each applicant is a waste, and you would flip through the original instead.`,
            code: `const bigTable = {};
for (let i = 0; i < 5; i++) bigTable["row" + i] = i * 10;

let total = 0;
for (const key in bigTable) {
  if (Object.hasOwn(bigTable, key)) total += bigTable[key];
}
console.log(total);
console.log(Object.values(bigTable).reduce((a, b) => a + b, 0));`,
            output: `Prints 100 twice. Both approaches give the same answer; the first allocates less.`,
            note: `Object.hasOwn is the modern replacement for obj.hasOwnProperty.call(obj, key).`
          }
        ]
      }
    ],
    challenge: `You receive a stock object like { widgets: 12, gears: 0, bolts: 45, nuts: 3 }. Write a function lowStock(stock, limit) that returns an array of "name (count)" strings for every item with a count at or below the limit, sorted from the lowest count to the highest. Then write a second function that returns a new stock object where every count is doubled, leaving the original untouched.`,
    solution: `function lowStock(stock, limit) {
  return Object.entries(stock)
    .filter(([, count]) => count <= limit)
    .sort(([, a], [, b]) => a - b)
    .map(([name, count]) => name + " (" + count + ")");
}

function doubled(stock) {
  return Object.fromEntries(
    Object.entries(stock).map(([name, count]) => [name, count * 2])
  );
}

const stock = { widgets: 12, gears: 0, bolts: 45, nuts: 3 };
console.log(lowStock(stock, 12));
console.log(doubled(stock));
console.log(stock.widgets);`,
    miniProject: {
      title: `Weekly sales report from a plain object`,
      description: [
        `Take an object of daily sales per product and produce a small report: totals per product, the top seller, products with no sales this week, and a version of the data with prices converted to another currency.`,
        `The code uses keys, values and entries, plus fromEntries for the conversion, and sorts the entries rather than the object.`
      ],
      code: `const weekSales = {
  tea: [12, 15, 9, 20, 18, 7, 11],
  coffee: [30, 28, 35, 31, 40, 52, 47],
  juice: [0, 0, 0, 0, 0, 0, 0],
  biscuits: [5, 8, 6, 9, 4, 12, 10]
};

const totals = Object.fromEntries(
  Object.entries(weekSales).map(([item, days]) => [item, days.reduce((a, b) => a + b, 0)])
);
console.log(totals);

const [topName, topTotal] = Object.entries(totals).sort(([, a], [, b]) => b - a)[0];
console.log("Top seller: " + topName + " with " + topTotal);

const unsold = Object.keys(totals).filter(item => totals[item] === 0);
console.log("No sales: " + unsold.join(", "));

const unitPrice = { tea: 2, coffee: 3, juice: 4, biscuits: 1.5 };
const revenue = Object.fromEntries(
  Object.entries(totals).map(([item, units]) => [item, units * unitPrice[item]])
);
console.log(revenue);
console.log(Object.values(revenue).reduce((a, b) => a + b, 0));`,
      output: `Five lines: { tea: 92, coffee: 263, juice: 0, biscuits: 54 }, then Top seller: coffee with 263, then No sales: juice, then { tea: 184, coffee: 789, juice: 0, biscuits: 81 }, then 1054.`
    },
    commonMistakes: [
      `Calling array methods directly on an object (obj.map, obj.filter) and getting "is not a function". Convert with Object.values or Object.entries first.`,
      `Expecting a Map, Set or class methods to show up in Object.entries. They are not own enumerable string-keyed properties.`,
      `Relying on insertion order for numeric-looking keys such as ids or ranks. Those come out in ascending numeric order.`,
      `Forgetting that Object.keys(null) and Object.entries(undefined) throw TypeError: Cannot convert undefined or null to object.`,
      `Assuming fromEntries keeps both of two pairs with the same key. The last one wins.`,
      `Treating the result of entries then fromEntries as a deep copy. It is shallow.`,
      `Losing symbol-keyed data silently in loops, JSON.stringify and Object.assign-style copies that skip symbols in some patterns.`,
      `Using truthiness (if (value)) to filter entries and dropping valid 0, false and empty-string values.`
    ],
    bestPractices: [
      `Destructure pairs in the callback signature, as in ([name, price]) =>, so the code reads like the data.`,
      `Write tiny named helpers such as mapValues and pick once, then reuse them.`,
      `Sort the entries array for display; do not expect an object to hold a sorted order.`,
      `Use a Map when order, key type or frequent insertion and deletion matters.`,
      `Default untrusted input with ?? {} before calling these methods.`,
      `Test features like Object.groupBy before using them, or write a short fallback for older Node versions.`,
      `Use Object.hasOwn when you do need for...in, and prefer entries for anything small.`,
      `Document when a function returns a shallow copy so callers do not assume independence.`
    ],
    prerequisites: [
      `You should know how objects store properties and how to read them with dot and bracket notation.`,
      `You should be comfortable with array methods such as map, filter, reduce and sort.`,
      `Knowing basic destructuring helps, though the lesson uses it lightly and explains it as it goes.`
    ],
    summary: [
      `Object.keys, values and entries return fresh arrays of an object's own, enumerable, string-keyed properties.`,
      `Symbols, inherited properties and non-enumerable properties are skipped; other tools such as Reflect.ownKeys and getOwnPropertyNames reach them.`,
      `Integer-like keys come out first in ascending order, then other string keys in insertion order.`,
      `Object.fromEntries rebuilds an object from pairs, and later duplicates overwrite earlier ones.`,
      `The entries, transform, fromEntries chain is the standard way to map, filter or invert an object.`,
      `Object.entries on a Map returns an empty array; use the Map's own methods.`,
      `All of these are shallow and allocate arrays, which matters only on large hot paths.`,
      `Object.groupBy exists in newer runtimes, not in Node 20, so feature-test or fall back.`
    ],
    reviewQuestions: [
      {
        question: `Which properties do Object.keys, Object.values and Object.entries include?`,
        answer: `An object's own, enumerable properties whose keys are strings. Inherited properties, non-enumerable properties and symbol keys are excluded. Strings become array-like objects of indices, and null or undefined cause a TypeError.`
      },
      {
        question: `In what order do the keys come back?`,
        answer: `Integer-like keys (canonical non-negative integers) first in ascending numeric order, then other string keys in the order they were added. Re-adding a deleted key places it at the end. Because of this, an object with numeric ids does not preserve insertion order.`,
        code: `const o = { b: 1, 2: "x", a: 2, 1: "y" };
console.log(Object.keys(o));`
      },
      {
        question: `How would you remove all null values from an object without mutating it?`,
        answer: `Convert to entries, filter out the pairs whose value is null, and rebuild with Object.fromEntries. This leaves the original object unchanged and gives a shallow copy of the remaining properties.`,
        code: `const input = { a: 1, b: null, c: 3 };
const out = Object.fromEntries(Object.entries(input).filter(([, v]) => v !== null));
console.log(out);`
      },
      {
        question: `What does Object.entries return for a Map, and why?`,
        answer: `An empty array. A Map stores its items in internal slots, not as own properties, so there is nothing enumerable for Object.entries to find. Use map.entries(), spread the Map, or Object.fromEntries(map) to convert.`
      }
    ],
    faq: [
      {
        question: `How do I loop through an object in JavaScript?`,
        answer: `Use for (const [key, value] of Object.entries(obj)). It visits only the object's own enumerable string-keyed properties and gives you both the name and the value. for...in also works but includes inherited keys, so it often needs a hasOwn check.`,
        code: `for (const [key, value] of Object.entries({ x: 1, y: 2 })) {
  console.log(key, value);
}`
      },
      {
        question: `How do I convert an object to an array in JavaScript?`,
        answer: `Object.values(obj) gives an array of the values, Object.keys(obj) gives the keys, and Object.entries(obj) gives [key, value] pairs. Pick the one that matches the information you need.`
      },
      {
        question: `How do I convert an array of pairs or a Map to an object?`,
        answer: `Pass it to Object.fromEntries. It accepts any iterable of two-element entries, including arrays, Maps and URLSearchParams.`
      },
      {
        question: `Are the keys of a JavaScript object ordered?`,
        answer: `Yes, with a rule: integer-like keys ascend numerically first, then other string keys follow in insertion order. If you need pure insertion order for any key type, use a Map.`
      }
    ],
    furtherReading: [
      { label: `MDN: Object.keys`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/keys` },
      { label: `MDN: Object.entries`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/entries` },
      { label: `MDN: Object.fromEntries`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/fromEntries` },
      { label: `MDN: Enumerability and ownership of properties`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Enumerability_and_ownership_of_properties` }
    ],
    related: [
      { label: `Map and Set`, path: `/javascript/v1/primitives-data-types/map-and-set` },
      { label: `Destructuring assignment`, path: `/javascript/v1/primitives-data-types/destructuring` },
      { label: `Array methods`, path: `/javascript/v1/primitives-data-types/array-methods` },
      { label: `Symbol type`, path: `/javascript/v1/objects/symbol-type` }
    ],
    metaTitle: `Object.keys, Object.values, Object.entries | Learnbyte`,
    metaDescription: `Learn Object.keys, Object.values and Object.entries in JavaScript, plus fromEntries, key ordering rules, skipped symbols, and patterns for transforming objects.`,
    keywords: [`object.keys javascript`, `object.entries`, `object.values`, `object.fromentries`, `javascript object key order`, `loop through object javascript`, `object.groupby`],
    level: `beginner`,
    readTime: 16
  },
  destructuring: {
    title: `JavaScript Destructuring Assignment: Arrays, Objects and Parameters`,
    subtitle: `Pull values out of arrays and objects in one readable line, with defaults, renaming, rest and nesting.`,
    introduction: [
      `Almost every JavaScript program spends a surprising amount of time unpacking things. A function returns a pair, an API hands back a big object, a config has twenty fields and you need three. Without help you write const city = user.address.city; const zip = user.address.zip; over and over, and the real logic gets buried.`,
      `JavaScript destructuring assignment lets you describe the shape you want on the left side of an equals sign and have the language fill in the variables. It works with arrays and objects, supports defaults and renaming, and shows up in function parameters, loops, imports and swaps.`,
      `This lesson moves from the simple forms to the tricky ones: nested patterns, computed keys, defaults that behave differently for undefined and null, parameters with whole option objects, and the exact error messages you get when the thing you are unpacking is not there.`
    ],
    sections: [
      {
        heading: `1. Array destructuring`,
        paragraphs: [
          `Array destructuring matches by position. You write square brackets on the left and list the names you want, in order. The first name gets the first element, the second name the second, and so on. The array itself is not changed. You are copying values out into new variables.`,
          `Under the hood the right side is treated as an iterable. The engine asks it for an iterator and pulls as many values as there are names on the left. That is why destructuring also works on strings, Sets, Maps and generators, not only on arrays. It also explains the error you get when the right side is not iterable: "x is not iterable".`,
          `If the array is shorter than the pattern, the leftover names get undefined. If it is longer, the extra elements are ignored. Neither case throws.`
        ],
        analogy: `A concert ticket shows row, seat and gate in that order. You read it left to right and write each piece on your hand. The ticket stays as it was, and which piece goes where depends only on its position.`,
        code: `const booking = ["Hall B", "Row 4", "Seat 12"];

const [hall, row, seat] = booking;
console.log(hall, "/", row, "/", seat);

const [onlyHall] = booking;
console.log(onlyHall);

const [a, b, c, d] = ["x", "y"];
console.log(c, d);`,
        output: `Prints "Hall B / Row 4 / Seat 12", then Hall B, then undefined undefined, because the source array has only two items.`,
        mistakes: [
          `Destructuring a non-iterable and getting TypeError: {} is not iterable (or 5 is not iterable). Square brackets need an iterable on the right.`,
          `Forgetting the declaration keyword. [hall, row] = booking at the start of a statement works only if hall and row already exist; without let or const you may create accidental globals in sloppy mode.`
        ],
        subsections: [
          {
            heading: `1.1 Skipping elements and taking the rest`,
            paragraphs: [
              `To ignore a position, leave a gap between commas. To collect everything that remains, put three dots before a final name. The rest element is always a real array, and it must be last, because the engine cannot know where "the rest" ends if something follows it.`,
              `Rest copies the remaining elements into a new array. If nothing remains, you get an empty array, not undefined.`
            ],
            analogy: `When you queue at a counter you might ignore the first customer, serve the second, and pass the whole remaining line to a colleague.`,
            code: `const raceResults = ["Lia", "Omar", "Pita", "Quinn", "Rosa"];

const [winner, , third, ...others] = raceResults;
console.log(winner, third);
console.log(others);

const [first, ...none] = ["solo"];
console.log(none);`,
            output: `Prints "Lia Pita", then [ 'Quinn', 'Rosa' ], then [] for the one-element array.`,
            note: `A rest element cannot have a trailing comma and cannot be followed by anything else in the pattern.`
          },
          {
            heading: `1.2 Default values for missing items`,
            paragraphs: [
              `A default goes after an equals sign. It applies only when the incoming value is undefined, which covers both "the array was too short" and "the element is literally undefined". It does not apply to null, 0, false or an empty string, all of which are real values.`,
              `The default expression is evaluated only when needed, so it can be a function call, and it can use names declared earlier in the same pattern.`
            ],
            analogy: `A hotel pre-fills the checkout time on the form with 11:00. If the guest writes any time, that time is used, even 00:00. Only a blank box gets the default.`,
            code: `const [theme = "light", fontSize = 16, sidebar = true] = ["dark", undefined];
console.log(theme, fontSize, sidebar);

const [count = 10] = [null];
console.log(count);

const [x = 1, y = x * 2] = [5];
console.log(x, y);`,
            output: `Prints "dark 16 true", then null (the default is skipped because null is a value), then "5 10".`,
            note: `If you want null to trigger a fallback too, use ?? after destructuring instead of a default.`
          },
          {
            heading: `1.3 Swapping and destructuring return values`,
            paragraphs: [
              `Because the right side is fully evaluated before any assignment, you can swap two variables in one line without a temporary. Functions that return a pair, like a value and an error, or a start and an end, read nicely when the caller destructures the result.`,
              `This is the pattern behind many familiar APIs: you get a tuple-like array back and name the parts yourself at the call site.`
            ],
            analogy: `Two people swap seats in a cinema by standing up at the same time and sitting down in each other's seat, with no need for a third empty chair.`,
            code: `let leftPan = 120;
let rightPan = 75;
[leftPan, rightPan] = [rightPan, leftPan];
console.log(leftPan, rightPan);

function minMax(readings) {
  return [Math.min(...readings), Math.max(...readings)];
}
const [low, high] = minMax([18, 25, 21, 30, 16]);
console.log("range:", low, "to", high);`,
            output: `Prints "75 120", then "range: 16 to 30".`,
            note: `When a line starts with a bracket, put a semicolon on the line before it. Otherwise the previous line and the bracket run together as an index expression.`
          }
        ]
      },
      {
        heading: `2. Object destructuring`,
        paragraphs: [
          `Object destructuring matches by name instead of position. You write curly braces on the left and list the property names you want. Each name creates a variable with the same name and fills it with that property's value. Order does not matter, and you can take as few or as many properties as you like.`,
          `Reading a missing property gives undefined, exactly like normal dot access. Inherited properties count too, since the lookup is a normal property read. The object is not modified.`,
          `One syntax trap: when you destructure into existing variables at the start of a statement, the braces look like a block. Wrap the whole assignment in parentheses: ({ a, b } = obj);. Declarations with const, let or var do not need this.`
        ],
        analogy: `Asking a shop assistant for "the receipt, the warranty card and the charger" from a gift box. You name what you want, and the order in which they come out of the box does not matter.`,
        code: `const member = { name: "Tanvi", plan: "gold", joined: 2021, city: "Kochi" };

const { name, plan } = member;
console.log(name, plan);

const { joined, expires } = member;
console.log(joined, expires);

let name2, plan2;
({ name: name2, plan: plan2 } = member);
console.log(name2, plan2);`,
        output: `Prints "Tanvi gold", then "2021 undefined" (expires does not exist), then "Tanvi gold" again from the parenthesized assignment.`,
        diagram: `pattern:   { name,   plan  }
              |       |
object:   { name: "Tanvi", plan: "gold", ... }

Array patterns match by position, object patterns match by key.`,
        mistakes: [
          `Starting a statement with { a, b } = obj; and getting SyntaxError: Unexpected token '='. Wrap it in parentheses.`,
          `Destructuring null or undefined, which throws TypeError: Cannot destructure property 'a' of 'undefined' as it is undefined.`
        ],
        subsections: [
          {
            heading: `2.1 Renaming properties`,
            paragraphs: [
              `Put a colon after the property name and give the new variable name. The thing on the left of the colon is the property to read; the thing on the right is the variable to create. People mix these up because it resembles object literal syntax, where the order is reversed in spirit (name on the left, value on the right).`,
              `Renaming is the way out of name clashes, such as when two objects both have an id you want to hold at once, or when a property name is not a valid variable name.`
            ],
            analogy: `A shop sends you a parcel labelled "item_code". On your shelf you relabel it "sku" because that is your own naming scheme. The parcel is the same.`,
            code: `const order = { id: 801, customer: { id: 17, name: "Ines" } };

const { id: orderId } = order;
const { id: customerId, name: customerName } = order.customer;
console.log(orderId, customerId, customerName);

const response = { "content-type": "text/html" };
const { "content-type": contentType } = response;
console.log(contentType);`,
            output: `Prints "801 17 Ines", then text/html.`,
            note: `Read { id: orderId } as "take id and call it orderId". After that statement, id itself is not defined.`
          },
          {
            heading: `2.2 Defaults and renaming together`,
            paragraphs: [
              `You can combine both: first the rename, then the default after an equals sign. The syntax is { property: variable = defaultValue }. The same undefined-only rule applies for the default.`,
              `This is the usual way to read optional settings from an options object while keeping the variable names meaningful inside your function.`
            ],
            analogy: `A restaurant form asks for spice level. If the box is blank, the kitchen writes "medium" on the ticket before cooking. A tick for "none" counts as an answer.`,
            code: `const options = { timeout: 0, retries: undefined, label: null };

const { timeout: waitMs = 3000, retries: maxTries = 3, label = "none" } = options;
console.log(waitMs, maxTries, label);

const { mode = "fast" } = {};
console.log(mode);`,
            output: `Prints "0 3 null" (0 and null are kept, undefined gets the default), then fast.`,
            note: `A default of 0 for timeout would never be applied above, because 0 is a defined value. That is usually what you want.`
          },
          {
            heading: `2.3 Collecting the rest of an object`,
            paragraphs: [
              `A rest property in an object pattern gathers every remaining own enumerable property into a new object. It is the neatest way to remove one or two keys from a copy without mutating the original, for example to strip a password before logging a user.`,
              `As with arrays, the rest element must be last. The new object is a shallow copy: nested objects are shared.`
            ],
            analogy: `Taking the invitation and the map out of an envelope and leaving everything else together in a second envelope for later.`,
            code: `const account = { id: 5, email: "sam@example.com", password: "hunter2", plan: "free" };

const { password, ...safeAccount } = account;
console.log(safeAccount);
console.log(Object.hasOwn(account, "password"));
console.log(password.length);`,
            output: `Prints { id: 5, email: 'sam@example.com', plan: 'free' }, then true (the original is untouched), then 7.`,
            note: `The variable password still exists and still holds the secret. Do not log it by accident.`
          }
        ]
      },
      {
        heading: `3. Nested patterns`,
        paragraphs: [
          `Real data is deeply nested, and patterns can be nested to match. Inside an object pattern you can put another object pattern after the colon, or an array pattern. The names you write at the leaves become variables; the names along the path are only used for lookup and do not become variables unless you list them too.`,
          `This is compact for reading values out of a known shape, but it comes with a trap. If any link in the path is missing, destructuring the next level fails: reading from undefined throws. A deeply nested pattern with no defaults is exactly as fragile as writing a.b.c.d without checks.`,
          `A reasonable rule: nest patterns when the shape is guaranteed, such as the result of your own function, and add defaults or use optional chaining when the shape comes from outside.`
        ],
        analogy: `Following directions through a building: floor three, room twelve, shelf two. If the building has no third floor, there is no room twelve to find, and the whole trip stops with the first missing step.`,
        code: `const forecast = {
  city: "Lisbon",
  today: { high: 24, low: 15, wind: { speed: 12, dir: "NW" } },
  next: [{ day: "Tue", high: 26 }, { day: "Wed", high: 22 }]
};

const {
  today: { high, wind: { speed } },
  next: [, { day: secondDay }]
} = forecast;

console.log(high, speed, secondDay);
console.log(typeof today);`,
        output: `Prints "24 12 Wed", then undefined, since today was only a path and not a variable.`,
        mistakes: [
          `Assuming that writing today: { high } also creates a variable called today. It does not. Add a separate const { today } = forecast if you need it.`,
          `Destructuring a nested level that is missing and getting TypeError: Cannot read properties of undefined (reading 'b'), or in the function-parameter form the "Cannot destructure property" message.`
        ],
        subsections: [
          {
            heading: `3.1 Safe nesting with default objects`,
            paragraphs: [
              `A default value can be an empty object or array. Supplying one at each optional level means a missing branch gives you the defaults rather than an exception.`,
              `The default applies when the incoming value at that level is undefined. If the branch is null, you still get an error, since null is a defined value that cannot be destructured.`
            ],
            analogy: `A shop leaves a spare empty box on the shelf where a delivery might be missing, so the picker always has something to look inside.`,
            code: `const reading = { station: "North" };

const { sensors: { temp = null, humidity = null } = {} } = reading;
console.log(temp, humidity);

try {
  const { sensors: { temp: t } = {} } = { sensors: null };
} catch (error) {
  console.log(error.name + ": " + error.message);
}`,
            output: `Prints "null null", then a TypeError because sensors was null rather than undefined. In Node 20 the message reads: Cannot destructure property 'temp' of '{}' as it is null (the quoted source text varies by engine and version).`,
            note: `For data from outside your control, optional chaining with ?? is often easier to read than deep patterns with defaults.`
          },
          {
            heading: `3.2 Mixing array and object patterns`,
            paragraphs: [
              `Lists of records are the most common nested structure: an array of objects. You can reach into the first element and pull named fields in a single pattern, or combine rest with objects to separate a head from a tail.`,
              `The order of reading is left to right, outermost pattern first, so earlier defaults are available to later ones.`
            ],
            analogy: `A reading list on paper: the first row holds a title and an author. You note both from that row and keep the rest of the list for later.`,
            code: `const shelf = [
  { title: "Dune", author: "Herbert", pages: 412 },
  { title: "Kindred", author: "Butler", pages: 264 },
  { title: "Solaris", author: "Lem", pages: 204 }
];

const [{ title, author }, ...remaining] = shelf;
console.log(title, "by", author);
console.log(remaining.map(book => book.title));

const [, { pages: secondPages }] = shelf;
console.log(secondPages);`,
            output: `Prints "Dune by Herbert", then [ 'Kindred', 'Solaris' ], then 264.`,
            note: `Deep patterns are compact but hard to scan. If a pattern needs more than two levels, a couple of plain statements are kinder to the next reader.`
          }
        ]
      },
      {
        heading: `4. Destructuring in function parameters`,
        paragraphs: [
          `You can destructure right in the parameter list. This turns an options object into named, documented inputs: the function signature tells readers exactly which keys it reads, and defaults live next to the names. Callers can pass keys in any order, skip optional ones, and add new options later without changing the positional layout.`,
          `The gotcha is the call with no argument at all. With function f({ a, b }) {} and a call f(), the parameter is undefined, so the engine tries to destructure undefined and throws TypeError: Cannot destructure property 'a' of 'undefined' as it is undefined. The fix is a default for the whole parameter: function f({ a, b } = {}) {}.`,
          `Parameter patterns work in arrow functions, methods and callbacks. In callbacks for map and filter, they let you name the fields of each item right in the arrow's parameter list.`
        ],
        analogy: `Booking a taxi with a form: pickup, destination, passengers. The driver reads the boxes by their labels, so it does not matter in what order you filled them in. A blank form is not an error, it just means all the defaults apply.`,
        code: `function bookTicket({ passenger, seats = 1, meal = "veg" } = {}) {
  return passenger + ": " + seats + " seat(s), meal " + meal;
}

console.log(bookTicket({ passenger: "Neha", seats: 2 }));
console.log(bookTicket({ meal: "vegan", passenger: "Arjun" }));
console.log(bookTicket());`,
        output: `Prints "Neha: 2 seat(s), meal veg", then "Arjun: 1 seat(s), meal vegan", then "undefined: 1 seat(s), meal veg" for the empty call.`,
        mistakes: [
          `Omitting the = {} on the whole parameter and getting TypeError when the caller passes nothing.`,
          `Defaulting inside the pattern but not for the object, which only protects individual keys, not a missing argument.`
        ],
        subsections: [
          {
            heading: `4.1 Named options instead of positional arguments`,
            paragraphs: [
              `Compare createTimer(30, true, false) with createTimer({ seconds: 30, repeat: true, silent: false }). The second call explains itself. As soon as a function has three or more optional inputs, an options object is clearer than a long positional list.`,
              `Inside the function you can destructure once at the top, or directly in the signature, depending on whether you want to see the defaults in the declaration.`
            ],
            analogy: `A pizza order slip with labelled boxes is harder to mix up than shouting "large, thin, extra, no, yes" at the counter.`,
            code: `function startTimer({ seconds, repeat = false, label = "timer" }) {
  return label + " for " + seconds + "s" + (repeat ? " (repeating)" : "");
}

console.log(startTimer({ seconds: 30 }));
console.log(startTimer({ seconds: 90, repeat: true, label: "tea" }));`,
            output: `Prints "timer for 30s", then "tea for 90s (repeating)".`,
            note: `A required option without a default will silently be undefined. Validate the ones that must exist.`
          },
          {
            heading: `4.2 Destructuring in callbacks and loops`,
            paragraphs: [
              `Array methods hand your callback one element at a time. If the elements are objects or pairs, destructuring in the parameter makes the callback body shorter and clearer. The same applies to for...of loops, including loops over Map entries.`,
              `Do not overdo it in long callbacks with many fields; you end up with a parameter list as long as the original object.`
            ],
            analogy: `A cashier reading an item tag aloud as "name, price, quantity" rather than "the item's name, the item's price, the item's quantity".`,
            code: `const cartLines = [
  { sku: "pen", price: 2, qty: 10 },
  { sku: "ink", price: 7, qty: 2 }
];

const lineTotals = cartLines.map(({ sku, price, qty }) => sku + ": " + price * qty);
console.log(lineTotals);

const stockByShop = new Map([["north", 12], ["south", 7]]);
for (const [shop, units] of stockByShop) {
  console.log(shop, units);
}`,
            output: `Prints [ 'pen: 20', 'ink: 14' ], then "north 12", then "south 7".`,
            note: `For arrays of pairs, destructure the pair; for arrays of records, destructure the fields you actually use.`
          }
        ]
      },
      {
        heading: `5. Computed keys, iterables and unusual targets`,
        paragraphs: [
          `The patterns so far use fixed names. You can also use a computed key by writing the key expression in square brackets, so the property name is decided at runtime. You must give it a variable name with a colon, since the engine cannot invent a name from an expression.`,
          `The right side of an array pattern can be any iterable, including strings, Sets and generator functions. The engine pulls only the values it needs; with a generator, that means the generator runs only as far as the pattern requires. The right side of an object pattern can be any value that is not null or undefined, which means strings and numbers work too: const { length } = "hello" reads the length property of the string wrapper.`,
          `Finally, the target does not have to be a fresh variable. In an assignment (not a declaration) the targets can be object properties or array elements, such as [obj.first, obj.second] = list. That is handy for filling an existing structure, and it is one more place where order of evaluation matters.`
        ],
        analogy: `A lookup in a filing cabinet where the drawer label is written on a sticky note you pick at the last minute: the key is not fixed in advance, but the drawer is still found by name.`,
        code: `const field = "email";
const { [field]: contact } = { email: "dev@example.com", phone: "123" };
console.log(contact);

const [firstChar, secondChar] = "go";
console.log(firstChar, secondChar);

const { length } = "destructure";
console.log(length);

function* ticketNumbers() {
  console.log("generating 1");
  yield 101;
  console.log("generating 2");
  yield 102;
  console.log("generating 3");
  yield 103;
}
const [one, two] = ticketNumbers();
console.log(one, two);`,
        output: `Prints dev@example.com, then "g o", then 11, then "generating 1", "generating 2", then "101 102". The third yield never runs, because the pattern asked for only two values.`,
        mistakes: [
          `Writing { [field] } without a variable name and getting SyntaxError. A computed key requires : name.`,
          `Assuming a generator will be fully consumed. It is closed after the pattern is satisfied, and values you did not name are never produced.`
        ],
        subsections: [
          {
            heading: `5.1 Destructuring Sets, Maps and strings`,
            paragraphs: [
              `Any iterable works in an array pattern. A Set gives its values in insertion order; a Map gives [key, value] pairs, so you can destructure one entry as a nested pair. A string iterates by code points, which handles emoji and other characters outside the basic range correctly.`,
              `Be careful with order assumptions: Sets and Maps are ordered by insertion, but plain objects used as an iterable are not iterable at all.`
            ],
            analogy: `Handing someone a pack of cards and asking for the top two. It does not matter what kind of pack it is, as long as you can deal from it in order.`,
            code: `const visitors = new Set(["Wen", "Ola", "Pim"]);
const [firstVisitor, secondVisitor] = visitors;
console.log(firstVisitor, secondVisitor);

const rates = new Map([["usd", 83], ["eur", 90]]);
const [[firstCode, firstRate]] = rates;
console.log(firstCode, firstRate);

const [head, ...tail] = "wave";
console.log(head, tail);`,
            output: `Prints "Wen Ola", then "usd 83", then "w [ 'a', 'v', 'e' ]".`,
            note: `Spread and rest on a string split by code point, not by UTF-16 unit, so most emoji survive.`
          },
          {
            heading: `5.2 Assigning into existing structures`,
            paragraphs: [
              `In a plain assignment the left-hand targets can be anything assignable: a property of another object, an array element, an already-declared variable. This lets you copy several fields across or fill a state object in one statement.`,
              `Keep an eye on readability. Mixing many targets in one pattern makes it hard to tell what changes.`
            ],
            analogy: `Moving items from a delivery box into labelled drawers that already exist in your cabinet.`,
            code: `const profile = { first: "", last: "" };
[profile.first, profile.last] = "Maya Rao".split(" ");
console.log(profile);

const scores = [0, 0, 0];
[scores[2], scores[0]] = [95, 70];
console.log(scores);

const settings = {};
({ a: settings.width, b: settings.height } = { a: 800, b: 600 });
console.log(settings);`,
            output: `Prints { first: 'Maya', last: 'Rao' }, then [ 70, 0, 95 ], then { width: 800, height: 600 }.`,
            note: `The parentheses around the object-pattern assignment are required when the statement would otherwise start with a brace.`
          }
        ]
      },
      {
        heading: `6. Pitfalls with undefined, null and error messages`,
        paragraphs: [
          `Most destructuring bugs share one cause: the thing being unpacked is not what you thought. Undefined and null cannot be destructured at all, in either form. An object pattern on them throws TypeError: Cannot destructure property 'x' of 'undefined' as it is undefined. An array pattern on a non-iterable throws a message such as TypeError: undefined is not iterable (cannot read property Symbol(Symbol.iterator)), where the exact wording varies by engine and version.`,
          `Default values only trigger for undefined. A property that holds null passes straight through, and the default is ignored. That surprises people reading JSON from a database, where missing values often arrive as null. If you want a fallback for both, destructure first and then apply ?? to the variable.`,
          `Also remember that destructuring copies values, not references to variables. If the value is an object, you receive a reference to the same object, so changing a property through the new variable changes the original.`
        ],
        analogy: `Ordering a coffee: if the cup is missing, you cannot add milk to it. And "no milk" written on the slip is different from the milk box being blank, since one is an answer and the other is a gap.`,
        code: `function readDiscount({ code, percent } = {}) {
  return code + ":" + percent;
}

try {
  readDiscount(null);
} catch (error) {
  console.log(error.name + ": " + error.message);
}

console.log(readDiscount(undefined));

const { rate = 5 } = { rate: null };
const { rate: rate2 } = { rate: null };
console.log(rate, rate2 ?? 5);`,
        output: `Prints a TypeError whose message starts with "Cannot destructure property 'code' of" and ends with "as it is null." (the text in the middle differs by Node version), then "undefined:undefined" for the undefined call, then "null 5".`,
        mistakes: [
          `Using a default for the whole parameter (= {}) and assuming it also protects against null. It does not; only undefined triggers a default.`,
          `Expecting a default to replace null. Use ?? in a second step.`
        ],
        subsections: [
          {
            heading: `6.1 Reading the error messages`,
            paragraphs: [
              `Two error families cover most failures. "Cannot destructure property 'a' of 'x' as it is undefined" means an object pattern met undefined or null. "x is not iterable" means an array pattern met something without Symbol.iterator, such as a plain object or number.`,
              `Both tell you the source of the problem if you read the variable name in the message. Trace where that value came from, usually an API result or a function that returned nothing on one branch.`
            ],
            analogy: `A parcel that is returned unopened with a note: "no such address" or "address is not a street". Each note points to a different mistake.`,
            code: `const attempts = [
  () => { const { a } = undefined; },
  () => { const { a } = null; },
  () => { const [x] = 5; },
  () => { const [x] = { key: 1 }; }
];

for (const attempt of attempts) {
  try {
    attempt();
  } catch (error) {
    console.log(error.message);
  }
}`,
            output: `Four lines in Node 20: "Cannot destructure property 'a' of 'undefined' as it is undefined.", "Cannot destructure property 'a' of 'null' as it is null.", "5 is not iterable", and a last message that says the object literal is not iterable, such as "{(intermediate value)} is not iterable" (the exact text varies between versions).`,
            note: `Wording changes between engines; the category of the error is what matters.`
          },
          {
            heading: `6.2 Shared references and shallow copies`,
            paragraphs: [
              `Destructuring does not clone. If a property holds an array or object, the variable you create points to the very same one. That makes rest properties and nested reads cheap, and it also means mutations leak back to the source.`,
              `If you need independence, copy the part you will change, with spread for a shallow copy or structuredClone for a deep one.`
            ],
            analogy: `Taking the key to a locker out of an envelope does not give you a copy of the locker. Whatever you put in it is in the same locker for everyone with a key.`,
            code: `const wallet = { owner: "Dilip", cards: ["visa", "metro"] };

const { cards } = wallet;
cards.push("library");
console.log(wallet.cards);

const { cards: safeCards } = structuredClone(wallet);
safeCards.pop();
console.log(wallet.cards.length, safeCards.length);`,
            output: `Prints [ 'visa', 'metro', 'library' ], then "3 2".`,
            note: `A const binding only prevents reassigning the variable. The object it points to can still change.`
          }
        ]
      }
    ],
    challenge: `Write a function summarizeTrip({ from, to, legs = [] } = {}) that returns a string like "Pune -> Goa (2 stops: Satara, Kolhapur)" using destructuring. Each leg is an object { stop, km }. Use a nested pattern to read the first leg's stop, rest to collect the others, and swap two variables to build a "return trip" string. Make sure the function does not crash when called with no argument.`,
    solution: `function summarizeTrip({ from = "?", to = "?", legs = [] } = {}) {
  const [{ stop: firstStop } = {}, ...otherLegs] = legs;
  const names = [firstStop, ...otherLegs.map(({ stop }) => stop)].filter(Boolean);
  let start = from;
  let end = to;
  [start, end] = [end, start];
  const outbound = from + " -> " + to + " (" + names.length + " stops: " + names.join(", ") + ")";
  return outbound + " | back: " + start + " -> " + end;
}

console.log(summarizeTrip({
  from: "Pune",
  to: "Goa",
  legs: [{ stop: "Satara", km: 110 }, { stop: "Kolhapur", km: 120 }]
}));
console.log(summarizeTrip());`,
    miniProject: {
      title: `Student marks importer`,
      description: [
        `Process a batch of raw student records that arrive as arrays and objects of uneven quality. The importer pulls out the fields it needs with defaults, ranks the students, and splits off the best performer from the rest.`,
        `The code combines array patterns, object patterns with renames and defaults, nested access, rest, parameter destructuring and a swap.`
      ],
      code: `const rawRows = [
  { id: "s1", profile: { name: "Aditi" }, marks: [88, 92, 79] },
  { id: "s2", profile: { name: "Bela" }, marks: [65, 70] },
  { id: "s3", marks: [91, 95, 99, 100] },
  { id: "s4", profile: { name: "Chirag" } }
];

function normalise({ id, profile: { name = "unknown" } = {}, marks = [] }) {
  const [first = 0, second = 0, ...extra] = marks;
  const total = [first, second, ...extra].reduce((a, b) => a + b, 0);
  return { id, name, best: Math.max(first, second, ...extra), total };
}

const students = rawRows.map(normalise);
const [topper, ...others] = [...students].sort((a, b) => b.total - a.total);

console.log(topper.name, topper.total);
console.log(others.map(({ id, name }) => id + ":" + name));

let leftName = topper.name;
let rightName = others[0].name;
[leftName, rightName] = [rightName, leftName];
console.log(leftName, rightName);
console.log(students.find(({ id }) => id === "s4"));`,
      output: `Four lines: "unknown 385" (s3 has no profile, so the name defaults and the total is 91+95+99+100), then [ 's1:Aditi', 's2:Bela', 's4:Chirag' ], then "Aditi unknown", then { id: 's4', name: 'Chirag', best: 0, total: 0 }.`
    },
    commonMistakes: [
      `Destructuring a value that might be undefined or null without a default and getting TypeError: Cannot destructure property 'x' of 'undefined' as it is undefined.`,
      `Forgetting = {} on a parameter pattern, so calling the function with no arguments crashes.`,
      `Expecting defaults to apply to null. They apply only to undefined.`,
      `Mixing up rename syntax: { id: orderId } creates orderId, not id.`,
      `Starting a statement with { a } = obj without parentheses and getting SyntaxError.`,
      `Assuming nested pattern names such as today in { today: { high } } become variables.`,
      `Treating destructuring as a deep copy. Objects and arrays are shared by reference.`,
      `Writing nested patterns three or four levels deep that nobody can read.`
    ],
    bestPractices: [
      `Destructure in the function signature for option objects, and give the whole parameter a default object.`,
      `Keep patterns shallow. Two levels is plenty; for deeper reads, use a plain statement or optional chaining.`,
      `Rename on the way in when a name clashes or is unclear, instead of reassigning later.`,
      `Use ?? after destructuring when you want null to fall back as well.`,
      `Use object rest to remove keys from a copy, and remember it is shallow.`,
      `Put a semicolon before a line that begins with a bracket or parenthesis, or use a formatter that does it for you.`,
      `Prefer array destructuring for small ordered tuples and object destructuring for named records.`
    ],
    prerequisites: [
      `You should know how arrays and objects store values and how to read them by index and by property name.`,
      `You should be comfortable with function parameters and return values, and with const and let.`,
      `Knowing the difference between undefined and null helps, since the defaults behave differently for each.`
    ],
    summary: [
      `Array patterns match by position using any iterable; object patterns match by property name.`,
      `Defaults fill in only for undefined, never for null, 0, false or an empty string.`,
      `Rename with a colon: { id: orderId } reads id and creates orderId.`,
      `Rest gathers the remaining items into a new array or object, and must be last.`,
      `Nested patterns do not create variables for the path names, and a missing level throws unless you give a default.`,
      `Parameter destructuring gives named options, but needs = {} on the parameter to survive a missing argument.`,
      `Destructuring copies values and references, not objects, so it is shallow.`,
      `Both common errors, "Cannot destructure property" and "is not iterable", mean the source was not what you assumed.`
    ],
    reviewQuestions: [
      {
        question: `What is the difference between a default value in a pattern and the nullish coalescing operator?`,
        answer: `A default in a pattern applies only when the value is undefined. The ?? operator applies for both undefined and null. Use ?? when null should also fall back, which is common for JSON data from a database.`,
        code: `const { n = 1 } = { n: null };
const { m } = { m: null };
console.log(n, m ?? 1);`
      },
      {
        question: `Why does function f({ a }) {} throw when called as f()?`,
        answer: `With no argument the parameter is undefined, and an object pattern cannot destructure undefined. Giving the parameter a default object, function f({ a } = {}) {}, makes the call safe. A call with null still throws, since only undefined triggers defaults.`
      },
      {
        question: `How do you swap two variables without a temporary variable?`,
        answer: `Use an array pattern assignment with an array literal on the right: [a, b] = [b, a]. The right side is built completely before assignment, so no value is lost. Put a semicolon on the line before it.`,
        code: `let a = 1, b = 2;
[a, b] = [b, a];
console.log(a, b);`
      },
      {
        question: `Does destructuring create a copy of nested objects?`,
        answer: `No. The new variable references the same nested object, so changes made through it are visible in the original. Use structuredClone or a spread copy when you need independence.`
      }
    ],
    faq: [
      {
        question: `How do I rename a variable when destructuring an object in JavaScript?`,
        answer: `Write the property name, a colon, and the new variable name: const { id: userId } = user. The property id is read and the variable userId is created. You can add a default after it, as in { id: userId = 0 }.`
      },
      {
        question: `How do I set default values in JavaScript destructuring?`,
        answer: `Add an equals sign and the default after the name: const { size = "M" } = options or const [x = 0] = list. It applies only when the value is undefined.`,
        code: `const { size = "M", color = "red" } = { color: "blue" };
console.log(size, color);`
      },
      {
        question: `Why do I get "Cannot destructure property of undefined"?`,
        answer: `The value on the right is undefined or null. Check where it comes from: a missing function argument, an API response with no data, or a nested object that does not exist. Add a default object, or guard the value before destructuring.`
      },
      {
        question: `Can I destructure inside function parameters?`,
        answer: `Yes. Write the pattern where the parameter name would go, and give the whole parameter a default of {} or [] if callers might omit it.`
      }
    ],
    furtherReading: [
      { label: `MDN: Destructuring assignment`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Destructuring_assignment` },
      { label: `MDN: Default parameters`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Functions/Default_parameters` },
      { label: `MDN: Rest parameters`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Functions/rest_parameters` },
      { label: `ECMAScript specification`, url: `https://tc39.es/ecma262/` }
    ],
    related: [
      { label: `Rest parameters and spread syntax`, path: `/javascript/v1/advanced-working/spread-syntax` },
      { label: `Object.keys, values, entries`, path: `/javascript/v1/primitives-data-types/values-entries` },
      { label: `Arrays`, path: `/javascript/v1/primitives-data-types/arrays` },
      { label: `Optional chaining`, path: `/javascript/v1/objects/optional-chaining` }
    ],
    metaTitle: `JavaScript Destructuring Assignment Guide | Learnbyte`,
    metaDescription: `Learn JavaScript destructuring assignment for arrays and objects: defaults, renaming, rest, nested patterns, function parameters, swapping and null pitfalls.`,
    keywords: [`javascript destructuring`, `destructuring assignment`, `array destructuring`, `object destructuring`, `default values destructuring`, `rest operator`, `destructure function parameters`],
    level: `beginner`,
    readTime: 18
  },
  'date-and-time': {
    title: `JavaScript Date and Time: Creating, Parsing, Formatting and Date Math`,
    subtitle: `Understand what a Date really holds, avoid the month and timezone traps, and format and calculate dates with confidence.`,
    introduction: [
      `Working with dates in JavaScript looks simple until the first bug report arrives from a user in another country. A booking shows the wrong day. A report is off by one at midnight. A date that was January 31 turns into March 2. Nearly all of these come from not knowing what a JavaScript Date object actually stores.`,
      `A Date is one number: milliseconds since a fixed moment in 1970, always counted in UTC. Everything else, the year, the month, the hour you see on screen, is a view calculated from that number, either for your local timezone or for UTC. Once that sinks in, most of the surprising behavior becomes predictable.`,
      `In this lesson you will create dates in every way the language allows, learn why months start at zero, see how timestamps work, compare UTC and local time, parse strings without getting burned, format with Intl.DateTimeFormat, do date math safely, and get a short look at the Temporal API that is meant to replace most of this pain.`
    ],
    sections: [
      {
        heading: `1. Creating Date objects`,
        paragraphs: [
          `You create a date with the new Date constructor, and what you pass decides what you get. With no arguments you get the current moment. With one number you get that many milliseconds after the epoch (midnight at the start of 1 January 1970, UTC). With one string the engine tries to parse it. With two or more numbers you get a date built from year, month, day, hour, minute, second and millisecond, interpreted in the local timezone.`,
          `Date.now() returns the current timestamp as a plain number without creating an object, which is what you want for timing and for stamps. Calling Date() without new returns a string of the current time and ignores any arguments, which is almost never what you intended.`,
          `Internally the object holds one number, called the time value. It has a range of about plus or minus 8.64e15 milliseconds around the epoch, roughly 271,000 years either side. Anything outside it, or anything that cannot be parsed, gives an invalid date whose time value is NaN.`
        ],
        analogy: `A date is like a stopwatch that started at a specific moment in 1970. The object stores only how many milliseconds have passed on that stopwatch. Whether you call that moment Tuesday evening or Wednesday morning depends on which timezone's clock you read it on.`,
        code: `const fromNumber = new Date(0);
console.log(fromNumber.toISOString());

const fromParts = new Date(2024, 4, 17, 9, 45);
console.log(fromParts.getFullYear(), fromParts.getMonth(), fromParts.getDate());

const fromIso = new Date("2024-05-17T09:45:00Z");
console.log(fromIso.getTime());

console.log(typeof Date.now(), typeof Date());`,
        output: `Prints 1970-01-01T00:00:00.000Z, then "2024 4 17", then 1715939100000, then "number string". The month prints as 4 because May is month number 4.`,
        mistakes: [
          `Calling Date() without new and getting a string rather than an object.`,
          `Passing a string where you meant parts, such as new Date("2024", "5"). Mixed forms behave unexpectedly; keep arguments consistent.`
        ],
        subsections: [
          {
            heading: `1.1 Months start at zero`,
            paragraphs: [
              `January is 0 and December is 11. The day of the month, on the other hand, starts at 1. The inconsistency is a leftover from the language's early design and nobody has dared to change it. It bites every new JavaScript developer exactly once, usually when they pass 12 for December and get January of the following year.`,
              `The weekday from getDay() also starts at zero, with Sunday as 0 and Saturday as 6. Name arrays are a clear way to turn these numbers into text.`
            ],
            analogy: `Floors in some buildings start with the ground floor labelled 0. The first floor up is 1. Nothing is wrong, but visitors need to know the convention before pressing the lift button.`,
            code: `const launch = new Date(2024, 11, 25); // December 25
console.log(launch.getMonth(), launch.getDate(), launch.getDay());

const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
console.log(monthNames[launch.getMonth()]);

// Wrong way: this is January 2025, not December
console.log(new Date(2024, 12, 25).getMonth());`,
            output: `Prints "11 25 3" (it is a Wednesday), then Dec, then 0.`,
            note: `Passing a month of 12 or more does not throw. It rolls into the next year, silently.`
          },
          {
            heading: `1.2 Overflow, rollover and two-digit years`,
            paragraphs: [
              `When you build a date from parts, values that are out of range carry over into the next unit instead of raising an error. Day 32 of January becomes February 1. Month 14 becomes February of the next year. A day of 0 means the last day of the previous month, a trick that is handy for finding month lengths.`,
              `Years from 0 to 99 are treated as 1900 to 1999 when passed as numbers to the multi-argument constructor. So new Date(99, 0, 1) is 1999, not the year 99. Always pass four-digit years.`
            ],
            analogy: `An odometer that rolls from 999 to 1000 instead of showing an error. The extra just spills into the next column.`,
            code: `const overflow = new Date(2024, 0, 32);
console.log(overflow.getMonth(), overflow.getDate());

const leapEnd = new Date(2024, 2, 0); // day 0 of March
console.log(leapEnd.getDate());

const nonLeapEnd = new Date(2023, 2, 0);
console.log(nonLeapEnd.getDate());

console.log(new Date(99, 0, 1).getFullYear());`,
            output: `Prints "1 1" (February 1), then 29 (days in February 2024), then 28, then 1999.`,
            note: `Day 0 of next month is the standard way to ask how many days a month has.`
          },
          {
            heading: `1.3 Invalid Date`,
            paragraphs: [
              `If the arguments cannot produce a real moment, the constructor does not throw. It gives you a Date whose time value is NaN. Printing it shows "Invalid Date", every getter returns NaN, and toISOString throws a RangeError. This is an easy bug to miss, since the object looks real until you use it.`,
              `Check with Number.isNaN(date.getTime()) or the shorter Number.isNaN(+date) before trusting a date that came from user input.`
            ],
            analogy: `A form with a date box where someone wrote "tomorrow-ish". The form is accepted, but the box holds nothing you can compute with.`,
            code: `const broken = new Date("not a date");
console.log(String(broken));
console.log(broken.getTime());
console.log(Number.isNaN(broken.getTime()));

try {
  broken.toISOString();
} catch (error) {
  console.log(error.name + ": " + error.message);
}`,
            output: `Prints Invalid Date, then NaN, then true, then "RangeError: Invalid time value".`,
            note: `new Date(undefined) is invalid too, while new Date(null) is the epoch (null becomes 0). Easy to confuse.`
          }
        ]
      },
      {
        heading: `2. Timestamps: the number behind the object`,
        paragraphs: [
          `Because a Date is a number, you can do arithmetic with it. getTime() returns the number of milliseconds since the epoch, valueOf() returns the same, and the unary plus operator uses valueOf. Subtracting two dates therefore yields the difference in milliseconds, and comparing with the less-than and greater-than operators works as you expect.`,
          `Equality is the exception. Two Date objects are objects, so == and === compare identity, not time. Two dates for the same moment are not equal unless you compare their numbers.`,
          `Timestamps in milliseconds are what you store in databases, send over APIs and use for caching. Some systems use seconds instead (Unix time), so divide or multiply by 1000 when you cross that boundary. Mixing the two is a classic reason for dates in 1970 or in the year 50,000.`
        ],
        analogy: `Two people each hold a printed ticket for the same event. The tickets are physically different pieces of paper, but they carry the same seat number. To tell whether they are for the same seat you compare the numbers, not the paper.`,
        code: `const a = new Date(Date.UTC(2024, 5, 1, 12, 0));
const b = new Date(Date.UTC(2024, 5, 1, 12, 0));
const c = new Date(Date.UTC(2024, 5, 2, 12, 0));

console.log(a === b);
console.log(a.getTime() === b.getTime());
console.log(a < c);
console.log((c - a) / 3600000, "hours");`,
        output: `Prints false, true, true, then "24 hours".`,
        mistakes: [
          `Comparing dates with == or === and getting false for the same moment. Compare getTime() values.`,
          `Treating a Unix timestamp in seconds as milliseconds and ending up in January 1970.`
        ],
        subsections: [
          {
            heading: `2.1 Measuring elapsed time`,
            paragraphs: [
              `To time how long something took, subtract two timestamps. Date.now() is fine for coarse measurements, like "this request took about 240 ms". For fine-grained benchmarks use performance.now(), which is monotonic and has sub-millisecond resolution. The system clock can be adjusted while your code runs, so Date.now() is unsuitable for short precise intervals.`,
              `Formatting a duration is a separate job. Divide and take remainders to split it into hours, minutes and seconds.`
            ],
            analogy: `Noting the time on a wall clock when the pizza goes into the oven and again when it comes out. The difference is the cooking time, but if someone resets the wall clock in the middle, your answer is wrong.`,
            code: `function formatDuration(ms) {
  const totalSeconds = Math.floor(ms / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return hours + "h " + minutes + "m " + seconds + "s";
}

const checkIn = Date.UTC(2024, 7, 1, 8, 15, 0);
const checkOut = Date.UTC(2024, 7, 1, 17, 40, 30);
console.log(formatDuration(checkOut - checkIn));

const started = performance.now();
const waited = performance.now() - started;
console.log(waited >= 0);`,
            output: `Prints "9h 25m 30s", then true.`,
            note: `For timing code, use performance.now(). For calendar moments, use Date.`
          },
          {
            heading: `2.2 Dates are mutable: copy before you change`,
            paragraphs: [
              `Setters such as setDate and setMonth change the object in place, and assignment copies a reference. So a function that receives a date and calls a setter on it modifies the caller's date too. This causes some of the most frustrating date bugs, where a "next week" calculation quietly shifts the original deadline.`,
              `Copy first with new Date(original), or new Date(original.getTime()), and then modify the copy.`
            ],
            analogy: `Lending a colleague your calendar page and finding they crossed things out. A photocopy would have been safer.`,
            code: `function addDays(date, days) {
  const copy = new Date(date);
  copy.setUTCDate(copy.getUTCDate() + days);
  return copy;
}

function addDaysBroken(date, days) {
  date.setUTCDate(date.getUTCDate() + days);
  return date;
}

const deadline = new Date(Date.UTC(2024, 8, 10));
addDays(deadline, 7);
console.log(deadline.toISOString().slice(0, 10));

addDaysBroken(deadline, 7); // Wrong way: mutates the caller's object
console.log(deadline.toISOString().slice(0, 10));`,
            output: `Prints 2024-09-10, then 2024-09-17.`,
            note: `A frozen Date still lets you call setters, because the time value is internal state, not a property.`
          },
          {
            heading: `2.3 Sorting and finding the latest date`,
            paragraphs: [
              `Sorting dates works when you subtract them in the comparator, since the difference is a number. Math.max and Math.min also work on dates because they convert arguments with valueOf, but they return a number, so wrap the result in new Date to get an object back.`,
              `Sorting the default way (no comparator) converts elements to strings, which orders dates alphabetically as text and gives wrong results.`
            ],
            analogy: `Arranging invoice stubs by the number printed on them, not by what the stub looks like.`,
            code: `const releases = [
  new Date(Date.UTC(2024, 3, 1)),
  new Date(Date.UTC(2023, 10, 20)),
  new Date(Date.UTC(2024, 0, 15))
];

const sorted = [...releases].sort((x, y) => x - y);
console.log(sorted.map(d => d.toISOString().slice(0, 10)));

const latest = new Date(Math.max(...releases));
console.log(latest.toISOString().slice(0, 10));`,
            output: `Prints [ '2023-11-20', '2024-01-15', '2024-04-01' ], then 2024-04-01.`,
            note: `Copy the array before sorting if you still need the original order.`
          }
        ]
      },
      {
        heading: `3. UTC versus local time`,
        paragraphs: [
          `Every Date has two faces. The UTC face is the same everywhere in the world: getUTCHours, getUTCDate, toISOString. The local face is computed using the timezone of the machine running the code: getHours, getDate, toString. The underlying number is identical for both.`,
          `This is why the same code gives different output in different places. A server in London, a laptop in Mumbai and a phone in New York all agree on getTime() for the same moment and disagree on getHours(). Anything stored or transmitted should be in UTC, and the conversion to local time belongs at the moment of display.`,
          `Daylight saving time makes local time worse. On the night clocks change, a local day is 23 or 25 hours long, and some local times either do not exist or happen twice. Never assume that a day is 24 hours when you work with local fields.`
        ],
        analogy: `A single flight departs at one instant. On the departures board in Delhi it says one time, in Paris another. The flight did not change, only the clock on the wall.`,
        code: `const moment = new Date(Date.UTC(2024, 0, 15, 22, 30)); // 22:30 UTC

console.log(moment.getUTCHours());
console.log(moment.toISOString());

const inTokyo = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Tokyo", dateStyle: "short", timeStyle: "short"
}).format(moment);
const inLondon = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Europe/London", dateStyle: "short", timeStyle: "short"
}).format(moment);
console.log(inTokyo);
console.log(inLondon);`,
        output: `Prints 22, then 2024-01-15T22:30:00.000Z, then "16/01/2024, 07:30" for Tokyo (already the next day), then "15/01/2024, 22:30" for London in winter.`,
        mistakes: [
          `Using getDate() or getHours() on a server and being surprised that results change when the server's timezone changes.`,
          `Assuming a day always has 24 hours when adding 24 * 60 * 60 * 1000 milliseconds. Around a daylight saving switch that lands on the wrong local day.`
        ],
        subsections: [
          {
            heading: `3.1 getHours versus getUTCHours`,
            paragraphs: [
              `Each getter has a UTC twin: getFullYear and getUTCFullYear, getMonth and getUTCMonth, and so on. Pick one family and use it consistently within a calculation. Mixing a local getter with a UTC setter produces results that are off by the timezone offset.`,
              `getTimezoneOffset returns the difference in minutes between UTC and local time for that particular date, positive when local time is behind UTC. Because it depends on the date (daylight saving), you cannot reuse one offset for all dates in a year.`
            ],
            analogy: `Measuring a room in metres in one corner and in feet in another and adding the numbers together. Each is fine, but not mixed.`,
            code: `const sample = new Date(2024, 6, 1, 12, 0); // built from LOCAL parts

console.log(sample.getHours());
console.log(sample.getTime() === Date.UTC(2024, 6, 1, 12, 0) + sample.getTimezoneOffset() * 60000);

const utcSample = new Date(Date.UTC(2024, 6, 1, 12, 0));
console.log(utcSample.getUTCHours());`,
            output: `Prints 12 (local fields give back what you put in), then true (the same wall-clock numbers in UTC and in local time differ by exactly the offset), then 12.`,
            note: `The second line prints true in every timezone, which is the point: the offset, in minutes, is the whole difference.`
          },
          {
            heading: `3.2 Date.UTC and building dates in UTC`,
            paragraphs: [
              `Date.UTC takes the same parts as the constructor but treats them as UTC and returns a timestamp, not a Date. Pass it to new Date to get an object. This is the safest way to build a date from calendar parts when you do not want the timezone of the machine involved.`,
              `It is also how you can write tests that give identical results on every developer's laptop and on the build server.`
            ],
            analogy: `Booking an international call by agreeing on "14:00 Greenwich time" rather than "2 pm", so both sides know which clock is meant.`,
            code: `const timestamp = Date.UTC(2025, 0, 1, 0, 0, 0);
const newYear = new Date(timestamp);

console.log(timestamp);
console.log(newYear.toISOString());
console.log(newYear.toUTCString());
console.log(newYear.getUTCDay()); // 3 = Wednesday`,
            output: `Prints 1735689600000, then 2025-01-01T00:00:00.000Z, then "Wed, 01 Jan 2025 00:00:00 GMT", then 3.`,
            note: `Date.UTC with one argument (just the year) works, but months are still zero-based.`
          },
          {
            heading: `3.3 Daylight saving and the 24-hour day myth`,
            paragraphs: [
              `Adding 24 hours of milliseconds to a local date is not the same as moving to the same time tomorrow when a clock change occurs in between. To move by calendar days, change the date fields (setDate with getDate plus one) instead of adding raw milliseconds, or do all your arithmetic in UTC where days really are 24 hours.`,
              `The safest policy: store UTC, compute in UTC, and convert to a named timezone only when showing a value to a person.`
            ],
            analogy: `A hotel's "one night" is not always twenty-four hours of your own wristwatch time. On the night the clocks change, the night is an hour shorter or longer.`,
            code: `const day1 = Date.UTC(2024, 2, 9, 12, 0);   // 9 March, 12:00 UTC
const day2 = day1 + 24 * 60 * 60 * 1000;

const newYorkFormat = new Intl.DateTimeFormat("en-GB", {
  timeZone: "America/New_York", dateStyle: "short", timeStyle: "short"
});
console.log(newYorkFormat.format(day1));
console.log(newYorkFormat.format(day2));`,
            output: `Prints "09/03/2024, 07:00" then "10/03/2024, 08:00". New York switched to daylight time on 10 March 2024, so exactly 24 hours later the local clock reads one hour later than "same time tomorrow".`,
            note: `Never hard-code an offset like +05:30 for a place that observes daylight saving; use a named timezone.`
          }
        ]
      },
      {
        heading: `4. Parsing strings and ISO 8601`,
        paragraphs: [
          `Turning a string into a date is where most real bugs live. The only format that the specification fully defines is a simplified ISO 8601 form: YYYY-MM-DD, or YYYY-MM-DDTHH:mm:ss.sssZ with an optional offset such as +05:30. Anything else, like "03/05/2024" or "5 March 2024", is implementation-dependent, which means each engine may read it differently or give Invalid Date.`,
          `Two subtle rules inside ISO parsing trip up even experienced developers. A date-only string such as "2024-03-05" is treated as UTC midnight. A date-time string without a Z or offset, such as "2024-03-05T00:00", is treated as local time. They look like siblings, and they are not.`,
          `The practical rule: exchange ISO strings with an explicit Z or offset, produce them with toISOString, and never rely on the engine to guess a slash-separated format. For other formats, split the string yourself and use Date.UTC or the multi-argument constructor.`
        ],
        analogy: `A form with a date box that says only "03/05/24". An American reads March 5, a European reads 3 May. Without a stated format, both readings are reasonable and both are wrong half the time.`,
        code: `const dateOnly = new Date("2024-03-05");
console.log(dateOnly.getTime() === Date.UTC(2024, 2, 5));

const localDateTime = new Date("2024-03-05T00:00");
console.log(localDateTime.getTime() === new Date(2024, 2, 5).getTime());

const withOffset = new Date("2024-03-05T10:00:00+05:30");
console.log(withOffset.toISOString());`,
        output: `Prints true (date-only is UTC), then true (no-zone date-time is local), then 2024-03-05T04:30:00.000Z.`,
        mistakes: [
          `Parsing "03/05/2024" and assuming everyone's engine reads it as March 5. It is implementation-defined.`,
          `Assuming "2024-03-05" and "2024-03-05T00:00" are the same moment. They differ by the timezone offset, and in negative-offset zones the date-only form can show as the previous day in local time.`
        ],
        subsections: [
          {
            heading: `4.1 The date-only trap`,
            paragraphs: [
              `Because a date-only ISO string is UTC midnight, formatting it in local time in a place west of UTC shows the previous calendar day. A birthday entered as 2000-01-01 appears as 31 December 1999 for a user in New York. The fix is to format with timeZone set to "UTC" when the value is a pure calendar date, or to parse the parts yourself.`,
              `A calendar date with no time of day is not really a moment at all, and storing it as a UTC moment is a modelling shortcut that you must undo carefully on display.`
            ],
            analogy: `A birthday is a day on the calendar, not a moment in a timezone. Printing it as "midnight in Greenwich" and then converting to California turns it into the evening before.`,
            code: `const birthday = new Date("2000-01-01");

const asUtc = new Intl.DateTimeFormat("en-GB", { timeZone: "UTC", dateStyle: "long" });
const asNewYork = new Intl.DateTimeFormat("en-GB", { timeZone: "America/New_York", dateStyle: "long" });

console.log(asUtc.format(birthday));
console.log(asNewYork.format(birthday)); // Wrong way for a pure calendar date`,
            output: `Prints "1 January 2000", then "31 December 1999".`,
            note: `For calendar-only data, either format with the same zone you parsed in (UTC), or keep the value as a plain string until display.`
          },
          {
            heading: `4.2 Validating input before you use it`,
            paragraphs: [
              `Engines are lenient. Node's parser happily accepts "2024-02-30" and rolls it to March 1, while the specification calls it invalid and other engines may return Invalid Date. If you must reject impossible dates, parse the numbers yourself and check that the constructed date reads back the same parts.`,
              `A round-trip check is short and works everywhere: build the date from the parts in UTC, then compare year, month and day to the originals.`
            ],
            analogy: `A cashier who checks that the note is real instead of accepting anything that looks the right colour.`,
            code: `function parseStrictDate(text) {
  const match = /^(\\d{4})-(\\d{2})-(\\d{2})$/.exec(text);
  if (!match) return null;
  const [year, month, day] = match.slice(1).map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  const same = date.getUTCFullYear() === year
    && date.getUTCMonth() === month - 1
    && date.getUTCDate() === day;
  return same ? date : null;
}

console.log(parseStrictDate("2024-02-29")?.toISOString());
console.log(parseStrictDate("2024-02-30"));
console.log(parseStrictDate("tomorrow"));`,
            output: `Prints 2024-02-29T00:00:00.000Z, then null, then null.`,
            note: `The regular expression checks the shape; the round trip checks that the calendar actually has that day.`
          }
        ]
      },
      {
        heading: `5. Formatting with Intl.DateTimeFormat`,
        paragraphs: [
          `Stop hand-assembling date strings from getters if the output is meant for people. Intl.DateTimeFormat knows the right order, separators, month names and calendar conventions for every locale, and it lets you pick the timezone explicitly. The same Date object displays correctly in each reader's language.`,
          `You create a formatter with a locale and options, then call format on a date. Options fall into two styles: shorthand dateStyle and timeStyle (full, long, medium, short), or individual components such as weekday, year, month, day, hour, minute. You cannot mix the shorthand and the component options in one formatter, and doing so throws a TypeError.`,
          `Create a formatter once and reuse it when formatting many values. Construction does real work such as loading locale data, so building one inside a loop is wasteful. Date.prototype.toLocaleDateString exists as a shortcut, and calls into the same machinery.`
        ],
        analogy: `A translator who knows that the same event is written differently in each country. You hand over the moment and the audience, and the translator picks the local convention.`,
        code: `const meeting = new Date(Date.UTC(2024, 2, 9, 14, 30));

const us = new Intl.DateTimeFormat("en-US", { timeZone: "UTC", dateStyle: "long" });
const gb = new Intl.DateTimeFormat("en-GB", { timeZone: "UTC", dateStyle: "full" });
const de = new Intl.DateTimeFormat("de-DE", { timeZone: "UTC", dateStyle: "medium" });

console.log(us.format(meeting));
console.log(gb.format(meeting));
console.log(de.format(meeting));`,
        output: `Prints "March 9, 2024", then "Saturday, 9 March 2024" (the exact punctuation depends on the ICU data in your Node build), then "09.03.2024".`,
        mistakes: [
          `Building strings by hand like day + "/" + month + "/" + year, which assumes one convention and forgets zero padding.`,
          `Mixing dateStyle with individual options such as month: "long" and getting TypeError: Can't set option month when dateStyle is used.`
        ],
        subsections: [
          {
            heading: `5.1 Component options and formatToParts`,
            paragraphs: [
              `When the style presets are not enough, ask for individual components and set each to a width: numeric, 2-digit, short, long. The formatter orders and punctuates them for the locale.`,
              `formatToParts returns the pieces as an array of { type, value } objects, which lets you restyle, wrap one part in markup, or build a custom layout without parsing the formatted string back.`
            ],
            analogy: `Receiving a jigsaw of labelled pieces: day, month, year, and the dividers between them, so you can lay them out your own way.`,
            code: `const when = new Date(Date.UTC(2024, 2, 9, 14, 30));

const long = new Intl.DateTimeFormat("en-US", {
  timeZone: "UTC", weekday: "long", month: "long", day: "numeric"
});
console.log(long.format(when));

const parts = new Intl.DateTimeFormat("en-US", {
  timeZone: "UTC", year: "numeric", month: "2-digit", day: "2-digit"
}).formatToParts(when);
console.log(parts.map(p => p.type + "=" + p.value).join("|"));

const iso = Object.fromEntries(parts.map(p => [p.type, p.value]));
console.log(iso.year + "-" + iso.month + "-" + iso.day);`,
            output: `Prints "Saturday, March 9", then "month=03|literal=/|day=09|literal=/|year=2024", then 2024-03-09.`,
            note: `Using formatToParts to build a yyyy-mm-dd string in a chosen timezone is a handy trick, since toISOString always uses UTC.`
          },
          {
            heading: `5.2 Named timezones and relative wording`,
            paragraphs: [
              `The timeZone option takes IANA names such as "Asia/Kolkata" or "America/New_York". These handle daylight saving rules for you, using the date being formatted. An invalid name throws a RangeError.`,
              `For phrases like "yesterday" or "in 3 days", the sibling Intl.RelativeTimeFormat produces correct wording for the locale from a number and a unit. You still compute the difference yourself.`
            ],
            analogy: `Asking a local guide the time rather than doing the offset arithmetic in your head, because the guide knows about the clocks that change in spring.`,
            code: `const instant = new Date(Date.UTC(2024, 6, 4, 18, 0));

for (const zone of ["Asia/Kolkata", "America/New_York", "Australia/Sydney"]) {
  const text = new Intl.DateTimeFormat("en-GB", {
    timeZone: zone, dateStyle: "short", timeStyle: "short"
  }).format(instant);
  console.log(zone + ": " + text);
}

const relative = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
console.log(relative.format(-1, "day"));
console.log(relative.format(3, "day"));`,
            output: `Prints "Asia/Kolkata: 04/07/2024, 23:30", "America/New_York: 04/07/2024, 14:00", "Australia/Sydney: 05/07/2024, 04:00", then yesterday, then "in 3 days".`,
            note: `Keep a short list of timezone names your app supports; typos fail at runtime with a RangeError.`
          }
        ]
      },
      {
        heading: `6. Date math without getting burned`,
        paragraphs: [
          `Most date arithmetic comes down to three operations: add or subtract units, find the difference between two dates, and move to the start or end of a unit. The setters do the first job well because they handle rollover for you: setUTCDate(getUTCDate() + 30) correctly moves into the next month. The difference is a subtraction. The start of a day is setUTCHours(0, 0, 0, 0).`,
          `Months are the hard unit, because they have different lengths. Adding one month to 31 January gives "31 February", which does not exist, so the date rolls over into March. Business rules usually want the last day of February instead. You have to clamp the day yourself: compute the last day of the target month and use the smaller of the two.`,
          `Do your arithmetic in UTC unless you specifically need local calendar behavior. UTC has no daylight saving, so a day is always 86,400,000 milliseconds, and the same code gives the same answer on every machine.`
        ],
        analogy: `Planning a monthly rent date. If the 31st does not exist this month, a sensible landlord picks the last day of the month, not the 2nd or 3rd of the next one.`,
        code: `function addDaysUtc(date, days) {
  const copy = new Date(date);
  copy.setUTCDate(copy.getUTCDate() + days);
  return copy;
}

const issued = new Date(Date.UTC(2024, 0, 25));
console.log(addDaysUtc(issued, 10).toISOString().slice(0, 10));
console.log(addDaysUtc(issued, -30).toISOString().slice(0, 10));

const naive = new Date(Date.UTC(2024, 0, 31));
naive.setUTCMonth(naive.getUTCMonth() + 1); // Wrong way for "end of next month"
console.log(naive.toISOString().slice(0, 10));`,
        output: `Prints 2024-02-04, then 2023-12-26, then 2024-03-02. The last line shows 31 January plus one month landing in March.`,
        mistakes: [
          `Adding months with setMonth and not noticing the rollover into the following month.`,
          `Computing the number of days between dates by dividing a local-time difference by 86,400,000 and not rounding, which is off by an hour across a daylight saving change.`
        ],
        subsections: [
          {
            heading: `6.1 Clamped month addition`,
            paragraphs: [
              `The fix for month arithmetic is to separate the move into the target month from the day of the month. Go to the first of the target month, find how many days it has (using day 0 of the following month), and set the day to the smaller of the original day and that count.`,
              `This matches how most billing systems behave, and how people think about "same day next month".`
            ],
            analogy: `A bill due on the 31st gets paid on the 29th of February in a leap year, and on the 30th of April, not on the 1st of the following month.`,
            code: `function addMonthsClamped(date, months) {
  const year = date.getUTCFullYear();
  const month = date.getUTCMonth() + months;
  const lastDay = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  const day = Math.min(date.getUTCDate(), lastDay);
  return new Date(Date.UTC(year, month, day));
}

const subscription = new Date(Date.UTC(2024, 0, 31));
console.log(addMonthsClamped(subscription, 1).toISOString().slice(0, 10));
console.log(addMonthsClamped(subscription, 2).toISOString().slice(0, 10));
console.log(addMonthsClamped(new Date(Date.UTC(2024, 10, 30)), 3).toISOString().slice(0, 10));`,
            output: `Prints 2024-02-29, then 2024-03-31, then 2025-02-28.`,
            note: `Adding many months to an already clamped date loses the original day. Keep the original and add the total months to that.`
          },
          {
            heading: `6.2 Days between two dates and start of day`,
            paragraphs: [
              `Normalize both dates to the start of the day in the same timezone and then divide the difference by one day's milliseconds. Use Math.round, not Math.floor, to absorb any one-hour daylight saving differences if you are in local time.`,
              `Working in UTC avoids that, and the arithmetic is exact. For inclusive counts, such as the number of nights of a stay, check whether the business means exclusive or inclusive before adding one.`
            ],
            analogy: `Counting nights of a holiday by marking checkout day minus check-in day, not the number of days on the calendar you touched.`,
            code: `const DAY_MS = 24 * 60 * 60 * 1000;

function startOfUtcDay(date) {
  const copy = new Date(date);
  copy.setUTCHours(0, 0, 0, 0);
  return copy;
}

function daysBetween(from, to) {
  return Math.round((startOfUtcDay(to) - startOfUtcDay(from)) / DAY_MS);
}

const checkIn = new Date(Date.UTC(2024, 4, 1, 15, 0));
const checkOut = new Date(Date.UTC(2024, 4, 6, 9, 30));
console.log(daysBetween(checkIn, checkOut));
console.log(daysBetween(new Date(Date.UTC(2024, 1, 28)), new Date(Date.UTC(2024, 2, 1))));`,
            output: `Prints 5, then 2 (2024 is a leap year, so 28 February to 1 March is two days).`,
            note: `A stay from 15:00 on the 1st to 09:30 on the 6th is five nights, even though the elapsed time is a little under five days.`
          },
          {
            heading: `6.3 Age and calendar comparisons`,
            paragraphs: [
              `Age is a calendar question, not a division. Dividing milliseconds by the length of a year gets leap years wrong. Subtract the years and then subtract one if this year's birthday has not happened yet.`,
              `Comparing the month and day as a pair avoids the problem that 29 February birthdays introduce in non-leap years: decide in your rules whether such a person turns a year older on 28 February or 1 March.`
            ],
            analogy: `You are not a year older on the day your friends calculate 365 days since last time. You are a year older on your birthday.`,
            code: `function ageOn(birth, today) {
  let age = today.getUTCFullYear() - birth.getUTCFullYear();
  const birthdayPassed =
    today.getUTCMonth() > birth.getUTCMonth() ||
    (today.getUTCMonth() === birth.getUTCMonth() && today.getUTCDate() >= birth.getUTCDate());
  if (!birthdayPassed) age--;
  return age;
}

const born = new Date(Date.UTC(1990, 5, 15));
console.log(ageOn(born, new Date(Date.UTC(2024, 5, 14))));
console.log(ageOn(born, new Date(Date.UTC(2024, 5, 15))));`,
            output: `Prints 33, then 34.`,
            note: `Pass "today" in as a parameter instead of calling new Date() inside, so the function is easy to test.`
          }
        ]
      },
      {
        heading: `7. Storing dates well, and what Temporal will change`,
        paragraphs: [
          `The Date object was copied from an early Java class and shows its age: mutable, zero-based months, no timezone other than "local" and "UTC", and quirky parsing. A new built-in called Temporal is being designed to replace most of it, with separate types for an exact instant, a plain calendar date, a wall-clock time, and a zoned date-time. It is a language proposal that is still moving into engines, and it is not available in Node 20, so for production code today you work with Date, or with a library when you need heavier timezone logic.`,
          `Even without Temporal you can avoid most pain with a few habits. Store instants as UTC ISO strings or integer milliseconds. Store pure calendar dates, like birthdays and due dates, as plain "YYYY-MM-DD" strings instead of timestamps, so no timezone can shift them. Convert to a named timezone only when displaying.`,
          `Keep feature detection in mind. A check for Temporal lets a codebase use it where present and fall back to Date elsewhere, though the two APIs are different enough that a fallback needs a thin adapter.`
        ],
        analogy: `Paper diaries have one page per day, and an airline ticket has a precise departure time. Those are two different kinds of information. Temporal gives each its own type; Date squeezes both into one.`,
        code: `const hasTemporal = typeof Temporal === "object";
console.log("Temporal available:", hasTemporal);

const stored = new Date(Date.UTC(2024, 8, 1, 6, 0)).toISOString();
console.log(stored);

const restored = new Date(stored);
console.log(restored.getTime() === Date.UTC(2024, 8, 1, 6, 0));`,
        output: `Prints "Temporal available: false" on Node 20 (a later runtime may print true), then 2024-09-01T06:00:00.000Z, then true. The ISO string survives a round trip unchanged.`,
        mistakes: [
          `Persisting a local date-time string without an offset, which cannot be turned back into a precise moment.`,
          `Using a timestamp for a birthday or due date and then watching it shift by a day in another timezone.`
        ],
        subsections: [
          {
            heading: `7.1 What Temporal's types look like`,
            paragraphs: [
              `Temporal.Instant is an exact moment, like a Date but immutable. Temporal.PlainDate is a calendar date with no time or zone, ideal for birthdays. Temporal.ZonedDateTime is an instant plus a named zone, which handles daylight saving correctly. Operations like add return a new object, months are numbered from 1, and arithmetic with months clamps the day sensibly.`,
              `Because it is not in Node 20, the snippet below is a sketch of intent that you can read, wrapped so that it does nothing when Temporal is missing. Treat the method names as the proposal's design, and check the current docs before using it in a project.`
            ],
            analogy: `Replacing a single drawer labelled "dates" with a set of separate drawers: moments, calendar days, clock times and "moment in a city".`,
            code: `if (typeof Temporal === "object") {
  const { PlainDate } = Temporal;
  const due = PlainDate.from("2024-01-31").add({ months: 1 });
  console.log(due.toString());
} else {
  console.log("Temporal missing, falling back to Date");
}`,
            output: `On Node 20 prints "Temporal missing, falling back to Date". Where Temporal exists it prints 2024-02-29, since it clamps month addition to the last valid day.`,
            note: `Do not ship a polyfill dependency without checking size and project rules first; for now, plain Date with UTC discipline is enough for most apps.`
          },
          {
            heading: `7.2 Storage rules that survive any API`,
            paragraphs: [
              `Decide per field what kind of time it is. An instant (when a payment happened) is stored in UTC. A calendar date (a birthday) is stored as a date string with no time. A recurring local time (a shop opens at 09:00) is stored as the time of day plus a zone name, because 09:00 in London stays 09:00 through the clock change while its UTC value moves.`,
              `Writing that decision down next to the field name prevents the next developer from guessing.`
            ],
            analogy: `A form field labelled "date of birth" and another labelled "time of payment". Nobody confuses the two when looking at the form, but they are often stored the same way in code.`,
            code: `const record = {
  paidAt: new Date(Date.UTC(2024, 10, 3, 9, 15)).toISOString(), // an instant
  birthday: "1992-07-21",                                       // a calendar date
  opensAt: { time: "09:00", zone: "Europe/London" }             // a recurring local time
};

console.log(JSON.stringify(record));
const [y, m, d] = record.birthday.split("-").map(Number);
console.log(y, m, d);`,
            output: `Prints the JSON {"paidAt":"2024-11-03T09:15:00.000Z","birthday":"1992-07-21","opensAt":{"time":"09:00","zone":"Europe/London"}}, then "1992 7 21".`,
            note: `JSON.stringify turns a Date into an ISO string automatically, via its toJSON method. The restored value is a string, not a Date.`
          }
        ]
      }
    ],
    challenge: `Write a function nextBillingDate(startIso, monthsAhead) that takes an ISO date string like "2024-01-31" and returns the billing date monthsAhead months later, in UTC and in "YYYY-MM-DD" form, clamped to the last day of the target month. Then write daysUntil(targetIso, todayIso) that returns the whole number of days between two ISO dates. Test with 31 January plus one month and with a start in December.`,
    solution: `function nextBillingDate(startIso, monthsAhead) {
  const [year, month, day] = startIso.split("-").map(Number);
  const targetMonthIndex = month - 1 + monthsAhead;
  const lastDay = new Date(Date.UTC(year, targetMonthIndex + 1, 0)).getUTCDate();
  const result = new Date(Date.UTC(year, targetMonthIndex, Math.min(day, lastDay)));
  return result.toISOString().slice(0, 10);
}

function daysUntil(targetIso, todayIso) {
  const DAY_MS = 24 * 60 * 60 * 1000;
  return Math.round((Date.parse(targetIso) - Date.parse(todayIso)) / DAY_MS);
}

console.log(nextBillingDate("2024-01-31", 1));
console.log(nextBillingDate("2024-12-15", 2));
console.log(daysUntil("2024-03-01", "2024-02-26"));`,
    miniProject: {
      title: `Flight schedule board`,
      description: [
        `Build a small module that takes flight departures stored as UTC ISO strings and prints a departure board for a chosen city, then calculates the flight duration and the time left before boarding.`,
        `It uses ISO parsing and validation, UTC arithmetic, formatting in named timezones with Intl.DateTimeFormat, and sorting with date subtraction.`
      ],
      code: `const flights = [
  { code: "AI101", from: "DEL", dep: "2024-06-10T21:30:00Z", arr: "2024-06-11T04:10:00Z", zone: "Europe/London" },
  { code: "BA202", from: "DEL", dep: "2024-06-10T19:05:00Z", arr: "2024-06-11T02:45:00Z", zone: "Europe/London" },
  { code: "XX999", from: "DEL", dep: "2024-02-30T10:00:00", arr: "bad", zone: "Europe/London" }
];

const hhmm = (date, zone) => new Intl.DateTimeFormat("en-GB", {
  timeZone: zone, hour: "2-digit", minute: "2-digit", hourCycle: "h23"
}).format(date);

function duration(ms) {
  const minutes = Math.round(ms / 60000);
  return Math.floor(minutes / 60) + "h " + (minutes % 60) + "m";
}

const now = new Date("2024-06-10T17:00:00Z");
const valid = flights
  .map(f => ({ ...f, depAt: new Date(f.dep), arrAt: new Date(f.arr) }))
  .filter(f => !Number.isNaN(f.arrAt.getTime()) && !Number.isNaN(f.depAt.getTime()))
  .sort((a, b) => a.depAt - b.depAt);

for (const f of valid) {
  console.log(f.code + " departs " + hhmm(f.depAt, "Asia/Kolkata") + " IST, arrives "
    + hhmm(f.arrAt, f.zone) + " local, " + duration(f.arrAt - f.depAt)
    + ", boarding in " + duration(f.depAt - now - 45 * 60000));
}
console.log(flights.length - valid.length + " flight(s) rejected");`,
      output: `Three lines: "BA202 departs 00:35 IST, arrives 03:45 local, 7h 40m, boarding in 1h 20m", then "AI101 departs 03:00 IST, arrives 05:10 local, 6h 40m, boarding in 3h 45m", then "1 flight(s) rejected" for the record whose arrival time is not a valid date.`
    },
    commonMistakes: [
      `Forgetting that months are zero-based and building December as 12, which silently becomes January of the next year.`,
      `Comparing Date objects with == or === instead of comparing getTime() values.`,
      `Mutating a date passed into a function with setDate or setMonth instead of copying it first.`,
      `Parsing non-ISO strings such as "03/05/2024" and expecting every engine to read them the same way.`,
      `Mixing up "2024-03-05" (UTC) and "2024-03-05T00:00" (local), which are different moments.`,
      `Adding months with setMonth and ending up two days into the next month after a 31st.`,
      `Assuming every day is 24 hours long when working in local time around daylight saving changes.`,
      `Using local getters (getHours, getDate) on a server and getting results that depend on the server's timezone.`
    ],
    bestPractices: [
      `Store and transmit instants as UTC ISO strings (toISOString) or millisecond timestamps.`,
      `Store calendar-only values such as birthdays as plain YYYY-MM-DD strings rather than timestamps.`,
      `Do date arithmetic with the UTC getters and setters unless you truly need local calendar behavior.`,
      `Convert to a named IANA timezone only for display, using Intl.DateTimeFormat with the timeZone option.`,
      `Validate dates from outside by checking Number.isNaN(date.getTime()) and, for strict input, round-tripping the parts.`,
      `Copy before you modify: new Date(original) first, setter second.`,
      `Create one Intl.DateTimeFormat and reuse it instead of constructing a new one inside loops.`,
      `Pass the current time into functions as an argument so tests can supply a fixed date.`
    ],
    prerequisites: [
      `You should be comfortable with numbers and basic arithmetic, and with calling methods on objects.`,
      `Knowing about objects as references helps, since dates are objects and are mutable.`,
      `Some familiarity with timezones, such as the difference between UTC and your local time, makes the examples easier to follow.`
    ],
    summary: [
      `A Date is a single number: milliseconds since 1 January 1970 UTC. Everything else is a view of that number.`,
      `Months and weekdays are zero-based; days of the month start at 1; four-digit years only.`,
      `Out-of-range parts roll over instead of throwing, and unparseable input produces Invalid Date with a NaN time value.`,
      `Compare dates by getTime(), and copy before using setters because Dates are mutable.`,
      `Date-only ISO strings are UTC, no-zone date-time strings are local, and other formats are implementation-defined.`,
      `Intl.DateTimeFormat formats for locale and named timezone without hand-built strings.`,
      `Do arithmetic in UTC, clamp month additions manually, and never assume a local day has 24 hours.`,
      `Temporal is the future replacement, not yet available in Node 20, so rely on disciplined use of Date for now.`
    ],
    reviewQuestions: [
      {
        question: `Why is new Date(2024, 12, 1) not an error, and what does it give?`,
        answer: `Months are zero-based, so 12 is one past December. The constructor carries the overflow into the next year, giving 1 January 2025 in local time. Out-of-range parts roll over silently instead of throwing.`,
        code: `const d = new Date(2024, 12, 1);
console.log(d.getFullYear(), d.getMonth(), d.getDate());`
      },
      {
        question: `How do "2024-03-05" and "2024-03-05T00:00" differ when parsed?`,
        answer: `The date-only form is interpreted as UTC midnight. The date-time form without a Z or offset is interpreted as local time. They are the same moment only when the local timezone is UTC.`
      },
      {
        question: `How would you add one month to 31 January without landing in March?`,
        answer: `Compute the target month, find its number of days using day 0 of the following month, and set the day to the smaller of the original day and that count. setMonth alone would roll over into March.`,
        code: `const d = new Date(Date.UTC(2024, 0, 31));
d.setUTCMonth(d.getUTCMonth() + 1);
console.log(d.toISOString().slice(0, 10));`
      },
      {
        question: `Why is date1 === date2 false for two dates with the same time?`,
        answer: `Dates are objects, so the strict equality operator compares identity rather than value. Compare date1.getTime() === date2.getTime() or the unary plus values.`
      }
    ],
    faq: [
      {
        question: `Why are JavaScript months zero-indexed?`,
        answer: `The Date API was modelled on an early Java class that used zero-based months to make them easy to use as array indexes for month names. The days of the month start at 1, so the two conventions clash. The behavior is fixed for compatibility, so remember to subtract one when building dates from human-readable numbers.`
      },
      {
        question: `How do I get the current date and time in JavaScript?`,
        answer: `Use new Date() for a Date object or Date.now() for the timestamp in milliseconds. Use toISOString() for a UTC string and Intl.DateTimeFormat for display in a chosen locale and timezone.`,
        code: `const now = new Date();
console.log(typeof now.getTime(), now.toISOString().endsWith("Z"));`
      },
      {
        question: `How do I format a date in JavaScript without a library?`,
        answer: `Use Intl.DateTimeFormat or toLocaleDateString with a locale and options such as dateStyle or timeZone. It handles locale-specific order, month names and zero padding for you.`
      },
      {
        question: `How do I calculate the number of days between two dates in JavaScript?`,
        answer: `Subtract the two dates to get milliseconds and divide by 86,400,000. Do the arithmetic in UTC, normalize both to midnight first if you want whole days, and round to absorb any daylight saving effects in local time.`
      }
    ],
    furtherReading: [
      { label: `MDN: Date`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Date` },
      { label: `MDN: Intl.DateTimeFormat`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/DateTimeFormat` },
      { label: `MDN: Intl.RelativeTimeFormat`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/RelativeTimeFormat` },
      { label: `MDN: Temporal`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal` },
      { label: `ECMAScript specification: Date objects`, url: `https://tc39.es/ecma262/` }
    ],
    related: [
      { label: `JSON methods, toJSON`, path: `/javascript/v1/primitives-data-types/json-methods` },
      { label: `Numbers`, path: `/javascript/v1/primitives-data-types/numbers` },
      { label: `Scheduling: setTimeout and setInterval`, path: `/javascript/v1/advanced-working/scheduling` }
    ],
    metaTitle: `JavaScript Date and Time Guide | Learnbyte`,
    metaDescription: `Learn JavaScript date and time: creating Dates, zero-based months, timestamps, UTC vs local, parsing pitfalls, Intl.DateTimeFormat, date math and Temporal.`,
    keywords: [`javascript date`, `javascript date and time`, `intl.datetimeformat`, `utc vs local time`, `parse date javascript`, `date math javascript`, `javascript timestamp`],
    level: `intermediate`,
    readTime: 22
  },
  'json-methods': {
    title: `JSON.stringify, JSON.parse and toJSON in JavaScript`,
    subtitle: `Convert data to text and back, control exactly what gets written, and know what JSON quietly throws away.`,
    introduction: [
      `Sooner or later every program has to send data somewhere: to a server, to localStorage, to a file, to another process. Memory addresses and live objects do not travel, so the data has to become text first. JSON is the format nearly everyone chose, and JavaScript ships with two built-in methods for it, JSON.stringify and JSON.parse.`,
      `The two calls look trivial, and that is the trap. JSON.stringify drops some values without a word, turns others into null, rewrites dates as strings, and throws on circular references and BigInt. JSON.parse hands back strings where you expected dates, and fails with error messages that read cryptically until you know the patterns.`,
      `This lesson covers JSON syntax, exactly what gets skipped or changed, the toJSON hook that lets an object describe its own serialized form, the replacer and space arguments of stringify, the reviver of parse, and the failure modes you will meet in production: circular data, bad input, and treating JSON as a deep copy tool.`
    ],
    sections: [
      {
        heading: `1. JSON as text: stringify and parse basics`,
        paragraphs: [
          `JSON stands for JavaScript Object Notation, but it is a plain text format that happens to look like JavaScript object literals. It has six kinds of values: objects, arrays, strings, numbers, true or false, and null. That is the entire list. There is no undefined, no function, no date, no comment.`,
          `JSON.stringify(value) turns a JavaScript value into a JSON string. JSON.parse(text) turns a JSON string back into a value. Between those two calls the value is only text, safe to store or send. After parse you get a brand new structure that has the same shape but is not the same object, and some of its types may have changed.`,
          `The syntax is stricter than JavaScript's. Property names must be in double quotes. Strings use double quotes only. No trailing commas, no single quotes, no unquoted keys, no comments. Most parse errors come from someone writing a JavaScript literal and calling it JSON.`
        ],
        analogy: `Packing a room into boxes for a move. The boxes (the JSON text) can be carried anywhere, but the furniture inside is flat-packed. When you unpack, you get furniture that looks the same, but it is new, and anything that could not be flat-packed was left behind.`,
        code: `const reservation = { guest: "Naveen", nights: 3, breakfast: true, notes: null };

const text = JSON.stringify(reservation);
console.log(text);
console.log(typeof text);

const copy = JSON.parse(text);
console.log(copy.guest, copy.nights);
console.log(copy === reservation);`,
        output: `Prints {"guest":"Naveen","nights":3,"breakfast":true,"notes":null}, then string, then "Naveen 3", then false because parse built a new object.`,
        mistakes: [
          `Calling JSON.parse on an object that is already parsed, such as the result of response.json(). The object gets turned into "[object Object]" and parse throws SyntaxError: "[object Object]" is not valid JSON.`,
          `Writing JSON by hand with single quotes or trailing commas and getting SyntaxError at parse time.`
        ],
        subsections: [
          {
            heading: `1.1 JSON syntax versus JavaScript object literals`,
            paragraphs: [
              `A JavaScript literal like { name: 'Rhea', tags: ['a', 'b',], } is legal in code, and would be rejected by a JSON parser in three places: the unquoted key, the single-quoted strings and the trailing comma. The reverse is also true. JSON is nearly a subset of JavaScript, so valid JSON is almost always a valid literal.`,
              `Numbers have restrictions too. No leading zeros, no hexadecimal, no NaN or Infinity, no plus sign in front. A decimal point must have digits on both sides.`
            ],
            analogy: `Filling an official form where the rules say "block capitals in black ink only". The information is fine, but the form rejects what does not follow the rules.`,
            code: `const candidates = [
  '{"city":"Oslo","pop":709000}',
  "{'city':'Oslo'}",
  '{city:"Oslo"}',
  '{"city":"Oslo",}'
];

for (const text of candidates) {
  try {
    JSON.parse(text);
    console.log("ok");
  } catch (error) {
    console.log(error.name + ": " + error.message);
  }
}`,
            output: `Four lines in Node 20: "ok", then three SyntaxError lines such as "Expected property name or '}' in JSON at position 1" (twice) and "Expected double-quoted property name in JSON at position 15". The wording changes between Node versions; older versions said "Unexpected token ' in JSON at position 1".`,
            note: `The error mentions the position of the first character the parser could not accept. Count characters from zero to find it.`
          },
          {
            heading: `1.2 Which types survive a round trip`,
            paragraphs: [
              `Strings, finite numbers, booleans, null, plain objects and arrays survive intact. Dates become strings and stay strings. undefined, functions and symbols are dropped from objects. The next section goes through them in detail; the short version is that anything that is not one of the six JSON kinds is converted, omitted or rejected.`,
              `A good habit when designing data you plan to serialize: keep it to plain objects, arrays, strings, numbers, booleans and null, and convert the rest explicitly at the boundary.`
            ],
            analogy: `A courier who accepts parcels in standard boxes only. Anything oddly shaped is either repacked, returned, or left at the depot.`,
            code: `const original = { name: "Orla", visits: 12, active: true, joined: new Date(Date.UTC(2023, 4, 1)) };
const roundTrip = JSON.parse(JSON.stringify(original));

console.log(typeof roundTrip.visits, typeof roundTrip.active);
console.log(typeof original.joined, typeof roundTrip.joined);
console.log(roundTrip.joined);`,
            output: `Prints "number boolean", then "object string", then 2023-05-01T00:00:00.000Z printed as plain text. The date came back as a string.`,
            note: `If a field was a Date before serialization it is a string afterwards. Convert it back deliberately, with a reviver or a manual new Date.`
          },
          {
            heading: `1.3 Top-level values and primitives`,
            paragraphs: [
              `JSON does not have to start with an object. "42", "true", "null", a quoted string, and an array are all valid documents. JSON.stringify applied to a string adds the quotes and escapes special characters inside. That detail matters when you build JSON by joining strings yourself: do not. Let stringify do the escaping.`,
              `JSON.stringify(undefined) and JSON.stringify of a function return undefined, not a string. If you store the result in a text field without checking, the next JSON.parse will throw, since the stored value is the text "undefined".`
            ],
            analogy: `A parcel can be a single envelope or a crate of boxes. Both are valid shipments, but you must label the envelope clearly or it gets lost in the pile.`,
            code: `console.log(JSON.stringify("he said \\"hi\\""));
console.log(JSON.stringify(42), JSON.stringify(null), JSON.stringify([1, "a"]));
console.log(JSON.stringify(undefined));
console.log(typeof JSON.stringify(() => 1));
console.log(JSON.parse("[1,[2,3]]"), JSON.parse('"text"'), JSON.parse("null"));`,
            output: `Prints "he said \\"hi\\"" with the quotes escaped, then "42 null [1,"a"]", then undefined, then undefined, then "[ 1, [ 2, 3 ] ] text null".`,
            note: `Never build JSON by concatenating strings. A quote or newline inside a value will corrupt the document.`
          }
        ]
      },
      {
        heading: `2. What stringify skips, changes or refuses`,
        paragraphs: [
          `JSON.stringify follows a small set of rules. Inside an object, a property whose value is undefined, a function or a symbol is left out entirely. Inside an array, the same values become null, because array positions cannot be skipped. NaN, Infinity and negative Infinity become null. Symbol keys are ignored. Only own enumerable string-keyed properties are written.`,
          `Some values are rejected loudly rather than changed: BigInt throws a TypeError, and circular structures throw a TypeError as well. Other built-ins such as Map, Set, WeakMap and RegExp have no enumerable own properties, so they come out as empty objects, which is quietly lossy.`,
          `The reasoning is that JSON describes data, not behavior or identity. A function has no JSON form. A Map is not one of the six JSON kinds. The engine does the least damaging thing it can: omit, null, or throw.`
        ],
        analogy: `A photocopier that can copy text and pictures but not objects glued onto the page. Whatever you stuck on the page just does not appear on the copy, and in a numbered list the slot stays blank.`,
        code: `const sample = {
  title: "Report",
  draft: undefined,
  print: () => "printing",
  id: Symbol("id"),
  score: NaN,
  limit: Infinity,
  extra: null,
  list: [undefined, () => 1, NaN, "ok"]
};

console.log(JSON.stringify(sample));`,
        output: `Prints {"title":"Report","score":null,"limit":null,"extra":null,"list":[null,null,null,"ok"]}. The draft, print and id properties vanished from the object, and in the array the undefined, function and NaN all became null.`,
        mistakes: [
          `Expecting undefined properties to be kept as null. They are removed, so the key is missing after parsing.`,
          `Storing NaN or Infinity in data that gets serialized and finding null after the round trip.`
        ],
        subsections: [
          {
            heading: `2.1 Missing keys versus null`,
            paragraphs: [
              `The difference between "the key is missing" and "the key is null" is meaningful in many APIs. A PATCH request that omits a field means "do not touch it". One that sends null means "clear it". Because stringify drops undefined, you can leave a property undefined to say "not provided" and set null to say "empty".`,
              `That is a feature when you use it deliberately and a bug when you get it by accident, so be explicit about which one you mean.`
            ],
            analogy: `On a registration form, a blank box means "I did not answer" while a box with "none" written in it means "I answered, and the answer is nothing".`,
            code: `const changeA = { nickname: undefined, email: "a@example.com" };
const changeB = { nickname: null, email: "a@example.com" };

console.log(JSON.stringify(changeA));
console.log(JSON.stringify(changeB));
console.log("nickname" in JSON.parse(JSON.stringify(changeA)));
console.log("nickname" in JSON.parse(JSON.stringify(changeB)));`,
            output: `Prints {"email":"a@example.com"}, then {"nickname":null,"email":"a@example.com"}, then false, then true.`,
            note: `Check whether your server treats an absent key the same as null before you rely on either.`
          },
          {
            heading: `2.2 Numbers, NaN and BigInt`,
            paragraphs: [
              `Finite numbers serialize fine. NaN and the infinities are not valid JSON numbers, so stringify writes null for them and the original value is lost. A BigInt cannot be serialized at all: JSON.stringify throws TypeError: Do not know how to serialize a BigInt. The standard fix is to convert it to a string yourself, via a replacer or toJSON, and convert back when reading.`,
              `On the parsing side, JSON numbers are read into ordinary double-precision floats. A very large integer loses precision, which matters for 64-bit ids. APIs that care send such ids as strings.`
            ],
            analogy: `A bank slip with a field that can only show twelve digits. A longer account number has to be written as text on a separate line, or the last digits get rounded away.`,
            code: `console.log(JSON.stringify({ ratio: 1 / 0, bad: Number("x") }));

try {
  JSON.stringify({ orderId: 9007199254740993n });
} catch (error) {
  console.log(error.name + ": " + error.message);
}

const text = JSON.stringify({ orderId: 9007199254740993n }, (key, value) =>
  typeof value === "bigint" ? value.toString() : value
);
console.log(text);
console.log(JSON.parse('{"big":12345678901234567890}').big);`,
            output: `Prints {"ratio":null,"bad":null}, then "TypeError: Do not know how to serialize a BigInt", then {"orderId":"9007199254740993"}, then 12345678901234567000 (precision lost when parsing).`,
            note: `If an id is larger than 2^53, always send it as a string.`
          },
          {
            heading: `2.3 Maps, Sets, errors and class instances`,
            paragraphs: [
              `A Map or a Set serializes to {}, because they hold their data in internal slots rather than properties. An Error object also gives {}, since message and stack are non-enumerable. A class instance is serialized as a plain object of its own enumerable fields, and its methods and class identity are not part of the output.`,
              `To keep this data, convert it before stringify: spread a Map into an array of pairs, make an array from a Set, and pick the error fields you care about.`
            ],
            analogy: `Photographing a filing cabinet from the outside. You see a cabinet, but nothing of the files inside, unless someone opens the drawers and photographs the pages.`,
            code: `const stock = new Map([["pens", 40], ["ink", 7]]);
const tags = new Set(["new", "sale"]);
const failure = new Error("out of paper");

console.log(JSON.stringify({ stock, tags, failure }));

const fixed = {
  stock: Object.fromEntries(stock),
  tags: [...tags],
  failure: { name: failure.name, message: failure.message }
};
console.log(JSON.stringify(fixed));`,
            output: `Prints {"stock":{},"tags":{},"failure":{}}, then {"stock":{"pens":40,"ink":7},"tags":["new","sale"],"failure":{"name":"Error","message":"out of paper"}}.`,
            note: `An empty object in your output where you expected data is almost always one of these types.`
          }
        ]
      },
      {
        heading: `3. toJSON: letting an object describe itself`,
        paragraphs: [
          `Before writing an object's value, JSON.stringify looks for a method called toJSON on it. If one exists, the engine calls it and serializes the return value instead. That return value can be a string, a number, a plain object, an array, anything JSON can hold. The original object's own properties are ignored in that case.`,
          `This is the mechanism that makes Date work: Date.prototype.toJSON returns the same text as toISOString. You can use the same hook on your own classes to hide private fields, rename properties, flatten structures or provide a compact form for the wire.`,
          `The method receives one argument, the key under which it was found: the property name, an array index as a string, or an empty string for the top-level value. It is rarely needed, but useful when one class should serialize differently depending on where it sits.`
        ],
        analogy: `A form with a "what should appear on the badge" line. Staff do not print everything they know about you, only what the badge line says.`,
        code: `class Member {
  constructor(name, email, password) {
    this.name = name;
    this.email = email;
    this.password = password;
  }
  toJSON() {
    return { name: this.name, email: this.email };
  }
}

const member = new Member("Selin", "selin@example.com", "s3cret");
console.log(JSON.stringify(member));
console.log(JSON.stringify([member, { group: "staff", lead: member }]));
console.log(member.password);`,
        output: `Prints {"name":"Selin","email":"selin@example.com"}, then [{"name":"Selin","email":"selin@example.com"},{"group":"staff","lead":{"name":"Selin","email":"selin@example.com"}}], then s3cret (the object itself is unchanged).`,
        mistakes: [
          `Returning this from toJSON and expecting it to continue with the default behavior. It leads to the object being serialized by its own properties anyway, which may include the fields you meant to hide, so build a fresh object instead.`,
          `Forgetting that toJSON hides data only when the object is serialized with JSON.stringify. console.log and other output still show every field.`
        ],
        subsections: [
          {
            heading: `3.1 Date's toJSON and the key argument`,
            paragraphs: [
              `Date.prototype.toJSON returns an ISO string, or null for an invalid date. That is why dates inside objects appear as strings in the output. The same hook receives the key, so a custom class can see where it is being written.`,
              `You can call the method directly too: new Date().toJSON() is the same as toISOString(), without the RangeError on invalid dates.`
            ],
            analogy: `A name badge printed in a standard format for every visitor. How each person looks in real life does not matter to the badge printer.`,
            code: `const invoice = { id: 77, issued: new Date(Date.UTC(2024, 1, 29, 8, 0)), paid: new Date(NaN) };
console.log(JSON.stringify(invoice));

class Keyed {
  toJSON(key) {
    return "seen under '" + key + "'";
  }
}
console.log(JSON.stringify({ a: new Keyed(), list: [new Keyed()] }));
console.log(JSON.stringify(new Keyed()));`,
            output: `Prints {"id":77,"issued":"2024-02-29T08:00:00.000Z","paid":null}, then {"a":"seen under 'a'","list":["seen under '0'"]}, then "seen under ''".`,
            note: `The key for array elements is the index as a string, and for the top-level value it is an empty string.`
          },
          {
            heading: `3.2 Compact and versioned shapes`,
            paragraphs: [
              `toJSON lets a class publish a wire format that is different from its internal shape. Store money as integer cents internally and output a decimal string, or flatten a nested structure for an API response. If you do this, write a matching fromJSON static method so that reading and writing live next to each other.`,
              `Adding a version field to the output gives you room to change the format later without breaking old stored data.`
            ],
            analogy: `A recipe in your head compared with the recipe card you write for a friend: the same dish, but the card is formatted for someone else to read.`,
            code: `class Price {
  constructor(cents, currency) {
    this.cents = cents;
    this.currency = currency;
  }
  toJSON() {
    return { v: 1, amount: (this.cents / 100).toFixed(2), currency: this.currency };
  }
  static fromJSON({ amount, currency }) {
    return new Price(Math.round(Number(amount) * 100), currency);
  }
}

const price = new Price(1999, "EUR");
const wire = JSON.stringify({ item: "kettle", price });
console.log(wire);
const back = Price.fromJSON(JSON.parse(wire).price);
console.log(back.cents, back instanceof Price);`,
            output: `Prints {"item":"kettle","price":{"v":1,"amount":"19.99","currency":"EUR"}}, then "1999 true".`,
            note: `Keep the read side and the write side in the same file so they stay in sync.`
          },
          {
            heading: `3.3 toJSON runs before the replacer`,
            paragraphs: [
              `The order of operations matters when you also use a replacer function. For each value, stringify first calls toJSON, if there is one, and then passes the result to the replacer. So the replacer sees the already converted value: for a Date it sees an ISO string, not a Date object.`,
              `That surprises people who write typeof value === "object" && value instanceof Date inside a replacer and find it never matches. To see the original, read this[key] instead of value.`
            ],
            analogy: `A letter goes through a translator first and then through an editor. The editor never sees the original language, only the translation.`,
            code: `const event = { title: "Launch", at: new Date(Date.UTC(2024, 0, 15, 9, 0)) };

JSON.stringify(event, function (key, value) {
  if (key === "at") {
    console.log("value is a", typeof value);
    console.log("original is a Date:", this[key] instanceof Date);
  }
  return value;
});`,
            output: `Prints "value is a string", then "original is a Date: true".`,
            note: `The replacer is a regular function so that this refers to the object holding the key. An arrow function would not receive that.`
          }
        ]
      },
      {
        heading: `4. The replacer and the space argument`,
        paragraphs: [
          `JSON.stringify takes up to three arguments: the value, a replacer, and a space. The replacer is either an array or a function. The space controls the indentation of the output.`,
          `With an array, the replacer is a whitelist. Only the listed property names are written, at every level of nesting. With a function, it is called for every key and value, including the root (where the key is an empty string). Whatever it returns is used instead. Returning undefined removes the property from an object or turns an array slot into null.`,
          `The third argument formats output for people. A number from 1 to 10 gives that many spaces per level; a string of up to 10 characters is used as the indent itself; anything beyond ten is cut. Pretty printing is helpful for logs and config files, wasteful for network traffic.`
        ],
        analogy: `A security guard checking a bag at a gate. The whitelist version has a list of allowed items. The function version inspects each item and can swap it, keep it, or confiscate it.`,
        code: `const user = { id: 4, name: "Kavya", password: "pw", address: { city: "Pune", zip: "411001" } };

console.log(JSON.stringify(user, ["id", "name"]));
console.log(JSON.stringify(user, (key, value) => (key === "password" ? undefined : value)));
console.log(JSON.stringify({ a: 1, b: [1, 2] }, null, 2));`,
        output: `Prints {"id":4,"name":"Kavya"}, then {"id":4,"name":"Kavya","address":{"city":"Pune","zip":"411001"}}, then an eight-line block: an opening brace, "a": 1, the key "b" with its array broken across separate lines, and a closing brace, with each level indented two spaces.`,
        mistakes: [
          `Using an array replacer and forgetting that it applies at every depth, so nested objects lose any key not in the list.`,
          `Pretty-printing JSON with a large indentation for data that goes over a network, increasing payload size.`
        ],
        subsections: [
          {
            heading: `4.1 Array replacers as a whitelist`,
            paragraphs: [
              `An array replacer is the shortest way to pick a few properties. The catch is its scope: names listed apply at every level. Asking for ["name", "city"] on nested data writes any property called name or city anywhere in the structure, and nothing else.`,
              `It is not a security feature on its own. If the data can contain sensitive keys with the same name at deeper levels, check each level.`
            ],
            analogy: `A guest list on the door of a party that applies to every room in the house, not only the front hall.`,
            code: `const booking = {
  id: "B-31",
  guest: { name: "Alma", phone: "555-0101" },
  rooms: [{ name: "Suite", rate: 180 }]
};

console.log(JSON.stringify(booking, ["id", "guest", "name", "rooms"]));`,
            output: `Prints {"id":"B-31","guest":{"name":"Alma"},"rooms":[{"name":"Suite"}]}. The phone and rate keys were not on the list.`,
            note: `Array entries that are numbers are converted to strings; duplicates are ignored.`
          },
          {
            heading: `4.2 Function replacers: the root call, this, and removing keys`,
            paragraphs: [
              `A replacer function is called with (key, value) and this set to the holder object. The first call has an empty-string key and the whole value, then the engine visits properties and array elements in turn, depth-first. Returning a different value substitutes it, returning undefined removes the property, and returning an object makes the engine continue into it.`,
              `Use it for cross-cutting rules: masking anything named token, converting BigInt to strings, rounding all numbers, or dropping null fields.`
            ],
            analogy: `A proofreader who goes through the whole document line by line applying one house rule to every mention of a word.`,
            code: `const payload = {
  orderId: 120n,
  token: "abc123",
  total: 19.987654,
  items: [{ sku: "a1", note: null }]
};

const text = JSON.stringify(payload, (key, value) => {
  if (key === "token") return "***";
  if (typeof value === "bigint") return value.toString();
  if (typeof value === "number") return Math.round(value * 100) / 100;
  if (value === null) return undefined;
  return value;
});
console.log(text);`,
            output: `Prints {"orderId":"120","token":"***","total":19.99,"items":[{"sku":"a1"}]}. The null note was removed from the object.`,
            note: `A removed value inside an array does not disappear; it turns into null instead, since array positions must stay.`
          },
          {
            heading: `4.3 The space argument`,
            paragraphs: [
              `Pass 2 or 4 for readable output, "\\t" for tabs, or any short string such as "--" as the indent. Numbers above 10 are treated as 10, and strings are cut to their first ten characters. An empty array or object stays on a single line.`,
              `Compact output is the default and the right choice for transport. Indentation is for humans, in logs, in config files and in tests that compare text snapshots.`
            ],
            analogy: `Typing a long address on one line is fine for the postal sorter, but on the envelope you break it into lines so a person can read it.`,
            code: `const config = { port: 8080, features: ["search", "cart"], limits: {} };

console.log(JSON.stringify(config, null, 2));
console.log(JSON.stringify({ a: { b: 1 } }, null, "--"));
console.log(JSON.stringify({ a: 1 }, null, 20).split("\\n")[1].length);`,
            output: `Prints the config over eight lines with two-space indentation (the empty limits object stays as {}), then a five-line object where the nested lines start with "--" and "----", then 16, because 20 spaces were clamped to 10 plus the six characters of "a": 1.`,
            note: `A number space of 0 or less means no indentation at all.`
          }
        ]
      },
      {
        heading: `5. JSON.parse, errors and the reviver`,
        paragraphs: [
          `JSON.parse reads the text and builds the value. If the text is not valid JSON, it throws a SyntaxError. Any code that parses input you do not control should be ready for that, with a try/catch around the call. Common causes of failure are an empty string, the text "undefined" (from stringifying undefined and storing it), HTML error pages returned instead of JSON, and truncated downloads.`,
          `Parse produces only the six JSON kinds: objects, arrays, strings, numbers, booleans, null. A date is a string, a Map is gone. To restore richer types, pass a reviver, a function called for every key and value from the inside out. Whatever it returns replaces the value, and returning undefined deletes the property.`,
          `Because parsing goes bottom-up, by the time the reviver sees an object, its children have already been revived. The final call has an empty-string key and the root value.`
        ],
        analogy: `Unpacking boxes and putting each item back where it belongs. A reviver is a helper who, as each item comes out, decides whether it needs assembling or labelling before it goes onto the shelf.`,
        code: `function safeParse(text, fallback = null) {
  try {
    return JSON.parse(text);
  } catch (error) {
    console.log("parse failed: " + error.message);
    return fallback;
  }
}

console.log(safeParse('{"ok":true}'));
console.log(safeParse(""));
console.log(safeParse("undefined", {}));`,
        output: `Prints { ok: true }, then "parse failed: Unexpected end of JSON input" followed by null, then 'parse failed: "undefined" is not valid JSON' followed by {}. (Older Node versions word these as "Unexpected token u in JSON at position 0".)`,
        mistakes: [
          `Calling JSON.parse(localStorage.getItem("missing")). getItem returns null, parse(null) gives null without throwing, but code that expects an object then fails later. Check for null first.`,
          `Using a reviver that returns nothing for the keys it does not handle, which deletes them. Always end with return value.`
        ],
        subsections: [
          {
            heading: `5.1 Reviving dates`,
            paragraphs: [
              `JSON has no date type, so dates arrive as strings. A reviver that recognises the ISO format and turns matching strings into Date objects is the usual solution. Match the full pattern rather than "any string that Date.parse accepts", or ordinary text like "2024" will turn into dates.`,
              `If only certain fields are dates, check the key name too. A reviver that is narrower is safer.`
            ],
            analogy: `A hotel keeps passport details as text and converts the entry date back into a calendar entry only for the fields marked "date".`,
            code: `const ISO = /^\\d{4}-\\d{2}-\\d{2}T\\d{2}:\\d{2}:\\d{2}(\\.\\d+)?Z$/;

const text = '{"title":"Standup","at":"2024-03-04T09:30:00.000Z","room":"2024"}';
const event = JSON.parse(text, (key, value) =>
  typeof value === "string" && ISO.test(value) ? new Date(value) : value
);

console.log(event.at instanceof Date, event.at.getUTCHours());
console.log(typeof event.room);`,
            output: `Prints "true 9", then string. The room "2024" stayed a string because it does not match the date pattern.`,
            note: `The same revived Date will serialize back to an ISO string, completing the round trip.`
          },
          {
            heading: `5.2 Reviver order and dropping keys`,
            paragraphs: [
              `The reviver visits the innermost values first, then their parents, finishing with the root under the key "". Returning undefined for a key removes it from the result. This is a handy way to filter on input: strip fields you never want to keep, such as internal flags from a third-party API.`,
              `You can also use the order to compute totals bottom-up, though a plain loop after parsing is usually clearer.`
            ],
            analogy: `Unpacking a nested set of boxes from the smallest to the largest. You always see the contents of an inner box before you handle the box around it.`,
            code: `const visited = [];
const result = JSON.parse('{"a":{"b":1,"secret":2},"c":[3,4]}', (key, value) => {
  visited.push(key === "" ? "(root)" : key);
  return key === "secret" ? undefined : value;
});

console.log(visited.join(" > "));
console.log(JSON.stringify(result));`,
            output: `Prints "b > secret > a > 0 > 1 > c > (root)", then {"a":{"b":1},"c":[3,4]}.`,
            note: `Array elements are visited with their index as the key, as a string.`
          },
          {
            heading: `5.3 Reading error messages and guarding input`,
            paragraphs: [
              `The message of a SyntaxError from parse changed across Node versions. Older versions said "Unexpected token } in JSON at position 17". Node 20 and newer say things like "Expected double-quoted property name in JSON at position 17" and "Unexpected end of JSON input". Either way, the position points at where the parser gave up, which is usually just after the real mistake.`,
              `Do not match on message text in your code. Catch SyntaxError and treat any failure as invalid input. For large or untrusted data, also limit the size before parsing, because parse reads the whole text into memory.`
            ],
            analogy: `A proofreader who points to the line where the sentence stopped making sense. The actual typo may be a little earlier.`,
            code: `const broken = '{"id":1,"tags":["a","b"],}';
try {
  JSON.parse(broken);
} catch (error) {
  console.log(error instanceof SyntaxError);
  console.log(error.name);
  const position = Number(/position (\\d+)/.exec(error.message)?.[1]);
  console.log(broken.slice(0, position) + " <-- here");
}`,
            output: `Prints true, then SyntaxError, then {"id":1,"tags":["a","b"], <-- here`,
            note: `The "position" wording exists in Node 20 error messages but is not guaranteed in every engine.`
          }
        ]
      },
      {
        heading: `6. Circular data, deep copies and untrusted input`,
        paragraphs: [
          `A circular structure is one that points back to itself: a parent that lists its children while each child points back to its parent. JSON cannot express that, so stringify throws TypeError: Converting circular structure to JSON. Modern Node prints which property closed the loop, which makes the problem easy to find.`,
          `Two more uses of JSON deserve a warning label. First, JSON.parse(JSON.stringify(x)) is a common trick for deep copying, and it works only for plain data. Dates turn into strings, undefined disappears, Maps become empty, and BigInt or circular data throws. Second, parsed input from outside is untrusted data. It is safe to parse (unlike eval), but you still have to validate its shape and size.`,
          `For deep copying in modern runtimes, structuredClone handles Dates, Maps, Sets and circular references. It cannot clone functions, and it throws for them.`
        ],
        analogy: `Two people each holding a card that says "see the other person's card". You cannot print the full information without looping forever, so the printer stops and complains.`,
        code: `const parent = { name: "Group A", members: [] };
const child = { name: "Ravi", group: parent };
parent.members.push(child);

try {
  JSON.stringify(parent);
} catch (error) {
  console.log(error.name);
  console.log(error.message.split("\\n")[0]);
}`,
        output: `Prints TypeError, then "Converting circular structure to JSON". Node 20 follows with extra lines that name the starting object and the property that closes the circle.`,
        mistakes: [
          `Logging a request or DOM-like object with JSON.stringify and hitting the circular error. Pick the fields you need instead.`,
          `Using the JSON round trip to clone data that contains dates or Maps and silently losing their types.`
        ],
        subsections: [
          {
            heading: `6.1 Breaking cycles with a replacer`,
            paragraphs: [
              `A replacer can track objects it has already seen and substitute a marker the second time. The standard tool is a WeakSet. Because the replacer runs depth-first, an object that is seen again is either a cycle or a legitimately repeated reference; marking both as "[Circular]" is acceptable for logging, but not for data you want to restore.`,
              `For round-trippable graphs you need an id-based format, where each object is written once and references are written as ids.`
            ],
            analogy: `A tour guide who says "we passed this fountain already" instead of describing it again and walking the same loop forever.`,
            code: `function safeStringify(value) {
  const seen = new WeakSet();
  return JSON.stringify(value, (key, val) => {
    if (typeof val === "object" && val !== null) {
      if (seen.has(val)) return "[Circular]";
      seen.add(val);
    }
    return val;
  });
}

const team = { name: "Support", members: [] };
team.members.push({ name: "Ravi", team });
console.log(safeStringify(team));`,
            output: `Prints {"name":"Support","members":[{"name":"Ravi","team":"[Circular]"}]}.`,
            note: `A repeated but non-circular reference is also marked, so this output is for logs, not for storage.`
          },
          {
            heading: `6.2 JSON round trip versus structuredClone`,
            paragraphs: [
              `The JSON trick for cloning is short, but it changes types. Use it when the data is plain by design and you want to be sure of it. Use structuredClone when the value might contain Dates, Maps, Sets, typed arrays or cycles. Neither copies functions or class behavior: structuredClone throws on functions, and the JSON trick drops them.`,
              `If you also need to remove sensitive fields while copying, that is where JSON with a replacer fits better.`
            ],
            analogy: `Photocopying a page versus photographing the whole desk. The photocopy loses colour and objects, the photograph keeps more but can still not copy a live conversation.`,
            code: `const original = { when: new Date(Date.UTC(2024, 0, 1)), tags: new Set(["a"]), skip: undefined };

const viaJson = JSON.parse(JSON.stringify(original));
const viaClone = structuredClone(original);

console.log(Object.keys(viaJson), typeof viaJson.when);
console.log(viaClone.when instanceof Date, viaClone.tags.has("a"), "skip" in viaClone);`,
            output: `Prints [ 'when', 'tags' ] and string for the JSON copy (the Set became {} and the date became text), then "true true true" for structuredClone.`,
            note: `structuredClone is available in Node 17 and later and in modern browsers.`
          },
          {
            heading: `6.3 Parsing untrusted data safely`,
            paragraphs: [
              `JSON.parse never runs code, which is why it replaced eval for this job. The remaining risks are about shape and size. A "__proto__" key in the input becomes an ordinary own property of the parsed object, not a change to its prototype, but merging that object into another carelessly can pollute prototypes. Missing fields, wrong types and huge payloads are the everyday problems.`,
              `Validate after parsing: check types and ranges of each field you use, and reject unexpected shapes. For production use a schema validator, or write short explicit checks.`
            ],
            analogy: `A mailroom that opens parcels in a safe booth. Opening is safe, but you still check that the contents match the order before they go on the shelf.`,
            code: `const incoming = '{"__proto__":{"admin":true},"name":"Ines","age":"31"}';
const data = JSON.parse(incoming);

console.log(Object.keys(data));
console.log(data.admin, ({}).admin);

function readUser(input) {
  if (typeof input?.name !== "string") throw new TypeError("name must be a string");
  const age = Number(input.age);
  if (!Number.isInteger(age) || age < 0) throw new RangeError("bad age");
  return { name: input.name, age };
}
console.log(readUser(data));`,
            output: `Prints [ '__proto__', 'name', 'age' ], then "undefined undefined" (no pollution), then { name: 'Ines', age: 31 }.`,
            note: `Avoid copying parsed objects into other objects with an unchecked recursive merge.`
          }
        ]
      }
    ],
    challenge: `Write a small cache layer for the browser or Node. saveState(key, state) should serialize state, hiding any property whose name starts with an underscore, and turning Date values into ISO strings and Sets into arrays. loadState(text) should parse it back, restore ISO date strings to Dates, and return null (without throwing) on bad input. Show a round trip of an object with a Date, a Set and a private field.`,
    solution: `function serialize(state) {
  return JSON.stringify(state, (key, value) => {
    if (key.startsWith("_")) return undefined;
    if (value instanceof Set) return [...value];
    return value;
  });
}

const ISO = /^\\d{4}-\\d{2}-\\d{2}T\\d{2}:\\d{2}:\\d{2}(\\.\\d+)?Z$/;

function loadState(text) {
  try {
    return JSON.parse(text, (key, value) =>
      typeof value === "string" && ISO.test(value) ? new Date(value) : value
    );
  } catch {
    return null;
  }
}

const state = {
  user: "Dev",
  savedAt: new Date(Date.UTC(2024, 5, 1, 10, 0)),
  tags: new Set(["a", "b"]),
  _token: "hidden"
};
const text = serialize(state);
console.log(text);
const back = loadState(text);
console.log(back.savedAt instanceof Date, back.tags, "_token" in back);
console.log(loadState("{oops"));`,
    miniProject: {
      title: `Library loan export and import`,
      description: [
        `Build an export and import pair for a library loan record. The export hides internal fields, writes money as strings, converts a Set of tags to an array, and pretty prints. The import restores Dates, converts the amount back to a number, validates the shape and survives broken input.`,
        `The code uses toJSON, a replacer, the space argument, a reviver, error handling and a cycle-safe log helper.`
      ],
      code: `class Loan {
  constructor(book, member, dueAt, fineCents) {
    this.book = book;
    this.member = member;
    this.dueAt = dueAt;
    this.fineCents = fineCents;
    this.tags = new Set(["fiction"]);
    this._internalNote = "staff only";
  }
  toJSON() {
    return {
      book: this.book,
      member: this.member,
      dueAt: this.dueAt,
      fine: (this.fineCents / 100).toFixed(2),
      tags: [...this.tags]
    };
  }
}

const ISO = /^\\d{4}-\\d{2}-\\d{2}T[\\d:.]+Z$/;

function exportLoan(loan) {
  return JSON.stringify(loan, null, 2);
}

function importLoan(text) {
  let raw;
  try {
    raw = JSON.parse(text, (key, value) =>
      typeof value === "string" && ISO.test(value) ? new Date(value) : value);
  } catch (error) {
    return { error: "invalid JSON" };
  }
  if (typeof raw.book !== "string" || !(raw.dueAt instanceof Date)) return { error: "bad shape" };
  return { book: raw.book, dueAt: raw.dueAt, fineCents: Math.round(Number(raw.fine) * 100), tags: new Set(raw.tags) };
}

const loan = new Loan("The Salt Road", "M-204", new Date(Date.UTC(2024, 6, 20)), 275);
const text = exportLoan(loan);
console.log(text);
const restored = importLoan(text);
console.log(restored.dueAt.toISOString(), restored.fineCents, restored.tags.has("fiction"));
console.log(importLoan("{broken"));
console.log(importLoan('{"book":5}'));`,
      output: `The export prints a pretty JSON object over nine lines: book, member, dueAt as an ISO string, fine "2.75", and tags as an array, with no internal note. After it come "2024-07-20T00:00:00.000Z 275 true", then { error: 'invalid JSON' }, then { error: 'bad shape' }.`
    },
    commonMistakes: [
      `Expecting undefined, functions and symbols to survive stringify. Object properties holding them vanish, and array slots become null.`,
      `Forgetting that Dates come back from parse as strings and then calling date methods on them.`,
      `Serializing Maps, Sets and Errors and getting empty objects.`,
      `Calling JSON.parse on already-parsed data, or on undefined, and getting SyntaxError: "[object Object]" is not valid JSON or "undefined" is not valid JSON.`,
      `Putting NaN or Infinity in serialized data and finding null afterwards.`,
      `Sending 64-bit ids as JSON numbers and losing precision on the other side.`,
      `Using JSON.parse(JSON.stringify(x)) as a universal deep copy.`,
      `Matching on the text of a JSON SyntaxError message, which differs between Node versions.`
    ],
    bestPractices: [
      `Keep serializable data to plain objects, arrays, strings, finite numbers, booleans and null, and convert other types at the boundary.`,
      `Write toJSON (and a matching fromJSON) on classes that cross the wire, and hide private or sensitive fields there.`,
      `Always wrap JSON.parse of external input in try/catch, and validate the shape of the result before using it.`,
      `Use a replacer to apply cross-cutting rules, such as masking tokens or converting BigInt, in one place.`,
      `Send large integer ids and money amounts as strings or integer minor units, not as floats.`,
      `Use ISO 8601 UTC strings for dates and revive them with a narrow, explicit reviver.`,
      `Pretty print only for humans. Keep network payloads compact.`,
      `Use structuredClone, not the JSON round trip, when you need a deep copy of rich data.`
    ],
    prerequisites: [
      `You should know JavaScript objects, arrays and the basic types, including the difference between undefined and null.`,
      `You should be comfortable with classes and methods well enough to follow the toJSON examples.`,
      `Knowing how try/catch works and how Dates behave helps, though the lesson revisits both briefly.`
    ],
    summary: [
      `JSON is a text format with six value kinds. JSON.stringify writes it and JSON.parse reads it, producing a new structure each time.`,
      `Stringify omits undefined, functions and symbols in objects, writes null for them in arrays, and writes null for NaN and the infinities.`,
      `BigInt and circular structures throw TypeError; Maps, Sets and Errors come out as empty objects.`,
      `toJSON lets an object define its serialized form and runs before the replacer. Date already uses it.`,
      `The replacer (array or function) filters or rewrites values, and space controls indentation, clamped at ten.`,
      `Parse throws SyntaxError on invalid text. Wrap it, validate the result, and do not rely on message wording.`,
      `A reviver can restore dates and other types as the parse unwinds from the inside out; return the value for keys you do not handle.`,
      `The JSON round trip is not a safe deep clone. structuredClone covers more types, including cycles.`
    ],
    reviewQuestions: [
      {
        question: `What does JSON.stringify do with undefined, functions and symbols?`,
        answer: `Inside objects, properties with those values are omitted. Inside arrays they become null. At the top level, stringify returns undefined rather than a string. NaN and Infinity become null everywhere.`,
        code: `console.log(JSON.stringify({ a: undefined, b: () => 1, c: [undefined, 2] }));`
      },
      {
        question: `In what order do toJSON and a replacer function run?`,
        answer: `For each value, toJSON runs first, if it exists, and the result is then passed to the replacer. The replacer sees the converted value, so a Date arrives as an ISO string. To see the original, the replacer reads this[key] using a regular function.`
      },
      {
        question: `Why can JSON.stringify throw, and what are the two main causes?`,
        answer: `It throws TypeError when it meets a BigInt ("Do not know how to serialize a BigInt") or a circular structure ("Converting circular structure to JSON"). Convert BigInt to a string through a replacer or toJSON, and break cycles by removing back references or using a seen-set in a replacer.`
      },
      {
        question: `How do you turn ISO date strings back into Dates when parsing?`,
        answer: `Pass a reviver to JSON.parse that tests each string against an ISO date pattern and returns new Date(value) on a match, or returns the value untouched otherwise. Keep the pattern strict so ordinary strings are not converted.`,
        code: `const ISO = /^\\d{4}-\\d{2}-\\d{2}T/;
const obj = JSON.parse('{"at":"2024-01-01T00:00:00Z"}', (k, v) => ISO.test(v) ? new Date(v) : v);
console.log(obj.at instanceof Date);`
      }
    ],
    faq: [
      {
        question: `Why does JSON.parse throw "Unexpected token" or "is not valid JSON"?`,
        answer: `The text is not valid JSON. Typical causes are single quotes, unquoted keys, trailing commas, an empty string, the text "undefined", or an HTML page returned instead of data. Print the string you are parsing and check the position mentioned in the error.`,
        code: `try {
  JSON.parse("{'a': 1}");
} catch (e) {
  console.log(e.name);
}`
      },
      {
        question: `How do I pretty print JSON in JavaScript?`,
        answer: `Pass an indent as the third argument: JSON.stringify(value, null, 2). A number gives that many spaces per level (up to 10), and a string such as "\\t" is used as the indent.`
      },
      {
        question: `Why does JSON.stringify remove my undefined properties?`,
        answer: `JSON has no undefined type, so the engine omits those properties. If you want the key to remain, set the value to null, or use a replacer that converts undefined to null.`
      },
      {
        question: `How do I convert a Map or Set to JSON?`,
        answer: `Convert before stringifying: Object.fromEntries(map) for a Map with string keys, or [...map] for pairs, and [...set] for a Set. A Map or Set passed directly is written as an empty object.`,
        code: `const map = new Map([["a", 1]]);
console.log(JSON.stringify([...map]), JSON.stringify(map));`
      }
    ],
    furtherReading: [
      { label: `MDN: JSON`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/JSON` },
      { label: `MDN: JSON.stringify`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/JSON/stringify` },
      { label: `MDN: JSON.parse`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/JSON/parse` },
      { label: `MDN: structuredClone`, url: `https://developer.mozilla.org/en-US/docs/Web/API/structuredClone` },
      { label: `ECMAScript specification: The JSON object`, url: `https://tc39.es/ecma262/` }
    ],
    related: [
      { label: `Date and time`, path: `/javascript/v1/primitives-data-types/date-and-time` },
      { label: `Object.keys, values, entries`, path: `/javascript/v1/primitives-data-types/values-entries` },
      { label: `Object references and copying`, path: `/javascript/v1/objects/object-references` },
      { label: `Object methods, "this"`, path: `/javascript/v1/objects/object-methods` }
    ],
    metaTitle: `JSON.stringify, JSON.parse and toJSON Guide | Learnbyte`,
    metaDescription: `Master JSON methods in JavaScript: JSON.stringify, JSON.parse, toJSON, replacers, revivers, dates, the space argument, circular errors, and what gets skipped.`,
    keywords: [`json.stringify`, `json.parse`, `tojson javascript`, `json replacer reviver`, `javascript json dates`, `circular structure to json`, `javascript json methods`],
    level: `intermediate`,
    readTime: 20
  },
};
