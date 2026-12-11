import { JavaScriptLesson } from '../fundamentals-lesson/fundamentals-lesson.interface';

export const configurationLessons: Record<string, JavaScriptLesson> = {
  configuration: {
    title: `Object Properties Configuration in JavaScript`,
    subtitle: `A short tour of the hidden settings every property carries, and the two lessons that teach you to control them.`,
    introduction: [
      `You have been writing object properties for a while: name: 'Asha', price: 40, a method here, a nested object there. It all looks flat and simple. Underneath, every one of those properties carries a small bundle of settings that the engine consults on each read, write, loop and delete. This module is about those settings, which is what people mean by object properties configuration in JavaScript.`,
      `Most of the time you never touch them, and the defaults are friendly. But the moment you need a read-only identifier, a field that stays out of JSON, a price that validates itself, or a value that is computed from other values, you are working with this machinery whether you know it or not. Classes, built-in objects like Math and Array, and many libraries lean on it every day.`,
      `This overview tells you what is in the module, in what order to read it, and why it is worth the time. The two lessons that follow do the real work with code you can run.`
    ],
    sections: [
      {
        heading: `1. What property configuration means`,
        paragraphs: [
          `Think of a property as a labelled drawer in a cabinet. The label is the key and the contents are the value. What the simple picture leaves out is the small card taped inside each drawer. That card says whether you may replace the contents, whether the drawer shows up when somebody lists the cabinet, and whether the drawer itself can be removed or rebuilt.`,
          `In JavaScript those card entries are called flags. There are three for a normal data property: writable, enumerable and configurable. A second kind of property, the accessor property, replaces the stored value with a pair of functions, a getter and a setter, that run whenever the property is read or assigned.`,
          `Together, the flags and the accessor functions make up a property descriptor. You can inspect any descriptor with Object.getOwnPropertyDescriptor and you can change one with Object.defineProperty. That is the entire vocabulary of this module, and it is smaller than it first sounds.`
        ],
        analogy: `A library shelf looks like a row of books, but each book has a label on its spine too. One label says do not remove from the building, another says reference copy, not listed in the public catalogue. The books are your values; the labels are the flags.`,
        code: `const shelfItem = { title: 'Field Notes', copies: 3 };
const info = Object.getOwnPropertyDescriptor(shelfItem, 'title');
console.log(JSON.stringify(info));`,
        output: `The descriptor prints as {"value":"Field Notes","writable":true,"enumerable":true,"configurable":true}. A property created by plain assignment has every flag switched on.`,
        note: `Object.defineProperty is the opposite default: any flag you leave out is false. That single asymmetry causes more confusion than everything else in this module put together.`
      },
      {
        heading: `2. The roadmap through the lessons`,
        paragraphs: [
          `The first lesson, Property flags and descriptors, starts with the three flags one at a time. You will see what writable, enumerable and configurable do, how strict mode turns silent failures into real TypeErrors, and how Object.freeze, Object.seal and Object.preventExtensions apply those flags to a whole object at once. It ends with copying descriptors faithfully, which is the part ordinary spread syntax gets wrong.`,
          `The second lesson, Property getters and setters, builds on that foundation. It covers accessor properties: how to write them in an object literal, in a class, and through defineProperty. You will use them for validation, for derived values such as a cart total, for lazy computation and for change notification. The lesson closes with the compatibility pattern: how to turn a plain field into an accessor, or keep old method names alive, without breaking the code that already calls it.`,
          `Read them in that order. Getters and setters are described in terms of descriptors, and the errors you hit with accessors only make sense once you know what the configurable flag does.`
        ],
        analogy: `Learning to drive goes in a fixed order: the pedals and the wheel first, then traffic. Flags are the pedals. Accessors are the traffic you meet once you can already steer.`,
        code: `// Lesson 1 territory: flags
const sensor = {};
Object.defineProperty(sensor, 'serial', { value: 'T-100', enumerable: true });

// Lesson 2 territory: accessor
Object.defineProperty(sensor, 'label', {
  get() { return 'Sensor ' + this.serial; },
  enumerable: true
});
console.log(sensor.label);`,
        output: `Prints Sensor T-100. The serial is a read-only data property and the label is a computed accessor property.`,
        note: `If a later lesson in the course mentions prototypes or classes, come back here. Class methods and accessors are non-enumerable for exactly the reasons discussed in the first lesson.`
      },
      {
        heading: `3. Where this shows up in real code`,
        paragraphs: [
          `You already depend on configured properties. Math.PI cannot be overwritten, and that is a non-writable, non-configurable property. The length of an array is a writable but non-configurable data property, which is why you can truncate an array by assigning to it but cannot delete the property. Methods declared in a class are non-enumerable, so a for...in loop over an instance does not list them.`,
          `On the application side, the same tools give you tidy designs. A model object can expose a read-only id. An audit trail can sit on an object but stay out of JSON.stringify. A form model can keep a validated email behind a setter. A configuration object can be frozen after startup so that no module can quietly alter shared settings.`
        ],
        analogy: `A shared office printer has default settings that everyone relies on. Most of the time nobody opens the settings page. The day somebody changes the default paper size, though, everyone suddenly cares who is allowed to change it.`,
        code: `console.log(Object.getOwnPropertyDescriptor(Math, 'PI').writable);
const queue = [1, 2, 3];
console.log(Object.getOwnPropertyDescriptor(queue, 'length').configurable);`,
        output: `Prints false for Math.PI being writable and false for the array length being configurable.`,
        note: `Do not freeze everything by habit. Freeze values that are meant to be shared constants, not the working objects your code updates all day.`
      }
    ],
    challenge: `Create an object called course with a title property. Make the title read-only and invisible to Object.keys, then print the result of Object.keys(course).length and course.title.`,
    solution: `const course = {};
Object.defineProperty(course, 'title', { value: 'Closures in Depth' });
console.log(Object.keys(course).length);
console.log(course.title);
// Output:
// 0
// Closures in Depth`,
    summary: [
      `Every property has hidden configuration; plain assignment sets it permissive, defineProperty sets it restrictive.`,
      `Data properties have three flags: writable, enumerable and configurable.`,
      `Accessor properties replace the value with a getter and a setter.`,
      `Strict mode turns silent failures into TypeErrors, so always know which mode you are in.`,
      `Lesson order matters: flags first, then accessors built on top of them.`
    ],
    reviewQuestions: [
      {
        question: `What are the three flags on a data property, and what is the default when you create a property by assignment versus by defineProperty?`,
        answer: `They are writable, enumerable and configurable. Assignment such as obj.x = 1 creates a property with all three true. Object.defineProperty creates a property with every omitted flag set to false, so you must switch on what you need explicitly.`
      },
      {
        question: `How do you read the full configuration of a property?`,
        answer: `Call Object.getOwnPropertyDescriptor(obj, key) for one property, or Object.getOwnPropertyDescriptors(obj) for all own properties. Both return plain objects describing the flags and either the value or the getter and setter.`,
        code: `const o = { a: 1 };
console.log(Object.getOwnPropertyDescriptor(o, 'a').writable);
// true`
      },
      {
        question: `Why does assigning to a read-only property sometimes do nothing and sometimes throw?`,
        answer: `In sloppy mode a failed assignment is ignored silently. In strict mode, which includes ES modules and class bodies, the same assignment throws a TypeError such as Cannot assign to read only property.`
      }
    ],
    faq: [
      {
        question: `What is a property descriptor in JavaScript?`,
        answer: `A property descriptor is a plain object that describes how a property behaves. A data descriptor holds value, writable, enumerable and configurable. An accessor descriptor holds get, set, enumerable and configurable.`
      },
      {
        question: `Do I need to learn property flags as a beginner?`,
        answer: `You can write plenty of working code without them, but reading error messages about read-only properties, understanding why class methods do not appear in loops, and using Object.freeze all require this knowledge. It is a short topic with a large payoff.`
      },
      {
        question: `Is configuring properties the same as using TypeScript readonly?`,
        answer: `No. TypeScript readonly is checked only at compile time and disappears from the emitted JavaScript. Property flags are enforced by the engine at run time, so they protect you even from code that bypasses the type checker.`
      }
    ],
    metaTitle: `Object Properties Configuration in JavaScript | Learnbyte`,
    metaDescription: `Learn how object properties configuration works in JavaScript: property flags, descriptors, getters and setters, with a clear roadmap of the lessons ahead.`,
    keywords: [`object properties configuration`, `javascript property flags`, `property descriptors`, `javascript getters and setters`, `Object.defineProperty`, `javascript objects`],
    level: `intermediate`,
    readTime: 5,
    furtherReading: [
      { label: `MDN: Object.defineProperty()`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/defineProperty` },
      { label: `MDN: Working with objects`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Working_with_objects` },
      { label: `ECMAScript specification: Property attributes`, url: `https://tc39.es/ecma262/` }
    ],
    related: [
      { label: `Property flags and descriptors`, path: `/javascript/v1/configuration/flags-and-descriptors` },
      { label: `Property getters and setters`, path: `/javascript/v1/configuration/getters-and-setters` },
      { label: `Object basics`, path: `/javascript/v1/objects/basics-objects` }
    ]
  },
  'flags-and-descriptors': {
    title: `JavaScript Property Flags and Descriptors Explained`,
    subtitle: `Learn what writable, enumerable and configurable really control, and how to lock objects down on purpose.`,
    introduction: [
      `You assign a value to a property, the assignment seems to work, and later you find the old value is still there. Or you loop over an object and a property you know exists never appears. Or an error says Cannot assign to read only property and you cannot see anything in your code that made it read-only. All three puzzles have the same cause: property flags and descriptors.`,
      `Every property in JavaScript carries hidden settings that decide whether it can be changed, whether it shows up in loops and JSON, and whether it can be deleted or reconfigured. This lesson shows you how to read those settings, how to set them with Object.defineProperty, and how freeze, seal and preventExtensions apply them to a whole object.`,
      `By the end you will be able to build objects with read-only ids, hidden helper fields and locked-down shapes, and you will know why the engine refuses certain operations instead of guessing.`
    ],
    sections: [
      {
        heading: `1. What a property descriptor is`,
        paragraphs: [
          `A property is more than a key and a value. The engine stores each own property together with a small record of attributes. For an ordinary data property that record has four fields: value, writable, enumerable and configurable. The record is called the property descriptor, and JavaScript lets you look at it as a plain object.`,
          `When you write book.pages = 212, the engine creates the property with all three flags set to true. That is the permissive default for assignment. You only notice the flags when something is turned off, because the engine then silently ignores your operation or throws an error depending on the mode.`,
          `Internally, the specification calls these records property attributes and treats them as part of the object, not part of the value. If you copy the value somewhere else, the flags do not travel with it. That fact matters later when we clone objects.`,
          `Syntax to remember: Object.getOwnPropertyDescriptor(obj, key) returns the descriptor or undefined when the object has no such own property. It does not look up the prototype chain.`
        ],
        analogy: `A hotel room key card is not just a piece of plastic. The hotel's system holds extra settings for it: which floors it opens, whether it works after checkout, whether it can be copied. The card looks the same either way; the record behind it is what counts.`,
        code: `const book = { title: 'Tides and Currents', pages: 212 };
const info = Object.getOwnPropertyDescriptor(book, 'title');
console.log(JSON.stringify(info));
console.log(Object.getOwnPropertyDescriptor(book, 'isbn'));`,
        output: `First line: {"value":"Tides and Currents","writable":true,"enumerable":true,"configurable":true}. Second line: undefined, because there is no isbn property.`,
        note: `The descriptor you get back is a fresh plain object. Editing it does nothing to the property; you have to pass it back through defineProperty.`,
        mistakes: [
          `Expecting getOwnPropertyDescriptor to find inherited properties. Asking for 'toString' on a plain object returns undefined, because toString lives on Object.prototype, not on the object itself.`,
          `Treating the returned descriptor as a live view. Changing descriptor.writable = false does not change the property.`
        ],
        subsections: [
          {
            heading: `1.1 Creating a property with defineProperty`,
            paragraphs: [
              `Object.defineProperty(obj, key, descriptor) creates a property or modifies an existing one. The important rule: when the property does not exist yet, every flag you leave out defaults to false, and an omitted value defaults to undefined.`,
              `That is the opposite of normal assignment, and it is deliberate. A property you define explicitly should be locked unless you say otherwise. The call returns the object, so you can chain it.`
            ],
            analogy: `Handing a new employee a badge. If you do not tick any boxes on the form, the badge opens nothing. You have to tick every door that you want opened.`,
            code: `const card = {};
Object.defineProperty(card, 'memberId', { value: 'LB-4021' });
console.log(JSON.stringify(Object.getOwnPropertyDescriptor(card, 'memberId')));
console.log(Object.keys(card).length);
console.log(card.memberId);`,
            output: `Prints {"value":"LB-4021","writable":false,"enumerable":false,"configurable":false}, then 0, then LB-4021. The property exists and is readable, yet Object.keys does not see it.`,
            note: `If you want a normal visible, editable property from defineProperty, you must set all three flags to true yourself.`
          },
          {
            heading: `1.2 Reading every descriptor at once`,
            paragraphs: [
              `Object.getOwnPropertyDescriptors (plural) returns an object that maps each own key, including symbols and non-enumerable keys, to its descriptor. It is the right tool when you want to inspect or copy a whole object faithfully.`,
              `Accessor properties show up here too. Their descriptor has get and set functions instead of value and writable. We cover those in the next lesson, but you should know now that a descriptor is either a data descriptor or an accessor descriptor, never both.`
            ],
            analogy: `Asking the front desk for the whole booking sheet instead of looking up one guest at a time.`,
            code: `const account = {
  owner: 'Mira',
  balance: 150,
  get summary() { return this.owner + ': ' + this.balance; }
};
const all = Object.getOwnPropertyDescriptors(account);
console.log(Object.keys(all).join(', '));
console.log(typeof all.summary.get, all.summary.set);
console.log(all.balance.value);`,
            output: `Prints owner, balance, summary on the first line. The second line is function undefined, because summary has a getter and no setter. The third line is 150.`,
            note: `Plural versions exist for a reason: Object.keys only reports enumerable string keys, while getOwnPropertyDescriptors reports everything the object owns.`
          }
        ]
      },
      {
        heading: `2. The writable flag`,
        paragraphs: [
          `Writable answers one question: can the value be replaced by assignment? When it is false, obj.key = something does not change the property. That is the whole job of the flag.`,
          `How the engine reacts depends on the mode. In sloppy mode the assignment is ignored without any message. In strict mode, which includes ES modules and the inside of class bodies, it throws a TypeError. This is why the same code can look fine in an old script and crash in a module.`,
          `Under the hood, assignment calls an internal operation named OrdinarySet. It finds the property, checks the writable attribute of a data property, and returns false if the check fails. Strict-mode code turns that false into a thrown error. Sloppy code ignores it.`,
          `Syntax: Object.defineProperty(obj, 'key', { value: 1, writable: false }).`
        ],
        analogy: `A printed menu board at a cafe. Customers can read it every day, but only the owner has the key that lets the letters be moved. Reading never fails; changing silently does nothing unless a manager is watching.`,
        code: `'use strict';
const ticket = {};
Object.defineProperty(ticket, 'seat', { value: 'B14', writable: false, enumerable: true });
try {
  ticket.seat = 'C02';
} catch (err) {
  console.log(err.constructor.name + ': ' + err.message);
}
console.log(ticket.seat);`,
        output: `Prints TypeError: Cannot assign to read only property 'seat' of object '#<Object>' and then B14. The seat never changed.`,
        note: `Writable false does not mean constant forever. The property can still be redefined with defineProperty if it is configurable.`,
        mistakes: [
          `Forgetting strict mode and assuming the code works because nothing crashed. The assignment was ignored, and the old value stays.`,
          `Reading the error as a bug in your assignment line. The message points at the property, but the real cause is how it was defined elsewhere, sometimes in a library.`
        ],
        subsections: [
          {
            heading: `2.1 Silent failure in sloppy mode versus strict mode`,
            paragraphs: [
              `Many bugs live in this gap. A failed write to a non-writable property returns without raising anything in sloppy mode. You only find out when the later read returns the old value.`,
              `Adding 'use strict' at the top of a file, or at the top of a function, changes the same line from a no-op into a loud error. For code you are writing today, prefer modules or strict mode so that failures announce themselves.`
            ],
            analogy: `A vending machine that either eats your coin quietly or lights up with an out-of-stock message. The second kind is far easier to live with.`,
            code: `const gate = {};
Object.defineProperty(gate, 'limit', { value: 50, writable: false });
gate.limit = 999; // sloppy mode: ignored
console.log(gate.limit);
(function () {
  'use strict';
  try {
    gate.limit = 999;
  } catch (e) {
    console.log('strict: ' + e.message);
  }
})();`,
            output: `Prints 50, then strict: Cannot assign to read only property 'limit' of object '#<Object>'.`,
            note: `Tools like linters and TypeScript compile to strict output by default. Plain script tags in a page do not.`
          },
          {
            heading: `2.2 Writable false protects the property, not the value`,
            paragraphs: [
              `If the value is an object or an array, writable false stops you from pointing the property at something else. It does nothing to stop changes inside the object that the property points at.`,
              `That distinction trips people who expect a constant. A frozen binding is not a frozen value. If you need the inside protected too, you need freeze, which comes later in this lesson.`
            ],
            analogy: `A name tag stuck to a locker. You cannot swap the tag, but anyone with the key can still rearrange the books inside the locker.`,
            code: `'use strict';
const shelf = {};
Object.defineProperty(shelf, 'labels', { value: ['fiction', 'history'], writable: false });
shelf.labels.push('travel');
console.log(shelf.labels.join(','));
try {
  shelf.labels = [];
} catch (e) {
  console.log('blocked');
}`,
            output: `Prints fiction,history,travel, then blocked. The push succeeded because the array itself is not locked.`,
            note: `Same story as const: const prevents rebinding, not mutation.`
          },
          {
            heading: `2.3 A read-only property on the prototype blocks assignment on children`,
            paragraphs: [
              `This one surprises experienced developers. When you assign to a property that does not exist on the object but exists as non-writable on its prototype, the assignment fails. The engine does not create a shadowing own property.`,
              `The workaround is to use defineProperty directly on the child. That bypasses the assignment rule and creates an own property with the flags you choose.`
            ],
            analogy: `A company handbook says the dress code cannot be edited by individual teams. A team cannot write its own version at the bottom of the page, because the handbook rule applies to everyone beneath it.`,
            code: `'use strict';
const defaults = {};
Object.defineProperty(defaults, 'currency', { value: 'USD', writable: false });
const invoice = Object.create(defaults);
try {
  invoice.currency = 'EUR';
} catch (e) {
  console.log(e.message);
}
Object.defineProperty(invoice, 'currency', { value: 'EUR', enumerable: true });
console.log(invoice.currency, Object.hasOwn(invoice, 'currency'));`,
            output: `Prints Cannot assign to read only property 'currency' of object '#<Object>', then EUR true. Assignment failed; defineProperty succeeded.`,
            note: `This is called the override mistake in the specification discussions. It is the reason some libraries avoid freezing prototypes.`
          }
        ]
      },
      {
        heading: `3. The enumerable flag`,
        paragraphs: [
          `Enumerable decides whether a property appears when you list an object. It is a visibility switch, not a security feature. A non-enumerable property can still be read, written (if writable), and found with Object.getOwnPropertyNames.`,
          `The operations that honour the flag are for...in, Object.keys, Object.values, Object.entries, JSON.stringify, object spread and Object.assign. The operations that ignore it include direct access, the in operator, Object.getOwnPropertyNames and Reflect.ownKeys.`,
          `The flag exists mostly to keep built-in methods out of your loops. If every method on Array.prototype were enumerable, a for...in over an array would print push and map along with the indexes. That is why ES5 introduced it.`,
          `Syntax: { value: 9001, enumerable: false } inside a defineProperty call.`
        ],
        analogy: `A guest list printed for the public. Some staff names are deliberately left off the printed list, yet those staff members still work in the building and can be reached directly.`,
        code: `const student = { name: 'Ishaan', marks: 88 };
Object.defineProperty(student, 'internalId', { value: 9001, enumerable: false });
console.log(Object.keys(student).join(','));
for (const key in student) console.log('key:', key);
console.log(JSON.stringify(student));
console.log(student.internalId);`,
        output: `Prints name,marks; then key: name and key: marks; then {"name":"Ishaan","marks":88}; then 9001. The hidden id never appears in lists or JSON but is still readable.`,
        note: `Non-enumerable is hiding, not protecting. Anyone can still call getOwnPropertyNames and see it.`,
        mistakes: [
          `Using enumerable false as a security boundary. Secrets stored this way are visible to any code that has the object.`,
          `Defining a helper with defineProperty and then wondering why it vanished from a copy made with spread. Spread only copies enumerable own properties.`
        ],
        subsections: [
          {
            heading: `3.1 Which operations respect enumerable`,
            paragraphs: [
              `A quick map of who sees what saves a lot of debugging. Anything that works with the visible data of an object, such as serialising or cloning, respects the flag. Anything that works with the structure of an object, such as the in operator or Reflect.ownKeys, does not.`,
              `propertyIsEnumerable is the method to ask directly. It checks only own properties and returns a boolean.`
            ],
            analogy: `A building directory in the lobby versus the fire marshal's full floor plan. The directory leaves some rooms out; the floor plan lists every room.`,
            code: `const sensor = { id: 'S-1' };
Object.defineProperty(sensor, 'calibration', { value: 0.97, enumerable: false });
console.log(Object.keys(sensor).length);
console.log(Object.getOwnPropertyNames(sensor).join(','));
console.log(JSON.stringify({ ...sensor }));
console.log(Object.assign({}, sensor).calibration);
console.log(sensor.propertyIsEnumerable('calibration'));
console.log('calibration' in sensor);`,
            output: `Prints 1, then id,calibration, then {"id":"S-1"}, then undefined, then false, then true.`,
            note: `Cloning with spread or Object.assign drops hidden properties. That is a feature when it is deliberate and a bug when it is not.`
          },
          {
            heading: `3.2 Why class methods do not show up in loops`,
            paragraphs: [
              `Methods declared inside a class body are installed on the prototype with enumerable set to false. That is why iterating over an instance with for...in prints only its own data fields.`,
              `The old function-and-prototype style behaves differently. Assigning Legacy.prototype.play = function () {} creates an ordinary enumerable property, so for...in on instances will list play. Knowing this explains a classic bug in old code.`
            ],
            analogy: `A restaurant's printed menu lists dishes but not kitchen techniques. The techniques exist and are used, but they are not part of what the customer sees.`,
            code: `class Playlist {
  constructor() { this.songs = []; }
  add(song) { this.songs.push(song); }
}
const mix = new Playlist();
for (const key in mix) console.log('enumerated:', key);
console.log(Object.getOwnPropertyDescriptor(Playlist.prototype, 'add').enumerable);
function Legacy() {}
Legacy.prototype.play = function () {};
console.log(Object.keys(Legacy.prototype).join(','));`,
            output: `Prints enumerated: songs, then false, then play. The class method is hidden, while the legacy prototype method is visible.`,
            note: `If a for...in loop over instances suddenly lists method names, someone added a method the old way, or extended a built-in prototype with plain assignment.`
          },
          {
            heading: `3.3 A helper for hidden metadata`,
            paragraphs: [
              `A small function that defines a non-enumerable, writable, configurable property is a handy way to attach bookkeeping to an object without polluting its JSON or its loops. Audit trails, internal caches and debug labels fit well.`,
              `Keep writable and configurable true in this helper. The aim is hiding, not locking, and you will usually want to update the field later.`
            ],
            analogy: `Sticky notes on the back of a printed form. They help the clerk but never get sent along when the form is faxed.`,
            code: `function hide(obj, key, value) {
  return Object.defineProperty(obj, key, {
    value,
    enumerable: false,
    writable: true,
    configurable: true
  });
}
const order = { id: 77, total: 40 };
hide(order, '_audit', ['created']);
order._audit.push('paid');
console.log(JSON.stringify(order));
console.log(order._audit.join('>'));`,
            output: `Prints {"id":77,"total":40} and then created>paid. The audit trail is updated but never serialised.`,
            note: `For truly private state, prefer a class private field or a WeakMap. Hidden properties are still reachable.`
          }
        ]
      },
      {
        heading: `4. The configurable flag`,
        paragraphs: [
          `Configurable is the meta flag. When it is false, the property cannot be deleted, and its descriptor cannot be changed in most ways. You cannot switch enumerable, you cannot convert between data and accessor property, and you cannot turn writable from false to true.`,
          `There are two small exceptions. If the property is writable, you can still change its value, and you can still flip writable from true to false. That second change is allowed because it only restricts the property further.`,
          `Think of configurable false as a one-way door. You may walk further into the room, but you cannot go back out. The specification calls the check ValidateAndApplyPropertyDescriptor, and it returns false for any change that would loosen a non-configurable property. defineProperty converts that false into the TypeError you see: Cannot redefine property.`,
          `Syntax: { configurable: false } in a descriptor, or simply leave configurable out when defining.`
        ],
        analogy: `Concrete versus clay. While the clay is soft you can reshape or remove it. Once it sets into concrete you can still paint it, maybe, but you cannot reshape it.`,
        code: `'use strict';
const settings = {};
Object.defineProperty(settings, 'theme', { value: 'dark', configurable: false, writable: true });
try {
  delete settings.theme;
} catch (e) {
  console.log(e.message);
}
try {
  Object.defineProperty(settings, 'theme', { enumerable: true });
} catch (e) {
  console.log(e.message);
}
settings.theme = 'light';
console.log(settings.theme);`,
        output: `Prints Cannot delete property 'theme' of #<Object>, then Cannot redefine property: theme, then light. The value could still change because writable stayed true.`,
        note: `A non-configurable property can never become configurable again. There is no undo.`,
        mistakes: [
          `Marking a property non-configurable early and then needing to rename or convert it into an accessor. You are stuck and have to create a new object.`,
          `Assuming delete returns false in strict mode. In strict mode deleting a non-configurable property throws a TypeError instead.`
        ],
        subsections: [
          {
            heading: `4.1 The one-way door in practice`,
            paragraphs: [
              `Tightening is allowed, loosening is not. With configurable false and writable true you can still set writable to false. After that the property is permanently read-only.`,
              `This gives you a legitimate pattern: keep a field editable during setup, then lock it with a single defineProperty call once the object is ready.`
            ],
            analogy: `A form that is editable until you press Submit. After submission it becomes read-only, and no button brings the editing back.`,
            code: `const rate = {};
Object.defineProperty(rate, 'tax', { value: 0.18, writable: true, configurable: false });
Object.defineProperty(rate, 'tax', { writable: false });
console.log(Object.getOwnPropertyDescriptor(rate, 'tax').writable);
try {
  Object.defineProperty(rate, 'tax', { writable: true });
} catch (e) {
  console.log(e.message);
}`,
            output: `Prints false, then Cannot redefine property: tax.`,
            note: `Redefining with exactly the same values is always allowed, which is why some libraries call defineProperty twice without errors.`
          },
          {
            heading: `4.2 Partial descriptors on existing properties`,
            paragraphs: [
              `When you call defineProperty on a property that already exists, only the fields you pass change. Everything else keeps its current value. That is different from defining a new property, where omitted fields default to false.`,
              `This makes small targeted edits easy, for example hiding an existing property by passing only enumerable: false.`
            ],
            analogy: `Editing one cell in a spreadsheet versus creating a brand new row. The edit leaves the rest of the row alone; the new row starts empty.`,
            code: `const profile = { nickname: 'sky' };
Object.defineProperty(profile, 'nickname', { enumerable: false });
console.log(JSON.stringify(Object.getOwnPropertyDescriptor(profile, 'nickname')));
Object.defineProperty(profile, 'handle', { enumerable: true });
console.log(JSON.stringify(Object.getOwnPropertyDescriptor(profile, 'handle')));`,
            output: `Prints {"value":"sky","writable":true,"enumerable":false,"configurable":true}, then {"writable":false,"enumerable":true,"configurable":false}. The second line has no value key because the value is undefined and JSON drops it.`,
            note: `Check whether the property exists before you reason about defaults. The same call behaves differently for existing and new keys.`
          },
          {
            heading: `4.3 Built-in properties you cannot remove`,
            paragraphs: [
              `The language itself uses these flags. Math.PI is non-writable, non-enumerable and non-configurable. An array's length is writable but not configurable, which explains why you can set it but cannot delete it.`,
              `Looking at built-ins with getOwnPropertyDescriptor is a pleasant way to learn the conventions. Most built-in methods are writable and configurable but not enumerable.`
            ],
            analogy: `Load-bearing walls in a house. You can paint them, but you cannot knock them down, and the blueprint says so.`,
            code: `console.log(JSON.stringify(Object.getOwnPropertyDescriptor(Math, 'PI')));
const queue = ['a', 'b', 'c'];
console.log(JSON.stringify(Object.getOwnPropertyDescriptor(queue, 'length')));
(function () {
  'use strict';
  try {
    delete queue.length;
  } catch (e) {
    console.log(e.message);
  }
})();`,
            output: `Prints {"value":3.141592653589793,"writable":false,"enumerable":false,"configurable":false}, then {"value":3,"writable":true,"enumerable":false,"configurable":false}, then Cannot delete property 'length' of [object Array].`,
            note: `You can use queue.length = 0 to empty an array. You just cannot delete the property.`
          }
        ]
      },
      {
        heading: `5. freeze, seal and preventExtensions`,
        paragraphs: [
          `Setting flags one property at a time is tedious. Three built-in functions apply a package of restrictions to a whole object. Object.preventExtensions stops new properties from being added. Object.seal does that and also marks every existing property non-configurable. Object.freeze does all of that and additionally marks every data property non-writable.`,
          `Each level includes the one before it. The checking functions Object.isExtensible, Object.isSealed and Object.isFrozen report the current state. All three functions return the same object they were given, they work in place, and none of them can be reversed.`,
          `Freezing is shallow. Nested objects remain fully mutable unless you freeze them as well. Frozen objects also can no longer have their prototype changed, because the object is non-extensible.`,
          `Performance note: modern engines optimise frozen objects reasonably well, but freezing very large structures repeatedly is wasted work. Freeze at the boundary where data is created, not on every function call.`
        ],
        analogy: `Three levels of museum protection. Preventing extension is a rule that no new items may be added to a display case. Sealing also glues the existing items in place so none can be removed. Freezing adds a glass cover so nobody can even touch them.`,
        code: `'use strict';
const lockedCart = Object.freeze({ items: ['pen'], coupon: null });
try { lockedCart.coupon = 'SAVE5'; } catch (e) { console.log(e.message); }
try { lockedCart.owner = 'Dev'; } catch (e) { console.log(e.message); }
try { delete lockedCart.items; } catch (e) { console.log(e.message); }
lockedCart.items.push('notebook');
console.log(lockedCart.items.length, Object.isFrozen(lockedCart));`,
        output: `Prints Cannot assign to read only property 'coupon' of object '#<Object>', Cannot add property owner, object is not extensible, Cannot delete property 'items' of #<Object>, and finally 2 true. The array inside is still mutable.`,
        note: `Object.freeze on an array makes push throw, because push needs to add an index.`,
        mistakes: [
          `Believing a frozen object is deeply immutable. Only the top-level properties are locked.`,
          `Trying to unfreeze an object. There is no such function; you must create a copy instead.`,
          `Freezing objects that your own code later tries to update, and then catching the TypeError in production instead of fixing the design.`
        ],
        subsections: [
          {
            heading: `5.1 Comparing the three levels side by side`,
            paragraphs: [
              `A probe function that tries to add, edit and delete shows the difference clearly. It reports which operations succeeded.`,
              `preventExtensions allows edit and delete. seal allows edit only. freeze allows nothing. Learn this table and you will rarely need to look it up again.`
            ],
            analogy: `Three kinds of notice boards: one where you may not pin new notices, one where you may not pin or remove notices, and one behind glass.`,
            code: `function probe(obj) {
  'use strict';
  const result = [];
  try { obj.added = 1; result.push('add'); } catch { /* blocked */ }
  try { obj.stock = 0; result.push('edit'); } catch { /* blocked */ }
  try { delete obj.stock; result.push('delete'); } catch { /* blocked */ }
  return result.join(',') || 'none';
}
console.log('preventExtensions:', probe(Object.preventExtensions({ stock: 5 })));
console.log('seal:', probe(Object.seal({ stock: 5 })));
console.log('freeze:', probe(Object.freeze({ stock: 5 })));`,
            output: `Prints preventExtensions: edit,delete, then seal: edit, then freeze: none.`,
            note: `Notice that in sloppy mode none of these blocked operations would throw; the result list would still be accurate only if you check values afterwards.`
          },
          {
            heading: `5.2 A deep freeze helper`,
            paragraphs: [
              `To lock nested data you need recursion. The helper below freezes the object, then walks over every own key, including symbols, and freezes each object-like value. Checking isFrozen first prevents infinite loops on cyclic structures.`,
              `One catch: reading value[key] triggers getters. For objects with expensive or side-effecting accessors, read the descriptor instead of the value.`
            ],
            analogy: `Sealing a box of boxes. Closing only the outer box leaves the inner boxes open; you need to go through and close each one.`,
            code: `function deepFreeze(value) {
  if (value === null || typeof value !== 'object' || Object.isFrozen(value)) return value;
  Object.freeze(value);
  for (const key of Reflect.ownKeys(value)) deepFreeze(value[key]);
  return value;
}
const plan = deepFreeze({ name: 'Pro', limits: { seats: 5, regions: ['eu', 'us'] } });
console.log(Object.isFrozen(plan.limits.regions));
try {
  plan.limits.regions.push('asia');
} catch (e) {
  console.log(e.constructor.name);
}`,
            output: `Prints true, then TypeError. The push on a frozen array throws even in sloppy mode.`,
            note: `Deep freezing a huge configuration object once at startup is fine. Doing it in a hot loop is not.`
          },
          {
            heading: `5.3 Edge cases worth remembering`,
            paragraphs: [
              `An empty non-extensible object counts as both frozen and sealed, because there is nothing left that could be changed. Calling freeze on a primitive simply returns the primitive in modern engines.`,
              `Non-extensible objects also refuse prototype changes. Object.setPrototypeOf throws a TypeError for them, which catches people who freeze early and then try to adjust inheritance.`
            ],
            analogy: `A room with nothing in it and a locked door has nothing to steal, so it counts as fully secured.`,
            code: `const lockedRoom = Object.preventExtensions({});
console.log(Object.isFrozen(lockedRoom), Object.isSealed(lockedRoom));
console.log(Object.freeze(42));
const sealedDesk = Object.seal({ seats: 4 });
try {
  Object.setPrototypeOf(sealedDesk, { extra: true });
} catch (e) {
  console.log(e.message);
}`,
            output: `Prints true true, then 42, then #<Object> is not extensible.`,
            note: `Setting the prototype is an operation on the object itself, so extensibility rules apply to it.`
          }
        ]
      },
      {
        heading: `6. Defining and copying many properties at once`,
        paragraphs: [
          `Object.defineProperties takes an object and a map of descriptors, and applies them all. Object.create accepts the same map as its second argument. Both are shorthand for repeated defineProperty calls and keep the setup of a configured object in one place.`,
          `Copying configured objects is where a lot of subtle bugs live. Object spread and Object.assign copy values only. A getter is read and its result is copied as a plain value; a hidden property is dropped; a read-only property becomes writable in the copy.`,
          `The faithful alternative is to feed Object.getOwnPropertyDescriptors into defineProperties or Object.create. The flags and the accessors both move across.`,
          `Reflect.defineProperty does the same job as Object.defineProperty but returns true or false instead of throwing, which is handy inside libraries that want to handle failure themselves.`
        ],
        analogy: `Photocopying a document versus duplicating the original file with all its permissions. The photocopy has the words but none of the editing rules.`,
        code: `const vehicle = Object.defineProperties({}, {
  plate: { value: 'KA-05-1234', enumerable: true },
  mileage: { value: 12000, writable: true, enumerable: true },
  _internalCode: { value: 'x9', enumerable: false }
});
console.log(Object.keys(vehicle).join(','));
vehicle.mileage += 250;
console.log(vehicle.mileage);
console.log(Object.getOwnPropertyNames(vehicle).join(','));`,
        output: `Prints plate,mileage, then 12250, then plate,mileage,_internalCode.`,
        note: `The descriptors map is read once. Later changes to it do not affect the object.`,
        mistakes: [
          `Using spread to clone an object that has getters and expecting the getters to survive. They become frozen snapshots of whatever they returned.`,
          `Passing a descriptor map where values are written as plain values instead of descriptor objects. The engine throws Property description must be an object.`
        ],
        subsections: [
          {
            heading: `6.1 Cloning with descriptors instead of spread`,
            paragraphs: [
              `The difference shows up as soon as the copy is modified. A spread copy contains a frozen number where the getter used to be. A descriptor copy still computes from its own base.`,
              `Use this approach whenever you clone objects that were built with accessors or special flags, such as mixins.`
            ],
            analogy: `Copying a recipe card versus copying the recipe plus the scaling formula. Only the second lets you change the serving size later.`,
            code: `const source = {
  base: 10,
  get doubled() { return this.base * 2; }
};
const spreadCopy = { ...source };
const faithfulCopy = Object.defineProperties({}, Object.getOwnPropertyDescriptors(source));
spreadCopy.base = 7;
faithfulCopy.base = 7;
console.log(spreadCopy.doubled, faithfulCopy.doubled);
console.log(typeof Object.getOwnPropertyDescriptor(spreadCopy, 'doubled').get);
console.log(typeof Object.getOwnPropertyDescriptor(faithfulCopy, 'doubled').get);`,
            output: `Prints 20 14, then undefined, then function. The spread copy kept the old computed number; the faithful copy recomputes.`,
            note: `Descriptor copying is shallow too. Nested objects are shared between source and copy.`
          },
          {
            heading: `6.2 Object.create with a descriptor map`,
            paragraphs: [
              `Object.create(proto, descriptors) builds an object with a chosen prototype and fully specified properties in one expression. It is a clean way to create a configured instance without a constructor.`,
              `Remember the same defaults apply: flags you do not mention are false, so omit writable only when you really want read-only.`
            ],
            analogy: `Ordering a custom desk from a catalogue with a base model and a list of options, instead of buying the base model and drilling holes yourself.`,
            code: `const baseTemplate = { greet() { return 'hello ' + this.name; } };
const clerk = Object.create(baseTemplate, {
  name: { value: 'Tara', enumerable: true },
  badge: { value: 4, writable: true }
});
console.log(clerk.greet());
console.log(Object.keys(clerk).join(','));
console.log(Object.getPrototypeOf(clerk) === baseTemplate);`,
            output: `Prints hello Tara, then name, then true. The badge exists but is hidden from keys because enumerable defaulted to false.`,
            note: `Object.create(null, {...}) gives you a dictionary-like object with no inherited properties at all.`
          },
          {
            heading: `6.3 Reflect.defineProperty returns a boolean`,
            paragraphs: [
              `Object.defineProperty throws when the change is not allowed. Reflect.defineProperty reports the same situation as false. Library code that probes whether a property can be defined often prefers the second form.`,
              `Redefining a frozen property with the same value is permitted and returns true, which is another small detail worth knowing.`
            ],
            analogy: `Asking permission with a yes or no answer, rather than doing the thing and getting shouted at when it is not allowed.`,
            code: `const frozenFee = Object.freeze({ fee: 5 });
console.log(Reflect.defineProperty(frozenFee, 'fee', { value: 9 }));
console.log(Reflect.defineProperty(frozenFee, 'fee', { value: 5 }));
try {
  Object.defineProperty(frozenFee, 'fee', { value: 9 });
} catch (e) {
  console.log(e.message);
}`,
            output: `Prints false, then true, then Cannot redefine property: fee.`,
            note: `Proxy traps for defineProperty must also return a boolean, so Reflect fits naturally there.`
          }
        ]
      }
    ],
    challenge: `Write a function lockProfile(user) that takes a plain object with id and email, makes id read-only and visible, makes email editable but hidden from JSON.stringify, and prevents new properties from being added. Return the object and test each rule.`,
    solution: `'use strict';
function lockProfile(user) {
  Object.defineProperty(user, 'id', { writable: false, configurable: false });
  Object.defineProperty(user, 'email', { enumerable: false });
  return Object.preventExtensions(user);
}
const user = lockProfile({ id: 12, email: 'a@b.io' });
user.email = 'new@b.io';
console.log(JSON.stringify(user), user.email);
try { user.id = 99; } catch (e) { console.log(e.message); }
try { user.role = 'admin'; } catch (e) { console.log(e.message); }
// Output:
// {"id":12} new@b.io
// Cannot assign to read only property 'id' of object '#<Object>'
// Cannot add property role, object is not extensible`,
    miniProject: {
      title: `Ledger entry factory`,
      description: [
        `Build a small factory that creates ledger entries for a bookkeeping tool. Each entry has a read-only id, an amount that can be corrected, and a hidden audit trail. After creation the entry is sealed so no fields can be added or removed.`,
        `The program then tries three forbidden operations and prints the exact error messages, followed by the serialised entry, which must not include the audit trail.`
      ],
      code: `'use strict';
function createEntry(id, amount) {
  const entry = {};
  Object.defineProperties(entry, {
    id: { value: id, enumerable: true },
    amount: { value: amount, writable: true, enumerable: true },
    audit: { value: [], enumerable: false }
  });
  return Object.seal(entry);
}
const entry = createEntry('TX-1', 120);
entry.amount = 150;
entry.audit.push('amount edited');
const attempts = [
  () => { entry.id = 'TX-2'; },
  () => { entry.note = 'late'; },
  () => { delete entry.amount; }
];
for (const attempt of attempts) {
  try { attempt(); } catch (e) { console.log(e.message); }
}
console.log(JSON.stringify(entry));
console.log(entry.audit.join(';'));
console.log(Object.isSealed(entry), Object.isFrozen(entry));`,
      output: `Cannot assign to read only property 'id' of object '#<Object>'
Cannot add property note, object is not extensible
Cannot delete property 'amount' of #<Object>
{"id":"TX-1","amount":150}
amount edited
true false`
    },
    commonMistakes: [
      `Assuming defineProperty defaults match assignment defaults. They do not: omitted flags are false.`,
      `Forgetting that sloppy mode hides failures. A write that was ignored looks exactly like a write that worked until you read the value back.`,
      `Treating Object.freeze as deep. Nested objects and arrays stay mutable unless you freeze them too.`,
      `Using non-enumerable as a privacy feature. getOwnPropertyNames and Reflect.ownKeys reveal everything.`,
      `Cloning configured objects with spread and losing getters, hidden fields and read-only flags.`,
      `Making a property non-configurable too early and then being unable to redefine or delete it.`,
      `Assigning to a child property that is read-only on the prototype, then being surprised that no own property appears.`
    ],
    bestPractices: [
      `Run in strict mode, preferably through ES modules, so that illegal writes throw instead of vanishing.`,
      `Use plain assignment for ordinary data and reserve defineProperty for properties that need special rules.`,
      `Freeze shared constants once, at creation, and treat updates as creating new objects.`,
      `Prefer class private fields or closures for real privacy, and enumerable false only for tidy output.`,
      `Copy configured objects with getOwnPropertyDescriptors when accessors or flags matter.`,
      `Read the current descriptor with getOwnPropertyDescriptor when debugging a read-only mystery before changing code.`,
      `Document why a property is locked, because the error message will not explain it to the next developer.`
    ],
    prerequisites: [
      `You should be comfortable creating objects with literal syntax and reading and writing properties with dot and bracket notation.`,
      `You should know what the difference between strict mode and sloppy mode is at a basic level, and have seen the use strict directive.`,
      `A passing familiarity with the prototype chain helps for the sections on inherited read-only properties.`
    ],
    summary: [
      `Every own property has a descriptor with value, writable, enumerable and configurable, and you can read it with getOwnPropertyDescriptor.`,
      `Assignment creates fully permissive properties; defineProperty creates fully restrictive ones unless you say otherwise.`,
      `Writable false blocks reassignment, and in strict mode the failure is a TypeError rather than silence.`,
      `Enumerable false hides a property from keys, loops, JSON and spread, but not from direct access.`,
      `Configurable false is a one-way door: no delete, no redefine, except tightening writable.`,
      `preventExtensions, seal and freeze are nested levels of lockdown, and all are shallow and irreversible.`,
      `Faithful copying needs getOwnPropertyDescriptors, not spread.`
    ],
    reviewQuestions: [
      {
        question: `What is the difference between Object.seal and Object.freeze?`,
        answer: `Seal prevents adding and removing properties and marks every existing property non-configurable, but existing values can still be changed. Freeze does everything seal does and additionally makes data properties non-writable, so values cannot change either.`,
        code: `const a = Object.seal({ n: 1 });
a.n = 2;
console.log(a.n); // 2
const b = Object.freeze({ n: 1 });
b.n = 2;
console.log(b.n); // 1 (silently ignored in sloppy mode)`
      },
      {
        question: `Why does Object.defineProperty(obj, 'x', { value: 1 }) create a property that cannot be changed or listed?`,
        answer: `Because defineProperty defaults all omitted flags to false for new properties. The property is non-writable, non-enumerable and non-configurable, so it appears read-only, hidden from Object.keys, and undeletable.`
      },
      {
        question: `How do you make a deep clone that keeps getters and read-only flags?`,
        answer: `Spread and Object.assign drop that information. Use Object.defineProperties with Object.getOwnPropertyDescriptors for a shallow faithful copy, and recurse for nested objects, or use structuredClone only when you accept that accessors and flags are lost.`,
        code: `const copy = Object.defineProperties({}, Object.getOwnPropertyDescriptors({ get x() { return 1; } }));
console.log(copy.x);
// 1`
      },
      {
        question: `A property assignment does nothing and throws no error. What are the likely causes?`,
        answer: `The code is running in sloppy mode and the property is either non-writable, a getter-only accessor, or the object is frozen or non-extensible. Switch on strict mode to get a TypeError with a message that names the reason.`
      }
    ],
    faq: [
      {
        question: `What does Cannot assign to read only property mean in JavaScript?`,
        answer: `It means you tried to assign to a property whose writable flag is false, or to a property on a frozen object, while running in strict mode. Check its descriptor with Object.getOwnPropertyDescriptor to see how it was defined.`
      },
      {
        question: `How do I make a JavaScript object property read-only?`,
        answer: `Define it with Object.defineProperty and writable set to false, or freeze the whole object with Object.freeze. For a single property, defineProperty is the precise tool.`,
        code: `const o = {};
Object.defineProperty(o, 'id', { value: 1, enumerable: true });
console.log(o.id); // 1`
      },
      {
        question: `Does Object.freeze work on nested objects?`,
        answer: `No. It only freezes the top-level properties. To protect nested data you need a recursive helper such as a deepFreeze function, which freezes every object-like value it finds.`
      },
      {
        question: `What is the difference between enumerable and configurable?`,
        answer: `Enumerable controls whether the property shows up in keys, loops and JSON. Configurable controls whether it can be deleted or have its descriptor changed. The two flags are independent.`
      }
    ],
    metaTitle: `JavaScript Property Flags and Descriptors | Learnbyte`,
    metaDescription: `Understand JavaScript property flags and descriptors: writable, enumerable, configurable, defineProperty, freeze and seal, with strict-mode errors and examples.`,
    keywords: [`javascript property flags`, `property descriptors`, `Object.defineProperty`, `Object.freeze`, `writable enumerable configurable`, `getOwnPropertyDescriptor`, `Object.seal`],
    level: `intermediate`,
    readTime: 20,
    furtherReading: [
      { label: `MDN: Object.defineProperty()`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/defineProperty` },
      { label: `MDN: Object.getOwnPropertyDescriptor()`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/getOwnPropertyDescriptor` },
      { label: `MDN: Object.freeze()`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/freeze` },
      { label: `ECMAScript specification: Property attributes`, url: `https://tc39.es/ecma262/` }
    ],
    related: [
      { label: `Object properties configuration overview`, path: `/javascript/v1/configuration` },
      { label: `Property getters and setters`, path: `/javascript/v1/configuration/getters-and-setters` },
      { label: `Object basics`, path: `/javascript/v1/objects/basics-objects` },
      { label: `Prototype methods`, path: `/javascript/v1/prototypes/prototype-methods` }
    ]
  },
  'getters-and-setters': {
    title: `JavaScript Getters and Setters: Accessor Properties`,
    subtitle: `Make properties that compute, validate and react, while callers keep using plain dot syntax.`,
    introduction: [
      `A shopping cart object stores its items. The total is not something you want to store, because it goes stale the moment someone adds a pen. You could write a getTotal() method, but then every caller has to remember the parentheses, and the code reads like a chore. JavaScript getters and setters solve this: the property looks like data from the outside and runs a function on the inside.`,
      `Accessor properties are also how you validate input at the moment it arrives. A setter can reject a negative price or clamp a temperature before the bad value is ever stored. And because the syntax stays the same, you can start with a plain field and upgrade it later without touching a single caller.`,
      `This lesson walks from the simple get and set keywords up to lazy values, class accessors, private backing fields and the compatibility patterns that keep old code working.`
    ],
    sections: [
      {
        heading: `1. Getters and setters basics`,
        paragraphs: [
          `An accessor property is a property whose value is produced by a function. You declare it in an object literal with the get keyword for reading and the set keyword for writing. From the outside you use it like any other property: cart.total, cart.total = 5. No parentheses.`,
          `A getter takes no arguments and returns the value. A setter takes exactly one argument, the value being assigned, and returns nothing useful. Either one may exist without the other, and each choice has consequences we cover in the subsections.`,
          `Internally, the engine stores such a property with a get function and a set function instead of a value and writable flag. When you read the property it calls get with this set to the object you read from. When you assign, it calls set with the assigned value.`,
          `Syntax: { get name() { ... }, set name(value) { ... } }.`
        ],
        analogy: `A restaurant bill. You do not store the total on the table; the till adds it up whenever you ask. Ask twice after ordering dessert and you get two different answers, both correct.`,
        code: `const cart = {
  items: [{ name: 'pen', price: 3, qty: 4 }, { name: 'ink', price: 12, qty: 1 }],
  get total() {
    return this.items.reduce((sum, i) => sum + i.price * i.qty, 0);
  }
};
console.log(cart.total);
cart.items.push({ name: 'pad', price: 5, qty: 2 });
console.log(cart.total);`,
        output: `Prints 24, then 34. The total is recomputed on every read, so it always matches the items.`,
        note: `A getter runs every time. If the calculation is expensive and the inputs rarely change, look at the lazy caching subsection later.`,
        mistakes: [
          `Writing cart.total() with parentheses. The getter returns a number, and calling a number throws TypeError: cart.total is not a function.`,
          `Giving a getter parameters. They are never passed, so the function sees undefined.`
        ],
        subsections: [
          {
            heading: `1.1 A getter without a setter is read-only`,
            paragraphs: [
              `When you define only get, the property can be read but not assigned. In sloppy mode an assignment is silently ignored; in strict mode it throws a TypeError that says the property has only a getter.`,
              `That makes a getter-only property a neat way to publish derived data that nobody should overwrite, such as a formatted label or a count.`
            ],
            analogy: `A fuel gauge in a car. You can read it, but turning the needle by hand does not add petrol.`,
            code: `'use strict';
const wallet = { coins: 40, get display() { return this.coins + ' coins'; } };
try {
  wallet.display = 'rich';
} catch (e) {
  console.log(e.message);
}
console.log(wallet.display);`,
            output: `Prints Cannot set property display of #<Object> which has only a getter, then 40 coins.`,
            note: `Modules and class bodies are strict, so this error shows up there even when your top-level script stays silent.`
          },
          {
            heading: `1.2 Setters that validate`,
            paragraphs: [
              `A setter lets you check and normalise a value on the way in. Throw for values that make no sense, clamp the ones that are merely out of range, and store the clean result.`,
              `The setter needs somewhere to put the value, which is why you see names like _target. The next sections look at better homes for that value.`
            ],
            analogy: `A reception desk that checks your ID before it writes your name in the visitor book. Bad entries never reach the book.`,
            code: `const thermostat = {
  _target: 20,
  get target() { return this._target; },
  set target(value) {
    if (typeof value !== 'number' || Number.isNaN(value)) {
      throw new TypeError('target must be a number');
    }
    this._target = Math.min(30, Math.max(10, value));
  }
};
thermostat.target = 45;
console.log(thermostat.target);
try {
  thermostat.target = 'warm';
} catch (e) {
  console.log(e.message);
}`,
            output: `Prints 30, because 45 was clamped to the maximum, then target must be a number.`,
            note: `Throwing inside a setter is normal. Callers can catch it with ordinary try and catch around the assignment.`
          },
          {
            heading: `1.3 A setter without a getter`,
            paragraphs: [
              `Defining only set gives you a write-only property. Reads return undefined, because there is no getter to call. It is rare, but useful for entry points that feed data into the object, such as a log message sink.`,
              `If you see undefined from a property that clearly has a value somewhere, check whether the getter was forgotten.`
            ],
            analogy: `A suggestion box with a slot. You can put notes in, but the slot does not hand them back to you.`,
            code: `const logger = {
  entries: [],
  set message(text) { this.entries.push(text.trim()); }
};
logger.message = '  boot ok ';
logger.message = 'disk full';
console.log(logger.entries.join('|'));
console.log(logger.message);`,
            output: `Prints boot ok|disk full, then undefined.`,
            note: `Setters are always called with this bound to the object, so they can reach other properties freely.`
          }
        ]
      },
      {
        heading: `2. Accessor descriptors and how they work internally`,
        paragraphs: [
          `The get and set syntax in a literal is only one way to make an accessor. The general way is Object.defineProperty with a descriptor containing get and set functions. The two produce the same kind of property.`,
          `An accessor descriptor has four fields: get, set, enumerable and configurable. It has no value and no writable. A property is either a data property or an accessor property. You cannot mix both kinds of field in a single descriptor.`,
          `Accessors created in a literal are enumerable and configurable. Accessors in a class body are configurable but not enumerable, and they live on the prototype. With defineProperty, any flag you leave out is false, as in the previous lesson.`,
          `On a read, the engine looks up the property along the prototype chain. If it finds an accessor, it calls the getter with the original object as this, not the object where the accessor happened to be found. That detail makes inherited accessors work.`
        ],
        analogy: `Two kinds of cupboards. One holds an object on a shelf. The other holds a note saying who to call when you ask for the object. The cupboard looks the same from the front.`,
        code: `const gauge = { level: 0.5 };
Object.defineProperty(gauge, 'percent', {
  get() { return Math.round(this.level * 100) + '%'; },
  set(p) { this.level = parseFloat(p) / 100; },
  enumerable: true,
  configurable: true
});
gauge.percent = '80%';
console.log(gauge.level, gauge.percent);
console.log(Object.keys(gauge).join(','));`,
        output: `Prints 0.8 80%, then level,percent.`,
        note: `Make accessors enumerable only when you want them in JSON and loops. Remember that JSON.stringify calls the getter.`,
        mistakes: [
          `Mixing a getter with value or writable in one descriptor. The engine throws a TypeError: Invalid property descriptor. Cannot both specify accessors and a value or writable attribute.`,
          `Forgetting that defineProperty defaults to non-configurable, then trying to redefine the accessor later.`
        ],
        subsections: [
          {
            heading: `2.1 Telling data and accessor descriptors apart`,
            paragraphs: [
              `Reading a descriptor tells you which kind you have. Data descriptors contain value and writable. Accessor descriptors contain get and set, even when one of them is undefined.`,
              `Frameworks that copy objects use this check to decide whether to copy a value or the functions.`
            ],
            analogy: `A parcel either contains the item or a slip saying where to collect it. Never both.`,
            code: `try {
  Object.defineProperty({}, 'x', { get() { return 1; }, value: 2 });
} catch (e) {
  console.log(e.constructor.name);
}
const d = Object.getOwnPropertyDescriptor({ get a() { return 1; } }, 'a');
console.log(Object.keys(d).join(','));`,
            output: `Prints TypeError, then get,set,enumerable,configurable.`,
            note: `The full message continues with the descriptor object, which differs between engines. Match on the error type, not the exact text.`
          },
          {
            heading: `2.2 Accessors are inherited, with this from the receiver`,
            paragraphs: [
              `An accessor defined on a prototype works for every object that inherits from it. When it runs, this is the object you started the lookup on, which is why a shared getter can compute from per-object data.`,
              `Assignment is subtler. If the inherited accessor has no setter, assigning to the child does not create a shadowing property; it is ignored or throws.`
            ],
            analogy: `A company-wide formula in a shared spreadsheet template. Each team enters its own numbers and the formula returns its own result.`,
            code: `const baseShape = {
  get area() { return this.w * this.h; }
};
const poster = Object.create(baseShape);
poster.w = 4;
poster.h = 5;
console.log(poster.area);
console.log(Object.hasOwn(poster, 'area'), 'area' in poster);
poster.area = 99; // sloppy mode: ignored
console.log(poster.area);`,
            output: `Prints 20, then false true, then 20 again. The assignment changed nothing.`,
            note: `This is the accessor cousin of the read-only inheritance trap from the flags lesson.`
          }
        ]
      },
      {
        heading: `3. Accessors in everyday patterns`,
        paragraphs: [
          `Now that the mechanism is clear, here are the patterns you will use most. Derived values keep related data consistent without duplicating it. Two-way accessors let you read and write the same concept in two shapes, such as a full name and its parts. Lazy getters delay expensive work until somebody asks.`,
          `Classes make accessors natural. You write get and set inside the class body, and the properties live on the prototype, shared by every instance and hidden from Object.keys.`,
          `Each accessor adds a function call to every access. Engines inline simple getters well, but you should avoid heavy work, network calls or side effects inside them. A property read is expected to be cheap and repeatable.`
        ],
        analogy: `A contact card that shows a full name. Typing a new full name updates the first and last name fields; editing the first name changes the full name displayed. One truth, two views.`,
        code: `const author = {
  first: 'Nora',
  last: 'Quill',
  get fullName() { return this.first + ' ' + this.last; },
  set fullName(value) {
    const [first, ...rest] = value.trim().split(/\\s+/);
    this.first = first;
    this.last = rest.join(' ');
  }
};
author.fullName = 'Ada  Lovelace Byron';
console.log(author.first, '|', author.last);
console.log(author.fullName);`,
        output: `Prints Ada | Lovelace Byron, then Ada Lovelace Byron.`,
        note: `Splitting names is full of exceptions in real life. Treat this as a teaching shape, not an internationalisation solution.`,
        mistakes: [
          `Doing slow or side-effecting work in a getter. Debuggers and loggers read properties too, and they will trigger it.`,
          `Making a getter return a new array every time and then comparing results with ===. Each read gives a different object.`
        ],
        subsections: [
          {
            heading: `3.1 Accessors in classes`,
            paragraphs: [
              `Inside a class, get and set define accessors on the prototype. Pair them with a private field using the hash syntax so the stored value is reachable only through the accessor.`,
              `Because the accessor lives on the prototype, Object.keys of an instance does not include it, and JSON.stringify skips it. That is a common surprise.`
            ],
            analogy: `A post office counter. Everything goes in and out through the clerk; the sorting room behind it is private.`,
            code: `class Parcel {
  #grams = 0;
  get kilos() { return this.#grams / 1000; }
  set kilos(k) {
    if (k < 0) throw new RangeError('weight cannot be negative');
    this.#grams = Math.round(k * 1000);
  }
}
const p = new Parcel();
p.kilos = 2.5;
console.log(p.kilos, Object.keys(p).length);
try {
  p.kilos = -1;
} catch (e) {
  console.log(e.name + ': ' + e.message);
}
console.log(Object.getOwnPropertyDescriptor(Parcel.prototype, 'kilos').enumerable);`,
            output: `Prints 2.5 0, then RangeError: weight cannot be negative, then false.`,
            note: `If you need accessors in JSON output, add a toJSON method that returns them explicitly.`
          },
          {
            heading: `3.2 Lazy getters that replace themselves`,
            paragraphs: [
              `A lazy getter computes a value on first access, then redefines itself as an ordinary data property holding the result. Later reads skip the function altogether.`,
              `It works because accessors created in a literal are configurable, so the getter may call defineProperty on the very property it belongs to.`
            ],
            analogy: `Cooking a big batch the first time somebody orders it, then serving from the pot afterwards.`,
            code: `const report = {
  rows: [3, 8, 1],
  get stats() {
    console.log('computing...');
    const value = { max: Math.max(...this.rows), count: this.rows.length };
    Object.defineProperty(this, 'stats', { value, enumerable: true });
    return value;
  }
};
console.log(report.stats.max);
console.log(report.stats.count);`,
            output: `Prints computing..., then 8, then 3. The message appears only once because the second read finds a plain value.`,
            note: `The cached value never updates. Use this only for data that will not change after the first read.`
          },
          {
            heading: `3.3 Change notification through a setter`,
            paragraphs: [
              `A setter is the one place all writes pass through, so it is a natural spot to notify listeners. The helper below wraps an existing property in an accessor backed by a closure variable and calls a callback on each change.`,
              `This is the same idea some UI libraries used before Proxy existed.`
            ],
            analogy: `A doorbell that rings every time someone leaves a parcel, rather than the postman hoping you notice.`,
            code: `function observable(target, key, onChange) {
  let current = target[key];
  Object.defineProperty(target, key, {
    get() { return current; },
    set(next) {
      const prev = current;
      current = next;
      onChange(key, prev, next);
    },
    enumerable: true,
    configurable: true
  });
  return target;
}
const seat = observable({ row: 'A' }, 'row', (k, a, b) => console.log(k + ': ' + a + ' -> ' + b));
seat.row = 'D';
console.log(seat.row);`,
            output: `Prints row: A -> D, then D.`,
            note: `Each watched property needs its own wrapper. For many properties or nested objects, a Proxy scales better.`
          }
        ]
      },
      {
        heading: `4. Where the real value lives: backing fields`,
        paragraphs: [
          `A setter that stores into the same property name calls itself again and never stops. The engine eventually gives up with a RangeError for exceeding the call stack. The value has to live somewhere else: a differently named property, a closure variable, a symbol key, a WeakMap or a private field.`,
          `The underscore convention, such as _age, is the simplest option. It is only a naming hint, so the backing field stays public, enumerable and shows up in JSON. For genuine privacy use closures or private fields.`,
          `Choose the backing store by who needs to reach it. Closures hide the data completely but create one function set per object. Symbols keep the key out of normal loops but remain discoverable. Private fields are the cleanest in classes.`
        ],
        analogy: `A safe-deposit counter. The clerk at the front window is the accessor. The actual vault behind the counter is the backing store, and nobody walks in from the street.`,
        code: `const wrong = { set age(v) { this.age = v; } };
try {
  wrong.age = 5;
} catch (e) {
  console.log(e.name + ': ' + e.message);
}
const right = {
  _age: 0,
  get age() { return this._age; },
  set age(v) { this._age = v; }
};
right.age = 5;
console.log(right.age);`,
        output: `Prints RangeError: Maximum call stack size exceeded, then 5.`,
        note: `The stack-overflow error appears at the assignment line, but the real bug is inside the setter.`,
        mistakes: [
          `Naming the backing field the same as the accessor. The accessor calls itself until RangeError: Maximum call stack size exceeded.`,
          `Using _name and believing it is private. Any code can read and write it.`
        ],
        subsections: [
          {
            heading: `4.1 Closure as a private store`,
            paragraphs: [
              `A factory function can keep the value in a local variable and expose a getter. Nothing outside can touch the variable, so the only write path is through the methods you provide.`,
              `The getter in a literal is still enumerable, which means JSON.stringify will include it. That is often what you want, but know that it happens.`
            ],
            analogy: `A cashier drawer that only opens through the till. You can ask the balance, but you cannot reach in.`,
            code: `function createAccount(opening) {
  let balance = opening;
  return {
    get balance() { return balance; },
    deposit(n) {
      if (n <= 0) throw new RangeError('deposit must be positive');
      balance += n;
    }
  };
}
const acct = createAccount(100);
acct.deposit(50);
acct.balance = 0; // sloppy: ignored
console.log(acct.balance, JSON.stringify(acct));`,
            output: `Prints 150 {"balance":150}. The attempt to reset the balance was ignored.`,
            note: `Closure-based privacy costs a little memory per object. For thousands of instances, prefer a class with private fields.`
          },
          {
            heading: `4.2 Symbol backing field`,
            paragraphs: [
              `A symbol key is hard to collide with and does not appear in for...in or Object.keys. It works like a soft private slot: invisible in normal listings, but reachable through Object.getOwnPropertySymbols.`,
              `This pattern stores prices as whole cents to avoid floating-point drift, while exposing a friendlier dollars accessor.`
            ],
            analogy: `A back-office drawer with no sign on it. Staff know where it is; casual visitors never see it.`,
            code: `const _cents = Symbol('cents');
const price = {
  [_cents]: 1999,
  get dollars() { return this[_cents] / 100; },
  set dollars(d) { this[_cents] = Math.round(d * 100); }
};
price.dollars = 12.349;
console.log(price.dollars, JSON.stringify(price), Object.keys(price).join(','));`,
            output: `Prints 12.35 {"dollars":12.35} dollars.`,
            note: `Storing money as integers and converting at the edges avoids most rounding surprises.`
          }
        ]
      },
      {
        heading: `5. Compatibility and legacy wrapper patterns`,
        paragraphs: [
          `Real projects have callers you cannot change. An older API might use user.getEmail() and user.setEmail(value). A new design prefers user.email. You can support both: make email an accessor and keep the old method names as thin wrappers around it.`,
          `Hide the wrappers from enumeration so they do not leak into JSON or loops. Define them with defineProperty and leave enumerable false.`,
          `You can also migrate a plain field into an accessor without changing callers. Read the current value, delete the property, then define an accessor under the same name. From the outside nothing changes except that writes are now validated.`,
          `One more design rule: a deprecated alias should forward to the new name and log a warning, so you can find remaining callers before removing it.`
        ],
        analogy: `Moving a shop to a new address while leaving a sign at the old door that says it has moved around the corner. Old customers still find you.`,
        code: `function createUser(email) {
  let current = email;
  const user = {
    get email() { return current; },
    set email(v) {
      if (!v.includes('@')) throw new Error('invalid email');
      current = v.toLowerCase();
    }
  };
  Object.defineProperty(user, 'getEmail', { value() { return this.email; } });
  Object.defineProperty(user, 'setEmail', { value(v) { this.email = v; } });
  return user;
}
const u = createUser('A@x.io');
u.setEmail('Zed@Mail.com');
console.log(u.getEmail(), u.email);
console.log(Object.keys(u).join(','));`,
        output: `Prints zed@mail.com zed@mail.com, then email. The legacy methods work and stay out of the key list.`,
        note: `Remove legacy wrappers on a schedule. Leaving them forever turns a migration into permanent clutter.`,
        mistakes: [
          `Leaving the wrappers enumerable. They then appear in JSON output and in loops that expected data only.`,
          `Changing behaviour in the new accessor, such as lower-casing, without telling old callers. Compatibility includes semantics, not just names.`
        ],
        subsections: [
          {
            heading: `5.1 A deprecated alias that warns`,
            paragraphs: [
              `A small helper can define an old name that forwards reads and writes to the new one and prints a warning each time. Searching your logs for the warning shows which callers still need updating.`,
              `Keep the alias non-enumerable so serialised output contains only the new name.`
            ],
            analogy: `A forwarding service at the post office that hands you the mail and reminds you to update your address.`,
            code: `function deprecatedAlias(obj, oldName, newName) {
  const warn = () => console.log('warn: ' + oldName + ' is deprecated, use ' + newName);
  Object.defineProperty(obj, oldName, {
    get() { warn(); return this[newName]; },
    set(v) { warn(); this[newName] = v; },
    enumerable: false,
    configurable: true
  });
}
const settings = { timeoutMs: 3000 };
deprecatedAlias(settings, 'timeout', 'timeoutMs');
settings.timeout = 5000;
console.log(settings.timeoutMs, JSON.stringify(settings));`,
            output: `Prints warn: timeout is deprecated, use timeoutMs, then 5000 {"timeoutMs":5000}.`,
            note: `In a real library, emit the warning once per alias rather than on every access.`
          },
          {
            heading: `5.2 Upgrading a plain field to an accessor`,
            paragraphs: [
              `Suppose item.price was always a plain number and you now want validation. Move the value into a closure, delete the field and define an accessor with the same key. Callers that read and write item.price keep working.`,
              `Keep the property enumerable so that JSON.stringify output stays the same shape as before.`
            ],
            analogy: `Replacing a wooden door with an electronic lock in the same frame. People still walk through it; only the access rules changed.`,
            code: `function upgrade(item) {
  let stored = item.price;
  delete item.price;
  Object.defineProperty(item, 'price', {
    get() { return stored; },
    set(v) {
      if (v < 0) throw new RangeError('negative price');
      stored = v;
    },
    enumerable: true,
    configurable: true
  });
  return item;
}
const item = upgrade({ name: 'lamp', price: 10 });
item.price += 5;
console.log(item.price, JSON.stringify(item));
try {
  item.price = -1;
} catch (e) {
  console.log(e.message);
}`,
            output: `Prints 15 {"name":"lamp","price":15}, then negative price.`,
            note: `Object spread of the upgraded item copies the current price as a plain value, so the copy has no validation.`
          },
          {
            heading: `5.3 Overriding only the getter in a subclass`,
            paragraphs: [
              `Accessors are defined as a pair on one property. If a subclass redefines only the getter, the setter is not inherited alongside it; the new property has no setter at all.`,
              `The fix is to override both and forward the setter to super. Calling super.name inside accessors reads and writes through the parent definition.`
            ],
            analogy: `Replacing the front window of a shop with a new display that has no mail slot. Customers can look but can no longer post anything.`,
            code: `'use strict';
class Base {
  get name() { return this._n; }
  set name(v) { this._n = v; }
}
class Child extends Base {
  get name() { return 'Mr ' + super.name; }
}
class FixedChild extends Base {
  get name() { return 'Mr ' + super.name; }
  set name(v) { super.name = v; }
}
try {
  new Child().name = 'Lee';
} catch (e) {
  console.log(e.message);
}
const fixed = new FixedChild();
fixed.name = 'Lee';
console.log(fixed.name);`,
            output: `Prints Cannot set property name of #<Child> which has only a getter, then Mr Lee.`,
            note: `Always override accessors as a pair, or leave them alone.`
          }
        ]
      }
    ],
    challenge: `Create a Temperature object with a celsius data field and two accessors: fahrenheit, which reads and writes through celsius using F = C * 9 / 5 + 32, and kelvin, which is read-only. Show that setting fahrenheit to 212 gives a celsius of 100.`,
    solution: `'use strict';
const temperature = {
  celsius: 20,
  get fahrenheit() { return this.celsius * 9 / 5 + 32; },
  set fahrenheit(f) { this.celsius = (f - 32) * 5 / 9; },
  get kelvin() { return this.celsius + 273.15; }
};
temperature.fahrenheit = 212;
console.log(temperature.celsius);
console.log(temperature.kelvin);
try { temperature.kelvin = 0; } catch (e) { console.log(e.message); }
// Output:
// 100
// 373.15
// Cannot set property kelvin of #<Object> which has only a getter`,
    miniProject: {
      title: `Validated product label`,
      description: [
        `Build a Product class for a small shop. The price is stored internally as whole cents in a private field, and exposed as a dollar value through an accessor that validates every assignment. A read-only label accessor builds a display string.`,
        `The program changes the price, prints the label, tries an invalid price, and shows that accessors on the prototype do not appear in the serialised object.`
      ],
      code: `class Product {
  #cents = 0;
  constructor(name, dollars) {
    this.name = name;
    this.price = dollars;
  }
  get price() { return this.#cents / 100; }
  set price(dollars) {
    if (!Number.isFinite(dollars) || dollars < 0) {
      throw new RangeError('price must be a non-negative number');
    }
    this.#cents = Math.round(dollars * 100);
  }
  get label() { return this.name.toUpperCase() + ' $' + this.price.toFixed(2); }
}
const mug = new Product('mug', 8.5);
mug.price = 9.999;
console.log(mug.label);
try {
  mug.price = -2;
} catch (e) {
  console.log(e.message);
}
console.log(JSON.stringify(mug), Object.keys(mug).join(','));`,
      output: `MUG $10.00
price must be a non-negative number
{"name":"mug"} name`
    },
    commonMistakes: [
      `Calling a getter like a method with parentheses. The result of the getter is the value, not a function.`,
      `Using the same name for the accessor and its storage, which causes endless recursion and RangeError: Maximum call stack size exceeded.`,
      `Defining a getter without a setter and being surprised that assignments vanish in sloppy mode.`,
      `Putting slow work, network calls or side effects inside a getter. Every property read can trigger it.`,
      `Expecting class accessors to show up in Object.keys or JSON.stringify. They live on the prototype and are non-enumerable.`,
      `Overriding only one half of an accessor pair in a subclass, which silently drops the other half.`,
      `Copying an object with spread and assuming accessors are preserved. Spread reads the getter and copies the result.`
    ],
    bestPractices: [
      `Use a getter for cheap, repeatable, side-effect-free values, and a method for anything expensive or surprising.`,
      `Validate in the setter and throw a specific error type with a helpful message.`,
      `Prefer private fields or closures for backing storage, and avoid underscore names when real privacy matters.`,
      `Keep getters and setters symmetrical: what you assign should come back out in a recognisable form.`,
      `Make legacy wrappers non-enumerable and log deprecations so that you can remove them later.`,
      `Add a toJSON method if accessor values must appear in serialised data.`,
      `Cache lazy values deliberately, and document that they do not update.`,
      `Override accessors in subclasses as a pair.`
    ],
    prerequisites: [
      `You should have read the lesson on property flags and descriptors, because accessors are described using the same descriptor vocabulary.`,
      `You should know how objects, methods and the this keyword work at a basic level.`,
      `Some familiarity with classes helps for the class accessor examples, though the object-literal forms need no class knowledge.`
    ],
    summary: [
      `An accessor property runs a getter on read and a setter on assignment, while callers use plain property syntax.`,
      `Getter-only properties are read-only; in strict mode assigning to one throws a TypeError.`,
      `Accessor descriptors hold get and set, never value or writable, and the two kinds cannot be mixed.`,
      `The real value needs a different home than the accessor name, or the setter will recurse forever.`,
      `Class accessors live on the prototype, are non-enumerable, and are skipped by JSON.stringify.`,
      `Lazy getters can replace themselves with a plain value after the first computation.`,
      `Legacy wrappers and field-to-accessor upgrades let you improve an API without breaking callers.`,
      `Override both halves of an inherited accessor, not one.`
    ],
    reviewQuestions: [
      {
        question: `What is the difference between an accessor property and a data property?`,
        answer: `A data property stores a value and has writable, enumerable and configurable flags. An accessor property stores a getter and a setter function and has enumerable and configurable flags. Reading or writing an accessor runs the functions instead of touching a stored value.`
      },
      {
        question: `Why does this setter crash with a stack overflow, and how do you fix it?`,
        answer: `The setter assigns to the same property it defines, which calls the setter again forever. Store the value under a different name, such as a private field, a closure variable or a symbol key.`,
        code: `const person = {
  set age(v) { this.age = v; } // RangeError
};
const fixed = {
  _age: 0,
  set age(v) { this._age = v; }
};`
      },
      {
        question: `Do getters defined in a class appear in Object.keys or JSON.stringify of an instance?`,
        answer: `No. They are defined on the prototype and are non-enumerable, so keys and serialisation skip them. Add a toJSON method to include them.`,
        code: `class A { get x() { return 1; } toJSON() { return { x: this.x }; } }
console.log(JSON.stringify(new A()));
// {"x":1}`
      },
      {
        question: `How can you keep an old getX() and setX() API working after switching to an accessor?`,
        answer: `Define the accessor under the new name, then add non-enumerable methods named getX and setX that read and write through it. Optionally log a deprecation warning inside them.`
      }
    ],
    faq: [
      {
        question: `What is the difference between a getter and a method in JavaScript?`,
        answer: `A getter is accessed like a property without parentheses and takes no arguments. A method is called with parentheses and can take arguments. Use a getter for cheap derived values and a method for actions or expensive work.`
      },
      {
        question: `Why is my JavaScript setter not being called?`,
        answer: `Usually the property was defined as a plain data property afterwards, or the assignment happened on an object that does not inherit the accessor. Check the descriptor with Object.getOwnPropertyDescriptor and look along the prototype chain.`
      },
      {
        question: `Can a getter be async in JavaScript?`,
        answer: `A getter can return a promise, but it cannot be declared with the async keyword. Callers then need to await the property value. Most designs prefer an explicit async method for this reason.`,
        code: `const api = {
  get data() { return Promise.resolve(42); }
};
api.data.then(v => console.log(v));
// 42`
      },
      {
        question: `Do getters and setters affect performance?`,
        answer: `Each access is a function call. Simple accessors are usually inlined by modern engines, but expensive getters run on every read, so cache the result or use a method when the work is heavy.`
      }
    ],
    metaTitle: `JavaScript Getters and Setters Explained | Learnbyte`,
    metaDescription: `Learn JavaScript getters and setters: accessor properties, validation, computed values, defineProperty and class accessors, plus legacy wrapper patterns.`,
    keywords: [`javascript getters and setters`, `accessor properties`, `get and set keywords`, `Object.defineProperty getter`, `class getter setter`, `property validation`],
    level: `intermediate`,
    readTime: 18,
    furtherReading: [
      { label: `MDN: Getter`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Functions/get` },
      { label: `MDN: Setter`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Functions/set` },
      { label: `MDN: Object.defineProperty()`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/defineProperty` },
      { label: `ECMAScript specification`, url: `https://tc39.es/ecma262/` }
    ],
    related: [
      { label: `Object properties configuration overview`, path: `/javascript/v1/configuration` },
      { label: `Property flags and descriptors`, path: `/javascript/v1/configuration/flags-and-descriptors` },
      { label: `Classes basic syntax`, path: `/javascript/v1/classes/basic-syntax` },
      { label: `Object basics`, path: `/javascript/v1/objects/basics-objects` }
    ]
  },
};
