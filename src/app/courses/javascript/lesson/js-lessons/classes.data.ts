import { JavaScriptLesson } from '../fundamentals-lesson/fundamentals-lesson.interface';

export const classesLessons: Record<string, JavaScriptLesson> = {
  classes: {
    title: 'JavaScript Classes: Module Overview and Roadmap',
    subtitle: 'A guided tour of how classes work in JavaScript, from the first constructor to static members and inheritance chains.',
    metaTitle: 'JavaScript Classes Module Overview | Learnbyte',
    metaDescription: 'Start the JavaScript classes module: what a class really is, how inheritance and static members work, and the order in which to learn each lesson.',
    keywords: ['javascript classes', 'js class tutorial', 'class inheritance', 'static methods', 'javascript oop', 'es6 classes'],
    level: 'intermediate',
    readTime: 6,
    introduction: [
      'JavaScript classes are the part of the language that makes many developers from Java or C# feel at home, and the part that surprises them the most a week later. The syntax looks familiar. The behavior underneath is not the same. A JavaScript class is a nicer way to write a constructor function and wire up a prototype chain, and once you know that, most of the odd behavior stops being odd.',
      'This module takes you from writing your first class to designing small hierarchies of related types. It deliberately keeps one eye on what the engine does with your code, because that is what saves you at 6 pm on a Friday when a method suddenly loses its this value or a subclass throws before it even gets constructed.'
    ],
    sections: [
      {
        heading: '1. What a class is, and what it is not',
        paragraphs: [
          'A class is a template for creating objects that share behavior. You describe the shape once, with a constructor that sets up each instance and methods that every instance can use. Then you call new as many times as you need. A library desk can create one Book object per physical copy, and each one remembers its own title and due date while all of them share the same lend and return logic.',
          'What a class is not: a separate kind of thing from a function. The typeof of a class is still "function". Methods you write inside the class body live on a shared prototype object, not on every instance. That one fact explains why memory use stays low, why methods can be replaced for all instances at once, and why arrow functions stored in class fields behave differently from ordinary methods.',
          'Classes also add some rules the older function-and-prototype style never enforced. You cannot call a class without new. The body always runs in strict mode. Methods are not enumerable, so a for...in loop over an instance does not list them. These guardrails are the reason people prefer the class form even though it is built on the same machinery.'
        ],
        analogy: 'Think of a class as the blueprint pinned to the wall of a bakery. The blueprint is not a loaf, and you cannot eat it. Every loaf that comes out of the oven follows the blueprint, and every loaf can still be slightly different once it is baked.',
        code: `class Loaf {
  constructor(flavor) {
    this.flavor = flavor;
  }
  describe() {
    return 'A ' + this.flavor + ' loaf';
  }
}

console.log(typeof Loaf);
console.log(new Loaf('rye').describe());`,
        output: 'The first line prints function and the second prints A rye loaf.'
      },
      {
        heading: '2. Roadmap through the lessons',
        paragraphs: [
          'The first lesson, Class basic syntax, covers the constructor, methods, getters and setters, class fields, and the class expression form. It also shows what class compiles to in your head, why calling a class without new throws a TypeError, and how a method detaches from its object and loses this when you pass it as a callback.',
          'The second lesson, Class inheritance, uses extends to build a subclass on top of a parent class. You will learn the rules for super(), see the ReferenceError that appears when you touch this too early, override methods, call the parent version with super.method(), and watch how the prototype chain gets connected behind the scenes.',
          'The third lesson, Static properties and methods, moves behavior from instances to the class itself. That covers factories, counters, registries, static blocks, and the little-known fact that subclasses inherit statics through a second prototype chain.',
          'After these three, the module continues with Private and protected properties, Extending built-in classes, Class checking with instanceof, and Mixins. Those later lessons assume you are comfortable with everything on this page and in the first three lessons.'
        ],
        analogy: 'The sequence works like learning a kitchen. First you learn to follow one recipe, then to adapt a recipe into a variation, then to organize the pantry and the shared tools that belong to the whole kitchen and not to any one dish.',
        diagram: `Class basic syntax
        |
        v
Class inheritance  -->  Static properties and methods
        |
        v
Private and protected -> Extending built-ins -> instanceof -> Mixins`,
        note: 'If you already know the basic syntax, skim lesson one for the sections on lost this and class fields, then spend your time on inheritance.'
      },
      {
        heading: '3. Why this module matters',
        paragraphs: [
          'Classes show up everywhere you are likely to work. Angular components and services are classes. NestJS controllers are classes. Sequelize models are classes. Error types you create for your own application are subclasses of Error. If you can read a class definition and picture the objects and prototypes it produces, you can read the framework code that surrounds you.',
          'There is also a practical angle. Most class-related bugs in real projects come from three places: a lost this in an event handler, a missing super() call in a subclass, and static members used where instance members were intended. Each of these takes about thirty seconds to fix once you understand the cause and an hour to chase when you do not. The lessons here point at those places directly.',
          'Finally, classes are a design choice, not a requirement. Plain objects and factory functions solve plenty of problems with less ceremony. Part of this module is about knowing when a class earns its place: when you need many instances with shared behavior, when you want instanceof checks, or when a framework expects one.'
        ],
        analogy: 'Knowing classes is like knowing how a car engine is laid out. You may never rebuild one, but when the warning light comes on, you know where to look instead of guessing.',
        code: `class Invoice {
  total = 0;
  addLine(price, qty) {
    this.total += price * qty;
    return this;
  }
}

const bill = new Invoice().addLine(12, 2).addLine(5, 3);
console.log(bill.total);`,
        output: 'It prints 39, because 12 * 2 is 24 and 5 * 3 is 15.'
      }
    ],
    challenge: 'Before starting the lessons, write a class called Counter with a count field that starts at 0 and a method increment() that adds one and returns this. Then create two counters, increment each a different number of times, and print both counts to confirm they are independent.',
    solution: `class Counter {
  count = 0;
  increment() {
    this.count += 1;
    return this;
  }
}

const first = new Counter();
const second = new Counter();
first.increment().increment().increment();
second.increment();
console.log(first.count, second.count);`,
    summary: [
      'A JavaScript class is a function plus a prototype object, written in a tidier syntax.',
      'Methods live once on the prototype and are shared by every instance.',
      'The module goes in order: basic syntax, inheritance, then static members, followed by private members, built-ins, instanceof and mixins.',
      'Most real-world class bugs trace back to a lost this, a missing super(), or confusing static and instance members.',
      'Classes are a tool, not a rule: factories and plain objects are still good choices for simple cases.'
    ],
    reviewQuestions: [
      {
        question: 'What does typeof return for a class, and why?',
        answer: 'It returns "function". A class declaration creates a constructor function with a prototype property, and the class syntax adds extra rules on top, such as strict mode and the requirement to call it with new.',
        code: `class Ticket {}
console.log(typeof Ticket);`
      },
      {
        question: 'Where do methods defined inside a class body live?',
        answer: 'On the class prototype, which is Ticket.prototype in the example. Every instance reaches them through its internal prototype link, so one copy of each method serves all instances.',
        code: `class Ticket {
  print() { return 'ticket'; }
}
const a = new Ticket();
console.log(Object.hasOwn(a, 'print'), Object.hasOwn(Ticket.prototype, 'print'));`
      },
      {
        question: 'Name two places where classes are a poor fit compared with a plain object or a factory function.',
        answer: 'A single configuration object that exists once does not need a class, and a small helper that returns a few closures often reads better as a factory. A class pays off when you need many similar instances, instanceof checks, or inheritance.'
      }
    ],
    faq: [
      {
        question: 'Are JavaScript classes real classes like in Java?',
        answer: 'Not exactly. They are syntax over prototypes. The semantics differ: there is no separate class type at runtime, methods are properties on a prototype object, and instances can be changed after creation.'
      },
      {
        question: 'Should I use classes or functions in modern JavaScript?',
        answer: 'Use whichever expresses the problem more clearly. Frameworks such as Angular and NestJS expect classes. For stateless helpers, plain functions are simpler.'
      },
      {
        question: 'In what order should I learn these lessons?',
        answer: 'Follow the roadmap: basic syntax, inheritance, static members, then private members, built-in extension, instanceof and mixins. Each one builds on the previous.'
      }
    ],
    furtherReading: [
      { label: 'MDN: Classes', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes' },
      { label: 'MDN: Inheritance and the prototype chain', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Inheritance_and_the_prototype_chain' },
      { label: 'ECMAScript specification: Class definitions', url: 'https://tc39.es/ecma262/' }
    ],
    related: [
      { label: 'Class basic syntax', path: '/javascript/v1/classes/basic-syntax' },
      { label: 'Class inheritance', path: '/javascript/v1/classes/class-inheritance' },
      { label: 'Static properties and methods', path: '/javascript/v1/classes/static-properties' },
      { label: 'Prototypes overview', path: '/javascript/v1/prototypes' }
    ]
  },
  'basic-syntax': {
    title: `JavaScript Class Basic Syntax: Constructors, Fields, Getters and this`,
    subtitle: `Write your first classes, understand what the engine builds from them, and avoid the two bugs that catch everybody: calling without new and losing this.`,
    metaTitle: `JavaScript Class Basic Syntax Explained | Learnbyte`,
    metaDescription: `Learn JavaScript class basic syntax: constructors, methods, class fields, getters and setters, class expressions, and how to fix a lost this in handlers.`,
    keywords: ['javascript class syntax', 'js constructor', 'class fields', 'getters and setters', 'class expression', 'lost this javascript', 'es6 class'],
    level: 'beginner',
    readTime: 18,
    introduction: [
      `You need ten objects that all look alike and all behave alike: ten parking spots, ten library books, ten shopping carts. Writing each one by hand as an object literal means copying the methods ten times and fixing every copy when the rules change. JavaScript class basic syntax solves that by giving you one template that stamps out as many objects as you ask for.`,
      `The syntax is short, but what it produces is easy to misjudge. Under the hood a class is still a function with a prototype, and that detail is the key to understanding why methods are shared, why a method pulled out of its object loses this, and why Class constructor X cannot be invoked without 'new' is a TypeError and not a warning.`,
      `We start with the older constructor-function pattern so you can see exactly what class replaced. Then we move to constructors, methods, class fields, getters and setters, class expressions, and the calling rules. The last section opens the hood: what the class keyword does in terms you could write by hand.`
    ],
    prerequisites: [
      `You should be comfortable with object literals, functions, and the this keyword inside an object method.`,
      `It helps to have seen the idea of a prototype once, but you do not need to master it. The first section explains what you need.`,
      `You need Node 20 or a recent browser console to run the examples as written.`
    ],
    sections: [
      {
        heading: `1. From constructor functions to the class keyword`,
        paragraphs: [
          `Before 2015 you made reusable object templates with a constructor function. You wrote an ordinary function, filled in properties on this, and called it with new. Shared behavior went on the function's prototype property so that every instance could reach it through the prototype link instead of carrying its own copy of each method. Nothing about that mechanism has been removed. It is exactly what class gives you, only with a tidier surface.`,
          `When you run new Book('Night Ferry', 320), the engine does four things. It creates an empty object. It links that object's internal prototype to Book.prototype. It runs the function with this pointing at the new object. And unless the function returns a different object, it hands the new object back to you. A class follows the same four steps. The difference is what surrounds them: guardrails that the old pattern never had.`,
          `The code below uses the old style on purpose. Read it once, notice how the method sits outside the function body, then compare it with the class versions in the subsections.`
        ],
        analogy: `Imagine a print shop. The old way is a machine that prints one flyer when you press the button, plus a separate sheet of instructions taped to the side explaining how every flyer should be folded. The class way puts the machine and the folding instructions in one labeled box. The machine is the same machine.`,
        code: `function Book(title, pages) {
  this.title = title;
  this.pages = pages;
}

Book.prototype.summary = function () {
  return this.title + ' (' + this.pages + ' pages)';
};

const novel = new Book('Night Ferry', 320);
console.log(novel.summary());
console.log(Object.keys(Book.prototype));`,
        output: `The first line prints Night Ferry (320 pages). The second prints [ 'summary' ], because a method added by assignment is enumerable.`,
        diagram: `new Book('Night Ferry', 320)

  novel  --[[Prototype]]-->  Book.prototype  --[[Prototype]]-->  Object.prototype
  { title, pages }           { summary, constructor }`,
        note: `Prototype objects are covered in their own module. For now, picture them as a shared shelf of methods that every instance can reach.`,
        mistakes: [
          `Writing Book.prototype.summary = () => {...} with an arrow function. The arrow does not get its own this, so this.title is undefined or throws, depending on where the code runs.`,
          `Putting methods inside the constructor with this.summary = function () {...}. It works, but every instance gets its own copy, and a thousand books means a thousand identical functions in memory.`,
          `Assuming Book.prototype is the same thing as the internal prototype of Book itself. Book.prototype is the shelf given to instances. Object.getPrototypeOf(Book) is Function.prototype.`
        ],
        subsections: [
          {
            heading: `1.1 The old pattern and its silent failure`,
            paragraphs: [
              `A constructor function is a normal function with a capital letter by habit only. Nothing stops you from calling it without new. When you do, this is undefined in strict mode, or the global object in sloppy mode. In sloppy mode your properties land on the global object and nothing complains.`,
              `That silent behavior produced years of bugs. The usual defense was a guard at the top of the function, checking whether this was an instance of the constructor. Modern code can check new.target instead, but the guard is still something you have to remember to write.`
            ],
            analogy: `It is like a ticket machine that prints a ticket even if nobody put a coin in. The ticket looks fine until somebody tries to use it at the gate.`,
            code: `function Ticket(seat) {
  'use strict';
  this.seat = seat;
}

try {
  Ticket('A4'); // Wrong way: no new
} catch (error) {
  console.log(error.message);
}
console.log(new Ticket('A4').seat); // Right way`,
            output: `It prints Cannot set properties of undefined (setting 'seat') and then A4.`,
            note: `Without the 'use strict' line this call would not throw at all in a script. It would quietly create a global variable called seat.`
          },
          {
            heading: `1.2 What class changes about methods`,
            paragraphs: [
              `A method defined in a class body is placed on the prototype just like the old assignment, but with one difference: it is non-enumerable. A for...in loop over an instance will list the instance's own fields and any enumerable properties up the prototype chain. With the old pattern, that includes every method you attached to the prototype by assignment. With class, it does not.`,
              `That sounds minor until you loop over an object to build a JSON-like summary or a form payload. Old-style code leaks function names into the output. Class code keeps them out of the way.`
            ],
            analogy: `A staff-only door in a library. The reading room lists every shelf visitors may browse, but the door behind the desk is not on the visitor map even though it exists.`,
            code: `function OldMember(name) { this.name = name; }
OldMember.prototype.greet = function () { return 'hi ' + this.name; };

class NewMember {
  constructor(name) { this.name = name; }
  greet() { return 'hi ' + this.name; }
}

const oldKeys = [];
const newKeys = [];
for (const key in new OldMember('Asha')) oldKeys.push(key);
for (const key in new NewMember('Asha')) newKeys.push(key);
console.log(oldKeys, newKeys);`,
            output: `It prints [ 'name', 'greet' ] [ 'name' ].`,
            note: `A for...in loop is the usual place this bites. Prefer Object.keys or Object.entries when you only want an object's own data.`
          }
        ]
      },
      {
        heading: `2. The constructor and instance methods`,
        paragraphs: [
          `A class body holds a special method called constructor. It runs once for every new call and its job is to set up the instance: assign starting values to this, validate arguments, and prepare anything the object needs. You can leave it out entirely, in which case the engine supplies an empty one for you. A class can have only one constructor. Declaring two throws a SyntaxError before any of your code runs.`,
          `Everything else in the body is a method. There are no commas between members, and you do not write the function keyword. A method defined this way is placed on the prototype and shared by all instances. Inside it, this refers to whichever object the method was called on, which is why one method can serve a thousand parking spots without mixing them up.`,
          `Think about the object you get back. It has its own data properties, assigned in the constructor, and it reaches methods through the prototype link. When you log it, you only see the own data. That is normal and not a sign that the methods went missing.`
        ],
        analogy: `A parking lot has one set of rules posted at the entrance, but every spot keeps its own number and its own occupied sign. The rules are the methods. The number and the sign are the data set up when the spot was painted.`,
        code: `class ParkingSpot {
  constructor(label, hourlyRate) {
    this.label = label;
    this.hourlyRate = hourlyRate;
    this.occupied = false;
  }
  park() { this.occupied = true; }
  cost(hours) { return this.hourlyRate * hours; }
}

const spot = new ParkingSpot('B12', 40);
spot.park();
console.log(spot.occupied, spot.cost(3));
console.log(spot);`,
        output: `It prints true 120 and then ParkingSpot { label: 'B12', hourlyRate: 40, occupied: true }.`,
        note: `Methods are not separated by commas. Adding one is a SyntaxError that looks confusing the first time: Unexpected token ','.`,
        mistakes: [
          `Forgetting this inside a method. Writing label = 'B12' instead of this.label = 'B12' sets a local or global variable and the instance stays empty.`,
          `Declaring two constructors in one class. You get SyntaxError: A class may only have one constructor.`,
          `Writing function park() { ... } inside the class body. The function keyword is not allowed there and you get Unexpected token 'function'.`
        ],
        subsections: [
          {
            heading: `2.1 What the constructor can return`,
            paragraphs: [
              `The constructor does not need a return statement. When it has none, new gives you the object it created. If the constructor returns another object, that object replaces the one that was being built, and the instance is thrown away. If it returns a primitive such as a number or a string, the value is ignored.`,
              `You will rarely return an object on purpose. A few patterns use it for caching or for returning a proxy. The more common reason to learn this rule is so that a stray return in a constructor does not leave you wondering why instanceof stopped working.`
            ],
            analogy: `You order a custom cake and the baker hands you a box. If the baker hands you somebody else's finished cake instead, you walk away with a cake, but it is not the one that was made for you.`,
            code: `class Cache {
  constructor() { return { fake: true }; }
}
class Point {
  constructor() { this.x = 1; return 5; }
}

const cached = new Cache();
console.log(cached instanceof Cache, cached);
console.log(new Point());`,
            output: `It prints false { fake: true } and then Point { x: 1 }.`,
            note: `A subclass constructor has a stricter rule: returning a non-object and non-undefined value throws a TypeError. The inheritance lesson covers it.`
          },
          {
            heading: `2.2 Where the methods really live`,
            paragraphs: [
              `Methods are stored once, on Class.prototype, not on each instance. You can prove it with Object.hasOwn, which asks whether a property is an own property and ignores the prototype chain. Two recipes created from the same class share the very same function object.`,
              `This has two consequences. First, memory use stays small even with thousands of instances. Second, if you replace a method on the prototype, every existing instance sees the change immediately, because they look the method up each time they call it. That second point is handy for debugging and dangerous in production code, so treat it as knowledge and not a technique.`
            ],
            analogy: `A cookbook kept on the kitchen counter. Every cook in the kitchen reads from the same copy. If somebody rewrites a page, the next cook who opens the book follows the new page.`,
            code: `class Recipe {
  constructor(name) { this.name = name; }
  serve() { return 'Serving ' + this.name; }
}

const soup = new Recipe('soup');
const stew = new Recipe('stew');
console.log(soup.serve === stew.serve);
console.log(Object.hasOwn(soup, 'serve'), Object.hasOwn(Recipe.prototype, 'serve'));

Recipe.prototype.serve = function () { return 'Plated ' + this.name; };
console.log(soup.serve());
console.log(Object.getPrototypeOf(soup) === Recipe.prototype);`,
            output: `It prints true, then false true, then Plated soup, then true.`,
            note: `Object.hasOwn is available in Node 16.9 and later. In older code you will see Object.prototype.hasOwnProperty.call(obj, key) doing the same job.`
          }
        ]
      },
      {
        heading: `3. Class fields and accessors`,
        paragraphs: [
          `A class field is a property declared directly in the class body, outside any method. You write a name, an equals sign, and an expression: items = []. The engine runs each initializer for every new instance, in the order written, and stores the result as an own property. Because the expression runs per instance, items = [] gives each cart its own array and not one array shared by all of them.`,
          `Fields run before the constructor body in a base class. By the time your constructor code starts, the fields already exist, so the constructor can read them or overwrite them. In a subclass they run right after super() returns, which the inheritance lesson explains in detail. Public fields have been standard since ES2022 and work in Node 12 and later.`,
          `Accessors are a separate tool. A getter looks like a property when you read it but runs a function. A setter looks like an assignment but also runs a function, which makes it a good place for validation. Both are defined on the prototype alongside methods, so they are shared and they do not show up in Object.keys.`
        ],
        analogy: `Fields are like the blank lines printed on a new notebook: every notebook that leaves the factory has its own set of empty lines. A getter is the page-count label on the cover, computed when you look at it. You never write on it yourself.`,
        code: `class ShoppingCart {
  items = [];
  couponCode = null;
  addItem(name, price) { this.items.push({ name, price }); }
}

const first = new ShoppingCart();
const second = new ShoppingCart();
first.addItem('tea', 4);
console.log(first.items.length, second.items.length);
console.log(Object.keys(first));`,
        output: `It prints 1 0 and then [ 'items', 'couponCode' ].`,
        diagram: `new ShoppingCart()
  1. create object
  2. run field initializers in order  -> items, couponCode
  3. run constructor body (if any)
  4. return the object`,
        note: `Fields are copied per instance, so a field that holds a function creates one function per object. That matters for the arrow-function pattern later in this lesson.`,
        mistakes: [
          `Using items: [] with a colon inside a class body. That is object literal syntax, and you get Unexpected identifier or Unexpected token ':'.`,
          `Setting a shared array on the prototype (ShoppingCart.prototype.items = []). Every cart then pushes into the same list. Use a field or assign in the constructor.`,
          `Expecting a field initializer to run again when you change another field. It runs once, at construction, and never again.`
        ],
        subsections: [
          {
            heading: `3.1 Initializer order and this inside fields`,
            paragraphs: [
              `Inside a field initializer, this refers to the instance being built, so a later field can use an earlier one. Initializers run strictly top to bottom. A field can read this.city only if city was declared above it. Reading a field declared below it gives undefined, with no error.`,
              `The constructor body sees all the fields. It can reassign them, but derived fields do not recompute. In the code below, report is built once from the initial city and stays that way, even after the constructor assigns a new city. This surprises people who expect a spreadsheet-style recalculation.`
            ],
            analogy: `A form printed with the pre-filled line 'Report for Pune'. If you cross out Pune and write Oslo in the city box, the printed heading on the other line stays as it was.`,
            code: `class Weather {
  city = 'Pune';
  report = this.city + ' report';
  constructor(city) {
    console.log('field says:', this.report);
    if (city) this.city = city;
  }
}

const w = new Weather('Oslo');
console.log(w.city, '|', w.report);`,
            output: `It prints field says: Pune report and then Oslo | Pune report.`,
            note: `If a value depends on other state, make it a getter so it is computed on each read.`
          },
          {
            heading: `3.2 Getters and setters with validation`,
            paragraphs: [
              `A getter is declared with the get keyword and called with no parentheses. A setter uses set and takes exactly one parameter. Together they let you keep a clean public name while storing the data in a different form. A wallet can expose a balance in rupees while keeping whole paise internally, which avoids floating-point drift when you add many small amounts.`,
              `The underscore in _cents is only a naming habit. It tells other developers to leave the property alone, but nothing enforces that. True privacy with the # prefix arrives in a later lesson of this module.`
            ],
            analogy: `A bank teller window. You slide cash across and say how much it is. The teller counts it, refuses nonsense like a negative deposit, and writes the amount in the ledger that you never see.`,
            code: `class Wallet {
  _cents = 0;
  get balance() { return this._cents / 100; }
  set balance(amount) {
    if (!Number.isFinite(amount) || amount < 0) {
      throw new RangeError('Balance must be a non-negative number');
    }
    this._cents = Math.round(amount * 100);
  }
}

const wallet = new Wallet();
wallet.balance = 12.5;
console.log(wallet.balance);
try { wallet.balance = -3; } catch (error) { console.log(error.name + ': ' + error.message); }
console.log(Object.keys(wallet));`,
            output: `It prints 12.5, then RangeError: Balance must be a non-negative number, then [ '_cents' ]. The balance accessor itself is on the prototype so it is not listed.`,
            note: `Defining only a getter makes the property read-only. Assigning to it throws a TypeError in strict code and is silently ignored in sloppy code.`
          }
        ]
      },
      {
        heading: `4. Class declarations, expressions, and computed names`,
        paragraphs: [
          `So far every class has been a declaration: the class keyword followed by a name. JavaScript also allows a class expression, where the class is a value you can assign to a variable, pass as an argument, or return from a function. The name is optional. When you assign an anonymous class to a const, the engine uses the variable name as the class's name property.`,
          `A named class expression has a twist. The name is visible only inside the class body, as a binding to the class itself. Outside it, the name does not exist. This is useful for recursive references or static factories that need to call the class by name no matter what variable the caller stored it in.`,
          `Method names can also be computed with square brackets. You will see that most with Symbol.iterator, which makes an object work with for...of, but any string-producing expression works. Generators are written with an asterisk before the name.`
        ],
        analogy: `A declaration is a sign painted on a shop wall, visible to the whole street. An expression is a business card: you can hand it to someone, tuck it in a drawer, or reprint it under a different heading.`,
        code: `const Coupon = class {
  constructor(code) { this.code = code; }
};
console.log(Coupon.name, new Coupon('SAVE5').code);

const Named = class Inner {
  who() { return Inner.name; }
};
console.log(Named.name, new Named().who());

try { Inner; } catch (error) { console.log(error.message); }`,
        output: `It prints Coupon SAVE5, then Inner Inner, then Inner is not defined.`,
        note: `Class declarations are hoisted but not initialized, so using one before its line throws. The last section shows the exact error.`,
        mistakes: [
          `Expecting the inner name of a named class expression to be usable outside. It throws ReferenceError: Inner is not defined.`,
          `Putting a semicolon after a method inside the class body. A stray semicolon is allowed, but it is noise that suggests an object literal habit.`,
          `Forgetting that a class declaration ends without a semicolon, while const Coupon = class {...} is a statement and should end with one.`
        ],
        subsections: [
          {
            heading: `4.1 Classes built by factory functions`,
            paragraphs: [
              `Because a class expression is a value, a function can build and return one, closing over arguments. That gives you classes configured at creation time. A tax helper for one region, a validator for one field type, and a logger with a fixed prefix can all be produced this way.`,
              `An anonymous class returned directly from a function has an empty name, which shows up in stack traces and in console.log output as something unhelpful. Give the class a name inside the factory, or assign it to a const before returning it, to keep debugging sane.`
            ],
            analogy: `A stamp-making kiosk. You choose the rate and the kiosk hands you a rubber stamp with that rate engraved. Each stamp is a separate tool, but all of them came from one machine.`,
            code: `function makeTaxCalculator(rate) {
  return class {
    amount(price) { return +(price * rate).toFixed(2); }
  };
}

const Gst18 = makeTaxCalculator(0.18);
console.log(new Gst18().amount(250));
console.log(JSON.stringify(Gst18.name));`,
            output: `It prints 45 and then "", an empty string, which shows the returned class has no name.`,
            note: `Writing return class TaxCalc { ... } fixes the missing name, and the inner name still stays private to the class body.`
          },
          {
            heading: `4.2 Computed names and iterators`,
            paragraphs: [
              `Square brackets in a method name evaluate an expression and use the result as the property key. The expression runs once, when the class is defined, not when the method is called. It works for methods, getters, setters, and fields.`,
              `The most useful application is Symbol.iterator. A class that defines a generator method under that key becomes iterable, so spread syntax, for...of, and Array.from accept it. The behavior is covered fully in the iterables lessons, but even a tiny example shows how natural it feels in a class.`
            ],
            analogy: `A filing cabinet where you label the drawer using a code you worked out ahead of time. Once the drawer is labeled, it does not change when somebody opens it later.`,
            code: `const action = 'refund';

class Till {
  items = [10, 20, 30];
  [action + 'All']() { return this.items.reduce((sum, n) => sum + n, 0); }
  *[Symbol.iterator]() { yield* this.items; }
}

const till = new Till();
console.log(till.refundAll());
console.log([...till]);`,
            output: `It prints 60 and then [ 10, 20, 30 ].`,
            note: `If the key expression throws or depends on a variable that is not defined yet, the class definition itself fails, not a later call.`
          }
        ]
      },
      {
        heading: `5. Calling rules and the lost this problem`,
        paragraphs: [
          `A class constructor refuses to run unless you call it with new. If you forget, the engine throws TypeError: Class constructor X cannot be invoked without 'new'. This is a feature. The old pattern silently ran and corrupted a global. The class form fails early with a clear message.`,
          `The second rule is subtler. The value of this inside a method is decided at call time by how you call it, not where you defined it. When you write ticket.print(), this is ticket. When you copy the method to a variable and call it, there is nothing to the left of the call, so this is undefined, and because class bodies are always strict, there is no global fallback. You get an immediate TypeError instead of a quiet bug.`,
          `This shows up all the time with event handlers, timers, and callbacks passed to array methods. The method looks like a value you can pass around, and it is, but it forgets its owner the moment it leaves the object. The two standard fixes are binding and arrow-function fields, and each has a price.`
        ],
        analogy: `A hotel key card only opens the door it was coded for, but it does not know which guest holds it. Hand the card to a stranger and call out room numbers: the card keeps working for the same lock, but the receptionist cannot tell whose stay is being charged.`,
        code: `class Reservation {
  constructor(guest) { this.guest = guest; }
}

try {
  Reservation('Mira'); // Wrong way
} catch (error) {
  console.log(error.name + ': ' + error.message);
}

const booking = new Reservation('Mira'); // Right way
console.log(booking.guest);`,
        output: `It prints TypeError: Class constructor Reservation cannot be invoked without 'new' and then Mira.`,
        note: `Object.create(Reservation.prototype) builds an instance without running the constructor. That bypasses the new rule but also skips your setup code, so use it only on purpose.`,
        mistakes: [
          `Calling a class like a function in a callback, for example items.map(Reservation). The map call does not use new, so it throws the same TypeError for the first element.`,
          `Passing obj.method to setTimeout or addEventListener and expecting this to still be obj.`,
          `Assuming an arrow function field and a regular method are interchangeable. They differ in where they are stored and how much memory they use.`
        ],
        subsections: [
          {
            heading: `5.1 How a method loses this`,
            paragraphs: [
              `The rule is mechanical. Look at the call expression. If it has the form object.method(), this is the object. If it is a bare function call, this is undefined in strict code. Copying a method into a variable changes the call from the first form to the second, even though it is the same function object.`,
              `The error message is predictable: Cannot read properties of undefined (reading 'seconds'). When you see that exact pattern inside a class method that worked a minute ago, check whether the method was passed somewhere as a callback.`
            ],
            analogy: `A tour guide's walkie-talkie only works while the guide is carrying it. Give it to a guest and tell them to announce the next stop, and they will not know which tour group is theirs.`,
            code: `class Timer {
  seconds = 0;
  tick() { this.seconds += 1; return this.seconds; }
}

const timer = new Timer();
console.log(timer.tick());

const detached = timer.tick;
try {
  detached();
} catch (error) {
  console.log(error.message);
}`,
            output: `It prints 1 and then Cannot read properties of undefined (reading 'seconds').`,
            note: `In sloppy-mode code outside a class, the same detached call would use the global object and fail much more quietly.`
          },
          {
            heading: `5.2 Fixing it with bind and arrow fields`,
            paragraphs: [
              `Function.prototype.bind returns a new function with this locked to the value you supply. You can call it at the place you pass the callback, or once in the constructor. An alternative is an arrow function stored in a class field. Arrow functions do not have their own this, so they capture the one from the field initializer, which is the instance.`,
              `The price is memory. A normal method exists once on the prototype. An arrow field creates a fresh function for every instance and stores it as an own property. For a button with a few instances that does not matter. For ten thousand list rows, it does. Binding at the call site is the lightest fix, and it is often all you need.`
            ],
            analogy: `Writing your name inside a jacket collar versus buying everyone in the office their own personal jacket. The first fixes one jacket at the point it leaves the building. The second means everyone owns more jackets.`,
            code: `class VoteButton {
  votes = 0;
  addVote = () => { this.votes += 1; };
  removeVote() { this.votes -= 1; }
}

const button = new VoteButton();
const add = button.addVote;
add();
add();
const remove = button.removeVote.bind(button);
remove();
console.log(button.votes);
console.log(Object.hasOwn(button, 'addVote'), Object.hasOwn(button, 'removeVote'));`,
            output: `It prints 1 and then true false, which shows the arrow function is an own property and the method is not.`,
            note: `A bound or arrow function cannot be rebound with call or apply. The this value is fixed for good, which makes unit tests that swap in a fake object harder.`
          }
        ]
      },
      {
        heading: `6. What class really does: an advanced look`,
        paragraphs: [
          `Class syntax is not just sugar in the strict sense. It does things you cannot get from a plain function. The body is strict. The constructor throws without new. Methods are non-enumerable. Class.prototype is non-writable. And the class binding sits in the temporal dead zone until its line is evaluated, like let and const. You can reproduce most of this by hand, but you would have to write guards for each rule.`,
          `Conceptually, a class declaration creates a function whose body is the constructor, installs each method on its prototype with the right property flags, wires up the constructor property, and then initializes the binding. Field initializers get run as part of the object creation step before the constructor body.`,
          `Knowing this helps when you read compiled output from TypeScript or Babel. When you target an old browser, you will see the guards and defineProperty calls written out in full. That is the class keyword with its behavior spelled out.`
        ],
        analogy: `A restaurant menu shows a dish with a short name, but the kitchen follows a long ticket with every step written out. The class keyword is the short name on the menu.`,
        code: `try {
  new Late();
} catch (error) {
  console.log(error.name + ': ' + error.message);
}

class Late {}
console.log(typeof Late);`,
        output: `It prints ReferenceError: Cannot access 'Late' before initialization and then function.`,
        note: `A function declaration is hoisted with its body. A class declaration is hoisted only as a name that cannot be used yet.`,
        mistakes: [
          `Using a class above its definition in the same file, for example in a helper function called at the top level. This throws ReferenceError: Cannot access 'X' before initialization.`,
          `Assuming class equals function for hoisting. You can call a function declaration anywhere in its scope, but not a class.`,
          `Reading compiled output and believing that it is the same as the source. Transpilers add helper code, so line numbers and names in stack traces may differ.`
        ],
        subsections: [
          {
            heading: `6.1 A hand-written version of a class`,
            paragraphs: [
              `Here is a small class written the long way. The function checks new.target to refuse a plain call, and Object.defineProperty installs the method with enumerable set to false. Run it and you get the same behavior the class keyword gives you for free.`,
              `This is not code you should write in a real project. The point is that every rule you learned in this lesson maps to one concrete operation, and nothing happens by magic.`
            ],
            analogy: `Seeing a car engine on a workbench with every part labeled. The car still drives the same way when it is assembled. You just see which part does which job.`,
            code: `function Playlist(name) {
  if (!new.target) {
    throw new TypeError("Class constructor Playlist cannot be invoked without 'new'");
  }
  this.name = name;
}

Object.defineProperty(Playlist.prototype, 'describe', {
  value: function () { return 'Playlist: ' + this.name; },
  writable: true,
  configurable: true,
  enumerable: false
});

console.log(new Playlist('Focus').describe());
console.log(Object.keys(Playlist.prototype));`,
            output: `It prints Playlist: Focus and then [], an empty array, because describe is not enumerable.`,
            note: `Real classes also run in strict mode throughout. The hand-written version only gets strictness if you add a 'use strict' directive.`
          },
          {
            heading: `6.2 Inspecting property descriptors`,
            paragraphs: [
              `Object.getOwnPropertyDescriptor shows the flags attached to a property. For a class method, enumerable is false while writable and configurable are true. For the prototype property of the class itself, writable is false, so you cannot swap the whole prototype object after the class is defined.`,
              `Object.getOwnPropertyNames lists non-enumerable keys that Object.keys hides. It is the right tool when you want to see everything a class installed on its prototype, including the constructor property and any accessors.`
            ],
            analogy: `A building inspector walks the property with a clipboard and notes which doors are locked, which are open, and which are bricked up. The tenant sees none of that, but the clipboard is the truth.`,
            code: `class Quiz {
  check() {}
  get size() { return 1; }
}

const check = Object.getOwnPropertyDescriptor(Quiz.prototype, 'check');
console.log(check.enumerable, check.writable, check.configurable);
console.log(Object.getOwnPropertyDescriptor(Quiz, 'prototype').writable);
console.log(Object.getOwnPropertyNames(Quiz.prototype));`,
            output: `It prints false true true, then false, then [ 'constructor', 'check', 'size' ].`,
            note: `Reflect.ownKeys returns the same names plus any symbol keys, which getOwnPropertyNames skips.`
          }
        ]
      }
    ],
    challenge: `Build a StudentMarks class. It keeps a marks array as a field, has an add(mark) method that throws a RangeError unless the mark is between 0 and 100, and has an average getter that returns 0 for an empty list. Then make add safe to pass as a callback, so that [70, 85, 92].forEach(student.add) works without a TypeError. Print the average after adding the three marks.`,
    solution: `class StudentMarks {
  marks = [];

  add = (mark) => {
    if (!Number.isFinite(mark) || mark < 0 || mark > 100) {
      throw new RangeError('Mark must be between 0 and 100');
    }
    this.marks.push(mark);
  };

  get average() {
    if (this.marks.length === 0) return 0;
    const total = this.marks.reduce((sum, mark) => sum + mark, 0);
    return total / this.marks.length;
  }
}

const student = new StudentMarks();
[70, 85, 92].forEach(student.add);
console.log(student.average);
try { student.add(120); } catch (error) { console.log(error.message); }`,
    miniProject: {
      title: `Library desk with lending log`,
      description: [
        `This small project combines everything above. LibraryDesk uses class fields for the stock and the log, a constructor for the desk name, a method that returns this for chaining, a getter that totals the available copies, and an arrow field so the lend function keeps its this when you pass it around.`,
        `Run it, then try changing lend into an ordinary method and see which line throws.`
      ],
      code: `class LibraryDesk {
  log = [];
  stock = new Map();

  constructor(name) { this.name = name; }

  addTitle(title, copies) {
    this.stock.set(title, copies);
    return this;
  }

  lend = (title, member) => {
    const left = this.stock.get(title) ?? 0;
    if (left === 0) {
      this.log.push(member + ' waits for ' + title);
      return false;
    }
    this.stock.set(title, left - 1);
    this.log.push(member + ' borrowed ' + title);
    return true;
  };

  get available() {
    let total = 0;
    for (const count of this.stock.values()) total += count;
    return total;
  }
}

const desk = new LibraryDesk('Central').addTitle('Atlas of Rivers', 1).addTitle('Tide Tables', 2);
const lend = desk.lend;
lend('Atlas of Rivers', 'Ira');
lend('Atlas of Rivers', 'Dev');
lend('Tide Tables', 'Ira');
console.log(desk.available);
console.log(desk.log);`,
      output: `It prints 1 and then [ 'Ira borrowed Atlas of Rivers', 'Dev waits for Atlas of Rivers', 'Ira borrowed Tide Tables' ].`
    },
    commonMistakes: [
      `Calling a class like a plain function and getting TypeError: Class constructor X cannot be invoked without 'new'.`,
      `Passing a method as a callback and losing this, which shows up as Cannot read properties of undefined.`,
      `Forgetting this. in front of a field or method name inside another method, which gives ReferenceError: balance is not defined.`,
      `Using object literal syntax in a class body: commas between methods, colons in field declarations, or the function keyword.`,
      `Relying on a field initializer to stay in sync with other fields after construction. Initializers run only once.`,
      `Using a class before its declaration line and hitting the temporal dead zone.`,
      `Defining a getter without a setter and then being surprised when assignments are ignored or throw.`
    ],
    bestPractices: [
      `Declare every field you intend to use at the top of the class, even when the starting value is null. A reader sees the shape of the object in one glance.`,
      `Keep constructors short. Assign fields, validate arguments, and leave heavy work to methods or static factories.`,
      `Prefer ordinary methods and bind at the call site when you pass them as callbacks. Reserve arrow fields for handlers that must survive being detached.`,
      `Use getters for values that are derived from other state, so they never go stale.`,
      `Name classes with a capital letter and give anonymous class expressions a name or a variable so stack traces stay readable.`,
      `Keep one class per file when it grows past a screen, and export it by name.`,
      `Validate in setters or methods and throw typed errors such as RangeError or TypeError with a message that names the bad value.`
    ],
    summary: [
      `A class is a constructor function plus a prototype, with guardrails: strict mode, no call without new, non-enumerable methods.`,
      `The constructor runs once per instance. Methods live on the prototype and are shared. Fields are created per instance.`,
      `Field initializers run in order, before the constructor body in a base class, and never recompute.`,
      `Getters and setters give you computed and validated properties without changing the public name.`,
      `Class expressions are values, so factories can return configured classes. Give them a name for readable stack traces.`,
      `A method called without an object in front of it has no this. Use bind or an arrow field when you pass methods around.`,
      `Class declarations are hoisted but uninitialized, so use them only after their line has run.`
    ],
    reviewQuestions: [
      {
        question: `What happens if you call a class constructor without new?`,
        answer: `The engine throws TypeError: Class constructor X cannot be invoked without 'new'. A regular constructor function has no such guard, which is why the old pattern could corrupt the global object in sloppy mode.`,
        code: `class Seat {}
try { Seat(); } catch (error) { console.log(error.constructor.name); }`
      },
      {
        question: `Why do methods defined in a class not show up in a for...in loop?`,
        answer: `Class methods are installed on the prototype as non-enumerable properties. for...in lists only enumerable properties, so it shows the instance's own fields and skips the methods. Methods added by plain assignment to a prototype are enumerable and do appear.`,
        code: `class Shelf { put() {} }
const shelf = new Shelf();
shelf.label = 'A';
for (const key in shelf) console.log(key);`
      },
      {
        question: `How do you stop a method from losing this when it is passed as a callback?`,
        answer: `Bind it with method.bind(instance) at the call site, wrap it in an arrow function that calls the method on the instance, or define it as an arrow function class field. The arrow field creates one function per instance, so it costs more memory.`,
        code: `class Clicker {
  n = 0;
  hit() { this.n += 1; }
}
const clicker = new Clicker();
const safe = clicker.hit.bind(clicker);
safe(); safe();
console.log(clicker.n);`
      },
      {
        question: `What is the difference between a class field and a property assigned in the constructor?`,
        answer: `A field is declared in the class body and initialized before the constructor body runs in a base class, which makes the shape of the object visible at a glance. A constructor assignment runs inside the constructor and can depend on arguments. Both create own properties, and both run per instance.`
      }
    ],
    faq: [
      {
        question: `Is a JavaScript class just syntactic sugar?`,
        answer: `Mostly, but not completely. A class produces a function with a prototype, like the older pattern. It also adds behavior you cannot get from a plain function: it throws if called without new, its body is strict, its methods are non-enumerable, and the binding has a temporal dead zone.`
      },
      {
        question: `Can a JavaScript class have more than one constructor?`,
        answer: `No. A class may only have one constructor, and a second one is a SyntaxError. If you need alternative ways to build an instance, use static factory methods, which the static lesson covers.`,
        code: `class Money {
  constructor(cents) { this.cents = cents; }
  static fromRupees(rupees) { return new Money(Math.round(rupees * 100)); }
}
console.log(Money.fromRupees(2.5).cents);`
      },
      {
        question: `Why is this undefined inside my class method?`,
        answer: `The method was called without an object in front of it, usually because it was passed as a callback. Class bodies are strict, so there is no global fallback and this is undefined. Bind the method or call it through the instance.`
      },
      {
        question: `Should I use class fields or set properties in the constructor?`,
        answer: `Use fields for default values that do not depend on constructor arguments, and assign in the constructor for values that do. Mixing both is common and fine.`
      }
    ],
    furtherReading: [
      { label: 'MDN: Classes', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes' },
      { label: 'MDN: Public class fields', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes/Public_class_fields' },
      { label: 'MDN: Function.prototype.bind', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Function/bind' },
      { label: 'ECMAScript specification', url: 'https://tc39.es/ecma262/' }
    ],
    related: [
      { label: 'Classes module overview', path: '/javascript/v1/classes' },
      { label: 'Class inheritance', path: '/javascript/v1/classes/class-inheritance' },
      { label: 'Getters and setters', path: '/javascript/v1/configuration/getters-and-setters' },
      { label: 'Function binding', path: '/javascript/v1/advanced-working/function-binding' }
    ]
  },
  'class-inheritance': {
    title: `JavaScript Class Inheritance: extends, super and the Prototype Chain`,
    subtitle: `Build subclasses with extends, follow the rules of super(), override safely, and see how the engine links two prototype chains behind the scenes.`,
    metaTitle: `JavaScript Class Inheritance: extends and super | Learnbyte`,
    metaDescription: `Understand JavaScript class inheritance: extends, super() rules, the ReferenceError before super, method overriding, and how prototypes are wired.`,
    keywords: ['javascript class inheritance', 'extends keyword', 'super javascript', 'method overriding', 'prototype chain', 'derived class', 'js subclass'],
    level: 'intermediate',
    readTime: 20,
    introduction: [
      `A parking app has regular spots, handicap spots, and electric-vehicle spots. They all have a number and a price, but each one charges a little differently. You do not want three copies of the shared code, and you do not want one giant class full of if statements about spot types. JavaScript class inheritance lets you write the shared part once and let each specialized class add or change only what is different.`,
      `The tool is the extends keyword, together with super. They look simple. They also come with strict rules that produce some of the most searched error messages in JavaScript: ReferenceError: Must call super constructor in derived class before accessing 'this', for instance. Those rules exist for a good reason, and once you see how a subclass instance is actually built, they stop feeling arbitrary.`,
      `This lesson goes from a first subclass to the mechanics underneath: super calls, overriding, the two prototype chains that extends creates, abstract-style base classes, and the honest question of whether inheritance is the right tool at all.`
    ],
    prerequisites: [
      `You should know the basic class syntax: constructors, methods, fields, and how this behaves inside methods.`,
      `A rough idea of what a prototype is will help in the fourth section, though the lesson explains the parts it uses.`,
      `Node 20 or a current browser console is enough to run every snippet.`
    ],
    sections: [
      {
        heading: `1. Your first subclass with extends`,
        paragraphs: [
          `Writing class Child extends Parent makes Child inherit everything Parent offers: its instance methods, its accessors, and its static members. A Child instance can call Parent methods as if they were its own, and you can add new methods to Child without touching Parent. The parent is often called the base class and the child the derived class or subclass.`,
          `The word extends does two things at once. It sets Child.prototype to an object whose prototype is Parent.prototype, so instance lookups walk from the child to the parent. It also sets the prototype of the Child function itself to Parent, so static members are inherited too. We come back to both chains in section four.`,
          `Inheritance describes an is-a relationship. A savings account is an account. If you find yourself saying that one thing merely has or uses another, you probably want a field that holds it and not an extends clause.`
        ],
        analogy: `A bakery that sells plain bread and a seeded loaf. The seeded loaf follows the plain recipe and adds one step: sprinkle seeds before baking. You do not write the whole recipe again, only the difference.`,
        code: `class Account {
  constructor(owner, balance = 0) {
    this.owner = owner;
    this.balance = balance;
  }
  deposit(amount) { this.balance += amount; return this; }
  summary() { return this.owner + ': ' + this.balance; }
}

class SavingsAccount extends Account {
  addInterest(rate) { this.balance += this.balance * rate; return this; }
}

const savings = new SavingsAccount('Neha', 1000);
savings.deposit(500).addInterest(0.02);
console.log(savings.summary());
console.log(savings instanceof Account, savings instanceof SavingsAccount);`,
        output: `It prints Neha: 1530 and then true true.`,
        note: `instanceof walks the prototype chain, so a SavingsAccount is an instance of both its own class and every ancestor.`,
        mistakes: [
          `Writing class SavingsAccount extends Account() with parentheses. That calls Account as a function and throws TypeError: Class constructor Account cannot be invoked without 'new'.`,
          `Extending a class before it is defined in the file. You get ReferenceError: Cannot access 'Account' before initialization.`,
          `Using inheritance only to reuse a few lines. A helper function or a field that holds another object is usually simpler.`
        ],
        subsections: [
          {
            heading: `1.1 The implicit constructor`,
            paragraphs: [
              `If a subclass has no constructor, the engine supplies one that forwards every argument to the parent: constructor(...args) { super(...args); }. For simple specializations that only add methods, you never need to write a constructor at all.`,
              `The moment you write your own constructor in a subclass, the forwarding stops being automatic. You decide what arguments to pass up, and you must call super yourself. The next section covers that rule.`
            ],
            analogy: `A franchise shop that follows head-office setup exactly. Nobody at the franchise writes a setup manual. The head-office manual is passed down as it is.`,
            code: `class Media {
  constructor(title, minutes) {
    this.title = title;
    this.minutes = minutes;
  }
}

class Podcast extends Media {}

const episode = new Podcast('Night Radio', 42);
console.log(episode);
console.log(episode.constructor.name);`,
            output: `It prints Podcast { title: 'Night Radio', minutes: 42 } and then Podcast.`,
            note: `The inspected object shows the subclass name even though Podcast has no code of its own, because the prototype chain begins at Podcast.prototype.`
          },
          {
            heading: `1.2 Extending older constructor functions`,
            paragraphs: [
              `The parent does not have to be a class. Any constructor function with a prototype works, which means you can extend legacy code, or a function from a library written before class existed. The right-hand side of extends can be any expression that evaluates to a constructor, or null.`,
              `This matters in real projects: old utilities, framework base types, and compiled code often expose constructor functions. A subclass can sit on top of them and add new behavior without rewriting what already works.`
            ],
            analogy: `A mechanic who adds a modern dashboard to a classic car. The engine under the hood is the old one and nobody needs to rebuild it.`,
            code: `function LegacyLogger(prefix) { this.prefix = prefix; }
LegacyLogger.prototype.log = function (message) {
  return this.prefix + ': ' + message;
};

class TimedLogger extends LegacyLogger {
  log(message) { return '[t] ' + super.log(message); }
}

console.log(new TimedLogger('app').log('started'));`,
            output: `It prints [t] app: started.`,
            note: `Extending a legacy function works only if it can be called with new. Arrow functions and generators cannot be parents.`
          }
        ]
      },
      {
        heading: `2. super() and the rules of derived constructors`,
        paragraphs: [
          `Inside a subclass constructor, you must call super(...) before you touch this. The call runs the parent constructor, and that is where the object is actually created. In a derived class, the instance does not exist when the constructor begins. It comes into being when super() returns, and this is bound to it only from that moment. Touch this earlier and you get ReferenceError: Must call super constructor in derived class before accessing 'this' or returning from derived constructor.`,
          `The reason is the order of construction. The parent must set up its part of the object first, so that the child never sees a half-built parent. It also lets the base class decide what the object really is, which matters when you extend built-ins such as Array or Error. Those need their own internal slots, and only the original constructor can create them.`,
          `You can run code before super(), as long as it does not use this. Computing arguments, validating input, or normalizing values is fine. If a derived constructor finishes without ever calling super, the engine throws the same ReferenceError at the closing brace.`
        ],
        analogy: `Building a house. The foundation has to be poured before anyone can hang a picture on a wall. You can order tiles and measure the rooms in advance, but you cannot put anything on a wall that does not exist yet.`,
        code: `class Appliance {
  constructor(watts) { this.watts = watts; }
}

class Heater extends Appliance {
  constructor(watts, room) {
    try {
      this.room = room; // Wrong way: this before super
    } catch (error) {
      console.log(error.name + ': ' + error.message);
    }
    super(watts);
    this.room = room; // Right way
  }
}

console.log(new Heater(1500, 'study'));`,
        output: `It prints ReferenceError: Must call super constructor in derived class before accessing 'this' or returning from derived constructor, and then Heater { watts: 1500, room: 'study' }.`,
        diagram: `new Heater(1500, 'study')
   |
   |- Heater constructor starts (this is NOT bound yet)
   |- super(watts)  ->  Appliance constructor creates the object
   |- this is now bound to the new object
   '- rest of Heater constructor runs`,
        note: `Arrow functions inside the constructor capture this lazily. An arrow defined before super() and called after it works. Called before it, it throws.`,
        mistakes: [
          `Writing a subclass constructor and forgetting super entirely. The error appears when the constructor ends, which makes it feel like it points at the wrong line.`,
          `Calling super() twice. The second call throws ReferenceError: Super constructor may only be called once.`,
          `Using super() outside a constructor, such as in a regular method. That is a SyntaxError: 'super' keyword unexpected here.`
        ],
        subsections: [
          {
            heading: `2.1 Work you can do before super()`,
            paragraphs: [
              `Before the super call, you can use the constructor's parameters, call functions, and build up values. You just cannot read or write this. A common use is to turn what the caller passes into what the parent expects: build a title from a date, apply a default, or trim a string.`,
              `Keep this part short. If you find a lot of logic stacked before super(), consider a static factory that prepares the arguments and then calls new. The static lesson shows that pattern.`
            ],
            analogy: `A cook measures and washes the ingredients before the stove is on. Prep work does not need the stove, as long as nothing gets cooked.`,
            code: `class Report {
  constructor(title) { this.title = title; }
}

class DailyReport extends Report {
  constructor(date) {
    const title = 'Daily ' + date.toISOString().slice(0, 10);
    super(title);
    this.date = date;
  }
}

const report = new DailyReport(new Date('2026-03-01T00:00:00Z'));
console.log(report.title);`,
            output: `It prints Daily 2026-03-01.`,
            note: `A throw before super() is perfectly fine. Validation errors raised there never expose a half-built object.`
          },
          {
            heading: `2.2 Subclass fields and the early-call trap`,
            paragraphs: [
              `Fields declared in a subclass are installed right after super() returns, not before. If the parent constructor calls a method that a subclass overrides, that override runs while the subclass fields do not exist yet. They read as undefined.`,
              `This bites people in frameworks where a base class calls an init or render hook from its constructor. The hook runs on the child's override but sees none of the child's field values. The cure is to avoid calling overridable methods from a constructor, or to have the hook not depend on subclass fields.`
            ],
            analogy: `A hotel front desk phones the room before the guest has arrived to ask what time they are checking out. The room phone rings, but nobody has unpacked, so the answer is blank.`,
            code: `class Notifier {
  constructor() { this.send(); }
  send() { console.log('base send'); }
}

class SmsNotifier extends Notifier {
  prefix = 'SMS';
  send() { console.log('prefix is', this.prefix); }
}

new SmsNotifier();`,
            output: `It prints prefix is undefined, because the override ran inside the parent constructor before the field prefix was initialized.`,
            note: `The same trap applies to getters. Anything reading a subclass field before super() returns sees undefined.`
          }
        ]
      },
      {
        heading: `3. Overriding methods and calling super.method()`,
        paragraphs: [
          `A subclass overrides a method by defining one with the same name. Calls on a subclass instance find the child's version first, because the lookup starts at the instance and walks up the chain. The parent's method is still there. It is simply hidden behind the child's.`,
          `Often you do not want to replace the parent's logic, only add to it. Inside a method, super.methodName(...) calls the version from the parent class, with this still set to the current instance. Think of it as the message: do what the parent would do, and I will add my part before or after.`,
          `An overriding method should keep the contract of the original. If the parent returns a number, the child should return a number. Changing the return type or throwing on inputs the parent accepted makes code that works with the parent break when handed a child, and those bugs are hard to spot because the call site looks innocent.`
        ],
        analogy: `A courier company has a standard delivery price. For fragile goods the clerk starts from the standard price and adds a handling charge. The clerk does not throw out the price list and invent a new one.`,
        code: `class Parcel {
  constructor(kg) { this.kg = kg; }
  cost() { return 50 + this.kg * 10; }
}

class FragileParcel extends Parcel {
  cost() { return super.cost() + 25; }
}

console.log(new Parcel(2).cost(), new FragileParcel(2).cost());`,
        output: `It prints 70 95.`,
        note: `super.method() uses the current this. The parent code runs against the child instance, which is why the child's fields are visible to it.`,
        mistakes: [
          `Forgetting super.cost() and recomputing the parent's formula inside the child. When the parent's formula changes, the child quietly goes out of date.`,
          `Calling this.cost() inside the override of cost, which recurses forever and ends in RangeError: Maximum call stack size exceeded.`,
          `Changing the number or meaning of the parameters in an override so that existing callers pass the wrong thing.`
        ],
        subsections: [
          {
            heading: `3.1 Overriding getters and setters`,
            paragraphs: [
              `Accessors override like methods, and super.prop reads through the parent's getter. There is one catch: a getter and a setter with the same name are a pair on a single property. If the child defines only a getter, the inherited setter is hidden, and an assignment fails silently or throws, depending on strict mode.`,
              `So when you override one half, define both halves, or deliberately make the property read-only.`
            ],
            analogy: `A payslip with a base amount printed by head office. A team lead's payslip applies a multiplier to the printed amount. The calculation reads from the parent's number and does not replace it.`,
            code: `class Employee {
  constructor(base) { this.base = base; }
  get pay() { return this.base; }
}

class Lead extends Employee {
  get pay() { return super.pay * 1.5; }
}

console.log(new Employee(2000).pay, new Lead(2000).pay);`,
            output: `It prints 2000 3000.`,
            note: `Object.getOwnPropertyDescriptor(Lead.prototype, 'pay') will show a get function and set as undefined. That is how you confirm a hidden setter.`
          },
          {
            heading: `3.2 The template-method pattern`,
            paragraphs: [
              `A very practical use of overriding is a base class that defines a skeleton and calls small hook methods that subclasses fill in. The base class controls the order of steps. Each subclass controls the details of one step. Report builders, importers, and test fixtures often work this way.`,
              `The hooks should have sensible defaults in the base class, so a subclass only overrides what it needs. Keep the hooks small and name them for what they do.`
            ],
            analogy: `An assembly line with a fixed sequence of stations. The factory decides the order. Each model of product swaps in its own tool at one or two stations.`,
            code: `class ReportBuilder {
  build(rows) {
    return this.header() + '\\n' + rows.map((row) => this.line(row)).join('\\n');
  }
  header() { return 'ITEM'; }
  line(row) { return row.name; }
}

class PriceBuilder extends ReportBuilder {
  header() { return super.header() + ' | PRICE'; }
  line(row) { return row.name + ' | ' + row.price; }
}

console.log(new PriceBuilder().build([{ name: 'pen', price: 5 }, { name: 'ink', price: 9 }]));`,
            output: `It prints three lines: ITEM | PRICE, then pen | 5, then ink | 9.`,
            note: `build() calls this.header() and this.line(), so it automatically uses the subclass versions. That late binding is the whole point.`
          }
        ]
      },
      {
        heading: `4. How extends wires the prototype chains`,
        paragraphs: [
          `Under the hood, class Child extends Parent sets up two separate links. Child.prototype gets its internal prototype set to Parent.prototype. That chain handles instance lookups: instance, then Child.prototype, then Parent.prototype, then Object.prototype. The Child constructor function also gets its own internal prototype set to Parent. That chain handles static lookups.`,
          `When you call a method on an instance, the engine looks for an own property first, then follows the prototype link one step at a time until it finds the name or reaches null. A subclass method shadows a parent method of the same name simply because it is found first.`,
          `The second chain is the reason subclasses inherit static members, and it is also why super in a constructor works: super(...) calls the function found through Object.getPrototypeOf(Child), which is Parent.`
        ],
        analogy: `Two phone directories at a company. One lists people and where to find them. The other lists departments and who they report to. Both end up at the same head office, but you consult the right one depending on the question.`,
        code: `class Animal {
  breathe() { return 'breathing'; }
}
class Bird extends Animal {
  fly() { return 'flapping'; }
}

const robin = new Bird();
console.log(Object.getPrototypeOf(robin) === Bird.prototype);
console.log(Object.getPrototypeOf(Bird.prototype) === Animal.prototype);
console.log(Object.getPrototypeOf(Bird) === Animal);
console.log(robin.breathe(), robin.fly());`,
        output: `It prints true, true, true, and then breathing flapping.`,
        diagram: `instance chain                         static chain

robin                                  Bird
  |                                      |
  v                                      v
Bird.prototype                         Animal
  |                                      |
  v                                      v
Animal.prototype                       Function.prototype
  |
  v
Object.prototype`,
        note: `The chain is live. If you add a method to Animal.prototype after the class definitions, robin sees it right away.`,
        mistakes: [
          `Replacing Child.prototype with a fresh object after the class is defined. The prototype property of a class is read-only, so this fails in strict mode with TypeError: Cannot assign to read only property 'prototype'.`,
          `Reaching for __proto__ in new code. Use Object.getPrototypeOf and Object.setPrototypeOf, or better, avoid changing prototypes at runtime at all.`,
          `Assuming the static chain and the instance chain are the same. They are separate and meet only at Function.prototype and Object.prototype.`
        ],
        subsections: [
          {
            heading: `4.1 Shadowing and the lookup order`,
            paragraphs: [
              `Shadowing is what overriding is, seen from the engine's side. When two objects on the chain define the same name, the first one found wins. Remove the nearer one and the farther one becomes visible again, which is a neat way to see the chain in action.`,
              `In real code you will not delete prototype methods. But the experiment explains a class of bugs where an unexpected own property hides a method, for instance when a field and a method share a name.`
            ],
            analogy: `A transparent sheet laid over a printed form. The writing on the top sheet hides what is underneath. Lift the sheet and the printed line shows again.`,
            code: `class Plan {
  price() { return 10; }
}
class ProPlan extends Plan {
  price() { return 25; }
}

const plan = new ProPlan();
console.log(plan.price());
delete ProPlan.prototype.price;
console.log(plan.price());`,
            output: `It prints 25 and then 10.`,
            note: `A field named price on the instance would hide both methods. Fields and methods with the same name are a classic source of confusion.`
          },
          {
            heading: `4.2 Why super does not follow this`,
            paragraphs: [
              `A method that uses super keeps a hidden internal reference called its home object, which is the object the method was defined on. super.x does not look at the prototype of this. It looks at the prototype of the home object. The home object is fixed when the class is evaluated and does not change when you call the method on something else.`,
              `That is why super is not just a shortcut for Object.getPrototypeOf(this). The example below borrows a method from one class and runs it with an instance of another. The call still reaches the parent of the original home.`
            ],
            analogy: `A letter signed by one office stays tied to that office's chain of command, even if a different office photocopies and sends it.`,
            code: `class A {
  who() { return 'A'; }
}
class B extends A {
  who() { return 'B>' + super.who(); }
}
class C extends A {
  who() { return 'C'; }
}

const borrowed = B.prototype.who;
console.log(borrowed.call(new C()));`,
            output: `It prints B>A. The super call went to the parent of B.prototype, not to anything related to the C instance.`,
            note: `Methods defined with method syntax have a home object. A function expression assigned to a property does not, so it cannot use super.`
          }
        ]
      },
      {
        heading: `5. Abstract-style bases and constructor edge cases`,
        paragraphs: [
          `JavaScript has no abstract keyword, but you can get close. Inside a constructor, new.target refers to the class that new was actually called on. A base class can compare it with itself and refuse direct construction. A method meant to be overridden can throw a clear error that names the class that forgot to override it.`,
          `This pattern is useful when a base class describes a shape of behavior without making sense on its own, such as a payment method or a shape with an area. It does not give you compile-time checks the way TypeScript does, but it fails early and with a useful message.`,
          `A handful of constructor edge cases are worth knowing. A derived constructor may return only an object or undefined. The value after extends must be a constructor or null. And any class that extends another is checked at definition time, not at call time.`
        ],
        analogy: `A form template stamped DRAFT. Nobody can file it as it is, but every department copies it and fills in its own fields.`,
        code: `class Shape {
  constructor() {
    if (new.target === Shape) throw new TypeError('Shape is abstract');
  }
  area() { throw new Error(this.constructor.name + ' must implement area()'); }
}

class Circle extends Shape {
  constructor(radius) { super(); this.radius = radius; }
  area() { return +(Math.PI * this.radius ** 2).toFixed(2); }
}
class Blob extends Shape {}

try { new Shape(); } catch (error) { console.log(error.message); }
console.log(new Circle(2).area());
try { new Blob().area(); } catch (error) { console.log(error.message); }`,
        output: `It prints Shape is abstract, then 12.57, then Blob must implement area().`,
        note: `new.target is undefined when a function is called without new, which makes it a handy guard in plain constructor functions too.`,
        mistakes: [
          `Throwing a generic Error with no mention of the missing override. The message should name the class, so you can find the culprit without a debugger.`,
          `Checking this.constructor === Shape instead of new.target. That also works, but only after this exists, so in a derived class it must come after super().`,
          `Putting required logic in an abstract method and forgetting to test that every subclass overrides it.`
        ],
        subsections: [
          {
            heading: `5.1 What a derived constructor may return`,
            paragraphs: [
              `A base class constructor can return any value, and primitives are ignored. A derived constructor is stricter. It may return an object, or nothing at all. Returning a number, a string, or null throws a TypeError at that point.`,
              `You will rarely want to return anything from a constructor. The rule matters because tools that generate code sometimes append a stray return, and the TypeError is the only clue.`
            ],
            analogy: `A bank clerk may hand back a receipt or nothing. Handing over a random coin instead of a receipt is not an accepted way to finish the transaction.`,
            code: `class Base {}
class Odd extends Base {
  constructor() {
    super();
    return 7;
  }
}

try {
  new Odd();
} catch (error) {
  console.log(error.name + ': ' + error.message);
}`,
            output: `It prints TypeError: Derived constructors may only return object or undefined.`,
            note: `Returning undefined explicitly is fine and is the same as having no return statement.`
          },
          {
            heading: `5.2 What extends accepts`,
            paragraphs: [
              `The expression after extends is evaluated at the time the class is defined. It has to be a constructor, meaning a function that can be called with new, or null. Passing a number, an arrow function, or undefined gives TypeError: Class extends value ... is not a constructor or null.`,
              `The common real-world cause is an import that came back undefined because of a circular dependency or a typo in the export name. When you see this error, log the value before the class line to find out what you actually imported.`
            ],
            analogy: `A franchise application that names a parent company. If the named company does not exist, the application is rejected on the spot, before any shop is built.`,
            code: `try {
  class Bad extends 42 {}
} catch (error) {
  console.log(error.message);
}

const notAClass = () => {};
try {
  class AlsoBad extends notAClass {}
} catch (error) {
  console.log(error.message);
}`,
            output: `It prints Class extends value 42 is not a constructor or null and then Class extends value () => {} is not a constructor or null.`,
            note: `An undefined import reads as Class extends value undefined is not a constructor or null. That wording is a strong hint that a module did not export what you expected.`
          }
        ]
      },
      {
        heading: `6. Designing hierarchies: substitutability and composition`,
        paragraphs: [
          `Inheritance is easy to write and hard to live with. A subclass is tightly coupled to its parent's implementation, not only its public behavior. When the parent changes how its methods call each other, subclasses that depended on the old internal order can break. This is known as the fragile base class problem.`,
          `A good test is substitutability: code written against the parent should keep working when you hand it any child. If a child needs special handling at the call site, then the is-a claim is false and inheritance is the wrong tool.`,
          `Composition is the common alternative. Instead of extending a class, you hold another object in a field and delegate to it. The coupling goes through a small public interface, and you can swap parts at runtime. Many teams use shallow inheritance, one or two levels at most, for true is-a relationships, and composition for everything else.`
        ],
        analogy: `A restaurant can hire a chef who also happens to be a baker, but it is easier to hire a chef and a baker and let them work together. Each can be replaced without rearranging the other.`,
        code: `class Basket {
  items = [];
  add(item) { this.items.push(item); }
  addAll(list) { for (const item of list) this.add(item); }
}

class CountingBasket extends Basket {
  added = 0;
  add(item) { this.added += 1; super.add(item); }
  addAll(list) { this.added += list.length; super.addAll(list); }
}

const basket = new CountingBasket();
basket.addAll(['soap', 'tea', 'rice']);
console.log(basket.added);`,
        output: `It prints 6, not 3, because addAll counts the list and then the parent's addAll calls the overridden add for each item.`,
        note: `If the parent had implemented addAll with a direct push, the count would be 3 and the code would look correct. The child depends on a hidden detail of the parent.`,
        mistakes: [
          `Building a deep chain of five or six classes where each adds one method. Changing anything near the top breaks something far below.`,
          `Overriding both a method and the method it calls, then double-counting or double-logging.`,
          `Using extends to share code between unrelated types, such as User extends Logger, only because both need logging.`
        ],
        subsections: [
          {
            heading: `6.1 A subclass that breaks its parent's promise`,
            paragraphs: [
              `The textbook example is a square extending a rectangle. A rectangle lets you change the width without touching the height. A square cannot honor that, so its override changes both. Code that stretches a rectangle by setting its width now gets a different area when handed a square.`,
              `Nothing in the language flags this. The code is legal and the results are wrong. Only a test written against the parent's behavior, run against every subclass, will notice.`
            ],
            analogy: `A sign shop that promises to make a banner twice as wide without changing its height. A square banner cannot be widened without growing taller, so the promise is broken.`,
            code: `class Rectangle {
  constructor(width, height) { this.width = width; this.height = height; }
  setWidth(width) { this.width = width; }
  area() { return this.width * this.height; }
}

class Square extends Rectangle {
  constructor(side) { super(side, side); }
  setWidth(width) { this.width = width; this.height = width; }
}

function stretch(shape) { shape.setWidth(10); return shape.area(); }
console.log(stretch(new Rectangle(2, 3)), stretch(new Square(3)));`,
            output: `It prints 30 100. The rectangle gives the expected 10 by 3, while the square gives 10 by 10.`,
            note: `A common fix is to stop inheriting and make both types implement a smaller shared interface, such as area().`
          },
          {
            heading: `6.2 Delegating with composition`,
            paragraphs: [
              `Here an Alert does not extend an email class or an SMS class. It holds a sender object and calls its send method. Swapping the channel means passing a different object, with no new subclass and no change to Alert.`,
              `The only agreement between the two sides is the method name and its arguments. That is a much smaller promise than the whole implementation of a parent class, so it is easier to keep.`
            ],
            analogy: `A manager who sends an announcement through whichever channel the company currently uses, posting on a board or sending a message. The manager does not become a notice board.`,
            code: `class EmailSender {
  send(message) { return 'email: ' + message; }
}
class SmsSender {
  send(message) { return 'sms: ' + message; }
}

class Alert {
  constructor(sender) { this.sender = sender; }
  fire(text) { return this.sender.send(text.toUpperCase()); }
}

console.log(new Alert(new EmailSender()).fire('disk full'));
console.log(new Alert(new SmsSender()).fire('disk full'));`,
            output: `It prints email: DISK FULL and then sms: DISK FULL.`,
            note: `In TypeScript you would describe the sender with an interface. In plain JavaScript the shared method name is the interface.`
          }
        ]
      }
    ],
    challenge: `Create a Staff class with a name, a monthly salary, and a pay() method that returns the salary. Add an Intern subclass whose pay is 40 percent of the base pay, using super.pay(). Add a Manager subclass that takes an extra bonus argument, calls super correctly, and adds the bonus to the base pay. Put one of each in an array and print every name with its pay on one line.`,
    solution: `class Staff {
  constructor(name, monthly) {
    this.name = name;
    this.monthly = monthly;
  }
  pay() { return this.monthly; }
}

class Intern extends Staff {
  pay() { return super.pay() * 0.4; }
}

class Manager extends Staff {
  constructor(name, monthly, bonus) {
    super(name, monthly);
    this.bonus = bonus;
  }
  pay() { return super.pay() + this.bonus; }
}

const team = [new Staff('Ravi', 50000), new Intern('Tara', 50000), new Manager('Om', 50000, 8000)];
console.log(team.map((person) => person.name + ':' + person.pay()).join(', '));`,
    miniProject: {
      title: `Event ticket pricing hierarchy`,
      description: [
        `This project uses an abstract base class guarded by new.target, two subclasses that override pay logic with super, one subclass with its own constructor and extra field, and instanceof checks on a mixed list.`,
        `Try adding a third ticket type, and notice that the code that totals the prices does not need to change.`
      ],
      code: `class Ticket {
  constructor(event, seat) {
    if (new.target === Ticket) throw new TypeError('Ticket is abstract');
    this.event = event;
    this.seat = seat;
  }
  price() { return 200; }
  describe() { return this.event + ' / seat ' + this.seat + ' / Rs ' + this.price(); }
}

class StudentTicket extends Ticket {
  price() { return super.price() * 0.5; }
}

class VipTicket extends Ticket {
  constructor(event, seat, lounge) {
    super(event, seat);
    this.lounge = lounge;
  }
  price() { return super.price() + 300; }
  describe() { return super.describe() + ' / lounge ' + this.lounge; }
}

const tickets = [new StudentTicket('Jazz Night', 'C4'), new VipTicket('Jazz Night', 'A1', 'East')];
for (const ticket of tickets) console.log(ticket.describe());
console.log(tickets.reduce((sum, ticket) => sum + ticket.price(), 0));
console.log(tickets.every((ticket) => ticket instanceof Ticket));
try { new Ticket('x', 'y'); } catch (error) { console.log(error.message); }`,
      output: `It prints Jazz Night / seat C4 / Rs 100, then Jazz Night / seat A1 / Rs 500 / lounge East, then 600, then true, then Ticket is abstract.`
    },
    commonMistakes: [
      `Using this in a derived constructor before super(), which gives ReferenceError: Must call super constructor in derived class before accessing 'this' or returning from derived constructor.`,
      `Forgetting super() altogether in a subclass that defines its own constructor.`,
      `Calling overridable methods from a base constructor and reading subclass fields that are not initialized yet.`,
      `Overriding a method and silently changing its parameters or return type.`,
      `Overriding only the getter of an accessor pair and losing the inherited setter.`,
      `Extending an import that turned out to be undefined, producing Class extends value undefined is not a constructor or null.`,
      `Using inheritance for code reuse between things that are not really the same kind, instead of composition.`,
      `Building long inheritance chains that make every change risky.`
    ],
    bestPractices: [
      `Keep hierarchies shallow. One or two levels covers most real needs.`,
      `Call super() as the first statement in a derived constructor unless you have a clear reason to prepare arguments.`,
      `Use super.method() when you extend behavior, and write a full override only when you truly replace it.`,
      `Never call overridable methods from a constructor. If you must, make them independent of subclass fields.`,
      `Write tests against the parent's behavior and run them for each subclass to prove substitutability.`,
      `Prefer composition when the relationship is has-a or uses-a.`,
      `Guard abstract bases with new.target and throw errors that name the missing override.`,
      `Document which methods are designed to be overridden. Everything else should be treated as fixed.`
    ],
    summary: [
      `extends links two chains: instance lookups through Child.prototype to Parent.prototype, and static lookups through Child to Parent.`,
      `A derived constructor must call super() before using this, because the parent constructor creates the object.`,
      `Subclass fields appear after super() returns, so a parent constructor cannot see them.`,
      `Overrides win because lookup finds the nearest definition first. super.method() reaches the parent's version.`,
      `super uses the method's home object, not the runtime this, to find the parent.`,
      `new.target lets a base class refuse direct instantiation, which gives you abstract-style bases.`,
      `A derived constructor may return only an object or undefined, and extends needs a constructor or null.`,
      `Inheritance couples you to the parent's internals. Use it for real is-a relationships and prefer composition otherwise.`
    ],
    reviewQuestions: [
      {
        question: `Why does JavaScript require super() before this in a derived constructor?`,
        answer: `In a derived class, the object is created by the base class constructor, not by the subclass. Until super() returns, there is no object to bind to this. Touching this earlier throws a ReferenceError. This ordering also guarantees the parent finishes setting up its part first, and it is what lets subclasses of built-ins such as Array and Error work correctly.`,
        code: `class Parent { constructor() { this.ready = true; } }
class Child extends Parent {
  constructor() {
    super();
    this.extra = 1;
  }
}
console.log(new Child());`
      },
      {
        question: `What does extends do to the prototype chains?`,
        answer: `It sets Child.prototype's prototype to Parent.prototype, which handles instance method lookup, and it sets Child's own prototype to Parent, which handles inherited static members. The two chains are separate.`,
        code: `class P {}
class C extends P {}
console.log(Object.getPrototypeOf(C.prototype) === P.prototype, Object.getPrototypeOf(C) === P);`
      },
      {
        question: `A parent constructor calls this.init(), and the subclass overrides init to use a field. Why is the field undefined?`,
        answer: `Subclass fields are initialized right after super() returns. The parent constructor runs before that, so the overridden init method executes while the field does not yet exist. Avoid calling overridable methods from a constructor.`
      },
      {
        question: `How do you make a class abstract in plain JavaScript?`,
        answer: `Check new.target in the base constructor and throw if it equals the base class. Methods that subclasses must provide can throw an error that names this.constructor.name. This only fails at runtime, unlike an abstract class in TypeScript.`,
        code: `class Payment {
  constructor() {
    if (new.target === Payment) throw new TypeError('abstract');
  }
}
class Card extends Payment {}
console.log(new Card() instanceof Payment);`
      }
    ],
    faq: [
      {
        question: `What is the difference between extends and super in JavaScript?`,
        answer: `extends sets up the inheritance relationship when you define a class. super is used inside the subclass: super(...) calls the parent constructor, and super.method() calls a parent method.`
      },
      {
        question: `Can a JavaScript class extend multiple classes?`,
        answer: `No. A class has exactly one parent. To combine behaviors you use mixins, which are functions that take a class and return a subclass, or you use composition. The mixins lesson in this module covers the pattern.`
      },
      {
        question: `Why do I get 'Must call super constructor in derived class'?`,
        answer: `Your subclass constructor either uses this before calling super() or finishes without calling super() at all. Add super(...) with the arguments the parent expects, and put it before any this access.`,
        code: `class Vehicle { constructor(wheels) { this.wheels = wheels; } }
class Bike extends Vehicle {
  constructor() { super(2); this.pedals = true; }
}
console.log(new Bike());`
      },
      {
        question: `Should I use inheritance or composition?`,
        answer: `Use inheritance when the subclass really is a more specific version of the parent and can be used wherever the parent is expected. Use composition when one object merely uses another, or when you want to swap the behavior at runtime.`
      }
    ],
    furtherReading: [
      { label: 'MDN: extends', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes/extends' },
      { label: 'MDN: super', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/super' },
      { label: 'MDN: new.target', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/new.target' },
      { label: 'MDN: Inheritance and the prototype chain', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Inheritance_and_the_prototype_chain' },
      { label: 'ECMAScript specification', url: 'https://tc39.es/ecma262/' }
    ],
    related: [
      { label: 'Class basic syntax', path: '/javascript/v1/classes/basic-syntax' },
      { label: 'Static properties and methods', path: '/javascript/v1/classes/static-properties' },
      { label: 'Extending built-in classes', path: '/javascript/v1/classes/extending-built' },
      { label: 'Mixins', path: '/javascript/v1/classes/mixins' }
    ]
  },
  'static-properties': {
    title: `JavaScript Static Properties and Methods: Factories, Counters and Registries`,
    subtitle: `Put data and behavior on the class itself, learn how subclasses inherit it, and use static blocks to set up class-level state.`,
    metaTitle: `JavaScript Static Methods and Properties | Learnbyte`,
    metaDescription: `Learn JavaScript static properties and methods: static fields, factory methods, counters, registries, inheritance of statics, and static initialization blocks.`,
    keywords: ['javascript static methods', 'static properties', 'static class fields', 'static factory method', 'static initialization block', 'class inheritance statics'],
    level: 'intermediate',
    readTime: 19,
    introduction: [
      `Some information belongs to a single object: this parking ticket's plate number, this invoice's total. Other information belongs to the whole idea of tickets and invoices: how many have been issued, what the hourly rate table looks like, how to build one from a text line. Storing that kind of shared information on every instance is wasteful and error-prone. JavaScript static properties and methods put it on the class itself.`,
      `Statics are easy to write and easy to misuse. The most common trouble is this: inside a static method it points at the class that was used for the call, which is not always the class you wrote the method in. A second source of surprises is inheritance, because subclasses see parent statics through a prototype chain, and assigning through the subclass creates a new property instead of updating the parent's.`,
      `We start with static methods, move on to static fields, then factories, then inheritance, then the static initialization block, and finish with design guidance on when a static is the wrong choice.`
    ],
    prerequisites: [
      `You should know class basics: constructors, instance methods, fields, and how this works in a method.`,
      `You should have read the inheritance lesson, or at least know what extends and super do.`,
      `Node 20 or a recent browser console is enough to run the snippets.`
    ],
    sections: [
      {
        heading: `1. Static methods: behavior that belongs to the class`,
        paragraphs: [
          `A static method is declared with the static keyword in front of a normal method. It becomes a property of the class constructor itself, not of its prototype. You call it as ClassName.method(), and instances do not have it. A static method is the right place for a function that is related to the class but does not need any particular instance to do its work.`,
          `Typical uses are conversion helpers, comparison functions for sorting, parsers that turn text into an instance, and small utilities such as validators. The class acts as a namespace, grouping related functions under one name.`,
          `Internally, the engine defines the method as an own property of the constructor function. That is why Temperature.fromFahrenheit works and why an instance cannot reach it: the instance's prototype chain leads to Temperature.prototype, and the static lives one level above that, on Temperature.`
        ],
        analogy: `A coffee shop has a menu board on the wall that lists prices and sizes. The board belongs to the shop, not to any one cup. A cup in your hand does not carry the price list.`,
        code: `class Temperature {
  constructor(celsius) { this.celsius = celsius; }
  static fromFahrenheit(degrees) {
    return new Temperature((degrees - 32) * 5 / 9);
  }
}

const boiling = Temperature.fromFahrenheit(212);
console.log(boiling.celsius);
console.log(typeof boiling.fromFahrenheit, typeof Temperature.fromFahrenheit);`,
        output: `It prints 100 and then undefined function.`,
        note: `Calling a static through an instance, boiling.fromFahrenheit(212), throws TypeError: boiling.fromFahrenheit is not a function.`,
        mistakes: [
          `Calling a static method on an instance. The method is not on the prototype chain of instances, so the call throws TypeError: x.method is not a function.`,
          `Declaring a helper as an instance method when it never uses this. It then needs an object just to be called.`,
          `Writing static as a field-like name without a body, for example static fromKm: it creates a static field that is undefined, not a method.`
        ],
        subsections: [
          {
            heading: `1.1 Static comparators for sorting`,
            paragraphs: [
              `Array.prototype.sort wants a function that takes two items and returns a negative, zero, or positive number. A static method is a natural home for it, because it compares two instances and does not belong to either one.`,
              `Because the method does not use this, you can pass it directly to sort without binding. That makes the call site read like a sentence: sort by marks.`
            ],
            analogy: `A teacher ranking exam papers uses a rule written on the staff-room wall, not a rule printed on each paper.`,
            code: `class Student {
  constructor(name, marks) { this.name = name; this.marks = marks; }
  static byMarksDescending(a, b) { return b.marks - a.marks; }
}

const roster = [new Student('Kabir', 71), new Student('Isha', 94), new Student('Leela', 82)];
roster.sort(Student.byMarksDescending);
console.log(roster.map((student) => student.name));`,
            output: `It prints [ 'Isha', 'Leela', 'Kabir' ].`,
            note: `If the static method used this, passing it to sort would lose the class. Write it without this or call it through an arrow.`
          },
          {
            heading: `1.2 What this means inside a static method`,
            paragraphs: [
              `Inside a static method, this is whatever sits to the left of the dot at the call site. For Config.describe(), that is the Config class, so this.env reads a static field. If you detach the method and call it bare, this is undefined, just like with instance methods.`,
              `Using this inside static methods, instead of the class name, makes them behave correctly for subclasses. We use that in the factory and inheritance sections. For plain helpers, the class name is clearer.`
            ],
            analogy: `A notice that reads 'this office closes at five'. The word this depends on which office you are standing in when you read it.`,
            code: `class Config {
  static env = 'dev';
  static describe() { return 'env=' + this.env; }
}

console.log(Config.describe());

const detached = Config.describe;
try {
  detached();
} catch (error) {
  console.log(error.message);
}`,
            output: `It prints env=dev and then Cannot read properties of undefined (reading 'env').`,
            note: `Static methods are not bound automatically. If you need to pass one as a callback and it uses this, bind it to the class.`
          }
        ]
      },
      {
        heading: `2. Static fields: counters, registries and constants`,
        paragraphs: [
          `A static field is declared with static in front of a field: static nextId = 1. It is created once when the class is defined and lives on the constructor. Every instance and every method can read it through the class name, and all of them see the same value, so changes made in one place are visible everywhere.`,
          `That makes static fields good for shared counters, lookup tables, registries of plugins, and constants. It also makes them a form of global state. A global that anybody can change is a classic source of hard-to-reproduce bugs, so keep the surface small and prefer reading statics over writing them.`,
          `Static fields are initialized in the order they appear in the class body, after the class binding exists, so a static field can refer to the class by its own name. They are evaluated once, at definition time, not per instance.`
        ],
        analogy: `The ticket-number roll in a cinema. Each ticket carries its own number, but there is one roll, kept at the counter, and every ticket takes the next number from it.`,
        code: `class Order {
  static nextId = 1;
  constructor() { this.id = Order.nextId++; }
}

new Order();
new Order();
const third = new Order();
console.log(third.id, Order.nextId);`,
        output: `It prints 3 4.`,
        note: `Order.nextId++ reads and writes the class property. Writing this.nextId++ in the constructor would create an own property on the instance instead, and the shared counter would never move.`,
        mistakes: [
          `Using this.count++ in a constructor expecting a shared counter. this is the instance, so the class value stays at its starting value.`,
          `Putting a mutable object in a static field and mutating it from many places. The state is shared across the whole program, including tests.`,
          `Reading a static field through an instance, order.nextId. It is undefined, because instances do not see statics.`
        ],
        subsections: [
          {
            heading: `2.1 A plugin registry`,
            paragraphs: [
              `A registry is a static Map that stores named entries, plus static methods to add and look them up. Applications use this for plugins, command handlers, and format converters. The class acts as the one place everyone goes to find things.`,
              `The register method returns the class, which allows chaining. The run method fails loudly with a clear message when an entry is missing, which beats returning undefined and failing later.`
            ],
            analogy: `A phone directory at a reception desk. People add their names and numbers, and callers look names up. Calling a name that is not listed gets a clear 'not found' answer.`,
            code: `class Plugin {
  static registry = new Map();

  static register(name, handler) {
    this.registry.set(name, handler);
    return this;
  }

  static run(name, ...args) {
    const handler = this.registry.get(name);
    if (!handler) throw new Error('No plugin named ' + name);
    return handler(...args);
  }
}

Plugin.register('double', (n) => n * 2).register('negate', (n) => -n);
console.log(Plugin.run('double', 21));
try { Plugin.run('square', 3); } catch (error) { console.log(error.message); }
console.log([...Plugin.registry.keys()]);`,
            output: `It prints 42, then No plugin named square, then [ 'double', 'negate' ].`,
            note: `A Map keeps insertion order, which is why the keys come out in the order they were registered.`
          },
          {
            heading: `2.2 Constants and frozen tables`,
            paragraphs: [
              `A constant table of rates, limits, or labels is a good fit for a static field. Wrapping it in Object.freeze prevents accidental changes. Freeze is shallow, so nested objects need their own freeze if they must stay fixed too.`,
              `Instances reach the table through the class name. They do not see it as their own property, which keeps instance objects small and makes logging them cleaner.`
            ],
            analogy: `The rate card pinned behind a courier counter. Staff can read it all day, but nobody is allowed to scribble on it.`,
            code: `class Shipping {
  static RATES = Object.freeze({ standard: 40, express: 120 });
  cost(kind) { return Shipping.RATES[kind] ?? 0; }
}

const shipping = new Shipping();
console.log(shipping.RATES, shipping.cost('express'));
Shipping.RATES.express = 1;
console.log(Shipping.RATES.express);`,
            output: `It prints undefined 120 and then 120. The assignment is ignored silently in sloppy code. In strict code it would throw TypeError: Cannot assign to read only property 'express'.`,
            note: `A frozen object throws on writes only in strict mode. Modules and class bodies are strict, plain scripts are not.`
          }
        ]
      },
      {
        heading: `3. Static factory methods`,
        paragraphs: [
          `A class can have only one constructor, but there are often several natural ways to build an object: from a number in one unit, from a text line, from a database row. A static factory method gives each way its own descriptive name. Distance.fromKm(2.5) says more than a constructor that guesses the unit from a second argument.`,
          `Factories can also validate input, reuse existing instances, or return a subtype. The constructor stays simple and expects clean data, while the factory deals with the messy world. If you want factories to work with subclasses, build the instance with new this(...) instead of new ClassName(...). Then GroupBooking.parse returns a GroupBooking.`,
          `A factory is called through the class, so this is the class. That is the reason new this works, and it is also the reason you must not detach a factory and call it bare.`
        ],
        analogy: `A tailor who takes orders in several ways: by measurements, by a sample garment, or by catalog size. Each route has its own form, but they all end up with the same kind of finished suit.`,
        code: `class Distance {
  constructor(meters) { this.meters = meters; }
  static fromKm(km) { return new Distance(Math.round(km * 1000)); }
  static fromMiles(miles) { return new Distance(Math.round(miles * 1609.344)); }
  toString() { return this.meters + ' m'; }
}

console.log(String(Distance.fromKm(2.5)), String(Distance.fromMiles(1)));`,
        output: `It prints 2500 m 1609 m.`,
        note: `A private constructor is not possible in JavaScript, so nothing stops callers from using new directly. Document the factory as the preferred route.`,
        mistakes: [
          `Writing two constructors to support two input shapes. You get SyntaxError: A class may only have one constructor.`,
          `Hard-coding new ClassName inside a factory, which makes subclasses return the parent type.`,
          `Doing slow work such as network calls in a static factory without making it clear. Name such methods so the cost is visible, and return a promise.`
        ],
        subsections: [
          {
            heading: `3.1 Parsing factories that respect subclasses`,
            paragraphs: [
              `A parse method takes text, checks it, and builds an instance. By writing new this inside it, you let any subclass reuse the parser and still get its own type back. Validation belongs in the factory, so the constructor can assume it received sensible values.`,
              `Errors raised in the factory should say what was wrong with the input, ideally echoing the bad text. A message such as Bad booking text: x:0 tells the next developer exactly what to look for.`
            ],
            analogy: `A reception clerk reads a handwritten note, checks it makes sense, and fills in the proper booking form. A group desk clerk uses the same process but fills in a group form.`,
            code: `class Booking {
  constructor(guest, nights) { this.guest = guest; this.nights = nights; }

  static parse(text) {
    const [guest, nights] = text.split(':');
    const count = Number(nights);
    if (!guest || !Number.isInteger(count) || count < 1) {
      throw new TypeError('Bad booking text: ' + text);
    }
    return new this(guest.trim(), count);
  }
}

class GroupBooking extends Booking {}

const group = GroupBooking.parse('Mira : 3');
console.log(group instanceof GroupBooking, group.nights);
try { Booking.parse('x:0'); } catch (error) { console.log(error.message); }`,
            output: `It prints true 3 and then Bad booking text: x:0.`,
            note: `If you wrote new Booking inside parse, the first line would print false, because the subclass would get a plain Booking back.`
          },
          {
            heading: `3.2 A cached single instance`,
            paragraphs: [
              `A static method can keep one instance and hand it out each time. This is the singleton idea, used for things such as settings or a connection helper that should exist once. The logical-assignment operator ??= creates the instance only when the field is still null or undefined.`,
              `Use this with care. A singleton is global state in a polite uniform, and it makes testing awkward. It is a good fit for read-only configuration and a poor fit for anything that changes while the program runs.`
            ],
            analogy: `A company has one official stamp in the manager's drawer. Anyone who needs it asks for that same stamp. Nobody orders a second one.`,
            code: `class Settings {
  static instance = null;
  static created = 0;

  constructor() { Settings.created += 1; }

  static get() {
    return this.instance ??= new Settings();
  }
}

console.log(Settings.get() === Settings.get());
console.log(Settings.created);`,
            output: `It prints true and then 1.`,
            note: `If a subclass inherits this get method, this.instance would read the parent's value through the chain. Test subclass behavior before depending on it.`
          }
        ]
      },
      {
        heading: `4. How subclasses inherit static members`,
        paragraphs: [
          `When a class extends another, the subclass constructor's internal prototype becomes the parent constructor. That means any static the subclass does not define itself is found on the parent through the chain. Reading Bike.wheels when Bike has no own wheels property finds Vehicle.wheels. A subclass can also define its own static with the same name, which shadows the parent's.`,
          `Because static methods run with this set to the class used in the call, inherited methods can report on the subclass. A describe method defined on Vehicle but called as Truck.describe() sees this as Truck, and reads Truck's wheels, or the inherited one if Truck defines none.`,
          `The part that trips people up is writing. Assigning to an inherited static through the subclass, as in Sub.count = 3, does not update the parent. It creates a new own property on Sub that hides the parent's. Reads and writes use different rules, and it takes one painful debugging session to remember it.`
        ],
        analogy: `A branch office that has no price list of its own and so uses head office's. If a branch manager writes a new price on the notice board, only that branch sees it. Head office's list stays unchanged.`,
        code: `class Vehicle {
  static wheels = 4;
  static describe() { return this.name + ' has ' + this.wheels + ' wheels'; }
}
class Bike extends Vehicle { static wheels = 2; }
class Truck extends Vehicle {}

console.log(Vehicle.describe());
console.log(Bike.describe());
console.log(Truck.describe());
console.log(Object.getPrototypeOf(Bike) === Vehicle);`,
        output: `It prints Vehicle has 4 wheels, Bike has 2 wheels, Truck has 4 wheels, and then true.`,
        diagram: `Truck  --[[Prototype]]-->  Vehicle  --[[Prototype]]-->  Function.prototype
(no own wheels)            wheels = 4
Bike   --[[Prototype]]-->  Vehicle
wheels = 2 (own, shadows)`,
        note: `The inherited method returned this.name, so the output used the name of the class that was called, not the class that defined the method.`,
        mistakes: [
          `Expecting Sub.count = 5 to change Parent.count. It creates a separate own property on the subclass.`,
          `Sharing a mutable static array or map between a parent and all subclasses by accident. Push on the inherited array changes it for everyone.`,
          `Hard-coding the parent's name inside an inherited static, such as Vehicle.wheels, which ignores a subclass override.`
        ],
        subsections: [
          {
            heading: `4.1 super in static methods`,
            paragraphs: [
              `Inside a static method, super refers to the parent class, so super.format(...) calls the parent's static version. The same rules as instance methods apply: the call runs with the current this, which is the subclass that was used.`,
              `This lets a subclass add to a static helper without rewriting it. A logger base class can format messages with its own name and a specialized logger can post-process the result.`
            ],
            analogy: `A branch manager forwards a request to head office, then stamps the branch seal on whatever comes back.`,
            code: `class Logger {
  static format(message) { return '[' + this.name + '] ' + message; }
}

class AuditLogger extends Logger {
  static format(message) { return super.format(message).toUpperCase(); }
}

console.log(AuditLogger.format('login ok'));`,
            output: `It prints [AUDITLOGGER] LOGIN OK.`,
            note: `The parent's format ran with this set to AuditLogger, which is why the bracketed name is AuditLogger and not Logger.`
          },
          {
            heading: `4.2 Writes shadow, reads inherit`,
            paragraphs: [
              `A static counter makes this concrete. Counter.bump increments this.count. When called as Counter.bump(), this is Counter and the shared value changes. When called as Sub.bump(), the read finds Counter.count through the chain, but the write lands on Sub, because assignment always targets the object on the left.`,
              `After that, the two classes count separately, even though the code looks the same. If you want one shared counter across a whole family of classes, write to a fixed class name instead of this.`
            ],
            analogy: `Photocopying a shared sign-in sheet. Once a branch writes on its copy, the two sheets drift apart even though they started identical.`,
            code: `class Counter {
  static count = 0;
  static bump() { return ++this.count; }
}
class Sub extends Counter {}

Counter.bump();
Counter.bump();
Sub.bump();
console.log(Counter.count, Sub.count, Object.hasOwn(Sub, 'count'));`,
            output: `It prints 2 3 true.`,
            note: `Fix: use Counter.count inside bump if you want one shared total, or keep this.count if you want a counter per class on purpose.`
          }
        ]
      },
      {
        heading: `5. Static initialization blocks`,
        paragraphs: [
          `A field initializer is a single expression. Sometimes class-level setup needs several statements: reading a few values, a try and catch, a loop to fill a table. A static initialization block is a static { ... } section in the class body that runs once, at definition time, with this set to the class. It can contain any statements.`,
          `Blocks and static fields run in the order they appear. A block can use fields declared above it and set up fields declared elsewhere. You can have several blocks in one class. They are scoped, so variables declared inside them do not leak outside. Static blocks are supported in Node 16.11 and later and in current browsers.`,
          `They are an alternative to doing setup after the class with statements like Currency.rates = ... . The block keeps setup next to the thing it sets up, and it can reach other members that are not exposed outside the class.`
        ],
        analogy: `A restaurant's opening checklist: unlock the door, switch on the ovens, check the fridge, write the specials board. It runs once, in order, before the first customer arrives.`,
        code: `class Currency {
  static rates;

  static {
    const base = { USD: 1, EUR: 0.9 };
    this.rates = Object.freeze({ ...base, INR: 83 });
  }
}

console.log(Currency.rates);`,
        output: `It prints { USD: 1, EUR: 0.9, INR: 83 }.`,
        note: `Inside the block, this is the class itself, so this.rates and Currency.rates are the same property.`,
        mistakes: [
          `Using return inside a static block. It is a SyntaxError, because the block is not a function.`,
          `Using await inside a static block. It is not allowed, so asynchronous setup must be a separate static method that you call.`,
          `Expecting a static block to run again for each subclass. It runs once, for the class it is written in.`
        ],
        subsections: [
          {
            heading: `5.1 Order of fields and blocks`,
            paragraphs: [
              `Fields and blocks execute in source order, top to bottom. A block placed above a field cannot rely on that field yet. This is the same rule you saw for instance fields, applied to the class itself.`,
              `The easiest way to confirm the order is to push labels into an array while the class is being defined. The example puts the array outside the class so it can collect the output.`
            ],
            analogy: `A relay race. Each runner starts when the previous one finishes, in the order they stand on the track.`,
            code: `const order = [];

class Boot {
  static a = order.push('field a');
  static { order.push('block 1'); }
  static b = order.push('field b');
  static { order.push('block 2'); }
}

console.log(order.join(', '));`,
            output: `It prints field a, block 1, field b, block 2.`,
            note: `Everything in this example runs the instant the class definition is evaluated, even if you never call anything.`
          },
          {
            heading: `5.2 Setup that needs try and catch`,
            paragraphs: [
              `The strongest argument for blocks is error handling. A field initializer cannot contain a try statement, so a fallback value would need a helper function. A block can parse, catch, and assign right where the field lives.`,
              `Be careful about what you put in them. Work done at class definition time runs when the module loads, so slow code here slows application startup, and an uncaught error prevents the module from loading at all.`
            ],
            analogy: `A shop owner checks a delivery note on opening day. If it is unreadable, they fall back to the standard stock list and carry on.`,
            code: `class Limits {
  static maxUpload;

  static {
    try {
      this.maxUpload = JSON.parse('{oops').maxUpload;
    } catch {
      this.maxUpload = 1;
    }
  }
}

console.log(Limits.maxUpload);`,
            output: `It prints 1, because the text is not valid JSON and the catch branch supplies the fallback.`,
            note: `Optional catch binding, catch without parentheses, is allowed since ES2019.`
          }
        ]
      },
      {
        heading: `6. Statics under the hood and design guidance`,
        paragraphs: [
          `A static is an ordinary property on the class constructor, which is a function object. That is why a class already has some own properties before you add any: length, name, and prototype. You can list them with Object.getOwnPropertyNames. Two names are special: you cannot declare a static called prototype, and static name or length will override the built-in values.`,
          `Because statics are global to the class, they behave like module-level variables with a nicer label. They persist for the lifetime of the program. In tests, state leaks from one test to the next unless you reset it, and in long-running servers, a static cache that never expires grows until memory runs out.`,
          `A reasonable rule: use statics for factories, pure helpers, and constants. Treat static mutable state as a last resort and give it a reset method when you must have it. A plain function exported from a module is often simpler than a class with only static methods, so ask whether the class earns its place.`
        ],
        analogy: `A class is like a shop. The shop's opening hours sign and the staff handbook belong to the shop. If the handbook keeps getting scribbled on by every shift, the next shift finds a mess.`,
        code: `class Gate {
  static count = 0;
  static open() {}
}

console.log(Object.getOwnPropertyNames(Gate));`,
        output: `It prints [ 'length', 'name', 'prototype', 'open', 'count' ].`,
        note: `Declaring static prototype throws TypeError: Classes may not have a static property named 'prototype'.`,
        mistakes: [
          `Building a class that has nothing but static methods and is never instantiated. A module with exported functions does the same with less ceremony.`,
          `Forgetting that static state is shared across all callers and all tests, which makes tests depend on run order.`,
          `Caching in a static Map without any eviction, which slowly eats memory in a long-running process.`
        ],
        subsections: [
          {
            heading: `6.1 Resetting shared state between tests`,
            paragraphs: [
              `If a static counter or cache must exist, add a reset method and call it in test setup. Without one, each test inherits whatever the previous test left behind, and a test that passes alone fails in the full suite.`,
              `A reset method also forces you to name what state the class holds, which is a good design check. If it is hard to list, the class is holding too much.`
            ],
            analogy: `A hotel resets a room between guests. The next guest should not find the last guest's coffee cup.`,
            code: `class Visitors {
  static total = 0;
  static add(count) { this.total += count; }
  static reset() { this.total = 0; }
}

Visitors.add(3);
console.log(Visitors.total);
Visitors.reset();
console.log(Visitors.total);`,
            output: `It prints 3 and then 0.`,
            note: `Calling reset on a subclass would write an own total on the subclass. Always reset through the class that owns the state.`
          },
          {
            heading: `6.2 Self-registering subclasses`,
            paragraphs: [
              `A neat advanced pattern combines a static registry, static blocks, and inheritance. The base class holds a map of kinds. Each subclass calls the inherited register method from its own static block, so adding a new kind needs one block and no edit to a central list.`,
              `The base class can then create instances by name. This is how plugin systems and parsers pick the right class from a string in a config file.`
            ],
            analogy: `New employees add their own name to the company directory on their first day. Reception then connects callers by name without maintaining a separate list.`,
            code: `class Widget {
  static kinds = new Map();
  static register() { Widget.kinds.set(this.name.toLowerCase(), this); }
  static create(kind, ...args) {
    const Kind = Widget.kinds.get(kind);
    if (!Kind) throw new Error('Unknown kind ' + kind);
    return new Kind(...args);
  }
}

class Button extends Widget {
  constructor(label) { super(); this.label = label; }
  static { this.register(); }
}
class Slider extends Widget {
  constructor(max) { super(); this.max = max; }
  static { this.register(); }
}

console.log(Widget.create('button', 'Save'));
console.log([...Widget.kinds.keys()]);`,
            output: `It prints Button { label: 'Save' } and then [ 'button', 'slider' ].`,
            note: `Minifiers rename classes, so relying on this.name for registry keys can break in production bundles. Pass an explicit key when that matters.`
          }
        ]
      }
    ],
    challenge: `Write an Invoice class. A static field nextNumber starts at 1000, and every new invoice takes the next number in its constructor. Add a static factory fromItems(items) that takes objects like { price, qty } and builds an invoice with the right total, and a static reset() that sets the counter back to 1000. Create two invoices through the factory, print their numbers and totals, call reset, and print the number of a fresh invoice.`,
    solution: `class Invoice {
  static nextNumber = 1000;

  constructor(total) {
    this.number = Invoice.nextNumber++;
    this.total = total;
  }

  static fromItems(items) {
    const total = items.reduce((sum, item) => sum + item.price * item.qty, 0);
    return new Invoice(total);
  }

  static reset() {
    Invoice.nextNumber = 1000;
  }
}

const first = Invoice.fromItems([{ price: 10, qty: 2 }, { price: 5, qty: 1 }]);
const second = Invoice.fromItems([{ price: 99, qty: 1 }]);
console.log(first.number, first.total, second.number, second.total);
Invoice.reset();
console.log(new Invoice(0).number);`,
    miniProject: {
      title: `Parking ticket system with shared counter`,
      description: [
        `One class combines a static frozen rate table, a static log with a static block that seeds it, a counter written through the base class name, a factory that uses new this so subclasses work, and an inherited static call on a subclass.`,
        `Change the counter line to use this.issued and watch the numbers split between the base class and the subclass.`
      ],
      code: `class ParkingTicket {
  static issued = 0;
  static RATE = Object.freeze({ car: 30, bike: 10 });
  static log = [];

  static {
    this.log.push('system ready');
  }

  static issue(plate, kind = 'car') {
    ParkingTicket.issued += 1;
    const ticket = new this(ParkingTicket.issued, plate, kind);
    this.log.push('issued #' + ticket.id);
    return ticket;
  }

  constructor(id, plate, kind) {
    this.id = id;
    this.plate = plate;
    this.kind = kind;
  }

  fee(hours) { return ParkingTicket.RATE[this.kind] * hours; }
}

class EvTicket extends ParkingTicket {
  fee(hours) { return super.fee(hours) * 0.5; }
}

const a = ParkingTicket.issue('KA01', 'car');
const b = ParkingTicket.issue('KA02', 'bike');
const c = EvTicket.issue('KA03');
console.log(a.fee(2), b.fee(3), c.fee(2));
console.log(ParkingTicket.issued, EvTicket.issued, Object.hasOwn(EvTicket, 'issued'));
console.log(ParkingTicket.log);
console.log(c instanceof EvTicket);`,
      output: `It prints 60 30 30, then 3 3 false, then [ 'system ready', 'issued #1', 'issued #2', 'issued #3' ], then true.`
    },
    commonMistakes: [
      `Calling a static method through an instance and getting TypeError: x.method is not a function.`,
      `Writing this.count++ in a constructor and expecting a class-wide counter. It creates an instance property.`,
      `Assigning to an inherited static through a subclass and assuming the parent changed.`,
      `Hard-coding new ClassName in a factory so subclasses silently get the parent type.`,
      `Putting mutable shared objects in static fields without a reset path, which leaks state between tests.`,
      `Using a static method that relies on this as a bare callback, which fails with Cannot read properties of undefined.`,
      `Creating classes made only of static methods where a module of functions would do.`,
      `Putting slow or failing work in a static block, which runs on module load.`
    ],
    bestPractices: [
      `Use static factories with descriptive names such as fromKm or parse, rather than overloading a constructor.`,
      `Write new this(...) in factories that subclasses should reuse.`,
      `Keep static state small, and give it a reset method when tests need one.`,
      `Freeze constant tables so accidental writes fail instead of corrupting everything.`,
      `Update shared counters through an explicit class name when you want one shared value for a whole family of classes.`,
      `Use static blocks for multi-step setup and keep them short and fast.`,
      `Prefer a plain exported function when a helper needs no class, no inheritance, and no shared state.`
    ],
    summary: [
      `Statics live on the constructor, not on instances, so instances cannot reach them directly.`,
      `Inside a static method, this is the class used for the call, which makes inherited statics work for subclasses.`,
      `A static counter must be updated through the class, not through this in an instance method.`,
      `Static factory methods give each way of building an object a clear name, and new this keeps subclasses intact.`,
      `Subclasses inherit statics through the constructor's prototype chain, but writing through a subclass creates an own property that shadows the parent.`,
      `super works in static methods and refers to the parent class.`,
      `Static blocks run once at definition time, in order with static fields, and allow statements such as try and catch.`,
      `Static mutable state is global state. Keep it minimal, resettable and visible.`
    ],
    reviewQuestions: [
      {
        question: `Why can't an instance call a static method?`,
        answer: `Static methods are own properties of the class constructor. An instance's prototype chain leads through Class.prototype to Object.prototype, and never includes the constructor itself, so the lookup does not find the method.`,
        code: `class Tool { static make() { return new Tool(); } }
const tool = Tool.make();
console.log(typeof tool.make, typeof Tool.make);`
      },
      {
        question: `What is the value of this inside a static method?`,
        answer: `It is whatever object the method is called on. For Vehicle.describe(), this is Vehicle. For a subclass call, Truck.describe(), this is Truck, even if the method is defined in the parent. A detached call has this as undefined.`,
        code: `class A { static who() { return this.name; } }
class B extends A {}
console.log(A.who(), B.who());`
      },
      {
        question: `Sub.count = 5 does not change Parent.count. Why not?`,
        answer: `Reading an inherited static walks the prototype chain, but assignment always targets the object on the left. So the write creates an own count property on Sub that shadows the parent's value.`,
        code: `class Parent { static count = 1; }
class Sub extends Parent {}
Sub.count = 5;
console.log(Parent.count, Sub.count);`
      },
      {
        question: `When would you choose a static block over a static field?`,
        answer: `When initialization needs more than one expression: several statements, a try and catch, a loop, or setting more than one static member together. A block runs once in source order, with this set to the class.`
      }
    ],
    faq: [
      {
        question: `What is the difference between a static method and an instance method in JavaScript?`,
        answer: `An instance method lives on the prototype and works on one object through this. A static method lives on the class itself and is called with the class name. Use static for things that do not depend on a specific instance.`
      },
      {
        question: `Do static properties get inherited?`,
        answer: `Yes. A subclass can read the parent's statics through the prototype chain between the two constructors. A subclass can also define its own static with the same name to override it.`,
        code: `class Base { static kind = 'base'; }
class Child extends Base {}
console.log(Child.kind);`
      },
      {
        question: `Can I use this inside a static method?`,
        answer: `Yes. It refers to the class on which the method was called. This is useful for factories that should create instances of the subclass, as in new this(...).`
      },
      {
        question: `Are static class fields supported in Node?`,
        answer: `Static fields work in Node 12 and later. Static initialization blocks need Node 16.11 or newer, which every currently maintained version satisfies.`
      }
    ],
    furtherReading: [
      { label: 'MDN: static', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes/static' },
      { label: 'MDN: Static initialization blocks', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes/Static_initialization_blocks' },
      { label: 'MDN: Classes', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes' },
      { label: 'ECMAScript specification', url: 'https://tc39.es/ecma262/' }
    ],
    related: [
      { label: 'Class basic syntax', path: '/javascript/v1/classes/basic-syntax' },
      { label: 'Class inheritance', path: '/javascript/v1/classes/class-inheritance' },
      { label: 'Private and protected properties', path: '/javascript/v1/classes/private-and-protected' },
      { label: 'Mixins', path: '/javascript/v1/classes/mixins' }
    ]
  }
};
