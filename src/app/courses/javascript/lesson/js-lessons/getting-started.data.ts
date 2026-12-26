import { JavaScriptLesson } from '../fundamentals-lesson/fundamentals-lesson.interface';

export const gettingStartedLessons: Record<string, JavaScriptLesson> = {
  intro: {
    title: `Introduction to JavaScript: What It Is, Where It Runs and What You Can Build`,
    subtitle: `A practical map of the language, its engines, its everyday features and the tools that surround it, before you write your first real program.`,
    introduction: [
      `Ask ten developers what JavaScript is and you will get answers like "the thing that makes web pages move", "a Node.js backend language", "what React is written in". All of them are right, and that is the first thing to understand. JavaScript started in 1995 as a small scripting language for browser pages and has since grown into a language that runs web interfaces, servers, command-line tools, phone apps and desktop apps.`,
      `This lesson gives you the whole picture before you dive into syntax. You will learn what the language actually is (and what it is not), what an engine does with your code, the features that make JavaScript feel different from Java or C#, the modern syntax you will see in every codebase written after 2015, and the tools around it: package managers, bundlers, test runners, editors.`,
      `Every example here is small and runnable. Most run in Node.js; the few that need a browser say so clearly. If you can open a terminal and type node --version, you can run everything else.`
    ],
    sections: [
      {
        heading: `1. What JavaScript is and where it runs`,
        paragraphs: [
          `JavaScript is a high-level, dynamically typed, multi-paradigm programming language. High-level means you never manage memory by hand; a garbage collector does it. Dynamically typed means types belong to values, not to variables. Multi-paradigm means you can write procedural code, object-based code or functional code, and most real programs mix all three.`,
          `The language itself is defined by a document called ECMAScript, maintained by a committee called TC39. The language does not know what a web page is, what a file is, or what a network socket is. Those abilities come from the host: a browser gives you document, window and fetch; Node.js gives you fs, process and http. When people say "JavaScript can read files", they really mean "Node.js can, through its own APIs".`,
          `One more thing to clear up early: JavaScript has no relation to Java beyond a marketing decision made in the nineties. Different syntax rules, different object model, different everything. The names are as related as car and carpet.`
        ],
        analogy: `Think of a theatre script. The script (ECMAScript) defines the words and the grammar. The theatre (a browser, Node.js, Deno) decides which props are on stage: a browser theatre has a document and a window, a Node theatre has a file cabinet and a phone line. The same script can be performed in different theatres, but it can only use props that the theatre actually provides.`,
        code: `// The language is the same everywhere; the host objects are not.
console.log(typeof globalThis);
console.log(typeof process !== "undefined" ? "Node.js-like host" : "browser-like host");
console.log(typeof window === "undefined" ? "no window object here" : "window exists");`,
        output: `Run in Node.js it prints "object", then "Node.js-like host", then "no window object here". Pasted into a browser console it prints "object", "browser-like host" and "window exists".`,
        note: `globalThis is the standard name for the global object in every host. Older code uses window in browsers, global in Node and self in workers; globalThis replaced all three in ES2020.`,
        mistakes: [
          `Writing "JavaScript can't read files" or "JavaScript can access the DOM" as if they were facts about the language. They are facts about the host.`,
          `Mixing up Java and JavaScript when searching for help. A Stack Overflow answer about Java classes will not fix your JavaScript bug.`
        ],
        subsections: [
          {
            heading: `1.1 Interpreted, or compiled? Both, sort of`,
            paragraphs: [
              `Many introductions call JavaScript an interpreted language. That was true in the early days. Today, engines such as V8 (Chrome, Node.js), SpiderMonkey (Firefox) and JavaScriptCore (Safari) parse your source into an internal representation, run it through a fast bytecode interpreter first, and then recompile the hot parts into machine code while the program runs. This is called just-in-time (JIT) compilation.`,
              `You will not control any of that directly, but one consequence is worth knowing now: the whole file is parsed before the first line runs. A syntax error anywhere stops everything, even if the broken line is at the bottom.`
            ],
            analogy: `A translator at a conference does not wait until the speech ends. But a good one reads the whole speech outline first, so they can refuse to start if the document is clearly corrupted. The engine checks your syntax up front in the same way.`,
            code: `const source = 'console.log("this line never runs"); let = ;';

try {
  new Function(source); // compiles the text, does not execute it
} catch (error) {
  console.log(error.name);
  console.log("Nothing from the first line was printed");
}`,
            output: `It prints SyntaxError and then "Nothing from the first line was printed". The valid first statement did not run, because the engine rejected the whole text during parsing.`,
            note: `"JavaScript is interpreted, so it is slow" is outdated. Modern engines are fast enough that many servers run on them.`
          },
          {
            heading: `1.2 One language, several runtimes`,
            paragraphs: [
              `A runtime bundles an engine with the host APIs and an event loop. The common ones are browsers (engine plus DOM), Node.js (V8 plus file, network and process APIs), Deno and Bun (alternative server runtimes with built-in tooling). Your code is portable as long as it sticks to the language and to APIs that exist in both places. fetch, URL, TextEncoder, setTimeout and EventTarget happen to exist in all of them now.`,
              `When you hit "X is not defined" for something that works in the browser, such as document, the first question to ask is which runtime you are in.`
            ],
            analogy: `Phone chargers are a decent comparison. The plug shape differs from country to country, but the electricity is the same. Your JavaScript logic is the electricity; the runtime is the wall socket.`,
            code: `// These exist in browsers and in modern Node.js alike.
const endpoint = new URL("https://shop.example/orders?status=open&page=2");
console.log(endpoint.hostname, endpoint.searchParams.get("page"));

const bytes = new TextEncoder().encode("café");
console.log(bytes.length);

try {
  document.title = "hello";
} catch (error) {
  console.log(error.message);
}`,
            output: `It prints "shop.example 2", then 5 (the letter é takes two bytes in UTF-8), and finally "document is not defined" when run in Node.js. In a browser console the last statement succeeds and prints nothing.`
          }
        ]
      },
      {
        heading: `2. Language features that define JavaScript`,
        paragraphs: [
          `Some features are what make JavaScript feel like JavaScript. You will meet each of these in depth later in the course, so treat this section as an orientation: what the feature is, why it exists, and one small program to make it concrete.`,
          `The features covered here are dynamic typing, functions as values, arrow functions, and prototype-based inheritance. They shape how nearly every other part of the language behaves.`
        ],
        analogy: `Moving to a new city, you first learn the main roads: where the station is, where the market is. You do not memorize every lane. This section is the main roads of the language.`,
        code: `const readings = [18, 21, 19, 24];
const average = readings.reduce((sum, value) => sum + value, 0) / readings.length;
console.log("Average temperature: " + average);`,
        output: `It prints "Average temperature: 20.5". A short program like this already uses an array, an arrow function, a method that takes a function, and dynamic typing.`,
        subsections: [
          {
            heading: `2.1 Dynamic typing`,
            paragraphs: [
              `You do not declare a type for a variable in JavaScript. The value carries its type, and the variable can hold a different kind of value the next time you assign to it. The typeof operator tells you the type of a value at that moment.`,
              `This keeps small programs short, but it moves a whole class of mistakes from compile time to run time. If you pass a string where you wanted a number, nothing complains until the wrong result appears. TypeScript exists mainly to catch that class of bug before the code runs.`
            ],
            analogy: `A luggage tag does not stay attached to a bag forever. A suitcase can come off one carousel holding clothes and go on the next holding books. The bag (variable) is the same; the contents (value) decide what it is.`,
            code: `let balance = 250;
console.log(typeof balance);

balance = "two hundred fifty";
console.log(typeof balance);

balance = [250];
console.log(typeof balance, Array.isArray(balance));

balance = null;
console.log(typeof balance);

console.log("5" * 2, "5" + 2);`,
            output: `The lines print: number, string, "object true", object, and finally "10 52". The surprising ones are typeof null being "object" (a bug from 1995 that can never be fixed) and the plus operator joining text instead of adding.`,
            note: `Use Array.isArray to detect arrays; typeof says "object" for arrays, null and plain objects alike.`
          },
          {
            heading: `2.2 Functions are values (first-class functions)`,
            paragraphs: [
              `A function in JavaScript is an object like any other. You can store it in a variable, put it in an array or object, pass it as an argument, and return it from another function. Functions that take or return functions are called higher-order functions, and array methods like map, filter and sort are built on this idea.`,
              `Returning a function from a function leads to closures: the inner function remembers the variables around it even after the outer function has finished. Closures get their own lesson later, but you can see them at work below.`
            ],
            analogy: `A restaurant can hand you a menu card (the value) and let you decide what to order, rather than always cooking the same dish. Passing a function is the same: you hand over the instructions, and the other code decides when to follow them.`,
            code: `const taxRules = {
  standard: (amount) => amount * 0.18,
  reduced: (amount) => amount * 0.05
};

function priceWithTax(amount, rule) {
  return amount + rule(amount);
}

function makeDiscount(percent) {
  return (amount) => amount - (amount * percent) / 100;
}

console.log(priceWithTax(200, taxRules.standard));
console.log(priceWithTax(200, taxRules.reduced));
console.log(makeDiscount(10)(80));`,
            output: `It prints 236, then 210, then 72. The tax rule is chosen by the caller, and makeDiscount returns a new function that remembers its percent.`,
            note: `Passing "priceWithTax" without parentheses passes the function; with parentheses you pass its result. Mixing those up is a classic beginner bug.`
          },
          {
            heading: `2.3 Arrow functions`,
            paragraphs: [
              `ES2015 added arrow functions: a shorter way to write a function expression, and one that does not create its own this. Instead it uses the this of the code around it. That makes arrows ideal for callbacks inside methods, where the old function keyword would quietly lose the object.`,
              `Arrows are not a full replacement. They cannot be used as constructors, have no arguments object, and make poor object methods when you need this to be the object.`
            ],
            analogy: `Imagine a courier who is told to deliver parcels "to the office I work in". A regular function asks "which office am I in right now?" when it is called. An arrow function is a courier who wrote down the address on the morning shift and keeps using it.`,
            code: `"use strict";
const counter = {
  label: "visits",
  hits: [1, 2, 3],
  describeOld() {
    return this.hits.map(function (hit) {
      return this === undefined ? "lost this" : this.label + ":" + hit;
    });
  },
  describeNew() {
    return this.hits.map((hit) => this.label + ":" + hit);
  }
};

console.log(counter.describeOld());
console.log(counter.describeNew());`,
            output: `The first call prints [ 'lost this', 'lost this', 'lost this' ] and the second prints [ 'visits:1', 'visits:2', 'visits:3' ]. The nested regular function got its own this, which is undefined in strict mode.`,
            note: `Without "use strict" the old-style callback would get the global object as this and print "undefined:1" instead of failing loudly.`
          },
          {
            heading: `2.4 Prototypal inheritance`,
            paragraphs: [
              `JavaScript objects can inherit directly from other objects. Every object has a hidden link to a prototype; when you read a property the engine does not find on the object itself, it follows the link and looks there, then on the prototype's prototype, until it reaches the end of the chain.`,
              `The class keyword, added in ES2015, is a cleaner way to set these links up. It does not change the model underneath. A class is still a function with a prototype object. You will see exactly how in the prototypes lessons later.`
            ],
            analogy: `A new employee does not carry a printed copy of the company handbook. When someone asks "what is the leave policy?", they point to the shared handbook in the office. The shared handbook is the prototype.`,
            code: `const vehicle = {
  wheels: 4,
  describe() {
    return this.name + " has " + this.wheels + " wheels";
  }
};

const bike = Object.create(vehicle);
bike.name = "Bike";
bike.wheels = 2;

const car = Object.create(vehicle);
car.name = "Car";

console.log(bike.describe());
console.log(car.describe());
console.log(Object.getPrototypeOf(car) === vehicle);
console.log(Object.hasOwn(car, "wheels"));`,
            output: `It prints "Bike has 2 wheels", "Car has 4 wheels", true, and false. The car has no wheels property of its own; it found 4 on the shared prototype.`,
            note: `Java and C# programmers expect classes to be blueprints that are copied into instances. Here the link is live: change vehicle.wheels later and every object that does not override it sees the change.`
          }
        ],
        mistakes: [
          `Believing typeof tells you everything. It cannot separate arrays, null and plain objects.`,
          `Using an arrow function for an object method and then wondering why this.name is undefined.`
        ]
      },
      {
        heading: `3. Modern syntax you will see everywhere`,
        paragraphs: [
          `ES2015 (also called ES6) was the biggest single update to the language. It added a set of small syntax features that, together, changed how code looks. If you read a tutorial from 2012 and a codebase from 2024, the difference you notice is mostly this section.`,
          `Four of them matter on day one: template literals, spread and rest, destructuring, and modules. Each solves a specific annoyance that older code worked around with extra lines.`
        ],
        analogy: `Compare writing a shopping list by hand against using a notes app with checkboxes and templates. Same job, but with less friction. Modern syntax is the notes app.`,
        code: `const cart = [{ name: "pen", price: 12 }, { name: "ink", price: 90 }];
const [{ name: firstName }, ...others] = cart;
console.log(firstName, others.length);`,
        output: `It prints "pen 1". One line used array destructuring, object destructuring and rest at once, and you will be able to read it comfortably by the end of this section.`,
        subsections: [
          {
            heading: `3.1 Template literals`,
            paragraphs: [
              `Template literals are strings written between backticks. Inside them, a dollar sign followed by curly braces evaluates any expression and inserts the result. They can also span several lines without escape characters.`,
              `Note the exact syntax: it is a dollar sign, then braces, with an expression between them. In ordinary quotes the same characters are just text, so the interpolation only happens inside backticks.`
            ],
            analogy: `A mail-merge letter has blanks like "Dear ____". You write the letter once and the system fills in each name. A template literal is a mail-merge for strings.`,
            code: `const item = "notebook";
const qty = 3;
const price = 45.5;

console.log(\`\${qty} x \${item} = \${(qty * price).toFixed(2)}\`);

const receipt = \`Receipt
  item:  \${item}
  total: \${qty * price}\`;
console.log(receipt);

console.log('Plain quotes do not interpolate: \${item}');`,
            output: `The first line prints "3 x notebook = 136.50". The receipt prints on three lines with total 136.5, and the last line prints the text "Plain quotes do not interpolate: \${item}" untouched.`,
            note: `Any expression works inside the braces, including function calls and ternaries. Keep them short or the string becomes unreadable.`
          },
          {
            heading: `3.2 Spread and rest`,
            paragraphs: [
              `Both use three dots, but they do opposite jobs. Spread expands something iterable (an array, a string) or an object into individual pieces. Rest collects several pieces into one array. Which one you are looking at depends on where the dots appear: in a call or literal it is spread, in a parameter list or destructuring pattern it is rest.`,
              `Spread makes shallow copies. That is enough for flat data but not for nested objects, which still share references with the original.`
            ],
            analogy: `Spread is emptying a bag of groceries onto the counter. Rest is the opposite: sweeping loose items into one bag.`,
            code: `const weekdays = ["Mon", "Tue"];
const week = [...weekdays, "Wed"];

const baseRates = { currency: "INR", tax: 18 };
const festiveRates = { ...baseRates, tax: 12 };

function total(first, ...others) {
  return first + others.reduce((sum, n) => sum + n, 0);
}

console.log(week);
console.log(festiveRates);
console.log(total(1, 2, 3, 4));`,
            output: `It prints [ 'Mon', 'Tue', 'Wed' ], then { currency: 'INR', tax: 12 }, then 10. The later property in an object spread wins, which is why tax became 12.`,
            note: `Spread copies only one level deep. A nested array inside the copied object is still the same array in both.`
          },
          {
            heading: `3.3 Destructuring assignment`,
            paragraphs: [
              `Destructuring pulls values out of arrays or objects into variables in a single statement. For objects you match by property name; for arrays by position. You can rename, supply defaults and reach into nested structures.`,
              `It shines for function parameters that are objects: you can list exactly which fields the function uses right in its signature.`
            ],
            analogy: `Unpacking a lunch box: you do not lift the whole box each time; you take the sandwich, the juice and the fruit out and place them in front of you.`,
            code: `const student = { name: "Meera", marks: [88, 92], address: { city: "Pune" } };

const { name, address: { city } } = student;
const [first, second] = student.marks;
const { grade = "unranked" } = student;

console.log(name, city, first, second, grade);

let a = 1;
let b = 2;
[a, b] = [b, a];
console.log(a, b);`,
            output: `It prints "Meera Pune 88 92 unranked" and then "2 1". The missing grade property fell back to its default, and the swap needed no temporary variable.`,
            note: `Destructuring null or undefined throws a TypeError. If the value might be missing, give the parameter a default such as ({ a } = {}).`
          },
          {
            heading: `3.4 Modules`,
            paragraphs: [
              `Before ES2015 there was no language-level way to split code into files, so everyone invented one (script tag order, CommonJS, AMD). Today the language has import and export, and both browsers and Node.js support them. A module has its own scope, so variables do not leak into the global object, and each module is loaded once.`,
              `In Node.js a file is treated as an ES module when it ends with .mjs or when package.json contains "type": "module". Otherwise Node uses the older CommonJS style with require.`
            ],
            analogy: `A big recipe book is easier to use when it is split into chapters, and each chapter says which other chapters it borrows from. Modules are the chapters and import is the cross-reference.`,
            code: `// File 1: tax.mjs
export const GST_RATE = 0.18;
export function addGst(amount) {
  return Math.round(amount * (1 + GST_RATE));
}

// File 2: main.mjs   (run with: node main.mjs)
import { addGst, GST_RATE } from "./tax.mjs";
console.log(GST_RATE, addGst(500));`,
            output: `Running node main.mjs prints "0.18 590". This example needs the two files side by side in one folder, so it cannot run as a single pasted snippet.`,
            note: `In the browser you load a module with <script type="module" src="main.js">. Without type="module", import statements are a syntax error.`
          }
        ],
        mistakes: [
          `Using single quotes or double quotes and expecting interpolation. Only backticks interpolate.`,
          `Forgetting that spread is shallow and then mutating a "copy" that shares nested objects with the original.`,
          `Using import in a .js file in Node.js without "type": "module" and getting "SyntaxError: Cannot use import statement outside a module".`
        ]
      },
      {
        heading: `4. How JavaScript runs your code: events, async and the DOM`,
        paragraphs: [
          `JavaScript runs your code on a single main thread, one task at a time. That sounds limiting until you see the trick: when your code starts something slow (a network request, a timer, a file read), it does not wait. It hands the job to the host, carries on, and the host queues a callback to run later when the result is ready. The loop that picks the next queued job is the event loop.`,
          `This model produces three habits you will see in every JavaScript program: asynchronous code, event handlers, and (in browsers) manipulating a live document tree. The next subsections look at each, plus error handling and the functional style that goes well with callbacks.`
        ],
        analogy: `A single waiter in a small cafe cannot stand at the kitchen window until your order is ready. They take your order, give the slip to the kitchen, serve other tables, and come back when the bell rings. One person, no idle waiting.`,
        code: `console.log("1 start");

setTimeout(() => console.log("4 timer callback"), 0);
Promise.resolve().then(() => console.log("3 promise callback"));

console.log("2 end of script");`,
        output: `It prints the four lines in numeric order: "1 start", "2 end of script", "3 promise callback", "4 timer callback". Even a timer of zero milliseconds waits until the current script has finished, and promise callbacks go ahead of timer callbacks.`,
        subsections: [
          {
            heading: `4.1 Asynchronous programming`,
            paragraphs: [
              `There are three generations of style for async code. Callbacks came first: you pass a function that the host will call later. Promises came in ES2015 and give you an object that represents a future value, with then and catch to chain steps. async/await arrived in ES2017 and lets you write promise-based code that reads from top to bottom.`,
              `The key point for beginners: async does not mean parallel. Your own code still runs one piece at a time. What runs in the background is the waiting.`
            ],
            analogy: `You order a parcel online. You do not stand at the door until it arrives. You get a tracking number (a promise), carry on with your day, and react when the delivery notification comes.`,
            code: `function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function loadProfile() {
  await delay(300); // pretend this is a network call
  return { name: "John", age: 30 };
}

loadProfile()
  .then((profile) => console.log(profile))
  .catch((error) => console.error(error));
console.log("request sent");`,
            output: `It prints "request sent" immediately, and after about 300 ms it prints { name: 'John', age: 30 }. The final line of the script runs before the profile is ready.`,
            note: `Forgetting await gives you a pending Promise object instead of the value, which then prints as "Promise { <pending> }".`
          },
          {
            heading: `4.2 Event-driven programming`,
            paragraphs: [
              `Most browser programs are a collection of event handlers: functions that wait for something to happen (a click, a key press, a timer, a message) and then run. You register a handler with addEventListener, and the runtime calls it when the event fires.`,
              `The same pattern is available outside the browser. EventTarget exists in Node.js, so the example below runs in a terminal and behaves the same way a click handler does.`
            ],
            analogy: `A doorbell. You do not check the door every ten seconds. You install the bell once and carry on; when someone presses it, you respond.`,
            code: `const orderDesk = new EventTarget();

orderDesk.addEventListener("order", (event) => {
  console.log("Packing order " + event.detail.id);
});
orderDesk.addEventListener("order", () => {
  console.log("Sending confirmation email");
});

orderDesk.dispatchEvent(new CustomEvent("order", { detail: { id: 1042 } }));
console.log("dispatch finished");`,
            output: `It prints "Packing order 1042", then "Sending confirmation email", then "dispatch finished". Handlers run in the order they were added, and dispatchEvent runs them synchronously.`,
            note: `A handler registered with an anonymous function can not be removed later, because removeEventListener needs the same function reference.`
          },
          {
            heading: `4.3 DOM manipulation (browser only)`,
            paragraphs: [
              `The Document Object Model (DOM) is the browser's live, in-memory tree of the HTML page. JavaScript can find nodes in that tree, change their text, attributes and styles, create new ones, remove old ones, and react to user events. Browsers define the DOM, not the language, so none of this works in plain Node.js.`,
              `The snippet below is browser-only. Run it from a script tag or paste it into the console of a page that has a paragraph with the id "status".`
            ],
            analogy: `The HTML file is a printed floor plan. The DOM is the actual building that gets built from it. Your script is a maintenance worker who can repaint a wall or move a desk while people are inside.`,
            code: `// Browser only: needs a page containing <p id="status">Loading...</p>
const status = document.querySelector("#status");
status.textContent = "Orders synced";
status.classList.add("done");

const note = document.createElement("small");
note.textContent = " (just now)";
status.append(note);`,
            output: `On a page with that paragraph, the text changes from "Loading..." to "Orders synced (just now)" and the element gains the class "done". In Node.js the first line throws "document is not defined".`,
            note: `Prefer textContent over innerHTML when you insert text from users. innerHTML parses markup, which opens the door to cross-site scripting.`
          },
          {
            heading: `4.4 Error handling`,
            paragraphs: [
              `JavaScript signals a problem by throwing an error. If nothing catches it, the current task stops and the host reports it (the red text in a console, a crashed process in Node.js). try...catch lets you handle the error where you can do something useful; finally runs code that must happen either way, such as closing a file.`,
              `Errors are ordinary objects with a name and a message, and you can define your own by extending Error.`
            ],
            analogy: `A car has an airbag and a spare tyre. You hope never to use either, but a trip without them means a small problem becomes a stranded afternoon.`,
            code: `function readSettings(text) {
  try {
    return JSON.parse(text);
  } catch (error) {
    console.log(error.name + ": " + error.message);
    return { theme: "light" }; // safe default
  } finally {
    console.log("finished reading settings");
  }
}

console.log(readSettings('{"theme":"dark"}'));
console.log(readSettings("{theme: dark}"));`,
            output: `The first call prints "finished reading settings" and then { theme: 'dark' }. The second prints a SyntaxError message from JSON.parse (the exact wording varies by Node version, for example "Expected property name or '}' in JSON at position 1"), then the finally line, then { theme: 'light' }.`,
            note: `An empty catch block hides bugs. At minimum, log the error, or let it keep travelling up.`
          },
          {
            heading: `4.5 Functional programming style`,
            paragraphs: [
              `JavaScript's first-class functions make a functional style natural: build programs by combining small functions that take values in and return new values out, instead of changing shared state. The array methods map, filter and reduce are the bread and butter of this style, and they return new arrays rather than modifying the old one.`,
              `You do not have to be a purist. Most teams use a mix: functional transformations on data, objects and classes for stateful pieces.`
            ],
            analogy: `A car assembly line. Each station takes a part, does one thing, and passes a new, improved part down the line. Nobody walks back to change the earlier steps.`,
            code: `const orders = [
  { id: 1, amount: 450, paid: true },
  { id: 2, amount: 120, paid: false },
  { id: 3, amount: 980, paid: true }
];

const revenue = orders
  .filter((order) => order.paid)
  .map((order) => order.amount)
  .reduce((sum, amount) => sum + amount, 0);

console.log(revenue);
console.log(orders.length);`,
            output: `It prints 1430 and then 3. The original orders array is untouched; each step produced a new array.`,
            note: `A chain of map and filter creates a temporary array at each step. That is fine for hundreds of items; for millions, a plain loop or a generator is lighter.`
          }
        ],
        mistakes: [
          `Expecting code after an asynchronous call to see its result. The next line runs before the callback does.`,
          `Assuming setTimeout(fn, 0) runs fn immediately. It runs after the current script and after queued promise callbacks.`
        ]
      },
      {
        heading: `5. What people build with JavaScript`,
        paragraphs: [
          `Because the language runs in so many places, one skill set can cover a whole product. This section lists the main application areas, with an honest note about each.`,
          `Frameworks and runtimes in this list change quickly. The language underneath them changes much more slowly, which is why this course teaches the language first.`
        ],
        analogy: `A driving licence works for a taxi, a delivery van or a family car. The vehicle differs; the core skill of driving is the same.`,
        code: `const items = ["web page", "server", "phone app", "desktop app"];
items.forEach((place, index) => console.log((index + 1) + ". JavaScript runs in: " + place));`,
        output: `It prints four numbered lines, from "1. JavaScript runs in: web page" to "4. JavaScript runs in: desktop app".`,
        subsections: [
          {
            heading: `5.1 Web front ends`,
            paragraphs: [
              `Every interactive web page uses JavaScript: forms with live validation, dashboards that refresh, whole single-page applications. Frameworks such as React, Angular, Vue and Svelte organise that code into components and manage the DOM updates for you. The framework is JavaScript (or TypeScript) all the way down, so weak fundamentals show up as confusing framework bugs.`
            ],
            analogy: `A shop window display that changes when the stock changes. Customers see something alive instead of a printed poster.`,
            code: `// A tiny "component": data in, markup out. Runs in Node.js too.
function productCard({ title, price, inStock }) {
  const status = inStock ? "In stock" : "Sold out";
  return "<article><h3>" + title + "</h3><p>Rs " + price + " - " + status + "</p></article>";
}

console.log(productCard({ title: "Desk lamp", price: 899, inStock: true }));`,
            output: `It prints <article><h3>Desk lamp</h3><p>Rs 899 - In stock</p></article>. Front-end frameworks do the same job at a larger scale, then keep the real DOM in sync with the output.`,
            note: `Search engines can run JavaScript, but server rendering or prerendering still gives faster first paint and more reliable indexing.`
          },
          {
            heading: `5.2 Servers and APIs with Node.js`,
            paragraphs: [
              `Node.js packages the V8 engine with file, network and operating-system APIs, so JavaScript can run outside the browser. It is built for many concurrent connections that mostly wait on databases and networks, which suits APIs well. Express, Fastify and NestJS are popular frameworks on top of it.`,
              `The program below starts a real HTTP server, calls it once, and shuts it down so the script ends by itself.`
            ],
            analogy: `A reception desk that takes requests, passes them to the right department, and hands back the answer. It never builds anything itself.`,
            code: `const http = require("node:http");

const server = http.createServer((request, response) => {
  response.setHeader("Content-Type", "text/plain");
  response.end("hello from node");
});

server.listen(0, async () => {
  const { port } = server.address();
  const reply = await fetch("http://127.0.0.1:" + port);
  console.log(reply.status, await reply.text());
  server.close();
});`,
            output: `It prints "200 hello from node" and the process exits. Port 0 asks the operating system for any free port, which avoids clashes while experimenting.`,
            note: `CPU-heavy work (image processing, big loops) blocks Node's single main thread and stalls every request. Move that kind of work to worker threads or another service.`
          },
          {
            heading: `5.3 Mobile and desktop apps`,
            paragraphs: [
              `React Native lets you write the interface logic in JavaScript and renders real native views on iOS and Android, so a single codebase can serve both. It does not give identical results to fully native code in every case, especially for heavy animations or unusual device features, but for most business apps it works well.`,
              `Electron bundles Chromium and Node.js into one desktop application, which is how editors such as VS Code and chat apps like Slack are built. The trade-off is memory: every Electron app carries its own browser.`
            ],
            analogy: `A shipping container fits on a ship, a train or a truck. The goods inside stay the same; the carrier changes. Your JavaScript is the goods.`,
            code: `// Requires an Electron project (npm install electron); not runnable in plain Node.js.
const { app, BrowserWindow } = require("electron");

app.whenReady().then(() => {
  const win = new BrowserWindow({ width: 900, height: 600 });
  win.loadURL("https://example.com");
});`,
            output: `Launched with "npx electron .", it opens a 900 by 600 desktop window showing the page. Run with plain node it fails because the electron module is not installed.`,
            note: `Check that a framework is actively maintained before you build on it. Mobile and desktop tooling changes faster than the language does.`
          }
        ]
      },
      {
        heading: `6. The JavaScript ecosystem`,
        paragraphs: [
          `The language is small. Most day-to-day work happens with tools around it. You do not need all of them on day one, but you should know what each category does so the names stop sounding like noise.`,
          `Categories to know: package managers, build tools, test runners and editors. A fifth you will meet soon is the linter and formatter pair (ESLint and Prettier).`
        ],
        analogy: `A carpenter's workshop has a lumber yard (packages), a workbench with jigs (build tools), a measuring tape to check the result (tests) and a drafting table (the editor). The wood is the language; the shop is the ecosystem.`,
        code: `{
  "name": "orders-cli",
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "start": "node src/main.js",
    "test": "node --test"
  },
  "dependencies": {},
  "devDependencies": {}
}`,
        output: `This is a package.json file, not a runnable script. Saved in a project folder, "npm start" runs src/main.js and "npm test" runs Node's built-in test runner.`,
        subsections: [
          {
            heading: `6.1 Package managers`,
            paragraphs: [
              `A package manager downloads libraries your project depends on, records their versions, and installs the exact same versions on another machine. npm ships with Node.js; Yarn and pnpm are alternatives with their own strengths. They all read the same package.json file and talk to the same public registry.`
            ],
            analogy: `A grocery delivery with a standing order list: you write the list once, and it can be recreated on any kitchen.`,
            code: `const manifest = {
  name: "demo",
  dependencies: { express: "^4.19.0" },
  devDependencies: { eslint: "^9.0.0" }
};

for (const [section, packages] of Object.entries(manifest).filter(([, v]) => typeof v === "object")) {
  for (const [pkg, range] of Object.entries(packages)) {
    console.log(section + ": " + pkg + " " + range);
  }
}`,
            output: `It prints "dependencies: express ^4.19.0" and then "devDependencies: eslint ^9.0.0". The caret means "any compatible 4.x release from 4.19.0 up", which is how semantic versioning ranges are written.`,
            note: `Commit the lock file (package-lock.json or equivalent). Without it, two machines can silently install different versions.`
          },
          {
            heading: `6.2 Build tools and bundlers`,
            paragraphs: [
              `Browsers are happy to run modern JavaScript, but real projects still use a build step to bundle many modules into a few files, minify them, strip unused code, and translate newer syntax for older browsers. Webpack was the long-time standard, and Parcel and Rollup are other options. Vite (which uses esbuild during development and Rollup for production builds) has become the common default for new front-end projects, and Babel handles syntax translation when you need it.`,
              `Angular, which this site teaches, uses its own CLI, and that CLI drives esbuild or webpack for you.`
            ],
            analogy: `Packing for a trip: instead of carrying twenty loose items, you pack them into two suitcases, remove the extra packaging and leave out what you will not use.`,
            code: `const modules = {
  "cart.js": "export const total = (items) => items.reduce((s, i) => s + i.price, 0);",
  "main.js": "import { total } from './cart.js'; console.log(total([{ price: 5 }]));"
};
const bundled = Object.values(modules).join("\\n");
console.log(Object.keys(modules).length + " files -> 1 bundle of " + bundled.length + " characters");`,
            output: `It prints "2 files -> 1 bundle of 142 characters" (the number depends on the exact text). A real bundler does the same idea, plus dependency analysis and minification.`
          },
          {
            heading: `6.3 Testing frameworks`,
            paragraphs: [
              `Tests are small programs that run your code and check the result. Jest and Vitest are popular all-in-one runners, Mocha and Jasmine are older and still common, and Node.js now includes a basic test runner of its own. All of them follow the same pattern: describe a case, run something, assert on the outcome.`
            ],
            analogy: `A taste test before the sauce goes out to the dining room.`,
            code: `const assert = require("node:assert");
const { test } = require("node:test");

function applyDiscount(price, percent) {
  return price - (price * percent) / 100;
}

test("ten percent off one hundred is ninety", () => {
  assert.strictEqual(applyDiscount(100, 10), 90);
});`,
            output: `Run with "node --test file.js" it reports one passing test (the exact report layout depends on the Node version). Change 90 to 95 and the test fails with a message showing expected and actual values.`,
            note: `Test behaviour, not implementation. Tests that depend on internal details break on harmless refactors.`
          },
          {
            heading: `6.4 Code editors`,
            paragraphs: [
              `Visual Studio Code is the most widely used editor for JavaScript and the safe default for beginners: free, quick, with built-in JavaScript and TypeScript support. Sublime Text, WebStorm (a full IDE), Vim and Neovim, and the newer Zed editor are all good choices. Atom, which older tutorials still recommend, was retired by GitHub in December 2022, so skip it. The next lesson compares editors in detail.`
            ],
            analogy: `Choosing an editor is like choosing a chair for long writing sessions. Comfort matters more than fashion.`,
            code: `const editors = [
  { name: "VS Code", supported: true },
  { name: "Atom", supported: false }
];
console.log(editors.filter((editor) => editor.supported).map((editor) => editor.name));`,
            output: `It prints [ 'VS Code' ]. Atom was sunset by GitHub on 15 December 2022, so it is filtered out.`
          }
        ]
      },
      {
        heading: `7. Getting started in practice`,
        paragraphs: [
          `Knowing what JavaScript is does not teach you to write it. You need a working loop: write a few lines, run them, see what happened, change something. This section sets that loop up.`,
          `Familiarity with HTML and CSS helps if you target the browser, because JavaScript constantly reads and changes them. If you only plan to use Node.js, you can skip straight to the terminal.`
        ],
        analogy: `Learning to cook starts with boiling water and making toast, not with a banquet. Set up the kitchen, make something small, eat it, repeat.`,
        code: `// Save as hello.js, then run:  node hello.js
const learner = "new developer";
console.log("Hello, " + learner + "! Node " + process.version + " is working.");`,
        output: `It prints something like "Hello, new developer! Node v20.20.1 is working." (your version number will differ) which proves that Node.js is installed and your editor and terminal can find the file.`,
        subsections: [
          {
            heading: `7.1 Setting up your environment`,
            paragraphs: [
              `Install the current LTS release of Node.js from nodejs.org, install Visual Studio Code, and open a terminal inside a new folder. That is the entire setup. Check it with node --version and npm --version; both should print a version number.`,
              `For browser work you also need a modern browser. Chrome, Edge, Firefox and Safari all include developer tools.`
            ],
            analogy: `Before painting a wall you set out brushes, tape and a drop cloth. Nothing exciting, but it prevents a mess.`,
            code: `const [major] = process.versions.node.split(".").map(Number);
console.log(major >= 18 ? "Node is new enough" : "Please upgrade Node.js");`,
            output: `On any currently supported Node.js release it prints "Node is new enough". On Node 16 or older it prints the upgrade message instead.`
          },
          {
            heading: `7.2 Embedding JavaScript in HTML`,
            paragraphs: [
              `A browser runs JavaScript from a script element. You can write the code inline between the tags or keep it in a separate .js file and point to it with the src attribute. Separate files are easier to cache, test and reuse, so prefer them beyond toy pages.`,
              `Add the defer attribute to external scripts so the browser downloads them without blocking the page and runs them after the HTML is parsed. Without it, a script in the head can run before the elements it wants exist.`
            ],
            analogy: `You can write a recipe directly on the wall of the kitchen, or keep it on a card in the drawer. The card is easier to share and to update.`,
            code: `<!-- index.html  (browser only) -->
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <title>First script</title>
    <script src="app.js" defer></script>
  </head>
  <body>
    <p id="greeting">Waiting...</p>
    <script>
      console.log("inline script runs while the page is parsed");
    </script>
  </body>
</html>

<!-- app.js -->
document.querySelector("#greeting").textContent = "Hello from app.js";`,
            output: `Open index.html in a browser. The paragraph changes to "Hello from app.js", and the console shows the inline message first, because deferred scripts run after parsing finishes.`,
            note: `A closing script tag cannot appear inside an inline script string; the browser will end the script there. Split it as "<\\/script>" if you ever must.`
          },
          {
            heading: `7.3 Practical projects to cement the basics`,
            paragraphs: [
              `Small projects teach faster than long reading. Good first choices are a tip calculator, a to-do list stored in localStorage, a form with live validation, a quiz with scoring, and a simple card-matching game. Each one touches variables, functions, events and the DOM, which are the foundations of everything else.`,
              `Aim for something you can finish in an evening. A finished small project teaches more than an abandoned big one.`
            ],
            analogy: `A music student learns songs, not just scales. The scales are necessary, but songs are where it sticks.`,
            code: `function splitBill(total, people, tipPercent) {
  const withTip = total * (1 + tipPercent / 100);
  return Math.ceil((withTip / people) * 100) / 100;
}

console.log(splitBill(1200, 4, 10));
console.log(splitBill(850, 3, 0));`,
            output: `It prints 330 and then 283.34. The second figure is 283.333... rounded up to the next paisa so the group never underpays.`,
            note: `Money in floating point can drift. For real payment code, work in the smallest unit (paise or cents) as whole numbers.`
          }
        ]
      }
    ],
    challenge: `Write a script called profile.js that stores a person's name, three hobbies and a city in one object. Use destructuring to pull them out, a template literal to print a one-line summary, and a function that receives the object and returns a new object with an extra "createdAt" property without changing the original.`,
    solution: `const person = { name: "Isha", hobbies: ["chess", "cycling", "baking"], city: "Jaipur" };

function withTimestamp(source) {
  return { ...source, createdAt: "2025-01-01" };
}

const { name, hobbies: [firstHobby], city } = person;
console.log(\`\${name} from \${city} likes \${firstHobby}\`);

const saved = withTimestamp(person);
console.log(saved.createdAt, "createdAt" in person);`,
    summary: [
      `JavaScript is the language defined by ECMAScript; browsers, Node.js and other hosts add the APIs for pages, files and networks.`,
      `Modern engines compile code just in time, so calling the language simply "interpreted" is out of date.`,
      `Values have types, variables do not. Functions are ordinary values, which is why callbacks, closures and array methods work the way they do.`,
      `Template literals, spread and rest, destructuring and modules are the syntax you will meet in nearly every modern codebase.`,
      `The event loop lets one thread handle waiting tasks, and promises with async/await are the readable way to express that.`,
      `The surrounding ecosystem (npm, bundlers, test runners, editors) matters as much as the language for real projects. Atom is discontinued; use VS Code or another maintained editor.`
    ],
    reviewQuestions: [
      {
        question: `Is JavaScript the same as Java?`,
        answer: `No. They are unrelated languages with different syntax rules, type systems and object models. The shared word in the name was a marketing choice in 1995.`
      },
      {
        question: `Why can the same JavaScript file run in a browser and in Node.js, yet only one of them can use document?`,
        answer: `The language (ECMAScript) is the same, but document belongs to the browser's host APIs. Node.js provides a different set of host APIs such as fs and process.`
      },
      {
        question: `What does this print, and why?`,
        code: `console.log("a");
setTimeout(() => console.log("b"), 0);
Promise.resolve().then(() => console.log("c"));
console.log("d");`,
        answer: `It prints a, d, c, b. The synchronous lines run first, then the promise callback (a microtask), then the timer callback (a macrotask).`
      }
    ],
    metaTitle: `Introduction to JavaScript: Basics and Ecosystem | Learnbyte`,
    metaDescription: `Learn what JavaScript is, where it runs, its core features, modern ES2015+ syntax and the tools around it, with short runnable examples for beginners.`,
    keywords: [`javascript introduction`, `what is javascript`, `javascript for beginners`, `javascript ecosystem`, `es6 features`, `node.js vs browser`],
    level: `beginner`,
    readTime: 25,
    prerequisites: [`Basic comfort with a computer and a terminal`, `Optional: basic HTML and CSS if you plan to work in the browser`],
    commonMistakes: [
      `Calling JavaScript an interpreted-only language and assuming it is slow by design.`,
      `Treating browser APIs such as document and window as part of the language and being surprised when Node.js does not have them.`,
      `Following tutorials that recommend retired tools such as Atom or Internet Explorer.`,
      `Mixing up async with parallel. Your code still runs one piece at a time.`,
      `Starting a big framework before learning the language it is written in.`
    ],
    bestPractices: [
      `Learn the language first, then pick a framework. Framework knowledge expires faster than JavaScript knowledge.`,
      `Use const by default, let when you must reassign, and avoid var in new code.`,
      `Run small experiments in Node.js or the browser console while you read. Typing the code teaches more than reading it.`,
      `Keep your Node.js on an LTS version and check MDN when a feature seems new.`
    ],
    miniProject: {
      title: `Language feature tour: a tiny order summary`,
      description: [
        `Build one script that touches most of the ideas in this lesson: an object model, destructuring, spread, higher-order functions, template literals, error handling and an asynchronous step.`,
        `Save it as tour.js and run node tour.js. Then break it on purpose (pass a bad price, remove an await) and read the errors.`
      ],
      code: `const catalogue = [
  { sku: "P-10", title: "Pencil box", price: 60 },
  { sku: "N-20", title: "Notebook", price: 45 },
  { sku: "B-30", title: "Backpack", price: 1200 }
];

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function findProduct(sku) {
  await wait(50); // stands in for a database lookup
  const product = catalogue.find((entry) => entry.sku === sku);
  if (!product) {
    throw new Error("Unknown SKU " + sku);
  }
  return product;
}

async function buildSummary(lines) {
  const rows = [];
  for (const { sku, qty } of lines) {
    try {
      const { title, price } = await findProduct(sku);
      rows.push({ title, qty, subtotal: price * qty });
    } catch (error) {
      console.log("Skipped: " + error.message);
    }
  }
  const total = rows.reduce((sum, row) => sum + row.subtotal, 0);
  return { rows, total };
}

buildSummary([{ sku: "N-20", qty: 3 }, { sku: "X-99", qty: 1 }, { sku: "B-30", qty: 1 }])
  .then(({ rows, total }) => {
    rows.forEach(({ title, qty, subtotal }) => console.log(\`\${title} x\${qty} = \${subtotal}\`));
    console.log(\`Total: \${total}\`);
  });`,
      output: `It prints "Skipped: Unknown SKU X-99", then "Notebook x3 = 135", "Backpack x1 = 1200" and "Total: 1335". The unknown product is skipped without ending the whole summary.`
    },
    faq: [
      {
        question: `Do I need to learn HTML and CSS before JavaScript?`,
        answer: `For browser work, basic HTML and CSS help because JavaScript manipulates them. For Node.js scripts and the language itself you can start right away.`
      },
      {
        question: `Which editor should a beginner use?`,
        answer: `Visual Studio Code. It is free, maintained, and has built-in JavaScript support. Atom has been discontinued and should not be chosen for new setups.`
      },
      {
        question: `Is JavaScript the same as ECMAScript?`,
        answer: `ECMAScript is the standard; JavaScript is the most common implementation family of it, plus host APIs. In everyday talk the names are used interchangeably.`
      }
    ],
    furtherReading: [
      { label: `MDN: JavaScript guide`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide` },
      { label: `MDN: What is JavaScript?`, url: `https://developer.mozilla.org/en-US/docs/Learn/JavaScript/First_steps/What_is_JavaScript` },
      { label: `ECMAScript language specification`, url: `https://tc39.es/ecma262/` },
      { label: `Node.js documentation`, url: `https://nodejs.org/docs/latest/api/` },
      { label: `TC39 proposals`, url: `https://github.com/tc39/proposals` }
    ],
    related: [
      { label: `Manuals and specifications`, path: `/javascript/v1/intro/manuals` },
      { label: `Code editors`, path: `/javascript/v1/intro/code-editors` },
      { label: `Developer console`, path: `/javascript/v1/intro/developer-console` },
      { label: `JavaScript fundamentals overview`, path: `/javascript/v1/fundamentals` }
    ]
  },
  manuals: {
    title: `JavaScript Manuals and the ECMAScript Specification: How to Look Things Up`,
    subtitle: `Learn what a manual gives you, what the specification gives you, and how to read both when a tutorial is not enough.`,
    introduction: [
      `Nobody remembers every method on Array or every option on fetch. Experienced developers do not know more by heart; they look things up faster and trust what they find. This lesson is about that skill: where to look, how to read what you find, and how to tell a reference from a tutorial.`,
      `There are two kinds of documents worth knowing. Manuals explain how to use the language, with examples. The specification defines what the language is, in precise (and rather dry) step-by-step prose. Both are free, both are maintained by people you can trust, and both will answer questions that a random blog post gets wrong.`,
      `You will read a few short pieces of reference material translated into runnable examples, see how a spec algorithm becomes code, and finish with a small tool that checks the documentation's claims against the engine you are actually running.`
    ],
    sections: [
      {
        heading: `1. Manuals versus specifications`,
        paragraphs: [
          `A manual is written for people who want to use a feature. It describes what a thing does, shows examples, warns about common traps and usually links to related features. MDN Web Docs is the reference most developers keep open all day. javascript.info is a tutorial-style manual that walks through the language in order, and the Node.js documentation covers the server side. Frameworks have their own manuals, such as the Angular documentation.`,
          `A specification is written for people who build the language: engine authors, tool authors and standards editors. The core one is ECMAScript, published by Ecma International and edited in the open by the TC39 committee. It defines syntax, semantics and the behaviour of every built-in object, using numbered algorithm steps. Other specifications cover host features: HTML and DOM (WHATWG), fetch, URL, and so on. The browser and Node.js APIs are not part of ECMAScript.`,
          `The two complement each other. When a manual says "returns undefined if the array is empty", the specification is the place that says exactly why, down to the order of the steps.`
        ],
        analogy: `A cookbook tells you how to bake bread in a way a home cook can follow. The food-safety standard tells the bakery what temperatures, ingredients and labels are legal. You would not bake from the standard, and you would not settle a legal dispute by quoting a cookbook.`,
        code: `// Manual-level knowledge: what the method does and returns.
console.log([10, 9, 1].sort());
console.log([10, 9, 1].sort((a, b) => a - b));

console.log(Math.round(2.5), Math.round(-2.5));`,
        output: `It prints [ 1, 10, 9 ], then [ 1, 9, 10 ], then "3 -2". Any manual's page for sort mentions that the default order compares elements as strings, and the Math.round page explains that halves round toward positive infinity, hence -2.`,
        note: `Searching the web with "mdn" in front of the term (for example "mdn array flatMap") usually lands you on the right reference page quickly.`,
        mistakes: [
          `Treating an old blog post or video as a reference. Language details change; check the date, then confirm on MDN or the spec.`,
          `Reading only the example on a docs page and skipping the description of parameters and return value, where the real behaviour is documented.`
        ],
        subsections: [
          {
            heading: `1.1 What manuals offer`,
            paragraphs: [
              `A good manual covers a wide range of topics, from the basics (variables, data types, control structures) up to functions, objects, classes, modules and closures. It is organised in two modes: guides, which you read from start to finish when you are learning, and references, which you open for one specific thing when you are working. A reference page for a method usually has the same layout: syntax, parameters, return value, exceptions, examples, browser compatibility.`,
              `Learn to use both. Guides give you the map; references give you the facts when you are halfway through a feature and need one detail.`
            ],
            analogy: `A city has a tourist guidebook and a street directory. The guidebook tells you which neighbourhood is worth a visit. The directory tells you which turn leads to the pharmacy at midnight.`,
            code: `// Typical reference-page sections, expressed as data.
const pageLayout = ["Syntax", "Parameters", "Return value", "Exceptions", "Examples", "Browser compatibility"];
pageLayout.forEach((section, i) => console.log((i + 1) + ". " + section));`,
            output: `It prints six numbered lines, from "1. Syntax" to "6. Browser compatibility". Reading them in this order, the "Return value" and "Exceptions" sections answer most surprises.`,
            note: `Notice the "Browser compatibility" table at the bottom of every MDN page. It shows which versions support a feature before you rely on it.`
          },
          {
            heading: `1.2 What specifications offer`,
            paragraphs: [
              `The ECMAScript specification is the final word on how the language behaves. If two engines disagree, or a manual and an engine disagree, the specification is how you decide who is right. It describes behaviour using abstract operations and numbered steps, such as "Let len be ToLength(Get(O, "length"))".`,
              `New features go through stages at TC39, from stage 0 (an idea) through stage 3 (candidate, ready for implementations) to stage 4 (finished and part of the next yearly edition). Engines usually implement features at stage 3, so you may see something in Chrome or Node before it is officially published.`
            ],
            analogy: `The specification is the rulebook of a sport. Commentators (manuals) explain it to viewers, but when the referee has to decide a disputed play, they open the rulebook.`,
            code: `// The spec describes Array.prototype.pop in numbered steps. Here is the same idea in code.
function specPop(target) {
  const length = target.length >>> 0;          // ToLength
  if (length === 0) {
    target.length = 0;
    return undefined;
  }
  const index = length - 1;
  const element = target[index];
  delete target[index];
  target.length = index;
  return element;
}

const arrayLike = { 0: "a", 1: "b", length: 2 };
console.log(specPop(arrayLike), arrayLike);
console.log(Array.prototype.pop.call({ 0: "x", 1: "y", length: 2 }));`,
            output: `It prints "b { '0': 'a', length: 1 }" and then y. Because the spec describes pop in terms of length and indexes, not "arrays", the real method works on any array-like object too.`,
            note: `You rarely need to read the spec for daily work, but when an edge case looks like a bug, the algorithm steps usually show it is deliberate.`
          },
          {
            heading: `1.3 The difference between the language and its host APIs`,
            paragraphs: [
              `Some of the documentation pages you will visit describe pure language features (Array, Promise, Map, template literals). Others describe the environment (document, localStorage, fetch, fs, process). The first group is the same everywhere. The second depends on where your code runs. MDN labels this clearly: pages under "JavaScript" are language, pages under "Web APIs" are browser features.`,
              `That distinction tells you what to do when something fails: a missing language feature suggests an old runtime, while a missing Web API suggests you are in the wrong environment or the browser has not implemented it.`
            ],
            analogy: `The grammar of English is the same in a school and in a hospital. The vocabulary of the specific place, such as "stethoscope", belongs to that place.`,
            code: `const language = ["Array", "Promise", "Map", "JSON"].every((name) => typeof globalThis[name] === "function" || typeof globalThis[name] === "object");
const hostApis = ["document", "localStorage", "navigator"].map((name) => name + ": " + (name in globalThis));

console.log("language built-ins present:", language);
console.log(hostApis);`,
            output: `In Node.js 20 it prints "language built-ins present: true" and then [ 'document: false', 'localStorage: false', 'navigator: false' ] (newer Node releases add a navigator object, so the last entry may read true). In a browser console all three host entries are true.`
          }
        ]
      },
      {
        heading: `2. Learning from a manual: array methods`,
        paragraphs: [
          `Arrays are one of the first things you will look up, because you need to add things, remove things and transform things constantly. A manual page for any array method answers the three questions that matter: what does it return, does it change the original array, and what happens at the edges.`,
          `The most useful habit: when you meet a method, check whether it mutates. push, pop, shift, unshift, splice, sort, reverse and fill change the array in place. slice, concat, map, filter and the newer toSorted, toReversed and with return a new one.`
        ],
        analogy: `Editing a Word document in place changes your only copy. Saving a copy first leaves the original alone. Mutating methods edit in place; non-mutating ones hand you a copy.`,
        code: `let fruits = ["Apple", "Banana"];

// Adding an element to the end of the array
fruits.push("Orange");

// Removing the last element from the array
let removed = fruits.pop();

console.log(fruits); // [ 'Apple', 'Banana' ]
console.log(removed); // Orange`,
        output: `It prints [ 'Apple', 'Banana' ] and then Orange. push added "Orange" at the end, pop took it back off and returned it, so the array is back to its original two items.`,
        subsections: [
          {
            heading: `2.1 push and pop in detail`,
            paragraphs: [
              `push adds one or more elements to the end and returns the new length, not the array. pop removes the last element and returns that element, or undefined if the array is empty. Together they treat the array like a stack: last in, first out. Both are cheap, since nothing has to be shifted.`,
              `Their cousins shift and unshift work on the front. They are fine for small lists but slower for big ones, because every remaining element has to move one place.`
            ],
            analogy: `A stack of plates in a cafeteria. You add to the top and take from the top. Getting the plate at the bottom means lifting everything.`,
            code: `const undoStack = [];
const lengthAfterPush = undoStack.push("type A", "type B", "delete C");
console.log(lengthAfterPush);

console.log(undoStack.pop());
console.log(undoStack.pop());
console.log(undoStack);
console.log([].pop());`,
            output: `It prints 3, then "delete C", then "type B", then [ 'type A' ] and finally undefined. The push call returned the length, not the array, and popping an empty array is not an error.`,
            note: `Chaining like list.push(1).push(2) fails with "push(...).push is not a function", because push returns a number.`
          },
          {
            heading: `2.2 Does this method change my array?`,
            paragraphs: [
              `Reading the manual for each method every time is slow, so build a quick intuition and verify it when unsure. The script below tests a few methods on a fresh copy and reports whether the original array changed. It is a nice way to confirm what the reference page says using the engine you have in front of you.`,
              `This kind of experiment is also how you can double-check an unfamiliar method that is missing from the docs you remember.`
            ],
            analogy: `Tasting a dish before serving it. You trust the recipe, but a quick spoonful confirms it.`,
            code: `const checks = {
  push: (list) => list.push(4),
  pop: (list) => list.pop(),
  sort: (list) => list.sort(),
  reverse: (list) => list.reverse(),
  slice: (list) => list.slice(1),
  concat: (list) => list.concat([9]),
  map: (list) => list.map((n) => n * 2),
  toSorted: (list) => list.toSorted()
};

for (const [name, action] of Object.entries(checks)) {
  const sample = [3, 1, 2];
  const before = sample.join();
  action(sample);
  console.log(name.padEnd(9), sample.join() === before ? "keeps the original" : "mutates the original");
}`,
            output: `It prints one line per method. push, pop, sort and reverse say "mutates the original"; slice, concat, map and toSorted say "keeps the original". toSorted needs Node.js 20 or a recent browser; on older runtimes it throws "list.toSorted is not a function".`,
            note: `A method that returns the array it mutated (sort, reverse) can be mistaken for a copy. Writing const sorted = list.sort() makes sorted and list the same array.`
          }
        ],
        mistakes: [
          `Assuming sort without a comparator sorts numbers numerically. It compares strings.`,
          `Using the return value of push as if it were the array.`
        ]
      },
      {
        heading: `3. Reading the specification and why it matters`,
        paragraphs: [
          `The specification matters for one practical reason: it is what makes the same code behave the same way in Chrome, Firefox, Safari and Node.js. Engine teams build to the specification and test against a shared suite called Test262, so you can rely on the documented behaviour.`,
          `One claim you may have heard is that following the specification makes your code faster. That is not quite right. The specification says nothing about speed. Engines are free to optimise as they like, as long as the visible behaviour stays the same. What is true is that code written in the idiomatic, standard way tends to hit the paths engines have optimised for, but "spec-compliant" does not mean "fast".`
        ],
        analogy: `Traffic rules do not make you arrive sooner. They make sure that every driver, in every town, reads a red light the same way. That shared understanding is what lets the whole system work.`,
        code: `// Spec-defined behaviour you can depend on in every engine:
console.log(typeof null);
console.log([1, 2, 3].includes(NaN), [NaN].includes(NaN));
console.log(0.1 + 0.2 === 0.3, Math.abs(0.1 + 0.2 - 0.3) < Number.EPSILON);`,
        output: `It prints "object", then "false true", then "false true". These oddities (typeof null, NaN equality, floating-point rounding) are in the specification, so they behave identically everywhere.`,
        subsections: [
          {
            heading: `3.1 Compatibility: checking before you rely on a feature`,
            paragraphs: [
              `New features ship at different times in different engines. The reliable way to handle that is feature detection: test whether the feature exists, and use a fallback if it does not. This is more dependable than checking browser names or version numbers.`,
              `MDN's compatibility tables, the caniuse.com site and the Node.js documentation's "Added in" notes tell you when a feature became available, so you can decide whether you need a fallback at all.`
            ],
            analogy: `Before you invite everyone to a barbecue you check the weather and have an indoor plan ready. Feature detection is the indoor plan.`,
            code: `function lastItem(list) {
  return typeof list.at === "function" ? list.at(-1) : list[list.length - 1];
}

console.log(lastItem([4, 8, 15]));
console.log(lastItem({ 0: "x", 1: "y", length: 2 }));
console.log(typeof structuredClone, typeof Array.prototype.flat);`,
            output: `It prints 15, then y (the array-like object has no "at" method, so the fallback ran), and then "function function" on any recent runtime.`,
            note: `Polyfills (small scripts that add a missing feature) exist for most new methods. Add one only for the features you use and the browsers you must support.`
          },
          {
            heading: `3.2 Predictable behaviour across environments`,
            paragraphs: [
              `Because the standard defines exactly what happens in tricky cases, you can test your code in Node.js and be confident it will behave the same in a browser, as long as it avoids host-specific APIs. Pure functions (no DOM, no files) are the easiest to share: you write them once and use them on the server and in the browser.`,
              `Where behaviour is left to the engine, the specification says so, and the manual usually mentions it too. A classic example is the order of keys when you loop over an object: integer-like keys come first in ascending order, then strings in insertion order. That one is specified; the order of some older features was not.`
            ],
            analogy: `A recipe in grams works in every kitchen with a scale. A recipe that says "a handful" depends on whose hand it is.`,
            code: `const inventory = { banana: 5, 10: "ten", apple: 3, 2: "two" };
console.log(Object.keys(inventory));

const sortedWords = ["banana", "Apple", "cherry"].sort((a, b) => a.localeCompare(b));
console.log(sortedWords);`,
            output: `It prints [ '2', '10', 'banana', 'apple' ] and then [ 'Apple', 'banana', 'cherry' ]. Integer-like keys come first and in numeric order, followed by the other keys in the order they were added.`
          }
        ],
        mistakes: [
          `Saying "the spec makes code faster". The spec defines behaviour, not speed.`,
          `Sniffing the browser name instead of testing for the feature.`,
          `Trusting a compatibility claim from a forum post without checking the table.`
        ]
      },
      {
        heading: `4. Learning asynchronous programming from the docs`,
        paragraphs: [
          `Asynchronous code is a good test of your ability to read reference material, because the vocabulary (promise, pending, settled, fulfilled, rejected) is precise and easy to mix up. A manual page for Promise defines each state, and the specification defines exactly when the callbacks run.`,
          `Take the delayed lookup below as a starting point. It uses setTimeout to simulate a slow operation, wraps it in a promise, and uses async/await to read it from top to bottom. The same shape appears in real code every time a program waits on a database or an API.`
        ],
        analogy: `A restaurant that gives you a buzzer when your table is ready. You do not stand at the host desk; you do something else and respond when the buzzer fires.`,
        code: `// Asynchronous function that resolves after a specified delay
function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// Asynchronous function that "fetches" data after a delay
async function fetchData() {
  await delay(500); // simulate a delay (shortened from 2 seconds)
  return { name: "John", age: 30 };
}

// Fetch data asynchronously and handle the result
fetchData()
  .then((data) => console.log(data))
  .catch((error) => console.error(error));`,
        output: `After about half a second it prints { name: 'John', age: 30 }. The delay function returns a promise that resolves after the timeout, fetchData waits for it, and then / catch react to the final result or any error.`,
        subsections: [
          {
            heading: `4.1 Following the promise from creation to result`,
            paragraphs: [
              `A promise starts pending. It becomes fulfilled when the work succeeds, or rejected when it fails, and that state never changes again. then registers a function for the fulfilled case, catch for the rejected case, and finally for either. Each of those returns a new promise, which is why you can chain them.`,
              `An async function always returns a promise. If it returns a value, the promise fulfils with that value; if it throws, the promise rejects with the error.`
            ],
            analogy: `A parcel tracking page: it says "in transit" until it changes to "delivered" or "returned", and then it never changes again.`,
            code: `const wait = (ms, value) => new Promise((resolve) => setTimeout(() => resolve(value), ms));

const pending = wait(100, "parcel delivered");
console.log(pending);

pending
  .then((message) => {
    console.log(message);
    return message.toUpperCase();
  })
  .then((shout) => console.log(shout))
  .finally(() => console.log("tracking closed"));`,
            output: `The first line prints "Promise { <pending> }". After 100 ms the rest print "parcel delivered", "PARCEL DELIVERED" and "tracking closed".`,
            note: `If a promise is rejected and nobody handles it, Node.js ends the process with an "unhandled rejection" error. Always end a chain with catch, or use try/catch around await.`
          },
          {
            heading: `4.2 Discovering more of the API: allSettled`,
            paragraphs: [
              `Manuals are also how you discover features you did not know existed. Reading the list of Promise methods shows that all fails fast on the first rejection, while allSettled waits for everything and tells you what happened to each one. That is exactly what you want for a health-check page that must show every service, even the broken ones.`
            ],
            analogy: `A teacher collecting homework wants a report for every student, including the ones who did not submit anything. Failing the whole class because one student is missing would not be helpful.`,
            code: `const check = (name, ms, ok) =>
  new Promise((resolve, reject) =>
    setTimeout(() => (ok ? resolve(name + " ok") : reject(new Error(name + " failed"))), ms)
  );

Promise.allSettled([
  check("database", 30, true),
  check("cache", 10, false),
  check("queue", 20, true)
]).then((results) => {
  results.forEach((result) => {
    console.log(result.status, result.status === "fulfilled" ? result.value : result.reason.message);
  });
});`,
            output: `It prints "fulfilled database ok", "rejected cache failed" and "fulfilled queue ok", in the order of the original array and not in the order the timers finished.`,
            note: `Promise.all would have rejected as soon as the cache check failed, and you would never learn the status of the other two.`
          }
        ]
      },
      {
        heading: `5. Web APIs: reading a reference for a browser feature`,
        paragraphs: [
          `Browsers expose many capabilities through Web APIs: location, storage, notifications, clipboard, drawing, audio, and more. They are documented in MDN's Web API reference and defined by separate specifications, not by ECMAScript.`,
          `Reading these pages teaches you a pattern that repeats: check that the API exists, ask for permission when needed, handle the success case, and handle the failure case (the user said no, the device has no sensor, the page is not served over HTTPS).`
        ],
        analogy: `Asking a guest to share their phone number. You first check that they have a phone, you ask politely, and you accept it graciously if they say no.`,
        code: `// Browser only: the Geolocation API needs a browser and the user's permission.
// Check if Geolocation API is supported
if ("geolocation" in navigator) {
  // Retrieve current position
  navigator.geolocation.getCurrentPosition(
    (position) => {
      console.log("Latitude:", position.coords.latitude);
      console.log("Longitude:", position.coords.longitude);
    },
    (error) => {
      console.error("Error:", error.message);
    }
  );
} else {
  console.error("Geolocation is not supported");
}`,
        output: `In a browser the user gets a permission prompt. If they allow it, the console shows two lines with latitude and longitude values. If they refuse, it shows "Error: User denied Geolocation". In Node.js the check fails because navigator.geolocation does not exist (and older versions throw "navigator is not defined").`,
        note: `Geolocation only works on secure contexts: pages served over HTTPS, or from localhost during development.`,
        subsections: [
          {
            heading: `5.1 Testing browser-only logic without a browser`,
            paragraphs: [
              `You can make the geolocation logic runnable anywhere by passing the API object in as a parameter. The function does not care whether it received the real navigator.geolocation or a stand-in. This is called dependency injection, and it is the simplest way to test code that depends on the environment.`
            ],
            analogy: `A flight simulator uses the same controls as a real plane but never leaves the ground. You can crash it as often as you like.`,
            code: `function describeLocation(geo, done) {
  if (!geo) {
    done("Geolocation is not supported");
    return;
  }
  geo.getCurrentPosition(
    (position) => done("Latitude: " + position.coords.latitude + ", Longitude: " + position.coords.longitude),
    (error) => done("Error: " + error.message)
  );
}

const fakeAllowed = { getCurrentPosition: (ok) => ok({ coords: { latitude: 18.52, longitude: 73.86 } }) };
const fakeDenied = { getCurrentPosition: (ok, fail) => fail({ message: "User denied Geolocation" }) };

describeLocation(fakeAllowed, console.log);
describeLocation(fakeDenied, console.log);
describeLocation(undefined, console.log);`,
            output: `It prints "Latitude: 18.52, Longitude: 73.86", then "Error: User denied Geolocation", then "Geolocation is not supported". All three paths ran without a browser.`,
            note: `In the browser you would call describeLocation(navigator.geolocation, console.log).`
          },
          {
            heading: `5.2 Reading compatibility and permission notes`,
            paragraphs: [
              `Each Web API page lists three things worth checking before you build on it: whether the feature needs a secure context, whether it needs user permission, and which browsers support it. Skipping this step is how features end up working on a laptop in development and failing on a client's phone.`,
              `A simple habit: before you code, scroll to the bottom of the reference page and read the compatibility table, then read the "Security considerations" or "Permissions" section if it exists.`
            ],
            analogy: `A travel checklist before a trip: passport, visa, vaccination. Missing any one of them can end the trip at the airport.`,
            code: `const apiNotes = [
  { api: "geolocation", secureContext: true, needsPermission: true },
  { api: "localStorage", secureContext: false, needsPermission: false },
  { api: "clipboard.writeText", secureContext: true, needsPermission: true }
];

apiNotes
  .filter((note) => note.secureContext)
  .forEach((note) => console.log(note.api + " needs HTTPS" + (note.needsPermission ? " and permission" : "")));`,
            output: `It prints "geolocation needs HTTPS and permission" and "clipboard.writeText needs HTTPS and permission". localStorage is filtered out because it works on plain HTTP and needs no prompt.`
          }
        ]
      },
      {
        heading: `6. Going deeper: best practices, advanced topics and staying current`,
        paragraphs: [
          `Once the basics feel comfortable, manuals stop being a lookup tool and become a way to keep growing. They cover the advanced areas of the language (modules, iterators, generators, proxies), the environment (web APIs, browser compatibility, server-side JavaScript) and the libraries on top (React, Vue, Node.js frameworks).`,
          `Many pages also carry a "best practices" or "gotchas" note, such as why you should avoid var, how to avoid blocking the main thread, or why you should never insert untrusted text with innerHTML. They are short, and they are worth reading.`
        ],
        analogy: `After learning to drive, you read the car manual not to learn how to steer, but to learn what the warning lights mean and when to service the engine.`,
        code: `// Two classic gotchas that the reference pages explicitly warn about.
console.log(["1", "2", "3"].map(parseInt));
console.log(["1", "2", "3"].map(Number));
console.log([100, 25, 3].sort());`,
        output: `It prints [ 1, NaN, NaN ], then [ 1, 2, 3 ], then [ 100, 25, 3 ]. map passes (value, index, array), so parseInt received the index as its radix; and sort compared the numbers as text.`,
        subsections: [
          {
            heading: `6.1 Advanced topics: iterators and generators`,
            paragraphs: [
              `Beyond the basic syntax, manuals describe features such as iterators, generators, modules, proxies and typed arrays. A generator is a function that can pause and resume, producing a sequence of values one at a time. It is a good example of a feature that is simple to use once you read the reference page and confusing if you try to guess.`
            ],
            analogy: `A ticket dispenser that gives out one ticket per press instead of printing the whole roll.`,
            code: `function* pageRanges(totalItems, pageSize) {
  for (let start = 1; start <= totalItems; start += pageSize) {
    yield [start, Math.min(start + pageSize - 1, totalItems)];
  }
}

console.log([...pageRanges(25, 10)]);

const pages = pageRanges(5, 2);
console.log(pages.next().value, pages.next().value);`,
            output: `It prints [ [ 1, 10 ], [ 11, 20 ], [ 21, 25 ] ] and then "[ 1, 2 ] [ 3, 4 ]". The generator only computes each range when asked for it.`,
            note: `Generators are lazy: nothing runs until you call next() or iterate. That is why an endless sequence is safe as long as you stop reading from it.`
          },
          {
            heading: `6.2 Best practices and optimisation advice`,
            paragraphs: [
              `Documentation tends to recommend the same things: organise code into modules, handle errors, avoid blocking the main thread, validate input, and escape output. The performance notes on MDN are usually specific, for example that appending to an array with push is cheaper than shift on a large one, or that reading layout properties repeatedly in a loop forces the browser to recalculate.`,
              `Treat optimisation advice with care. Measure first. A micro-optimisation that saves a nanosecond is not worth reduced readability.`
            ],
            analogy: `A doctor's advice to sleep well and eat reasonably is dull but effective. It beats a miracle supplement.`,
            code: `function timeIt(label, work) {
  const started = performance.now();
  work();
  const took = performance.now() - started;
  console.log(label + " finished: " + (took < 1000 ? "fast enough" : "slow"));
}

timeIt("build 100000 squares", () => Array.from({ length: 100000 }, (_, i) => i * i));
timeIt("sum 100000 numbers", () => {
  let total = 0;
  for (let i = 0; i < 100000; i++) total += i;
  return total;
});`,
            output: `Both lines print "finished: fast enough" (the exact timing is not printed because it varies on every machine). The point is to measure with performance.now before deciding something needs optimising.`,
            note: `For real profiling use the Performance panel in browser DevTools or node --prof, not hand-made timers.`
          },
          {
            heading: `6.3 Continuous learning and the community`,
            paragraphs: [
              `The language gets a new edition every year, usually with a handful of small additions. You do not need to chase each one. A relaxed routine works better: skim the MDN "What's new" or release notes a few times a year, read the TC39 proposals page when something sounds interesting, and try new features in a scratch file.`,
              `Communities help too. Reading other people's pull requests, joining a local meetup, or asking a well-formed question on a forum all accelerate learning. When you ask, show a small reproducible example and say which docs you already read.`
            ],
            analogy: `Staying fit is a habit of regular small sessions, not one heroic weekend.`,
            code: `const plan = [
  { habit: "Read one MDN reference page", perWeek: 2 },
  { habit: "Write a scratch experiment", perWeek: 3 },
  { habit: "Skim release notes", perWeek: 0.25 }
];
const monthlyActions = plan.reduce((sum, item) => sum + item.perWeek * 4, 0);
console.log("Learning actions per month:", monthlyActions);`,
            output: `It prints "Learning actions per month: 21". Small, steady habits add up faster than occasional marathons.`
          }
        ],
        mistakes: [
          `Optimising because a blog post said so, without measuring.`,
          `Copying a snippet without reading its compatibility notes.`
        ]
      }
    ],
    challenge: `Pick any five Array methods you have not used before (for example flatMap, findLast, copyWithin, at, reduceRight). For each one, open its reference page, write down the return value and whether it mutates the array, then write a script that proves both claims by running it on a small array.`,
    solution: `const probes = {
  flatMap: (list) => list.flatMap((n) => [n, n]),
  findLast: (list) => list.findLast((n) => n < 3),
  at: (list) => list.at(-1),
  reduceRight: (list) => list.reduceRight((acc, n) => acc + n, ""),
  copyWithin: (list) => list.copyWithin(0, 2)
};

for (const [name, probe] of Object.entries(probes)) {
  const sample = [1, 2, 3, 4];
  const before = sample.join();
  const result = probe(sample);
  console.log(name + " returned " + JSON.stringify(result) + "; " + (sample.join() === before ? "no mutation" : "mutated to " + sample.join()));
}`,
    summary: [
      `Manuals (MDN, javascript.info, the Node.js and Angular docs) teach and document usage; the ECMAScript specification defines exact behaviour.`,
      `The specification defines behaviour, not speed. Following it gives you portability and predictability, not automatic performance.`,
      `For each method you look up, check the return value, whether it mutates, and how it behaves at the edges.`,
      `Web APIs belong to the host, not the language. Check for support, secure context and permissions, and design code so the environment can be replaced in tests.`,
      `Use feature detection instead of browser sniffing, and compatibility tables instead of memory.`,
      `Stay current with small, regular habits rather than chasing every new proposal.`
    ],
    reviewQuestions: [
      {
        question: `What is the practical difference between MDN and the ECMAScript specification?`,
        answer: `MDN explains how to use features, with examples and compatibility tables. The specification defines exactly how each feature must behave, using precise algorithm steps. Use MDN for daily work, and the specification to settle edge cases and disagreements.`
      },
      {
        question: `Why does ["1", "2", "3"].map(parseInt) return [1, NaN, NaN]?`,
        code: `console.log(["1", "2", "3"].map(parseInt));
console.log(["1", "2", "3"].map((s) => parseInt(s, 10)));`,
        answer: `map calls the callback with (value, index, array). parseInt takes (string, radix), so the index became the radix: parseInt("2", 1) is NaN because radix 1 is invalid, and parseInt("3", 2) is NaN because 3 is not a binary digit. Passing an explicit arrow function fixes it.`
      },
      {
        question: `Does following the specification make code faster?`,
        answer: `Not by itself. The specification defines behaviour so that code works the same across engines. Performance depends on how each engine optimises, and you should measure instead of assuming.`
      }
    ],
    metaTitle: `JavaScript Manuals and Specifications Explained | Learnbyte`,
    metaDescription: `Learn how to use MDN, javascript.info and the ECMAScript specification to look up JavaScript features, check compatibility and settle edge cases.`,
    keywords: [`javascript manuals`, `ecmascript specification`, `mdn web docs`, `javascript documentation`, `tc39`, `web apis`],
    level: `beginner`,
    readTime: 25,
    prerequisites: [`Introduction to JavaScript`, `Basic knowledge of arrays and functions`],
    commonMistakes: [
      `Relying on old blog posts and videos instead of the current reference.`,
      `Skipping the parameters, return value and compatibility sections and only copying the example.`,
      `Assuming sort sorts numerically, or that push returns the array.`,
      `Believing that the specification speeds code up.`,
      `Using a browser feature without checking support, secure context or permissions.`
    ],
    bestPractices: [
      `Keep MDN open while you work and check a method's return value and mutation behaviour before using it.`,
      `Use feature detection with a fallback, not browser-name checks.`,
      `Pass environment objects (such as geolocation) into functions so you can test them without a browser.`,
      `Open the specification when two sources disagree or an edge case surprises you.`,
      `Measure before optimising and prefer clear code.`
    ],
    miniProject: {
      title: `Documentation checker: verify what the manual says`,
      description: [
        `Build a small script that takes a list of array methods and the claims a manual makes about them (mutates or not, what it returns), then runs each method on a sample array and reports any mismatch.`,
        `It is useful for learning because it turns reading into experimenting. Any difference between the table and the output is worth a trip to the reference page.`
      ],
      code: `const claims = [
  { method: "push", args: [4], mutates: true, returns: "number" },
  { method: "pop", args: [], mutates: true, returns: "number" },
  { method: "slice", args: [1], mutates: false, returns: "array" },
  { method: "sort", args: [], mutates: true, returns: "array" },
  { method: "map", args: [(n) => n * 2], mutates: false, returns: "array" },
  { method: "indexOf", args: [2], mutates: false, returns: "number" },
  { method: "join", args: ["-"], mutates: false, returns: "string" }
];

function kindOf(value) {
  return Array.isArray(value) ? "array" : typeof value;
}

for (const claim of claims) {
  const sample = [3, 1, 2];
  const before = sample.join();
  const result = sample[claim.method](...claim.args);
  const mutated = sample.join() !== before;
  const ok = mutated === claim.mutates && kindOf(result) === claim.returns;
  console.log(claim.method.padEnd(8), ok ? "matches the docs" : "MISMATCH", "| mutated:", mutated, "| returned:", kindOf(result));
}`,
      output: `It prints seven lines, and every one of them reads "matches the docs" together with the observed mutation and return type. Change one claim, for example set mutates to false for push, and that line switches to MISMATCH.`
    },
    faq: [
      {
        question: `Should beginners read the ECMAScript specification?`,
        answer: `Not as a first resource. Start with MDN and a guided course. The specification is for the moment you need to know exactly why an edge case behaves as it does.`
      },
      {
        question: `Is javascript.info or MDN better?`,
        answer: `They serve different purposes. javascript.info is a guided tutorial that reads in order; MDN is an extensive reference you search. Many developers use both.`
      },
      {
        question: `Where do new JavaScript features come from?`,
        answer: `From the TC39 committee, through a staged proposal process on GitHub. A feature at stage 4 is included in the next yearly ECMAScript edition.`
      }
    ],
    furtherReading: [
      { label: `MDN: JavaScript reference`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference` },
      { label: `MDN: Web APIs`, url: `https://developer.mozilla.org/en-US/docs/Web/API` },
      { label: `ECMAScript specification (latest draft)`, url: `https://tc39.es/ecma262/` },
      { label: `TC39 proposals process`, url: `https://tc39.es/process-document/` },
      { label: `Node.js API documentation`, url: `https://nodejs.org/docs/latest/api/` },
      { label: `Can I use: browser support tables`, url: `https://caniuse.com/` }
    ],
    related: [
      { label: `Introduction to JavaScript`, path: `/javascript/v1/intro` },
      { label: `Code editors`, path: `/javascript/v1/intro/code-editors` },
      { label: `Developer console`, path: `/javascript/v1/intro/developer-console` },
      { label: `Hello, world!`, path: `/javascript/v1/fundamentals/hello-world` }
    ]
  },
  'code-editors': {
    title: `Code Editors for JavaScript: Choosing and Setting Up Your Tools`,
    subtitle: `What a code editor actually does for you, how the popular editors compare, and how to configure one for comfortable JavaScript work.`,
    introduction: [
      `You will spend thousands of hours inside your editor, so it deserves more thought than "whatever the tutorial used". A good setup catches typos before you run the file, formats code the same way every time, shows you the value of a variable while you debug, and keeps Git one keystroke away. A bad setup makes all of that your job.`,
      `This lesson explains what the features of a modern editor really are (several are less magical than they look), compares the editors people use for JavaScript today, and walks through the configuration that matters: formatter, linter, debugger, settings file and extensions. One warning up front: a lot of older material recommends Atom. GitHub shut that project down at the end of 2022, so we skip it.`,
      `Nothing here requires a particular editor. Where we need concrete commands and file names, we use Visual Studio Code, because it is the most common choice and the easiest to start with.`
    ],
    sections: [
      {
        heading: `1. What a code editor is`,
        paragraphs: [
          `A code editor is a program for writing and editing source code. At the very least it edits plain text files. What separates it from Notepad is that it understands code: it colours keywords, indents blocks, suggests completions, finds symbols across files, and talks to tools like Git and the debugger.`,
          `Editors sit on a spectrum. A plain editor such as Notepad++ is light and fast. A full IDE (Integrated Development Environment), such as WebStorm, bundles deep language understanding, refactoring tools, a debugger and test runners in one product. Between them are extensible editors like Visual Studio Code and Sublime Text, which start light and grow with plugins. The best choice is the one that stays out of your way while you learn.`,
          `Customisation matters because every developer has habits. Themes, fonts, keyboard shortcuts and language-specific preferences are all adjustable, and most editors let you share a configuration with a team through files that live in the project.`
        ],
        analogy: `A kitchen knife and a food processor both cut vegetables. The knife is simple, quick to pick up and does exactly what your hand tells it. The food processor does more, but takes longer to set up and clean. Editors and IDEs have the same trade-off.`,
        code: `const tools = [
  { name: "Notepad", understandsCode: false, startupSeconds: 0.2 },
  { name: "Code editor", understandsCode: true, startupSeconds: 1 },
  { name: "Full IDE", understandsCode: true, startupSeconds: 6 }
];

tools
  .filter((tool) => tool.understandsCode)
  .forEach((tool) => console.log(tool.name + " opens in about " + tool.startupSeconds + "s"));`,
        output: `It prints "Code editor opens in about 1s" and "Full IDE opens in about 6s". Notepad is filtered out because it does not understand code. The numbers are illustrative, not measurements.`,
        note: `Do not switch editors every month. Pick one, learn its shortcuts for two weeks, and only then judge it.`,
        mistakes: [
          `Choosing an editor because a famous developer uses it, then fighting its keyboard model for a month.`,
          `Treating the editor and the language as one thing. Your JavaScript runs the same whichever editor you wrote it in.`
        ],
        subsections: [
          {
            heading: `1.1 Editor or IDE?`,
            paragraphs: [
              `An editor is a general tool for text with code-aware features added. An IDE is built around a language or platform and offers more out of the box: project-wide refactoring (rename a function and update every use), integrated test runners, database tools, and built-in profilers.`,
              `For JavaScript, the lines are blurred. VS Code with the right extensions can match most of what a paid IDE does. WebStorm from JetBrains offers more built in, and is a good pick if you prefer everything ready on day one and do not mind a paid licence (it is free for non-commercial use).`
            ],
            analogy: `Renting a bare workshop and bringing your own tools, versus renting a fully equipped one. Both can produce a good table; the first costs less and the second saves time at the start.`,
            code: `function recommend({ wantsEverythingBuiltIn, budget }) {
  if (wantsEverythingBuiltIn && budget !== "free") return "WebStorm";
  return "VS Code";
}

console.log(recommend({ wantsEverythingBuiltIn: true, budget: "paid" }));
console.log(recommend({ wantsEverythingBuiltIn: true, budget: "free" }));
console.log(recommend({ wantsEverythingBuiltIn: false, budget: "free" }));`,
            output: `It prints WebStorm, then VS Code, then VS Code. The point is that the decision depends on your preferences, not on a single "best" answer.`,
            note: `Both options need Node.js installed separately. An editor edits code; it does not run it.`
          },
          {
            heading: `1.2 How an editor understands code`,
            paragraphs: [
              `Syntax highlighting looks magical, but the idea is simple. The editor breaks your text into tokens (keywords, strings, numbers, punctuation) using patterns, and then assigns each kind of token a colour from the current theme. Modern editors add a second layer called a language server: a separate program that parses the whole project and answers questions like "what is the type of this variable?" or "where is this function defined?" through a standard protocol (LSP). That is where completions, go-to-definition and inline errors come from.`,
              `This matters when something stops working. If completions disappear, the language server probably crashed or is still indexing, and restarting it usually fixes it.`
            ],
            analogy: `A proofreader first marks the nouns and verbs in a sentence (tokens), then separately checks whether the sentence makes sense in the context of the whole document (the language server).`,
            code: `const source = 'function greet(name) { return "Hello, " + name + "!"; }';

const rules = [
  ["keyword", /^(function|return|const|let)\\b/],
  ["string", /^"[^"]*"/],
  ["identifier", /^[A-Za-z_]\\w*/],
  ["number", /^\\d+/],
  ["punctuation", /^[{}()+;,!]/],
  ["space", /^\\s+/]
];

function tokenize(text) {
  const tokens = [];
  let rest = text;
  while (rest) {
    const found = rules.find(([, pattern]) => pattern.test(rest));
    if (!found) {
      tokens.push("unknown: " + rest[0]);
      rest = rest.slice(1);
      continue;
    }
    const [type, pattern] = found;
    const [match] = pattern.exec(rest);
    if (type !== "space") tokens.push(type + ": " + match);
    rest = rest.slice(match.length);
  }
  return tokens;
}

console.log(tokenize(source).join("\\n"));`,
            output: `It prints one token per line: "keyword: function", "identifier: greet", "punctuation: (", "identifier: name", "punctuation: )", "punctuation: {", "keyword: return", "string: "Hello, "", "punctuation: +", "identifier: name", "punctuation: +", "string: "!"", "punctuation: ;", "punctuation: }". An editor then maps each token type to a colour.`,
            note: `Real highlighters use more careful grammars (TextMate or Tree-sitter), but the principle is the same. If highlighting looks wrong in one file, check that the editor detected the right language, shown in the status bar.`
          }
        ]
      },
      {
        heading: `2. Choosing an editor`,
        paragraphs: [
          `There are dozens of options, but only a few are in common use for JavaScript. The list below is ordered roughly by popularity among web developers. Weigh the factors that matter: how easy it is to learn, how fast it starts and runs, how extensible it is, and how healthy its community is.`,
          `Community and maintenance deserve special weight. An editor with no updates falls behind on language features and security fixes, and extensions stop working. This is exactly what happened to Atom: GitHub announced in 2022 that development would end and archived the project on 15 December 2022. If you find a tutorial that tells you to install Atom, treat the rest of its advice with caution too.`
        ],
        analogy: `Choosing an editor is a bit like choosing a gym. The best equipment does not help if the place has closed down or is too far to visit regularly.`,
        code: `const editors = [
  { name: "Visual Studio Code", kind: "extensible editor", cost: "free", maintained: true },
  { name: "WebStorm", kind: "IDE", cost: "paid (free for non-commercial use)", maintained: true },
  { name: "Sublime Text", kind: "fast editor", cost: "paid licence, free evaluation", maintained: true },
  { name: "Neovim / Vim", kind: "terminal editor", cost: "free", maintained: true },
  { name: "Zed", kind: "fast modern editor", cost: "free", maintained: true },
  { name: "Notepad++", kind: "light editor (Windows)", cost: "free", maintained: true },
  { name: "Atom", kind: "extensible editor", cost: "free", maintained: false }
];

editors.forEach((editor) => {
  const warning = editor.maintained ? "" : "  <-- discontinued Dec 2022, do not use";
  console.log(editor.name.padEnd(20) + editor.kind + warning);
});`,
        output: `It prints seven lines, one per editor, with the kind of tool after the name. Only the Atom line carries the "discontinued Dec 2022, do not use" note.`,
        subsections: [
          {
            heading: `2.1 The popular choices`,
            paragraphs: [
              `Visual Studio Code is free, quick, and has the largest extension marketplace. JavaScript and TypeScript support is built in with no extra install, which is why most beginner courses use it. Sublime Text is very fast, has multi-cursor editing that others copied, and is happy with huge files. WebStorm is the batteries-included IDE. Vim and Neovim run inside the terminal and reward the time you invest in them with extremely fast editing; Emacs does the same with a different philosophy. Zed is a newer, fast editor with built-in collaboration. Notepad++ is a light Windows editor that is fine for quick edits, but it has fewer code-intelligence features out of the box.`,
              `Online editors such as StackBlitz and CodeSandbox, or the browser version of VS Code, are handy when you cannot install software, for example on a shared school computer.`
            ],
            analogy: `Like shoes: all of them cover your feet, but running shoes, boots and sandals each suit different days.`,
            code: `const picks = {
  beginner: "Visual Studio Code",
  "wants a full IDE": "WebStorm",
  "terminal lover": "Neovim",
  "huge files, minimal UI": "Sublime Text",
  "quick edit on Windows": "Notepad++"
};

for (const [need, editor] of Object.entries(picks)) {
  console.log(need + " -> " + editor);
}`,
            output: `It prints five lines such as "beginner -> Visual Studio Code" and "terminal lover -> Neovim". These are reasonable starting points rather than rules.`,
            note: `Everything you learn about JavaScript transfers between editors. Only the shortcuts change.`
          },
          {
            heading: `2.2 Criteria for deciding`,
            paragraphs: [
              `Ease of use is the first factor for a beginner. Performance matters on large projects and older machines. Extensibility decides whether you can add a formatter, a debugger or support for a new framework. Community support decides how quickly you find an answer when something breaks. Maintenance status, as discussed above, decides whether the tool will still work in two years.`,
              `Try your top two for a week each on a real project. A quick feature checklist will not tell you which feels better to type in.`
            ],
            analogy: `You would not buy a car after reading only the brochure. A test drive tells you what the specification sheet cannot.`,
            code: `function score(editor) {
  const weights = { easy: 3, fast: 2, extensible: 2, community: 2, maintained: 5 };
  return Object.entries(weights).reduce((sum, [factor, weight]) => sum + (editor[factor] ? weight : 0), 0);
}

const candidates = [
  { name: "VS Code", easy: true, fast: true, extensible: true, community: true, maintained: true },
  { name: "Atom", easy: true, fast: false, extensible: true, community: false, maintained: false }
];

candidates.forEach((editor) => console.log(editor.name + ": " + score(editor) + " / 14"));`,
            output: `It prints "VS Code: 14 / 14" and "Atom: 5 / 14". Giving "maintained" the heaviest weight reflects how costly a dead tool is.`
          }
        ],
        mistakes: [
          `Installing Atom because an older tutorial says so.`,
          `Judging an editor by screenshots instead of working in it.`
        ]
      },
      {
        heading: `3. Features every JavaScript developer should use`,
        paragraphs: [
          `Most editors offer the same core set of features. Using them well is the difference between typing everything by hand and having the tool do the repetitive parts for you.`,
          `This section covers syntax highlighting, completion, auto-indent and formatting, version control, and debugging. Each one saves a small amount of time and prevents a small class of mistakes, and over a year that adds up.`
        ],
        analogy: `A good workshop has labelled drawers, good lighting and a clean bench. None of it builds the furniture, but it removes friction from every step.`,
        code: `// JavaScript code snippet with syntax highlighting
function greet(name) {
  return "Hello, " + name + "!";
}

console.log(greet("World"));`,
        output: `It prints "Hello, World!". In an editor like VS Code the keywords function and return, the string literals and the call to console.log are each shown in different colours.`,
        subsections: [
          {
            heading: `3.1 Syntax highlighting`,
            paragraphs: [
              `Highlighting colours keywords, strings, numbers, comments and function names differently, so the structure of the code is visible at a glance. A missing closing quote turns the rest of the line the colour of a string, which is often the fastest way to spot a typo. Bracket pair colouring and matching-bracket highlights help with nesting.`,
              `Pick a theme with enough contrast. Many editors include light and dark themes, and some switch automatically with your operating system.`
            ],
            analogy: `Highlighters in a textbook. Once the key terms are yellow and the definitions are pink, you can scan a page in seconds.`,
            code: `const price = 499; // number, usually one colour
const label = "Total"; // string, another colour
const unclosed = "oops; // an editor shows the rest of the line as string text

console.log(label, price);`,
            output: `Running this fails before any output with "SyntaxError: Invalid or unexpected token", because the string on the third line never closes. The editor's colouring would already have shown the problem.`,
            note: `If your editor shows plain white text for a JavaScript file, check the language mode in the status bar. It may think the file is plain text.`
          },
          {
            heading: `3.2 Code completion and type hints`,
            paragraphs: [
              `Completion (called IntelliSense in VS Code) suggests names as you type: variables in scope, methods on an object, parameters of a function. It reads from the language server, so it also works for libraries you install. You can improve its suggestions for your own functions by writing JSDoc comments: the editor reads the types from them even in plain JavaScript.`,
              `Adding // @ts-check at the top of a file asks the editor to report type errors in plain JavaScript, using those same comments, without changing how the code runs.`
            ],
            analogy: `A phone keyboard that suggests the next word. It is right most of the time and saves typing, but you still decide what to send.`,
            code: `// @ts-check
/**
 * @param {number} price
 * @param {number} percent
 * @returns {number}
 */
function discounted(price, percent) {
  return price - (price * percent) / 100;
}

console.log(discounted(200, 15));
console.log(discounted("200", 15));`,
            output: `It prints 170 and then 170. JavaScript quietly converts "200" to a number at runtime, so nothing fails, but with @ts-check an editor underlines the second call with "Argument of type 'string' is not assignable to parameter of type 'number'".`,
            note: `Completion shows only what it can infer. A variable that holds different types in different branches gets weaker suggestions.`
          },
          {
            heading: `3.3 Automatic indentation and formatting`,
            paragraphs: [
              `Auto-indent keeps nested blocks aligned as you type. A formatter goes further and rewrites the whole file to one agreed style: quotes, semicolons, line length, spacing. Prettier is the most widely used formatter for JavaScript, and editors can run it every time you save.`,
              `Team consistency comes from a shared config file in the project. An .editorconfig file sets indentation and line endings across editors, and a Prettier config sets the code style. Commit both so everyone gets the same result.`
            ],
            analogy: `A shared house style guide for a magazine. Each writer has a voice, but every page uses the same fonts and margins.`,
            code: `function reindent(text, size = 2) {
  let depth = 0;
  return text
    .split("\\n")
    .map((line) => {
      const trimmed = line.trim();
      if (trimmed.startsWith("}")) depth--;
      const result = " ".repeat(depth * size) + trimmed;
      if (trimmed.endsWith("{")) depth++;
      return result;
    })
    .join("\\n");
}

const messy = "function total(items) {\\nlet sum = 0;\\n      for (const item of items) {\\nsum += item;\\n  }\\nreturn sum;\\n}";
console.log(reindent(messy));`,
            output: `It prints the function with consistent two-space indentation: "function total(items) {" at column zero, the body indented by two spaces, the loop body by four, and the closing braces lined up with their openers. A real formatter handles far more cases than this toy does.`,
            note: `Turn on "format on save" once and stop discussing style in code reviews.`
          },
          {
            heading: `3.4 Version control integration`,
            paragraphs: [
              `Most editors show Git status right next to your files: coloured markers for changed lines, a list of modified files, a side-by-side diff, and buttons to stage, commit and switch branches. That does not replace learning Git, but it makes the daily loop of review, stage and commit much faster.`,
              `Behind the scenes the editor runs ordinary git commands and reads their output. The code below shows how a status listing is turned into friendly labels.`
            ],
            analogy: `Track changes in a word processor: the document shows what moved, and you accept or reject each edit.`,
            code: `const porcelain = " M src/app.js\\n?? notes.txt\\nA  src/tax.js\\n";
const labels = { M: "modified", "?": "untracked", A: "added" };

porcelain
  .split("\\n")
  .filter(Boolean)
  .forEach((line) => {
    const [index, worktree] = line;
    const code = index !== " " ? index : worktree;
    console.log(labels[code].padEnd(10) + line.slice(3));
  });`,
            output: `It prints "modified  src/app.js", "untracked notes.txt" and "added     src/tax.js". The input is the format produced by git status --porcelain, which tools like editors parse.`,
            note: `If your editor shows no Git information, make sure you opened the repository's root folder and that git is on your PATH.`
          },
          {
            heading: `3.5 Debugger and integrated terminal`,
            paragraphs: [
              `A built-in debugger lets you set breakpoints by clicking next to a line number, pause the program there, and inspect variables and the call stack, without sprinkling console.log everywhere. In VS Code, press F5 on a Node.js file and it launches under the debugger. For browser code you attach to Chrome or Edge instead.`,
              `An integrated terminal puts the command line inside the editor, in the project folder. You can run node, npm scripts and tests next to your code without switching windows.`
            ],
            analogy: `Pausing a video to look at a single frame, instead of watching the film again and again and guessing.`,
            code: `function applyCoupon(total, code) {
  const rates = { SAVE10: 0.1, SAVE20: 0.2 };
  const rate = rates[code] ?? 0;
  debugger; // pauses here only when a debugger is attached
  return total - total * rate;
}

console.log(applyCoupon(500, "SAVE10"));
console.log(applyCoupon(500, "BOGUS"));`,
            output: `Run normally with node, it prints 450 and then 500 and the debugger statement does nothing. Run under the editor's debugger (F5 in VS Code), execution pauses at that line and you can see rate, code and total.`,
            note: `Remove debugger statements before committing. A linter rule can catch the ones you forget.`
          }
        ],
        mistakes: [
          `Using console.log for everything and never learning the debugger.`,
          `Having format-on-save in your editor but no shared config, so teammates reformat each other's files.`
        ]
      },
      {
        heading: `4. Customisation and configuration`,
        paragraphs: [
          `Editors adapt to you: themes, fonts, keyboard shortcuts, language-specific settings, and extensions. Spend an hour on this once and you will benefit for years, but resist the urge to install fifty extensions. Each one adds start-up time and a place for something to break.`,
          `Settings can live at two levels. User settings follow you everywhere. Workspace settings sit in the project folder (in VS Code, .vscode/settings.json) and can be committed so the team shares them.`
        ],
        analogy: `Adjusting the seat, mirrors and steering wheel of a car before a long drive. Ten minutes at the start makes every kilometre more comfortable.`,
        code: `// Config file contents (VS Code settings.json), parsed here only to show its shape
const settingsText = \`{
  "editor.formatOnSave": true,
  "editor.tabSize": 2,
  "editor.defaultFormatter": "esbenp.prettier-vscode",
  "files.autoSave": "onFocusChange",
  "javascript.updateImportsOnFileMove.enabled": "always"
}\`;

const settings = JSON.parse(settingsText);
for (const [key, value] of Object.entries(settings)) {
  console.log(key + " = " + value);
}`,
        output: `It prints five lines such as "editor.formatOnSave = true" and "editor.tabSize = 2". In the real file, VS Code applies these when you open the project.`,
        subsections: [
          {
            heading: `4.1 Themes, fonts and keyboard shortcuts`,
            paragraphs: [
              `A theme with good contrast reduces eye strain, and a monospaced font with distinguishable characters (zero versus letter O, one versus lowercase L) prevents misreading. Some fonts offer ligatures, which join characters like => into a single arrow; it is a matter of taste.`,
              `Keyboard shortcuts give the largest speed-up. Learn a small set first: open a file by name, search in the project, move a line, duplicate a line, add another cursor, rename a symbol, comment a line. VS Code lists them in the Keyboard Shortcuts editor, and you can remap anything.`
            ],
            analogy: `A pianist does not look at the keys. Shortcuts become muscle memory in the same way, and then the tool disappears.`,
            code: `const shortcuts = [
  ["Open a file by name", "Ctrl+P"],
  ["Command palette", "Ctrl+Shift+P"],
  ["Search across project", "Ctrl+Shift+F"],
  ["Toggle line comment", "Ctrl+/"],
  ["Select next occurrence", "Ctrl+D"],
  ["Rename symbol", "F2"],
  ["Move line up or down", "Alt+Up / Alt+Down"]
];

shortcuts.forEach(([action, keys]) => console.log(action.padEnd(26) + keys));`,
            output: `It prints seven lines pairing each action with its default VS Code shortcut on Windows and Linux. On macOS, replace Ctrl with Cmd and Alt with Option.`,
            note: `The command palette (Ctrl+Shift+P) is the safety net. If you forget a shortcut, search for the action by name there.`
          },
          {
            heading: `4.2 Extensions and plugins`,
            paragraphs: [
              `Extensions add features that are not built in. For JavaScript, a short list covers most needs: ESLint (reports likely bugs and style problems as you type), Prettier (formatting), EditorConfig (shared indentation rules), and a Git history extension if you like inline blame. Framework projects add their own, for example the Angular Language Service for Angular templates.`,
              `Install extensions from the official marketplace, check the publisher and download count, and remove ones you no longer use. Extensions run code on your machine, so treat them like any other dependency.`
            ],
            analogy: `A phone is useful on day one, but its apps decide what it can do for you. Install the ones you will open daily and ignore the rest.`,
            code: `const recommended = [
  { id: "dbaeumer.vscode-eslint", job: "lint as you type" },
  { id: "esbenp.prettier-vscode", job: "format on save" },
  { id: "editorconfig.editorconfig", job: "shared indentation rules" }
];

recommended.forEach(({ id, job }) => console.log("code --install-extension " + id + "   # " + job));`,
            output: `It prints three command lines, for example "code --install-extension dbaeumer.vscode-eslint   # lint as you type". Running one of those lines in a terminal installs the extension through VS Code's command-line tool.`,
            note: `Extensions that disagree (two formatters for the same language) cause files to be formatted twice or in a loop. Choose one formatter per language.`
          },
          {
            heading: `4.3 Project-level configuration files`,
            paragraphs: [
              `Some configuration belongs to the project, not to your personal setup. An .editorconfig file records indentation and line endings, .prettierrc records code style, and eslint.config.js records lint rules. Because they live in the repository, they apply no matter which editor a teammate uses.`
            ],
            analogy: `A team's shared style guide printed and pinned to the office wall, rather than each writer's personal preferences.`,
            code: `// Config file: .editorconfig (shown as text; not a script)
const editorconfig = [
  "root = true",
  "",
  "[*.{js,ts,json}]",
  "indent_style = space",
  "indent_size = 2",
  "end_of_line = lf",
  "insert_final_newline = true"
].join("\\n");

console.log(editorconfig);`,
            output: `It prints the seven lines of an .editorconfig file. Saved as .editorconfig in the project root, editors that support it (VS Code with the extension, WebStorm, Sublime and others) will use two-space indentation for those file types.`
          }
        ]
      },
      {
        heading: `5. Collaboration and integration`,
        paragraphs: [
          `Software is a team activity, and editors have grown features for it: sharing a live session with a colleague, leaving comments on code, reviewing pull requests inside the editor, and connecting to the services your team already uses. Integration also covers the tools you use alone: a terminal, a task runner, a database browser, a deploy command.`,
          `None of this is required to learn JavaScript. It becomes useful once you work with other people or deploy something real.`
        ],
        analogy: `A shared kitchen where two cooks can work on the same recipe at once, while the dish and the shopping list stay in sync.`,
        code: `const workflow = ["pull latest changes", "edit in the editor", "run tests in the terminal", "commit", "open a pull request"];
workflow.forEach((step, index) => console.log((index + 1) + ". " + step));`,
        output: `It prints five numbered lines describing the daily loop. Each step can be done from inside a modern editor.`,
        subsections: [
          {
            heading: `5.1 Live sharing and pair programming`,
            paragraphs: [
              `Features like VS Code Live Share, Zed's built-in collaboration and JetBrains' Code With Me let two or more people edit the same project at the same time, each with their own cursor, while one machine hosts the session. It is excellent for pair programming, mentoring and debugging a problem together without screen-sharing a blurry video.`,
              `Remember that a shared session may expose your terminal and files. Limit what guests can do and end the session when you finish.`
            ],
            analogy: `Two people editing the same shared document, each with their own coloured cursor.`,
            code: `const session = {
  host: "asha",
  guests: ["rohan"],
  permissions: { editFiles: true, useTerminal: false }
};

console.log(session.host + " is hosting " + session.guests.length + " guest(s)");
console.log("terminal access:", session.permissions.useTerminal ? "allowed" : "blocked");`,
            output: `It prints "asha is hosting 1 guest(s)" and "terminal access: blocked". Granting a guest the terminal gives them as much power as sitting at your keyboard.`
          },
          {
            heading: `5.2 Comments, reviews and third-party integrations`,
            paragraphs: [
              `Many teams review code through pull requests. Extensions for GitHub, GitLab and Azure DevOps let you read comments, reply and approve without leaving the editor. Others connect issue trackers, containers, databases or cloud providers. Remote development features (SSH, containers, WSL) let the editor run on your laptop while the code and tools run on another machine, so the environment matches production.`,
              `Add integrations one at a time and only when they save you steps. A heavily integrated editor that nobody on the team has configured the same way is harder to support than a plain one.`
            ],
            analogy: `A well-organised desk keeps the tools you use within reach, and the rarely used ones in a drawer.`,
            code: `const integrations = [
  { name: "Git", needsAccount: false },
  { name: "GitHub pull requests", needsAccount: true },
  { name: "Docker", needsAccount: false },
  { name: "Cloud deploy", needsAccount: true }
];

const nowOnly = integrations.filter((item) => !item.needsAccount).map((item) => item.name);
console.log(nowOnly);`,
            output: `It prints [ 'Git', 'Docker' ]. Those two work locally; the other two need an account and more setup, so they can wait until you need them.`,
            note: `Never commit access tokens that an integration asks for. Keep them in the editor's secure storage or in environment variables.`
          }
        ]
      },
      {
        heading: `6. A practical setup for this course`,
        paragraphs: [
          `Here is a concrete setup that works for every lesson in this course: Node.js (current LTS), Visual Studio Code, the ESLint and Prettier extensions, and a project folder with a package.json. It takes about fifteen minutes and gives you a place to run every example.`,
          `Once it is working, create a folder called js-practice, open it in the editor, make a file named hello.js, and run it from the integrated terminal with node hello.js. If you see your output, the loop of write, save, run is working.`
        ],
        analogy: `A runner laying out clothes the night before a race. Boring, but you will not be hunting for a sock at the start line.`,
        code: `const checklist = [
  { item: "Node.js installed (node --version)", done: typeof process.versions.node === "string" },
  { item: "Editor opened on a project folder", done: true },
  { item: "Format on save enabled", done: false }
];

checklist.forEach(({ item, done }) => console.log((done ? "[x] " : "[ ] ") + item));`,
        output: `It prints "[x] Node.js installed (node --version)", "[x] Editor opened on a project folder" and "[ ] Format on save enabled". Tick the third one in your own settings.`,
        subsections: [
          {
            heading: `6.1 Project folder and npm scripts`,
            paragraphs: [
              `Running npm init -y in the folder creates a package.json. Add scripts so you do not have to remember commands: one to run your main file and one to run tests. The editor's terminal and task features can run these with a click, and every teammate gets the same commands.`
            ],
            analogy: `A labelled set of shortcuts on a remote control: you press "play" without remembering how the player works.`,
            code: `const packageJson = JSON.parse(\`{
  "name": "js-practice",
  "version": "1.0.0",
  "scripts": {
    "start": "node hello.js",
    "test": "node --test"
  }
}\`);

Object.entries(packageJson.scripts).forEach(([name, command]) => console.log("npm run " + name + "  ->  " + command));`,
            output: `It prints "npm run start  ->  node hello.js" and "npm run test  ->  node --test". (npm start and npm test also work as shorter forms.)`
          },
          {
            heading: `6.2 Configuring the editor for a project`,
            paragraphs: [
              `Create a .vscode folder with a settings.json that turns on format on save and selects Prettier as the formatter. Add a launch.json if you want a one-click debug configuration. Commit both files so classmates or teammates get the same behaviour, and keep personal preferences (theme, font) in your user settings, not in the project.`
            ],
            analogy: `A lab bench set up the same way for every student, so instructions like "the beakers are on the left" are always true.`,
            code: `// Config file: .vscode/launch.json, built and printed here for reference
const launch = {
  version: "0.2.0",
  configurations: [
    { type: "node", request: "launch", name: "Run current file", program: "\${file}" }
  ]
};

console.log(JSON.stringify(launch, null, 2));`,
            output: `It prints the launch configuration as formatted JSON. Saved as .vscode/launch.json, it adds a "Run current file" entry to the debugger. The placeholder \${file} is replaced by the editor with the file you have open.`,
            note: `launch.json and settings.json accept comments and trailing commas. Plain JSON parsers do not.`
          }
        ]
      }
    ],
    challenge: `Set up your own environment and prove it works. Install Node.js and an editor, create a folder with a package.json containing a start script, add format-on-save, and write a script that prints your Node version and the names of three extensions you installed. Then deliberately break the syntax in your script and note how your editor reports the problem before you even run it.`,
    solution: `// hello.js
const extensions = ["ESLint", "Prettier", "EditorConfig"];
console.log("Node " + process.versions.node);
console.log("Extensions: " + extensions.join(", "));

// package.json (relevant part)
// "scripts": { "start": "node hello.js" }
// .vscode/settings.json
// { "editor.formatOnSave": true, "editor.defaultFormatter": "esbenp.prettier-vscode" }`,
    summary: [
      `A code editor understands code through tokenising and, in modern editors, a language server. That powers highlighting, completion and inline errors.`,
      `Choose a maintained editor. VS Code is the safe default; WebStorm, Sublime Text, Neovim and Zed are good alternatives. Atom was discontinued in December 2022.`,
      `Use the features that prevent mistakes: highlighting, completion with JSDoc or TypeScript hints, format on save, Git integration and the debugger.`,
      `Share configuration through project files such as .editorconfig, Prettier and ESLint configs, so every editor behaves the same.`,
      `Install few extensions and prefer ones from trusted publishers.`
    ],
    reviewQuestions: [
      {
        question: `What is the difference between a code editor and an IDE?`,
        answer: `An editor is a lightweight, general text tool with code-aware features, extended through plugins. An IDE is built around a language or platform and bundles refactoring, debugging, testing and project tooling out of the box. For JavaScript the line is blurry, since VS Code with extensions covers much of what an IDE does.`
      },
      {
        question: `Why should you not choose Atom today?`,
        answer: `GitHub ended development and archived Atom in December 2022. It gets no security or language updates, and its extension ecosystem has stalled. Pick a maintained editor such as VS Code, WebStorm, Sublime Text, Neovim or Zed.`
      },
      {
        question: `How does an editor give you completion for a function you wrote yourself in plain JavaScript?`,
        code: `/**
 * @param {string} name
 * @returns {string}
 */
function greet(name) {
  return "Hello, " + name;
}
console.log(greet("Asha"));`,
        answer: `The language server reads the JSDoc comment and the code, infers that name is a string and the return type is a string, and uses that for hints and error checks. Adding // @ts-check turns on error reporting for plain JavaScript files.`
      }
    ],
    metaTitle: `Code Editors for JavaScript: Setup and Features | Learnbyte`,
    metaDescription: `Compare VS Code, WebStorm, Sublime Text, Neovim and Zed for JavaScript, and set up formatting, linting, debugging and extensions. Atom is discontinued.`,
    keywords: [`javascript code editor`, `vs code setup`, `best editor for javascript`, `prettier eslint`, `atom discontinued`, `editorconfig`],
    level: `beginner`,
    readTime: 24,
    prerequisites: [`Introduction to JavaScript`, `Node.js installed on your computer`],
    commonMistakes: [
      `Installing a discontinued editor (Atom) because an old tutorial recommended it.`,
      `Piling on extensions until the editor is slow or two formatters fight each other.`,
      `Never learning the debugger and relying on console.log alone.`,
      `Keeping formatting rules only in personal settings, so teammates produce noisy diffs.`,
      `Opening a single file instead of the project folder, which disables Git and language-server features.`
    ],
    bestPractices: [
      `Open the whole project folder, not a single file.`,
      `Turn on format on save and commit the shared config.`,
      `Learn about ten shortcuts well before collecting more.`,
      `Keep personal preferences in user settings and project rules in workspace files.`,
      `Install extensions from trusted publishers and remove those you no longer use.`
    ],
    miniProject: {
      title: `Editor setup auditor`,
      description: [
        `Write a small script that reads a project's settings (here supplied as text) and reports which recommended editor settings are missing. It checks format on save, a default formatter, a sensible tab size and that no discontinued editor is listed as the team's recommended one.`,
        `This mirrors what a team lead might check when a new developer joins.`
      ],
      code: `const settingsText = \`{
  "editor.formatOnSave": false,
  "editor.tabSize": 4,
  "files.autoSave": "off"
}\`;

const recommendedEditors = ["Visual Studio Code", "Atom"];
const discontinued = ["Atom"];

const settings = JSON.parse(settingsText);
const expectations = [
  { key: "editor.formatOnSave", ok: (v) => v === true, hint: "turn on format on save" },
  { key: "editor.defaultFormatter", ok: (v) => typeof v === "string", hint: "choose a default formatter" },
  { key: "editor.tabSize", ok: (v) => v === 2, hint: "use 2 spaces to match the team style" },
  { key: "files.autoSave", ok: (v) => v && v !== "off", hint: "enable auto save" }
];

for (const { key, ok, hint } of expectations) {
  console.log((ok(settings[key]) ? "OK      " : "FIX     ") + key + (ok(settings[key]) ? "" : " -> " + hint));
}

recommendedEditors
  .filter((name) => discontinued.includes(name))
  .forEach((name) => console.log("REMOVE  " + name + " is discontinued, replace it in the team docs"));`,
      output: `It prints four lines starting with FIX (format on save, default formatter, tab size and auto save are all unsatisfied by those settings) followed by "REMOVE  Atom is discontinued, replace it in the team docs".`
    },
    faq: [
      {
        question: `Which code editor is best for JavaScript beginners?`,
        answer: `Visual Studio Code. It is free, maintained, has built-in JavaScript support, and the largest set of extensions and tutorials. Other good options are WebStorm, Sublime Text and Zed.`
      },
      {
        question: `Is Atom still a good choice?`,
        answer: `No. GitHub retired Atom in December 2022, so it no longer receives updates. Choose an actively maintained editor.`
      },
      {
        question: `Do I need an IDE to learn JavaScript?`,
        answer: `No. A light editor plus Node.js and a browser is enough. An IDE is a convenience that becomes more useful on larger projects.`
      }
    ],
    furtherReading: [
      { label: `VS Code: JavaScript in Visual Studio Code`, url: `https://code.visualstudio.com/docs/languages/javascript` },
      { label: `VS Code: Debugging Node.js`, url: `https://code.visualstudio.com/docs/nodejs/nodejs-debugging` },
      { label: `Language Server Protocol overview`, url: `https://microsoft.github.io/language-server-protocol/` },
      { label: `Prettier documentation`, url: `https://prettier.io/docs/en/` },
      { label: `ESLint documentation`, url: `https://eslint.org/docs/latest/` },
      { label: `EditorConfig`, url: `https://editorconfig.org/` },
      { label: `MDN: JavaScript guide`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide` }
    ],
    related: [
      { label: `Introduction to JavaScript`, path: `/javascript/v1/intro` },
      { label: `Manuals and specifications`, path: `/javascript/v1/intro/manuals` },
      { label: `Developer console`, path: `/javascript/v1/intro/developer-console` },
      { label: `Hello, world!`, path: `/javascript/v1/fundamentals/hello-world` }
    ]
  },
  'developer-console': {
    title: `Browser Developer Tools and the JavaScript Console: Inspect, Debug and Profile`,
    subtitle: `Learn what each DevTools panel is for, how to use the Console as a scratchpad, and how to find bugs by pausing code instead of guessing.`,
    introduction: [
      `When a page misbehaves, there are two ways to find out why. You can change the code, reload, squint at the result and repeat until you get lucky. Or you can open the developer tools, look at the live page, pause the script on the exact line, and read the actual values. The second way is faster every single time, and it is built into every modern browser for free.`,
      `The tools are usually called the developer console, although that name covers only one part. DevTools is the whole suite: Elements, Console, Sources, Network, Performance, Memory, Application and a few others. The Console is just one panel in it. This lesson takes each panel in turn, explains what question it answers, and shows runnable code that you can try either in the browser or, where the feature exists there as well, in Node.js.`,
      `Panel names and layout shift slightly between Chrome, Edge, Firefox and Safari, and they change over time. We describe Chrome's DevTools (Edge is nearly identical) and mention differences when they matter.`
    ],
    sections: [
      {
        heading: `1. DevTools and the Console: what is what`,
        paragraphs: [
          `Every major browser includes developer tools: a set of panels attached to the page you are looking at. They let you see the live document tree, run JavaScript on the page, pause running code, watch network traffic, record performance, and inspect storage. Because they work on the real, live page, they show you what the browser actually sees, which may differ from your source files after frameworks and scripts have run.`,
          `People say "open the console" and mean "open DevTools". Strictly, the Console is the panel where log messages and errors appear and where you can type JavaScript. It is probably the panel you will use most often, but if you only know the Console you are missing most of the tools.`,
          `You can open DevTools in several ways. Press F12, or Ctrl+Shift+I (Cmd+Option+I on macOS). Right-click an element and choose Inspect, which opens the Elements panel with that element selected. Press Ctrl+Shift+J (Cmd+Option+J) to jump straight to the Console. In Safari, you first have to enable the Develop menu in settings.`
        ],
        analogy: `A car dashboard has a speedometer, a fuel gauge, a temperature gauge and warning lights. "The dashboard" is the whole set; the speedometer is one instrument. DevTools is the dashboard of your web page and the Console is one gauge on it.`,
        code: `// A tiny panel directory: which question does each panel answer?
const panels = {
  Elements: "What does the page structure and CSS look like right now?",
  Console: "What did the page log, and can I run code on it?",
  Sources: "Where is my script, and can I pause it?",
  Network: "What requests were made and how did they go?",
  Performance: "Where does the time go while the page runs?"
};

for (const [panel, question] of Object.entries(panels)) {
  console.log(panel.padEnd(12) + question);
}`,
        output: `It prints five lines, one per panel, each with the question that panel answers, for example "Network     What requests were made and how did they go?".`,
        note: `If a keyboard shortcut does nothing, a browser extension or your operating system may have claimed it. The three-dot menu in the browser, then More tools, then Developer tools, always works.`,
        mistakes: [
          `Looking at the HTML source (View Source) to debug a page built by JavaScript. It shows the HTML as downloaded, not the DOM as it is now. Use the Elements panel instead.`,
          `Assuming DevTools only exists in Chrome. Firefox, Edge and Safari all have equivalents with different layouts.`
        ],
        subsections: [
          {
            heading: `1.1 Opening the tools and arranging the window`,
            paragraphs: [
              `Most people dock DevTools to the right or bottom of the page, or pop it into a separate window with the three-dot menu in DevTools. A bottom dock is good for logs and the Network panel, while a right dock is better for watching a page layout change next to the Elements panel. Use Ctrl+Shift+M to toggle device mode, which simulates a phone-sized viewport and touch input.`,
              `The tools remember the last panel you used and your settings. A very handy one is "Preserve log", which keeps console and network entries when the page navigates, so you do not lose evidence on redirect or form submit.`
            ],
            analogy: `Rearranging your desk so the notes are on the left and the reference book is on the right. Same items, but the position changes how fast you can use them.`,
            code: `const shortcuts = [
  ["Open DevTools", "F12 or Ctrl+Shift+I"],
  ["Jump to Console", "Ctrl+Shift+J"],
  ["Inspect an element", "Ctrl+Shift+C, then click the page"],
  ["Toggle device mode", "Ctrl+Shift+M"],
  ["Hard reload", "Ctrl+Shift+R"]
];
shortcuts.forEach(([what, keys]) => console.log(what.padEnd(22) + keys));`,
            output: `It prints five rows pairing an action with its Windows and Linux shortcut. On macOS, use Cmd instead of Ctrl, and Option where Alt would appear.`,
            note: `A hard reload ignores the cache for the page itself. With DevTools open you can also tick "Disable cache" in the Network panel, which applies while DevTools is open.`
          },
          {
            heading: `1.2 A tour of the panels`,
            paragraphs: [
              `Elements shows the live DOM and the CSS applied to each node. Console shows messages and runs code. Sources lists the files that make up the page, and is where breakpoints live. Network records every request. Performance records what the browser does over time. Memory helps find leaks. Application shows storage: cookies, localStorage, IndexedDB and service workers. Lighthouse audits performance, accessibility and SEO. Newer versions also have panels for Recorder, Issues and Security.`,
              `You do not need them all today. Elements, Console, Sources and Network cover the bulk of everyday debugging.`
            ],
            analogy: `A doctor's office with different rooms: one for blood tests, one for X-rays, one for the general check-up. You visit the room that fits the symptom.`,
            code: `const symptom = {
  "Button has no styling": "Elements",
  "TypeError in my script": "Console, then Sources",
  "Data never arrives": "Network",
  "Page feels slow": "Performance",
  "Memory keeps growing": "Memory",
  "Login lost after refresh": "Application"
};

for (const [problem, panel] of Object.entries(symptom)) {
  console.log(problem.padEnd(28) + "-> " + panel);
}`,
            output: `It prints six lines mapping a symptom to the panel to try first, for example "Data never arrives          -> Network".`,
            note: `Chrome's DevTools also has a command menu (Ctrl+Shift+P) where you can type a panel or a setting name instead of hunting through menus.`
          }
        ]
      },
      {
        heading: `2. The Console panel`,
        paragraphs: [
          `The Console has two jobs. First, it is the place where your page writes messages: console.log output, warnings, errors the browser caught, and failed network requests. Second, it is a live prompt where you can type any JavaScript expression and see the result, evaluated in the context of the page (or of the paused function if you are debugging).`,
          `Treat it like a notepad for experiments. Type 2 ** 10, test a regular expression, or call a function from your page and see what it returns, without touching a file.`,
          `One safety rule worth repeating: never paste code into the Console because a stranger told you to. A common scam tells people to paste a snippet to "unlock" a feature, and the snippet quietly steals their session. Browsers show a warning for exactly this reason.`
        ],
        analogy: `The Console is the calculator and the message board on the side of the workshop wall. You can scribble a quick sum on it, and the machines also pin notes to it.`,
        code: `console.log("order placed");
console.info("payment gateway: sandbox mode");
console.warn("stock is low for item 42");
console.error("could not send confirmation email");
console.debug("cart payload", { items: 3 });`,
        output: `In Node.js the first two and the debug line go to the terminal's standard output, and the warning and error go to standard error. In a browser they show in the Console with different icons and colours (warning in yellow, error in red), and the debug level may be hidden until you enable "Verbose" in the level filter.`,
        subsections: [
          {
            heading: `2.1 Log levels and how to filter them`,
            paragraphs: [
              `The methods log, info, warn, error and debug differ mainly in how they are displayed, but that is enough to matter. Errors and warnings stand out and have their own filter, so a real problem does not drown in chatter. console.error also prints a stack trace in browsers, which tells you who called it.`,
              `Use the level dropdown and the text filter at the top of the Console to hide noise. Prefix your own messages with a tag such as [checkout] so you can filter to them.`
            ],
            analogy: `A hospital triage board: routine, attention needed, emergency. Colour coding saves the staff from reading every entry.`,
            code: `function log(level, message) {
  const method = { info: "info", warn: "warn", error: "error" }[level] ?? "log";
  console[method]("[checkout] " + message);
}

log("info", "cart loaded");
log("warn", "coupon expired");
log("error", "payment declined");
log("trace-me", "unknown level falls back to log");`,
            output: `It prints four lines each starting with "[checkout]". The info and fallback lines go to standard output, and the warn and error lines go to standard error, so redirecting stderr in a terminal separates them. In a browser you can type "checkout" in the filter box to show only these lines.`,
            note: `Leaving verbose logging in production code leaks data and slows hot paths. Remove it, or use a logger with levels that can be switched off.`
          },
          {
            heading: `2.2 Tables, groups and objects`,
            paragraphs: [
              `console.table turns an array of objects into a table, which is far easier to scan than a pile of nested braces. console.group indents related messages under a title, and console.dir lets you inspect an object's properties, which is useful for DOM elements, since console.log of an element displays it as HTML.`,
              `In the browser, objects you log can be expanded with the small arrow. Keep in mind that this shows the object's current state when you expand it, not the state at the time it was logged, which has fooled many people debugging mutation bugs.`
            ],
            analogy: `A spreadsheet view of rows beats a paragraph of text when you want to compare numbers.`,
            code: `const basket = [
  { item: "notebook", qty: 3, price: 45 },
  { item: "pen", qty: 10, price: 8 },
  { item: "stapler", qty: 1, price: 120 }
];

console.table(basket);

console.group("Totals");
console.log("lines:", basket.length);
console.log("amount:", basket.reduce((sum, line) => sum + line.qty * line.price, 0));
console.groupEnd();`,
            output: `It prints a table with columns (index), item, qty and price and three rows, then "Totals" followed by two indented lines: "lines: 3" and "amount: 335".`,
            note: `console.table(data, ["item", "qty"]) limits the table to chosen columns.`
          },
          {
            heading: `2.3 Counting, timing and asserting`,
            paragraphs: [
              `console.count tallies how many times a line ran, which is perfect for checking whether an event handler fires once or five times. console.time and console.timeEnd measure how long a block took. console.assert prints a message only when a condition is false, so you can leave checks in place that stay silent when everything is fine.`,
              `console.trace prints the call stack at that point. It answers "who called this function?" without you needing to pause execution.`
            ],
            analogy: `A turnstile counter at the stadium gate, a stopwatch at the finish line, and a quality inspector who only speaks up when something is wrong.`,
            code: `function handleClick(button) {
  console.count("click on " + button);
}

handleClick("save");
handleClick("save");
handleClick("cancel");

const stock = 0;
console.assert(stock > 0, "stock should be positive, got " + stock);

function inner() { console.trace("who called me?"); }
function outer() { inner(); }
outer();`,
            output: `The three counts print "click on save: 1", "click on save: 2" and "click on cancel: 1". The assertion prints "Assertion failed: stock should be positive, got 0" on standard error. console.trace prints "Trace: who called me?" followed by stack lines naming inner, outer and the file.`,
            note: `console.time and console.timeEnd labels must match exactly, and timing numbers vary between runs, so do not compare them in tests.`
          },
          {
            heading: `2.4 The Console as a live prompt (browser)`,
            paragraphs: [
              `Besides running expressions, the browser Console offers shortcuts that are not part of JavaScript. $0 refers to the element currently selected in the Elements panel, $_ holds the result of the last expression, $("selector") is a shorthand for document.querySelector, and $$("selector") returns all matches as an array. copy(value) puts text on the clipboard, and monitorEvents(element) logs events as they fire. These helpers exist only in DevTools, so do not use them in your page's code.`,
              `Because the prompt runs in the page's context, you can call your own functions and inspect your own variables, as long as they are global or you are paused inside their scope.`
            ],
            analogy: `A mechanic can run the engine in the garage with the bonnet open and test a part, rather than only reading the manual.`,
            code: `// Browser console only: these helpers do not exist in Node.js or in page scripts.
$0.textContent;                    // text of the element selected in Elements
$$("a").map((link) => link.href);  // every link URL on the page
copy(JSON.stringify(localStorage)); // put all storage on the clipboard
monitorEvents($0, "click");        // log clicks on the selected element`,
            output: `In a browser Console, each line shows its result straight away: the first returns a string, the second an array of URLs, the third nothing visible (the clipboard now holds the JSON), and the fourth starts logging every click on that element. In Node.js every line fails with "$0 is not defined" or similar.`,
            note: `Run unmonitorEvents($0) to stop logging. Forgetting that you left monitoring on explains many mysterious console floods.`
          }
        ],
        mistakes: [
          `Logging an object and trusting the expanded view. It reflects the object at the moment you expand it, not when it was logged. Log a copy, such as JSON.stringify(object) or structuredClone(object), if timing matters.`,
          `Leaving console.log calls in production code.`
        ]
      },
      {
        heading: `3. Inspecting and modifying elements`,
        paragraphs: [
          `The Elements panel shows the live DOM tree on the left and the CSS rules for the selected node on the right. You can click an element in the page with the inspect tool, view its box model (content, padding, border, margin), see which style rule wins and which ones are crossed out, and edit text, attributes and styles directly. Changes are instant and temporary: reload and they disappear.`,
          `That makes it an excellent sandbox. You can try a margin of 24px, flip a flex direction or hide a banner and see the result before editing a single source file. Once happy, copy the change back to your code.`,
          `The Console can do the same through JavaScript, which is handy when you want to change many things at once. The browser-only snippet below selects an element by id, changes its text and gives it a background colour.`
        ],
        analogy: `A tailor pinning a jacket on a customer. The pins are temporary, so they can try different fits before any cutting is done.`,
        code: `// Browser only: assumes the page has an element with id="example-element"
const element = document.getElementById("example-element");

// Modify its text content
element.textContent = "New Content";

// Change its background color
element.style.backgroundColor = "lightblue";`,
        output: `On a page that contains the element, its text changes to "New Content" and its background turns light blue immediately. If the id does not exist, getElementById returns null and the second line fails with "Cannot set properties of null (setting 'textContent')". In Node.js the first line fails with "document is not defined".`,
        note: `The original version of this snippet used var, which is the old declaration keyword. const is better when you do not plan to reassign the variable.`,
        subsections: [
          {
            heading: `3.1 Selecting, editing and the box model`,
            paragraphs: [
              `Click the inspect arrow (or Ctrl+Shift+C) and then the page to select an element. Double-click its text in the tree to edit it, right-click to edit it as HTML, or press the checkboxes next to CSS declarations to turn them on and off. The Computed tab shows the final values after the cascade, and the box-model diagram lets you check how much of the element's size comes from padding versus margin.`,
              `When an element is selected, $0 in the Console refers to it. That is the bridge between the two panels: click in Elements, then script from Console.`
            ],
            analogy: `A blueprint overlay on a finished house. You can see the walls, the wiring and the plumbing, and try rearranging them on paper first.`,
            code: `// Browser only: run after selecting any element in the Elements panel
const box = getComputedStyle($0);
console.log(box.display, box.width, box.paddingTop, box.marginTop);
$0.style.outline = "2px solid tomato"; // temporary visual marker`,
            output: `The Console prints four values, such as "block 612px 16px 0px", which depend on the selected element, and the element gets a tomato-coloured outline. Reloading the page removes the outline.`,
            note: `Styles you set through $0.style apply inline and override stylesheet rules. In the Elements panel, you can instead tick :hov to force states like :hover.`
          },
          {
            heading: `3.2 Seeing the DOM as your script sees it`,
            paragraphs: [
              `The Elements panel shows the DOM after scripts have run. The "View Source" page shows the HTML as the server sent it. If your framework builds the page in the browser, those two views will be very different, and only the Elements panel reflects what users and search engines that run JavaScript see.`,
              `Break on DOM changes by right-clicking a node and choosing Break on, then subtree modifications, attribute modifications or node removal. The page pauses on the line of script that changed it, which answers "who changed this?" quickly.`
            ],
            analogy: `The menu printed on the restaurant door versus the dish that actually arrives at your table. The second is what matters when you are hungry.`,
            code: `// Runs in Node.js: a tiny stand-in that shows why source and live DOM differ.
const sourceHtml = '<ul id="todo"></ul>';
const todo = { id: "todo", children: [] };

function addTask(list, text) {
  list.children.push({ tag: "li", text });
}

addTask(todo, "Pay electricity bill");
addTask(todo, "Book dentist");

console.log("source HTML:", sourceHtml);
console.log("live children:", todo.children.map((child) => child.text));`,
            output: `It prints "source HTML: <ul id="todo"></ul>" and then "live children: [ 'Pay electricity bill', 'Book dentist' ]". The file never changed, but the live structure did, which is the reason to inspect the live tree.`,
            note: `Shadow DOM contents appear in the Elements panel too, but you may need to switch on "Show user agent shadow DOM" in settings to see browser-internal ones.`
          }
        ],
        mistakes: [
          `Editing styles in DevTools, seeing it work, and forgetting to copy the change into the source. A reload undoes everything.`,
          `Reading View Source for a client-rendered page and concluding the page is empty.`
        ]
      },
      {
        heading: `4. Debugging JavaScript with the Sources panel`,
        paragraphs: [
          `Pausing your program at a chosen line, and reading what is true at that moment, beats adding logs and rerunning. The Sources panel lets you do this: open a file, click a line number to set a breakpoint, and reload or trigger the action. Execution freezes before that line runs. On the right you will see the call stack (who called whom), the scope (all variables visible here, with their current values), and a Watch box where you can add expressions.`,
          `Once paused, you step through the code: Resume continues to the next breakpoint, Step over runs the current line, Step into goes inside the function being called, and Step out finishes the current function. Between them you can follow the exact path your code takes.`,
          `If you cannot easily open the right file in Sources, write the statement debugger; in your code. When DevTools is open, execution pauses there. With DevTools closed, the statement does nothing.`
        ],
        analogy: `Slow-motion replay in sports. Instead of guessing how the goal happened, you stop the footage and look at where everyone stood.`,
        code: `function calculateSum(a, b) {
  const sum = a + b;
  debugger; // Set a breakpoint
  return sum;
}

const result = calculateSum(5, 3);
console.log(result);`,
        output: `Run normally with node, it prints 8 and the debugger statement is ignored. In a browser with DevTools open, or in Node launched with node --inspect-brk and attached to a debugger, execution pauses at the debugger line and the Scope pane shows a = 5, b = 3, sum = 8.`,
        note: `The older version of this snippet used var for the variables. It works, but let and const are clearer and avoid hoisting surprises. Do not commit debugger statements.`,
        subsections: [
          {
            heading: `4.1 Breakpoint types`,
            paragraphs: [
              `A line breakpoint pauses every time that line runs, which is overkill inside a loop of ten thousand items. A conditional breakpoint pauses only when an expression is true, for example i === 4999 or order.total < 0. A logpoint prints a message without pausing and without changing your code. Event listener breakpoints pause when, say, any click handler is about to run, and exception breakpoints pause the moment an error is thrown, even if it gets caught later.`,
              `The code below has a bug in one record of a thousand. A conditional breakpoint on the negative price would stop at exactly that entry, and the same check can be written as a plain condition when you cannot attach a debugger.`
            ],
            analogy: `A security guard told to stop every visitor is a nuisance. A guard told to stop anyone without a badge is useful.`,
            code: `const orders = Array.from({ length: 1000 }, (_, i) => ({ id: i + 1, price: 10 + (i % 7) }));
orders[742].price = -5; // the hidden bad record

for (const order of orders) {
  if (order.price < 0) { // like a conditional breakpoint: order.price < 0
    console.log("bad order found:", order);
    break;
  }
}`,
            output: `It prints "bad order found: { id: 743, price: -5 }" and stops. A conditional breakpoint with the condition order.price < 0 would pause at the same iteration.`,
            note: `Logpoints are easy to forget in the Sources panel and are less risky than console.log, since nothing is added to your source files.`
          },
          {
            heading: `4.2 Reading the call stack`,
            paragraphs: [
              `The call stack lists the chain of function calls that led to the current line, with the most recent on top. When an error is thrown, the same information appears as the stack trace attached to the error. Reading it from the top shows where it happened, and reading down shows how you got there.`,
              `Frames from libraries and frameworks can clutter the view. DevTools can mark them as "ignore listed" so stepping skips over them and the stack shows only your code.`
            ],
            analogy: `A trail of breadcrumbs that lets you follow the exact path back to where you started.`,
            code: `function readPrice(item) {
  return item.price.toFixed(2);
}

function buildLine(item) {
  return item.name + ": " + readPrice(item);
}

try {
  console.log(buildLine({ name: "tea" })); // price is missing
} catch (error) {
  console.log(error.message);
  console.log(error.stack.split("\\n").slice(1, 3).map((line) => line.trim().split(" (")[0]).join(" <- "));
}`,
            output: `It prints "Cannot read properties of undefined (reading 'toFixed')" and then "at readPrice <- at buildLine". The first frame is where it failed, and the next is who called it.`,
            note: `Error messages differ between engines, and the wording in Firefox or Safari is not identical to Chrome's. Do not parse error messages in code.`
          },
          {
            heading: `4.3 Debugging Node.js with the same tools`,
            paragraphs: [
              `Server code can be debugged using the same interface. Start a script with node --inspect-brk app.js and it waits for a debugger. Open chrome://inspect in Chrome, click "inspect" under your Node target, and the familiar Sources panel appears. VS Code can also launch and attach with its own debugger, which is often the easier route.`,
              `Source maps let you debug TypeScript or bundled code as it was originally written, rather than the generated JavaScript. Make sure your build emits them in development.`
            ],
            analogy: `The same stethoscope works on any patient. The tool is the same whether you are checking a browser page or a server process.`,
            code: `// How to start the inspector (run these in a terminal; shown as data so the file stays valid JavaScript)
const commands = [
  "node --inspect app.js        // run and allow a debugger to attach",
  "node --inspect-brk app.js    // wait for the debugger before the first line",
  "node inspect app.js          // built-in command-line debugger"
];
commands.forEach((line) => console.log(line));`,
            output: `It prints the three commands. After running one of them, open chrome://inspect or attach from VS Code to start stepping through your server code.`,
            note: `Never leave --inspect enabled on a public production server. The debug port gives full control of the process.`
          }
        ],
        mistakes: [
          `Setting a plain breakpoint inside a long loop and pressing Resume a thousand times. Use a conditional breakpoint.`,
          `Debugging the minified file because source maps are off.`,
          `Leaving debugger statements in committed code.`
        ]
      },
      {
        heading: `5. Monitoring network activity`,
        paragraphs: [
          `The Network panel lists every request the page makes: HTML, scripts, stylesheets, images, fonts and API calls. For each one you can see the URL, method, status code, size, time, and the full request and response headers and bodies. It must be open before the request happens, so open it and then reload.`,
          `This answers many questions without touching code. Did the request go out? Did it return 200, 404 or 500? Was the response JSON what you expected? Did the server send the right cache headers? Which resource is the slowest, and what was it waiting for? The Waterfall column shows each request as a bar on a timeline, which exposes blocking and chains.`,
          `Throttling lets you simulate a slow connection (for example "Slow 4G"), and you can block individual requests or copy any of them as a cURL or fetch command to replay outside the browser.`
        ],
        analogy: `A parcel tracking system for the web page: for every package you can see when it was sent, how long it spent waiting, whether it arrived and what was inside.`,
        code: `const http = require("node:http");

const server = http.createServer((request, response) => {
  if (request.url === "/missing") {
    response.statusCode = 404;
    response.end("nothing here");
    return;
  }
  response.setHeader("Content-Type", "application/json");
  response.setHeader("Cache-Control", "max-age=60");
  response.end(JSON.stringify({ ok: true }));
});

server.listen(0, async () => {
  const base = "http://127.0.0.1:" + server.address().port;
  for (const path of ["/orders", "/missing"]) {
    const reply = await fetch(base + path);
    console.log(path, reply.status, reply.ok, reply.headers.get("content-type"));
  }
  server.close();
});`,
        output: `It prints "/orders 200 true application/json" and then "/missing 404 false null". These are the same status, ok flag and header you would read in the Network panel's columns and Headers tab.`,
        note: `A 404 or 500 response does not make fetch reject. It only rejects on network failure. Always check response.ok.`,
        subsections: [
          {
            heading: `5.1 Status codes, headers and payloads`,
            paragraphs: [
              `Status codes group by first digit: 2xx means success, 3xx redirect, 4xx a problem with the request (401 not signed in, 403 not allowed, 404 not found, 422 invalid data), 5xx a server error. Click a request and open the Headers tab for request headers (such as Authorization and Content-Type) and response headers (such as Cache-Control and Set-Cookie). The Payload tab shows what you sent, and the Preview and Response tabs show what came back.`,
              `The Console also reports failed requests, with a short reason such as a blocked cross-origin request. CORS errors are the best known: the server did not allow your page's origin, and the fix lives on the server, not in the front-end code.`
            ],
            analogy: `A postal receipt. The envelope (headers) tells you where it went and how, and the letter (body) is the content.`,
            code: `function describeStatus(code) {
  if (code >= 500) return code + ": server problem, retry later or report it";
  if (code === 404) return code + ": wrong URL or the resource is gone";
  if (code === 401) return code + ": sign in first";
  if (code === 403) return code + ": signed in but not allowed";
  if (code >= 400) return code + ": the request itself is wrong";
  if (code >= 300) return code + ": redirect, follow the Location header";
  return code + ": success";
}

[200, 301, 401, 403, 404, 422, 503].forEach((code) => console.log(describeStatus(code)));`,
            output: `It prints seven lines, for example "404: wrong URL or the resource is gone" and "503: server problem, retry later or report it".`,
            note: `A request that shows "(failed)" with no status never got a response at all: DNS, network, or a CORS preflight block are typical causes.`
          },
          {
            heading: `5.2 Timing and the waterfall`,
            paragraphs: [
              `Each request bar splits into phases: waiting in a queue, DNS lookup, connecting, TLS handshake, sending, waiting for the first byte (server think time) and downloading. A long "waiting" segment means a slow server; a long "download" means a heavy payload. Clicking the Timing tab shows these numbers.`,
              `In code, you can measure the same total with performance.now. That is useful for logging slow calls from real users, which DevTools on your own machine cannot show.`
            ],
            analogy: `A relay race. The total time is the sum of each runner's leg, and the slowest leg is the one to improve.`,
            code: `const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function timed(label, task) {
  const started = performance.now();
  const value = await task();
  const elapsed = performance.now() - started;
  console.log(label + " took at least 50ms:", elapsed >= 49);
  return value;
}

timed("fake api call", async () => {
  await wait(60);
  return { ok: true };
}).then((data) => console.log(data));`,
            output: `It prints "fake api call took at least 50ms: true" and then { ok: true }. In real logs you would print the elapsed number, which differs on each run.`,
            note: `The first request to a server is usually slower, because of the connection handshake. Compare several runs before judging.`
          }
        ],
        mistakes: [
          `Opening the Network panel after the request has already happened. Open it first, then reload.`,
          `Assuming a failed fetch always rejects. HTTP errors resolve normally, so check response.ok.`
        ]
      },
      {
        heading: `6. Performance and memory analysis`,
        paragraphs: [
          `The Performance panel records what the browser does over a few seconds: running scripts, calculating styles, laying out, painting. The result is a flame chart where wide bars are slow. A bar longer than 50 milliseconds on the main thread is called a long task, and it blocks input and painting, which users experience as lag.`,
          `Use it with a clear question: "why does opening this menu take a second?" Start recording, perform exactly that action, stop, and look for the widest bars. Chrome also reports the Core Web Vitals, which are the user-centred measures Google uses: Largest Contentful Paint (how fast the main content shows), Interaction to Next Paint (how quickly the page reacts to input, which replaced First Input Delay in 2024) and Cumulative Layout Shift (how much the page jumps around).`,
          `The Lighthouse panel runs an automatic audit with suggestions, and the Memory panel helps find leaks by taking heap snapshots and comparing them.`
        ],
        analogy: `A fitness tracker for your page. It does not tell you how to train, but it shows which part of the run was slow and where your heart rate spiked.`,
        code: `performance.mark("start-render");

// Simulate heavy synchronous work on the main thread
let total = 0;
for (let i = 0; i < 5_000_000; i++) {
  total += Math.sqrt(i);
}

performance.mark("end-render");
const measure = performance.measure("render work", "start-render", "end-render");

console.log(measure.name, measure.entryType, measure.duration > 0);
console.log(Math.round(total) > 0);`,
        output: `It prints "render work measure true" and then true. The measure entry's duration is a positive number that varies per machine. In browsers, user timing marks like these appear in the Performance panel's Timings track.`,
        note: `Profile in a private window with extensions disabled, because extensions add their own work and distort the chart.`,
        subsections: [
          {
            heading: `6.1 Finding long tasks`,
            paragraphs: [
              `JavaScript runs on one main thread together with rendering. A task that runs for a long time stops the page from responding. The fix is usually to do less work, split it into chunks, or move it off the main thread to a Web Worker.`,
              `Chunking with setTimeout, scheduler.yield() (where available) or requestIdleCallback lets the browser breathe between pieces. The example shows chunked processing in a way that works in Node.js too.`
            ],
            analogy: `A cashier who serves one customer for ten minutes while a queue builds. Taking short turns keeps everyone moving.`,
            code: `const items = Array.from({ length: 10 }, (_, i) => i + 1);
const processed = [];

function processInChunks(list, chunkSize, onDone) {
  let index = 0;
  function nextChunk() {
    const end = Math.min(index + chunkSize, list.length);
    for (; index < end; index++) {
      processed.push(list[index] * 2);
    }
    console.log("processed up to item", index);
    if (index < list.length) {
      setTimeout(nextChunk, 0); // let other work run between chunks
    } else {
      onDone();
    }
  }
  nextChunk();
}

processInChunks(items, 4, () => console.log(processed));`,
            output: `It prints "processed up to item 4", "processed up to item 8", "processed up to item 10" and finally the ten doubled numbers 2, 4, 6 and so on up to 20 (Node prints them as an array, wrapped over two rows). Between chunks the event loop is free to handle clicks and paints.`,
            note: `For truly heavy computation, a Web Worker (or worker thread in Node.js) is the better answer than chunking.`
          },
          {
            heading: `6.2 Memory and storage`,
            paragraphs: [
              `A memory leak is data your program keeps a reference to long after it needs it, so the garbage collector cannot free it. Common causes are global arrays that only grow, event listeners that are never removed, and timers that keep running. Take a heap snapshot, do the suspected action several times, take another, and compare. Objects whose count grows with each repetition are your suspects.`,
              `The Application panel lets you view and edit cookies, localStorage, sessionStorage and IndexedDB for the page. It also shows service workers and cached files. Clearing site data there is the quickest way to reset to a fresh-visitor state.`
            ],
            analogy: `A bath that fills slowly because someone left a tap running. The level rises a little every minute, so you only notice it when it overflows.`,
            code: `const cache = [];

function handleRequest(id) {
  cache.push({ id, payload: "x".repeat(1000) }); // never cleaned up: a leak
}

const before = process.memoryUsage().heapUsed;
for (let i = 0; i < 20000; i++) handleRequest(i);
const after = process.memoryUsage().heapUsed;

console.log("cache entries:", cache.length);
console.log("heap grew:", after > before);`,
            output: `It prints "cache entries: 20000" and "heap grew: true". Nothing ever removes old entries, so memory only goes up. In a browser, a heap snapshot comparison would show a growing count of these objects.`,
            note: `A bounded cache (for example, delete the oldest entry once you pass a limit) or a WeakMap keyed by objects avoids this kind of leak.`
          }
        ],
        mistakes: [
          `Optimising without recording first. The slow part is rarely where you think.`,
          `Profiling with DevTools extensions active, then blaming your own code for their overhead.`
        ]
      }
    ],
    challenge: `Open any site you like and answer, using only DevTools: how many requests did the page make, which one is largest, did any return a status of 400 or above, and what is the value of the first cookie? Then write a short Node.js script that starts a local server with one slow route (500 ms delay) and one failing route (status 500), calls both with fetch, and prints the status and elapsed time check for each.`,
    solution: `const http = require("node:http");

const server = http.createServer((request, response) => {
  if (request.url === "/slow") {
    setTimeout(() => response.end("slow ok"), 500);
  } else {
    response.statusCode = 500;
    response.end("broken");
  }
});

server.listen(0, async () => {
  const base = "http://127.0.0.1:" + server.address().port;
  for (const path of ["/slow", "/fail"]) {
    const started = performance.now();
    const reply = await fetch(base + path);
    const elapsed = performance.now() - started;
    console.log(path, reply.status, reply.ok, elapsed >= 450 ? "slow" : "fast");
  }
  server.close();
});`,
    summary: [
      `DevTools is the whole suite of panels. The Console is one of them: it shows messages and runs JavaScript in the page's context.`,
      `Elements shows the live DOM and CSS and lets you try changes safely, but nothing is saved to your source files.`,
      `Sources and breakpoints (line, conditional, logpoint, event, exception) let you pause the program and read real values, which beats guesswork.`,
      `Network shows every request, its status, headers, payload and timing. fetch does not reject on HTTP errors, so check response.ok.`,
      `Performance, Memory and Lighthouse answer why a page feels slow or grows in memory. Record a specific action and look for wide bars.`,
      `Do not paste code from strangers into the Console, and remove debugger statements and noisy logs before committing.`
    ],
    reviewQuestions: [
      {
        question: `What is the difference between the Console and DevTools?`,
        answer: `DevTools is the whole set of developer panels in the browser (Elements, Console, Sources, Network, Performance, and so on). The Console is a single panel for log output and running JavaScript.`
      },
      {
        question: `If a server answers 404, does fetch reject its promise?`,
        code: `const reply = new Response("gone", { status: 404 });
console.log(reply.status, reply.ok);`,
        answer: `No. fetch rejects only on network-level failures. A 404 is a completed round trip with a failing status, so the promise resolves and you must check reply.ok or reply.status yourself. The code builds a Response object by hand to show what those two properties look like: 404 and false.`
      },
      {
        question: `When would you use a conditional breakpoint or a logpoint instead of a normal breakpoint?`,
        answer: `Use a conditional breakpoint when you want to pause only for one case inside a loop or frequently called function, for example the record with a negative price. Use a logpoint when you want to print a value without pausing and without editing the source.`
      }
    ],
    metaTitle: `Browser DevTools and the JavaScript Console Guide | Learnbyte`,
    metaDescription: `Learn the browser developer tools: Console, Elements, Sources breakpoints, Network and Performance panels, with practical examples for debugging JavaScript.`,
    keywords: [`javascript console`, `browser developer tools`, `chrome devtools tutorial`, `debug javascript`, `console.log`, `breakpoints`, `network panel`],
    level: `beginner`,
    readTime: 28,
    prerequisites: [`Introduction to JavaScript`, `A modern browser such as Chrome, Edge or Firefox`],
    commonMistakes: [
      `Calling DevTools "the console" and never opening the other panels.`,
      `Trusting the expanded view of a logged object, which shows its current state, not the state at log time.`,
      `Opening the Network panel after the request already finished.`,
      `Debugging minified code because source maps are disabled.`,
      `Leaving console.log and debugger statements in production code.`,
      `Pasting code from a stranger into the Console.`
    ],
    bestPractices: [
      `Use breakpoints and the Scope pane first and add logs second.`,
      `Prefer conditional breakpoints and logpoints inside loops and hot paths.`,
      `Check response.ok and the status code for every network call.`,
      `Record performance for one specific action, with extensions disabled.`,
      `Remove or gate debug logging before you ship.`
    ],
    miniProject: {
      title: `Instrumented checkout: logs, timers and checks`,
      description: [
        `Take a small checkout function and instrument it the way you would while debugging: group the logs, use console.table for the cart, assert business rules, trace where a failure came from and measure the work with performance.measure.`,
        `Run it in Node.js and then paste the function body into a browser Console. The same instrumentation works in both.`
      ],
      code: `const cart = [
  { sku: "A-1", name: "Mug", price: 250, qty: 2 },
  { sku: "B-7", name: "Poster", price: 120, qty: 1 },
  { sku: "C-3", name: "Sticker", price: -10, qty: 5 }
];

function lineTotal(line) {
  console.assert(line.price >= 0, "negative price on " + line.sku);
  return line.price * line.qty;
}

function checkout(items) {
  performance.mark("checkout-start");
  console.group("checkout");
  console.table(items.map(({ sku, qty, price }) => ({ sku, qty, price })));

  let total = 0;
  for (const line of items) {
    const amount = lineTotal(line);
    if (amount < 0) {
      console.warn("skipping " + line.sku + ": amount is " + amount);
      continue;
    }
    total += amount;
  }

  console.log("total:", total);
  console.groupEnd();
  performance.mark("checkout-end");
  return performance.measure("checkout", "checkout-start", "checkout-end");
}

const timing = checkout(cart);
console.log(timing.name, timing.duration >= 0);`,
      output: `It prints a "checkout" group containing a table of the three lines, a warning "skipping C-3: amount is -50" (with an "Assertion failed: negative price on C-3" message on standard error just before it), "total: 620", and finally "checkout true".`
    },
    faq: [
      {
        question: `How do I open the developer console in Chrome?`,
        answer: `Press F12 or Ctrl+Shift+I (Cmd+Option+I on macOS) to open DevTools, or Ctrl+Shift+J (Cmd+Option+J) to open it on the Console panel. You can also right-click a page and choose Inspect.`
      },
      {
        question: `Why does my console.log show a different object value after I expand it?`,
        answer: `The browser prints a live reference. When you click the arrow it shows the object's current properties. To capture a snapshot at that moment, log a copy such as structuredClone(object) or JSON.stringify(object).`
      },
      {
        question: `Can I use the same debugging tools for Node.js?`,
        answer: `Yes. Start the program with node --inspect-brk, open chrome://inspect and attach, or use the debugger built into VS Code. The Sources-style interface and breakpoints work the same way.`
      }
    ],
    furtherReading: [
      { label: `Chrome DevTools documentation`, url: `https://developer.chrome.com/docs/devtools` },
      { label: `MDN: Console API`, url: `https://developer.mozilla.org/en-US/docs/Web/API/console` },
      { label: `MDN: debugger statement`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/debugger` },
      { label: `Firefox Developer Tools`, url: `https://firefox-source-docs.mozilla.org/devtools-user/` },
      { label: `Node.js: debugging guide`, url: `https://nodejs.org/en/learn/getting-started/debugging` },
      { label: `web.dev: Core Web Vitals`, url: `https://web.dev/articles/vitals` }
    ],
    related: [
      { label: `Introduction to JavaScript`, path: `/javascript/v1/intro` },
      { label: `Manuals and specifications`, path: `/javascript/v1/intro/manuals` },
      { label: `Code editors`, path: `/javascript/v1/intro/code-editors` },
      { label: `Hello, world!`, path: `/javascript/v1/fundamentals/hello-world` }
    ]
  },
  fundamentals: {
    title: `JavaScript Fundamentals: A Map of the Core Language`,
    subtitle: `One tour through variables, types, operators, control flow, functions, data structures, events and async code, with pointers to the lessons that cover each in depth.`,
    introduction: [
      `Before you walk through a new city, it helps to look at the map for five minutes. That is what this page is. It will not teach every rule of every feature (the later lessons do that), but it shows you what exists, how the pieces fit together, and in which order to learn them so that nothing feels like it came from nowhere.`,
      `JavaScript is a high-level language that runs in browsers and on servers. A short program is a list of statements: you store values in variables, combine them with operators, choose paths with conditions, repeat work with loops, group steps into functions, organise data in arrays and objects, react to events, and wait for slow things with promises. Every JavaScript program, from a small form check to a banking dashboard, is made of those same eight ingredients.`,
      `Each section below has a small example you can run in Node.js or the browser console. Browser-only examples are labelled. When you need more depth on something, the section links to the full lesson.`
    ],
    sections: [
      {
        heading: `1. The map of the language`,
        paragraphs: [
          `Think of the language as a set of layers. At the bottom are values and the rules for storing and combining them: variables, data types and operators. Above that are the tools for shaping a program: conditions, loops and functions. Next come the structures that hold real-world data: arrays and objects. Then the features that connect your code to the outside world: events in the browser, timers, network calls and the asynchronous tools (callbacks, promises, async and await). Beyond that sit the larger-scale tools: classes, modules, error handling, and the browser APIs.`,
          `You will learn them in that order. Each layer depends on the one below, so skipping ahead (for example, starting with async code before you are comfortable with functions) is the usual reason beginners feel lost.`,
          `JavaScript runs your code from top to bottom, one statement at a time, on a single thread. That one fact explains most of the later oddities: why a long loop freezes a page, why a callback runs "later", and why order of definition sometimes matters.`
        ],
        analogy: `Learning a language like Spanish: first words and grammar, then sentences, then conversation, then literature. JavaScript has the same layers, from basic values to large programs.`,
        code: `const map = [
  { layer: 1, topic: "Variables and data types", lesson: "/javascript/v1/fundamentals/variables" },
  { layer: 2, topic: "Operators", lesson: "/javascript/v1/fundamentals/basic-operators" },
  { layer: 3, topic: "Control flow", lesson: "/javascript/v1/fundamentals/conditional-branching" },
  { layer: 4, topic: "Functions", lesson: "/javascript/v1/fundamentals/functions" },
  { layer: 5, topic: "Arrays and objects", lesson: "/javascript/v1/objects/basics-objects" },
  { layer: 6, topic: "Events and async code", lesson: "/javascript/v1/promises/callbacks" }
];

map.forEach(({ layer, topic }) => console.log(layer + ". " + topic));`,
        output: `It prints six numbered lines, from "1. Variables and data types" to "6. Events and async code". That is the order of this page and a sensible order for the course.`,
        note: `The lesson paths in the data above are the places to continue when a topic interests you.`,
        mistakes: [
          `Treating the language as a pile of features instead of layers, and jumping to a framework before the basics are solid.`,
          `Expecting the code to run in the order you wrote it when callbacks and promises are involved.`
        ],
        subsections: [
          {
            heading: `1.1 What JavaScript is, in one paragraph`,
            paragraphs: [
              `JavaScript is a high-level, dynamically typed language, standardised as ECMAScript, that every web browser can run. It can also run on servers (Node.js), in command-line tools, and inside desktop and mobile apps. It is used to make pages interactive: responding to clicks, validating forms, loading data without reloading the page, and drawing graphics. Engines such as V8 compile it to machine code while it runs, so calling it "interpreted" understates how fast it is today.`,
              `The same core language works everywhere. What changes is the set of extra objects provided by the host: document in a browser, fs in Node.js.`
            ],
            analogy: `English is the same language in a bakery and a bank. The vocabulary of each place differs, but the grammar is shared.`,
            code: `const facts = {
  paradigm: ["procedural", "object-based", "functional"],
  typing: "dynamic",
  runsIn: ["browsers", "Node.js", "Deno", "Bun"],
  standard: "ECMAScript"
};

console.log(\`\${facts.standard}: \${facts.typing} typing, runs in \${facts.runsIn.join(", ")}\`);`,
            output: `It prints "ECMAScript: dynamic typing, runs in browsers, Node.js, Deno, Bun".`,
            note: `Java and JavaScript are unrelated languages that share a few letters.`
          },
          {
            heading: `1.2 How a script is executed`,
            paragraphs: [
              `The engine reads the whole file, checks the syntax, and then runs the statements in order. Functions are created when their definition is evaluated. When a statement starts something slow, such as a timer or a request, the engine hands it to the host and moves on. The finished work comes back later as a callback on the same thread.`,
              `Order therefore matters in two ways: top to bottom for ordinary statements, and "now" versus "later" for asynchronous ones.`
            ],
            analogy: `A cook following a recipe line by line, who puts a pot on a timer and carries on chopping instead of staring at the pot.`,
            code: `console.log("step 1: set the table");
setTimeout(() => console.log("step 3: the oven timer rings"), 0);
console.log("step 2: chop the vegetables");`,
            output: `It prints "step 1: set the table", then "step 2: chop the vegetables", then "step 3: the oven timer rings". The timer callback waits until the main script has finished, even with a delay of zero.`,
            note: `A very long synchronous loop prevents the timer callback, and in a browser every click and repaint, from running.`
          }
        ]
      },
      {
        heading: `2. Variables and data types`,
        paragraphs: [
          `A variable is a named container for a value. JavaScript has three declaration keywords: const for names that will not be reassigned, let for names that will, and var, which is the older form with odd scoping rules that you will mostly meet in legacy code. Start every variable with const and change it to let only when the compiler or your logic demands it.`,
          `Values have types. There are seven primitive types: number, string, boolean, undefined, null, bigint and symbol. Everything else is an object, including arrays, functions, dates and plain objects. Variables themselves have no type; the value they hold at the moment does.`
        ],
        analogy: `Labelled jars in a kitchen. A const jar is sealed with its label, a let jar can be refilled with something else, and what is inside decides whether you treat it as sugar or salt.`,
        code: `// Variable declaration and initialization
let greeting = "Hello, World!";

// Data types
let number = 42;
let name = "John";
let isTrue = true;
let fruits = ["apple", "banana", "orange"];
let person = { name: "Alice", age: 30 };

console.log(greeting, number, name, isTrue);
console.log(fruits, person);`,
        output: `It prints "Hello, World! 42 John true" and then [ 'apple', 'banana', 'orange' ] { name: 'Alice', age: 30 }.`,
        note: `Declaring a variable called name at the top level of a browser script can clash with window.name. Prefer more specific names such as userName.`,
        subsections: [
          {
            heading: `2.1 var, let and const`,
            paragraphs: [
              `const and let are block scoped: they exist only inside the nearest pair of braces, and using them before the line that declares them is an error (the "temporal dead zone"). var is function scoped and hoisted, so it exists from the top of the function with the value undefined until its line runs. That is why var causes surprises.`,
              `Note that const does not make a value immutable. It only stops you from reassigning the name. A const array can still be changed with push.`
            ],
            analogy: `A meeting room booked for one afternoon (block scope) versus a desk you keep for the whole project (function scope).`,
            code: `console.log(price); // var is hoisted, so this is undefined, not an error
var price = 100;

try {
  console.log(tax);
} catch (error) {
  console.log(error.name + ": " + error.message);
}
let tax = 5;

if (true) {
  var leaky = "visible outside";
  let contained = "visible inside only";
}
console.log(leaky, typeof contained);

const basket = ["pen"];
basket.push("ink");
console.log(basket);
try {
  basket = [];
} catch (error) {
  console.log(error.name + ": " + error.message);
}`,
            output: `It prints undefined, then "ReferenceError: Cannot access 'tax' before initialization", then "visible outside undefined", then [ 'pen', 'ink' ], and finally "TypeError: Assignment to constant variable." The array could be changed, but the name could not be reassigned.`,
            note: `A modern linter flags var by default. If you see it in a tutorial, read it as "an old-style let".`
          },
          {
            heading: `2.2 Primitive types and objects`,
            paragraphs: [
              `Numbers are 64-bit floating point, with Infinity and NaN as special values; bigint is for integers beyond 2 to the power of 53. Strings are immutable text. Booleans are true and false. undefined means "no value yet", and null is an intentional "nothing". Symbols are unique identifiers, used mainly by libraries and the language itself.`,
              `Primitives are compared by value and copied by value. Objects (arrays and functions included) are compared and copied by reference, so two variables can point at the same object, and a change through one is visible through the other.`
            ],
            analogy: `A primitive is a banknote you hand over. An object is a key to a locker: copying the key does not copy the locker.`,
            code: `const samples = [
  ["42", 42], ["text", "hi"], ["flag", true], ["missing", undefined],
  ["nothing", null], ["big", 10n], ["id", Symbol("id")],
  ["list", []], ["record", {}], ["callable", () => {}]
];

samples.forEach(([label, value]) => console.log(label.padEnd(10) + typeof value));

const first = { count: 1 };
const second = first;
second.count = 99;
console.log(first.count);`,
            output: `It prints ten rows pairing each label with its typeof result: number, string, boolean, undefined, object (for null, a historical quirk), bigint, symbol, object (list), object (record) and function. The last line prints 99, because first and second are the same object.`,
            note: `typeof null being "object" cannot be fixed without breaking old websites. Check null with value === null.`
          },
          {
            heading: `2.3 Converting between types`,
            paragraphs: [
              `JavaScript converts values between types automatically in some situations, which is called coercion. The plus operator joins strings if either side is a string, other arithmetic operators convert to numbers, and conditions convert values to booleans. Explicit conversion with Number(), String() and Boolean() is clearer and safer.`,
              `The values that become false in a boolean context are false, 0, -0, 0n, an empty string, null, undefined and NaN. Everything else is truthy, including "0", "false" and empty arrays.`
            ],
            analogy: `Currency exchange at an airport. It happens automatically if you ask, but you should look at the rate before you accept it.`,
            code: `console.log(Number("42"), Number("4 2"), Number(""), Number(null));
console.log(String(12) + 3, 12 + 3);
console.log("3" + 4, "3" * "4", "10" - 2);
console.log(Boolean(""), Boolean("0"), Boolean([]), Boolean(0));
console.log(parseInt("12px"), Number("12px"));`,
            output: `It prints "42 NaN 0 0", then "123 15", then "34 12 8", then "false true true false", and finally "12 NaN". Number is strict about the whole string, while parseInt reads digits until it hits something else.`,
            note: `Use Number.isNaN(value) to test for NaN. The value is not equal to itself, so value === NaN is always false.`
          }
        ],
        mistakes: [
          `Using var and being surprised that a variable leaks out of an if block.`,
          `Believing const makes arrays or objects immutable.`,
          `Comparing with NaN using ===.`
        ]
      },
      {
        heading: `3. Operators`,
        paragraphs: [
          `Operators are symbols that act on values (operands). The main families are arithmetic, assignment, comparison, logical and bitwise, plus a few special ones such as typeof, the ternary operator and the optional-chaining and nullish operators. Most programs use the first four constantly, and bitwise operators only in specific situations.`,
          `Operator precedence decides the order in which parts of an expression are evaluated, in the same way as in school maths: multiplication before addition, and parentheses to override it. When in doubt, add parentheses for the reader's sake.`
        ],
        analogy: `A cashier's till: addition for the total, comparison to see if you have enough, and logic to decide whether you get a discount.`,
        code: `// Arithmetic operators
let sum = 5 + 3;
let difference = 10 - 4;
let product = 2 * 6;
let quotient = 8 / 2;
let remainder = 15 % 4;

// Comparison operators
let isEqual = (5 === 5); // true
let isGreaterThan = (10 > 5); // true

// Logical operators
let isTrue = true;
let isFalse = false;
let andResult = isTrue && isFalse; // false
let orResult = isTrue || isFalse; // true

console.log(sum, difference, product, quotient, remainder);
console.log(isEqual, isGreaterThan, andResult, orResult);`,
        output: `It prints "8 6 12 4 3" and then "true true false true".`,
        note: `Every operator is an expression that produces a value, which is why you can nest them freely.`,
        subsections: [
          {
            heading: `3.1 Arithmetic and assignment`,
            paragraphs: [
              `Besides + - * / and %, there is ** for exponentiation, and the increment and decrement operators ++ and --. Compound assignment operators such as +=, -=, *= and ??= combine an operation with storing the result. Floating-point maths is not exact, so 0.1 + 0.2 is not exactly 0.3; for money, work in whole units (paise or cents).`
            ],
            analogy: `A running total on a calculator, where "plus equals" means "add this to what is already on the display".`,
            code: `let wallet = 100;
wallet += 50;
wallet -= 30;
wallet *= 2;
console.log(wallet);

let visits = 0;
visits++;
visits++;
console.log(visits, 2 ** 10, 17 % 5);

console.log(0.1 + 0.2, (0.1 * 10 + 0.2 * 10) / 10);

let nickname;
nickname ??= "guest";
console.log(nickname);`,
            output: `It prints 240, then "2 1024 2", then "0.30000000000000004 0.3", then guest. The nullish assignment only fills nickname because it was undefined.`,
            note: `Working in whole units keeps money exact. Format it for display at the end.`
          },
          {
            heading: `3.2 Comparison and logical operators`,
            paragraphs: [
              `Prefer === and !== over == and !=. The strict versions never convert types, so "5" === 5 is false. The loose versions apply conversion rules that are hard to memorise. The logical operators && and || do not only produce booleans: they return one of their operands and stop evaluating early, which is the basis of idioms like name || "guest". Be careful with || for defaults: it also replaces 0 and empty strings, while ?? only replaces null and undefined.`,
              `Optional chaining (?.) stops safely at null or undefined instead of throwing, which is helpful when reading deep properties.`
            ],
            analogy: `A bouncer asking "are you on the list and over 18?" and refusing at the first failed check without asking the second question.`,
            code: `console.log(5 === 5, "5" == 5, "5" === 5, null == undefined, NaN === NaN, Object.is(NaN, NaN));

const user = { name: "", visits: 0, address: null };
console.log(user.name || "guest", user.name ?? "guest");
console.log(user.visits || 10, user.visits ?? 10);
console.log(user.address?.city);

const age = 20;
console.log(age >= 18 && "can vote");
console.log(age >= 18 ? "adult" : "minor");`,
            output: `It prints "true true false true false true", then "guest" followed by an empty string (the || version replaced the empty name, the ?? version kept it), then "10 0", then undefined, then "can vote", then adult.`,
            note: `The only comfortable use of == is value == null, which matches both null and undefined. Many teams still avoid it for consistency.`
          },
          {
            heading: `3.3 Bitwise operators and precedence`,
            paragraphs: [
              `Bitwise operators work on the binary representation of integers: & (and), | (or), ^ (xor), ~ (not), and the shifts <<, >> and >>>. They are rare in everyday web code, but they appear in permissions flags, colour manipulation, hashing and performance-sensitive code. A common beginner mistake is writing & when meaning &&.`,
              `Precedence rules tell you that ** binds tighter than *, which binds tighter than +, and that assignment comes last. Parentheses win over everything.`
            ],
            analogy: `A row of light switches. Bitwise AND asks which switches are on in both rooms; OR asks which are on in either.`,
            code: `const READ = 1, WRITE = 2, EXECUTE = 4;
const permissions = READ | WRITE;

const can = (flags, flag) => (flags & flag) !== 0;
console.log(can(permissions, WRITE), can(permissions, EXECUTE));

console.log(5 & 3, 5 | 3, 5 ^ 3, ~5, 1 << 3, -16 >> 2);
console.log(2 + 3 * 4, (2 + 3) * 4, 2 ** 3 ** 2);`,
            output: `It prints "true false", then "1 7 6 -6 8 -4", then "14 20 512". The exponent operator is right-associative, so 2 ** 3 ** 2 is 2 ** 9.`,
            note: `Bitwise operators convert their operands to 32-bit signed integers first, so they give odd results on large numbers.`
          }
        ],
        mistakes: [
          `Using == and being caught out by conversions, such as 0 == "" being true.`,
          `Using || for defaults when 0 or an empty string is a valid value. Use ?? instead.`,
          `Writing & instead of && in a condition.`
        ]
      },
      {
        heading: `4. Control flow`,
        paragraphs: [
          `By default code runs from top to bottom. Control-flow statements change that: conditionals choose a path, loops repeat a block, and jump statements (break, continue, return, throw) leave early. Together they let a program react to data instead of doing the same thing each time.`,
          `The conditional family is if, else if, else, the ternary operator and switch. The loop family is for, while, do...while, for...of (over values) and for...in (over keys of an object). Array methods like forEach, map and filter are another way to loop, and are often cleaner.`
        ],
        analogy: `A road trip with junctions and roundabouts. Conditions are the junctions where you pick a road; loops are the roundabouts you circle until the exit you need.`,
        code: `// Conditional statement
let x = 10;
if (x > 5) {
  console.log("x is greater than 5");
} else {
  console.log("x is less than or equal to 5");
}

// Loop statement
for (let i = 0; i < 5; i++) {
  console.log(i);
}`,
        output: `It prints "x is greater than 5" and then the numbers 0, 1, 2, 3 and 4, one per line.`,
        subsections: [
          {
            heading: `4.1 Conditionals: if, ternary and switch`,
            paragraphs: [
              `Use if and else if for ranges and complex conditions. The ternary operator (condition ? a : b) is good for picking one of two values inside an expression. Use switch when you compare one value against several exact cases; remember to end each case with break, or execution falls through to the next case.`
            ],
            analogy: `A ticket counter that charges different prices depending on the age group.`,
            code: `function ticketPrice(age) {
  if (age < 5) return 0;
  else if (age < 18) return 80;
  else if (age >= 60) return 100;
  return 200;
}
console.log([3, 12, 30, 65].map(ticketPrice));

function dayType(day) {
  switch (day) {
    case "Sat":
    case "Sun":
      return "weekend";
    default:
      return "weekday";
  }
}
console.log(dayType("Sun"), dayType("Wed"));
console.log(ticketPrice(10) > 50 ? "paid" : "free");`,
            output: `It prints [ 0, 80, 200, 100 ], then "weekend weekday", then paid. Grouping two case labels lets Saturday and Sunday share one result.`,
            note: `A switch compares with ===, so the string "1" does not match case 1.`
          },
          {
            heading: `4.2 Loops`,
            paragraphs: [
              `The classic for loop has three parts: initialisation, condition and update. while loops repeat as long as a condition holds, and do...while runs the body at least once. for...of walks the values of any iterable (arrays, strings, maps, sets). for...in walks the enumerable keys of an object, which is easy to misuse on arrays, so avoid it there.`,
              `A loop whose condition never becomes false runs forever and freezes your tab or process. Check that something inside changes the condition.`
            ],
            analogy: `Stirring a pot until the sauce thickens: you repeat the action and keep checking whether the end condition is true.`,
            code: `let balance = 1000;
let years = 0;
while (balance < 1500) {
  balance *= 1.1;
  years++;
}
console.log(years, Math.round(balance));

let attempts = 0;
do {
  attempts++;
} while (attempts < 3);
console.log(attempts);

for (const letter of "cat") console.log(letter);

const marks = { maths: 82, art: 91 };
for (const subject in marks) console.log(subject, marks[subject]);`,
            output: `It prints "5 1611" (five years of 10 percent growth takes 1000 past 1500), then 3, then the letters c, a, t on separate lines, then "maths 82" and "art 91".`,
            note: `Use for...of for arrays and iterables, and Object.entries for objects, unless you really want for...in's inherited keys.`
          },
          {
            heading: `4.3 break, continue and labels`,
            paragraphs: [
              `break leaves the nearest loop or switch. continue skips to the next iteration. A label (a name followed by a colon, placed before a loop) lets break or continue target an outer loop. Labels are uncommon, but handy when searching a grid.`
            ],
            analogy: `Scanning a stack of CVs: continue is "this one is not suitable, next", and break is "found the one, stop searching".`,
            code: `const seats = [
  ["taken", "taken", "free"],
  ["taken", "free", "free"]
];

let found = null;
search: for (let row = 0; row < seats.length; row++) {
  for (let col = 0; col < seats[row].length; col++) {
    if (seats[row][col] === "taken") continue;
    found = [row, col];
    break search;
  }
}
console.log(found);`,
            output: `It prints [ 0, 2 ]. The labelled break exits both loops as soon as the first free seat is found.`,
            note: `A return statement inside a function is often cleaner than a labelled break.`
          }
        ],
        mistakes: [
          `Forgetting break in a switch and falling through to the next case.`,
          `Writing an infinite loop by forgetting to update the condition variable.`,
          `Using for...in over an array, which gives string indexes and any extra enumerable properties.`
        ]
      },
      {
        heading: `5. Functions`,
        paragraphs: [
          `A function is a named, reusable block of code that takes input (parameters) and optionally returns output. Functions are the main way to organise a program: they let you give a name to a step, test it alone and reuse it. In JavaScript they are also values, so you can store them, pass them and return them.`,
          `There are three common forms: function declarations, function expressions and arrow functions. They differ mainly in hoisting, naming and how they treat this.`
        ],
        analogy: `A recipe card: a name, a list of ingredients (parameters) and the steps. Whenever you need that dish, you follow the card instead of working it out again.`,
        code: `// Function declaration
function greet(name) {
  return "Hello, " + name + "!";
}

// Arrow function expression
const add = (a, b) => {
  return a + b;
};

console.log(greet("Maya"));
console.log(add(2, 3));`,
        output: `It prints "Hello, Maya!" and then 5. The original comment on the second function called it a function expression; more precisely it is an arrow function, which is one kind of function expression.`,
        subsections: [
          {
            heading: `5.1 Declarations, parameters and return values`,
            paragraphs: [
              `A function declaration is hoisted, so you can call it before the line that defines it. Parameters can have default values and a rest parameter collects extra arguments into an array. Without a return statement a function returns undefined. return also ends the function immediately.`
            ],
            analogy: `A vending machine: put in coins and a choice (arguments), and get an item back (return value), or nothing if the machine is out of stock.`,
            code: `console.log(shippingCost(500)); // works: declarations are hoisted

function shippingCost(orderTotal, express = false) {
  if (orderTotal >= 999) return 0;
  return express ? 120 : 60;
}

function averageOf(...numbers) {
  if (numbers.length === 0) return 0;
  return numbers.reduce((sum, n) => sum + n, 0) / numbers.length;
}

function logOnly() {
  console.log("no return statement");
}

console.log(shippingCost(1200), shippingCost(300, true), averageOf(4, 8, 6), logOnly());`,
            output: `It prints 60 first (the early call), then "no return statement" from logOnly, and finally "0 120 6 undefined". Arguments are evaluated before console.log prints, so the message appears before the summary line.`,
            note: `A default parameter is used only when the argument is undefined. Passing null does not trigger it.`
          },
          {
            heading: `5.2 Arrow functions`,
            paragraphs: [
              `Arrow functions are a shorter syntax. With one expression and no braces the value is returned implicitly. They do not have their own this or arguments, which makes them ideal for callbacks, but unsuitable as object methods or constructors.`
            ],
            analogy: `A short note instead of a formal letter. It does the job when the message is short, but would be odd for a legal contract.`,
            code: `const square = (n) => n * n;
const full = (first, last) => first + " " + last;
const makeUser = (name) => ({ name, active: true });

console.log(square(7), full("Ravi", "Shah"), makeUser("Tia"));
console.log([1, 2, 3].map((n) => n * 10));`,
            output: `It prints "49 Ravi Shah { name: 'Tia', active: true }" and then [ 10, 20, 30 ]. Wrapping the object literal in parentheses stops the braces from being read as a function body.`,
            note: `Forgetting the parentheses around a returned object literal gives undefined, since the braces become a block.`
          },
          {
            heading: `5.3 Scope and closures, briefly`,
            paragraphs: [
              `Variables declared inside a function are invisible outside it. A function can read variables from the scopes around where it was defined, even after those outer functions have finished. That combination is called a closure, and it is how counters, caches and private state are built without classes.`
            ],
            analogy: `A tour guide who remembers the group's name and head count after the bus has left the station.`,
            code: `function makeCounter(start = 0) {
  let count = start;
  return () => ++count;
}

const orderNumber = makeCounter(1000);
const visitorNumber = makeCounter();

console.log(orderNumber(), orderNumber(), visitorNumber());`,
            output: `It prints "1001 1002 1". Each call to makeCounter creates its own private count, so the two counters do not interfere.`,
            note: `Closures keep their variables alive. Large data captured by a long-lived callback can cause a memory leak.`
          }
        ],
        mistakes: [
          `Forgetting that a function without return gives back undefined.`,
          `Using an arrow function as an object method and expecting this to be the object.`,
          `Calling a function expression stored in const before its line runs.`
        ]
      },
      {
        heading: `6. Arrays and objects`,
        paragraphs: [
          `Most programs deal with collections of things: a list of products, a record for each user. Arrays store ordered lists, indexed from zero. Objects store named properties, which are written as key: value pairs. Combined, they describe almost any data: an array of objects is the shape of most API responses.`,
          `JSON is a text format for sending such data between programs. It looks like JavaScript object syntax but is stricter: double quotes on all keys and strings, no comments and no functions.`
        ],
        analogy: `A numbered shelf of files (the array) where each file is a form with labelled fields (the object).`,
        code: `const fruits = ["apple", "banana", "orange"];
const person = { name: "Alice", age: 30, skills: ["css", "js"] };

fruits.push("mango");
console.log(fruits.length, fruits[0], fruits.at(-1));
console.log(person.name, person["age"], person.skills[1]);

const text = JSON.stringify(person);
console.log(text);
console.log(JSON.parse(text).skills.length);`,
        output: `It prints "4 apple mango", then "Alice 30 js", then {"name":"Alice","age":30,"skills":["css","js"]} and finally 2.`,
        subsections: [
          {
            heading: `6.1 Working with arrays`,
            paragraphs: [
              `The array methods you will use every day are push and pop, map to transform each item, filter to keep some, find to get the first match, reduce to combine everything into one value, includes to check for membership and sort to order items. Remember that sort is destructive and, without a comparator, compares as text.`
            ],
            analogy: `Sorting through a basket of laundry: some you wash (map), some you set aside (filter), and some you fold into a pile (reduce).`,
            code: `const prices = [499, 120, 75, 899, 250];

const cheap = prices.filter((price) => price < 300);
const withTax = prices.map((price) => Math.round(price * 1.18));
const total = prices.reduce((sum, price) => sum + price, 0);
const firstBig = prices.find((price) => price > 800);

console.log(cheap, withTax);
console.log(total, firstBig, prices.includes(75));
console.log([...prices].sort((a, b) => a - b), prices[0]);`,
            output: `It prints [ 120, 75, 250 ] and [ 589, 142, 89, 1061, 295 ], then "1843 899 true", then [ 75, 120, 250, 499, 899 ] and 499. The sort used a copy, so the original first item is still 499.`,
            note: `Check the manual for each method: some change the array in place and some return a new one.`
          },
          {
            heading: `6.2 Working with objects`,
            paragraphs: [
              `Read properties with dot or bracket notation, add and delete them at any time, and loop over them with Object.keys, Object.values or Object.entries. Spread copies an object one level deep. For a deep copy of plain data, use structuredClone.`
            ],
            analogy: `A contact card: you can add a new field, such as a second phone number, without redesigning the card.`,
            code: `const book = { title: "Night Ferry", pages: 320 };
book.available = true;
delete book.pages;

const copy = { ...book, title: "Night Ferry (2nd ed.)" };
console.log(book, copy);

for (const [key, value] of Object.entries(copy)) console.log(key + " = " + value);

const nested = { author: { name: "Rao" } };
const shallow = { ...nested };
const deep = structuredClone(nested);
nested.author.name = "Iyer";
console.log(shallow.author.name, deep.author.name);`,
            output: `It prints { title: 'Night Ferry', available: true } and { title: 'Night Ferry (2nd ed.)', available: true }, then "title = Night Ferry (2nd ed.)" and "available = true", and finally "Iyer Rao". The shallow copy shares the nested object, the deep copy does not.`,
            note: `Missing properties read as undefined, but reading a property of undefined throws, so use ?. when unsure.`
          }
        ],
        mistakes: [
          `Assuming a spread or Object.assign copy is deep.`,
          `Using JSON.parse on a string that uses single quotes, which is not valid JSON.`
        ]
      },
      {
        heading: `7. Events and event handling`,
        paragraphs: [
          `Events are things that happen: a click, a key press, a form submit, a page finishing loading, a timer firing, a message arriving. You tell the runtime "when this happens, call this function" by registering an event listener. The function (the handler) receives an event object with details such as which element was clicked and which key was pressed.`,
          `In the browser, events travel through the DOM tree: they start at the target, then bubble up through its ancestors, which lets one listener on a parent handle clicks for many children. The browser-only example below attaches a click listener to a button.`
        ],
        analogy: `Leaving your number with a plumber: you do nothing until the phone rings, and then you react.`,
        code: `<!-- Browser only: HTML element with an event listener -->
<button id="myButton">Click me</button>

<!-- JavaScript code to handle the click event -->
<script>
  document.getElementById("myButton").addEventListener("click", function () {
    alert("Button clicked!");
  });
</script>`,
        output: `Opened in a browser, clicking the button shows an alert box saying "Button clicked!". The script sits after the button on purpose: it needs the element to exist when it runs. In Node.js this code is not applicable because there is no document.`,
        note: `Modern pages rarely use alert. Writing to the console or updating the page text is friendlier.`,
        subsections: [
          {
            heading: `7.1 Listeners, the event object and removal`,
            paragraphs: [
              `addEventListener takes the event name, the handler and optional settings such as once (run once, then remove itself). To remove a listener later you need a reference to the same function. The event object carries data: for DOM events, event.target, event.key, event.preventDefault() and more. The EventTarget class works in Node.js too, so you can practise the mechanics without a browser.`
            ],
            analogy: `A subscription to a newsletter. You can unsubscribe, but only by pointing to the subscription you made.`,
            code: `const shop = new EventTarget();

function logSale(event) {
  console.log("sale of", event.detail.item);
}

shop.addEventListener("sale", logSale);
shop.addEventListener("sale", () => console.log("first-sale bonus applied"), { once: true });

shop.dispatchEvent(new CustomEvent("sale", { detail: { item: "lamp" } }));
shop.dispatchEvent(new CustomEvent("sale", { detail: { item: "desk" } }));

shop.removeEventListener("sale", logSale);
shop.dispatchEvent(new CustomEvent("sale", { detail: { item: "chair" } }));
console.log("done");`,
            output: `It prints "sale of lamp", "first-sale bonus applied", "sale of desk" and "done". The bonus listener ran only once, and after removeEventListener the chair sale printed nothing.`,
            note: `Passing an inline anonymous function to addEventListener means you cannot remove it later.`
          },
          {
            heading: `7.2 Bubbling and event delegation (browser)`,
            paragraphs: [
              `Instead of adding a listener to each of 500 list items, add one to the list and check event.target inside. It uses less memory and also works for items added later. Call event.stopPropagation() only when you really must stop an event bubbling, because it can break other code that listens higher up.`
            ],
            analogy: `A single receptionist who greets everyone entering the building, instead of one greeter per office door.`,
            code: `// Browser only: needs <ul id="tasks"><li>Wash</li><li>Cook</li></ul>
const list = document.querySelector("#tasks");

list.addEventListener("click", (event) => {
  const item = event.target.closest("li");
  if (!item) return;
  item.classList.toggle("done");
  console.log("toggled:", item.textContent);
});`,
            output: `Clicking "Cook" prints "toggled: Cook" and toggles the class "done" on that item. Clicking the gap between items does nothing because closest("li") finds no match. In Node.js it fails with "document is not defined".`,
            note: `Some events, such as focus and blur, do not bubble. Use focusin and focusout for delegation.`
          }
        ],
        mistakes: [
          `Running the script before the element exists, then getting "Cannot read properties of null (reading 'addEventListener')".`,
          `Calling the handler instead of passing it: addEventListener("click", save()) runs save immediately.`
        ]
      },
      {
        heading: `8. Asynchronous JavaScript`,
        paragraphs: [
          `Some tasks take time: network calls, timers, reading files. Waiting for them would freeze everything on a single thread, so JavaScript starts them and carries on, and handles the result later. There are three styles for writing that: callbacks (pass a function to run later), promises (an object that stands for a future result) and async/await (promise-based code that reads in order).`,
          `New code should normally use promises through async/await. Callbacks still appear in older APIs, in event handlers and in timers.`
        ],
        analogy: `Ordering at a counter and getting a numbered ticket. You step aside, keep chatting, and go back when your number is called.`,
        code: `// Using promises (the original fetch pattern, with a data: URL so it runs anywhere)
fetch('data:application/json,{"name":"Asha","points":120}')
  .then((response) => response.json())
  .then((data) => console.log(data))
  .catch((error) => console.error(error));

// Using async/await
async function fetchData() {
  try {
    const response = await fetch('data:application/json,{"name":"Asha","points":120}');
    const data = await response.json();
    console.log(data);
  } catch (error) {
    console.error(error);
  }
}
fetchData();`,
        output: `It prints { name: 'Asha', points: 120 } twice. The original examples fetched https://api.example.com/data, which is a placeholder address. This version reads from a data: URL so that it works without a network; swap in your real endpoint when you have one.`,
        subsections: [
          {
            heading: `8.1 Callbacks`,
            paragraphs: [
              `A callback is a function passed to another function to be called when something finishes. Node.js style callbacks take the error first and the result second. They work fine for one step, but several dependent steps produce deeply nested code that is hard to follow, which people call callback hell.`
            ],
            analogy: `Leaving your phone number with a shop so they can call you when your order is ready.`,
            code: `function loadStock(sku, callback) {
  setTimeout(() => {
    if (sku === "") return callback(new Error("sku is required"));
    callback(null, { sku, left: 12 });
  }, 20);
}

loadStock("P-100", (error, stock) => {
  if (error) return console.log("failed:", error.message);
  console.log("stock:", stock);
});

loadStock("", (error, stock) => {
  if (error) return console.log("failed:", error.message);
  console.log("stock:", stock);
});`,
            output: `After a short delay it prints "stock: { sku: 'P-100', left: 12 }" and "failed: sku is required". Both callbacks have the same shape: check the error, then use the result.`,
            note: `Calling a callback twice, or never, are the two classic bugs in callback code.`
          },
          {
            heading: `8.2 Promises`,
            paragraphs: [
              `A promise is pending, then either fulfilled with a value or rejected with an error. then and catch react to each outcome, and each returns a new promise, so steps can be chained. Promise.all runs several promises together and waits for all of them, failing fast if one rejects.`
            ],
            analogy: `A restaurant buzzer that either lights up for "food ready" or "sorry, we ran out".`,
            code: `const getPrice = (sku) => new Promise((resolve) => setTimeout(() => resolve(sku === "A" ? 40 : 75), 20));
const getStock = (sku) => new Promise((resolve) => setTimeout(() => resolve(sku === "A" ? 3 : 0), 10));

getPrice("A")
  .then((price) => price * 2)
  .then((doubled) => console.log("doubled:", doubled));

Promise.all([getPrice("B"), getStock("B")]).then(([price, left]) => {
  console.log("B costs", price, "and has", left, "left");
});`,
            output: `It prints "doubled: 80" first and "B costs 75 and has 0 left" second. Both are driven by 20 ms timers, and the chain's timer was created first, so it finishes first. Lines appear in completion order, not in the order the code is written.`,
            note: `Promise.all rejects as soon as one input rejects. Use Promise.allSettled when you need every result.`
          },
          {
            heading: `8.3 async and await`,
            paragraphs: [
              `Marking a function async makes it return a promise and allows await inside it. await pauses that function (not the whole program) until the promise settles, then gives you the value, or throws the rejection so try/catch can handle it. Run independent awaits in parallel with Promise.all instead of one after another.`
            ],
            analogy: `Reading a recipe where "wait for the dough to rise" really means you go and do something else and return when it is done.`,
            code: `const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function loadDashboard() {
  const started = Date.now();
  const [profile, orders] = await Promise.all([
    pause(60).then(() => ({ name: "Asha" })),
    pause(60).then(() => [101, 102])
  ]);
  console.log(profile.name, orders.length, Date.now() - started < 110);
}

async function riskyLoad() {
  try {
    await Promise.reject(new Error("server busy"));
  } catch (error) {
    console.log("handled:", error.message);
  }
}

loadDashboard().then(riskyLoad);`,
            output: `It prints "Asha 2 true" (both requests ran at the same time, so the total was about 60 ms, not 120) and then "handled: server busy".`,
            note: `await only works inside async functions and at the top level of ES modules. Writing it elsewhere is a SyntaxError.`
          }
        ],
        mistakes: [
          `Forgetting await and working with a pending promise.`,
          `Awaiting independent tasks one by one and making a page twice as slow as needed.`,
          `Assuming fetch rejects on a 404. It does not; check response.ok.`
        ]
      },
      {
        heading: `9. Where to go next`,
        paragraphs: [
          `With these eight areas in hand, the rest of the language becomes extensions of them. Error handling adds try, catch and custom errors. Modules split programs into files. Classes and prototypes add structured object creation. Iterators and generators generalise loops. The DOM, fetch and storage connect you to the browser. Regular expressions, dates and Intl handle text and time. Testing and design patterns shape how you organise real projects.`,
          `A good rhythm is to read a lesson, type every example yourself, change something to see what breaks, and then build a small thing with it.`
        ],
        analogy: `After learning to cook rice and dal, you start on curries and breads. The basics are the same; the combinations grow.`,
        code: `const nextSteps = ["variables", "functions", "objects", "promises", "modules", "classes"];
nextSteps.forEach((topic, index) => console.log("Week " + (index + 1) + ": " + topic));`,
        output: `It prints six lines, from "Week 1: variables" to "Week 6: classes". A suggested pace, not a deadline.`,
        subsections: [
          {
            heading: `9.1 The learning order for this course`,
            paragraphs: [
              `Follow the lessons in the order they are listed in the sidebar. Each topic builds on the ones above it. If you are unsure about a term, return to the section of this page that introduced it.`
            ],
            analogy: `Building a house: foundation, walls, roof, interior. Reversing the order is not impossible, but it is wasteful.`,
            code: `const order = ["Fundamentals", "Code quality", "Objects", "Functions advanced", "Promises", "Modules"];
console.log(order.join(" -> "));`,
            output: `It prints "Fundamentals -> Code quality -> Objects -> Functions advanced -> Promises -> Modules".`
          },
          {
            heading: `9.2 Practice habits that work`,
            paragraphs: [
              `Type code rather than pasting it, because typing makes you notice details. Predict the output before running a snippet. When something breaks, read the error message from the top, because it often names the file and line. Keep a scratch file for experiments, and rebuild small projects (a calculator, a quiz, a to-do list) a second time without looking at your first version.`
            ],
            analogy: `Learning an instrument: short daily practice beats an occasional marathon.`,
            code: `function predictThenRun(expected, actual) {
  console.log(expected === actual ? "prediction correct" : "prediction was off: look closer");
}

predictThenRun(2 + "2", "22");
predictThenRun(2 + +"2", "22");`,
            output: `It prints "prediction correct" and then "prediction was off: look closer". The second expression adds a number to a number (the unary plus converts "2"), giving 4, not "22".`
          }
        ]
      }
    ],
    challenge: `Build a tiny student report in one file. Store three students, each with a name and an array of marks. Write an arrow function that returns the average using a rest parameter version, a switch or if/else chain that turns an average into a grade, a loop that prints one line per student, and an async function that "loads" the data after a 100 ms delay before printing the report.`,
    solution: `const loadStudents = () =>
  new Promise((resolve) =>
    setTimeout(
      () =>
        resolve([
          { name: "Asha", marks: [82, 90, 76] },
          { name: "Bilal", marks: [45, 52, 38] },
          { name: "Chen", marks: [91, 88, 95] }
        ]),
      100
    )
  );

const average = (...marks) => marks.reduce((sum, m) => sum + m, 0) / marks.length;

function gradeFor(score) {
  if (score >= 85) return "A";
  if (score >= 60) return "B";
  return "C";
}

async function printReport() {
  const students = await loadStudents();
  for (const { name, marks } of students) {
    const avg = average(...marks);
    console.log(name.padEnd(6) + avg.toFixed(1) + "  " + gradeFor(avg));
  }
}

printReport();`,
    summary: [
      `JavaScript programs are built from eight ingredients: variables and types, operators, control flow, functions, arrays and objects, events, asynchronous code, and the larger tools built from them.`,
      `Use const by default and let when you must reassign. Avoid var in new code. Compare with === and use ?? for defaults.`,
      `Primitives copy by value, objects by reference. A const object can still be changed.`,
      `Conditions choose a path and loops repeat. Pick for...of for iterables, and break, continue or return to leave early.`,
      `Functions are values. Declarations are hoisted, arrow functions have no own this, and closures keep their surrounding variables alive.`,
      `Events and asynchronous code let one thread stay responsive. Prefer async/await, check response.ok, and run independent work together with Promise.all.`
    ],
    reviewQuestions: [
      {
        question: `What is the difference between let, const and var?`,
        answer: `let and const are block scoped and cannot be used before their declaration line. const additionally prevents reassigning the name (not changing the object it points to). var is function scoped, hoisted with the value undefined, and is mostly seen in legacy code.`
      },
      {
        question: `What does this print, and why?`,
        code: `const user = { visits: 0, nickname: "" };
console.log(user.visits || 5, user.visits ?? 5);
console.log(user.nickname || "guest", user.nickname ?? "guest");`,
        answer: `It prints "5 0" and then "guest" followed by an empty string. || replaces every falsy value (0 and empty string included), while ?? replaces only null and undefined.`
      },
      {
        question: `Why does the order of these logs surprise beginners?`,
        code: `console.log("A");
setTimeout(() => console.log("B"), 0);
Promise.resolve().then(() => console.log("C"));
console.log("D");`,
        answer: `It prints A, D, C, B. Synchronous code runs first. Promise callbacks (microtasks) run when the current script ends, ahead of timer callbacks (macrotasks), even with a zero delay.`
      },
      {
        question: `Does fetch reject when the server returns an error status?`,
        answer: `No. fetch rejects only when the request cannot complete (network failure, CORS block, abort). A 404 or 500 resolves normally, so you check response.ok or response.status.`
      }
    ],
    metaTitle: `JavaScript Fundamentals: Core Language Map | Learnbyte`,
    metaDescription: `A beginner map of JavaScript fundamentals: variables, types, operators, control flow, functions, arrays, objects, events and async code, with runnable examples.`,
    keywords: [`javascript fundamentals`, `javascript basics`, `javascript variables`, `javascript functions`, `javascript async await`, `javascript operators`, `learn javascript`],
    level: `beginner`,
    readTime: 30,
    prerequisites: [`Introduction to JavaScript`, `Node.js or a browser console to run examples`],
    commonMistakes: [
      `Using var and relying on hoisting.`,
      `Using == and being surprised by type conversion.`,
      `Using || for default values when 0 or an empty string is valid.`,
      `Assuming a const object cannot change.`,
      `Forgetting break in switch statements and infinite loop conditions.`,
      `Forgetting await, or assuming fetch rejects on HTTP errors.`,
      `Using an arrow function as an object method.`
    ],
    bestPractices: [
      `Declare with const by default, let when needed.`,
      `Use === and !==, and ?? and ?. for defaults and safe access.`,
      `Keep functions small and named for what they do.`,
      `Prefer for...of and array methods over index-based loops when you do not need the index.`,
      `Use async/await with try/catch and check response.ok.`,
      `Run code as you read, and predict the output before you press enter.`
    ],
    miniProject: {
      title: `Expense tracker with async loading`,
      description: [
        `Build a command-line expense summary that uses every ingredient from this page: variables, operators, a switch, loops, arrow functions, arrays and objects, an event emitter for alerts, and an async loader.`,
        `The script loads expenses after a short delay, totals them by category, and fires a "budget" event when a category goes over its limit.`
      ],
      code: `const limits = { food: 300, travel: 200, fun: 100 };
const alerts = new EventTarget();

alerts.addEventListener("budget", (event) => {
  const { category, spent, limit } = event.detail;
  console.log("ALERT: " + category + " is over budget by " + (spent - limit));
});

const loadExpenses = () =>
  new Promise((resolve) =>
    setTimeout(
      () =>
        resolve([
          { category: "food", amount: 120 },
          { category: "travel", amount: 240 },
          { category: "food", amount: 150 },
          { category: "fun", amount: 60 },
          { category: "food", amount: 80 }
        ]),
      50
    )
  );

function labelFor(category) {
  switch (category) {
    case "food":
      return "Food and drink";
    case "travel":
      return "Travel";
    default:
      return "Leisure";
  }
}

async function summarise() {
  const expenses = await loadExpenses();
  const totals = {};
  for (const { category, amount } of expenses) {
    totals[category] = (totals[category] ?? 0) + amount;
  }
  for (const [category, spent] of Object.entries(totals)) {
    const limit = limits[category];
    console.log(labelFor(category).padEnd(16) + String(spent).padStart(4) + " / " + limit);
    if (spent > limit) {
      alerts.dispatchEvent(new CustomEvent("budget", { detail: { category, spent, limit } }));
    }
  }
  const grand = Object.values(totals).reduce((sum, n) => sum + n, 0);
  console.log("Total spent:", grand);
}

summarise();`,
      output: `After a 50 ms delay it prints "Food and drink   350 / 300", then "ALERT: food is over budget by 50", then "Travel           240 / 200", "ALERT: travel is over budget by 40", "Leisure           60 / 100" and "Total spent: 650".`
    },
    faq: [
      {
        question: `In what order should I learn JavaScript fundamentals?`,
        answer: `Variables and types, operators, control flow, functions, arrays and objects, then events and asynchronous code. Each layer depends on the one before it.`
      },
      {
        question: `Should I use var, let or const?`,
        answer: `Use const by default and let when a variable must be reassigned. Avoid var in new code, because its function scope and hoisting cause surprises.`
      },
      {
        question: `Do I need to learn promises before async/await?`,
        answer: `Yes, at least the basics. async/await is built on promises, and errors, chaining and Promise.all all use promise concepts directly.`
      },
      {
        question: `Is the JavaScript in the browser different from Node.js?`,
        answer: `The core language is the same. The browser adds objects such as document and window for pages, and Node.js adds modules such as fs and http for servers.`
      }
    ],
    furtherReading: [
      { label: `MDN: JavaScript Guide`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide` },
      { label: `MDN: Grammar and types`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Grammar_and_types` },
      { label: `MDN: Control flow and error handling`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Control_flow_and_error_handling` },
      { label: `MDN: Using promises`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Using_promises` },
      { label: `MDN: Introduction to events`, url: `https://developer.mozilla.org/en-US/docs/Learn/JavaScript/Building_blocks/Events` },
      { label: `ECMAScript specification`, url: `https://tc39.es/ecma262/` }
    ],
    related: [
      { label: `Hello, world!`, path: `/javascript/v1/fundamentals/hello-world` },
      { label: `Variables`, path: `/javascript/v1/fundamentals/variables` },
      { label: `Data types`, path: `/javascript/v1/fundamentals/data-types` },
      { label: `Conditional branching`, path: `/javascript/v1/fundamentals/conditional-branching` },
      { label: `Functions`, path: `/javascript/v1/fundamentals/functions` },
      { label: `Introduction to JavaScript`, path: `/javascript/v1/intro` }
    ]
  }
};
