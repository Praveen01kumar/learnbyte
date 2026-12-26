import { JavaScriptLesson } from '../fundamentals-lesson/fundamentals-lesson.interface';

export const objectsBasicsLessons: Record<string, JavaScriptLesson> = {
  'objects': {
    title: 'JavaScript Objects: The Basics (Module Overview)',
    subtitle: 'A map of the objects module: what you will learn, in which order, and why plain objects sit at the centre of almost every program.',
    introduction: [
      'Almost everything you build in JavaScript ends up as an object. A user profile, a shopping cart, a configuration file read from disk, a response from a server: all of them are objects, or arrays of them. Numbers, strings and booleans are fine for single facts, but the moment you need to describe a thing with several facts, you need an object.',
      'This module takes you from the first curly brace to the corners that surprise experienced developers: why two variables can point at one object, how this changes with the way you call a function, and what actually happens to an object when nothing refers to it any more. Read this page first to see how the lessons fit together, then work through them in order.',
    ],
    sections: [
      {
        heading: '1. What the module covers',
        paragraphs: [
          'The first group of lessons deals with how an object is built and used. You start with the object itself: literals, properties, computed keys, shorthand, checking whether a key exists, the order keys come out in, deleting properties and why const does not freeze anything. Then you attach behaviour. A function stored in an object is a method, and this inside that method is decided at the moment of the call, which is the single most misunderstood rule in the language. After that comes the Symbol type, the one primitive that exists mainly to be used as a property key.',
          'The second group moves into the machinery underneath. Objects are stored by reference, so copying a variable does not copy the object, and the lesson on references teaches you the difference between shallow and deep copies. A lesson on garbage collection then explains when memory is released, which matters when you build long-running apps. After that you meet constructor functions and the new operator, optional chaining for safe access to deeply nested data, and finally the rules the engine follows when it must convert an object to a primitive such as a string or number.',
        ],
        analogy: 'Think of an object as a labelled drawer unit in a workshop. Each drawer has a label (the key) and holds one item (the value). Some drawers hold tools you can use (methods). Some hold smaller drawer units (nested objects). The rest of the module teaches you how to open drawers safely, how to tell whether a drawer exists, and what happens when two workers are handed the same unit rather than two copies.',
      },
      {
        heading: '2. The roadmap, lesson by lesson',
        paragraphs: [
          'Start with Objects, the lesson on basics-objects. It covers the syntax you will use every day and the rules behind property access and key order. Do not skip it even if you have written object literals for years; the sections on existence checks and key ordering catch real bugs.',
          'Next is Object methods and this. It builds directly on the previous lesson, because methods are just properties that hold functions. You will see how this is decided by the call, why a method passed as a callback stops working, and how arrow functions change the picture. Take your time here; it is the lesson that most often needs a second read.',
          'The Symbol type comes third. It is short compared to the others, but it explains something you will see everywhere later, namely how for...of finds an iterator, and how an object can customise its own conversion to text. Then the lessons on Object references and copying, Garbage collection, Constructor and the new operator, Optional chaining, and Object to primitive conversion round out the module, in that order.',
          'The order is deliberate. References come before garbage collection because you need to know what a reference is before you can understand what makes an object unreachable. Constructors come after methods and this, because new simply creates an object and then calls a function with this set to it.',
        ],
        analogy: 'Learning this module is like learning a new neighbourhood. First you walk the main street (literals and properties), then you learn how the shops talk to each other (methods and this), then you discover the side lanes (symbols) and finally how the whole area is maintained behind the scenes (references and memory).',
        code: `
const moduleMap = [
  'basics-objects',
  'object-methods',
  'symbol-type',
  'object-references',
  'garbage-collection',
  'constructor',
  'optional-chaining',
  'primitive-conversion',
];
const progress = { done: 0 };
for (const lesson of moduleMap.slice(0, 3)) {
  progress.done += 1;
  console.log(progress.done + '/' + moduleMap.length + ' ' + lesson);
}
`,
        output: `1/8 basics-objects
2/8 object-methods
3/8 symbol-type`,
      },
      {
        heading: '3. Why it matters and how to study it',
        paragraphs: [
          'Objects matter because they are the unit of everything else. JSON, the format that most web APIs use, is a text description of objects. Arrays are objects with numeric keys. Functions are objects too, and so are classes, dates, regular expressions and errors. If you understand how a plain object stores and finds its properties, a large share of the rest of the language stops being mysterious.',
          'The bugs that come from not understanding objects are the expensive kind. A shared object modified in one place and breaking something in another. A method that works in a test and fails when passed to a button handler. A cache that grows forever because something still points at the old entries. These problems pass code review because the code looks right. Knowing the rules lets you spot them before they ship.',
          'By the end of the module you should be able to explain, in plain words, why const does not make an object immutable, what this will be in a given call, when two variables are the same object, and what the engine does when you write a.b?.c. If you can do that, you are ready for prototypes, classes and the rest of the language.',
        ],
        analogy: 'A mechanic who knows how the engine works fixes the car faster than one who only knows which parts to swap. Knowing how objects work gives you the same edge when something breaks.',
        note: 'Run the examples in Node 20 or later. A few use newer features such as Object.hasOwn and private class fields.',
      },
    ],
    challenge: 'Without running anything, predict what this prints: const a = { n: 1 }; const b = a; b.n = 2; console.log(a.n). Then run it and write one sentence explaining the result.',
    solution: `const a = { n: 1 };
const b = a;
b.n = 2;
console.log(a.n); // 2
// a and b are two names for the same object, so a change through b is visible through a.`,
    summary: [
      'Objects bundle named values, and almost every data structure in JavaScript builds on them.',
      'The module moves from syntax (literals, properties) to behaviour (methods and this) to identity (symbols, references).',
      'Later lessons cover memory, construction, safe access and conversion, in that order.',
      'Study by typing, changing and predicting, not by reading alone.',
    ],
    metaTitle: 'JavaScript Objects Module Overview | Learnbyte',
    metaDescription: 'Overview of the JavaScript objects module: literals, methods and this, symbols, references, garbage collection, constructors, optional chaining and conversion.',
    keywords: [
      'javascript objects',
      'objects module',
      'object basics',
      'javascript this',
      'symbol type',
      'object references',
    ],
    level: 'beginner',
    readTime: 6,
    reviewQuestions: [
      {
        question: 'Why are objects so central in JavaScript?',
        answer: 'Because most data and structures are objects or built from them: arrays, functions, JSON data, classes, dates and errors. Understanding properties, references and this explains a large part of how the language behaves.',
      },
      {
        question: 'Why does this module teach references before garbage collection?',
        answer: 'Garbage collection frees objects that can no longer be reached through any reference. You must know what a reference is and how several variables can share one object before that idea makes sense.',
      },
      {
        question: 'What is the most common cause of a "Cannot read properties of undefined" error when working with objects?',
        answer: 'Reading a property of something that is undefined, usually a nested object that does not exist yet or a method that lost its this. Checking the object first, or using optional chaining, avoids it.',
      },
    ],
    faq: [
      {
        question: 'What should I learn first about JavaScript objects?',
        answer: 'Start with object literals, reading and writing properties, and checking whether a key exists. Then learn methods and this, because most bugs in object code come from that rule.',
      },
      {
        question: 'Do I need to know classes before this module?',
        answer: 'No. Classes are built on objects and prototypes, so this module prepares you for them. You only need basic functions, variables and primitive types.',
      },
      {
        question: 'How long does the JavaScript objects module take?',
        answer: 'Plan on a few hours per lesson including the practice. The lessons on this and references usually take longer because they need repeated experimentation.',
      },
    ],
    furtherReading: [
      {
        label: 'MDN: Working with objects',
        url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Working_with_objects',
      },
      {
        label: 'MDN: Object reference',
        url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object',
      },
      {
        label: 'ECMAScript specification',
        url: 'https://tc39.es/ecma262/',
      },
    ],
    related: [
      {
        label: 'Objects',
        path: '/javascript/v1/objects/basics-objects',
      },
      {
        label: 'Object methods and this',
        path: '/javascript/v1/objects/object-methods',
      },
      {
        label: 'Symbol type',
        path: '/javascript/v1/objects/symbol-type',
      },
      {
        label: 'Object references and copying',
        path: '/javascript/v1/objects/object-references',
      },
    ],
  },
  'basics-objects': {
    title: 'JavaScript Objects Explained: Properties, Keys and Literals',
    subtitle: 'Everything you need to create, read, check, loop over and remove properties of a plain JavaScript object.',
    introduction: [
      'Sooner or later every program has to describe a thing with more than one fact about it. A student has a name, a roll number and some marks. A parcel has a weight, a destination and a tracking code. Separate variables for each fact fall apart quickly, because nothing ties them together. A JavaScript object is the answer: one value that holds many named pieces of data.',
      'This lesson covers the JavaScript object from the ground up. You will write object literals, read and change properties, use keys that are computed at runtime, and learn the shorthand that saves typing. Then we move to the questions that trip people up in real code: how do I know whether a property exists, in what order do properties come out of a loop, what does delete actually do, and why can I change an object that was declared with const.',
      'We finish by looking at what the engine does behind the scenes, because knowing that objects are tuned for stable shapes will change how you write them. Every snippet here was run in Node 20, and the printed results are the real ones.',
    ],
    sections: [
      {
        heading: '1. Object literals and the shape of an object',
        paragraphs: [
          'An object is a collection of key-value pairs. The key is a string (or a symbol, which gets its own lesson), the value can be anything: a number, a function, another object, even undefined. You write one with curly braces, which is called an object literal. This is by far the most common way to create objects, and you will type it thousands of times.',
          'Internally, the engine does not store your object as a loose bag of text. It records a "shape" (which keys exist, in what order) and keeps the values in slots that follow that shape. Two objects created from the same literal in the same code path share a shape, and that is why V8 can read their properties so quickly. You do not control this directly, but it explains advice you will meet later, like "do not add properties in random order".',
          'Syntax first: key, colon, value, comma. Keys that are valid identifiers need no quotes. Keys with spaces or dashes need quotes. A trailing comma after the last pair is allowed and is good style, because adding a new line later produces a cleaner diff.',
        ],
        analogy: 'Think of a library membership card. It has labelled boxes: Name, Member number, Home branch. You read the box by its label, never by position. If the librarian adds a Fine box, the other labels stay where they are.',
        code: `const memberCard = {
  name: 'Meera Pillai',
  memberNo: 1042,
  'home branch': 'North Wing',
  borrowed: ['Dune', 'Emma'],
};
console.log(memberCard.name);
console.log(memberCard['home branch']);
console.log(memberCard.borrowed.length);
console.log(typeof memberCard);`,
        output: `Meera Pillai
North Wing
2
object`,
        note: 'An object literal always creates a brand new object, even if the contents look identical to another one. Two literals are never equal under ===.',
        mistakes: [
          'Forgetting the quotes on a multiword key: { home branch: \'North\' } throws "SyntaxError: Unexpected identifier \'branch\'".',
          'Using a semicolon instead of a comma between pairs. Inside the braces you must use commas.',
          'Writing const card = {} and then assuming two separate {} literals are the same object. They are not, so {} === {} is false.',
        ],
        subsections: [
          {
            heading: '1.1 Reading and writing with dot and bracket notation',
            paragraphs: [
              'Dot notation, card.name, is the everyday choice. Bracket notation, card[\'name\'], does the same job but takes any expression inside the brackets, which makes it the only option when the key has spaces or when the key is held in a variable.',
              'Reading a key that does not exist is not an error. You simply get undefined. Writing to a key that does not exist creates it, so objects grow as you assign.',
            ],
            analogy: 'A coat check desk works with tickets. Sometimes you read the number off the ticket in your hand (dot notation, you know it already). Sometimes the clerk asks "which ticket?" and you look it up in your pocket first (bracket notation, the answer lives in a variable).',
            code: `const parcel = { weightKg: 2.4, city: 'Pune' };
parcel.status = 'packed';           // creates a new key
parcel['weightKg'] = 2.6;           // overwrites
const field = 'city';
console.log(parcel[field]);          // key held in a variable
console.log(parcel.field);           // Wrong way: looks for a key literally named "field"
console.log(parcel.courier);         // missing key`,
            output: `Pune
undefined
undefined`,
            note: 'parcel.field and parcel[field] are different things. The first is the literal name field, the second uses the variable\'s value. This bites people constantly inside loops.',
          },
          {
            heading: '1.2 Nested objects and values of any type',
            paragraphs: [
              'A value can itself be an object, so you can describe structure: a customer has an address, the address has a postcode. You reach inside by chaining. Each step must return an object, or the next dot will fail.',
              'That failure is the classic "Cannot read properties of undefined". We will cure it properly with optional chaining in a later lesson. For now, simply know that a.b.c only works if a.b exists.',
            ],
            analogy: 'A filing cabinet has drawers, and each drawer has folders. To find a bill you open the drawer, then the folder, then the page. If the drawer is missing you cannot ask it for a folder.',
            code: `const order = {
  id: 'ORD-77',
  customer: { name: 'Ishaan', address: { city: 'Kochi', pin: '682001' } },
  items: [{ sku: 'PEN-1', qty: 3 }, { sku: 'INK-9', qty: 1 }],
  total() { return this.items.reduce((sum, i) => sum + i.qty, 0); },
};
console.log(order.customer.address.city);
console.log(order.items[1].sku);
console.log(order.total());
try {
  console.log(order.billing.address);
} catch (err) {
  console.log(err.message);
}`,
            output: `Kochi
INK-9
4
Cannot read properties of undefined (reading 'address')`,
            note: 'A function stored in an object is just a value. Calling it as order.total() is what makes it a method; the next lesson covers how this works there.',
          },
          {
            heading: '1.3 Numeric keys are really strings',
            paragraphs: [
              'Every key is turned into a string behind the scenes, unless it is a symbol. So the key 7 and the key \'7\' are the same slot. This is why an object works as a lookup table indexed by ids, and also why you can be surprised when a number key comes back as a string from Object.keys.',
            ],
            analogy: 'Mailboxes in an apartment block are labelled 7 and 12, but the labels are printed text. Whether you wrote the number or typed it as a word, the postman reads the same label.',
            code: `const seatMap = { 7: 'Anand', 12: 'Zoya' };
console.log(seatMap['7']);
console.log(seatMap[7]);
console.log(Object.keys(seatMap));
console.log(typeof Object.keys(seatMap)[0]);`,
            output: `Anand
Anand
[ '7', '12' ]
string`,
            note: 'If you need real number or object keys, reach for Map. A plain object will always stringify them.',
          },
        ],
      },
      {
        heading: '2. Computed keys and property shorthand',
        paragraphs: [
          'Real data rarely arrives with names you can hard-code. A form field name comes from the user, a column name comes from a config file. Computed property names let you put an expression in square brackets on the left side of a colon, and the result becomes the key. The expression is evaluated when the literal runs, once, from left to right.',
          'Shorthand is the other everyday convenience. When a variable already has the same name as the key you want, write the name once. And since ES2015 you can leave out the function keyword in methods. These two features are just syntax sugar; the resulting object is the same as the long form.',
          'Where this gets interesting is combining them: building an object from variables, merging a dynamic key in, and returning it from a function. That pattern shows up in reducers, API clients and form handlers.',
        ],
        analogy: 'When you fill a hotel registration form, some boxes are pre-printed (name, phone). But the receptionist might also write a custom label such as "Room preference" in a blank line, and the label itself depends on the guest. Pre-printed boxes are plain keys; the handwritten label is a computed key.',
        code: `const sensor = 'humidity';
const reading = 61;
const station = {
  id: 'ST-9',
  [sensor]: reading,
  [sensor + 'Unit']: '%',
};
console.log(station);
console.log(station.humidity, station['humidityUnit']);`,
        output: `{ id: 'ST-9', humidity: 61, humidityUnit: '%' }
61 %`,
        note: 'Computed keys are evaluated at creation time. If the variable changes afterwards, the existing key does not move.',
        mistakes: [
          'Writing { sensor: reading } when you meant { [sensor]: reading }. You get a key literally called "sensor".',
          'Computing a key from undefined: { [undefined]: 1 } quietly creates the key "undefined". No error is thrown, which makes the bug easy to miss.',
        ],
        subsections: [
          {
            heading: '2.1 Computed property names in practice',
            paragraphs: [
              'The usual job is writing to a key you only learn at runtime. Counting words, grouping orders by status, or storing form values by field name all need it. Inside the brackets you can put any expression, including a function call or a template.',
              'The same bracket form works for reads and assignments after creation, so the literal form is only about building a fresh object in one go.',
            ],
            analogy: 'A tally sheet at a polling booth. Each time a voter says a party name, you find that party\'s row (or add a new row) and add a stroke. The row label comes from what the voter said, not from anything you printed in advance.',
            code: `function tally(votes) {
  const counts = {};
  for (const party of votes) {
    counts[party] = (counts[party] ?? 0) + 1;
  }
  return counts;
}
console.log(tally(['green', 'blue', 'green', 'red', 'green']));
const prefix = 'q';
const answers = { [prefix + 1]: 'A', [prefix + 2]: 'C' };
console.log(answers);`,
            output: `{ green: 3, blue: 1, red: 1 }
{ q1: 'A', q2: 'C' }`,
            note: 'Using a user-supplied string as a key on a plain object has a trap: a word such as "constructor" or "__proto__" collides with built-ins. For counting arbitrary text, a Map is safer.',
          },
          {
            heading: '2.2 Property shorthand and method shorthand',
            paragraphs: [
              'If a variable is called price and you want a key called price, write { price }. If you want a method, write name() { ... } instead of name: function() { ... }. Both are plain sugar.',
              'One real difference: method shorthand creates a function that has access to super, which matters once you inherit between objects. A function stored through name: function() {} lacks that.',
            ],
            analogy: 'When you pack a suitcase and label it with the same words printed on its contents list, you do not write each word twice. You copy the list onto the label once.',
            code: `const title = 'Dune';
const copies = 3;
function describe() { return this.title + ' x' + this.copies; }
const longForm = { title: title, copies: copies, describe: describe };
const shortForm = { title, copies, describe };
console.log(shortForm);
console.log(shortForm.describe());
console.log(JSON.stringify(longForm) === JSON.stringify(shortForm));`,
            output: `{ title: 'Dune', copies: 3, describe: [Function: describe] }
Dune x3
true`,
            note: 'Shorthand only works with a plain identifier. { user.name } is a syntax error.',
          },
          {
            heading: '2.3 Reserved words and odd names as keys',
            paragraphs: [
              'Since ES5 you can use reserved words such as class, for or new as property names, both in literals and after a dot. The restriction applies to variable names, not to keys. That is why you can write config.default or element.class without trouble.',
              'The shorthand form, however, still needs a valid variable name, so { class } fails but { class: \'warning\' } works.',
            ],
            analogy: 'A shop can have a department called "Return" even though "return" is also something you do at the counter. The label on the door and the verb are different things.',
            code: `const alert = { class: 'warning', for: 'checkout', new: true, default: 0 };
console.log(alert.class, alert.for, alert.new, alert.default);
try {
  new Function('const class = 1; return { class };')();
} catch (err) {
  console.log(err.name);
}`,
            output: `warning checkout true 0
SyntaxError`,
            note: 'Do not name your own variables with reserved words even if a key can be. Keep the key, rename the variable.',
          },
        ],
      },
      {
        heading: '3. Checking whether a property exists',
        paragraphs: [
          'Reading a missing key gives undefined, which sounds convenient until you realise a key can also hold undefined on purpose. Then a check like obj.key === undefined cannot tell "never set" apart from "set to nothing". You need a test that asks the object about its keys, not about their values.',
          'There are three tools. The in operator asks "is this key here, including inherited ones". Object.hasOwn(obj, key) asks "is it here as the object\'s own key". The older obj.hasOwnProperty(key) does the same but can break on objects that have no prototype. Use Object.hasOwn in new code.',
          'Which one you pick depends on whether you care about inheritance. In a plain data object you almost always want own properties only.',
        ],
        analogy: 'A wedding guest list has a name with a blank next to it. Is the guest missing from the list, or on the list with no meal choice? Those are different facts. Looking at the blank does not tell you; you have to check whether the name is written down.',
        code: `const guest = { name: 'Rohan', mealChoice: undefined };
console.log(guest.mealChoice === undefined);
console.log('mealChoice' in guest);
console.log('plusOne' in guest);
console.log(Object.hasOwn(guest, 'mealChoice'));
console.log('toString' in guest, Object.hasOwn(guest, 'toString'));`,
        output: `true
true
false
true
true false`,
        note: 'The in operator also sees properties from the prototype chain, which is why "toString" in {} is true.',
        mistakes: [
          'Using if (obj.key) as an existence test. A legitimate value of 0, \'\' or false looks like "missing".',
          'Calling obj.hasOwnProperty on an object created with Object.create(null). You get "TypeError: obj.hasOwnProperty is not a function".',
        ],
        subsections: [
          {
            heading: '3.1 The in operator',
            paragraphs: [
              'The in operator takes a string (or symbol) on the left and an object on the right. It returns true if the key exists anywhere along the prototype chain. It is the right choice when you are asking "can I use this key at all", for example when checking whether an API object offers a method.',
              'If the right side is not an object, you get "TypeError: Cannot use \'in\' operator to search for \'x\' in abc". That happens when someone passes a string by accident.',
            ],
            analogy: 'Before ordering at a restaurant you ask "do you serve tea?" You do not care whether the tea is made in this kitchen or bought from next door. You only want to know if it is on offer.',
            code: `const wallet = { balance: 250, currency: 'INR' };
console.log('balance' in wallet);
console.log('valueOf' in wallet);
try {
  console.log('length' in 'abc');
} catch (err) {
  console.log(err.message);
}`,
            output: `true
true
Cannot use 'in' operator to search for 'length' in abc`,
            note: 'Keys on the left side of in are converted to strings. 0 in [10, 20] checks index 0, not the value 0.',
          },
          {
            heading: '3.2 Object.hasOwn and the old hasOwnProperty',
            paragraphs: [
              'Object.hasOwn(obj, key) was added in ES2022. It returns true only for the object\'s own keys, ignoring anything inherited. It works for null-prototype objects too, where the older method would not be available.',
              'The classic workaround was Object.prototype.hasOwnProperty.call(obj, key). You will still see it in older codebases, and it is equivalent.',
            ],
            analogy: 'Asking "is this book from our library\'s own shelf, or is it on loan from another branch?" is an ownership question, and the answer ignores what other branches hold.',
            code: `const bare = Object.create(null);
bare.score = 10;
console.log(Object.hasOwn(bare, 'score'));
console.log(typeof bare.hasOwnProperty);
console.log(Object.prototype.hasOwnProperty.call(bare, 'score'));
const child = Object.create({ inherited: true });
child.own = 1;
console.log(Object.hasOwn(child, 'inherited'), 'inherited' in child);`,
            output: `true
undefined
true
false true`,
            note: 'If you need to support environments older than Node 16.9 or old Safari, use the .call form instead of Object.hasOwn.',
          },
          {
            heading: '3.3 Defaults with nullish coalescing and when undefined is enough',
            paragraphs: [
              'Sometimes you do not care about existence, only about getting a usable value. The ?? operator supplies a fallback when the left side is null or undefined and leaves 0, false and empty string alone. That is different from ||, which treats every falsy value as missing.',
              'Choose by meaning: "missing" means ??, "empty or zero should also fall back" means ||.',
            ],
            analogy: 'A café asks "how many sugars?" and you answer "zero". Substituting the house default of two because you said zero would be a mistake. Only a missing answer should trigger the default.',
            code: `const prefs = { sugar: 0, milk: '', size: undefined };
console.log(prefs.sugar ?? 2);
console.log(prefs.sugar || 2);
console.log(prefs.size ?? 'medium');
console.log(prefs.milk ?? 'none', '|', prefs.milk || 'none');`,
            output: `0
2
medium
 | none`,
            note: 'The || version of this bug has shipped in real checkout forms: a quantity of 0 turned into 1.',
          },
        ],
      },
      {
        heading: '4. Looping over properties and the order of keys',
        paragraphs: [
          'The for...in loop walks over the enumerable string keys of an object, and also over enumerable keys it inherits. Because of that second part, many style guides prefer Object.keys, Object.values or Object.entries, which return only own keys as an array you can loop in the normal way.',
          'Order is the surprise. JavaScript does guarantee an order for object keys, but it is not always the order you typed. Keys that look like non-negative integers (0, 1, 42) come first, sorted numerically ascending. All other string keys follow in the order they were added. Symbols come after strings.',
          'The rule is applied by for...in, Object.keys, Object.entries, JSON.stringify and spread alike, so it is safe to rely on in modern engines. The trap is relying on it for numeric-looking ids you expected to stay in insertion order.',
        ],
        analogy: 'Picture a hotel corridor. Rooms numbered with plain numbers always appear in numeric order along the corridor, however late they were opened. Rooms with names like "Suite Orchid" are added to the end in the order the manager opened them.',
        code: `const rooms = {};
rooms.suiteOrchid = 'free';
rooms[204] = 'booked';
rooms.annexA = 'free';
rooms[12] = 'booked';
rooms['007'] = 'maintenance';
console.log(Object.keys(rooms));
for (const key in rooms) console.log(key, rooms[key]);`,
        output: `[ '12', '204', 'suiteOrchid', 'annexA', '007' ]
12 booked
204 booked
suiteOrchid free
annexA free
007 maintenance`,
        note: '\'007\' is not an integer index (it has leading zeros), so it keeps insertion order with the other strings.',
        mistakes: [
          'Using for...in on an array. You get string indexes, plus any extra properties someone added to Array.prototype. Use for...of instead.',
          'Assuming ids like 3 and 1 stay in the order you inserted them. They will not.',
        ],
        subsections: [
          {
            heading: '4.1 for...in and inherited properties',
            paragraphs: [
              'for...in is the one loop that follows the prototype chain. If a parent object has enumerable properties, they show up in your loop. That is the reason you often see an Object.hasOwn guard inside.',
              'Properties created by the built-in classes (such as toString) are not enumerable, so they never appear. But anything you add yourself is enumerable by default.',
            ],
            analogy: 'Walking through your own house you meet your furniture, but if a house is attached to a shared garden, a tour of "everything that belongs to this address" might also list the garden shed.',
            code: `const vehicle = { wheels: 4 };
const bike = Object.create(vehicle);
bike.brand = 'Hero';
for (const key in bike) console.log('all:', key);
for (const key in bike) {
  if (Object.hasOwn(bike, key)) console.log('own:', key);
}
console.log(Object.keys(bike));`,
            output: `all: brand
all: wheels
own: brand
[ 'brand' ]`,
            note: 'If you only ever use data objects created by literals, the guard is optional but cheap. In libraries, keep it.',
          },
          {
            heading: '4.2 Object.keys, values and entries',
            paragraphs: [
              'These three static methods return arrays of own enumerable string-keyed properties. entries gives [key, value] pairs, which pair nicely with destructuring in a for...of loop and with Object.fromEntries to rebuild an object.',
              'Because they return arrays, you get map, filter and reduce for free. This is how you transform an object: entries, array method, fromEntries.',
            ],
            analogy: 'A teacher has a mark sheet. She reads out names (keys), reads out scores (values), or reads both together row by row (entries). Rebuilding the sheet from a list of rows is fromEntries.',
            code: `const marks = { maths: 82, science: 67, art: 91 };
console.log(Object.keys(marks));
console.log(Object.values(marks));
for (const [subject, score] of Object.entries(marks)) {
  console.log(subject.padEnd(8) + score);
}
const curved = Object.fromEntries(
  Object.entries(marks).map(([s, v]) => [s, Math.min(100, v + 5)])
);
console.log(curved);`,
            output: `[ 'maths', 'science', 'art' ]
[ 82, 67, 91 ]
maths   82
science 67
art     91
{ maths: 87, science: 72, art: 96 }`,
            note: 'These methods copy keys into a new array, so on an object with a million properties they allocate. If you only need a count, you still pay for the array.',
          },
          {
            heading: '4.3 The integer-key ordering rule in a real bug',
            paragraphs: [
              'A common bug: a dictionary keyed by user id. You insert id 90, then 12, and print them expecting 90 first. The output is 12, 90. If the order matters (a leaderboard, a timeline), do not store it as object keys.',
              'Use an array of records, or a Map, which keeps insertion order for every kind of key.',
            ],
            analogy: 'A queue at a bank: if you arranged people by token number rather than by arrival time, a latecomer with a small token would jump ahead of someone who has waited all morning.',
            code: `const byId = {};
byId[90] = 'Pooja';
byId[12] = 'Kabir';
byId[45] = 'Sana';
console.log(Object.values(byId));
const queue = new Map();
queue.set(90, 'Pooja').set(12, 'Kabir').set(45, 'Sana');
console.log([...queue.values()]);`,
            output: `[ 'Kabir', 'Sana', 'Pooja' ]
[ 'Pooja', 'Kabir', 'Sana' ]`,
            note: 'Use Map whenever insertion order is part of the requirement.',
          },
        ],
      },
      {
        heading: '5. Deleting properties and the truth about const objects',
        paragraphs: [
          'The delete operator removes an own property from an object and returns true when it succeeded. After deletion the key is gone: in returns false, Object.keys no longer lists it, and reading it returns undefined. Setting a property to undefined is not the same thing; the key stays.',
          'const is often misunderstood here. It protects the binding, meaning the variable cannot be pointed at a different object. It says nothing about the object itself. You can add, change and delete properties on a const object all day.',
          'If you really want to lock an object, Object.freeze stops additions, deletions and writes to its own properties. It is shallow, so nested objects stay open. In strict mode a forbidden write throws a TypeError, otherwise it fails silently.',
        ],
        analogy: 'A rented flat. const means you cannot swap the flat for another one. You can still repaint the walls, move furniture in and throw things out. Object.freeze is the landlord sealing the doors and nailing everything to the floor, but the contents of boxes you left in a cupboard are still yours to rearrange.',
        code: `const settings = { theme: 'dark', fontSize: 14, beta: true };
settings.fontSize = 16;
delete settings.beta;
console.log(settings);
try {
  settings = {};
} catch (err) {
  console.log(err.name + ': ' + err.message);
}`,
        output: `{ theme: 'dark', fontSize: 16 }
TypeError: Assignment to constant variable.`,
        note: 'delete on an array element leaves a hole and does not shift the others. Use splice for arrays.',
        mistakes: [
          'Believing const makes an object immutable. It does not.',
          'Using delete in a hot loop on large objects. It can push the engine into a slow dictionary mode; building a new object without the key is usually better.',
        ],
        subsections: [
          {
            heading: '5.1 delete versus assigning undefined',
            paragraphs: [
              'delete obj.key removes the key entirely. obj.key = undefined keeps the key with an undefined value. The difference is visible to in, Object.keys, hasOwn and JSON.stringify.',
              'JSON.stringify drops undefined values, so the two approaches look the same in a JSON payload, which can mask the difference until you test with keys.',
            ],
            analogy: 'Crossing a name off a guest list is not the same as writing "no answer" next to it. One removes the person, the other keeps the person with an unknown reply.',
            code: `const a = { x: 1, y: 2 };
const b = { x: 1, y: 2 };
delete a.y;
b.y = undefined;
console.log('y' in a, 'y' in b);
console.log(Object.keys(a), Object.keys(b));
console.log(JSON.stringify(a), JSON.stringify(b));
console.log(delete a.nothing);`,
            output: `false true
[ 'x' ] [ 'x', 'y' ]
{"x":1} {"x":1}
true`,
            note: 'delete returns true even when the key never existed. It only returns false for non-configurable properties.',
          },
          {
            heading: '5.2 const protects the variable, not the object',
            paragraphs: [
              'Reassigning a const variable throws "TypeError: Assignment to constant variable." Changing a property does not. This is the single most reported surprise for beginners moving from other languages.',
              'If you want to signal that an object should not change, document it, freeze it, or return copies.',
            ],
            analogy: 'A key is bolted to the hook by a chain. You cannot hang a different key there, but you can file the teeth of the one you have.',
            code: `const cart = { items: 2 };
cart.items = 5;
cart.coupon = 'NEW10';
console.log(cart);
const same = cart;
same.items = 9;
console.log(cart.items);`,
            output: `{ items: 5, coupon: 'NEW10' }
9`,
            note: 'Two variables holding the same object are two names for one thing. We cover this properly in the object references lesson.',
          },
          {
            heading: '5.3 Object.freeze, seal and preventExtensions',
            paragraphs: [
              'Object.freeze makes every own property read-only and blocks adding or removing. Object.seal blocks adding and removing but lets you change existing values. Object.preventExtensions only blocks additions.',
              'All three are shallow. For a deeply nested config you need a recursive freeze, or a library, or discipline.',
            ],
            analogy: 'Freeze is a museum exhibit behind glass. Seal is a bookshelf you can swap books on but not add shelves. preventExtensions is a full bookcase: you can take books out and rearrange, but there is no new space.',
            code: `'use strict';
const config = Object.freeze({ port: 8080, db: { host: 'localhost' } });
try {
  config.port = 9090;
} catch (err) {
  console.log(err.message);
}
config.db.host = 'remote';
console.log(config.db.host, Object.isFrozen(config), Object.isFrozen(config.db));
const sealed = Object.seal({ stock: 4 });
sealed.stock = 3;
try { delete sealed.stock; } catch (err) { console.log(err.message); }
console.log(sealed.stock);`,
            output: `Cannot assign to read only property 'port' of object '#<Object>'
remote true false
Cannot delete property 'stock' of #<Object>
3`,
            note: 'Outside strict mode these writes fail silently, which is exactly why a frozen object is a quiet bug source in sloppy scripts.',
          },
        ],
      },
      {
        heading: '6. Under the hood: shapes, dictionary mode and copying',
        paragraphs: [
          'V8 and other engines optimise objects using hidden classes, often called shapes or maps. Every time you add a property in a particular order, the object moves to a new shape. Objects created by the same constructor or literal, with properties added in the same order, end up sharing a shape, and the engine can cache where each property lives in memory. Reading order.total then compiles down to something close to a fixed memory offset.',
          'When you break that pattern, by adding a lot of keys dynamically, deleting keys, or using the object as a big dictionary, the engine may switch the object to dictionary mode: a hash table. Lookups still work, they are just slower and use more memory. For small records, keep the shape stable. For truly dynamic collections, use Map, which is built for it.',
          'Copying is the other advanced topic that belongs here. Spread { ...obj } and Object.assign({}, obj) both make shallow copies: the new object has its own top-level keys but nested objects are shared.',
        ],
        analogy: 'A tailor who stitches the same jacket pattern repeatedly gets fast at it. If every customer asks for sleeves added in random order, the tailor has to stop and think each time. A stable pattern is fast; a custom job is slow.',
        code: `function makePoint(x, y) { return { x, y }; }
const a = makePoint(1, 2);
const b = makePoint(3, 4);
const c = { y: 6 };
c.x = 5;
console.log(Object.keys(a).join(), Object.keys(b).join(), Object.keys(c).join());
const lookup = new Map();
for (let i = 0; i < 3; i++) lookup.set('k' + i, i);
console.log(lookup.size);`,
        output: `x,y x,y y,x
3`,
        note: 'In this snippet a and b follow the same pattern, while c added its keys in the opposite order, so an engine treats it as a different shape.',
        mistakes: [
          'Initialising an object with {} and adding fields later in different branches. Prefer to declare all fields up front, with null as a placeholder.',
          'Using a single huge object as a cache with thousands of random keys. Prefer a Map.',
        ],
        subsections: [
          {
            heading: '6.1 Keeping object shapes consistent',
            paragraphs: [
              'The practical rule: create objects through one function or class so every instance gets the same keys in the same order. Initialise optional fields with null instead of leaving them out.',
              'This is not a micro-optimisation to fuss over for ten objects. It matters in loops that touch hundreds of thousands of records.',
            ],
            analogy: 'A bakery tray with fixed slots for twelve rolls: every tray is the same, so the baker can grab slot 5 without looking. Trays with random numbers of rolls in random places slow the whole line down.',
            code: `function makeTicket(id, seat) {
  return { id, seat, checkedIn: false, gate: null };
}
const tickets = [makeTicket(1, '12A'), makeTicket(2, '12B')];
tickets[1].checkedIn = true;
tickets[1].gate = 'G4';
console.log(tickets);`,
            output: `[
  { id: 1, seat: '12A', checkedIn: false, gate: null },
  { id: 2, seat: '12B', checkedIn: true, gate: 'G4' }
]`,
            note: 'Measure before you worry. For ordinary application code the readability of a clear factory function is worth more than shaving nanoseconds.',
          },
          {
            heading: '6.2 Shallow copies with spread and Object.assign',
            paragraphs: [
              'Both spread and Object.assign copy own enumerable properties, and a later key overwrites an earlier one. That makes spread the standard way to produce an updated copy: put the original first, then the changes.',
              'The copy is shallow. Primitives are duplicated, but nested objects and arrays are copied by reference, so editing them through the copy changes the original too. structuredClone makes a deep copy where you need one.',
            ],
            analogy: 'Photocopying a folder of papers gives you a new folder, but if one page says "see the shared whiteboard", both folders point at the same whiteboard.',
            code: `const original = { owner: 'Tara', limits: { daily: 500 } };
const updated = { ...original, owner: 'Tara S.' };
updated.limits.daily = 900;
console.log(original.limits.daily, original.owner, updated.owner);
const deep = structuredClone(original);
deep.limits.daily = 100;
console.log(original.limits.daily, deep.limits.daily);`,
            output: `900 Tara Tara S.
900 100`,
            note: 'Spread does not copy non-enumerable properties, getters become plain values, and the prototype is not carried over.',
          },
        ],
      },
    ],
    challenge: 'Model a library member card. Build an object with name, a membership number, and a "home branch" property (multiword key). Add a property whose key comes from a variable, check which properties exist without being fooled by undefined values, then remove one and print the remaining keys in order.',
    solution: `const field = 'borrowLimit';
const card = { name: 'Meera', 'home branch': 'North', memberNo: 1042 };
card[field] = 5;
card.lastFine = undefined;
console.log('lastFine' in card, card.lastFine !== undefined);
console.log(Object.hasOwn(card, 'borrowLimit'));
delete card['home branch'];
console.log(Object.keys(card).join(', '));`,
    summary: [
      'An object literal groups named values; keys are strings (or symbols), values can be anything including functions and other objects.',
      'Use dot notation when you know the key, brackets when the key has odd characters or lives in a variable.',
      'Computed keys, [expr]: value, evaluate when the literal runs; shorthand { price } and method shorthand are sugar for the longer forms.',
      'Existence is not the same as being defined: use in for "available at all", Object.hasOwn for "owned by this object".',
      'Integer-like keys sort first in ascending order, other string keys keep insertion order; use Map if order is part of your data.',
      'delete removes the key, assigning undefined keeps it; const guards the variable, not the contents.',
      'Object.freeze is shallow, and spread/Object.assign produce shallow copies only.',
    ],
    metaTitle: 'JavaScript Objects: Properties, Keys, Literals | Learnbyte',
    metaDescription: 'Learn JavaScript objects from scratch: literals, dot and bracket access, computed keys, property checks, key order, delete, const and freeze with examples.',
    keywords: [
      'javascript objects',
      'object literal',
      'javascript object properties',
      'computed property names',
      'hasOwn',
      'for in loop',
      'object.freeze',
      'const object',
    ],
    level: 'beginner',
    readTime: 17,
    prerequisites: [
      'You should be comfortable with variables, strings, numbers and booleans, and know how to run a script with Node or in the browser console.',
      'Knowing what a function is and how to call one will help, since objects frequently hold functions.',
    ],
    commonMistakes: [
      'Using obj.key when the key is held in a variable; you must write obj[key].',
      'Testing existence with if (obj.key), which wrongly treats 0, empty string and false as missing.',
      'Believing a const object is immutable, then being surprised when a function elsewhere changes it.',
      'Relying on insertion order for integer-like keys such as user ids.',
      'Copying an object with spread and assuming nested objects were copied too.',
      'Using for...in on an array or on an object with inherited enumerable properties.',
      'Using plain objects as dictionaries for user-supplied keys, where "__proto__" and "constructor" can collide with built-ins.',
    ],
    bestPractices: [
      'Prefer literal syntax over new Object(); it is shorter and faster to read.',
      'Use Object.hasOwn for ownership checks and ?? for defaults, instead of truthiness checks.',
      'Use Object.entries together with destructuring when you need both key and value.',
      'Create objects through one factory or class so every instance has the same keys in the same order.',
      'Use Map for dynamic or ordered key-value collections, and plain objects for fixed records.',
      'Update with { ...old, changed } rather than mutating when other code holds a reference to the old object.',
      'Treat freeze as a development safeguard, and remember to freeze nested objects if they also need protection.',
    ],
    miniProject: {
      title: 'Student roster with pass and retake summary',
      description: [
        'This mini-project builds a small roster keyed by a generated id, loops over it with for...in and an ownership guard, produces a readable summary object, and then deletes a student who left the course.',
        'It uses literals, computed keys, nested objects, destructuring, hasOwn, in and delete in one place. Run it and compare the output to your expectations before you change anything.',
      ],
      code: `const roster = {};
function addStudent(roster, name, marks) {
  const key = name.toLowerCase().replace(' ', '_');
  roster[key] = { name, marks, passed: marks >= 40 };
  return roster;
}
addStudent(roster, 'Asha Rao', 72);
addStudent(roster, 'Dev Menon', 38);
addStudent(roster, 'Lina Joseph', 91);
const summary = {};
for (const id in roster) {
  if (!Object.hasOwn(roster, id)) continue;
  const { name, marks, passed } = roster[id];
  summary[id] = name + ': ' + marks + (passed ? ' (pass)' : ' (retake)');
}
delete roster.dev_menon;
console.log(summary);
console.log(Object.keys(roster));
console.log('lina_joseph' in roster, 'dev_menon' in roster);`,
      output: `{
  asha_rao: 'Asha Rao: 72 (pass)',
  dev_menon: 'Dev Menon: 38 (retake)',
  lina_joseph: 'Lina Joseph: 91 (pass)'
}
[ 'asha_rao', 'lina_joseph' ]
true false`,
    },
    reviewQuestions: [
      {
        question: 'What is the difference between obj.key and obj[key]?',
        answer: 'Dot notation uses the literal name after the dot, so obj.key reads a property called "key". Bracket notation evaluates the expression inside, so obj[key] reads the property whose name is the value of the variable key. Brackets are also required for keys that are not valid identifiers.',
        code: `const user = { id: 7 };
const key = 'id';
console.log(user.key, user[key]);`,
      },
      {
        question: 'How do you check whether an object has a property, and why not just compare to undefined?',
        answer: 'Use the in operator or Object.hasOwn. Comparing to undefined cannot distinguish a missing property from one that exists and holds undefined. in includes inherited properties, while Object.hasOwn checks only the object itself.',
      },
      {
        question: 'In what order do keys come out of Object.keys?',
        answer: 'Integer-like keys first in ascending numeric order, then other string keys in the order they were created, then symbols. So an object with keys b, 2, a, 1 lists 1, 2, b, a.',
        code: 'console.log(Object.keys({ b: 1, 2: 1, a: 1, 1: 1 }));',
      },
      {
        question: 'Why can you modify an object declared with const?',
        answer: 'const fixes the variable binding so it cannot be reassigned. The object it points at is a separate value on the heap, and its properties remain writable unless you freeze it.',
      },
      {
        question: 'Is Object.freeze deep?',
        answer: 'No. It freezes only the own properties of the object you pass. Nested objects stay mutable, so you need a recursive helper if you want a deep freeze.',
      },
    ],
    faq: [
      {
        question: 'How do I add a property to an object in JavaScript?',
        answer: 'Assign to a new key with dot or bracket notation, for example cart.coupon = "NEW10". If the key is dynamic, use cart[keyName] = value, or build the object with a computed key.',
      },
      {
        question: 'How do I remove a key from a JavaScript object?',
        answer: 'Use the delete operator, as in delete obj.key. It removes the property completely. Assigning undefined keeps the key, so Object.keys still lists it.',
      },
      {
        question: 'What is the fastest way to check if a key exists in a JavaScript object?',
        answer: 'Object.hasOwn(obj, key) for own keys, or key in obj if inherited keys also count. Both are fast; the choice should be driven by meaning, not speed.',
      },
      {
        question: 'Does JavaScript keep object keys in order?',
        answer: 'Yes, but integer-like keys are sorted numerically first, and other string keys follow in insertion order. Use a Map when you need a pure insertion order.',
      },
    ],
    furtherReading: [
      {
        label: 'MDN: Working with objects',
        url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Working_with_objects',
      },
      {
        label: 'MDN: Object.hasOwn()',
        url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/hasOwn',
      },
      {
        label: 'MDN: Object.freeze()',
        url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/freeze',
      },
      {
        label: 'ECMAScript spec: ordinary object internal methods',
        url: 'https://tc39.es/ecma262/',
      },
    ],
    related: [
      {
        label: 'Object methods and this',
        path: '/javascript/v1/objects/object-methods',
      },
      {
        label: 'Object references and copying',
        path: '/javascript/v1/objects/object-references',
      },
      {
        label: 'Symbol type',
        path: '/javascript/v1/objects/symbol-type',
      },
      {
        label: 'Variables in JavaScript',
        path: '/javascript/v1/fundamentals/variables',
      },
    ],
  },
  'object-methods': {
    title: 'JavaScript Object Methods and "this" Explained',
    subtitle: 'How methods live inside objects, how this gets its value when a function is called, and how to stop losing it.',
    introduction: [
      'Put a function inside an object and you have a method. That sounds trivial, until you write this.balance inside it and see undefined, or a TypeError that says "Cannot read properties of undefined (reading \'balance\')". The confusing part of JavaScript object methods is the keyword this, because its value is not decided where you write the function. It is decided where you call it.',
      'This lesson walks through method syntax, the single rule that decides what this is, the situations where this gets lost (callbacks, detached references, timers), and the difference between arrow functions and ordinary functions. We finish with call, apply, bind, method chaining and the effect of strict mode.',
      'If you have written JavaScript for a while and still copy-paste a fix like .bind(this) without being sure why it works, the sections on call-time binding are written for you.',
    ],
    sections: [
      {
        heading: '1. Methods: functions that live in objects',
        paragraphs: [
          'A method is a function stored as a property of an object. You call it with the dot syntax, obj.method(). The reason to put functions in objects at all is to keep data and the behaviour that works on that data in one place, so the caller does not have to pass the object around by hand.',
          'There are two ways to write one. The long form assigns a function expression to a key. The shorthand, introduced in ES2015, drops the colon and the function keyword. They behave almost identically for everyday use. Internally, either way the function is just a value in a slot of the object. It is not copied into the object and it does not belong to it. The same function can sit in ten objects at once.',
          'Inside the method, the keyword this normally refers to the object you called it on. That is what lets one method read and update the data in its own object.',
        ],
        analogy: 'A vending machine has a coin slot and a button panel built into the same cabinet. When you press "Select", the machine looks at its own coin tray, not at some other machine. The button is the method, the cabinet is the object, and "my own coin tray" is this.',
        code: `const counterDesk = {
  waiting: 3,
  callNext() {
    this.waiting -= 1;
    return 'Now serving token ' + (10 - this.waiting);
  },
};
console.log(counterDesk.callNext());
console.log(counterDesk.callNext());
console.log(counterDesk.waiting);`,
        output: `Now serving token 8
Now serving token 9
1`,
        note: 'typeof counterDesk.callNext is "function". Calling it without the parentheses just reads the function and does nothing else.',
        mistakes: [
          'Forgetting the parentheses: counterDesk.callNext returns the function, it does not run it.',
          'Writing the method but calling the bare name, callNext(), which gives "ReferenceError: callNext is not defined".',
        ],
        subsections: [
          {
            heading: '1.1 Long form and shorthand',
            paragraphs: [
              'The long form is name: function() {}. The shorthand is name() {}. Both create a callable property. The shorthand has two small differences: the function cannot be used with new, and it can use super to reach a parent object. In day-to-day code, prefer the shorthand because it is shorter and signals "this is a method".',
              'You can also add a method after creation by assigning a function to a new key.',
            ],
            analogy: 'A restaurant menu can be printed in a full sentence or as a quick list. Customers get the same dish either way, the printed form is the only difference.',
            code: `const menuBoard = {
  dish: 'Paneer wrap',
  longForm: function () { return 'Today: ' + this.dish; },
  shortForm() { return 'Today: ' + this.dish; },
};
menuBoard.addPrice = function (p) { return this.dish + ' costs ' + p; };
console.log(menuBoard.longForm());
console.log(menuBoard.shortForm());
console.log(menuBoard.addPrice(120));
try {
  new menuBoard.shortForm();
} catch (err) {
  console.log(err.message);
}`,
            output: `Today: Paneer wrap
Today: Paneer wrap
Paneer wrap costs 120
menuBoard.shortForm is not a constructor`,
            note: 'Constructors written inside an object literal are very rare. Use a class or a plain function for those.',
          },
          {
            heading: '1.2 Methods calling other methods',
            paragraphs: [
              'Methods in the same object talk to each other through this. Inside a method, this.otherMethod() calls a sibling. Writing a bare otherMethod() fails because methods are properties, not variables in scope.',
              'This is the main reason to prefer this over hard-coding the object\'s variable name inside its own methods: if the object is renamed or cloned, this still points at the right one.',
            ],
            analogy: 'In a clinic, the receptionist does not walk across town to call the nurse. She says "ask the nurse in this clinic". Same building, same staff.',
            code: `const clinic = {
  queue: ['Anil', 'Bela'],
  next() { return this.queue.shift(); },
  announce() {
    const patient = this.next();
    return patient ? 'Please go in, ' + patient : 'No one waiting';
  },
};
console.log(clinic.announce());
console.log(clinic.announce());
console.log(clinic.announce());`,
            output: `Please go in, Anil
Please go in, Bela
No one waiting`,
            note: 'Referring to the object by its variable name inside its own method (clinic.queue) works until you copy or rename the object.',
          },
          {
            heading: '1.3 Getters, setters and computed method names',
            paragraphs: [
              'A method can also be defined with a computed name, and an accessor property (get/set) looks like a plain property from outside but runs code. In getters this follows the same call-time rules as in methods.',
              'Use a getter for something that reads like data (fullName) and a method for something that does work (save, cancel).',
            ],
            analogy: 'A thermometer shows the temperature as a plain number on the dial, but internally it measures when you look. The dial is a getter.',
            code: `const unit = 'Celsius';
const weather = {
  readings: [21, 24, 19],
  get average() {
    return this.readings.reduce((a, b) => a + b, 0) / this.readings.length;
  },
  ['show' + unit]() { return this.average.toFixed(1) + ' C'; },
};
console.log(weather.average);
console.log(weather.showCelsius());
weather.readings.push(30);
console.log(weather.average);`,
            output: `21.333333333333332
21.3 C
23.5`,
            note: 'A getter without a setter silently ignores writes in sloppy mode and throws in strict mode.',
          },
        ],
      },
      {
        heading: '2. How this gets its value: the call-site rule',
        paragraphs: [
          'Here is the rule that covers the majority of cases. When you call a function in the form something.method(), this inside the function is whatever was to the left of the last dot at that moment. Not where the function was written. Not which object "owns" it. Just the object in front of the dot at the call.',
          'Under the hood, the engine evaluates the expression before the parentheses to a reference that carries two things: the function and the base object. When you call it, the base is passed in as this. If you pull the function out into a variable first, the base is lost, because a variable holds only the function.',
          'That one idea explains method reuse (the same function behaves differently on different objects), lost this in callbacks, and the difference between a.b.c() and a.b().',
        ],
        analogy: 'A hotel key card opens whichever room door you tap it on. The card (the function) does not belong to a room; the door you tap decides what happens.',
        code: `function greet() {
  return 'Hello from ' + this.label;
}
const frontDesk = { label: 'front desk', greet };
const kitchen = { label: 'kitchen', greet };
console.log(frontDesk.greet());
console.log(kitchen.greet());
console.log(greet.call({ label: 'a custom object' }));`,
        output: `Hello from front desk
Hello from kitchen
Hello from a custom object`,
        note: 'When you read "who is this?" in someone else\'s code, look at the dot in front of the call, not at the function body.',
        mistakes: [
          'Thinking this refers to the object where the function was defined. It refers to the object at the call.',
          'Reading this inside a plain nested function and expecting the outer object. A nested regular function gets its own this.',
        ],
        subsections: [
          {
            heading: '2.1 The dot-before-call rule',
            paragraphs: [
              'For a.b.c(), this inside c is a.b, because that is what sits directly left of the last dot. The outer object a is not involved.',
              'Parentheses around the callee, like (a.b)(), keep the base. But (a.b = a.b)() or (0, a.b)() do not, because the expression result is a bare function.',
            ],
            analogy: 'If you ask a receptionist to "tell the manager of this floor", you mean the manager of the floor you are standing on, not of the whole building.',
            code: `const mall = {
  name: 'City Mall',
  foodCourt: {
    name: 'Food Court',
    whoAmI() { return this.name; },
  },
};
console.log(mall.foodCourt.whoAmI());
const direct = mall.foodCourt;
console.log(direct.whoAmI());
console.log((mall.foodCourt.whoAmI)());
console.log((0, mall.foodCourt.whoAmI)());`,
            output: `Food Court
Food Court
Food Court
undefined`,
            note: 'The last line prints undefined because the comma operator hands back a bare function with no base object.',
          },
          {
            heading: '2.2 One function, many owners',
            paragraphs: [
              'Because the function is just a value, you can share one function among many objects. Each call sees its own caller. This is how built-in array methods work with different arrays, and how you avoid duplicate code in plain objects.',
              'The cost: a copy of the function object per instance if you create the literal repeatedly. Putting shared methods on a prototype (covered in the prototypes module) avoids that.',
            ],
            analogy: 'One set of cooking instructions on a recipe card works in every kitchen. The card does not change, but the ingredients in front of you do.',
            code: `function summary() {
  return this.owner + ' has ' + this.items.length + ' items';
}
const tarasCart = { owner: 'Tara', items: ['pen', 'ink'], summary };
const leosCart = { owner: 'Leo', items: ['lamp'], summary };
console.log(tarasCart.summary());
console.log(leosCart.summary());
leosCart.items.push('bulb', 'shade');
console.log(leosCart.summary());`,
            output: `Tara has 2 items
Leo has 1 items
Leo has 3 items`,
            note: 'Sharing a function is fine. Sharing a mutable array between objects is the part that bites.',
          },
          {
            heading: '2.3 this in a plain function call',
            paragraphs: [
              'When you call a function with no object in front, there is no base. In sloppy mode, this becomes the global object (globalThis). In strict mode, this is undefined. ES modules and class bodies are always strict.',
              'That explains why this.name gives undefined in Node (nothing called name on globalThis) and often an empty string in browsers (window.name exists and is empty).',
            ],
            analogy: 'Calling out "who is next?" in an empty hall. Without a specific person addressed, the question goes to the room in general or to nobody at all.',
            code: `function whoAmI() {
  return this === globalThis ? 'globalThis' : String(this);
}
function strictWho() {
  'use strict';
  return String(this);
}
console.log(whoAmI());
console.log(strictWho());`,
            output: `globalThis
undefined`,
            note: 'If you see "Cannot read properties of undefined (reading \'x\')" inside a function that works elsewhere, suspect strict mode and a lost this.',
          },
        ],
      },
      {
        heading: '3. Losing this',
        paragraphs: [
          'The most common this bug in everyday code is a method that works when called as obj.method() but fails when handed to something else. The reason is the call-site rule. When you write const f = obj.method, f holds only the function. Calling f() has no object before the dot, so this falls to the global object or undefined.',
          'This happens in three typical places: assigning a method to a variable, passing it as a callback (event handlers, setTimeout, array methods), and destructuring a method out of its object.',
          'There are three fixes in order of how often you will use them: wrap it in an arrow function that calls the method with the dot, use bind to create a new function with this locked in, or use an arrow function property.',
        ],
        analogy: 'Lending a colleague\'s phone number written on a sticky note without their name. Whoever calls it gets a ring but does not know it was meant for "the accounts team".',
        code: `'use strict';
const library = {
  branch: 'Central',
  describe() { return 'Branch: ' + this.branch; },
};
const lost = library.describe;
try {
  console.log(lost());
} catch (err) {
  console.log(err.message);
}
console.log(library.describe());`,
        output: `Cannot read properties of undefined (reading 'branch')
Branch: Central`,
        note: 'In sloppy mode the same call would print "Branch: undefined" instead of throwing. Both are the same bug, strict mode just makes it loud.',
        mistakes: [
          'Passing obj.method directly to forEach, map or addEventListener and expecting this to stay.',
          'Destructuring a method, const { describe } = library; describe(). The result is the same lost this.',
          'Fixing it by assigning this to a variable (const self = this) when an arrow function would be simpler.',
        ],
        subsections: [
          {
            heading: '3.1 Detaching a method into a variable',
            paragraphs: [
              'This is the simplest way to see the problem. Copying a method into a variable detaches it. The variable holds the function, not the object it was reached through.',
              'Pay attention to it when destructuring method calls from objects, such as pulling log out of a logger object.',
            ],
            analogy: 'Taking a stamp off an envelope and sticking it on a different letter. The stamp (function) works anywhere, but it no longer knows which post office stamped it.',
            code: `'use strict';
const logger = {
  prefix: '[app]',
  info(msg) { return this.prefix + ' ' + msg; },
};
const { info } = logger;
try {
  info('started');
} catch (err) {
  console.log(err.constructor.name + ': ' + err.message);
}
console.log(logger.info('started'));`,
            output: `TypeError: Cannot read properties of undefined (reading 'prefix')
[app] started`,
            note: 'Loggers, stores and API clients are the objects where this slip happens most.',
          },
          {
            heading: '3.2 Methods passed as callbacks',
            paragraphs: [
              'When a method is passed as an argument, the receiving function calls it as a plain function. Arrays call callbacks with no base object. Timers and event systems do the same (browsers set this to the element for DOM handlers, which is a separate story).',
              'Array methods like map accept an optional second argument, thisArg, to set this. It is rarely used now that arrow functions exist.',
            ],
            analogy: 'Hiring a courier and giving them your instructions on a note without telling them whose house it is. They show up at the door with no idea which house the instructions refer to.',
            code: `'use strict';
const checkout = {
  discount: 0.1,
  apply(price) { return price - price * this.discount; },
};
const prices = [100, 250];
try {
  console.log(prices.map(checkout.apply));
} catch (err) {
  console.log(err.message);
}
console.log(prices.map((p) => checkout.apply(p)));
console.log(prices.map(checkout.apply, checkout));`,
            output: `Cannot read properties of undefined (reading 'discount')
[ 90, 225 ]
[ 90, 225 ]`,
            note: 'The thisArg trick works for map, filter, forEach and friends, but not for reduce, which takes its initial value in that slot.',
          },
          {
            heading: '3.3 Fixing it: wrapper, bind and arrow properties',
            paragraphs: [
              'The wrapper fix keeps the dot: () => obj.method(). It is explicit and always works. bind creates a new function permanently tied to an object. An arrow function stored as a class field or in a factory captures this lexically.',
              'bind has a cost: each call creates a new function object, which breaks removeEventListener (you need to keep a reference to the bound function) and can add memory overhead in a render loop.',
            ],
            analogy: 'You can write "deliver to Meera" on the parcel itself (bind), or you can have the courier ask your assistant to deliver it on your behalf (wrapper). Both get the parcel to Meera.',
            code: `const scoreboard = {
  team: 'Falcons',
  points: 0,
  addPoint() { this.points += 1; return this.team + ' ' + this.points; },
};
const viaWrapper = () => scoreboard.addPoint();
const viaBind = scoreboard.addPoint.bind(scoreboard);
const results = [viaWrapper(), viaBind(), viaBind()];
console.log(results);
console.log(viaBind === scoreboard.addPoint, viaBind.name);`,
            output: `[ 'Falcons 1', 'Falcons 2', 'Falcons 3' ]
false bound addPoint`,
            note: 'A bound function ignores any later attempt to change its this, even with call.',
          },
        ],
      },
      {
        heading: '4. Arrow functions versus regular functions',
        paragraphs: [
          'An arrow function does not have its own this. When you write this inside one, the engine looks outward through the enclosing scopes, exactly as it does for any other variable, and uses the this of the closest regular function (or the module or global scope). This is called lexical this.',
          'That is helpful when you want a callback to share the this of the method it was created in. It is harmful when you use an arrow function as the method itself, because there is no object to bind and this refers to whatever surrounds the object literal, usually the module or global scope.',
          'Arrows also differ in other ways: no arguments object, cannot be used with new, no prototype property. For methods in object literals, use method shorthand; for callbacks inside those methods, use arrows.',
        ],
        analogy: 'A regular function is a self-employed contractor who brings their own tools, so what they use depends on the job site (the caller). An arrow function is an employee who uses whatever the office provides: the tools of the desk where they were hired.',
        code: `const roster = {
  team: 'Night shift',
  members: ['Ravi', 'Sunita'],
  listRegular() {
    return this.members.map(function (m) { return m + ' @ ' + this?.team; });
  },
  listArrow() {
    return this.members.map((m) => m + ' @ ' + this.team);
  },
};
console.log(roster.listRegular());
console.log(roster.listArrow());`,
        output: `[ 'Ravi @ undefined', 'Sunita @ undefined' ]
[ 'Ravi @ Night shift', 'Sunita @ Night shift' ]`,
        note: 'The regular callback gets its own this (undefined or global), so this?.team is undefined. The arrow callback shares the method\'s this.',
        mistakes: [
          'Writing an object method as an arrow function: { total: () => this.items.length } and getting "Cannot read properties of undefined (reading \'length\')" in modules.',
          'Using an arrow function where you need arguments or new, such as a constructor.',
        ],
        subsections: [
          {
            heading: '4.1 Arrow functions capture this lexically',
            paragraphs: [
              'Inside an arrow function this is not rebound at call time. Not call, not apply, not bind can change it. The arrow function simply reads this from the surrounding code, once, when it was created.',
              'Before arrows, you saw patterns like var self = this or .bind(this) on every callback. Arrows removed the need.',
            ],
            analogy: 'A radio in a taxi is tuned by the driver, not by whoever is in the back seat. An arrow function takes the station of the cab it was installed in.',
            code: `const stopwatch = {
  seconds: 0,
  start() {
    const tick = () => { this.seconds += 1; };
    tick(); tick(); tick();
    return this.seconds;
  },
};
console.log(stopwatch.start());
const arrow = () => typeof this;
console.log(arrow.call({ x: 1 }));`,
            output: `3
object`,
            note: 'In an ES module the top-level this is undefined, in a CommonJS file it is module.exports, and in a browser classic script it is window. The arrow inherits that.',
          },
          {
            heading: '4.2 Why arrow functions make poor object methods',
            paragraphs: [
              'An object literal does not create a scope. So an arrow function written directly in a literal sees the this of the code outside the literal, not the object. The result is usually undefined properties or a TypeError.',
              'Use method shorthand for methods. Save arrows for callbacks and small helpers.',
            ],
            analogy: 'Asking a new employee to "ask my manager" when they were hired at a different company: the arrow function reads the wrong org chart.',
            code: `'use strict';
const cartBad = {
  items: ['soap', 'brush'],
  count: () => this === undefined ? 'this is undefined' : typeof this,
  countRight() { return this.items.length; },
};
console.log(cartBad.count());
console.log(cartBad.countRight());`,
            output: `object
2`,
            note: 'Inside a Node CommonJS file the arrow\'s this is module.exports, so it will be an object, not undefined. The result changes with the file type, which makes this bug hard to spot.',
          },
          {
            heading: '4.3 Mixing both: arrows inside methods',
            paragraphs: [
              'The winning pattern: a regular method defines the object\'s this, and arrows inside it (callbacks, promise handlers, timers) borrow that this. You get access to the same data without bind.',
              'If the arrow\'s body is complex, name it as a const inside the method for readability, rather than nesting three levels of inline arrows.',
            ],
            analogy: 'A shop manager (the method) hands tasks to part-timers (arrows). The part-timers work for that manager\'s shop, not for the street.',
            code: `const orderDesk = {
  shop: 'Bay Bakery',
  orders: [{ id: 1, qty: 2 }, { id: 2, qty: 5 }],
  bigOrders(min) {
    return this.orders
      .filter((o) => o.qty >= min)
      .map((o) => this.shop + ' #' + o.id);
  },
};
console.log(orderDesk.bigOrders(3));
console.log(orderDesk.bigOrders(1));`,
            output: `[ 'Bay Bakery #2' ]
[ 'Bay Bakery #1', 'Bay Bakery #2' ]`,
            note: 'If you need this to point at the element (like DOM handlers do), keep a regular function and read event.currentTarget instead.',
          },
        ],
      },
      {
        heading: '5. Controlling this: call, apply, bind, chaining and strict mode',
        paragraphs: [
          'Sometimes you want to set this yourself. Function.prototype.call and apply invoke a function immediately with a chosen this. call takes the arguments one by one, apply takes them as an array. bind returns a new function with this fixed, and optionally some leading arguments fixed too (partial application).',
          'Every ordinary function has these three, because they live on Function.prototype. The value you pass as this is used as-is in strict mode. In sloppy mode a primitive is boxed and null or undefined becomes the global object, which is the reason strict mode is safer.',
          'Method chaining is a related technique: if a method returns this, the caller can write obj.a().b().c(). The same call-site rule applies at every step, since each call has an object to the left of its dot.',
        ],
        analogy: 'call is like handing a messenger your note and the address on the spot. bind is booking the messenger for a fixed recipient so they will always go to that address, no matter who sends them later.',
        code: `function invoice(tax, note) {
  const total = this.amount + this.amount * tax;
  return this.client + ': ' + total + ' (' + note + ')';
}
const dealA = { client: 'Mehta Traders', amount: 1000 };
console.log(invoice.call(dealA, 0.18, 'standard'));
console.log(invoice.apply({ client: 'Joshi & Co', amount: 500 }, [0.05, 'reduced']));
const dealAInvoice = invoice.bind(dealA, 0.12);
console.log(dealAInvoice('festival'));`,
        output: `Mehta Traders: 1180 (standard)
Joshi & Co: 525 (reduced)
Mehta Traders: 1120 (festival)`,
        note: 'bind\'s extra arguments are placed before the arguments passed at call time. That is why \'festival\' lands in the note slot.',
        mistakes: [
          'Calling bind twice and expecting the second to override the first. The first binding wins.',
          'Using apply with a huge array (hundreds of thousands) and hitting "RangeError: Maximum call stack size exceeded".',
        ],
        subsections: [
          {
            heading: '5.1 call and apply for borrowing methods',
            paragraphs: [
              'Borrowing a method means running it with a different object as this. It works well for generic methods that only need a few properties, such as those on Array.prototype used on array-like objects.',
              'Today you can often replace apply with spread, fn(...args), which is easier to read.',
            ],
            analogy: 'Borrowing a neighbour\'s lawn mower to cut your own lawn. The tool is theirs, the lawn is yours.',
            code: `const arrayLike = { 0: 'a', 1: 'b', 2: 'c', length: 3 };
const joined = Array.prototype.join.call(arrayLike, '-');
console.log(joined);
const scores = [72, 91, 65];
console.log(Math.max.apply(null, scores), Math.max(...scores));`,
            output: `a-b-c
91 91`,
            note: 'Passing null as this to a function that does not use this is a common idiom, and it is fine in both modes.',
          },
          {
            heading: '5.2 bind and partial application',
            paragraphs: [
              'bind can lock in the first arguments as well as this. The result is a specialised function you can pass around. Think of it as a small factory: fix the tax rate once, reuse it for each product.',
              'A bound function has no prototype property and a name that starts with "bound ". Both show up in stack traces and make debugging easier.',
            ],
            analogy: 'A rubber stamp with the date and company name pre-set. Every time you press it, only the signature differs.',
            code: `function addTax(rate, price) { return Math.round(price * (1 + rate)); }
const withGst = addTax.bind(null, 0.18);
console.log(withGst(100), withGst(2499));
console.log(withGst.name, withGst.length);
const bound = function () { return this.id; }.bind({ id: 'first' });
console.log(bound.call({ id: 'second' }));`,
            output: `118 2949
bound addTax 1
first`,
            note: 'bind\'s this-binding is permanent. Even call cannot override it. Arrow functions behave the same way for their own reasons.',
          },
          {
            heading: '5.3 Method chaining by returning this',
            paragraphs: [
              'Return this from a method that has no better result to give, and the caller can chain. Query builders, test frameworks and jQuery-style APIs rely on it. The method must be called with its object in front each time, or the chain breaks.',
              'Do not return this from methods that already produce a meaningful value. Chains are for configuration steps, not for queries that return data.',
            ],
            analogy: 'A conveyor belt: each station does its step and passes the same box onward. The next station gets the same box back.',
            code: `const tripPlanner = {
  stops: [],
  budget: 0,
  addStop(city) { this.stops.push(city); return this; },
  addBudget(amount) { this.budget += amount; return this; },
  summary() { return this.stops.join(' -> ') + ' | budget ' + this.budget; },
};
console.log(tripPlanner.addStop('Goa').addStop('Hampi').addBudget(8000).summary());`,
            output: 'Goa -> Hampi | budget 8000',
            note: 'If a method in the middle of the chain forgets to return this, you get "TypeError: Cannot read properties of undefined (reading \'addBudget\')".',
          },
          {
            heading: '5.4 Strict mode, classes and what this becomes',
            paragraphs: [
              'In strict mode, this stays exactly what you pass: undefined for a plain call, a primitive stays a primitive. In sloppy mode, undefined or null become the global object and primitives are wrapped in objects. Classes and ES modules are always strict.',
              'This is why moving code into a class or module can suddenly turn a silent undefined into a loud TypeError. The new error is the more helpful behaviour.',
            ],
            analogy: 'A school with strict rules sends you back to the office if you show up without a pass. A relaxed school lets you in and hands you a guest pass without asking.',
            code: `function sloppy() { return typeof this; }
function strict() { 'use strict'; return typeof this; }
console.log(sloppy.call(5), strict.call(5));
console.log(sloppy.call(undefined), strict.call(undefined));
class Counter { read() { return this; } }
const read = new Counter().read;
console.log(read());`,
            output: `object number
object undefined
undefined`,
            note: 'If a method of a class is passed as a callback, class bodies are strict, so you get undefined and not the global object.',
          },
        ],
      },
    ],
    challenge: 'Build a bankWallet object with a balance and the methods deposit(amount) and spend(amount). Both must return the wallet so calls can be chained, and spend must refuse to go below zero. Then store wallet.spend in a variable, call it, and explain (in a comment) why it fails. Fix it with bind.',
    solution: `'use strict';
const bankWallet = {
  balance: 100,
  deposit(amount) { this.balance += amount; return this; },
  spend(amount) {
    if (amount > this.balance) { console.log('Declined: balance is ' + this.balance); return this; }
    this.balance -= amount;
    return this;
  },
};
bankWallet.deposit(50).spend(30).spend(500);
console.log(bankWallet.balance);
const loose = bankWallet.spend;
try { loose(10); } catch (err) { console.log(err.message); }
const safe = bankWallet.spend.bind(bankWallet);
safe(10);
console.log(bankWallet.balance);`,
    summary: [
      'A method is an ordinary function stored as a property; the function is not copied into the object and may be shared among many.',
      'this is decided when the function is called: for obj.method(), it is whatever is directly left of the last dot.',
      'A plain call has no object, so this is globalThis in sloppy mode and undefined in strict mode, classes and modules.',
      'Extracting a method into a variable, destructuring it or passing it as a callback loses this. Fix with a wrapper arrow, bind or thisArg.',
      'Arrow functions have no this of their own; they use the this of the enclosing code and cannot be rebound.',
      'Use method shorthand for object methods and arrows for callbacks written inside them.',
      'call, apply and bind set this explicitly; bind is permanent and can pre-fill arguments.',
      'Return this from configuration-style methods to allow chaining.',
    ],
    metaTitle: 'JavaScript Object Methods and this Explained | Learnbyte',
    metaDescription: 'Understand JavaScript object methods and this: method shorthand, call-time binding, losing this in callbacks, arrow vs regular functions, bind, call and apply.',
    keywords: [
      'javascript object methods',
      'javascript this keyword',
      'lost this',
      'arrow function this',
      'bind call apply',
      'method chaining',
      'method shorthand',
    ],
    level: 'beginner',
    readTime: 17,
    prerequisites: [
      'You should know how to create an object literal and read its properties, which the previous lesson on objects covers.',
      'You should be comfortable writing and calling functions, including passing a function as an argument.',
    ],
    commonMistakes: [
      'Assuming this is the object where the function was written rather than the object at the call site.',
      'Passing obj.method as a callback and expecting this to survive.',
      'Writing object methods as arrow functions and then reading this.property.',
      'Copying const self = this everywhere when an arrow callback would do.',
      'Using bind inside render or event loops, creating a new function every time and breaking removeEventListener.',
      'Forgetting that a class body is strict, so a lost this throws instead of silently using the global object.',
      'Returning nothing from a chainable method and breaking the chain.',
    ],
    bestPractices: [
      'Use method shorthand for methods in object literals.',
      'Use arrow functions for callbacks inside methods so they share the method\'s this.',
      'When passing a method elsewhere, bind it once in a stable place or wrap it with an arrow.',
      'Do not rely on sloppy mode this fallbacks; turn on strict mode or use modules.',
      'Keep methods that return this limited to configuration steps.',
      'If a function does not use this, make it a plain function instead of a method.',
      'Name bound functions so stack traces read well.',
    ],
    miniProject: {
      title: 'Parking lot manager with chained methods',
      description: [
        'This mini-project models a small parking lot with a capacity, chainable park and leave methods, a report method, an arrow callback inside a method, and a demonstration of what happens when a method is detached or rebound.',
        'Run it and read the output top to bottom. Then try replacing the arrow callback in announceAll with a regular function and see what changes.',
      ],
      code: `const parkingLot = {
  name: 'Lot B',
  capacity: 3,
  cars: [],
  park(plate) {
    if (this.cars.length >= this.capacity) {
      console.log(plate + ' turned away at ' + this.name);
      return this;
    }
    this.cars.push(plate);
    return this;
  },
  leave(plate) {
    this.cars = this.cars.filter((p) => p !== plate);
    return this;
  },
  report() {
    return this.name + ': ' + this.cars.length + '/' + this.capacity + ' [' + this.cars.join(', ') + ']';
  },
  announceAll(plates) {
    plates.forEach((p) => console.log('Welcome ' + p + ' to ' + this.name));
    return this;
  },
};
parkingLot.park('KA01').park('KA02').park('KA03').park('KA04');
console.log(parkingLot.report());
parkingLot.leave('KA02').park('KA04');
console.log(parkingLot.report());
parkingLot.announceAll(['KA01', 'KA04']);
const detached = parkingLot.report;
console.log(detached.call({ name: 'Mock', capacity: 9, cars: [] }));
const bound = parkingLot.report.bind(parkingLot);
console.log(bound());`,
      output: `KA04 turned away at Lot B
Lot B: 3/3 [KA01, KA02, KA03]
Lot B: 3/3 [KA01, KA03, KA04]
Welcome KA01 to Lot B
Welcome KA04 to Lot B
Mock: 0/9 []
Lot B: 3/3 [KA01, KA03, KA04]`,
    },
    reviewQuestions: [
      {
        question: 'How does JavaScript decide what this is inside a regular function?',
        answer: 'By how the function is called. For obj.fn(), this is obj. For a plain fn(), this is undefined in strict mode and the global object in sloppy mode. call, apply and bind set it explicitly, and new makes it a fresh object.',
      },
      {
        question: 'Why does passing a method as a callback lose this?',
        answer: 'The receiver calls the function with no object in front of it, so the call-site rule has no base to use. The function was extracted, so only the function itself travels, not the object it came from.',
        code: `const timer = { label: 'T1', show() { return this && this.label; } };
const run = (fn) => fn();
console.log(run(timer.show), run(() => timer.show()));`,
      },
      {
        question: 'What is different about this in an arrow function?',
        answer: 'It has none of its own. The arrow function reads this from the enclosing scope when it is created, and call, apply and bind cannot change it. That makes arrows good for callbacks and bad for object methods.',
      },
      {
        question: 'What is the difference between call, apply and bind?',
        answer: 'call and apply run the function immediately with a chosen this; call takes arguments separately, apply takes an array. bind does not run the function; it returns a new function with this (and optionally initial arguments) fixed.',
      },
      {
        question: 'Why can a detached method return odd values in a browser script but throw inside a class or module?',
        answer: 'In sloppy mode a lost this becomes the global object. In a browser that is window, which has properties like name, so the code may return something odd instead of throwing. Under strict mode, classes or modules it is undefined and throws, so behaviour depends on the mode.',
      },
    ],
    faq: [
      {
        question: 'What does this mean in a JavaScript object method?',
        answer: 'It is the object the method was called on. In counter.increment(), this is counter. If you detach the method and call it alone, it no longer has that object.',
      },
      {
        question: 'Why is this undefined inside my callback?',
        answer: 'The callback is called as a plain function, so there is no object. Use an arrow function inside the method, bind the method, or wrap the call as () => obj.method().',
      },
      {
        question: 'Can I use an arrow function as an object method?',
        answer: 'You can, but this will not refer to the object, it will refer to the surrounding scope. Use method shorthand instead and keep arrows for callbacks inside.',
      },
      {
        question: 'When should I use bind instead of an arrow function?',
        answer: 'Use bind when you need to fix arguments or hand a stable function reference to a registration API like removeEventListener. Use an arrow wrapper when you only need the call to keep its object.',
      },
    ],
    furtherReading: [
      {
        label: 'MDN: this',
        url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/this',
      },
      {
        label: 'MDN: Arrow function expressions',
        url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Functions/Arrow_functions',
      },
      {
        label: 'MDN: Function.prototype.bind()',
        url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Function/bind',
      },
      {
        label: 'MDN: Method definitions',
        url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Functions/Method_definitions',
      },
    ],
    related: [
      {
        label: 'Objects: the basics',
        path: '/javascript/v1/objects/basics-objects',
      },
      {
        label: 'Function binding',
        path: '/javascript/v1/advanced-working/function-binding',
      },
      {
        label: 'Arrow functions revisited',
        path: '/javascript/v1/advanced-working/arrow-revisited',
      },
      {
        label: 'Constructor and the new operator',
        path: '/javascript/v1/objects/constructor',
      },
    ],
  },
  'symbol-type': {
    title: 'JavaScript Symbol Type: Unique Keys and Well-Known Symbols',
    subtitle: 'What a Symbol is, why it is guaranteed unique, and how it lets you hide properties and hook into built-in behaviour.',
    introduction: [
      'Plain string keys have one weakness: anyone can type the same string. If your code stores an id under the key "id" and a library you pull in also writes "id" on the same object, one of you overwrites the other. The JavaScript Symbol type exists to remove that collision. A symbol is a primitive value that is unique by construction, so a property keyed by it can never clash with a string key or with another symbol.',
      'In this lesson you will create symbols, use them as hidden property keys, share them across files with the global registry, and meet the well-known symbols that let your objects take part in loops, string conversion and type checks. We will also look at what symbols do not do, because the word "private" gets thrown around too loosely.',
      'You will run into symbols most often indirectly, through Symbol.iterator whenever a for...of loop works on something, so understanding them removes a lot of mystery.',
    ],
    sections: [
      {
        heading: '1. What a symbol is and how to create one',
        paragraphs: [
          'A symbol is the seventh primitive type in JavaScript, alongside string, number, bigint, boolean, undefined and null. You create one by calling Symbol(), with no new. Each call returns a brand new value that is not equal to any other symbol, even one created with the same description.',
          'The optional text you pass is just a description to help you read logs and debugger output. It plays no part in equality. Internally an engine treats a symbol as an opaque identity token, much like a pointer that you cannot see through. That makes comparisons fast, and it is also why two symbols with the same label are different.',
          'typeof returns "symbol". Because symbols are primitives, calling new Symbol() is a TypeError: "Symbol is not a constructor". The restriction is deliberate, so nobody mistakes a symbol for an object.',
        ],
        analogy: 'Think of a cloakroom token. Two tokens can both say "Coat" on the front, but each opens exactly one hook. The text helps you read the token; the token itself is what matters.',
        code: `const ticketA = Symbol('boarding');
const ticketB = Symbol('boarding');
console.log(typeof ticketA);
console.log(ticketA === ticketB);
console.log(ticketA === ticketA);
console.log(ticketA.toString());
try {
  new Symbol('oops');
} catch (err) {
  console.log(err.message);
}`,
        output: `symbol
false
true
Symbol(boarding)
Symbol is not a constructor`,
        note: 'Two symbols with the same description are two different values. The description is for humans only.',
        mistakes: [
          'Writing new Symbol(): "TypeError: Symbol is not a constructor".',
          'Comparing symbols by description and expecting equality.',
          'Treating a symbol like a string and expecting it to coerce automatically.',
        ],
        subsections: [
          {
            heading: '1.1 Description and uniqueness',
            paragraphs: [
              'The description is read through the description property, which returns undefined when you did not pass one. Calling toString() gives "Symbol(label)", which is useful in logs.',
              'Use short, meaningful descriptions: they appear in error messages and in the console.',
            ],
            analogy: 'Two couriers might both be named "Ravi", but each has a different employee id on their badge. The name helps you chat; the badge decides who gets the parcel.',
            code: `const withLabel = Symbol('discountCode');
const noLabel = Symbol();
console.log(withLabel.description);
console.log(noLabel.description);
console.log(String(noLabel));
console.log(Symbol('x') === Symbol('x'));`,
            output: `discountCode
undefined
Symbol()
false`,
            note: 'The description property is read-only and was added in ES2019. Before that, you had to parse toString().',
          },
          {
            heading: '1.2 Symbols do not convert to strings or numbers automatically',
            paragraphs: [
              'Gluing a symbol to a string, or adding one to a number, throws. This is deliberate, so a symbol does not slip silently into logs or keys as plain text. You must ask explicitly with String(sym) or sym.toString().',
              'Template strings fail the same way. Be mindful when logging: console.log(sym) works because the console knows how to print it.',
            ],
            analogy: 'A key card cannot be eaten by the vending machine: the machine rejects anything that is not a coin. A symbol rejects being treated as plain text.',
            code: `const token = Symbol('session');
try {
  console.log('Token: ' + token);
} catch (err) {
  console.log(err.message);
}
try {
  console.log(+token);
} catch (err) {
  console.log(err.message);
}
console.log('Token: ' + String(token));
console.log(token);
console.log(Boolean(token));`,
            output: `Cannot convert a Symbol value to a string
Cannot convert a Symbol value to a number
Token: Symbol(session)
Symbol(session)
true`,
            note: 'A symbol is always truthy, so if (sym) is always true.',
          },
          {
            heading: '1.3 Symbols as primitives: equality, typeof and immutability',
            paragraphs: [
              'Since symbols are primitives, you cannot attach properties to them: sym.extra = 1 does nothing (and throws in strict mode). They are immutable, and they behave like numbers when passed around: copying one gives you the same symbol.',
              'Because copy equals original, a symbol can be passed to many functions to act as a shared secret, as long as they all received the same value.',
            ],
            analogy: 'A paper ticket stub with a serial number: you can photocopy the stub, but each copy still carries the same number, so it identifies the same seat.',
            code: `'use strict';
const seat = Symbol('seat-14C');
const copy = seat;
console.log(copy === seat);
try {
  seat.row = 14;
} catch (err) {
  console.log(err.constructor.name);
}
console.log(typeof Object(seat), Object(seat) == seat);`,
            output: `true
TypeError
object true`,
            note: 'Object(sym) makes a wrapper object. You almost never need it, and it is a reason == on symbols can mislead.',
          },
        ],
      },
      {
        heading: '2. Symbols as property keys',
        paragraphs: [
          'The main job of a symbol is to act as a property key that cannot collide with anything else. You use it with computed syntax in a literal, or with bracket notation. Dot notation does not work, because dot reads a string name.',
          'Properties keyed by symbols are skipped by for...in, Object.keys, Object.values, Object.entries and JSON.stringify. Object.assign and the spread operator do copy symbol keys. So they are "hidden" from the common loops, but not truly inaccessible.',
          'That makes symbols excellent for metadata that tools should carry around without it showing up in serialised output, and for extension points that library authors want to expose without risk of clashing with user keys.',
        ],
        analogy: 'A hotel guest register lists names and room numbers openly, but there is a separate sealed envelope per guest holding a safe code. The envelope belongs to the guest, but it is not printed in the register.',
        code: `const safeCode = Symbol('safeCode');
const guest = {
  name: 'Ananya',
  room: 305,
  [safeCode]: 4821,
};
console.log(Object.keys(guest));
console.log(JSON.stringify(guest));
console.log(guest[safeCode]);
console.log(guest.safeCode);
for (const key in guest) console.log('key:', key);`,
        output: `[ 'name', 'room' ]
{"name":"Ananya","room":305}
4821
undefined
key: name
key: room`,
        note: 'Dot notation, guest.safeCode, is looking for the string "safeCode" and finds nothing.',
        mistakes: [
          'Using dot notation to read a symbol key: guest.safeCode is undefined.',
          'Assuming a symbol key is secure. Anyone with the object can list symbols using Object.getOwnPropertySymbols.',
        ],
        subsections: [
          {
            heading: '2.1 Adding hidden metadata to an object',
            paragraphs: [
              'Say you receive objects from another module and want to attach bookkeeping, such as a timestamp of when you first saw them. A symbol key lets you do that without polluting the keys the object already has and without showing in JSON output.',
              'Because the symbol is created in your module and not exported, no other code needs to know it exists.',
            ],
            analogy: 'A librarian sticks a tiny, colour-coded dot on spines to track which books were audited. The dot does not alter the title, and readers do not notice.',
            code: `const auditedAt = Symbol('auditedAt');
function audit(book) {
  book[auditedAt] = '2025-01-15';
  return book;
}
const book = audit({ title: 'Emma', copies: 4 });
console.log(JSON.stringify(book));
console.log(book[auditedAt]);
console.log({ ...book });`,
            output: `{"title":"Emma","copies":4}
2025-01-15
{ title: 'Emma', copies: 4, [Symbol(auditedAt)]: '2025-01-15' }`,
            note: 'Spread copies symbol keys. If you do not want that, copy with Object.fromEntries(Object.entries(book)).',
          },
          {
            heading: '2.2 Finding symbol keys: getOwnPropertySymbols and Reflect.ownKeys',
            paragraphs: [
              'Object.getOwnPropertySymbols(obj) returns an array of the symbol keys. Reflect.ownKeys(obj) returns every own key, strings and symbols, enumerable or not, which makes it the complete listing.',
              'These are the tools for debuggers, serialisers and deep-copy libraries. Everyday application code rarely needs them.',
            ],
            analogy: 'A building inspector holds a master list that includes locked storage cupboards the tenants did not mention. An ordinary visitor sees only the public rooms.',
            code: `const hidden = Symbol('hidden');
const rack = { shelf: 'A3', [hidden]: 'spare key' };
Object.defineProperty(rack, 'internal', { value: 1, enumerable: false });
console.log(Object.getOwnPropertySymbols(rack));
console.log(Reflect.ownKeys(rack));
console.log(Object.getOwnPropertyNames(rack));`,
            output: `[ Symbol(hidden) ]
[ 'shelf', 'internal', Symbol(hidden) ]
[ 'shelf', 'internal' ]`,
            note: 'Object.getOwnPropertyNames returns string keys only, including non-enumerable ones.',
          },
          {
            heading: '2.3 Symbols versus truly private fields',
            paragraphs: [
              'Symbols give you collision-free keys, not privacy. If you need real privacy, use class private fields (#field), which cannot be accessed outside the class body at all, not even with reflection.',
              'Reach for symbols when the key must be shareable by design (a protocol) or when you are annotating objects you do not own.',
            ],
            analogy: 'A symbol is a locker with a unique number on an open wall: anyone who learns the number can open it. A private field is a locker inside the vault that outsiders cannot even see.',
            code: `const secretSym = Symbol('pin');
class Account {
  #balance = 500;
  constructor() { this[secretSym] = 1234; }
  get balance() { return this.#balance; }
}
const acct = new Account();
console.log(acct.balance);
console.log(Object.getOwnPropertySymbols(acct).length);
console.log(acct[Object.getOwnPropertySymbols(acct)[0]]);
console.log(Reflect.ownKeys(acct).length);`,
            output: `500
1
1234
1`,
            note: 'Private fields are not visible even to Reflect.ownKeys. Symbols are.',
          },
        ],
      },
      {
        heading: '3. The global symbol registry',
        paragraphs: [
          'Sometimes you actually want two pieces of code to agree on the same symbol without importing it from one shared file. Symbol.for(key) solves this. It looks up the string key in a runtime-wide registry. If a symbol is registered under that key, you get it back. If not, one is created, stored and returned.',
          'So Symbol.for(\'app.user.id\') returns the identical symbol every time and from anywhere in the same runtime, including across iframes and (in Node) across modules in the same process. Symbol.keyFor(sym) goes the other way: it returns the registry key for a symbol, or undefined if the symbol was created with plain Symbol().',
          'Registered symbols live for the lifetime of the program. Use namespaced keys, like \'myLib.feature\', to avoid clashing with other libraries who also use Symbol.for.',
        ],
        analogy: 'A national library has a card catalogue shared by all branches. Ask for the entry "ISBN-123" at any branch and you get the same card. Symbol() is a private notebook in your own desk.',
        code: `const first = Symbol.for('shop.cart.id');
const second = Symbol.for('shop.cart.id');
console.log(first === second);
console.log(Symbol.keyFor(first));
const local = Symbol('shop.cart.id');
console.log(local === first);
console.log(Symbol.keyFor(local));`,
        output: `true
shop.cart.id
false
undefined`,
        note: 'A symbol created with Symbol() is never in the registry, even if you give it the same description as a registered one.',
        mistakes: [
          'Using a very generic key like Symbol.for(\'id\') and clashing with another library.',
          'Calling Symbol.keyFor on a non-symbol: "TypeError: x is not a symbol".',
        ],
        subsections: [
          {
            heading: '3.1 Symbol.for across files',
            paragraphs: [
              'Imagine two separate modules that must agree on a marker symbol and you do not want a shared import cycle. Both call Symbol.for with the same key and get the same value.',
              'This is also how some tooling detects objects created by a different copy of the same library in node_modules.',
            ],
            analogy: 'Two shops in different cities agree to use the code word "blue-door" for VIP customers. Neither needs to call the other to know what it means.',
            code: `// moduleA
const markA = Symbol.for('events.handled');
const eventA = { type: 'click', [markA]: true };
// moduleB
const markB = Symbol.for('events.handled');
function wasHandled(evt) { return Boolean(evt[markB]); }
console.log(wasHandled(eventA));
console.log(wasHandled({ type: 'keydown' }));`,
            output: `true
false`,
            note: 'Prefer a regular exported symbol from one module when you control both sides; it cannot be hijacked.',
          },
          {
            heading: '3.2 Symbol.keyFor and checking if a symbol is registered',
            paragraphs: [
              'keyFor tells you whether a symbol came from the registry and under which key. It is mostly used in debugging and in libraries that serialise symbols into strings and need to restore them.',
              'Note that the well-known symbols (Symbol.iterator and friends) are not in the registry; they are fixed values defined by the language.',
            ],
            analogy: 'Checking a library card shows whether the book belongs to the shared catalogue or to someone\'s private collection.',
            code: `const shared = Symbol.for('billing.invoice');
const solo = Symbol('billing.invoice');
console.log(Symbol.keyFor(shared));
console.log(Symbol.keyFor(solo));
console.log(Symbol.keyFor(Symbol.iterator));
function describeSymbol(s) {
  const key = Symbol.keyFor(s);
  return key === undefined ? 'local: ' + s.description : 'global: ' + key;
}
console.log(describeSymbol(shared), '|', describeSymbol(solo));`,
            output: `billing.invoice
undefined
undefined
global: billing.invoice | local: billing.invoice`,
            note: 'Use it sparingly. If you need it often, your design may be relying on the registry more than it should.',
          },
          {
            heading: '3.3 Registry trade-offs: memory and safety',
            paragraphs: [
              'Registered symbols never get garbage collected, because the registry holds them. For a handful of constants that is irrelevant. If you generate thousands of unique registry keys from user data, you leak memory.',
              'A malicious or careless script can also find a registered symbol and read the properties behind it. Do not store secrets under registry-based keys.',
            ],
            analogy: 'A public noticeboard remembers every note forever. A private diary can be burned when you are done.',
            code: `const registered = [];
for (let i = 0; i < 3; i++) registered.push(Symbol.for('user.' + i));
console.log(registered.map((s) => Symbol.keyFor(s)));
const again = Symbol.for('user.1');
console.log(again === registered[1]);
let temp = Symbol('temp');
temp = null;
console.log('local symbol can be collected once unreachable');`,
            output: `[ 'user.0', 'user.1', 'user.2' ]
true
local symbol can be collected once unreachable`,
            note: 'Newer engines can collect non-registered symbols used as WeakMap keys; registry symbols cannot be used that way.',
          },
        ],
      },
      {
        heading: '4. Well-known symbols: hooking into the language',
        paragraphs: [
          'The language itself defines a set of symbols stored as static properties on Symbol, such as Symbol.iterator, Symbol.toPrimitive, Symbol.toStringTag, Symbol.hasInstance and Symbol.asyncIterator. When the engine performs an operation (a for...of loop, a type conversion, an instanceof check), it looks up one of these symbols on your object. If you define it, you change how your object behaves in that operation.',
          'Before ES2015, built-in behaviour such as iteration was tied to fixed names, and adding a new one risked breaking existing code. Using symbols avoided that, since no old code could possibly have a property with a key that did not exist yet.',
          'Each well-known symbol documents the contract: what the engine passes in, and what it expects to receive.',
        ],
        analogy: 'A theme park gives every attraction a standard slot for a ticket scanner. Nobody had to rebuild the ride to add scanning; each ride simply plugs in its own scanner behaviour at the agreed slot.',
        code: `const weeklyForecast = {
  days: ['Mon', 'Tue', 'Wed'],
  temps: [31, 29, 33],
  [Symbol.iterator]() {
    let i = 0;
    return {
      next: () => i < this.days.length
        ? { value: this.days[i] + ':' + this.temps[i++], done: false }
        : { value: undefined, done: true },
    };
  },
};
console.log([...weeklyForecast]);
for (const entry of weeklyForecast) console.log(entry);`,
        output: `[ 'Mon:31', 'Tue:29', 'Wed:33' ]
Mon:31
Tue:29
Wed:33`,
        note: 'If the object has no Symbol.iterator, you get "TypeError: weeklyForecast is not iterable".',
        mistakes: [
          'Putting Symbol.iterator on an object but returning something that is not an iterator, giving "TypeError: Result of the Symbol.iterator method is not an object".',
          'Forgetting that [Symbol.iterator] needs brackets as a computed key.',
        ],
        subsections: [
          {
            heading: '4.1 Symbol.iterator and iterable objects',
            paragraphs: [
              'An object is iterable if it has a method under Symbol.iterator that returns an iterator: an object with a next() method returning { value, done }. Arrays, strings, Maps and Sets all have one, which is why for...of, spread and destructuring work on them.',
              'A generator method is the shortest way to write one: *[Symbol.iterator]() { yield ... }.',
            ],
            analogy: 'A conveyor belt at an airport: you do not care what is behind the curtain, only that bags come out one at a time until the belt stops.',
            code: `const shelf = {
  books: ['Emma', 'Dune', 'Ulysses'],
  *[Symbol.iterator]() {
    for (const b of this.books) yield b.toUpperCase();
  },
};
console.log(Array.from(shelf));
const [firstBook, ...restBooks] = shelf;
console.log(firstBook, restBooks);`,
            output: `[ 'EMMA', 'DUNE', 'ULYSSES' ]
EMMA [ 'DUNE', 'ULYSSES' ]`,
            note: 'Iterators and generators have their own lesson later in the course; for now, remember that this symbol is what for...of looks up.',
          },
          {
            heading: '4.2 Symbol.toPrimitive and custom conversions',
            paragraphs: [
              'When an object is used where a primitive is expected, the engine calls obj[Symbol.toPrimitive](hint). The hint is "string", "number" or "default", depending on the context. You return a primitive; returning an object throws.',
              'If this symbol is absent, the engine falls back to valueOf and toString. Defining the symbol gives you one place to control all conversions.',
            ],
            analogy: 'A currency counter that is happy to show you the amount as words on a cheque or as digits on a till. The format depends on who is asking.',
            code: `const price = {
  amount: 499,
  currency: 'INR',
  [Symbol.toPrimitive](hint) {
    if (hint === 'number') return this.amount;
    if (hint === 'string') return this.currency + ' ' + this.amount;
    return this.amount;
  },
};
console.log(+price);
console.log(String(price));
console.log(price + 1);
console.log('Pay: ' + price);
console.log(price > 400);`,
            output: `499
INR 499
500
Pay: 499
true`,
            note: 'The + operator with a string uses the "default" hint, so the number branch ran for \'Pay: \' + price. Handle hint === \'default\' deliberately.',
          },
          {
            heading: '4.3 Symbol.toStringTag and Symbol.hasInstance',
            paragraphs: [
              'toStringTag changes the label in Object.prototype.toString.call(obj), which is how libraries tell types apart: "[object Map]". hasInstance, defined as a static method on a class, customises what instanceof does.',
              'Both are rarely needed in application code. They are useful in libraries, polyfills and test helpers.',
            ],
            analogy: 'A uniform badge saying "Security" lets anyone know your role at a glance, no matter what you are doing at the moment. hasInstance is the guard deciding whose badge counts as "valid".',
            code: `class Invoice {
  get [Symbol.toStringTag]() { return 'Invoice'; }
}
console.log(Object.prototype.toString.call(new Invoice()));
class EvenNumber {
  static [Symbol.hasInstance](value) {
    return Number.isInteger(value) && value % 2 === 0;
  }
}
console.log(4 instanceof EvenNumber, 7 instanceof EvenNumber);`,
            output: `[object Invoice]
true false`,
            note: 'Overriding instanceof makes code harder to follow. Use it only when a normal prototype check cannot express the idea.',
          },
        ],
      },
      {
        heading: '5. Practical patterns and gotchas',
        paragraphs: [
          'Symbols have a few uses in application code beyond the language hooks. They make good unique constants (enum-like values) where you want to be sure that a value cannot be forged from a string. They make good keys for library extension points. And they require some care in debugging, serialisation and typing.',
          'The big things to remember: symbols are not serialised by JSON.stringify, symbol keys are skipped by the usual loops but copied by spread and Object.assign, and they do not convert to strings by themselves. In TypeScript, unique symbol types make symbol constants usable as literal types.',
          'Use symbols when you need identity, not when you need readable text. If the value must be printed, stored in a database or sent over HTTP, a string is the better choice.',
        ],
        analogy: 'Using a symbol is like giving each team a coloured wristband at a festival. Nobody can pass for a team member by writing the team name on a piece of paper.',
        code: `const STATUS = Object.freeze({
  PENDING: Symbol('pending'),
  SHIPPED: Symbol('shipped'),
  DELIVERED: Symbol('delivered'),
});
function label(status) {
  switch (status) {
    case STATUS.PENDING: return 'Waiting at the warehouse';
    case STATUS.SHIPPED: return 'On the road';
    case STATUS.DELIVERED: return 'Handed over';
    default: throw new TypeError('Unknown status: ' + String(status));
  }
}
console.log(label(STATUS.SHIPPED));
try { label('shipped'); } catch (err) { console.log(err.message); }`,
        output: `On the road
Unknown status: shipped`,
        note: 'A plain string \'shipped\' is rejected here. That is the point, and also the cost: you cannot get the value from JSON.',
        mistakes: [
          'Putting symbol-based enums in a JSON payload. JSON.stringify skips symbol values inside objects, turning them into null inside arrays.',
          'Expecting a symbol key to be hidden from Object.assign and spread.',
        ],
        subsections: [
          {
            heading: '5.1 Symbol-based enum constants',
            paragraphs: [
              'A frozen object of symbols is a lightweight enum. The values have identity, so you cannot accidentally match them with a plain string and you can print them using description.',
              'The downside is serialisation, so keep the string value alongside if you need to persist it.',
            ],
            analogy: 'Traffic lights use colours not words, so there is no confusion about what is meant. A colour is a token, not a sentence.',
            code: `const Direction = Object.freeze({
  NORTH: Symbol('north'),
  SOUTH: Symbol('south'),
});
function turnAround(dir) {
  return dir === Direction.NORTH ? Direction.SOUTH : Direction.NORTH;
}
const next = turnAround(Direction.NORTH);
console.log(next.description, next === Direction.SOUTH);
console.log(JSON.stringify({ heading: Direction.NORTH, tag: 'x' }));
console.log(JSON.stringify([Direction.NORTH]));`,
            output: `south true
{"tag":"x"}
[null]`,
            note: 'If you need a debug-friendly enum that survives JSON, use string constants instead.',
          },
          {
            heading: '5.2 Avoiding key collisions in shared objects',
            paragraphs: [
              'When two features write metadata onto one shared object, each should use its own symbol key. That keeps the keys apart even if both features use the same readable name.',
              'This is the pattern frameworks use to attach internal state to objects given to them by users.',
            ],
            analogy: 'Two teachers writing notes on the same student\'s file with different coloured pens. The notes do not overwrite each other, even if both write "needs help".',
            code: `const gradingNote = Symbol('note');
const attendanceNote = Symbol('note');
const student = { name: 'Kiran' };
student[gradingNote] = 'check essay';
student[attendanceNote] = 'late twice';
console.log(student[gradingNote], '|', student[attendanceNote]);
const plain = { name: 'Kiran' };
plain.note = 'check essay';
plain.note = 'late twice';
console.log(plain.note);
console.log(Object.getOwnPropertySymbols(student).length);`,
            output: `check essay | late twice
late twice
2`,
            note: 'This only works if both parties hold their own symbol. If they both use Symbol.for with the same key, they collide again.',
          },
          {
            heading: '5.3 Symbols and JSON, copying, and debugging',
            paragraphs: [
              'JSON.stringify ignores symbol keys and symbol values in objects, and structuredClone throws on symbols as values ("DataCloneError") but ignores symbol keys. Spread and Object.assign copy symbol keys. Print them with description or toString when logging.',
              'In the console you will see them shown as [Symbol(name)]: value. That helps when you wonder where an extra property is coming from.',
            ],
            analogy: 'A parcel scanner that reads only printed labels would miss a tiny RFID tag stuck inside. Copy machines may or may not duplicate such a tag, depending on the machine.',
            code: `const trace = Symbol('trace');
const original = { id: 9, [trace]: 'abc' };
console.log(JSON.stringify(original));
console.log({ ...original });
console.log(Object.assign({}, original)[trace]);
try {
  structuredClone({ value: trace });
} catch (err) {
  console.log(err.name);
}
console.log(Object.fromEntries(Object.entries(original))[trace]);`,
            output: `{"id":9}
{ id: 9, [Symbol(trace)]: 'abc' }
abc
DataCloneError
undefined`,
            note: 'If your custom clone function only handles string keys, symbol-keyed data silently disappears from copies.',
          },
        ],
      },
    ],
    challenge: 'Create a hotel room object with a public room number and a hidden master key stored under a symbol. Show that Object.keys and JSON.stringify do not reveal the key, then read it back using Object.getOwnPropertySymbols. Finally, make a second symbol with the same description and show that the two are not equal.',
    solution: `const masterKey = Symbol('masterKey');
const room = { number: 204, floor: 2, [masterKey]: 'XK-77' };
console.log(Object.keys(room));
console.log(JSON.stringify(room));
const [found] = Object.getOwnPropertySymbols(room);
console.log(found.description, room[found]);
const twin = Symbol('masterKey');
console.log(twin === masterKey, twin.description === masterKey.description);`,
    summary: [
      'A Symbol is a primitive whose every instance is unique; the description is only a label for humans.',
      'Create symbols with Symbol(), never with new, and expect an explicit conversion when you want text.',
      'Symbol-keyed properties are skipped by for...in, Object.keys and JSON.stringify but are copied by spread and found by Reflect.ownKeys.',
      'Symbols are collision-free, not private. Use #private fields for real privacy.',
      'Symbol.for shares a symbol across the whole runtime through a registry; Symbol.keyFor reads the key back.',
      'Well-known symbols like Symbol.iterator and Symbol.toPrimitive let your objects plug into language features.',
      'Use symbols for identity (unique constants, extension points) and strings for anything that has to be stored or sent.',
    ],
    metaTitle: 'JavaScript Symbol Type: Unique Keys Explained | Learnbyte',
    metaDescription: 'Learn the JavaScript Symbol type: how to create unique symbols, use them as hidden keys, share them with Symbol.for and use well-known symbols like iterator.',
    keywords: [
      'javascript symbol',
      'symbol type',
      'symbol.for',
      'symbol.iterator',
      'well-known symbols',
      'symbol description',
      'unique property keys',
    ],
    level: 'intermediate',
    readTime: 18,
    prerequisites: [
      'You should understand object properties and computed keys from the objects lesson.',
      'You should know what a primitive value is and how it differs from an object.',
      'A basic idea of classes and loops over arrays helps in the well-known symbol examples.',
    ],
    commonMistakes: [
      'Calling new Symbol(), which throws a TypeError.',
      'Reading a symbol key with dot notation and getting undefined.',
      'Expecting a symbol to coerce to a string in concatenation or a template.',
      'Treating symbol keys as private; getOwnPropertySymbols and Reflect.ownKeys expose them.',
      'Using broad Symbol.for keys such as \'id\' that collide across libraries.',
      'Putting symbols in JSON payloads and finding them silently dropped.',
      'Forgetting to handle hint \'default\' in Symbol.toPrimitive.',
    ],
    bestPractices: [
      'Give every symbol a clear description so debug output is readable.',
      'Keep symbols in a module-level constant and export only if other code needs them.',
      'Namespace Symbol.for keys, such as \'myApp.cart.id\'.',
      'Use class private fields when you actually need privacy.',
      'Prefer string constants for values that must be serialised or logged.',
      'Return a primitive from Symbol.toPrimitive and handle all three hints.',
      'Use Reflect.ownKeys when writing tools that must see every key.',
    ],
    miniProject: {
      title: 'Support ticket system with symbol keys and conversions',
      description: [
        'The mini-project builds a small ticket class that uses a symbol-based priority enum, a hidden internal id, a shared registry tag, Symbol.toStringTag and Symbol.toPrimitive.',
        'Run it and notice that the id and tag never show in Object.keys, yet Reflect.ownKeys reveals them. Then think about which of these you would keep in a real codebase.',
      ],
      code: `const PRIORITY = Object.freeze({
  LOW: Symbol('low'),
  HIGH: Symbol('high'),
});
const internalId = Symbol('internalId');
const sharedTag = Symbol.for('app.ticket.tag');

class Ticket {
  static #next = 1;
  constructor(title, priority) {
    this.title = title;
    this.priority = priority;
    this[internalId] = 'T-' + Ticket.#next++;
    this[sharedTag] = 'support';
  }
  get [Symbol.toStringTag]() { return 'Ticket'; }
  [Symbol.toPrimitive](hint) {
    return hint === 'number' ? this[internalId].length : this.title + ' (' + this.priority.description + ')';
  }
}

const queue = [new Ticket('Login fails', PRIORITY.HIGH), new Ticket('Typo on page', PRIORITY.LOW)];
console.log(String(queue[0]));
console.log(Object.prototype.toString.call(queue[1]));
console.log(Object.keys(queue[0]));
console.log(queue[0][internalId], queue[1][internalId]);
console.log(queue.filter((t) => t.priority === PRIORITY.HIGH).length);
console.log(queue[0][Symbol.for('app.ticket.tag')]);
console.log(Reflect.ownKeys(queue[0]).map((k) => String(k)));`,
      output: `Login fails (high)
[object Ticket]
[ 'title', 'priority' ]
T-1 T-2
1
support
[ 'title', 'priority', 'Symbol(internalId)', 'Symbol(app.ticket.tag)' ]`,
    },
    reviewQuestions: [
      {
        question: 'Why are Symbol("a") and Symbol("a") not equal?',
        answer: 'Each call creates a fresh unique value. The text is only a description. Equality for symbols is identity, so two separately created symbols are always different, unless they came from Symbol.for with the same key.',
        code: 'console.log(Symbol(\'a\') === Symbol(\'a\'), Symbol.for(\'a\') === Symbol.for(\'a\'));',
      },
      {
        question: 'Are symbol properties private?',
        answer: 'No. They are hidden from for...in, Object.keys and JSON.stringify, but Object.getOwnPropertySymbols and Reflect.ownKeys list them. For real privacy use class private fields with the # prefix.',
      },
      {
        question: 'What is the difference between Symbol() and Symbol.for()?',
        answer: 'Symbol() always creates a new symbol. Symbol.for(key) looks in a global registry and returns the existing symbol for that key, creating it only if it does not yet exist. Symbol.keyFor reverses the lookup.',
      },
      {
        question: 'How does for...of know whether an object can be looped?',
        answer: 'It looks up the Symbol.iterator method on the object and calls it to get an iterator. If the method is missing, it throws a TypeError saying the value is not iterable.',
      },
      {
        question: 'What does Symbol.toPrimitive do and what is the hint argument?',
        answer: 'It is a method the engine calls when an object must become a primitive. The hint is "string", "number" or "default", depending on the context, and the method must return a primitive value.',
      },
    ],
    faq: [
      {
        question: 'What is a Symbol in JavaScript used for?',
        answer: 'Mostly for unique property keys that cannot collide with other keys, and for the well-known symbols that let objects customise language behaviour such as iteration and type conversion.',
      },
      {
        question: 'Can I convert a symbol to a string?',
        answer: 'Yes, explicitly: String(sym) or sym.toString() return "Symbol(description)", and sym.description gives just the text. Implicit conversion through + or a template literal throws a TypeError.',
      },
      {
        question: 'Why does JSON.stringify ignore my symbol property?',
        answer: 'JSON has no symbol type. The serialiser skips symbol-keyed properties and drops symbol values. Store the data under a string key if it must be serialised.',
      },
      {
        question: 'When should I use Symbol.for instead of Symbol?',
        answer: 'When separate pieces of code must agree on the same symbol without sharing an import, for example across packages or realms. Otherwise use Symbol() and export it.',
      },
    ],
    furtherReading: [
      {
        label: 'MDN: Symbol',
        url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Symbol',
      },
      {
        label: 'MDN: Symbol.for()',
        url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Symbol/for',
      },
      {
        label: 'MDN: Symbol.iterator',
        url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Symbol/iterator',
      },
      {
        label: 'ECMAScript spec: Symbol objects',
        url: 'https://tc39.es/ecma262/',
      },
    ],
    related: [
      {
        label: 'Objects: the basics',
        path: '/javascript/v1/objects/basics-objects',
      },
      {
        label: 'Object methods and this',
        path: '/javascript/v1/objects/object-methods',
      },
      {
        label: 'Iterables',
        path: '/javascript/v1/primitives-data-types/iterables',
      },
      {
        label: 'Object to primitive conversion',
        path: '/javascript/v1/objects/primitive-conversion',
      },
    ],
  },
};
