import { JavaScriptLesson } from '../fundamentals-lesson/fundamentals-lesson.interface';

export const prototypesLessons: Record<string, JavaScriptLesson> = {
  prototype: {
    title: `JavaScript Prototypes and Inheritance: Module Overview`,
    subtitle: `A map of the four lessons that explain how JavaScript objects share behaviour, from the hidden prototype link to null-prototype dictionaries.`,
    metaTitle: `JavaScript Prototypes and Inheritance Overview | Learnbyte`,
    metaDescription: `Start here for JavaScript prototypes and inheritance: what the prototype chain is, why it matters, and a roadmap of the four lessons that cover it in depth.`,
    keywords: [`javascript prototypes`, `javascript inheritance`, `prototype chain`, `prototypal inheritance`, `native prototypes`, `Object.create`],
    level: `intermediate`,
    readTime: 6,
    introduction: [
      `Most programming languages share behaviour between objects by copying it from a class. JavaScript does something simpler and stranger: an object can point at another object and say "ask that one if I do not know the answer". That pointer is the prototype link, and every object you have ever created in JavaScript carries one.`,
      `This module is about that mechanism. It is the machinery under classes, under the methods you call on arrays and strings, and under a surprising number of bugs where a value changes in a place you never touched. Once the idea clicks, a lot of JavaScript that looked arbitrary starts to look inevitable.`,
    ],
    sections: [
      {
        heading: `1. What prototypes are`,
        paragraphs: [
          `Every ordinary object has a hidden slot that holds either another object or null. When you read a property that the object does not have, the engine follows the slot to the second object and looks there. If that fails, it follows that object's slot, and so on, until it finds the property or reaches null and returns undefined. The chain of objects it walks is the prototype chain.`,
          `Nothing is copied. A child that inherits a method from its prototype does not own the method; it borrows it live. Change the method on the prototype and every child that has not overridden it sees the change straight away. That single fact explains both the efficiency of the model and the most common surprises.`,
          `Think of a help desk where staff escalate unusual questions to a supervisor. The staff member does not memorise the supervisor's knowledge, they just know whom to ask. The answer reaches the customer either way.`,
        ],
      },
      {
        heading: `2. Why it matters`,
        paragraphs: [
          `You use prototypes whether you mean to or not. An array finds map on Array.prototype. A string finds toUpperCase on String.prototype. A class method lives on the class's prototype, and extends simply links one prototype to another. If you only ever write class syntax, you can go a long way without thinking about any of this, until the day something behaves oddly.`,
          `Those days arrive in familiar forms. A for..in loop prints keys you never wrote. Two objects appear to share one array. A cloned object loses its methods. A dictionary keyed by user input returns a function for the word constructor. Each of these has a clear explanation in the prototype chain, and a clear fix once you can see it.`,
          `It also matters for performance and security. Engines optimise property access around object shapes and prototype links, so rewiring prototypes at runtime can slow code down. Writing to a shared prototype from untrusted input is the root of a whole category of vulnerabilities known as prototype pollution.`,
        ],
      },
      {
        heading: `3. Roadmap of the module`,
        paragraphs: [
          `The module has four lessons, each building on the last. They run from the core idea to the practical tools and the sharp edges.`,
          `The first lesson, Prototypal inheritance, introduces the hidden link, the __proto__ accessor and how a property read walks the chain. It explains why writes behave differently from reads, why for..in lists inherited keys, and how this works inside a method that lives on a parent object.`,
          `The second, F.prototype and constructors, moves to the older but still ubiquitous function-with-new pattern. You learn what the prototype property of a function is for, what the default constructor property does, why replacing a prototype object leaves old instances behind, and how to avoid the constructor-property trap.`,
          `The third lesson, Native prototypes, looks at the prototypes that ship with the language: Object.prototype at the root, plus the ones for arrays, strings and functions. You learn to borrow their methods for other objects, to write a careful polyfill, and why changing built-in prototypes is nearly always a bad idea.`,
          `The fourth, Prototype methods and objects without __proto__, covers the modern toolbox: Object.create with descriptors, getPrototypeOf and setPrototypeOf, null-prototype dictionaries, the performance cost of rewiring, and Object.hasOwn for checking what an object really owns.`,
        ],
        note: `Read the lessons in order. Each one reuses ideas from the previous lesson, and the last lesson assumes you are comfortable with the chain and with F.prototype.`,
      },
      {
        heading: `4. How to study this module`,
        paragraphs: [
          `Run every example. Prototype behaviour is easier to believe after you have watched Object.getPrototypeOf return what you predicted, and doubly so when it returns something else. Keep a console or a scratch file open and change one thing at a time.`,
          `Draw the chains when something puzzles you. Boxes and arrows on paper are the quickest way to see why a property resolves where it does. Label each arrow with the slot it represents, either the hidden link of an object or the prototype property of a function.`,
          `Finally, come back to the earlier lessons on objects and functions with fresh eyes. This, getters and setters, property descriptors and classes all connect to the same mechanism, and seeing the connections is what turns separate facts into a working model.`,
        ],
      },
    ],
    challenge: `Without running it first, predict what each console.log line prints, then run the snippet to check your prediction. Explain in one sentence why the third line differs from the second.`,
    solution: `const shop = { currency: 'INR' };
const till = { __proto__: shop, open: true };

console.log(till.currency);
till.currency = 'USD';
console.log(till.currency, shop.currency);
console.log(Object.keys(till));

// The write created an own property on till and left shop untouched.`,
    summary: [
      `Objects link to other objects through a hidden prototype slot, and property reads follow that chain.`,
      `Inheritance in JavaScript is delegation: the child borrows from its prototype live and does not own a copy.`,
      `Classes, built-in methods and most inheritance bugs all come from this one mechanism.`,
      `The module runs from the core idea, through constructors and built-ins, to the modern prototype methods.`,
    ],
    reviewQuestions: [
      {
        question: `What happens when you read a property that an object does not have?`,
        answer: `The engine follows the object's hidden prototype link and looks on that object, then on its prototype, and so on until it finds the property or reaches null. If nothing has it, the result is undefined.`,
      },
      {
        question: `Does an object copy the properties of its prototype?`,
        answer: `No. It keeps a live link. Changes to the prototype are seen by every child that has not overridden the property, which is why shared methods are cheap and shared mutable data is risky.`,
        code: `const base = { tier: 'free' };
const user = { __proto__: base };
base.tier = 'pro';
console.log(user.tier);`,
      },
      {
        question: `Why should an everyday JavaScript developer care about prototypes if they only write classes?`,
        answer: `Classes are built on prototypes. Understanding the chain helps you debug shared state, for..in surprises, lost methods after cloning and odd behaviour in dictionaries, and helps you read older code written with constructor functions.`,
      },
    ],
    faq: [
      {
        question: `Is JavaScript a prototype-based or class-based language?`,
        answer: `It is prototype-based. The class keyword added in ES2015 is syntax over the same mechanism, so a class is a function with a prototype object and methods live on that object.`,
      },
      {
        question: `What is the prototype chain in JavaScript?`,
        answer: `The sequence of objects linked by the hidden prototype slot, starting at an object and ending at null. Property lookups walk the chain from the start until they find a match.`,
        code: `const chain = [];
for (let o = []; o !== null; o = Object.getPrototypeOf(o)) {
  chain.push(Object.prototype.toString.call(o));
}
console.log(chain);`,
      },
      {
        question: `Do I need to learn prototypes before learning classes?`,
        answer: `You can start with classes, but learning prototypes explains what classes do and why some bugs happen. Plan to study them soon after your first class-based project.`,
      },
    ],
    furtherReading: [
      { label: `MDN: Inheritance and the prototype chain`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Inheritance_and_the_prototype_chain` },
      { label: `MDN: Object prototypes`, url: `https://developer.mozilla.org/en-US/docs/Learn/JavaScript/Objects/Object_prototypes` },
      { label: `ECMAScript specification`, url: `https://tc39.es/ecma262/` },
    ],
    related: [
      { label: `Prototypal inheritance`, path: `/javascript/v1/prototypes/prototypal` },
      { label: `F.prototype and constructors`, path: `/javascript/v1/prototypes/prototypes` },
      { label: `Native prototypes`, path: `/javascript/v1/prototypes/native-prototypes` },
      { label: `Prototype methods, objects without __proto__`, path: `/javascript/v1/prototypes/prototype-methods` },
    ],
  },
  prototypal: {
    title: `JavaScript Prototypal Inheritance and the Prototype Chain Explained`,
    subtitle: `Every object can point at another object and borrow its properties. This lesson shows how that link works, what it costs, and where it surprises people.`,
    metaTitle: `Prototypal Inheritance in JavaScript Explained | Learnbyte`,
    metaDescription: `Learn JavaScript prototypal inheritance: how the [[Prototype]] link, __proto__ and the prototype chain work, plus for..in and this pitfalls, with examples.`,
    keywords: [`prototypal inheritance`, `javascript prototype chain`, `__proto__`, `[[Prototype]]`, `for in inherited properties`, `Object.getPrototypeOf`, `this in inherited methods`],
    level: `intermediate`,
    readTime: 17,
    introduction: [
      `Sooner or later you write two objects that share most of their behaviour. A paperback and an audiobook in a library system both have a title, a shelf code and a way to describe themselves. Copying the shared parts into each object works for two objects and falls apart at two hundred. Prototypal inheritance is the mechanism JavaScript uses so that one object can say "if I do not have this property, go and ask that other object".`,
      `Every class, every constructor function and every built-in like Array or Map sits on top of this one idea. If you understand prototypal inheritance, the rest of the object model stops being magic: classes become tidy syntax, method sharing makes sense, and odd bugs such as a shared array that changes in three places at once have an obvious cause.`,
      `This lesson builds the idea from the ground up. You start with the hidden [[Prototype]] link and how a property read walks the chain. Then you look at what happens on writes, why for..in sometimes prints keys you never defined, and how the value of this behaves when a method lives on a different object than the one you call it on.`,
    ],
    prerequisites: [
      `You are comfortable creating objects with literals and reading and writing their properties with dot and bracket notation.`,
      `You know what a method is and have seen the keyword this used inside object methods.`,
      `You have met property descriptors only briefly, or not at all. A short refresher is included where it matters.`,
    ],
    sections: [
      {
        heading: `1. The [[Prototype]] link`,
        paragraphs: [
          `Every ordinary JavaScript object carries a hidden internal slot called [[Prototype]]. The double square brackets are the specification's way of saying "this is an internal detail, not a normal property". The slot holds either another object or null. When it holds an object, that object is the first place the engine looks if a property you asked for is missing on the original.`,
          `Think of it as a forwarding address, not a copy. The child does not receive the parent's properties. It simply knows where to look next. That distinction explains most of the behaviour in this lesson: if the parent changes later, the child sees the change immediately, because nothing was ever duplicated.`,
          `You set the link in a few ways. An object literal can include a __proto__ key, Object.create(parent) builds a fresh object whose link is already set, and Object.setPrototypeOf(child, parent) rewires an existing object. You read it back with Object.getPrototypeOf(child). Plain objects created with braces point at Object.prototype by default, which is where methods like toString come from.`,
          `Under the hood, engines treat the link as part of an object's shape. V8 and friends cache lookups per shape, so a property read through the chain is cheap once the code has run a few times. Rewiring the link after the fact is the expensive part, and the later lesson on prototype methods comes back to that.`,
        ],
        analogy: `A new employee at a help desk does not memorise the refund policy. When a customer asks something the employee cannot answer, they say "let me check with my supervisor". The supervisor is the prototype. The employee never owned the policy, but from the customer's side the answer comes back all the same.`,
        code: `const libraryItem = {
  kind: 'item',
  describe() {
    return this.kind + ': ' + this.title;
  },
};

const novel = { title: 'Salt Roads' };
Object.setPrototypeOf(novel, libraryItem);

console.log(novel.kind);
console.log(novel.describe());
console.log(Object.getPrototypeOf(novel) === libraryItem);
console.log(Object.hasOwn(novel, 'kind'));`,
        output: `item
item: Salt Roads
true
false`,
        note: `novel.kind answers "item" even though kind is not stored on novel. Object.hasOwn is the quick way to tell where a value really lives.`,
        mistakes: [
          `Assuming the child owns what it inherits. Object.keys(novel) comes back as just title, and JSON.stringify(novel) skips kind entirely.`,
          `Writing [[Prototype]] in code. It is not accessible by that name; you will get a syntax error or a plain property named Prototype that does nothing.`,
          `Setting the link to a primitive, such as Object.setPrototypeOf(obj, 5). That throws TypeError: Object prototype may only be an Object or null: 5.`,
        ],
        subsections: [
          {
            heading: `1.1 Reading through the link`,
            paragraphs: [
              `A property read first checks the object itself. If the key is not an own property, the engine moves to the object in [[Prototype]] and repeats the check there. The first hit wins. If the chain ends without a hit, you get undefined, not an error. That last part is why a typo in a property name fails quietly.`,
              `The in operator follows the same walk, so 'currency' in cart is true for inherited keys. Object.hasOwn only looks at the object itself. When you need to know "is this stored here or borrowed?", use the second one.`,
            ],
            analogy: `A shopping cart that carries no pricing rules of its own. At the till, the cashier looks in the cart, finds nothing about currency, and falls back to the store's default price list on the wall.`,
            code: `const defaults = { currency: 'INR', taxRate: 0.18 };
const cart = { __proto__: defaults, items: 3 };

console.log(cart.currency);
console.log(cart.taxRate);
console.log(cart.coupon);
console.log('currency' in cart, Object.hasOwn(cart, 'currency'));`,
            output: `INR
0.18
undefined
true false`,
            note: `The __proto__ key inside a literal is special syntax and sets the link. It is not an ordinary property there.`,
          },
          {
            heading: `1.2 __proto__ versus getPrototypeOf`,
            paragraphs: [
              `Object.prototype defines an accessor property named __proto__. Reading it calls a getter that returns the link, and assigning to it calls a setter that changes the link. Because it lives on Object.prototype, every ordinary object has it, which is convenient and slightly dangerous.`,
              `The setter ignores values that are not objects or null, so dict['__proto__'] = 5 does nothing and does not even throw. The accessor also does not exist on objects whose chain never touches Object.prototype. For code you plan to keep, prefer Object.getPrototypeOf and Object.setPrototypeOf. They work on every object and say what they do.`,
              `JSON deserves a mention. JSON.parse treats a __proto__ key in the text as a plain own property, not as the setter, so parsed data cannot silently change the link. Spreading or deep-merging that data into another object is where trouble starts, and that is the root of the prototype pollution bugs you see in security reports.`,
            ],
            analogy: `A building has a front-door buzzer that anyone can press and a locked service panel only the caretaker uses. __proto__ is the buzzer: easy, always there, and occasionally abused. The functions are the service panel.`,
            code: `const shelf = { room: 'East wing' };
const journal = {};
journal.__proto__ = shelf;
console.log(Object.getPrototypeOf(journal) === shelf, journal.room);

const dict = {};
dict['__proto__'] = 5;
console.log(Object.getPrototypeOf(dict) === Object.prototype);

const parsed = JSON.parse('{"__proto__": {"admin": true}}');
console.log(Object.getPrototypeOf(parsed) === Object.prototype, parsed.admin);
console.log(Object.keys(parsed));`,
            output: `true East wing
true
true undefined
[ '__proto__' ]`,
            note: `If you see a bug report titled "prototype pollution", the cause is almost always a merge helper that copies a __proto__ key blindly.`,
          },
        ],
      },
      {
        heading: `2. The prototype chain and property lookup`,
        paragraphs: [
          `One link is rarely the whole story. The parent has its own [[Prototype]], and so does that object, forming a chain that ends at an object whose link is null. For a plain object the chain is usually child, then Object.prototype, then null. Lookup walks that chain one hop at a time and stops at the first object that owns the key.`,
          `Because the walk is linear, a deep chain costs more per miss than a shallow one. In practice you will rarely see more than three or four hops, and engines optimise the common cases heavily, but it is worth knowing that a lookup for a missing key must visit every object before returning undefined.`,
          `Chains cannot loop. The engine refuses to create a cycle because a lookup would never terminate. The error is thrown at assignment time, so you find out the moment you write the bad link rather than at some distant read.`,
        ],
        analogy: `Asking for a document in a large company. Your team has no copy, so you ask the department, the department asks head office, and head office asks the archive. Each step is a hop, and if the archive has nothing, the answer is simply "not found".`,
        code: `const asset = { owner: 'city council' };
const vehicle = { __proto__: asset, wheels: 4 };
const bus = { __proto__: vehicle, seats: 40 };

console.log(bus.seats);
console.log(bus.wheels);
console.log(bus.owner);
console.log(bus.fuel);
console.log(Object.getPrototypeOf(Object.getPrototypeOf(bus)) === asset);`,
        output: `40
4
city council
undefined
true`,
        diagram: `bus  -->  vehicle  -->  asset  -->  Object.prototype  -->  null
seats      wheels       owner      toString, hasOwnProperty ...`,
        note: `Missing keys are the slow case. A key found on the first object costs one check; a key found nowhere costs one check per object in the chain.`,
        mistakes: [
          `Forgetting that Object.prototype is part of every normal chain. A key named toString, constructor or valueOf on a lookup table resolves to something even when you never set it.`,
          `Trying to build a loop on purpose. a.__proto__ = b after b already inherits from a throws TypeError: Cyclic __proto__ value.`,
          `Reading a property that does not exist and treating undefined as "the parent is broken". Usually the key name is misspelled.`,
        ],
        subsections: [
          {
            heading: `2.1 Shadowing an inherited property`,
            paragraphs: [
              `When a child defines a key that its prototype also defines, the child's own copy wins on reads. This is called shadowing. The prototype's value is untouched, and it comes back into view if you delete the child's property.`,
              `This is how overriding works in the whole language. A subclass method that replaces a parent method is just shadowing on the next object up the chain. Nothing special happens at the language level.`,
            ],
            analogy: `A club has a standard closing time posted at reception, but the swimming pool has its own sign with an earlier time. Visitors to the pool read the pool sign; delete it and they go back to the reception rule.`,
            code: `const parkingRules = {
  maxHours: 4,
  describe() { return 'Max ' + this.maxHours + 'h'; },
};
const visitorLot = { __proto__: parkingRules };
const staffLot = { __proto__: parkingRules, maxHours: 12 };

console.log(visitorLot.describe());
console.log(staffLot.describe());
delete staffLot.maxHours;
console.log(staffLot.describe());`,
            output: `Max 4h
Max 12h
Max 4h`,
            note: `The delete operator only removes own properties. delete visitorLot.maxHours does nothing because the key is not there.`,
          },
          {
            heading: `2.2 Walking the chain by hand`,
            paragraphs: [
              `Sometimes you want to see the chain, for debugging or to teach someone else. A short loop with Object.getPrototypeOf does it. Start at the object, record something about it, step to its prototype, and stop when you reach null.`,
              `The loop ends because chains are finite and acyclic. Objects created with Object.create(null) start with a chain of length one, which makes them handy as pure dictionaries. You will see that trick again in the last lesson of this module.`,
            ],
            analogy: `Following a trail of "see also" notes in a recipe book. Each note points to another page until you reach a page that says nothing further.`,
            code: `const base = { label: 'base' };
const middle = { __proto__: base, label: 'middle' };
const leaf = { __proto__: middle };

function chainLabels(start) {
  const labels = [];
  for (let cur = start; cur !== null; cur = Object.getPrototypeOf(cur)) {
    labels.push(Object.hasOwn(cur, 'label') ? cur.label : 'unlabelled');
  }
  return labels;
}

console.log(chainLabels(leaf));

try {
  base.__proto__ = leaf;
} catch (err) {
  console.log(err.name + ': ' + err.message);
}`,
            output: `[ 'unlabelled', 'middle', 'base', 'unlabelled' ]
TypeError: Cyclic __proto__ value`,
            note: `The last unlabelled entry is Object.prototype. It has no label key, so the loop reports it that way.`,
          },
        ],
      },
      {
        heading: `3. Reading versus writing`,
        paragraphs: [
          `Reads walk the chain. Writes do not. When you assign to a property on an object, the engine normally creates or updates an own property on that same object and never touches the prototype. This asymmetry is the single most important rule of prototypal inheritance, and the cause of the oddest-looking behaviour.`,
          `The practical result is that a child can start out reading a default from its prototype, then override it for itself with a write, and the prototype's default remains for everyone else. That is exactly what you want for shared defaults.`,
          `There are exceptions. If the prototype has a setter for the key, the setter runs, and it runs with this pointing at the child. If the prototype's property is read-only, a plain assignment is blocked entirely. Both cases are covered below because they are where the simple rule stops being enough.`,
        ],
        analogy: `A team shares one whiteboard of house rules. When a person wants a different rule for themselves, they write it on their own notepad rather than scribbling on the shared board. The board stays the same for everyone else.`,
        code: `const accountDefaults = { balance: 0, currency: 'USD' };
const wallet = { __proto__: accountDefaults };

console.log(wallet.balance);
wallet.balance = 250;
console.log(wallet.balance);
console.log(accountDefaults.balance);
console.log(Object.keys(wallet));
console.log(wallet.currency);`,
        output: `0
250
0
[ 'balance' ]
USD`,
        note: `After the assignment, wallet has its own balance. The read and the write took different paths, and that is by design.`,
        mistakes: [
          `Expecting wallet.balance = 250 to update the shared default. It creates an own property instead, so other objects still read 0.`,
          `Assigning to an inherited read-only property in strict mode. You get TypeError: Cannot assign to read only property 'rate' of object '#<Object>'. In sloppy mode the write silently fails, which is worse.`,
          `Using the child object to "reset" a value by assigning undefined. That creates an own property whose value is undefined, and the prototype's value is hidden. Use delete instead.`,
        ],
        subsections: [
          {
            heading: `3.1 Setters and read-only properties on the prototype`,
            paragraphs: [
              `An accessor property on the prototype changes the rule. Assigning through the child finds the setter by walking the chain, and calls it with this set to the child. Whatever the setter does with this._celsius lands on the child, not the prototype, so the shared object is still unchanged.`,
              `Data properties that are non-writable behave differently: they block the write completely. The reasoning is that a property inherited as read-only should stay read-only for descendants unless they explicitly redefine it with Object.defineProperty.`,
            ],
            analogy: `A thermostat with a conversion dial. You turn the dial in Fahrenheit and the device stores Celsius inside your own unit, not in the shared master. A sealed notice board, on the other hand, does not accept your pin at all.`,
            code: `const sensor = {
  _celsius: 20,
  get fahrenheit() { return this._celsius * 9 / 5 + 32; },
  set fahrenheit(f) { this._celsius = (f - 32) * 5 / 9; },
};
const station = { __proto__: sensor };

station.fahrenheit = 212;
console.log(station._celsius);
console.log(sensor._celsius);
console.log(Object.hasOwn(station, 'fahrenheit'));

const locked = Object.freeze({ rate: 5 });
const child = { __proto__: locked };
(function () {
  'use strict';
  try { child.rate = 9; } catch (e) { console.log(e.message); }
})();`,
            output: `100
20
false
Cannot assign to read only property 'rate' of object '#<Object>'`,
            note: `Object.defineProperty(child, 'rate', { value: 9 }) is the escape hatch when you really do want to override a read-only inherited key.`,
          },
          {
            heading: `3.2 Shared reference values`,
            paragraphs: [
              `Writes create own properties, but mutation is not a write. When the inherited value is an array or an object, child.students.push('Asha') does not assign to students at all. It reads students through the chain, gets the shared array, and mutates it in place. Every object inheriting from that prototype sees the change.`,
              `The fix is to give each object its own array. Create it in a constructor, a factory or an init step. Keep only immutable defaults and shared methods on the prototype.`,
            ],
            analogy: `Two classrooms both pointing at the same sign-in sheet pinned in the corridor. One teacher writes a name on it, and the other room's list suddenly has a student nobody there enrolled.`,
            code: `// Wrong way: array on the prototype
const classTemplate = { students: [] };
const mathClass = { __proto__: classTemplate };
const artClass = { __proto__: classTemplate };
mathClass.students.push('Asha');
console.log(artClass.students);
console.log(Object.hasOwn(mathClass, 'students'));

// Right way: each object gets its own array
const safeTemplate = {
  init() { this.students = []; return this; },
};
const physics = Object.create(safeTemplate).init();
const chemistry = Object.create(safeTemplate).init();
physics.students.push('Ravi');
console.log(chemistry.students, physics.students);`,
            output: `[ 'Asha' ]
false
[] [ 'Ravi' ]`,
            note: `This bites people most with arrays and Maps declared as class-like defaults. When in doubt, create state per instance.`,
          },
        ],
      },
      {
        heading: `4. for..in and inherited properties`,
        paragraphs: [
          `The for..in loop enumerates every enumerable string key it can reach, own keys first and then each prototype's keys in turn. That means it walks the chain, which surprises people who expect it to behave like Object.keys. Properties you never wrote on the object can show up in the loop.`,
          `Built-in prototypes mark their methods as non-enumerable, which is the only reason for..in over a plain object does not drown you in toString and friends. Properties you add yourself through assignment are enumerable by default, so anything you put on a custom prototype appears in the loop for every child.`,
          `Most modern code avoids the problem by using Object.keys, Object.values or Object.entries. These look only at own enumerable string keys. When you do use for..in, guard each key with Object.hasOwn or restructure so that you do not need it.`,
        ],
        analogy: `Roll call at a school where each class register also lists the standing rules from the head teacher's office. If the teacher reads out everything on the register, pupils' names and school rules get announced together. You have to filter to get just the pupils.`,
        code: `const bookBase = { shelf: 'A3', language: 'English' };
const book = { __proto__: bookBase, title: 'Tide Tables', pages: 210 };

for (const key in book) {
  console.log(key);
}
console.log('--');
console.log(Object.keys(book));`,
        output: `title
pages
shelf
language
--
[ 'title', 'pages' ]`,
        note: `Order inside the loop: the object's own keys first, then the next prototype's keys, and so on up the chain.`,
        mistakes: [
          `Using for..in on an array. It iterates index strings and also any enumerable property someone added to Array.prototype. Use for..of or array methods.`,
          `Forgetting that numeric-looking keys sort first. For an object with keys b, 2, a, 1 the loop prints 1, 2, b, a.`,
          `Adding a helper to Object.prototype by plain assignment, which makes it enumerable and appears in every for..in loop in the application.`,
        ],
        subsections: [
          {
            heading: `4.1 Filtering with hasOwn`,
            paragraphs: [
              `Object.hasOwn(obj, key) answers whether the key lives on the object itself. It replaced the older obj.hasOwnProperty(key) pattern because it works even when the object has no prototype or has overridden hasOwnProperty. Wrap each iteration step in it and the loop behaves like Object.keys.`,
              `Sometimes you actually want both kinds of key and just want to label them. Printing which are inherited is a quick way to debug a surprise.`,
            ],
            analogy: `A membership card that shows your own details and also the club's printed terms. Highlighting only your name and expiry date is the filter.`,
            code: `const plan = {
  __proto__: { tier: 'basic', renewal: 'yearly' },
  member: 'Mira',
  since: 2021,
};

for (const key in plan) {
  console.log(key, Object.hasOwn(plan, key) ? 'own' : 'inherited');
}`,
            output: `member own
since own
tier inherited
renewal inherited`,
            note: `If you target older runtimes without Object.hasOwn, Object.prototype.hasOwnProperty.call(obj, key) is the safe fallback.`,
          },
          {
            heading: `4.2 Non-enumerable keys and shadowing`,
            paragraphs: [
              `Enumerability is tracked per property. If a child defines a non-enumerable key that shadows an enumerable one on the prototype, for..in skips the key entirely: the shadowed name has already been seen. The prototype's enumerable key is not reported a second time.`,
              `The same non-enumerable flag keeps the key out of Object.entries and JSON.stringify. A property can therefore be readable, yet invisible to all three.`,
            ],
            analogy: `A staff list that hides the names of people on leave. Their desks still exist, and you can ask for them by name, but the daily attendance print-out leaves them out.`,
            code: `const parent = { code: 'P-1', region: 'north' };
const child = { __proto__: parent };
Object.defineProperty(child, 'code', { value: 'C-9', enumerable: false });

const seen = [];
for (const k in child) seen.push(k);

console.log(seen);
console.log(child.code);
console.log(Object.entries(child));
console.log(JSON.stringify(child));`,
            output: `[ 'region' ]
C-9
[]
{}`,
            note: `Object.getOwnPropertyNames(child) lists non-enumerable own keys too. It is the tool for inspecting what for..in hides.`,
          },
        ],
      },
      {
        heading: `5. this inside inherited methods`,
        paragraphs: [
          `A method defined on a prototype runs with this set by the call site, not by where the method was found. When you write savings.deposit(50), the dot tells JavaScript to bind this to savings, even though deposit lives on a different object further up the chain.`,
          `That is what makes prototypes efficient. One copy of a function serves any number of children, and each call acts on whichever child you wrote before the dot. The state sits on the child; the behaviour sits on the prototype.`,
          `It also means that assigning through this inside an inherited method creates own properties on the child. A counter that starts at 0 on the prototype and increments with this.hits++ reads the shared 0, adds one, and writes the result to the child. After the first call the child has its own hits and the prototype still says 0.`,
        ],
        analogy: `One cash register shared by several stalls on a market street. The register's rules are the same, but whichever stall rings up the sale, the takings go into that stall's own tin.`,
        code: `const accountProto = {
  deposit(amount) {
    this.balance += amount;
    return this.balance;
  },
};
const savings = { __proto__: accountProto, balance: 100 };
const current = { __proto__: accountProto, balance: 40 };

console.log(savings.deposit(50));
console.log(current.deposit(10));
console.log(accountProto.balance);`,
        output: `150
50
undefined`,
        note: `The prototype has no balance of its own. Calling accountProto.deposit(5) directly would produce NaN, because undefined + 5 is NaN.`,
        mistakes: [
          `Assuming this points at the object that owns the method. It points at the object in front of the dot.`,
          `Storing per-object state on the prototype, then being surprised that the first write on a child creates an own copy while later siblings still see the old value.`,
          `Using an arrow function as a method on the prototype. Arrows capture this from the surrounding scope, so this.balance will not refer to the child.`,
        ],
        subsections: [
          {
            heading: `5.1 Counters and the first-write copy`,
            paragraphs: [
              `The expression this.hits++ looks like one operation but is a read followed by a write. The read finds hits on the prototype, the write creates an own hits on the child. From the second call onward both read and write hit the child's own property.`,
              `The behaviour is correct but easy to misread. If you wanted a single shared counter across all children, you must write to the prototype explicitly, using the prototype's name rather than this.`,
            ],
            analogy: `Two shop counters start with a printed ticket number from head office. Each counter tears off its own pad on the first sale and numbers independently after that.`,
            code: `const counterProto = {
  hits: 0,
  hit() {
    this.hits++;
    return this.hits;
  },
};
const pageA = { __proto__: counterProto };
const pageB = { __proto__: counterProto };

pageA.hit();
pageA.hit();
console.log(pageA.hits, pageB.hits, counterProto.hits);
console.log(Object.hasOwn(pageA, 'hits'), Object.hasOwn(pageB, 'hits'));`,
            output: `2 0 0
true false`,
            note: `To genuinely share one count, write counterProto.hits++ inside the method instead of this.hits++.`,
          },
          {
            heading: `5.2 Detached methods lose this`,
            paragraphs: [
              `Because this comes from the call site, copying a method into a variable and calling it plain removes the object in front of the dot. In strict mode, which includes modules and class bodies, this becomes undefined and the first property read throws. In sloppy mode it falls back to the global object and quietly returns undefined or the wrong value.`,
              `This is the familiar bug when you pass desk.hello as a callback. The fixes are to bind the method, wrap it in an arrow function that calls it on the object, or pass the object and method name together.`,
            ],
            analogy: `Handing someone a recipe card without the kitchen it refers to. The steps still say "use the blue bowl", but there is no blue bowl where they are standing.`,
            code: `'use strict';
const greeter = {
  hello() { return 'Hello from ' + this.name; },
};
const desk = { __proto__: greeter, name: 'returns desk' };

console.log(desk.hello());

const detached = desk.hello;
try {
  detached();
} catch (err) {
  console.log(err.message);
}

const bound = desk.hello.bind(desk);
console.log(bound());`,
            output: `Hello from returns desk
Cannot read properties of undefined (reading 'name')
Hello from returns desk`,
            note: `A bound function ignores any later attempt to change this. Use it when you hand the method off to code you do not control.`,
          },
        ],
      },
    ],
    challenge: `Build a baseDevice object with a status of 'off' and a toggle() method that flips status between 'on' and 'off' using this. Create lamp and heater from it, toggle only lamp, and prove with Object.hasOwn which object owns status. Finish by printing the keys that a for..in loop over lamp returns before and after the toggle.`,
    solution: `const baseDevice = {
  status: 'off',
  toggle() {
    this.status = this.status === 'off' ? 'on' : 'off';
    return this.status;
  },
};
const lamp = { __proto__: baseDevice, name: 'lamp' };
const heater = { __proto__: baseDevice, name: 'heater' };

const keysOf = (obj) => {
  const keys = [];
  for (const k in obj) keys.push(k);
  return keys;
};

console.log(keysOf(lamp));
console.log(lamp.toggle());
console.log(heater.status, baseDevice.status);
console.log(Object.hasOwn(lamp, 'status'), Object.hasOwn(heater, 'status'));
console.log(keysOf(lamp));`,
    miniProject: {
      title: `Settings cascade for a weather dashboard`,
      description: [
        `A weather dashboard has three layers of settings: app-wide defaults, a per-user preference object, and a per-widget override. Each layer inherits from the one above it, so you only ever store what is different.`,
        `The code builds the chain, resolves a few values, shows which layer supplied each one, and then changes a default at the top to prove that descendants pick up the change instantly.`,
      ],
      code: `const appDefaults = { units: 'metric', refreshSeconds: 600, theme: 'light' };
const userPrefs = { __proto__: appDefaults, units: 'imperial', name: 'Dana' };
const radarWidget = { __proto__: userPrefs, refreshSeconds: 60 };

function whoOwns(obj, key) {
  for (let cur = obj; cur !== null; cur = Object.getPrototypeOf(cur)) {
    if (Object.hasOwn(cur, key)) {
      if (cur === radarWidget) return 'widget';
      if (cur === userPrefs) return 'user';
      if (cur === appDefaults) return 'app';
      return 'builtin';
    }
  }
  return 'nowhere';
}

for (const key of ['units', 'refreshSeconds', 'theme', 'language']) {
  console.log(key, '=', radarWidget[key], '->', whoOwns(radarWidget, key));
}

appDefaults.theme = 'dark';
console.log('theme after change:', radarWidget.theme);

radarWidget.theme = 'high-contrast';
console.log(userPrefs.theme, radarWidget.theme);
delete radarWidget.theme;
console.log(radarWidget.theme);`,
      output: `units = imperial -> user
refreshSeconds = 60 -> widget
theme = light -> app
language = undefined -> nowhere
theme after change: dark
dark high-contrast
dark`,
    },
    commonMistakes: [
      `Believing that inheritance copies properties down. It does not. Children keep a live link, so changes to the prototype show up on every child that has not overridden the key.`,
      `Putting mutable state such as arrays or Maps on a prototype and mutating it through a child. The mutation hits the shared object.`,
      `Using for..in without a hasOwn check and then wondering where extra keys came from.`,
      `Calling Object.setPrototypeOf in a hot code path or on objects that are already in use. It deoptimises lookups. Set the link at creation time.`,
      `Reading __proto__ as an ordinary property and using it on objects that were created with Object.create(null), where it does not exist as an accessor.`,
      `Passing an inherited method as a callback without binding it, then getting a TypeError about reading a property of undefined.`,
      `Treating undefined as an error signal. A missing key through the chain just gives undefined, so typos hide until later.`,
    ],
    bestPractices: [
      `Set the prototype when you create the object, with Object.create or a literal __proto__ key, and then leave it alone.`,
      `Keep shared behaviour on the prototype and per-object data on the object itself. Initialise per-object arrays and maps in a factory or constructor.`,
      `Use Object.getPrototypeOf and Object.setPrototypeOf in application code rather than reading __proto__ directly.`,
      `Prefer Object.keys, Object.values and Object.entries over for..in. When you need for..in, guard with Object.hasOwn.`,
      `Keep chains short. Two or three levels are easy to reason about; seven are not.`,
      `Use Object.hasOwn to answer "is this stored here?" and the in operator to answer "can I reach this?".`,
      `Bind or wrap methods before passing them around as callbacks.`,
    ],
    summary: [
      `Every object has a hidden [[Prototype]] link to another object or null. It is a live pointer, not a copy.`,
      `Property reads walk the chain and stop at the first hit; a miss returns undefined after visiting the whole chain.`,
      `Writes land on the object you assigned to, unless the prototype has a setter or a read-only data property for that key.`,
      `Mutating an inherited array or object mutates the shared one. Give each instance its own state.`,
      `for..in follows the chain and lists inherited enumerable keys; Object.keys does not.`,
      `this comes from the call site, so one inherited method serves every child, and the first write to this.x creates an own property.`,
      `Chains cannot be cyclic. The engine throws TypeError: Cyclic __proto__ value if you try.`,
    ],
    reviewQuestions: [
      {
        question: `What is the difference between an own property and an inherited property?`,
        answer: `An own property is stored directly on the object and shows up in Object.hasOwn(obj, key) and Object.keys(obj). An inherited property is found by walking the [[Prototype]] chain, appears with the in operator and for..in, but is not owned by the object.`,
      },
      {
        question: `What happens when you assign to a property that exists only on the prototype?`,
        answer: `A new own property is created on the object you assigned to, shadowing the prototype's. The prototype is not modified. The exceptions are an inherited setter, which gets called with this set to the child, and an inherited non-writable data property, which blocks the assignment.`,
        code: `const proto = { level: 1 };
const obj = { __proto__: proto };
obj.level = 5;
console.log(obj.level, proto.level);`,
      },
      {
        question: `Why does for..in sometimes print keys that were never defined on the object?`,
        answer: `for..in visits every enumerable string key reachable along the prototype chain, not just own keys. Enumerable properties on a custom prototype therefore show up in every child. Use Object.keys or filter with Object.hasOwn.`,
      },
      {
        question: `How does this get its value inside a method that lives on a prototype?`,
        answer: `It is decided by the call site. In obj.method(), this is obj no matter how far up the chain the function was found. Detach the method and call it plain, and this is undefined in strict mode.`,
      },
      {
        question: `Why can a prototype chain not contain a cycle?`,
        answer: `A lookup walks until it finds the key or reaches null. A cycle would never end for a missing key. The engine checks at assignment time and throws TypeError: Cyclic __proto__ value.`,
      },
    ],
    faq: [
      {
        question: `What is the difference between __proto__ and prototype in JavaScript?`,
        answer: `__proto__ is an accessor, available on ordinary objects, that exposes the object's [[Prototype]] link. prototype is an ordinary property found on functions, and it holds the object that will become the link for instances created with new. The next lesson covers the second one in detail.`,
      },
      {
        question: `Is prototypal inheritance the same as class inheritance?`,
        answer: `No, but classes are built on it. A class creates a function with a prototype object, and extends links one prototype to another. The delegation happens at runtime through the chain, rather than by copying members at compile time as in classical languages.`,
      },
      {
        question: `Does changing a prototype affect objects that already exist?`,
        answer: `Yes, if you change properties on the prototype object. Existing children see the new value immediately unless they shadow it. Replacing the prototype of a function after instances were created is different, because those instances still point at the old object.`,
        code: `const base = { tier: 'free' };
const user = { __proto__: base };
base.tier = 'pro';
console.log(user.tier);`,
      },
      {
        question: `How do I check whether an object inherits from another one?`,
        answer: `Use Object.getPrototypeOf(obj) for the direct parent, or isPrototypeOf to test anywhere in the chain: parent.isPrototypeOf(child).`,
      },
    ],
    furtherReading: [
      { label: `MDN: Inheritance and the prototype chain`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Inheritance_and_the_prototype_chain` },
      { label: `MDN: Object.getPrototypeOf()`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/getPrototypeOf` },
      { label: `MDN: for...in`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/for...in` },
      { label: `ECMAScript specification: Ordinary object internal methods`, url: `https://tc39.es/ecma262/` },
    ],
    related: [
      { label: `F.prototype and constructors`, path: `/javascript/v1/prototypes/prototypes` },
      { label: `Native prototypes`, path: `/javascript/v1/prototypes/native-prototypes` },
      { label: `Prototype methods, objects without __proto__`, path: `/javascript/v1/prototypes/prototype-methods` },
    ],
  },
  prototypes: {
    title: `JavaScript F.prototype and Constructor Functions Explained`,
    subtitle: `The prototype property on a function decides what every object made with new will inherit. Here is how it works, and how people accidentally break it.`,
    metaTitle: `F.prototype and Constructor Functions | Learnbyte`,
    metaDescription: `Understand JavaScript F.prototype and constructor functions: how new links objects, the default constructor property, and the traps of replacing a prototype.`,
    keywords: [`F.prototype`, `javascript constructor function`, `prototype property`, `new operator`, `constructor property`, `new.target`, `instanceof`],
    level: `intermediate`,
    readTime: 16,
    introduction: [
      `Before classes existed, the way to make many similar objects was a plain function called with new. You wrote function Member(name), put shared methods on something called Member.prototype, and the engine did the rest. Classes in modern code compile down to exactly this arrangement, so reading and debugging them means understanding the older shape too.`,
      `The confusing part is the word prototype itself. Objects have a hidden link to a prototype, and functions have an ordinary property called prototype, and these are two different things. Mix them up and a lot of code stops making sense. This lesson separates them cleanly, so that F.prototype and a constructor function behave predictably when you read, extend or replace them.`,
      `You will see what new really does, why every function's prototype starts life with a constructor property pointing back, and why replacing the whole prototype object is a classic source of bugs. By the end you can read legacy constructor code and write the same thing correctly yourself.`,
    ],
    prerequisites: [
      `You have read the lesson on prototypal inheritance and know what the hidden [[Prototype]] link and the prototype chain are.`,
      `You can write regular functions and know that this depends on how a function is called.`,
      `You know how to read and define object properties, including Object.defineProperty basics.`,
    ],
    sections: [
      {
        heading: `1. The F.prototype property`,
        paragraphs: [
          `Almost every function you declare gets a property named prototype. It starts out as a fresh, empty-looking object. Nothing happens with it when you call the function normally. Its whole purpose shows up when the function is used with new: the object that new builds will have F.prototype as its hidden link.`,
          `So F.prototype is a template for the link, not the link itself. The function's own [[Prototype]] points at Function.prototype, where call, apply and bind live. Two different slots, two different jobs. Keep the sentence "F.prototype is what instances will inherit from" in your head and most confusion disappears.`,
          `Not every function has one. Arrow functions and concise object methods are not constructors, so they have no prototype property and cannot be used with new. Regular function declarations, function expressions and classes do have it.`,
        ],
        analogy: `A cookie cutter. The cutter has a shape printed on its side, which is the prototype. Every cookie cut with it gets that same shape, but the cutter's own history, like which shelf it came from, has nothing to do with the cookies.`,
        code: `function Book(title, author) {
  this.title = title;
  this.author = author;
}
Book.prototype.summary = function () {
  return this.title + ' by ' + this.author;
};

const first = new Book('Night Tram', 'L. Okafor');
console.log(first.summary());
console.log(Object.getPrototypeOf(first) === Book.prototype);
console.log(first.hasOwnProperty('summary'), typeof Book.prototype);
console.log(Object.getPrototypeOf(Book) === Function.prototype);`,
        output: `Night Tram by L. Okafor
true
false object
true`,
        note: `Book.prototype and Object.getPrototypeOf(Book) are different objects. The first is for instances, the second is for the function itself.`,
        mistakes: [
          `Reading obj.prototype on an instance and expecting the parent. Instances have no prototype property; use Object.getPrototypeOf(obj).`,
          `Calling new on an arrow function. You get TypeError: Book is not a constructor.`,
          `Assuming Book.prototype is the same thing as Book.__proto__. They point at different objects, and mixing them up leads to methods that never get found.`,
        ],
        subsections: [
          {
            heading: `1.1 How new links an instance`,
            paragraphs: [
              `The link is set at the moment new runs. The new object's [[Prototype]] becomes whatever F.prototype refers to right then. After that, the object holds a direct reference to that specific object, not to the property named prototype.`,
              `Adding or changing properties on that prototype object is visible immediately to existing instances, since they point at the same object. Reassigning the prototype property to something else is a different story, which section 3 covers.`,
            ],
            analogy: `A concert ticket stamped with the venue's address on the day you buy it. If the venue repaints its walls, you still arrive at the same building. If the venue moves later, your old ticket still points at the old address.`,
            code: `function Ticket(seat) {
  this.seat = seat;
}
Ticket.prototype.gate = 'A';

const t1 = new Ticket('12B');
console.log(t1.gate);

Ticket.prototype.gate = 'C';
console.log(t1.gate);
console.log(Object.getPrototypeOf(t1) === Ticket.prototype);

const arrow = () => {};
console.log(arrow.prototype, typeof function () {}.prototype);`,
            output: `A
C
true
undefined object`,
            note: `Changing a property on the shared prototype is instant for every instance. That is a feature when intended and a bug when it is not.`,
          },
          {
            heading: `1.2 Shared methods versus per-instance closures`,
            paragraphs: [
              `A method placed on F.prototype exists once and is shared by every instance. A method created inside the constructor with this.greet = function () {...} is a brand new function object per instance, and it can see the constructor's local variables through a closure.`,
              `Shared methods save memory when you create thousands of objects. Closure-based ones give you true privacy for local variables at the price of one function per object. For most data objects the prototype version is the right default.`,
            ],
            analogy: `A library handing every member the same printed rule sheet versus writing a personalised letter for each person. The sheet is cheap to reproduce; the letter costs time for each recipient.`,
            code: `function ClosureMember(name) {
  this.greet = function () { return 'hi ' + name; };
}
function ProtoMember(name) {
  this.name = name;
}
ProtoMember.prototype.greet = function () {
  return 'hi ' + this.name;
};

const c1 = new ClosureMember('Asha');
const c2 = new ClosureMember('Bilal');
const p1 = new ProtoMember('Asha');
const p2 = new ProtoMember('Bilal');

console.log(c1.greet === c2.greet);
console.log(p1.greet === p2.greet);
console.log(p1.greet(), c2.greet());`,
            output: `false
true
hi Asha hi Bilal`,
            note: `Per-instance closures cost memory but are fine for a handful of objects. Reach for the prototype when you build collections of hundreds or more.`,
          },
        ],
      },
      {
        heading: `2. The default constructor property`,
        paragraphs: [
          `When the engine creates a function's prototype object, it puts one property on it: constructor, pointing back at the function. That is why new Book().constructor === Book. The instance itself has no constructor property. It finds one by walking up to Book.prototype.`,
          `The property is created non-enumerable, so it stays out of for..in loops and Object.keys. It is also an ordinary writable property, which means nothing protects it. Anyone can overwrite it, delete it or lose it by replacing the prototype object.`,
          `Think of constructor as a convenience pointer, not a guarantee. It lets generic code say "make another one like this" without knowing the function's name. The built-in instanceof operator does not depend on it at all, which is a useful fact when you debug odd results.`,
        ],
        analogy: `A product box with a "made by" sticker. The sticker is handy when you want to order another one, but a sticker can be peeled off or swapped without changing the product inside.`,
        code: `function Stopwatch() {}

console.log(Stopwatch.prototype.constructor === Stopwatch);
console.log(Object.getOwnPropertyNames(Stopwatch.prototype));

const sw = new Stopwatch();
console.log(sw.constructor === Stopwatch, Object.hasOwn(sw, 'constructor'));
console.log(Object.keys(Stopwatch.prototype).length);`,
        output: `true
[ 'constructor' ]
true false
0`,
        diagram: `Stopwatch  ---- .prototype ---->  Stopwatch.prototype
    ^                                   |
    |------------ .constructor ---------|

sw  --[[Prototype]]-->  Stopwatch.prototype`,
        note: `The arrows form a loop between the function and its prototype object. Break either side and generic code that relies on it will misbehave.`,
        mistakes: [
          `Checking obj.constructor === SomeClass to test type. It fails for subclasses and for objects whose prototype was replaced. Use instanceof instead.`,
          `Iterating a prototype with for..in and expecting to see constructor. It is non-enumerable, so it never appears.`,
          `Assuming every object has an own constructor property. It is inherited, so Object.hasOwn(obj, 'constructor') is false.`,
        ],
        subsections: [
          {
            heading: `2.1 Creating a sibling with this.constructor`,
            paragraphs: [
              `Inside a prototype method, new this.constructor(...) builds another object of the same kind as the current one. This is handy for operations that return a modified copy, such as variants of a recipe, a trimmed list or a re-priced order.`,
              `It works because this is the instance, the instance inherits constructor, and constructor points at the creating function. It breaks the moment someone replaces the prototype and forgets to put constructor back, which is the trap in section 4.`,
            ],
            analogy: `A stamp that leaves its own shape. You press it on the page and get another copy of the shape without having to look up what stamp you are holding.`,
            code: `function Recipe(name) {
  this.name = name;
}
Recipe.prototype.variant = function (suffix) {
  return new this.constructor(this.name + ' ' + suffix);
};

const base = new Recipe('Dal');
const spicy = base.variant('tadka');
console.log(spicy.name, spicy instanceof Recipe, spicy.constructor.name);`,
            output: `Dal tadka true Recipe`,
            note: `For subclass-friendly code this is the right pattern: the variant of a subclass instance is also a subclass instance.`,
          },
          {
            heading: `2.2 constructor is only a property`,
            paragraphs: [
              `Since constructor is an ordinary property, assigning to it on an instance creates an own property that shadows the inherited one. The object's real ancestry is unchanged. instanceof asks "is F.prototype anywhere in this object's chain?" and never reads constructor.`,
              `That separation is useful for diagnosing bugs. If instanceof says true but constructor says something else, someone has overwritten the pointer. If instanceof says false, the prototype link itself is different from what you thought.`,
            ],
            analogy: `Changing the nameplate on an office door. The room is still the same room and the same people sit inside; the plate just misleads visitors.`,
            code: `function Gauge() {}
const g = new Gauge();

g.constructor = function Fake() {};
console.log(g.constructor.name, g instanceof Gauge, g instanceof g.constructor);

Gauge.prototype.constructor = null;
console.log(new Gauge().constructor, new Gauge() instanceof Gauge);`,
            output: `Fake true false
null true`,
            note: `A null constructor breaks code that uses new this.constructor(), yet instanceof still works. Do not treat the two as interchangeable.`,
          },
        ],
      },
      {
        heading: `3. Extending versus replacing the prototype`,
        paragraphs: [
          `There are two ways to put methods on F.prototype. You can add to the object that is already there, one property at a time or with Object.assign. Or you can assign a brand new object to F.prototype in one go, which looks tidier in source code.`,
          `The second form has two side effects. The new object has no constructor of its own, so lookups fall through to Object.prototype.constructor, which is Object. And any instances that were created before the replacement keep pointing at the old object. They never see the new methods, and they stop matching instanceof checks against the new prototype.`,
          `Because of this, the safe default is to extend in place. Replace only when you are deliberately building an inheritance chain, and then repair constructor straight away.`,
        ],
        analogy: `Renovating a house versus building a new one next door. If you renovate, everyone living there gets the new kitchen. If you build next door, the existing residents stay in the old house and only new tenants move into the new one.`,
        code: `function Student(name) {
  this.name = name;
}
Student.prototype.greet = function () {
  return 'Hi, ' + this.name;
};
const asha = new Student('Asha');

Student.prototype.grade = function (marks) {
  return marks >= 40 ? 'pass' : 'fail';
};
console.log(asha.grade(55));

Student.prototype = {
  shout() { return this.name.toUpperCase(); },
};
const ravi = new Student('Ravi');
console.log(ravi.shout());
console.log(typeof ravi.greet, typeof asha.shout);
console.log(typeof asha.greet);`,
        output: `pass
RAVI
undefined undefined
function`,
        note: `Extension reached asha immediately. Replacement only affects objects created after it, so asha and ravi now have different ancestors.`,
        mistakes: [
          `Replacing the prototype after instances exist and expecting old instances to get the new methods. They still point at the old object.`,
          `Using an object literal for the prototype and forgetting that constructor now resolves to Object. Code that calls new obj.constructor() will build the wrong type.`,
          `Adding methods with plain assignment and then being surprised when for..in lists them. Assigned properties are enumerable.`,
        ],
        subsections: [
          {
            heading: `3.1 Extending in place with Object.assign`,
            paragraphs: [
              `Object.assign(F.prototype, { ... }) copies several methods onto the existing prototype object in one statement. It keeps the default constructor property intact and reads like a replacement while behaving like an extension.`,
              `One catch: the copied methods are enumerable, like any assigned property. That makes them show up in for..in over instances. If that matters, define them with Object.defineProperty, or accept it and use Object.keys on instances.`,
            ],
            analogy: `Adding shelves to a room instead of rebuilding it. The door, windows and walls stay exactly as they were.`,
            code: `function Cart() {
  this.items = [];
}
Object.assign(Cart.prototype, {
  add(item) {
    this.items.push(item);
    return this;
  },
  count() {
    return this.items.length;
  },
});

const cart = new Cart();
cart.add('pen').add('ink');
console.log(cart.count(), Cart.prototype.constructor === Cart);
console.log(Object.keys(Cart.prototype));`,
            output: `2 true
[ 'add', 'count' ]`,
            note: `Methods defined with class syntax are non-enumerable by default. Object.assign gives you enumerable ones, which is a small difference with real consequences for loops.`,
          },
          {
            heading: `3.2 What happens to existing instances`,
            paragraphs: [
              `An instance remembers an object, not a property name. Once Meter.prototype is replaced, new instances link to the new object, and old instances keep the old one. Both chains are valid and independent.`,
              `Two visible symptoms follow. instanceof Meter fails for old instances because the new Meter.prototype is not in their chain, and constructor checks go the other way around: old instances still have the correct constructor while new ones do not.`,
            ],
            analogy: `A company reprints its letterhead. Letters sent before the change still carry the old logo, and no one recalls them.`,
            code: `function Meter() {}
Meter.prototype.unit = 'kWh';
const old = new Meter();

Meter.prototype = { unit: 'MWh' };
const fresh = new Meter();

console.log(old.unit, fresh.unit);
console.log(old instanceof Meter, fresh instanceof Meter);
console.log(old.constructor === Meter, fresh.constructor === Meter);`,
            output: `kWh MWh
false true
true false`,
            note: `Treat F.prototype as set once, at definition time. If you need different behaviour later, add or override methods on the existing object.`,
          },
        ],
      },
      {
        heading: `4. The constructor-property trap`,
        paragraphs: [
          `The trap is easy to describe. You replace F.prototype with an object literal because it reads nicely. The literal has no constructor property of its own, so inst.constructor resolves up the chain to Object. Nothing visibly breaks, until some generic code does new inst.constructor() and receives a plain Object back.`,
          `The fix is to put constructor back, but how you do it matters. A plain assignment makes it enumerable, so it leaks into for..in. Define it with Object.defineProperty and enumerable: false so it matches the original shape.`,
          `If your code never reads constructor, you can live with the problem. Libraries that serialise objects, clone them or print their names for debugging all do read it, so a missing constructor tends to surface as a confusing label in a log line weeks later.`,
        ],
        analogy: `A form letter template where someone deleted the "return address" box. Letters still go out, but replies end up at the wrong office.`,
        code: `function Invoice(no) {
  this.no = no;
}
Invoice.prototype = {
  total() { return 100; },
};

const inv = new Invoice(7);
console.log(inv.constructor === Invoice);
console.log(inv.constructor === Object);

const copy = new inv.constructor(8);
console.log(copy.no, copy instanceof Invoice);`,
        output: `false
true
undefined false`,
        note: `new Object(8) returns a Number wrapper, so copy.no is undefined. The code ran without error, which is what makes this trap annoying.`,
        mistakes: [
          `Restoring constructor with plain assignment and then seeing it in for..in output and in Object.keys(F.prototype).`,
          `Fixing the prototype after creating instances. Those instances already point at the replaced object and will not be repaired.`,
          `Cloning with new obj.constructor() on an object whose prototype was replaced. You get a plain Object and a silent loss of methods.`,
        ],
        subsections: [
          {
            heading: `4.1 Restoring constructor correctly`,
            paragraphs: [
              `Use Object.defineProperty(F.prototype, 'constructor', { value: F, writable: true, configurable: true, enumerable: false }). It restores the pointer with the same attributes the engine gives by default.`,
              `If the property already exists with enumerable: true, calling defineProperty with enumerable: false flips it. If it does not exist, the property is created non-enumerable by default, since an omitted flag means false.`,
            ],
            analogy: `Putting the return address back on the form with the same stamp the print shop used, rather than scribbling it in pen where everyone can see.`,
            code: `function Account(id) {
  this.id = id;
}
Account.prototype = {
  describe() { return 'Account ' + this.id; },
};

// Wrong way: plain assignment is enumerable
Account.prototype.constructor = Account;
console.log(Object.keys(Account.prototype));

// Right way: matches the engine's default
Object.defineProperty(Account.prototype, 'constructor', {
  value: Account,
  writable: true,
  configurable: true,
  enumerable: false,
});
console.log(Object.keys(Account.prototype));`,
            output: `[ 'describe', 'constructor' ]
[ 'describe' ]`,
            note: `Class syntax does all of this for you. A class body creates the prototype with a non-enumerable constructor already in place.`,
          },
          {
            heading: `4.2 Chaining constructors by hand`,
            paragraphs: [
              `The classic pattern for one constructor inheriting from another has three parts. Call the parent constructor with this inside the child to set up own state. Point Child.prototype at Object.create(Parent.prototype) so methods are inherited. Restore constructor on the new prototype.`,
              `Skip the second step and the child gets no parent methods. Skip the first and instances miss the parent's own properties. Skip the third and you are back in the trap. This is exactly what extends does for you in class syntax.`,
            ],
            analogy: `A franchise branch. It follows head office's manual, which is the inherited prototype, and fills in its own local staff and stock from the parent's checklist, which is the constructor call.`,
            code: `function Vehicle(plate) {
  this.plate = plate;
}
Vehicle.prototype.park = function () {
  return this.plate + ' parked';
};

function Truck(plate, load) {
  Vehicle.call(this, plate);
  this.load = load;
}
Truck.prototype = Object.create(Vehicle.prototype);
Object.defineProperty(Truck.prototype, 'constructor', {
  value: Truck, writable: true, configurable: true,
});
Truck.prototype.weigh = function () { return this.load + ' t'; };

const hauler = new Truck('MH-12', 8);
console.log(hauler.park(), hauler.weigh());
console.log(hauler instanceof Truck, hauler instanceof Vehicle, hauler.constructor.name);
console.log(Object.getPrototypeOf(Truck.prototype) === Vehicle.prototype);`,
            output: `MH-12 parked 8 t
true true Truck
true`,
            note: `Avoid Truck.prototype = new Vehicle(). It runs the parent constructor with no arguments and puts stray own properties on the shared prototype.`,
          },
        ],
      },
      {
        heading: `5. What new actually does`,
        paragraphs: [
          `The new operator performs four steps. It creates an empty object whose [[Prototype]] is F.prototype. It calls F with this bound to that object. If F returns an object, that object becomes the result. Otherwise the freshly created object is the result.`,
          `Reading it as a recipe makes the odd behaviours predictable. A constructor that returns a primitive has the return value ignored. One that returns an object replaces the whole result, and the carefully linked new object is thrown away.`,
          `Inside the function, a special meta-property called new.target tells you whether the call came through new. It is undefined for a plain call. That gives you a way to guard against the most common mistake with constructors, which is forgetting to write new.`,
        ],
        analogy: `A bakery order. A blank cake tin is prepared with the right shape, the baker follows the recipe filling it in, and the cake is handed over. If the baker hands you a cupcake instead, that is what you walk away with.`,
        code: `function fakeNew(Ctor, ...args) {
  const obj = Object.create(Ctor.prototype);
  const result = Ctor.apply(obj, args);
  const isObject = (typeof result === 'object' && result !== null)
    || typeof result === 'function';
  return isObject ? result : obj;
}

function Seat(row, number) {
  this.row = row;
  this.number = number;
}
Seat.prototype.label = function () { return this.row + this.number; };

const s = fakeNew(Seat, 'F', 14);
console.log(s.label(), s instanceof Seat);
console.log(Object.getPrototypeOf(s) === Seat.prototype);`,
        output: `F14 true
true`,
        diagram: `new Seat('F', 14)
  1. obj = {}                        (linked to Seat.prototype)
  2. Seat.call(obj, 'F', 14)         (this === obj)
  3. result is an object?  yes -> result   no -> obj`,
        note: `fakeNew is a teaching tool. It does not handle new.target or classes, which cannot be called without new at all.`,
        mistakes: [
          `Calling a constructor without new in strict mode. this is undefined and you get TypeError: Cannot set properties of undefined (setting 'code').`,
          `In sloppy mode the same mistake writes properties onto the global object, and you may not notice for a long time.`,
          `Returning an object from a constructor by accident, for example a fluent helper, and then wondering why instanceof is false.`,
        ],
        subsections: [
          {
            heading: `5.1 Forgetting new and guarding with new.target`,
            paragraphs: [
              `A function used as a constructor looks like any other function. Nothing stops a caller from forgetting new. In strict code the failure is loud; in sloppy code it is silent and corrupts global state.`,
              `The guard is a single line at the top: if new.target is undefined, either throw or call the constructor again with new. Returning new Locker(code) makes the function work both ways. Many teams prefer to throw instead, to keep the calling convention uniform.`,
            ],
            analogy: `A door with a "pull" sign that people keep pushing. You can add a spring so it opens both ways, or you can leave the sign and accept the occasional bump.`,
            code: `'use strict';
function Locker(code) {
  if (!new.target) {
    return new Locker(code);
  }
  this.code = code;
}
function Plain(code) {
  this.code = code;
}

try {
  Plain('1234');
} catch (e) {
  console.log(e.message);
}
console.log(Locker('9999').code);
console.log(new Locker('1111') instanceof Locker);`,
            output: `Cannot set properties of undefined (setting 'code')
9999
true`,
            note: `Classes make this check for you. Calling a class without new throws TypeError: Class constructor Locker cannot be invoked without 'new'.`,
          },
          {
            heading: `5.2 Return values from constructors`,
            paragraphs: [
              `A primitive return value is ignored. An object return value, including arrays and functions, replaces the new object. This is occasionally used on purpose for singletons and caches, though it breaks the instanceof relationship unless the returned object also inherits from F.prototype.`,
              `If you ever see a constructor with a return statement, stop and read it carefully. It is one of the few places where new does not give you what the function name suggests.`,
            ],
            analogy: `Ordering a custom mug and being handed a plate. The shop kept the mug, so the item in your hands is not the thing you asked for.`,
            code: `function Primitive() {
  this.a = 1;
  return 42;
}
function Objectish() {
  this.a = 1;
  return { replaced: true };
}
function Arrayish() {
  return [1, 2];
}

console.log(new Primitive());
console.log(new Objectish());
console.log(new Arrayish() instanceof Arrayish, new Arrayish().length);`,
            output: `Primitive { a: 1 }
{ replaced: true }
false 2`,
            note: `Singleton behaviour through constructor returns works but surprises readers. A factory function or module-level instance is clearer.`,
          },
        ],
      },
    ],
    challenge: `Write a Playlist constructor whose instances each have their own tracks array and a name. Add add(track) and totalMinutes() through the prototype without replacing it, where tracks are objects like { title, minutes }. Create two playlists, add songs to only one, and prove their arrays are separate. Then replace Playlist.prototype with a literal that has a shuffle() method, restore constructor correctly, and check that Object.keys(Playlist.prototype) lists only shuffle.`,
    solution: `function Playlist(name) {
  this.name = name;
  this.tracks = [];
}
Playlist.prototype.add = function (track) {
  this.tracks.push(track);
  return this;
};
Playlist.prototype.totalMinutes = function () {
  return this.tracks.reduce((sum, t) => sum + t.minutes, 0);
};

const road = new Playlist('Road trip');
const study = new Playlist('Study');
road.add({ title: 'Highway', minutes: 4 }).add({ title: 'Coast', minutes: 3 });
console.log(road.totalMinutes(), study.totalMinutes());
console.log(road.tracks === study.tracks);

const methods = Playlist.prototype;
Playlist.prototype = {
  shuffle() { return this.tracks.slice().reverse(); },
};
Object.defineProperty(Playlist.prototype, 'constructor', {
  value: Playlist, writable: true, configurable: true,
});
console.log(Object.keys(Playlist.prototype));
console.log(new Playlist('New').constructor === Playlist, typeof methods.add);`,
    miniProject: {
      title: `Library fines desk using constructor functions`,
      description: [
        `A library charges fines per overdue day. Regular members get 14 free days and premium members get 30. The shared fine logic lives on Member.prototype, premium members inherit from it with a corrected constructor, and each member keeps their own list of loans.`,
        `The script then changes the shared rate on the prototype to show that existing members pick it up straight away, while loan lists stay private.`,
      ],
      code: `function Member(name) {
  this.name = name;
  this.loans = [];
}
Member.prototype.ratePerDay = 2;
Member.prototype.freeDays = 14;
Member.prototype.borrow = function (title, days) {
  this.loans.push({ title, days });
  return this;
};
Member.prototype.fine = function () {
  return this.loans.reduce(
    (sum, loan) => sum + Math.max(0, loan.days - this.freeDays) * this.ratePerDay,
    0
  );
};

function PremiumMember(name) {
  Member.call(this, name);
}
PremiumMember.prototype = Object.create(Member.prototype);
Object.defineProperty(PremiumMember.prototype, 'constructor', {
  value: PremiumMember, writable: true, configurable: true,
});
PremiumMember.prototype.freeDays = 30;

const dev = new Member('Dev').borrow('Atlas of Rivers', 20).borrow('Cookbook', 10);
const nia = new PremiumMember('Nia').borrow('Atlas of Rivers', 20);
console.log(dev.fine());
console.log(nia.fine());
console.log(nia instanceof Member, nia.constructor.name);

Member.prototype.ratePerDay = 3;
console.log(dev.fine(), nia.fine());
console.log(Object.hasOwn(dev, 'loans'), Object.hasOwn(dev, 'freeDays'));`,
      output: `12
0
true PremiumMember
18 0
true false`,
    },
    commonMistakes: [
      `Confusing F.prototype with an object's own hidden link. One is a property on a function, the other is a slot on every object.`,
      `Replacing F.prototype with a literal and forgetting that constructor is gone. Generic code using new obj.constructor() then builds plain objects.`,
      `Restoring constructor with plain assignment, which makes it enumerable and visible in for..in and Object.keys.`,
      `Replacing the prototype after creating instances. Old instances keep the old object and fail instanceof checks against the new one.`,
      `Putting arrays or objects on F.prototype and mutating them through instances. They are shared by everyone.`,
      `Forgetting new when calling a constructor. In strict code you get a TypeError; in sloppy code properties land on the global object.`,
      `Using arrow functions as constructors or as methods that need this. Arrows have no prototype and cannot be called with new.`,
    ],
    bestPractices: [
      `Put shared methods on F.prototype and per-instance data in the constructor body.`,
      `Extend an existing prototype with Object.assign or direct assignment rather than replacing it, unless you are deliberately building an inheritance chain.`,
      `When you must replace a prototype, do it before any instance exists and restore constructor with Object.defineProperty and enumerable: false.`,
      `Use Object.create(Parent.prototype) for constructor inheritance, never new Parent().`,
      `Guard constructors against a missing new with new.target if they might be called by other teams.`,
      `Test types with instanceof, not by comparing obj.constructor.`,
      `For new code, prefer class syntax. It gives you the same prototypes with the constructor property and call checks handled for you.`,
    ],
    summary: [
      `F.prototype is a normal property on functions. It becomes the [[Prototype]] of every object created with new F().`,
      `The link is captured at creation time. Changing properties on F.prototype is visible to all instances; reassigning F.prototype only affects later instances.`,
      `Each default prototype object has a non-enumerable constructor property pointing back at F. Instances inherit it.`,
      `Replacing the prototype with a literal drops constructor, which makes inst.constructor resolve to Object.`,
      `Restore constructor with Object.defineProperty so it stays non-enumerable.`,
      `new creates an object linked to F.prototype, runs F with this set to it, and returns it unless F returns an object.`,
      `new.target lets a function know whether it was called with new.`,
    ],
    reviewQuestions: [
      {
        question: `What is the difference between F.prototype and the [[Prototype]] of an object?`,
        answer: `F.prototype is an ordinary property of function F. It names the object that will become the [[Prototype]] of instances created with new F(). [[Prototype]] is the hidden link every object has, readable with Object.getPrototypeOf. A function also has its own [[Prototype]], which points at Function.prototype.`,
      },
      {
        question: `Why does an instance have a constructor property if you never defined one?`,
        answer: `The engine puts a constructor property on every function's default prototype object. The instance does not own it; it finds it through the prototype chain, which is why Object.hasOwn(instance, 'constructor') is false.`,
        code: `function Task() {}
const t = new Task();
console.log(t.constructor === Task, Object.hasOwn(t, 'constructor'));`,
      },
      {
        question: `What goes wrong when you write Child.prototype = { ... } as an object literal?`,
        answer: `The literal has no constructor property, so child.constructor resolves to Object. Methods defined in the literal still work, but code that relies on constructor, such as cloning, produces the wrong type. Define constructor back with Object.defineProperty and enumerable: false.`,
      },
      {
        question: `What does the new operator do, step by step?`,
        answer: `It creates an empty object linked to F.prototype, calls F with this set to that object, and returns the object unless F returned an object of its own, in which case that value is returned.`,
      },
      {
        question: `How can you detect a missing new inside a constructor function?`,
        answer: `Check new.target. It is undefined when the function is called without new. You can then throw an error or return new F(...args).`,
      },
    ],
    faq: [
      {
        question: `Why is my JavaScript constructor returning undefined?`,
        answer: `You probably called it without new. The function ran as an ordinary call, returned nothing, and the properties went to this, which is undefined in strict mode or the global object in sloppy mode. Add new, or guard with new.target.`,
      },
      {
        question: `What is the difference between prototype and __proto__?`,
        answer: `prototype is a property of constructor functions that sets the link for instances. __proto__ is an accessor on objects that reads or writes their [[Prototype]]. For an instance made with new F(), instance.__proto__ and F.prototype are the same object.`,
        code: `function Pen() {}
const pen = new Pen();
console.log(pen.__proto__ === Pen.prototype);`,
      },
      {
        question: `Do ES6 classes use F.prototype?`,
        answer: `Yes. A class is a function with a prototype property. Methods in the class body are placed on that prototype as non-enumerable properties, and extends links the two prototype objects together.`,
      },
    ],
    furtherReading: [
      { label: `MDN: Function.prototype`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Function` },
      { label: `MDN: new operator`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/new` },
      { label: `MDN: new.target`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/new.target` },
      { label: `MDN: Inheritance and the prototype chain`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Inheritance_and_the_prototype_chain` },
    ],
    related: [
      { label: `Prototypal inheritance`, path: `/javascript/v1/prototypes/prototypal` },
      { label: `Native prototypes`, path: `/javascript/v1/prototypes/native-prototypes` },
      { label: `Prototype methods, objects without __proto__`, path: `/javascript/v1/prototypes/prototype-methods` },
    ],
  },
  'native-prototypes': {
    title: `JavaScript Native Prototypes: Object.prototype, Array.prototype and Borrowing Methods`,
    subtitle: `Built-in types are ordinary prototype chains too. Learn what lives on them, how to borrow their methods safely, and why you should not add your own.`,
    metaTitle: `JavaScript Native Prototypes Explained | Learnbyte`,
    metaDescription: `Learn JavaScript native prototypes: what lives on Object.prototype and Array.prototype, how to borrow methods, polyfill safely and avoid modifying built-ins.`,
    keywords: [`native prototypes`, `Object.prototype`, `Array.prototype`, `method borrowing`, `javascript polyfill`, `modify built-in prototypes`, `prototype pollution`],
    level: `intermediate`,
    readTime: 17,
    introduction: [
      `You never wrote a toString method for your arrays, yet [1, 2].toString() works. You never defined map, yet every array has one. All of that is native prototypes at work: the engine ships a set of prototype objects, one per built-in type, and every value you create is linked to one of them.`,
      `Knowing where these methods live pays off quickly. You can borrow an array method for an array-like object, spot why a loop prints keys you never defined, write a polyfill for an old browser without breaking anything, and explain to a teammate why a tempting one-liner such as Array.prototype.sum = ... is a bad idea.`,
      `This lesson walks the built-in chains from the root, Object.prototype, down to arrays, strings and functions. After that you learn the practical skills of borrowing and polyfilling, and finally the reasons the community settled on a firm rule: use native prototypes, do not change them.`,
    ],
    prerequisites: [
      `You understand the prototype chain and the difference between own and inherited properties.`,
      `You know how F.prototype and the new operator wire up instances.`,
      `You can use call, apply and bind at a basic level, and you know what an array-like object is.`,
    ],
    sections: [
      {
        heading: `1. Object.prototype, the root of nearly everything`,
        paragraphs: [
          `Object.prototype sits at the end of almost every prototype chain. An object literal links straight to it. An array links to Array.prototype, which links to Object.prototype. A function links to Function.prototype, which also links to Object.prototype. The chain finally ends at null, because Object.prototype has no prototype of its own.`,
          `The object holds the methods every ordinary value gets for free: toString, valueOf, hasOwnProperty, isPrototypeOf, propertyIsEnumerable, toLocaleString and the __proto__ accessor. It also has the old __defineGetter__ family, which you can ignore. All of them are non-enumerable, which is why a for..in loop over a plain object stays clean.`,
          `Because everything inherits from it, a change to Object.prototype is visible to every object in the program. Keep that in mind for section 5; for now treat the object as a read-only reference.`,
        ],
        analogy: `The national postal service that sits behind every local post office. Each branch has its own rules, but when a branch cannot handle a request, the call ends up with the central service, which handles the basics for everyone.`,
        code: `const parcel = { weight: 2.5 };
console.log(Object.getPrototypeOf(parcel) === Object.prototype);
console.log(Object.getPrototypeOf(Object.prototype));
console.log(Object.getOwnPropertyNames(Object.prototype).sort().join(', '));
console.log(parcel.toString());`,
        output: `true
null
__defineGetter__, __defineSetter__, __lookupGetter__, __lookupSetter__, __proto__, constructor, hasOwnProperty, isPrototypeOf, propertyIsEnumerable, toLocaleString, toString, valueOf
[object Object]`,
        diagram: `{}            --> Object.prototype --> null
[]            --> Array.prototype  --> Object.prototype --> null
function(){}  --> Function.prototype --> Object.prototype --> null`,
        note: `The exact list printed above can grow in future engine versions, but toString, valueOf and hasOwnProperty have been there from the start.`,
        mistakes: [
          `Using a plain object as a lookup table and then reading a key like constructor or toString. You get a function back, not undefined, because the key resolves up the chain.`,
          `Calling obj.hasOwnProperty directly on objects from outside your code. If the data defines its own hasOwnProperty key, the call breaks with TypeError: obj.hasOwnProperty is not a function.`,
          `Assuming every object reaches Object.prototype. Objects made with Object.create(null) do not, and they lack toString entirely.`,
        ],
        subsections: [
          {
            heading: `1.1 The toString type tag`,
            paragraphs: [
              `Object.prototype.toString does more than print [object Object]. Called with a specific value as this, it reports an internal type tag. That makes Object.prototype.toString.call(value) a reliable way to tell arrays, dates, regular expressions and null apart, since typeof returns plain object for most of them.`,
              `The trick works because Array, Date and others override toString for their own text output, but the original method is still on Object.prototype. You call it directly and tell it which value to inspect through call.`,
            ],
            analogy: `Asking a hospital clerk for a patient's file category instead of the patient's story. The category label is short and consistent, whatever the person's own account sounds like.`,
            code: `const kinds = [[], {}, null, new Date(0), /x/, function () {}, 42, 'text'];
for (const value of kinds) {
  console.log(Object.prototype.toString.call(value));
}`,
            output: `[object Array]
[object Object]
[object Null]
[object Date]
[object RegExp]
[object Function]
[object Number]
[object String]`,
            note: `For arrays specifically, Array.isArray is clearer. The toString tag is the general tool for everything else.`,
          },
          {
            heading: `1.2 Overriding toString and valueOf`,
            paragraphs: [
              `Your own objects inherit toString and valueOf from Object.prototype, and you can shadow them. JavaScript calls these when it needs a string or a number from an object. String(obj) prefers toString. A comparison with a number prefers valueOf. The plus operator uses a default hint, which tries valueOf first.`,
              `That split is why price + 1 and String(price) can disagree. Define both on purpose, or define Symbol.toPrimitive when you want exact control. Leaving them half-defined produces output like 499 where you expected text.`,
            ],
            analogy: `A cashier's receipt shows "Rs 499" for the customer, while the till's internal total just stores 499. Same amount, two representations for two audiences.`,
            code: `const price = {
  amount: 499,
  toString() { return 'Rs ' + this.amount; },
  valueOf() { return this.amount; },
};

console.log(String(price));
console.log(price + 1);
console.log('Total: ' + price);
console.log(price > 400);`,
            output: `Rs 499
500
Total: 499
true`,
            note: `Note that 'Total: ' + price gave 499, not Rs 499. The plus operator asked valueOf first. That bites people building log messages.`,
          },
        ],
      },
      {
        heading: `2. Built-in constructors and their prototypes`,
        paragraphs: [
          `Each built-in type has a constructor with a prototype property: Array.prototype, String.prototype, Number.prototype, Function.prototype, Date.prototype, Map.prototype, Promise.prototype and so on. Values of that type link to it, exactly as with your own constructor functions. The array literal [] is sugar for new Array.`,
          `The chain is layered. An array finds map on Array.prototype. If you ask for hasOwnProperty, the lookup continues to Object.prototype. Where a built-in overrides a root method, as Array.prototype.toString does, the more specific version wins first.`,
          `Methods on the prototype are generic in a surprising number of cases. Most Array.prototype methods only need a length and numeric keys, so they work on any object shaped like an array. That is what makes borrowing in section 3 possible.`,
        ],
        analogy: `A school with departments. A maths teacher handles maths questions, the head office handles general ones, and a student asking for something nobody in the department knows is sent upstairs.`,
        code: `const marks = [72, 88, 91];
console.log(Object.getPrototypeOf(marks) === Array.prototype);
console.log(Object.getPrototypeOf(Array.prototype) === Object.prototype);
console.log(marks.hasOwnProperty('map'), 'map' in marks);
console.log(marks.toString === Object.prototype.toString, marks.toString());`,
        output: `true
true
false true
false 72,88,91`,
        note: `Array.prototype is itself an array, which is a historical quirk. Array.isArray(Array.prototype) is true.`,
        mistakes: [
          `Treating methods as copied onto each array. They live once on Array.prototype, which is why adding a property there instantly appears on every array.`,
          `Forgetting that Array.prototype.toString exists. Concatenating an array into a string gives comma-joined items, not [object Array].`,
          `Comparing arrays of different realms, for example from an iframe, with instanceof Array. It fails because each realm has its own Array.prototype. Use Array.isArray.`,
        ],
        subsections: [
          {
            heading: `2.1 Primitives and temporary wrapper objects`,
            paragraphs: [
              `Strings, numbers and booleans are primitives, not objects, yet 'abc'.toUpperCase() works. When you access a property on a primitive, the engine briefly wraps it in a String, Number or Boolean object, looks the property up on the matching prototype, and throws the wrapper away.`,
              `That throwaway is why assigning a property to a primitive does nothing useful. In sloppy mode the assignment silently vanishes. In strict mode it throws. Avoid creating wrapper objects with new String, since typeof reports object and comparisons behave unexpectedly.`,
            ],
            analogy: `Handing a coin to a cashier who briefly puts it in a tray to count it, then returns it. The tray exists only for the moment of counting.`,
            code: `'use strict';
const title = 'night shift';
console.log(title.toUpperCase());
console.log(typeof title, typeof new String(title));
console.log(Object.getPrototypeOf(title) === String.prototype);

try {
  title.flag = true;
} catch (err) {
  console.log(err.message);
}`,
            output: `NIGHT SHIFT
string object
true
Cannot create property 'flag' on string 'night shift'`,
            note: `new String('a') === new String('a') is false, because two separate objects are compared. Skip the constructors for primitives.`,
          },
          {
            heading: `2.2 Function.prototype and its helpers`,
            paragraphs: [
              `Every function inherits call, apply and bind from Function.prototype. All three control what this means when the function runs. call and apply invoke the function immediately, with arguments passed one by one or as an array. bind returns a new function with this, and optionally leading arguments, fixed in advance.`,
              `The chain for a function is function, then Function.prototype, then Object.prototype. Function.prototype is itself callable, which is another small oddity. You rarely need that detail, but it explains why typeof Function.prototype is function.`,
            ],
            analogy: `A set of remote controls programmed in different ways. One fires the command now, another fires it with a list of settings, and the third is preset to a particular room for later.`,
            code: `function addTax(price, rate) {
  return price * (1 + rate);
}

console.log(Object.getPrototypeOf(addTax) === Function.prototype);
console.log(addTax.call(null, 100, 0.5));
console.log(addTax.apply(null, [200, 0.5]));

const forHundred = addTax.bind(null, 100);
console.log(forHundred(0.25), forHundred.name);
console.log(Object.getPrototypeOf(Function.prototype) === Object.prototype);`,
            output: `true
150
300
125 bound addTax
true`,
            note: `bind creates a new function every time. Do not call it inside a render loop or event handler registration that runs repeatedly.`,
          },
        ],
      },
      {
        heading: `3. Borrowing methods`,
        paragraphs: [
          `Borrowing means calling a method that belongs to one prototype on a value that does not inherit from it. You use call or apply to supply the value as this. Because many built-in methods only rely on length and indexed access, they happily accept objects that only look like arrays.`,
          `The classic targets are array-likes: the arguments object in old code, DOM collections, and plain objects with numeric keys and a length. Strings also work, since they expose indexed characters. Borrowing is also how you call an Object.prototype method safely on an object that may have shadowed it.`,
          `Modern code often reaches for Array.from or spread instead, which first convert to a real array. Borrowing is still useful when you want to avoid a copy, and it is everywhere in older libraries you will have to read.`,
        ],
        analogy: `Borrowing a neighbour's ladder. The ladder does not become yours, and your house does not change. You use it for a job and give it back.`,
        code: `const attendance = { 0: 'Mira', 1: 'Jon', 2: 'Tess', length: 3 };

console.log(Array.prototype.join.call(attendance, ' | '));
console.log(Array.prototype.map.call(attendance, (name) => name.length));
console.log(typeof attendance.map);`,
        output: `Mira | Jon | Tess
[ 4, 3, 4 ]
undefined`,
        note: `The result of map is a real array even though the input was not. Borrowed methods return their usual type.`,
        mistakes: [
          `Borrowing a method from the wrong prototype. Array.prototype.map.call(obj) on an object with no length simply returns an empty array, with no error.`,
          `Borrowing methods that mutate and expecting immutability. push and splice change the target when they can.`,
          `Forgetting the second argument. Array.prototype.slice.call(list, 1) takes the start index after the this value.`,
        ],
        subsections: [
          {
            heading: `3.1 Borrowing array methods for strings`,
            paragraphs: [
              `A string is index-addressable and has a length, so read-only array methods work on it. reduce, filter, map and join all accept a string as this. You skip an intermediate split call, though in modern code split('') or spread is usually just as clear.`,
              `Methods that write are another story. Strings are immutable. Trying to push onto one throws, because the length property of the wrapper is read-only.`,
            ],
            analogy: `Reading a sentence letter by letter with a highlighter. You can mark and count letters, but you cannot erase or add any.`,
            code: `const word = 'racecar';
const reversed = Array.prototype.reduce.call(word, (acc, ch) => ch + acc, '');
console.log(reversed, reversed === word);

const vowels = Array.prototype.filter.call('education', (c) => 'aeiou'.includes(c));
console.log(vowels);

try {
  Array.prototype.push.call('abc', 'd');
} catch (err) {
  console.log(err.name + ': ' + err.message);
}`,
            output: `racecar true
[ 'e', 'u', 'a', 'i', 'o' ]
TypeError: Cannot assign to read only property 'length' of object '[object String]'`,
            note: `A palindrome check is a neat demonstration, but plain loops over characters are faster than building a reversed string per call.`,
          },
          {
            heading: `3.2 Borrowing your own methods and safe hasOwnProperty`,
            paragraphs: [
              `You can borrow between your own objects as well. logger.log.call(reporter, 'done') runs the logger's method with this set to reporter. bind does the same thing but delays the call, which is what you want when handing the method to a callback.`,
              `The safe hasOwnProperty pattern is borrowing in disguise. If a data object might carry its own hasOwnProperty key, you go straight to Object.prototype and call the original with the object as this. Object.hasOwn does exactly this for you in modern runtimes.`,
            ],
            analogy: `Sharing one stamp between two offices. Each office uses the same stamp, but the stamp prints whichever office's name is on the form in front of it.`,
            code: `const scoreBoard = { scores: [12, 40, 7] };
console.log(Math.max.apply(null, scoreBoard.scores));

const logger = {
  prefix: '[audit]',
  log(msg) { return this.prefix + ' ' + msg; },
};
const reporter = { prefix: '[report]' };
console.log(logger.log.call(reporter, 'done'));
console.log(logger.log.bind(reporter)('bound'));

const tricky = { hasOwnProperty: 'oops', k: 1 };
console.log(Object.prototype.hasOwnProperty.call(tricky, 'k'));`,
            output: `40
[report] done
[report] bound
true`,
            note: `Prefer Object.hasOwn(tricky, 'k') in current code. It reads better and avoids the long borrowed call.`,
          },
        ],
      },
      {
        heading: `4. Polyfilling carefully`,
        paragraphs: [
          `A polyfill is a piece of code that supplies a standard feature on an environment that lacks it. If a browser has no Array.prototype.findLast, a polyfill defines one that behaves like the standard version. The code then runs everywhere without caring which engine is underneath.`,
          `Doing it responsibly has three rules. Detect before you define, so you never replace a native implementation that is faster and more correct. Define the property with defineProperty and enumerable: false, so you match how built-ins behave. And follow the specification, including edge cases like null this values and argument coercion, rather than the 80 percent version that works for your own tests.`,
          `Most teams today lean on a build step and tools like core-js that already follow those rules. Writing your own polyfill is mostly an exercise in understanding, or a stopgap for one tiny method. Do it once by hand and you will read other people's polyfills more critically.`,
        ],
        analogy: `A temporary ramp over a missing step. It should not replace the staircase when the staircase exists, and it should be built to the same dimensions so nobody trips.`,
        code: `function installIfMissing(proto, name, impl) {
  if (Object.hasOwn(proto, name)) return 'native kept';
  Object.defineProperty(proto, name, {
    value: impl,
    writable: true,
    configurable: true,
    enumerable: false,
  });
  return 'installed';
}

const lastItem = function lastItem() {
  return this[this.length - 1];
};
console.log(installIfMissing(Array.prototype, 'lastItem', lastItem));
console.log(installIfMissing(Array.prototype, 'lastItem', lastItem));
console.log([3, 5, 9].lastItem());

const keys = [];
for (const key in [1]) keys.push(key);
console.log(keys);`,
        output: `installed
native kept
9
[ '0' ]`,
        note: `lastItem is invented for this demo. For real standard methods the same installIfMissing guard applies.`,
        mistakes: [
          `Assigning with plain Array.prototype.name = fn. The property becomes enumerable and shows up in every for..in loop over arrays.`,
          `Overwriting without checking. A hand-written replacement is nearly always slower and less correct than the native one.`,
          `Writing the polyfill with an arrow function and using this inside. Arrows ignore the receiver, so the method works on nothing.`,
        ],
        subsections: [
          {
            heading: `4.1 Following the spec for edge cases`,
            paragraphs: [
              `The visible part of a method is rarely the hard part. The standard says what happens with null or undefined receivers, with missing arguments, with holes in arrays and with inherited keys. A faithful polyfill handles those, even if you never expect them.`,
              `Object.hasOwn is a small, honest example. It converts its first argument to an object, so a string works, and it throws a TypeError for null and undefined. A shortcut implementation that returned false for null would be wrong in a way tests rarely catch.`,
            ],
            analogy: `Photocopying a passport form. It is easy to copy the boxes everyone fills in. A good copy also keeps the rarely-used boxes, like the one for guardians, because someone will need it.`,
            code: `function polyfillHasOwn(ns) {
  if (typeof ns.hasOwn === 'function') return 'native';
  ns.hasOwn = function hasOwn(obj, key) {
    if (obj == null) {
      throw new TypeError('Cannot convert undefined or null to object');
    }
    return Object.prototype.hasOwnProperty.call(Object(obj), key);
  };
  return 'polyfilled';
}

const legacyEnv = {};
console.log(polyfillHasOwn(legacyEnv));
console.log(polyfillHasOwn(Object));
console.log(legacyEnv.hasOwn({ a: 1 }, 'a'), legacyEnv.hasOwn('abc', 'length'));

try {
  legacyEnv.hasOwn(null, 'a');
} catch (err) {
  console.log(err.message);
}`,
            output: `polyfilled
native
true true
Cannot convert undefined or null to object`,
            note: `Running the guard on a stand-in object like legacyEnv lets you test the fallback path on a modern engine without touching Object itself.`,
          },
          {
            heading: `4.2 Enumerable leaks, wrong way versus right way`,
            paragraphs: [
              `A property added by plain assignment is enumerable. When that lands on Array.prototype, every for..in loop over any array now yields the new key as well as the indexes. Code that was fine yesterday breaks without a single line changing.`,
              `Defining the same method with Object.defineProperty and leaving enumerable at its default of false fixes it. That is how the engine defines its own methods, and your polyfill should look identical from the outside.`,
            ],
            analogy: `Adding a new subject to a school timetable. If you scribble it onto the attendance sheet, roll call suddenly lists a pupil called Chemistry. A proper entry keeps it in the timetable only.`,
            code: `// Wrong way: enumerable
Array.prototype.firstOrNull = function () { return this[0] ?? null; };
const seen = [];
for (const i in ['x', 'y']) seen.push(i);
console.log(seen);
delete Array.prototype.firstOrNull;

// Right way: non-enumerable
Object.defineProperty(Array.prototype, 'firstOrNull', {
  value() { return this[0] ?? null; },
  writable: true,
  configurable: true,
});
const seenAgain = [];
for (const i in ['x', 'y']) seenAgain.push(i);
console.log(seenAgain);
console.log([].firstOrNull(), ['q'].firstOrNull());
delete Array.prototype.firstOrNull;`,
            output: `[ '0', '1', 'firstOrNull' ]
[ '0', '1' ]
null q`,
            note: `Even with the right way, you have now added something the standard might one day define differently. Section 5 explains why that matters.`,
          },
        ],
      },
      {
        heading: `5. Why you should not modify built-ins`,
        paragraphs: [
          `Built-in prototypes are shared by every script on the page and every library in your bundle. A change you make is a change to the language as seen by all of them. That is a lot of power for something that is normally done to save a few keystrokes.`,
          `Three problems keep coming up. Collisions: two libraries add a method with the same name and different meaning, and whichever runs last silently wins. Future standards: the language may add a method with your chosen name and different behaviour, and the committee will rename theirs to dodge your code, as happened when flatten became flat. And enumeration or security side effects, particularly with Object.prototype.`,
          `The accepted exception is a spec-faithful polyfill for something that is already standardised. Everything else belongs in a helper function, a subclass or a wrapper. Those cost almost nothing and cannot surprise unrelated code.`,
        ],
        analogy: `Painting a line on the shared road because it suits your delivery van. Everyone else on that road now drives by your line, and the next driver may paint a different one on top.`,
        code: `// Library A defines sum
Array.prototype.sum = function () {
  return this.reduce((a, b) => a + b, 0);
};
// Library B, loaded later, defines the same name differently
Array.prototype.sum = function () {
  return this.length;
};

console.log([10, 20, 30].sum());
delete Array.prototype.sum;
console.log(typeof [].sum);`,
        output: `3
undefined`,
        note: `Nothing warns you about the overwrite. The first library just starts returning wrong numbers.`,
        mistakes: [
          `Extending Object.prototype for convenience. Every object, including every dictionary, inherits the new key.`,
          `Adding methods to String.prototype or Number.prototype in a shared library. Other code may add the same method name with different semantics.`,
          `Shipping a polyfill under the real standard name but with different behaviour. When the engine adds the real one, your code may no longer be used or may conflict.`,
        ],
        subsections: [
          {
            heading: `5.1 Object.prototype pollution`,
            paragraphs: [
              `Adding even one enumerable key to Object.prototype changes what every object reports. The in operator returns true for it, and every for..in loop produces it. Pollution is also a real security category: attackers who can write to Object.prototype can inject flags such as isAdmin into objects that never defined them.`,
              `Defenses are to validate merged input, avoid recursive merges that follow __proto__ or constructor keys, create dictionaries with Object.create(null) or Map, and freeze prototypes in high-assurance code with Object.freeze(Object.prototype).`,
            ],
            analogy: `Dropping a dye into the town's water tank. Every tap in every house runs a different colour, whether the owners agreed or not.`,
            code: `Object.prototype.admin = true;

const user = {};
console.log(user.admin);

const keys = [];
for (const k in { a: 1 }) keys.push(k);
console.log(keys);
console.log('admin' in {});

delete Object.prototype.admin;
console.log({}.admin);`,
            output: `true
[ 'a', 'admin' ]
true
undefined`,
            note: `An empty object reporting admin as true is exactly the type of bug a pollution attack aims for.`,
          },
          {
            heading: `5.2 Safer alternatives`,
            paragraphs: [
              `The simplest alternative is a plain function that takes the array as an argument. It is easy to test, tree-shakeable, and collision-free. If you want method syntax, subclass the built-in: class Basket extends Array gives you extra methods on instances of Basket only.`,
              `Subclassing built-ins works well in modern engines. Methods like map and filter return the subclass by default through the species mechanism, so chains keep their extra methods. Array.isArray still reports true.`,
            ],
            analogy: `Keeping your own toolbox instead of rewiring the shared workshop. You get what you need within reach, and nobody else's tools move.`,
            code: `const sumBy = (list, pick) => list.reduce((total, item) => total + pick(item), 0);

class Basket extends Array {
  total() {
    return this.reduce((sum, item) => sum + item.price, 0);
  }
}

const basket = Basket.from([{ price: 40 }, { price: 25 }]);
console.log(sumBy(basket, (item) => item.price), basket.total());
console.log(basket instanceof Array, basket.map((item) => item.price) instanceof Basket);
console.log(Array.isArray(basket), typeof [].total);`,
            output: `65 65
true true
true undefined`,
            note: `Plain arrays are untouched: typeof [].total stays undefined. The extra method exists only where you asked for it.`,
          },
        ],
      },
    ],
    challenge: `You receive form data as an object with numeric keys and a length, like { 0: ' 12 ', 1: '7', 2: 'x', length: 3 }. Without copying it into a real array first, use borrowed Array.prototype methods to trim each value, convert to numbers, and keep only valid numbers. Then use Object.prototype.toString.call to print the type tag of the original and the result.`,
    solution: `const form = { 0: ' 12 ', 1: '7', 2: 'x', length: 3 };

const trimmed = Array.prototype.map.call(form, (v) => v.trim());
const numbers = Array.prototype.map.call(trimmed, Number);
const valid = Array.prototype.filter.call(numbers, (n) => !Number.isNaN(n));

console.log(valid);
console.log(Object.prototype.toString.call(form));
console.log(Object.prototype.toString.call(valid));`,
    miniProject: {
      title: `Safe gradebook helpers without touching built-ins`,
      description: [
        `A form posts student marks as an array-like object, one entry per field, and one of the fields is junk. You clean the data with borrowed array methods, add an average helper with a spec-friendly guard, and prove that for..in and Object.keys are not polluted.`,
        `The helper is installed only if missing and non-enumerable, and removed at the end so the demo leaves the runtime as it found it.`,
      ],
      code: `const formRows = { 0: '72', 1: '88', 2: 'abc', 3: '92', length: 4 };

function installIfMissing(proto, name, impl) {
  if (Object.hasOwn(proto, name)) return 'native kept';
  Object.defineProperty(proto, name, {
    value: impl, writable: true, configurable: true, enumerable: false,
  });
  return 'installed';
}

const numbers = Array.prototype.map.call(formRows, Number);
const valid = Array.prototype.filter.call(numbers, (n) => !Number.isNaN(n));

console.log(installIfMissing(Array.prototype, 'average', function average() {
  return this.length ? this.reduce((a, b) => a + b, 0) / this.length : 0;
}));
console.log(valid.average());
console.log(Object.prototype.toString.call(formRows), Object.prototype.toString.call(valid));

const keys = [];
for (const k in valid) keys.push(k);
console.log(keys);
console.log(typeof [].average);
delete Array.prototype.average;
console.log(typeof [].average);`,
      output: `installed
84
[object Object] [object Array]
[ '0', '1', '2' ]
function
undefined`,
    },
    commonMistakes: [
      `Assigning to a built-in prototype with plain assignment, which makes the property enumerable and pollutes every for..in loop.`,
      `Adding methods to Object.prototype. Every object in the program, including dictionaries, inherits them.`,
      `Using a plain object as a map and then reading keys like constructor or toString that resolve up the chain.`,
      `Calling obj.hasOwnProperty on untrusted data instead of Object.hasOwn or a borrowed call.`,
      `Polyfilling without a feature check and overwriting the faster native implementation.`,
      `Borrowing a mutating array method on a string or frozen object and getting a TypeError.`,
      `Comparing types across iframes with instanceof Array instead of Array.isArray.`,
      `Believing that assigning a property to a string or number works. The wrapper object vanishes right after.`,
    ],
    bestPractices: [
      `Treat built-in prototypes as read-only in application code. Put helpers in functions, subclasses or wrappers.`,
      `When a polyfill is unavoidable, detect first, follow the specification, and define with Object.defineProperty and enumerable: false.`,
      `Prefer Object.hasOwn, Array.isArray and Object.getPrototypeOf over inherited helpers and brittle checks.`,
      `Use Map or Object.create(null) for dictionaries whose keys come from users.`,
      `Use Array.from or spread when you want a real array from an array-like, and borrow methods only when you need to avoid the copy.`,
      `Use Object.prototype.toString.call for type tags when typeof is not precise enough.`,
      `Consider Object.freeze(Object.prototype) in security-sensitive Node services after startup, if all your dependencies tolerate it.`,
    ],
    summary: [
      `Object.prototype is the root of nearly every chain. It provides toString, valueOf, hasOwnProperty and friends to everything.`,
      `Each built-in type has its own prototype layered on top: arrays on Array.prototype, functions on Function.prototype, and so on.`,
      `Primitives are wrapped temporarily when you access a property, which is why 'abc'.toUpperCase() works and 'abc'.x = 1 does not.`,
      `Many built-in methods only need length and indexes, so you can borrow them for array-likes with call or apply.`,
      `Polyfills should detect first, match the spec, and be defined as non-enumerable.`,
      `Modifying built-ins risks collisions, future-standard conflicts and, with Object.prototype, security problems.`,
      `Utility functions and subclasses give you the same convenience without touching shared state.`,
    ],
    reviewQuestions: [
      {
        question: `Why do arrays have a toString method that does not print [object Array]?`,
        answer: `Array.prototype defines its own toString that joins the elements with commas. Because Array.prototype is earlier in the chain than Object.prototype, the array version wins. The generic Object.prototype.toString is still reachable through call.`,
        code: `const a = [1, 2];
console.log(a.toString(), Object.prototype.toString.call(a));`,
      },
      {
        question: `How can you use Array.prototype.map on an object that is not an array?`,
        answer: `Borrow it with call: Array.prototype.map.call(obj, fn). It works when the object has a length and numeric keys, because map only reads those. The result is a real array.`,
      },
      {
        question: `What is wrong with Array.prototype.last = function () { ... }?`,
        answer: `The property is enumerable, so it appears in every for..in loop over arrays. It can also collide with other code or a future standard method named last, and it modifies a prototype shared by all scripts. Use a helper function or a subclass.`,
      },
      {
        question: `What does a polyfill need to do to be safe?`,
        answer: `Check for an existing implementation first, follow the specification including edge cases, and define the property with writable: true, configurable: true and enumerable: false so it looks like a native method.`,
      },
      {
        question: `Why does 'abc'.toUpperCase() work if strings are not objects?`,
        answer: `When a property is read from a primitive, the engine wraps it in a temporary String object, looks up the method on String.prototype, and discards the wrapper after the call.`,
      },
    ],
    faq: [
      {
        question: `Is it bad practice to extend Array.prototype in JavaScript?`,
        answer: `Yes, in almost every case. It affects all code in the page, can collide with libraries or future standard methods, and pollutes for..in loops if the property is enumerable. Use helper functions or subclasses. A faithful polyfill of an existing standard feature is the one accepted exception.`,
      },
      {
        question: `What is the difference between a polyfill and a shim?`,
        answer: `A polyfill implements a standard feature that is missing, with the standard's API. A shim is a broader term for any compatibility layer, and may change the API or behaviour to make things work.`,
      },
      {
        question: `How do I borrow a method from another object in JavaScript?`,
        answer: `Use call, apply or bind with the object you want as this. The method must only rely on properties the target has.`,
        code: `const text = { 0: 'a', 1: 'b', length: 2 };
console.log(Array.prototype.join.call(text, '-'));`,
      },
    ],
    furtherReading: [
      { label: `MDN: Object.prototype`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object` },
      { label: `MDN: Array.prototype`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array` },
      { label: `MDN: Function.prototype.call()`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Function/call` },
      { label: `MDN: Object.defineProperty()`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/defineProperty` },
      { label: `ECMAScript specification: Standard built-in objects`, url: `https://tc39.es/ecma262/` },
    ],
    related: [
      { label: `Prototypal inheritance`, path: `/javascript/v1/prototypes/prototypal` },
      { label: `F.prototype and constructors`, path: `/javascript/v1/prototypes/prototypes` },
      { label: `Prototype methods, objects without __proto__`, path: `/javascript/v1/prototypes/prototype-methods` },
    ],
  },
  'prototype-methods': {
    title: `JavaScript Prototype Methods: Object.create, setPrototypeOf and Objects Without __proto__`,
    subtitle: `The modern functions for creating and inspecting prototype links, why null-prototype objects make better dictionaries, and what setPrototypeOf really costs.`,
    metaTitle: `Prototype Methods and Objects Without __proto__ | Learnbyte`,
    metaDescription: `Learn prototype methods: Object.create with descriptors, getPrototypeOf, setPrototypeOf, null-prototype dictionaries, performance costs and Object.hasOwn.`,
    keywords: [`Object.create`, `Object.setPrototypeOf`, `Object.getPrototypeOf`, `null prototype object`, `Object.hasOwn`, `javascript dictionary`, `__proto__ alternatives`],
    level: `advanced`,
    readTime: 18,
    introduction: [
      `The __proto__ accessor works, but it was never meant to be the main way to deal with prototypes. It is a legacy feature that browsers shipped first and the standard later documented. Modern JavaScript gives you proper functions: Object.create to build an object with a chosen prototype, Object.getPrototypeOf and Object.setPrototypeOf to read and change it, and Object.hasOwn to check what an object really owns.`,
      `These methods solve problems __proto__ cannot. They work on objects that have no prototype at all. They let you define property attributes at creation time. They keep user-controlled keys such as __proto__ or constructor from clobbering your data, which matters the moment you store user input as object keys.`,
      `This lesson covers the toolbox in the order you will need it: creating objects with exact attributes, reading and rewiring links, building pure dictionaries, understanding the performance cost of rewiring, and inspecting own properties safely. Along the way you will see the real error messages each misuse produces.`,
    ],
    prerequisites: [
      `You know how the prototype chain works and how own and inherited properties differ.`,
      `You have seen F.prototype and the new operator, and you know the main built-in prototypes such as Object.prototype.`,
      `You know what property attributes are: writable, enumerable and configurable.`,
    ],
    sections: [
      {
        heading: `1. Object.create with property descriptors`,
        paragraphs: [
          `Object.create(proto, descriptors) makes a new empty object whose [[Prototype]] is proto, which may be an object or null. The optional second argument is a map of property names to descriptors, in the same shape that Object.defineProperties accepts. You get a fully configured object in one expression.`,
          `Descriptors matter because property attributes default to false when you use them. A property defined with only a value is non-writable, non-enumerable and non-configurable. That is the opposite of what a plain assignment gives you, so people are often surprised that keys they defined are missing from Object.keys.`,
          `Under the hood, Object.create is the primitive that class inheritance and the old Child.prototype = Object.create(Parent.prototype) pattern are built on. Object literals with a __proto__ key do the same job with less ceremony when you do not need descriptors.`,
        ],
        analogy: `Ordering a custom desk from a workshop with a spec sheet. The sheet names the base model, which is the prototype, and then lists each drawer's lock and size, which are the descriptors. Anything you leave off the sheet is built in its most locked-down form.`,
        code: `const memberProto = {
  describe() { return this.name + ' (' + this.tier + ')'; },
};
const member = Object.create(memberProto, {
  name: { value: 'Kavya', enumerable: true },
  tier: { value: 'gold', enumerable: true, writable: true },
});

console.log(member.describe());
member.tier = 'silver';
console.log(member.describe());
console.log(JSON.stringify(Object.getOwnPropertyDescriptor(member, 'name')));`,
        output: `Kavya (gold)
Kavya (silver)
{"value":"Kavya","writable":false,"enumerable":true,"configurable":false}`,
        note: `Omitted attributes mean false, not true. If you want normal data properties, spell out writable, enumerable and configurable as true, or use a literal.`,
        mistakes: [
          `Passing a plain value map as the second argument, such as Object.create(proto, { x: 1 }). That throws TypeError: Property description must be an object: 1.`,
          `Forgetting that Object.create(proto) is empty. Own data must be added afterwards or through the descriptor map.`,
          `Passing undefined as the first argument. That throws TypeError: Object prototype may only be an Object or null: undefined.`,
        ],
        subsections: [
          {
            heading: `1.1 Default attributes and read-only fields`,
            paragraphs: [
              `Defining a property with only a value gives you a read-only, hidden field. That is exactly right for identifiers and constants, which should not change or appear in loops. For fields users should see, set enumerable: true. For fields code should update, add writable: true.`,
              `Writes to a read-only property fail quietly in sloppy mode and throw in strict mode. Modules and classes are always strict, so you will meet the error in modern code.`,
            ],
            analogy: `An ID badge printed with your name. The name is visible to anyone who looks, but you cannot edit it. A hidden serial number on the back is there too, but not listed on the front.`,
            code: `const sensor = Object.create({}, {
  id: { value: 7 },
  label: { value: 'roof', enumerable: true },
});

console.log(Object.keys(sensor), sensor.id, JSON.stringify(sensor));

(function () {
  'use strict';
  try {
    sensor.id = 8;
  } catch (err) {
    console.log(err.message);
  }
})();`,
            output: `[ 'label' ] 7 {"label":"roof"}
Cannot assign to read only property 'id' of object '#<Object>'`,
            note: `id is readable and invisible to Object.keys and JSON.stringify. That combination is handy for internal bookkeeping fields.`,
          },
          {
            heading: `1.2 Cloning an object including accessors`,
            paragraphs: [
              `Spread and Object.assign copy values, not definitions. A getter on the source is called during the copy, and the result is stored as a plain data property. The setter disappears and so does the link to the original prototype.`,
              `A faithful shallow clone combines two methods: Object.getOwnPropertyDescriptors copies every attribute, getters and setters included, and Object.getPrototypeOf supplies the original prototype to Object.create. This is useful in libraries that must preserve behaviour exactly.`,
            ],
            analogy: `Photocopying a form versus filling in a new one from the printed values. The photocopy keeps the tick boxes and the calculated fields. The retyped one has only the final numbers.`,
            code: `const original = {
  _balance: 120,
  get balance() { return this._balance; },
  set balance(v) { this._balance = v; },
};

const spreadCopy = { ...original };
const fullCopy = Object.create(
  Object.getPrototypeOf(original),
  Object.getOwnPropertyDescriptors(original)
);

fullCopy.balance = 50;
console.log(original.balance, fullCopy.balance);
console.log(typeof Object.getOwnPropertyDescriptor(spreadCopy, 'balance').get);
console.log(typeof Object.getOwnPropertyDescriptor(fullCopy, 'balance').get);`,
            output: `120 50
undefined
function`,
            note: `This is still a shallow clone. Nested objects are shared between the original and the copy.`,
          },
        ],
      },
      {
        heading: `2. getPrototypeOf, setPrototypeOf and isPrototypeOf`,
        paragraphs: [
          `Object.getPrototypeOf(obj) returns the [[Prototype]] of obj, and Object.setPrototypeOf(obj, proto) replaces it. Both work on any object, including those created with Object.create(null), unlike the __proto__ accessor, which needs to be inherited from Object.prototype. The Reflect object has matching versions that return booleans instead of throwing.`,
          `isPrototypeOf answers a different question: is this object anywhere in another object's chain? It is a method on Object.prototype, so a.isPrototypeOf(b) is true when b inherits from a, directly or deeper. It works with plain objects, which instanceof cannot do.`,
          `Setting a prototype is allowed only under certain conditions. The target must be extensible, the new value must be an object or null, and the result must not create a cycle. Each condition has its own error message, covered below.`,
        ],
        analogy: `Changing which supervisor an employee reports to. It is possible, but only if the employee file is not locked, the new supervisor is a real person, and the change does not make a supervisor report to their own subordinate.`,
        code: `const flyer = { move() { return 'flies'; } };
const swimmer = { move() { return 'swims'; } };
const duck = { name: 'duck' };

Object.setPrototypeOf(duck, flyer);
console.log(duck.move());
Object.setPrototypeOf(duck, swimmer);
console.log(duck.move());

console.log(Object.getPrototypeOf(duck) === swimmer);
console.log(flyer.isPrototypeOf(duck), swimmer.isPrototypeOf(duck));
console.log(Reflect.getPrototypeOf(duck) === swimmer);`,
        output: `flies
swims
true
false true
true`,
        note: `The duck changed behaviour without any new properties on duck itself. The change is easy to write and costs much more than it appears; see section 4.`,
        mistakes: [
          `Using Object.setPrototypeOf as the normal way to build objects. It is meant for rare rewiring; create objects with the right prototype from the start.`,
          `Trying to rewire a frozen or sealed object. That throws TypeError: #<Object> is not extensible.`,
          `Passing a primitive. Object.setPrototypeOf({}, 5) throws TypeError: Object prototype may only be an Object or null: 5.`,
        ],
        subsections: [
          {
            heading: `2.1 isPrototypeOf versus instanceof`,
            paragraphs: [
              `The instanceof operator wants a callable on the right and checks whether its prototype property appears in the left side's chain. That fits objects made by constructors and classes. It cannot test against a plain object, and it throws if you try.`,
              `isPrototypeOf has no such restriction. Use it when your inheritance is built from plain objects and Object.create. Both ignore the constructor property, so neither is affected by the trap from the earlier lesson.`,
            ],
            analogy: `Asking "does this person report to the finance department?" versus "does this person hold a finance-team badge?" The first walks the reporting line, the second needs a specific kind of badge to exist.`,
            code: `function Pet() {}
const base = { kind: 'animal' };
const rex = Object.create(base);

console.log(base.isPrototypeOf(rex));
try {
  console.log(rex instanceof base);
} catch (err) {
  console.log(err.message);
}

const pet = new Pet();
console.log(Pet.prototype.isPrototypeOf(pet), pet instanceof Pet, Object.prototype.isPrototypeOf(pet));`,
            output: `true
Right-hand side of 'instanceof' is not callable
true true true`,
            note: `On objects with no prototype, call it as Object.prototype.isPrototypeOf.call(parent, child), since the method is not inherited.`,
          },
          {
            heading: `2.2 When rewiring fails`,
            paragraphs: [
              `setPrototypeOf throws in three situations: the object is non-extensible, the value is neither an object nor null, or the change would create a cycle. Reflect.setPrototypeOf reports failure with false instead of throwing, which suits code that wants to probe.`,
              `Setting a prototype to the value it already has is allowed even on a locked object, since nothing changes. That makes a no-op safe in generic code.`,
            ],
            analogy: `Trying to edit a printed and laminated staff list. You cannot alter it, but "changing" it to say exactly what it already says is harmless.`,
            code: `const sealed = Object.preventExtensions({ id: 1 });

try {
  Object.setPrototypeOf(sealed, {});
} catch (err) {
  console.log(err.message);
}
console.log(Reflect.setPrototypeOf(sealed, {}));
console.log(Object.setPrototypeOf(sealed, Object.getPrototypeOf(sealed)) === sealed);

try {
  Object.setPrototypeOf({}, 5);
} catch (err) {
  console.log(err.message);
}`,
            output: `#<Object> is not extensible
false
true
Object prototype may only be an Object or null: 5`,
            note: `Object.freeze, Object.seal and Object.preventExtensions all make the prototype link permanent.`,
          },
        ],
      },
      {
        heading: `3. Null-prototype objects and dictionaries`,
        paragraphs: [
          `Object.create(null) builds an object with no prototype at all. It does not inherit toString, hasOwnProperty, constructor or __proto__. Every key on it is yours, and every read of a missing key returns undefined. That is the closest thing JavaScript has to an empty dictionary.`,
          `A plain {} as a lookup table has a trap: keys like constructor, toString and __proto__ already resolve to something. If the keys come from user input, a word such as constructor can corrupt a counter or crash code that assumes the value is a number.`,
          `The price is that these objects lack the conveniences. They do not convert to strings by default, so String(obj) and template literals throw, and they do not have obj.hasOwnProperty. Object.hasOwn, Object.keys and JSON.stringify all work, so most practical code does not notice.`,
        ],
        analogy: `A brand-new notebook versus a notebook that already has a few printed pages at the front. With the printed pages, a user looking up "contents" lands on the printer's page instead of their own notes.`,
        code: `const normal = {};
const bare = Object.create(null);
console.log('toString' in normal, 'toString' in bare);
console.log(Object.getPrototypeOf(bare));

bare.apple = 3;
bare['__proto__'] = 'safe';
console.log(Object.keys(bare), bare.__proto__);

try {
  String(bare);
} catch (err) {
  console.log(err.message);
}`,
        output: `true false
null
[ 'apple', '__proto__' ] safe
Cannot convert object to primitive value`,
        note: `On a null-prototype object, __proto__ is just an ordinary key. No special setter exists to intercept it.`,
        mistakes: [
          `Calling bare.hasOwnProperty('k'). It throws TypeError: bare.hasOwnProperty is not a function. Use Object.hasOwn(bare, 'k').`,
          `Printing a null-prototype object in a template string or with plus. It throws Cannot convert object to primitive value. Use JSON.stringify or console.log.`,
          `Using an ordinary object for word counts or caches keyed by user text. Reading counts['constructor'] returns the Object function, and adding one to it gives a string.`,
        ],
        subsections: [
          {
            heading: `3.1 A word counter that survives hostile input`,
            paragraphs: [
              `A frequency counter stores one number per word. With a plain object, the word constructor finds Object.prototype.constructor on the first read, so the nullish fallback never fires, and the stored value becomes a string. The bug only appears for those particular words, which is why it escapes testing.`,
              `Starting with Object.create(null) avoids the whole class of bugs. Every first read is genuinely undefined.`,
            ],
            analogy: `A tally sheet at a school fair. If the printed sheet already carries a few marks next to certain names, the final totals for those names are wrong from the start.`,
            code: `function countWords(text, store) {
  for (const word of text.split(' ')) {
    store[word] = (store[word] ?? 0) + 1;
  }
  return store;
}

const text = 'constructor is not a word but constructor appears';

// Wrong way: plain object
console.log(typeof countWords(text, {}).constructor);

// Right way: no prototype
console.log(countWords(text, Object.create(null)).constructor);`,
            output: `string
2`,
            note: `A Map avoids the whole problem too, and has a size property and insertion-order iteration built in.`,
          },
          {
            heading: `3.2 Map and the special __proto__ key`,
            paragraphs: [
              `Map is the built-in answer to the dictionary problem. Keys are never confused with properties, any value can be a key, and size is available directly. For most application code a Map is a better default than a null-prototype object.`,
              `The __proto__ key has quirky rules in object literals. A non-computed key named __proto__ sets the prototype if the value is an object or null, and is ignored otherwise. A computed key creates an ordinary property. Object.fromEntries also creates ordinary properties. Knowing which form you are writing prevents a surprising "missing" key.`,
            ],
            analogy: `A filing cabinet with a dedicated slot for "inherited from head office" files that is separate from your own drawers. Using the head-office slot by accident files your paper in a place nobody will look.`,
            code: `const viaMap = new Map();
viaMap.set('__proto__', 1);
viaMap.set('toString', 2);
console.log(viaMap.get('__proto__'), viaMap.size, viaMap.has('hasOwnProperty'));

const literal = { '__proto__': 1 };
console.log(Object.keys(literal).length);

const computed = { ['__proto__']: 1 };
console.log(Object.keys(computed));

const fromPairs = Object.fromEntries([['__proto__', 1]]);
console.log(Object.hasOwn(fromPairs, '__proto__'));`,
            output: `1 2 false
0
[ '__proto__' ]
true`,
            note: `JSON.parse also creates an own __proto__ key. The danger comes later, when code copies that key into another object with a recursive merge.`,
          },
        ],
      },
      {
        heading: `4. The performance cost of setPrototypeOf`,
        paragraphs: [
          `Modern engines make property access fast by tracking each object's shape, which includes its prototype, and caching where properties were found. A line of code that has seen one shape many times gets compiled to a quick check and a direct memory read.`,
          `Changing an object's prototype after creation invalidates assumptions the engine built about it. Cached lookups through that object and every other object that used the old prototype need to be thrown away and rediscovered, and code that touched the object may get recompiled. The cost is not just the call; it is the slowdown afterwards.`,
          `This is why the documentation for the method carries a stern warning, and why the standard way to do it, setting the right prototype at creation, is cheap. You can still use setPrototypeOf for one-time setup at start-up, such as linking constructor functions to each other, where the cost is paid once.`,
        ],
        analogy: `Re-labelling every shelf in a warehouse after the pickers have memorised where things are. The shelves still hold the same goods, but nobody can find anything quickly until they relearn the layout.`,
        code: `const speaker = { speak() { return this.sound; } };

// Wrong way: create, then rewire
function makeLate(sound) {
  const obj = { sound };
  Object.setPrototypeOf(obj, speaker);
  return obj;
}

// Right way: right prototype from the start
function makeEarly(sound) {
  return Object.create(speaker, {
    sound: { value: sound, enumerable: true },
  });
}
function makeLiteral(sound) {
  return { __proto__: speaker, sound };
}

console.log(makeLate('moo').speak(), makeEarly('baa').speak(), makeLiteral('hiss').speak());
console.log(Object.keys(makeLate('x')), Object.keys(makeEarly('x')), Object.keys(makeLiteral('x')));`,
        output: `moo baa hiss
[ 'sound' ] [ 'sound' ] [ 'sound' ]`,
        note: `All three produce the same visible result. The difference is how well the engine can optimise code that touches them.`,
        mistakes: [
          `Rewiring objects inside a loop or a request handler. The cost is paid on every call and every later access.`,
          `Benchmarking a single call and concluding it is fine. The slowdown shows up in the code that uses the object afterwards.`,
          `Using setPrototypeOf to implement mixins on instances. Copy the methods with Object.assign onto the prototype, or compose with plain objects.`,
        ],
        subsections: [
          {
            heading: `4.1 Measuring the difference honestly`,
            paragraphs: [
              `If you decide to measure, run the work many times, warm the code up before timing, and compare similar workloads. performance.now() gives you millisecond timers in both browsers and Node. A realistic test creates many objects and then calls methods on them in a hot loop.`,
              `Be careful what you conclude. Numbers differ between engines and versions. The lasting advice is directional: avoid post-creation rewiring in hot code, and measure your own case when it matters.`,
            ],
            analogy: `Timing two delivery routes. One drive on a quiet Sunday means nothing; you need many deliveries at normal traffic to see the real difference.`,
            code: `const pricing = { total() { return this.base * this.qty; } };

function viaLateLink(base, qty) {
  const o = { base, qty };
  Object.setPrototypeOf(o, pricing);
  return o;
}
function viaEarlyLink(base, qty) {
  return { __proto__: pricing, base, qty };
}

function run(factory) {
  let sum = 0;
  for (let i = 1; i <= 20000; i++) sum += factory(i % 7 + 1, i % 3 + 1).total();
  return sum;
}

console.log(run(viaLateLink) === run(viaEarlyLink));
console.log(run(viaEarlyLink));`,
            output: `true
159996`,
            note: `Add performance.now() around each run call on your own machine to see the gap. It was left out here because timings vary between engines and runs.`,
          },
          {
            heading: `4.2 Alternatives and the legitimate uses`,
            paragraphs: [
              `For per-object inheritance, use Object.create or a literal with __proto__. For class hierarchies, use extends, which wires everything once at definition time. For adding behaviour to instances, compose with plain functions or copy methods onto a shared prototype before any instances exist.`,
              `The legitimate use is one-time setup. Class declarations rewire a class's own prototype to its parent so statics are inherited. You can do the same by hand for constructor functions, as long as it happens at definition time rather than per instance.`,
            ],
            analogy: `Setting the seating plan before guests arrive instead of moving chairs while dinner is being served.`,
            code: `class Shape {
  static create() { return new this(); }
}
class Circle extends Shape {}
console.log(Object.getPrototypeOf(Circle) === Shape);
console.log(Circle.create() instanceof Circle);

function Legacy() {}
function Modern() {}
Object.setPrototypeOf(Modern, Legacy);
Legacy.version = 3;
console.log(Modern.version);`,
            output: `true
true
3`,
            note: `Rewiring Modern once at start-up is fine. Rewiring it inside a function called thousands of times is not.`,
          },
        ],
      },
      {
        heading: `5. Object.hasOwn and inspecting own properties`,
        paragraphs: [
          `Object.hasOwn(obj, key) answers whether key is an own property. It was added to the language to replace obj.hasOwnProperty(key), which breaks on null-prototype objects and on data that defines its own hasOwnProperty. It converts its first argument to an object, so strings and arrays work.`,
          `Three checks look similar and are not. The in operator searches the chain. A comparison with undefined cannot tell a missing key from one whose value is undefined. Object.hasOwn looks only at the object itself and answers the storage question directly.`,
          `For listing, the platform offers several functions with slightly different coverage: Object.keys for own enumerable string keys, Object.getOwnPropertyNames for all own string keys, Object.getOwnPropertySymbols for symbols, and Reflect.ownKeys for everything. Pick the one that matches what you need to see.`,
        ],
        analogy: `Checking a drawer versus checking the whole office. Object.hasOwn opens just your drawer. The in operator also searches the shared cabinets down the corridor.`,
        code: `const flags = Object.create(
  { inherited: true },
  { own: { value: 1, enumerable: true } }
);
console.log(Object.hasOwn(flags, 'own'), Object.hasOwn(flags, 'inherited'));
console.log('inherited' in flags, flags.inherited);

const bare = Object.create(null);
bare.k = 1;
console.log(Object.hasOwn(bare, 'k'));
try {
  bare.hasOwnProperty('k');
} catch (err) {
  console.log(err.message);
}
console.log(Object.hasOwn([5], 0), Object.hasOwn('hey', 'length'));`,
        output: `true false
true true
true
bare.hasOwnProperty is not a function
true true`,
        note: `Object.hasOwn is supported in current browsers and in Node 16.9 and later. For older targets, Object.prototype.hasOwnProperty.call(obj, key) is the equivalent.`,
        mistakes: [
          `Using obj.key !== undefined to test presence. It is false for keys that exist with the value undefined.`,
          `Using the in operator to check for own data. It also reports inherited keys such as toString.`,
          `Assuming Object.keys shows everything. Non-enumerable and symbol keys are skipped.`,
        ],
        subsections: [
          {
            heading: `5.1 Own, in, and undefined compared`,
            paragraphs: [
              `A key can exist with the value undefined, and a key can be missing and read as undefined. Only hasOwn and in can tell those apart. Code that stores optional values, such as a nickname field a user cleared, should use hasOwn to know whether the field was ever set.`,
              `Falsy values such as 0 or an empty string also trip up truthiness checks. A zero balance is a real value. A nullish check with != null treats 0 correctly, while Boolean(value) does not.`,
            ],
            analogy: `A form field left blank versus a field that was crossed out. Both look empty from a distance, but the form tells different stories.`,
            code: `const profile = { nickname: undefined, age: 0 };

console.log(profile.nickname !== undefined, 'nickname' in profile, Object.hasOwn(profile, 'nickname'));
console.log(Boolean(profile.age), profile.age != null, Object.hasOwn(profile, 'age'));
console.log(profile.email !== undefined, 'email' in profile, Object.hasOwn(profile, 'email'));`,
            output: `false true true
false true true
false false false`,
            note: `JSON.stringify drops keys whose value is undefined, so the distinction vanishes after a round trip.`,
          },
          {
            heading: `5.2 Listing keys: own, hidden, symbolic and inherited`,
            paragraphs: [
              `Each listing function answers a slightly different question. Object.keys returns own enumerable string keys. getOwnPropertyNames adds the non-enumerable ones. getOwnPropertySymbols returns symbols. Reflect.ownKeys returns all of them, strings first in creation order, with numeric-like keys sorted ahead.`,
              `None of them walk the chain. To see what an object inherits, loop with getPrototypeOf and call Reflect.ownKeys on each step, stopping before Object.prototype if you want to hide the standard methods.`,
            ],
            analogy: `A building inspection with different checklists: visible rooms only, plus storage rooms, plus locked safes, or everything at once. Each checklist suits a different inspector.`,
            code: `const tag = Symbol('tag');
const item = { title: 'Lamp', [tag]: 'sale' };
Object.defineProperty(item, 'hidden', { value: 1, enumerable: false });

console.log(Object.keys(item));
console.log(Object.getOwnPropertyNames(item));
console.log(Object.getOwnPropertySymbols(item));
console.log(Reflect.ownKeys(item));

function inheritedKeys(obj) {
  const out = [];
  for (let p = Object.getPrototypeOf(obj); p && p !== Object.prototype; p = Object.getPrototypeOf(p)) {
    out.push(...Reflect.ownKeys(p));
  }
  return out;
}
console.log(inheritedKeys(Object.create(item)));`,
            output: `[ 'title' ]
[ 'title', 'hidden' ]
[ Symbol(tag) ]
[ 'title', 'hidden', Symbol(tag) ]
[ 'title', 'hidden', Symbol(tag) ]`,
            note: `Use these to inspect objects while debugging. In production code, stick to Object.keys and Object.entries unless you truly need hidden keys.`,
          },
        ],
      },
    ],
    challenge: `Write a function makeRegistry() that returns a null-prototype object and a function cloneExact(obj) that copies an object with its prototype and every descriptor. Test them: store the keys constructor and __proto__ in a registry and read them back, clone an object with a getter, and prove with Object.hasOwn and getOwnPropertyDescriptor that the getter survived the clone.`,
    solution: `const makeRegistry = () => Object.create(null);

const cloneExact = (obj) => Object.create(
  Object.getPrototypeOf(obj),
  Object.getOwnPropertyDescriptors(obj)
);

const registry = makeRegistry();
registry.constructor = 'first';
registry['__proto__'] = 'second';
console.log(registry.constructor, registry.__proto__, Object.keys(registry));

const source = {
  qty: 3,
  price: 20,
  get total() { return this.qty * this.price; },
};
const copy = cloneExact(source);
copy.qty = 10;
console.log(source.total, copy.total);
console.log(Object.hasOwn(copy, 'total'), typeof Object.getOwnPropertyDescriptor(copy, 'total').get);`,
    miniProject: {
      title: `Inventory registry with safe keys and shared behaviour`,
      description: [
        `A shop stores products by SKU. SKUs come from supplier files, so they can be any text, including awkward names like constructor or __proto__. The registry is a null-prototype object, so every key is safe.`,
        `Each product shares behaviour from one prototype and has read-only identity fields, built with Object.create and descriptors. The script restocks one item, inspects ownership, and exports a snapshot.`,
      ],
      code: `const productProto = {
  label() { return this.sku + ' x' + this.qty; },
  restock(n) { this.qty += n; return this; },
};

function makeProduct(sku, qty) {
  return Object.create(productProto, {
    sku: { value: sku, enumerable: true },
    qty: { value: qty, enumerable: true, writable: true },
  });
}

const registry = Object.create(null);
for (const [sku, qty] of [['pen', 10], ['constructor', 2], ['__proto__', 1]]) {
  registry[sku] = makeProduct(sku, qty);
}

registry.pen.restock(5);
console.log(registry.pen.label());
console.log(Object.keys(registry));
console.log(registry.constructor.label(), registry.__proto__.label());
console.log(Object.hasOwn(registry, 'toString'), 'toString' in registry);
console.log(productProto.isPrototypeOf(registry.pen), Object.hasOwn(registry.pen, 'label'));

const snapshot = Object.fromEntries(
  Object.entries(registry).map(([sku, product]) => [sku, product.qty])
);
console.log(JSON.stringify(snapshot));`,
      output: `pen x15
[ 'pen', 'constructor', '__proto__' ]
constructor x2 __proto__ x1
false false
true false
{"pen":15,"constructor":2,"__proto__":1}`,
    },
    commonMistakes: [
      `Using a plain {} as a dictionary for user-controlled keys, then hitting inherited names like constructor and toString.`,
      `Forgetting that property descriptors default to false, so keys defined through Object.create's second argument disappear from Object.keys and cannot be written.`,
      `Calling Object.setPrototypeOf on objects in hot paths. It invalidates engine optimisations for the object and everything that shares its old prototype.`,
      `Using obj.hasOwnProperty on objects that may have no prototype or may define their own hasOwnProperty. Use Object.hasOwn.`,
      `Copying objects with spread when getters, setters or a custom prototype need to survive. Spread keeps values only.`,
      `Template-string interpolation of null-prototype objects, which throws Cannot convert object to primitive value.`,
      `Passing a non-object to Object.create or setPrototypeOf and meeting TypeError: Object prototype may only be an Object or null.`,
      `Assuming instanceof works with plain-object prototypes. It requires a callable; use isPrototypeOf instead.`,
    ],
    bestPractices: [
      `Create objects with the right prototype from the start. Prefer Object.create, literal __proto__ or classes over rewiring later.`,
      `Use Object.getPrototypeOf and Object.setPrototypeOf rather than the __proto__ accessor in code you maintain.`,
      `Reach for Map for general dictionaries and for Object.create(null) when you need a plain object with safe keys.`,
      `Use Object.hasOwn to check for own keys, and Object.keys or Object.entries to iterate them.`,
      `Spell out writable, enumerable and configurable when you use descriptors, so the next reader sees the intent.`,
      `Clone with Object.create plus getOwnPropertyDescriptors when you must preserve accessors and the prototype.`,
      `Reserve setPrototypeOf for one-time setup at definition time, such as linking constructor functions or classes.`,
      `Freeze shared prototypes in sensitive code with Object.freeze so they cannot be modified at runtime.`,
    ],
    summary: [
      `Object.create(proto, descriptors) builds an object with a chosen prototype and exact property attributes in one step.`,
      `Attributes omitted from a descriptor default to false, which makes properties read-only and hidden.`,
      `Object.getPrototypeOf, Object.setPrototypeOf and isPrototypeOf are the standard replacements for __proto__ and manual chain checks.`,
      `Object.create(null) gives an object with no inherited keys, which is safe for dictionaries but lacks toString and hasOwnProperty.`,
      `Map is the usual best choice for dictionary data; a null-prototype object is the alternative when you need object syntax.`,
      `Changing a prototype after creation harms engine optimisations. Set it early, or do it once at start-up.`,
      `Object.hasOwn answers the question "does this object itself hold this key?" and works on every object.`,
      `Object.keys, getOwnPropertyNames, getOwnPropertySymbols and Reflect.ownKeys each cover a different slice of own keys.`,
    ],
    reviewQuestions: [
      {
        question: `Why might you prefer Object.create(null) over {} for a dictionary?`,
        answer: `A plain object inherits keys such as constructor, toString and __proto__ from Object.prototype, so lookups with user-controlled keys can return unexpected values. A null-prototype object has no inherited keys, so the only keys are the ones you added. A Map gives the same safety with a richer API.`,
        code: `const plain = {};
const bare = Object.create(null);
console.log(plain['constructor'] === Object, bare['constructor']);`,
      },
      {
        question: `What is wrong with calling Object.setPrototypeOf on many objects at runtime?`,
        answer: `It forces the engine to discard optimisations built around the object's shape and the cached lookups through its old prototype. The call itself and all later property accesses can become slower. Setting the right prototype when you create the object avoids the problem.`,
      },
      {
        question: `How do Object.hasOwn and the in operator differ?`,
        answer: `Object.hasOwn(obj, key) is true only if key is an own property. The in operator is true for own and inherited keys, so it also reports names such as toString. hasOwn is the right check when you ask whether data is stored on the object itself.`,
      },
      {
        question: `Why does Object.create(proto, { x: 1 }) throw, and how do you fix it?`,
        answer: `The second argument must be a map of descriptors, not values. Passing 1 raises TypeError: Property description must be an object: 1. Write { x: { value: 1, writable: true, enumerable: true, configurable: true } } or assign the property afterwards.`,
      },
      {
        question: `What does the spread operator lose when copying an object?`,
        answer: `It copies own enumerable data values. Getters are evaluated and stored as plain values, setters are lost, non-enumerable keys are skipped, and the original prototype is dropped. Use Object.create with getPrototypeOf and getOwnPropertyDescriptors for a faithful shallow copy.`,
      },
    ],
    faq: [
      {
        question: `What is the difference between Object.create(null) and {} in JavaScript?`,
        answer: `{} inherits from Object.prototype, so it has toString, hasOwnProperty, constructor and __proto__. Object.create(null) has no prototype, so it has none of those. The second is better as a pure key-value store, but it needs Object.hasOwn instead of obj.hasOwnProperty.`,
      },
      {
        question: `Should I use __proto__ or Object.setPrototypeOf?`,
        answer: `Use Object.getPrototypeOf and Object.setPrototypeOf. They work on every object and are the standard, supported interface. The __proto__ accessor exists for web compatibility and misbehaves on objects without Object.prototype in their chain.`,
        code: `const base = { hello: 'hi' };
const obj = Object.setPrototypeOf({}, base);
console.log(Object.getPrototypeOf(obj) === base, obj.hello);`,
      },
      {
        question: `Is Object.hasOwn better than hasOwnProperty?`,
        answer: `Yes in current runtimes. It cannot be shadowed by a data key named hasOwnProperty, it works on null-prototype objects, and it reads more clearly. For older environments, call Object.prototype.hasOwnProperty.call(obj, key).`,
      },
      {
        question: `Does Object.create copy properties from the prototype?`,
        answer: `No. The new object starts empty and only links to the prototype. Inherited values are found through the chain and are not copied, so changes to the prototype are visible to the new object.`,
      },
    ],
    furtherReading: [
      { label: `MDN: Object.create()`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/create` },
      { label: `MDN: Object.setPrototypeOf()`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/setPrototypeOf` },
      { label: `MDN: Object.hasOwn()`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/hasOwn` },
      { label: `MDN: Reflect.ownKeys()`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Reflect/ownKeys` },
      { label: `ECMAScript specification: Object objects`, url: `https://tc39.es/ecma262/` },
    ],
    related: [
      { label: `Prototypal inheritance`, path: `/javascript/v1/prototypes/prototypal` },
      { label: `F.prototype and constructors`, path: `/javascript/v1/prototypes/prototypes` },
      { label: `Native prototypes`, path: `/javascript/v1/prototypes/native-prototypes` },
    ],
  },
};
