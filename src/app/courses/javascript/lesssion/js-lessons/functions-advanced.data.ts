import { JavaScriptLesson } from '../fundamentals-lesson/fundamentals-lesson.interface';

export const functionsAdvancedLessons: Record<string, JavaScriptLesson> = {
  'global-object': {
    title: `JavaScript Global Object: globalThis, window, and Top-Level Scope`,
    subtitle: `Learn what the global object really is, why var and let behave differently at the top level, and how to write code that works in every environment.`,
    introduction: [
      `Every JavaScript program runs somewhere: a browser tab, a web worker, a Node process, an edge function. Each of those places hands you a set of built-in names such as Math, setTimeout, and JSON. They all hang off one special object, the JavaScript global object. If you have ever written window.localStorage in a browser and then watched the same line explode in Node with "ReferenceError: window is not defined", you have already met the problem this lesson solves.`,
      `The global object is also where accidents happen. A forgotten let turns a typo into a program-wide variable. A top-level var quietly overwrites a browser property. A library checks for a feature the wrong way and crashes on older devices. None of this is hard once you know the mechanics, and the mechanics are short.`,
      `We will start with the names of the global object in different runtimes and the single portable name, globalThis. Then we look at how var, let, const, and function declarations differ at the top level, what is living on the global object already, how to detect features safely for polyfills, and how scripts, modules, and Node files change the picture.`
    ],
    sections: [
      {
        heading: `1. What the global object is, and why globalThis exists`,
        paragraphs: [
          `The global object is a normal JavaScript object that the host environment creates before your first line runs. Built-in constructors like Array and Promise are stored on it as properties. So are host features: setTimeout, console, and in a browser, document and fetch. When you write Math.max(1, 2), the engine looks up the name Math, finds nothing in your local scopes, and finally checks the global object. That last lookup step is the whole reason the object matters.`,
          `The annoying part used to be the name. In a browser the object is called window. Inside a web worker there is no window, so it is self. In Node it is global. Code that wanted to run everywhere needed a three-way check or an odd trick. ES2020 settled it with a single standard name, globalThis, which points to the global object in every environment that supports modern JavaScript.`,
          `Treat globalThis as the only name you type in portable code. Use window, self, or global only when you want to say out loud that the code is meant for one specific runtime. Reading the global object is cheap, but writing to it affects every script that shares the realm, so you want that to be a deliberate act.`
        ],
        analogy: `Think of a hotel lobby. Every guest, no matter which floor they live on, can walk to the lobby and use the front desk, the lift, and the noticeboard. The lobby has different names in different hotel chains (reception, foyer, atrium) but it is the same idea, and globalThis is the universal sign that says "lobby" in every chain.`,
        code: `// Runs in Node 20; the same lines work in browsers and workers
console.log(typeof globalThis);
console.log(globalThis === globalThis.globalThis);

globalThis.appStartedAt = "09:15";
console.log(appStartedAt);

console.log(typeof window, typeof global, typeof self);`,
        output: `Four lines print in Node: object, true, 09:15, and then "undefined object undefined" (window and self do not exist in Node, global does). In a browser the last line would read "object undefined object".`,
        note: `A property you add to globalThis becomes a bare variable name everywhere: appStartedAt worked above without any prefix. That convenience is also the danger.`,
        mistakes: [
          `Writing window.something in shared code and getting "ReferenceError: window is not defined" the first time it runs under Node, a test runner, or server rendering.`,
          `Assuming globalThis exists in very old browsers. Internet Explorer and pre-2019 engines do not have it, so a polyfill or a build step is needed if you must support them.`,
          `Checking "if (window)" to detect a browser. That throws when window is undeclared. Use typeof window !== "undefined" instead.`
        ],
        subsections: [
          {
            heading: `1.1 One object, several names`,
            paragraphs: [
              `Different hosts expose the same object under their own labels. A browser main thread offers window, self, frames, and top-ish aliases. A worker offers self. Node offers global. All of them are, internally, references to the one object the engine calls the global object, and you can confirm that by comparing them to globalThis.`,
              `Reading the labels is useful when you want to branch on environment. For example a logging helper might want to print a different banner in workers than on the main thread. Just remember that "self" exists in the browser main thread too, so checking for it does not prove you are in a worker.`
            ],
            analogy: `A city has one central station that locals call "Central", tourists call "Main Station", and the rail map calls "Terminus". Three signs, one building. Checking which sign is on the wall tells you which city you are in.`,
            code: `const globalLabel = () => {
  if (typeof window !== "undefined") return "window (browser main thread)";
  if (typeof self !== "undefined") return "self (worker)";
  if (typeof global !== "undefined") return "global (Node)";
  return "unknown host";
};

console.log(globalLabel());
console.log(global === globalThis);`,
            output: `In Node this prints "global (Node)" and then true.`,
            note: `Order matters in that chain: browsers define both window and self, so test window first if you want to tell the main thread from a worker.`
          },
          {
            heading: `1.2 globalThis as the portable name`,
            paragraphs: [
              `Before globalThis, people reached the global object through a trick: a function that was not in strict mode and not a method has its this set to the global object, so a tiny function returning this did the job. Another route was to build such a function from a string, which is a style you will meet again in the lesson on the Function constructor.`,
              `The point of showing the old trick is not to use it. It helps you read legacy utility libraries, and it shows why globalThis was added: the old versions broke under strict mode, in modules, and under content security policies. The new name works in all of those cases.`
            ],
            analogy: `Before GPS, you gave visitors directions by landmarks that only locals recognised. Now you just share a map pin that works for everybody. globalThis is the map pin.`,
            code: `// Old workaround: a sloppy-mode function returns the global object as this
const legacyGlobal = new Function("return this")();
console.log(legacyGlobal === globalThis);

// Modern way
const modernGlobal = globalThis;
console.log(modernGlobal === legacyGlobal);`,
            output: `Both lines print true.`,
            note: `Never write the new Function version in new code. A strict content security policy will refuse to build it, while globalThis keeps working.`
          }
        ]
      },
      {
        heading: `2. Top-level declarations: var, let, const, and functions`,
        paragraphs: [
          `Here is the part that confuses people the most. In a classic script (the kind a plain script tag loads), a top-level var or function declaration creates a property on the global object. A top-level let, const, or class does not. Those go into a separate scope that sits right beside the global object, called the declarative record for the script. You can read the names from anywhere, but you will not find them on globalThis.`,
          `The reason is historical. Old code used var, and the language could not stop turning those into properties without breaking the web. When let and const arrived in ES2015, the designers deliberately kept them off the global object so new code could not collide with window properties. Names you declare with let at the top level are still global in the sense that every later script sees them.`,
          `The practical result is a clean rule. If you want a name to be visible and attached to the global object, you either use var in a classic script or assign to globalThis explicitly. If you want a name to be shared but not attached, use let or const. And in modules and in Node files, neither happens, as the last section of this lesson shows.`
        ],
        analogy: `Imagine a school noticeboard. Notes pinned directly on the board are public properties anyone can pull off and rewrite. A teacher's locked cabinet next to the board holds papers that everyone can read through the glass but nobody can edit from outside. var goes on the board, let and const go in the cabinet.`,
        code: `// vm.runInThisContext behaves like a classic script in the global scope
const vm = require("node:vm");

const script = [
  "var gateCount = 3;",
  "let ticketCount = 5;",
  "const venue = 'Hall B';",
  "function openDoors() { return 'open'; }"
].join("\\n");
vm.runInThisContext(script);

console.log(globalThis.gateCount);
console.log(globalThis.ticketCount);
console.log(typeof globalThis.venue);
console.log(typeof globalThis.openDoors);
console.log(ticketCount, venue);`,
        output: `Prints 3, then undefined, then undefined, then function, then "5 Hall B". The let and const names are readable but are not properties of globalThis.`,
        note: `In a browser you can see this by opening a classic script and typing window.gateCount. With a script type="module" the lines would all be undefined.`,
        mistakes: [
          `Expecting window.counter to exist after a top-level "let counter = 0". It will be undefined even though plain counter works.`,
          `Using var at the top level of a classic script and then wondering why the property appears in "for (const key in window)" and slows things down.`,
          `Declaring a top-level function named like a browser built-in, such as "function open() {}" or "function name() {}", and overwriting something the page needed.`
        ],
        subsections: [
          {
            heading: `2.1 var and function declarations become global properties`,
            paragraphs: [
              `When a classic script runs, every top-level var and every top-level function declaration is created as a property of the global object. These properties are writable and enumerable, but they are not configurable, which means delete will refuse to remove them. That is a deliberate difference from properties you create by plain assignment, which stay configurable.`,
              `It is worth printing the descriptor once to see it. The configurable flag is the clue that the engine treats a declared name as more permanent than an accidental one.`
            ],
            analogy: `A name painted on the shop sign cannot be peeled off with a sticker remover, while a note taped on the window can be pulled away in a second. Declarations are paint, assignments are tape.`,
            code: `const vm = require("node:vm");

vm.runInThisContext("var lanesOpen = 4;");
globalThis.lanesClosed = 2; // plain assignment

const painted = Object.getOwnPropertyDescriptor(globalThis, "lanesOpen");
const taped = Object.getOwnPropertyDescriptor(globalThis, "lanesClosed");
console.log(painted.configurable, taped.configurable);

console.log(delete globalThis.lanesOpen, delete globalThis.lanesClosed);
console.log(typeof lanesOpen, typeof lanesClosed);`,
            output: `The first line prints "false true". The second prints "false true" as well (delete refuses the var and succeeds on the assignment). The last prints "number undefined".`,
            note: `In strict mode, delete on a non-configurable property throws "TypeError: Cannot delete property 'lanesOpen' of #<Object>" instead of returning false.`
          },
          {
            heading: `2.2 let and const stay beside the global object`,
            paragraphs: [
              `Top-level let, const, and class declarations are stored in the global declarative record. They are visible to every later script and they obey the temporal dead zone, but they are not reflected as properties. One consequence: you can have a global let and a global property with the same name existing at the same time, and the let wins when you use the bare name.`,
              `Another consequence shows up when two scripts both declare the same name. Redeclaring a global let in a later script is a SyntaxError, and so is declaring a let after a var of the same name. That error message is a good signal that two files are fighting over one name.`
            ],
            analogy: `Two clubs share one hall. Each has its own locked cupboard and the hall rules say a cupboard label must be unique, so the second club cannot register a cupboard that has the same label as the first.`,
            code: `const vm = require("node:vm");

vm.runInThisContext("let seatPrice = 120;");
globalThis.seatPrice = 999;     // a property, not the let
console.log(seatPrice);          // the let wins for the bare name
console.log(globalThis.seatPrice);

try {
  vm.runInThisContext("var seatPrice = 50;");
} catch (error) {
  console.log(error.name + ": " + error.message);
}`,
            output: `Prints 120, then 999, then "SyntaxError: Identifier 'seatPrice' has already been declared".`,
            note: `Because of this collision rule, concatenating two scripts that each use top-level let for the same name can break a page that worked as separate files.`
          }
        ]
      },
      {
        heading: `3. What lives on the global object`,
        paragraphs: [
          `Open a console in any runtime and list the properties of globalThis. You will find the language's own built-ins (Object, Array, Map, Promise, JSON, Math, Intl, Symbol) plus whatever the host adds. A browser adds window-ish things such as document, location, localStorage, and fetch. Node adds process, Buffer, require-related helpers, and its own timers. The overlap between hosts is the standard library of the language, which is why Array works everywhere and document does not.`,
          `Built-in properties are defined with a specific set of flags. They are writable and configurable, but not enumerable, which is why a for...in loop over the global object does not list Array and Math. A handful of values are completely locked down: undefined, NaN, and Infinity cannot be reassigned or deleted. Knowing this explains why some strange-looking code, like assigning undefined to a variable inside a function, is harmless but pointless.`,
          `Do not read this as permission to modify the built-ins. The fact that Array is writable on globalThis is a quirk of the specification, not an invitation. Replacing globals breaks libraries that assumed they would find the real thing, and it is the usual root cause of the mysterious "works on my page, fails in the embed" bug.`
        ],
        analogy: `A new apartment comes with a kitchen, a bathroom, and a front door already installed. You can repaint the kitchen, but removing the bathroom affects every guest who visits. Built-ins are the fittings that came with the building.`,
        code: `const arrayDescriptor = Object.getOwnPropertyDescriptor(globalThis, "Array");
console.log(arrayDescriptor.writable, arrayDescriptor.enumerable, arrayDescriptor.configurable);

console.log(Object.keys(globalThis).includes("Array"));
console.log(Object.getOwnPropertyNames(globalThis).includes("Array"));

const undefinedDescriptor = Object.getOwnPropertyDescriptor(globalThis, "undefined");
console.log(undefinedDescriptor.writable, undefinedDescriptor.configurable);`,
        output: `Prints "true false true", then false, then true, then "false false".`,
        note: `Object.keys skips non-enumerable properties, so it shows only a small part of what is global. Use Object.getOwnPropertyNames when you want the full list.`,
        mistakes: [
          `Looping over the global object with for...in and assuming the built-ins will show up. They are non-enumerable and will not.`,
          `Naming a local variable the same as a built-in, like "const Map = new Map()", and getting "ReferenceError: Cannot access 'Map' before initialization".`,
          `Overwriting a host global such as fetch or console in a library and then breaking other scripts on the page that rely on the original behaviour.`
        ],
        subsections: [
          {
            heading: `3.1 Implicit globals and strict mode`,
            paragraphs: [
              `If you assign to a name that was never declared, sloppy mode does not complain. It creates a new property on the global object and moves on. The property is configurable, which is why delete can clean it up, but the damage is already done: a typo has become a program-wide variable that every script can see and overwrite.`,
              `Strict mode closes that hole. The same assignment throws a ReferenceError right at the typo. Classes, modules, and anything after a "use strict" directive are strict automatically, so in modern code you rarely create implicit globals by accident anymore. Legacy scripts are where this still bites.`
            ],
            analogy: `A sloppy waiter writes a mistaken order on a napkin and leaves it on the counter, where the kitchen will treat it as a real order. A strict waiter refuses to take an order for a dish that is not on the menu.`,
            code: `function sloppyCheckout() {
  totalDue = 40; // forgot const, creates a global
}
function strictCheckout() {
  "use strict";
  amountOwed = 40;
}

sloppyCheckout();
console.log(globalThis.totalDue);

try {
  strictCheckout();
} catch (error) {
  console.log(error.name + ": " + error.message);
}`,
            output: `Prints 40, then "ReferenceError: amountOwed is not defined".`,
            note: `Linters flag implicit globals through the no-undef and no-global-assign rules. Turn them on and this class of bug disappears.`
          },
          {
            heading: `3.2 Values you cannot overwrite`,
            paragraphs: [
              `Three global properties are read-only and non-configurable: undefined, NaN, and Infinity. Assigning to them does nothing in sloppy mode and throws a TypeError in strict mode. That is why you can safely write "value === undefined" without wondering whether someone replaced undefined with something else, a worry that was real in ancient browsers.`,
              `Notice the carve-out, though. Inside a function you are free to create a local variable called undefined, because it is just a local name. That shadows the global one and is a classic way to produce confusing bugs. It is allowed by the grammar but never useful.`
            ],
            analogy: `The wall clock in a station is bolted to the wall; passengers can read it but not set it. If a passenger carries their own watch, that watch can say anything, but the station clock is unaffected.`,
            code: `"use strict";

try {
  undefined = 5;
} catch (error) {
  console.log(error.name + ": " + error.message);
}

function shadowing() {
  const NaN = "not a number"; // local binding, legal but confusing
  return NaN;
}
console.log(shadowing());
console.log(Number.isNaN(NaN));`,
            output: `Prints "TypeError: Cannot assign to read only property 'undefined' of object '#<Object>'", then "not a number", then true.`,
            note: `If your code gets "Cannot assign to read only property", check strict mode first: sloppy mode swallows the same assignment silently.`
          }
        ]
      },
      {
        heading: `4. Feature detection and polyfills`,
        paragraphs: [
          `Code that runs in several environments has to ask what exists before using it. The question is "does this name exist, and is it the right kind of thing?" Because built-ins and host APIs are properties of the global object, the answer lives there. Feature detection means probing the global object (or a prototype) at run time instead of guessing from the browser's user agent string, which lies often and ages badly.`,
          `A reference to an undeclared name throws, so a plain "if (fetch)" fails with a ReferenceError in an environment that lacks fetch. The typeof operator is special: it returns the string "undefined" for undeclared names without throwing. That is why the idiom typeof thing !== "undefined" appears everywhere. For properties of an object you already have, an in check or an optional chain works too.`,
          `A polyfill is the follow-up step. It says: if this feature is missing, supply an implementation that behaves like the standard one, and otherwise do nothing. The guard is the critical part. A polyfill that overwrites a working native implementation is worse than no polyfill, because the native version is faster and more correct.`
        ],
        analogy: `Before inviting friends for a barbecue you check whether the garden has a grill. If it does, you use it. If not, you borrow a portable one. You never bring the portable grill when the built-in one is already glowing.`,
        code: `const featureReport = {
  fetch: typeof fetch === "function",
  structuredClone: typeof structuredClone === "function",
  arrayAt: typeof Array.prototype.at === "function",
  document: typeof document !== "undefined",
  localTimers: typeof setTimeout === "function"
};
console.log(JSON.stringify(featureReport));`,
        output: `In Node 20 this prints {"fetch":true,"structuredClone":true,"arrayAt":true,"document":false,"localTimers":true}.`,
        note: `Detect the feature you need, not the product. "Is this Safari?" is a bad question. "Does Array.prototype.at exist?" is the right one.`,
        mistakes: [
          `Writing "if (Intl.Segmenter)" without checking that Intl exists first, and getting "TypeError: Cannot read properties of undefined (reading 'Segmenter')" in a very limited runtime.`,
          `Detecting a feature by browser name or version. The detection goes stale the moment another browser adds the feature.`,
          `Polyfilling without a guard so your version replaces a faster native one on every modern device.`
        ],
        subsections: [
          {
            heading: `4.1 Checking a name that might not exist`,
            paragraphs: [
              `The safe check for an identifier is typeof. It never throws, even for names that were never declared anywhere. It tells you only the type, so combine it with a comparison when you care about more than existence, for example typeof fetch === "function" to be sure the thing is callable.`,
              `The direct reference, by contrast, throws a ReferenceError for an undeclared name. That error message is worth recognising in logs: "ReferenceError: fetch is not defined" means the code ran in a place without that global.`
            ],
            analogy: `Asking "is there a lift in this building?" is safe. Pressing a lift button that does not exist is the thing that fails.`,
            code: `console.log(typeof weatherSdk);          // safe, no error

try {
  weatherSdk.start();                    // direct use of an undeclared name
} catch (error) {
  console.log(error.name + ": " + error.message);
}

const sdk = typeof weatherSdk !== "undefined" ? weatherSdk : null;
console.log(sdk);`,
            output: `Prints undefined, then "ReferenceError: weatherSdk is not defined", then null.`,
            note: `A name that exists but holds undefined and a name that does not exist both give typeof "undefined". Use "in globalThis" when the difference matters.`
          },
          {
            heading: `4.2 Writing a guarded polyfill`,
            paragraphs: [
              `A guarded polyfill checks first, then installs the fallback with defineProperty so the new method is non-enumerable like the native ones. That detail prevents your polyfill from showing up in for...in loops over arrays, which would be a nasty side effect.`,
              `To see the guard doing its job on a machine that already has the feature, you can temporarily remove the native method, run your polyfill, test it, and put the original back. Do that only in a demonstration or a test, never in production code.`
            ],
            analogy: `A spare tyre stays in the boot until the day you need it. The polyfill is the spare: installed only when the original is missing, and stored out of sight.`,
            code: `const nativeAt = Array.prototype.at;
delete Array.prototype.at;          // simulate an old engine

if (!Array.prototype.at) {
  Object.defineProperty(Array.prototype, "at", {
    value(index) {
      const position = index < 0 ? this.length + index : index;
      return this[position];
    },
    writable: true,
    configurable: true
  });
}

const queue = ["Asha", "Ben", "Chitra"];
console.log(queue.at(-1), queue.at(0));
console.log(Object.keys(queue));

Array.prototype.at = nativeAt;      // restore the native version`,
            output: `Prints "Chitra Asha" and then [ '0', '1', '2' ]. No "at" key leaks into the array's enumerable keys.`,
            note: `This sketch ignores edge cases the real spec handles, such as non-integer indexes. For production, use a vetted polyfill package rather than your own.`
          }
        ]
      },
      {
        heading: `5. Scripts, modules, and Node files`,
        paragraphs: [
          `Everything so far applied to classic scripts. ES modules and Node files change the rules because they run inside their own scope. At the top of a module file, var, let, const, and function create names private to that module. Nothing is attached to the global object, and this at the top level is undefined. That isolation is the main reason modules exist: two files can use the same name without fighting.`,
          `Node's older CommonJS format behaves similarly, even though it is not a module in the ES sense. Node wraps each file in a function, so top-level declarations are local to the file, and this at the top level equals module.exports. The result: a top-level var in a Node file never shows up on globalThis, which surprises browser developers who expect it to.`,
          `You can still reach the shared global object from inside any module through globalThis. Use that sparingly. A shared namespace on the global object is sometimes the right answer, for example for a feature flag registry or a test hook, but then you should own exactly one well-named property rather than scattering many.`
        ],
        analogy: `A shopping mall has common corridors (the global scope) and individual shops (modules). Each shop arranges its shelves however it likes, and the shop next door cannot see them. Anything dropped in the corridor is visible to every shop.`,
        code: `// A normal CommonJS Node file
var branchName = "Downtown";
let openingHour = 9;

console.log(globalThis.branchName);
console.log(globalThis.openingHour);
console.log(this === module.exports);
console.log(typeof module, typeof exports);`,
        output: `Prints undefined, undefined, true, and "object object". In a classic browser script the first line would print "Downtown".`,
        note: `Inside a function in a module, this still depends on how the function is called. The "this is undefined" rule only describes the top level of ES module files.`,
        mistakes: [
          `Moving a browser script into Node and expecting top-level var names to be globals. They are file-local, so other files see "ReferenceError: branchName is not defined".`,
          `Using top-level this in an ES module and getting "TypeError: Cannot read properties of undefined", because it is undefined there.`,
          `Treating globalThis as a free storage area and stuffing a dozen properties into it from different modules.`
        ],
        subsections: [
          {
            heading: `5.1 Module scope versus script scope`,
            paragraphs: [
              `A script tag with type="module" and any file loaded with import creates a fresh scope. Top-level declarations stay inside. If another file needs the value, you export it and import it explicitly. This makes the dependency visible in the code, instead of hiding it in a global variable that two files happen to agree on.`,
              `Modules are always strict mode. That means an implicit global from a typo throws an error right away, a nice side benefit when you migrate old scripts to modules.`
            ],
            analogy: `Each classroom has its own whiteboard. What the maths teacher writes does not appear in the history room. To share a result, the teacher has to hand over a printed sheet, which is the export.`,
            code: `// Imagine this is cart-total.mjs, loaded as an ES module
const taxRate = 0.18;
export const withTax = (amount) => amount * (1 + taxRate);

console.log(typeof globalThis.taxRate);
console.log(this);
console.log(withTax(100).toFixed(2));`,
            output: `Prints undefined, then undefined, then 118.00. Run it as a .mjs file with node; a normal CommonJS file would reject the export keyword.`,
            note: `Because modules are strict, "use strict" at the top of an ES module is redundant and a linter will usually say so.`
          },
          {
            heading: `5.2 Sharing state on purpose, through one namespace`,
            paragraphs: [
              `Sometimes a global really is the right tool: a flag read by many scripts, a debug hook for devtools, or a shared registry that survives a hot-reloaded module. When that is the case, create a single property with a name unlikely to clash, initialise it with the nullish assignment operator so repeated loads do not reset it, and put everything underneath.`,
              `Prefixing the name and keeping one property per feature prevents two libraries from stepping on each other. It also makes cleanup in tests easy: delete one property and the state is gone.`
            ],
            analogy: `A shared office has one notice board. Rather than everyone pinning loose papers on it, each team gets one labelled folder. The board stays tidy and one team cannot accidentally throw out another's notes.`,
            code: `const registry = (globalThis.__libraryDesk ??= { loans: 0 });
registry.loans += 1;

const again = (globalThis.__libraryDesk ??= { loans: 0 });
again.loans += 1;

console.log(registry === again, registry.loans);
console.log(Object.keys(globalThis.__libraryDesk));
delete globalThis.__libraryDesk;
console.log(typeof globalThis.__libraryDesk);`,
            output: `Prints "true 2", then [ 'loans' ], then undefined.`,
            note: `The ??= operator only assigns when the left side is null or undefined, which is exactly the "create once" behaviour you want here.`
          }
        ]
      }
    ],
    challenge: `Write a function called describeHost that returns an object with three fields: the environment name ("browser", "worker", "node", or "unknown"), a boolean saying whether structuredClone is available, and a boolean saying whether the global object has an own property called Array. It must not throw in any environment, including one that has no window, document, or process at all.`,
    solution: `const describeHost = () => {
  let environment = "unknown";
  if (typeof window !== "undefined" && typeof document !== "undefined") {
    environment = "browser";
  } else if (typeof WorkerGlobalScope !== "undefined") {
    environment = "worker";
  } else if (typeof process !== "undefined" && process.versions && process.versions.node) {
    environment = "node";
  }
  return {
    environment,
    hasStructuredClone: typeof structuredClone === "function",
    hasArray: Object.getOwnPropertyNames(globalThis).includes("Array")
  };
};

console.log(describeHost());
// { environment: 'node', hasStructuredClone: true, hasArray: true }`,
    miniProject: {
      title: `Shop registry with environment detection`,
      description: [
        `This small utility starts by detecting where it is running without ever touching an undeclared name directly. It then creates one namespaced registry on the global object, guarded so loading twice does not reset it, and adds a read-only version constant through defineProperty so no other script can overwrite it.`,
        `Finally it checks two features, polyfills the one that is missing in a simulated old engine, and prints a status report. It combines the portable global name, the typeof guard, the difference between declared and assigned globals, and a guarded polyfill.`
      ],
      code: `const detectEnvironment = () => {
  if (typeof window !== "undefined" && typeof document !== "undefined") return "browser";
  if (typeof WorkerGlobalScope !== "undefined") return "worker";
  if (typeof process !== "undefined" && process.versions?.node) return "node";
  return "unknown";
};

const shop = (globalThis.__shopRegistry ??= { env: detectEnvironment(), flags: new Map() });
Object.defineProperty(globalThis, "SHOP_VERSION", {
  value: "2.4.0", writable: false, enumerable: false, configurable: false
});

shop.flags.set("newCheckout", true);
globalThis.SHOP_VERSION = "9.9.9"; // ignored in sloppy mode

const savedAt = Array.prototype.at;
delete Array.prototype.at; // pretend this engine is old
if (!Array.prototype.at) {
  Object.defineProperty(Array.prototype, "at", {
    value(i) { return this[i < 0 ? this.length + i : i]; },
    writable: true, configurable: true
  });
}

const cart = ["tea", "sugar", "rice"];
console.log("env:", shop.env);
console.log("version:", SHOP_VERSION);
console.log("flag:", shop.flags.get("newCheckout"));
console.log("last item:", cart.at(-1));
Array.prototype.at = savedAt;`,
      output: `Prints "env: node", "version: 2.4.0", "flag: true", and "last item: rice". The attempt to change SHOP_VERSION is silently ignored because the property is read-only.`
    },
    commonMistakes: [
      `Using window or global directly in code that needs to run in more than one runtime, instead of globalThis.`,
      `Expecting top-level let and const to appear as properties of the global object. Only var and function declarations in a classic script do that.`,
      `Forgetting a declaration keyword and creating an implicit global in sloppy mode. The bug appears far away when another script reads the same name.`,
      `Calling a possibly missing global directly instead of probing it with typeof, which throws a ReferenceError.`,
      `Overwriting built-ins or host APIs from a library, so every other script on the page changes behaviour.`,
      `Installing a polyfill without checking whether the native feature already exists.`,
      `Sprinkling many unrelated properties on the global object instead of owning a single namespaced one.`
    ],
    bestPractices: [
      `Use globalThis in portable code and the specific name (window, self, global) only when the code is truly environment-specific.`,
      `Prefer modules. Their private scope removes most accidental globals before they exist.`,
      `Add "use strict" to any classic script or turn on a linter rule against implicit globals.`,
      `Detect features with typeof or in, never from the user agent string.`,
      `Guard every polyfill and define it with defineProperty so it is non-enumerable.`,
      `When a global is truly needed, create one prefixed property with ??= and keep all state under it.`,
      `Use const and let at the top level of classic scripts so you do not attach properties to window by accident.`
    ],
    prerequisites: [
      `You should be comfortable declaring variables with var, let, and const and know that functions are values you can call.`,
      `A rough idea of what strict mode does, and what a property descriptor is, will help with a few examples.`,
      `Having used the browser console or run a file with node is enough to try every snippet here.`
    ],
    summary: [
      `The global object holds built-ins and host features, and globalThis is the one name that reaches it in every modern runtime.`,
      `At the top level of a classic script, var and function declarations become non-configurable properties of the global object. let, const, and class do not.`,
      `Top-level let and const are still visible to every later script, and redeclaring them throws "Identifier ... has already been declared".`,
      `Assigning to an undeclared name creates a global in sloppy mode and throws a ReferenceError in strict mode.`,
      `undefined, NaN, and Infinity are read-only properties of the global object, and built-ins are writable but not enumerable.`,
      `typeof is the safe way to probe a name that may not exist. Polyfills must be guarded and installed with defineProperty.`,
      `ES modules and Node files have their own top-level scope, so their var declarations never reach globalThis.`
    ],
    reviewQuestions: [
      {
        question: `What does globalThis solve?`,
        answer: `Different runtimes name the global object differently: window in browsers, self in workers, global in Node. globalThis, added in ES2020, is a single standard name that refers to the global object in all of them, so portable code no longer needs a chain of environment checks.`
      },
      {
        question: `Why does a top-level var appear on window in a classic script but a top-level let does not?`,
        answer: `var and function declarations are created as properties of the global object for backward compatibility. let, const, and class declarations go into a separate global declarative record so that new code cannot collide with existing window properties. They are still visible by bare name, just not as properties.`,
        code: `// classic browser script
var a = 1;
let b = 2;
console.log(window.a, window.b); // 1 undefined`
      },
      {
        question: `How do you safely check whether a global exists?`,
        answer: `Use the typeof operator, which returns "undefined" for undeclared names rather than throwing. A direct reference to an undeclared name throws a ReferenceError. Combine typeof with a comparison, such as typeof fetch === "function", when you also want to know it is callable.`
      },
      {
        question: `What is the difference between an implicit global and a declared global?`,
        answer: `An implicit global is created by assigning to an undeclared name in sloppy mode. It is configurable, so delete can remove it. A declared global from var or function is non-configurable. In strict mode the implicit case throws a ReferenceError instead of creating anything.`
      }
    ],
    faq: [
      {
        question: `What is globalThis in JavaScript?`,
        answer: `It is a standard property that always refers to the global object of the current environment. In browsers that object is window, in workers it is self, and in Node it is global. Use it for code meant to run everywhere.`
      },
      {
        question: `Is window the same as globalThis in the browser?`,
        answer: `On the main thread, yes, they refer to the same object. window exists only on the main thread, while globalThis also works inside workers and Node, which is why it is the better choice for shared code.`,
        code: `console.log(window === globalThis); // true in a browser main thread`
      },
      {
        question: `Why is let not a property of window?`,
        answer: `The language kept let and const out of the global object on purpose, to avoid name collisions with the hundreds of built-in browser properties. They live in a global lexical scope that is next to the global object, not on it.`
      },
      {
        question: `Does Node have a window object?`,
        answer: `No. Node's global object is called global, and it does not include browser-only APIs such as document or localStorage. Use globalThis or typeof checks when the same file must run in both places.`
      }
    ],
    furtherReading: [
      { label: `MDN: globalThis`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/globalThis` },
      { label: `MDN: Strict mode`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Strict_mode` },
      { label: `MDN: typeof operator`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/typeof` },
      { label: `Node.js: Global objects`, url: `https://nodejs.org/api/globals.html` }
    ],
    related: [
      { label: `Variable scope and closures`, path: `/javascript/v1/advanced-working/variable-scope` },
      { label: `Function object and NFE`, path: `/javascript/v1/advanced-working/function-object` },
      { label: `The new Function syntax`, path: `/javascript/v1/advanced-working/new-function` },
      { label: `Variables`, path: `/javascript/v1/fundamentals/variables` }
    ],
    metaTitle: `JavaScript Global Object and globalThis | Learnbyte`,
    metaDescription: `Understand the JavaScript global object: globalThis vs window and global, var vs let at top level, feature detection, polyfills, and module scope.`,
    keywords: [`javascript global object`, `globalThis`, `window vs global`, `var vs let global scope`, `feature detection`, `polyfill`, `strict mode`],
    level: `intermediate`,
    readTime: 16
  },
  'function-object': {
    title: `JavaScript Function Object: name, length, Properties, and Named Function Expressions`,
    subtitle: `See functions the way the engine does, as ordinary objects with their own properties, and use that to write sturdier recursion and smarter helpers.`,
    introduction: [
      `A function in JavaScript is not just a block of code with a label. It is a value, and more precisely, an object. That is why you can put a function in an array, hand it to another function, and even hang a property on it. Once you accept that the JavaScript function object is a real object, a lot of odd features start to make sense: why every function has a name, why it reports a length, and why a function expression can carry its own private name.`,
      `The practical problems are easy to hit. A callback shows up as an empty string in a stack trace and you cannot tell which one failed. A recursive function breaks the day somebody reassigns the variable that held it. A helper needs to remember how many times it ran, and you are not sure where to store that number.`,
      `This lesson walks through those pieces in order. First the idea that functions are objects, then the name property, then length, then custom properties on functions, and finally the named function expression, usually shortened to NFE, which gives a function a reliable name to call itself by.`
    ],
    sections: [
      {
        heading: `1. Functions are objects`,
        paragraphs: [
          `Run typeof on a function and you get "function", which looks like a separate type. It is really a special kind of object: one that can be called. Under the hood the engine stores your code, the scope it was created in, and a handful of internal slots, and it wraps all that in an object with properties and a prototype chain. A function you write is an instance of Function, which in turn inherits from Object.`,
          `That has direct consequences. You can read and write properties on any function. You can compare two functions by identity, and two functions with identical source are different objects. You can store them in Maps and arrays and return them from other functions. The word the language specification uses for this is first-class: a function gets the same rights as any other value.`,
          `One thing a function does not get for free is its own storage that is safe from the outside. Anything you attach is a normal public property. Later sections show when that is useful and when a closure is the better choice.`
        ],
        analogy: `A remote control is a physical object you can pick up, label with a sticky note, lend to a friend, or drop in a drawer with other remotes. It also does something when you press a button. A function is both the thing you can hold and the thing that acts.`,
        code: `function renewLoan(bookId) {
  return "renewed " + bookId;
}

console.log(typeof renewLoan);
console.log(renewLoan instanceof Object);

renewLoan.lastRunBy = "desk-2";
console.log(renewLoan.lastRunBy, Object.keys(renewLoan));
console.log(Object.getPrototypeOf(renewLoan) === Function.prototype);`,
        output: `Prints function, then true, then "desk-2 [ 'lastRunBy' ]", then true.`,
        note: `typeof null is "object" and typeof a function is "function", but a function is still an object. Use "instanceof Object" or typeof checks together when you need to be strict.`,
        mistakes: [
          `Thinking you cannot add properties to a function and writing a wrapper object to hold state that could simply have lived on the function.`,
          `Comparing two functions with == or === expecting source equality. "(() => 1) === (() => 1)" is false because each expression creates a new object.`,
          `Assuming typeof returning "function" means functions are a primitive type. They are objects, and they can be mutated.`
        ],
        subsections: [
          {
            heading: `1.1 Functions as values you can store and pass around`,
            paragraphs: [
              `Because a function is a value, you can keep a set of them in a plain object and pick one at run time. That structure is called a dispatch table, and it replaces long if-else chains. The key is the command name, the value is the function to run.`,
              `This is also the foundation of callbacks and higher-order functions. When you write array.map(fn) you are passing a function object to another function, and that function decides when to call it.`
            ],
            analogy: `A restaurant menu pointing to kitchen stations: you say "pasta", and the host sends you to the pasta station. The menu does not cook anything, it just maps names to workers.`,
            code: `const deskCommands = {
  checkOut: (title) => "lent " + title,
  returnBook: (title) => "received " + title,
  reserve: (title) => "reserved " + title
};

const run = (command, title) => {
  const action = deskCommands[command];
  return action ? action(title) : "unknown command: " + command;
};

console.log(run("checkOut", "Dune"));
console.log(run("reserve", "Emma"));
console.log(run("sell", "Ulysses"));`,
            output: `Prints "lent Dune", "reserved Emma", and "unknown command: sell".`,
            note: `Looking up an arbitrary key on a plain object can hit inherited names such as toString. Use Object.hasOwn or a Map when the key comes from user input.`
          },
          {
            heading: `1.2 What a function inherits and what it owns`,
            paragraphs: [
              `Every function inherits call, apply, bind, and toString from Function.prototype. It also owns a few properties of its own, created when the function is defined. Which ones depends on the kind of function: a classic function declaration gets length, name, and prototype, because it can be used with new. An arrow function gets only length and name since it cannot be a constructor.`,
              `Seeing the list is the quickest way to stop guessing. In V8, classic sloppy-mode functions also carry the legacy properties arguments and caller, which are an old feature you should not use.`
            ],
            analogy: `A new car comes with factory badges (model, number of seats) stamped on it, plus a standard set of controls every car of that type shares. The badges are the function's own properties, the controls are inherited.`,
            code: `function classicFine(days) { return days * 2; }
const arrowFine = (days) => days * 2;

console.log(Object.getOwnPropertyNames(classicFine));
console.log(Object.getOwnPropertyNames(arrowFine));
console.log(classicFine.hasOwnProperty("call"), typeof classicFine.call);
console.log(arrowFine.toString());`,
            output: `Prints [ 'length', 'name', 'arguments', 'caller', 'prototype' ], then [ 'length', 'name' ], then "false function", then the source text "(days) => days * 2".`,
            note: `toString on a function returns its exact source text in modern engines, including comments and whitespace. Do not rely on its format for logic.`
          }
        ]
      },
      {
        heading: `2. The name property`,
        paragraphs: [
          `Every function has a name property, a string that identifies it. Developer tools use it in stack traces and profiler output, and error messages use it when they say "x is not a function". The value comes from the syntax around the function: the identifier in a declaration, the variable it is assigned to, or the key in an object literal. If nothing gives it a name, it is an empty string.`,
          `The engine does the inference when it creates the function, not when you read the property. Assigning an anonymous function to a variable with const, let, or var triggers the inference. Assigning it to a property of an existing object after the fact does not. That small detail explains many unnamed frames in stack traces.`,
          `The property is read-only for plain assignment, but configurable, so Object.defineProperty can change it. Changing a name is mostly useful for tooling, such as a wrapper that wants to look like the function it wraps.`
        ],
        analogy: `A conference badge gets its name from the registration form. If you walk in without registering, the badge says "Guest". The name property is that badge, filled in from whatever the code gave the function at creation.`,
        code: `function checkout() {}
const refund = function () {};
const exchange = () => {};
const till = {
  open() {},
  close: function () {},
  audit: () => {}
};

console.log(checkout.name, refund.name, exchange.name);
console.log(till.open.name, till.close.name, till.audit.name);
console.log(JSON.stringify((function () {}).name));`,
        output: `Prints "checkout refund exchange", then "open close audit", then "" (an empty string).`,
        note: `Class declarations are functions too, and class Ledger {} gives Ledger.name === "Ledger".`,
        mistakes: [
          `Relying on fn.name in minified code. Minifiers rename functions, so the name may be "a" in production.`,
          `Writing fn.name = "newName" and expecting a change. The assignment is silently ignored in sloppy mode and throws "TypeError: Cannot assign to read only property 'name' of function" in strict mode.`,
          `Assuming an anonymous callback inside map or then has a name. It is the empty string, which makes stack traces hard to read.`
        ],
        subsections: [
          {
            heading: `2.1 How the engine infers a name`,
            paragraphs: [
              `The rules cover more cases than you might expect. A variable assignment gives the function the variable's name, even when the assignment happens later and not at the declaration. A default parameter value gets the parameter's name. An object literal key names the function stored under it.`,
              `The gaps matter as well. Assigning to a property of an existing object with a dot, such as registry.save = function () {}, does not infer a name. Passing an anonymous function straight into a call, such as setTimeout(function () {}, 10), gives it none either.`
            ],
            analogy: `A new hire takes the job title printed on the offer letter. If the letter is just handed to them at the door with no title, they start with no label until someone names them.`,
            code: `let handler;
handler = function () {};           // assigned to a variable, named

const registry = {};
registry.save = function () {};     // property assignment, not named

function withDefault(onDone = () => {}) {
  return onDone.name;
}

console.log(handler.name);
console.log(JSON.stringify(registry.save.name));
console.log(withDefault());`,
            output: `Prints "handler", then "" (an empty string), then "onDone".`,
            note: `If a name matters for debugging, give the function an explicit name, either with a declaration or an NFE as shown in section 5.`
          },
          {
            heading: `2.2 Special names and renaming a function`,
            paragraphs: [
              `Several kinds of functions get names with a prefix. A bound function is called "bound " plus the original name. A getter is "get " plus the key, and symbol-keyed methods show the symbol's description in square brackets. A function built with new Function is always called "anonymous".`,
              `If you need a different name, define it through Object.defineProperty. A wrapper that records metrics might do this so its own name reads like the function it wraps. That is cosmetic, and nothing else in the language uses the value.`
            ],
            analogy: `A rental car has the rental company's sticker over the manufacturer badge: "Fleet Car 12". The car itself is unchanged, only the label is different.`,
            code: `function applyDiscount(price) { return price * 0.9; }
const bound = applyDiscount.bind(null);

const shelf = {
  get total() { return 10; },
  [Symbol.iterator]() {}
};
const getter = Object.getOwnPropertyDescriptor(shelf, "total").get;

console.log(bound.name, getter.name, shelf[Symbol.iterator].name);

Object.defineProperty(applyDiscount, "name", { value: "applyDiscount_v2" });
console.log(applyDiscount.name);`,
            output: `Prints "bound applyDiscount get total [Symbol.iterator]" and then "applyDiscount_v2".`,
            note: `defineProperty works on name because the property is configurable. Plain assignment fails because it is not writable.`
          }
        ]
      },
      {
        heading: `3. The length property`,
        paragraphs: [
          `The length property tells you how many parameters a function declares before the first default or rest parameter. It is a snapshot of the function's signature, readable at run time without calling the function. That is why libraries use it to decide how to treat a callback: a handler that declares two parameters is probably expecting (error, result), a handler that declares one is probably just a value.`,
          `Do not confuse it with the number of arguments a call actually receives. That is arguments.length or the length of a rest array, and it changes on every call. The function object's length is fixed when the function is created. It is also not the same as an array length, even though the name is shared.`,
          `Because default and rest parameters stop the count, length can be smaller than you expect. This is intended: a parameter with a default is optional, so it is not part of the required arity.`
        ],
        analogy: `A form with five fields where two are marked "optional" has three required fields. The length is the number of fields you must fill in to submit, not the number a clerk might happen to read out.`,
        code: `function pay(amount, currency, note) {}
function payDefault(amount, currency = "INR", note) {}
function payRest(amount, ...extras) {}
const arrowTwo = (a, b) => {};

console.log(pay.length, payDefault.length, payRest.length, arrowTwo.length);`,
        output: `Prints "3 1 1 2".`,
        note: `A default value stops the count even if later parameters have none, as payDefault shows: note comes after the default and is still not counted.`,
        mistakes: [
          `Using fn.length inside the function to count the arguments of the current call. Use rest parameters or arguments.length instead.`,
          `Expecting destructured parameters to count by variable. A pattern such as ({ a, b }) counts as a single parameter.`,
          `Using length to pick behaviour for callbacks and then switching to default values, which silently changes the result.`
        ],
        subsections: [
          {
            heading: `3.1 What length ignores`,
            paragraphs: [
              `The count stops at the first parameter that has a default value or is a rest parameter. Everything from that point on is ignored, including ordinary parameters that follow. A destructuring pattern counts as one parameter no matter how many names it unpacks.`,
              `Knowing this prevents a quiet mistake in utilities such as curry, which compare the number of supplied arguments to length. A function that uses defaults for optional values has a smaller length than its full signature, so curry will fire earlier than you expect.`
            ],
            analogy: `A tour guide counts only the people who have bought a ticket. Guests who are on a free pass are still on the bus but not in the headcount for the paid tour.`,
            code: `function shipOrder({ street, city }, [weightKg], speed = "standard", ...tags) {}
function mixed(a, b = 2, c) {}

console.log(shipOrder.length);
console.log(mixed.length);
console.log(((...all) => all.length).length);`,
            output: `Prints 2, then 1, then 0.`,
            note: `If you want a function whose length covers every named parameter, avoid default values and use an options object plus an explicit check.`
          },
          {
            heading: `3.2 Using length to build a curry helper`,
            paragraphs: [
              `Currying turns a function of several arguments into a chain of single-step calls. To know when it has enough arguments, the helper compares how many it has collected so far to the original function's length. Once it has that many, it calls the original.`,
              `The helper below also uses a named function expression, so the inner function can call itself by name. That detail is explained in section 5.`
            ],
            analogy: `A cashier waits until all three items of a combo are on the tray before ringing it up. The combo's length is the number of items needed to complete the order.`,
            code: `const curry = (fn) =>
  function collect(...seen) {
    return seen.length >= fn.length
      ? fn(...seen)
      : (...more) => collect(...seen, ...more);
  };

const shippingCost = (weightKg, distanceKm, ratePerKm) =>
  weightKg * distanceKm * ratePerKm;

const price = curry(shippingCost);
console.log(price(2)(10)(3));
console.log(price(2, 10)(3));
console.log(price(2, 10, 3));`,
            output: `Prints 60 three times.`,
            note: `A function with default parameters has a shorter length, so a curry like this would call it early. Check length before you rely on it.`
          }
        ]
      },
      {
        heading: `4. Custom properties on functions`,
        paragraphs: [
          `Because a function is an object, you can attach your own properties to it. The most common reason is to keep a small piece of state next to the function that uses it: a call counter, a cache, a configuration default. The state lives as long as the function does, and you can read it from outside without calling anything.`,
          `This looks tempting and it is often fine, but it is different from a closure variable. A property is public and mutable, any code with a reference to the function can change it. A closure variable is private. If correctness depends on the value not being tampered with, use a closure. If you also want the value to be inspectable, say for debugging or tests, a property is easier.`,
          `You can also read the properties in a generic way. Utility code can check for a flag such as fn.deprecated or fn.cache without knowing anything else about the function. Frameworks use that trick for markers, for example to flag a function as a test hook.`
        ],
        analogy: `A bus ticket machine prints a running count of tickets on a small display. The count belongs to that machine and anyone near it can read it, but a locked service panel would keep it private. The display is the custom property, the locked panel is the closure.`,
        code: `function issueTicket() {
  issueTicket.count += 1;
  return "T-" + String(issueTicket.count).padStart(3, "0");
}
issueTicket.count = 0;

console.log(issueTicket(), issueTicket());
console.log(issueTicket.count);
console.log(Object.keys(issueTicket));`,
        output: `Prints "T-001 T-002", then 2, then [ 'count' ].`,
        note: `The function must be called after the property is initialised. Calling issueTicket before "issueTicket.count = 0" runs would produce NaN.`,
        mistakes: [
          `Forgetting to initialise the property before the first call, which gives NaN for counters or "TypeError: Cannot read properties of undefined" for caches.`,
          `Using a property for data that must not be changed from outside, such as a secret token, because any code with the function can read it.`,
          `Adding properties to a shared library function. Two modules that both add "cache" will overwrite each other.`
        ],
        subsections: [
          {
            heading: `4.1 A memoization cache stored on the function`,
            paragraphs: [
              `Memoization stores the result of an expensive call so the next call with the same input is instant. Keeping the cache as a property on the function keeps the lookup next to the logic and lets tests inspect it. A Map is a good container because its keys can be any value.`,
              `Initialise the cache lazily with the nullish assignment operator so the first call creates it and later calls reuse it. That keeps the function self-contained, with no setup line outside it.`
            ],
            analogy: `A tailor who writes a customer's measurements on a card in the drawer and looks at the card next time, instead of measuring again.`,
            code: `function priceWithTax(basePrice) {
  priceWithTax.cache ??= new Map();
  if (priceWithTax.cache.has(basePrice)) {
    priceWithTax.hits += 1;
    return priceWithTax.cache.get(basePrice);
  }
  const result = Math.round(basePrice * 1.18 * 100) / 100;
  priceWithTax.cache.set(basePrice, result);
  return result;
}
priceWithTax.hits = 0;

console.log(priceWithTax(250), priceWithTax(250), priceWithTax(99.5));
console.log("hits:", priceWithTax.hits, "stored:", priceWithTax.cache.size);`,
            output: `Prints "295 295 117.41" and then "hits: 1 stored: 2".`,
            note: `A cache that only grows will eventually use a lot of memory. Cap its size or use a WeakMap for object keys when the data can come and go.`
          },
          {
            heading: `4.2 Property versus closure: who can change it`,
            paragraphs: [
              `A closure variable cannot be reached from outside the function that created it. A property can. The difference shows up as soon as other code starts poking at the state. With the property version, one stray assignment resets the counter. With the closure version, there is nothing to assign to.`,
              `Choose based on who needs to see the value. Internal bookkeeping that must stay correct belongs in a closure. Diagnostic data you want to read from tests or devtools can live on the function. Some code does both: a closure for the truth and a getter property for read-only access.`
            ],
            analogy: `A bank teller keeps the cash drawer behind the counter. Customers see a screen showing the balance but cannot reach the drawer. The screen is a getter, the drawer is the closure.`,
            code: `function makeVisitorDesk() {
  let visitors = 0;                    // private, in the closure
  const desk = () => ++visitors;
  Object.defineProperty(desk, "total", { get: () => visitors });
  return desk;
}

const frontDesk = makeVisitorDesk();
frontDesk(); frontDesk();

frontDesk.total = 0;                   // read-only getter, assignment ignored
console.log(frontDesk.total);

function publicDesk() { return ++publicDesk.visitors; }
publicDesk.visitors = 0;
publicDesk(); publicDesk();
publicDesk.visitors = 0;               // anyone can reset it
console.log(publicDesk.visitors);`,
            output: `Prints 2 for the closure version (the assignment is ignored) and 0 for the public property.`,
            note: `In strict mode the assignment to a getter-only property throws "TypeError: Cannot set property total of ... which has only a getter".`
          }
        ]
      },
      {
        heading: `5. Named function expressions (NFE)`,
        paragraphs: [
          `A function expression is a function created inside an expression, usually assigned to a variable. It can be anonymous, or it can carry a name after the keyword function. That second form is called a named function expression, or NFE. The name is not a variable in the surrounding scope. It exists only inside the function body, where it refers to the function itself.`,
          `That sounds like a small thing, but it removes a real weak spot. A function that calls itself by an outer variable name relies on that variable keeping its value. If another piece of code reassigns the variable, or the function is passed elsewhere and the original name is cleared, the recursive call breaks. A name that belongs to the function and cannot be reassigned from outside removes the dependency.`,
          `The NFE name also becomes the function's name property, taking precedence over the variable name, and it is the label you see in stack traces. For anonymous callbacks, adding a name costs nothing and makes debugging far easier.`
        ],
        analogy: `A person always knows their own name, even if somebody rewrites the nameplate on their office door. The inner NFE name is the person's own name for themselves, while the outer variable is only the nameplate.`,
        code: `const factorial = function inner(n) {
  return n <= 1 ? 1 : n * inner(n - 1);
};

console.log(factorial(5));
console.log(factorial.name);
console.log(typeof inner);`,
        output: `Prints 120, then inner, then undefined. The name inner works inside the function and does not exist outside it.`,
        note: `A function declaration such as "function inner() {}" is not an NFE because it adds the name to the surrounding scope. NFE only applies to expressions.`,
        mistakes: [
          `Calling the NFE name from outside the function and getting "ReferenceError: inner is not defined".`,
          `Expecting the NFE to be a separate declaration. It does not add anything to the outer scope.`,
          `Leaving anonymous functions in code that must be debugged in production, so the stack trace shows "anonymous" for every frame.`
        ],
        subsections: [
          {
            heading: `5.1 Where the name is visible and why it is read-only`,
            paragraphs: [
              `The spec creates a small extra scope around an NFE that holds a single immutable binding for its name. Code inside the function body sees that binding, code outside does not. The binding is immutable, so trying to assign to the name inside the function does not change what it points to.`,
              `What happens on assignment depends on strict mode. In sloppy mode it is silently ignored and the name keeps referring to the function. In strict mode you get a TypeError. Both are better than the outer variable case where reassignment would actually break things.`
            ],
            analogy: `The ID badge you wear in the building is welded to the lanyard. You can look at it any time inside the building, but you cannot swap in someone else's name.`,
            code: `const sloppy = function lock() {
  lock = 5;                    // ignored in sloppy mode
  return typeof lock;
};

const strict = function lock() {
  "use strict";
  try {
    lock = 5;
  } catch (error) {
    return error.name + ": " + error.message;
  }
};

console.log(sloppy());
console.log(strict());`,
            output: `Prints "function" and then "TypeError: Assignment to constant variable.".`,
            note: `Modules and classes are strict by default, so in modern code you will see the TypeError version.`
          },
          {
            heading: `5.2 Staying alive when the outer variable changes`,
            paragraphs: [
              `Here is the failure the NFE prevents. A function that recurses through its outer variable works until the variable is reassigned. Another reference to the original function still exists, but the recursion now goes to whatever the variable holds, usually null or a different function.`,
              `With an NFE the recursion goes through the function's own name, so a copy of the function continues to work after the variable has been replaced. This bites people in patterns like decorators, where the original variable is overwritten with a wrapper.`
            ],
            analogy: `A relay runner passes the baton to the next runner by name. If the team list is changed halfway, a runner who relies on the old list passes it to nobody. A runner who knows their own lane keeps running.`,
            code: `// Wrong way: recursion through the outer variable
let countdown = function (steps) {
  return steps === 0 ? "liftoff" : countdown(steps - 1);
};
const savedCountdown = countdown;
countdown = null;
try {
  savedCountdown(3);
} catch (error) {
  console.log(error.message);
}

// Right way: recursion through the NFE name
let safeCountdown = function tick(steps) {
  return steps === 0 ? "liftoff" : tick(steps - 1);
};
const savedSafe = safeCountdown;
safeCountdown = null;
console.log(savedSafe(3));`,
            output: `Prints "countdown is not a function" and then "liftoff".`,
            note: `You can also use arguments.callee in sloppy mode, but it is forbidden in strict mode. Use an NFE instead.`
          }
        ]
      }
    ],
    challenge: `Write a function once(fn) that returns a new function. The first call runs fn with the given arguments, stores the result, and returns it. Later calls must return the stored result without running fn again. The returned function must be an NFE, expose a custom property called calls that counts how many times it was invoked in total, and have the same length as fn.`,
    solution: `function once(fn) {
  let done = false;
  let saved;
  const wrapper = function onceWrapper(...args) {
    onceWrapper.calls += 1;
    if (!done) {
      saved = fn.apply(this, args);
      done = true;
    }
    return saved;
  };
  wrapper.calls = 0;
  Object.defineProperty(wrapper, "length", { value: fn.length });
  return wrapper;
}

const loadConfig = once((path, retries) => "config from " + path);
console.log(loadConfig("/etc/app.json", 3));
console.log(loadConfig("/other.json", 1));
console.log(loadConfig.calls, loadConfig.length, loadConfig.name);
// config from /etc/app.json
// config from /etc/app.json
// 2 2 onceWrapper`,
    miniProject: {
      title: `Instrumented helpers: tracked, named, and curried`,
      description: [
        `This project wraps a normal function in an NFE that counts its calls and remembers the last arguments as custom properties. It then copies the original function's name and length onto the wrapper with defineProperty so tools see the same signature.`,
        `Finally it passes the wrapper through a curry helper that reads the length, and shows the call count after curried use. It combines function name, length, custom properties, and NFE recursion-safe self reference.`
      ],
      code: `function instrument(fn) {
  const wrapper = function tracked(...args) {
    tracked.calls += 1;
    tracked.lastArgs = args;
    return fn.apply(this, args);
  };
  wrapper.calls = 0;
  Object.defineProperty(wrapper, "name", { value: "tracked_" + fn.name });
  Object.defineProperty(wrapper, "length", { value: fn.length });
  return wrapper;
}

const curry = (fn) =>
  function collect(...seen) {
    return seen.length >= fn.length
      ? fn(...seen)
      : (...more) => collect(...seen, ...more);
  };

const fineFor = (daysLate, ratePerDay, cap) => Math.min(daysLate * ratePerDay, cap);
const tracked = instrument(fineFor);

console.log(tracked.name, tracked.length);
console.log(tracked(4, 2, 50), tracked(40, 2, 50));
console.log(tracked.calls, tracked.lastArgs);

const curried = curry(tracked);
console.log(curried(10)(5)(30), tracked.calls);`,
      output: `Prints "tracked_fineFor 3", then "8 50", then "2 [ 40, 2, 50 ]", then "30 3". The curried call still goes through the tracked wrapper, so the counter ends at 3.`
    },
    commonMistakes: [
      `Treating functions as something other than objects, then building extra wrapper objects for state that a property would hold.`,
      `Using fn.name in logic that must survive minification. Minifiers rename functions, so the value changes in production.`,
      `Expecting length to count default and rest parameters, or counting each destructured variable separately.`,
      `Calling a custom property before it is initialised, which yields NaN or "Cannot read properties of undefined".`,
      `Storing sensitive or must-not-change state in a function property where any code can reach it.`,
      `Recursing through an outer variable that can be reassigned, instead of using an NFE name.`,
      `Calling an NFE name from outside the function and getting a ReferenceError.`,
      `Assigning to fn.name and assuming it worked, when the property is read-only.`
    ],
    bestPractices: [
      `Give meaningful names to any function that may show up in a stack trace, even callbacks, either through a variable assignment or an NFE.`,
      `Use an NFE for recursive function expressions, so recursion does not depend on a mutable outer variable.`,
      `Keep state that must stay correct in a closure, and expose a read-only getter if outsiders need to see it.`,
      `Namespace custom properties on shared functions, for instance fn.__stats, to avoid clashes with other code.`,
      `Check fn.length before relying on it in helpers such as curry and note that defaults reduce it.`,
      `Use Object.defineProperty when copying name and length to a wrapper so the result looks like the original in tools.`,
      `Prefer a Map or WeakMap cache over ad hoc object keys when memoizing.`
    ],
    prerequisites: [
      `You should know how to declare functions with the function keyword and with arrow syntax, and how a function returns a value.`,
      `Basic knowledge of objects and properties, including reading a property with dot notation, is assumed.`,
      `Understanding closures at a basic level (a function remembering variables from the place it was created) will help in the property versus closure section.`
    ],
    summary: [
      `A function is an object: it has properties, a prototype chain, and can be stored, compared by identity, and passed around like any other value.`,
      `The name property comes from the declaration, the variable, the object key, or the parameter. It can be an empty string, and it is read-only except through defineProperty.`,
      `The length property counts parameters before the first default or rest parameter, and a destructuring pattern counts as one.`,
      `Custom properties are good for diagnostics, counters, and caches next to the function, but they are public and mutable.`,
      `A closure keeps state private, a property keeps it visible. Pick based on who needs access.`,
      `A named function expression binds its name only inside its own body, as an immutable binding.`,
      `Use an NFE for self-recursion so reassignment of the outer variable cannot break it, and so stack traces show a real name.`
    ],
    reviewQuestions: [
      {
        question: `Why can you add properties to a function in JavaScript?`,
        answer: `Because a function is an object. It has a prototype chain that leads to Function.prototype and Object.prototype, and it can hold own properties like any other object. typeof reports "function" only as a convenience to tell callable objects apart.`
      },
      {
        question: `What does function.length return, and what does it ignore?`,
        answer: `It returns the number of formal parameters before the first parameter with a default value or a rest parameter. Parameters after that point are ignored, and a destructuring pattern counts as one parameter. It is fixed at creation and is unrelated to the number of arguments passed in a call.`,
        code: `function f(a, b = 1, c) {}
console.log(f.length); // 1`
      },
      {
        question: `What is a named function expression and why use one?`,
        answer: `It is a function expression with a name after the function keyword. The name is visible only inside the function body, where it refers to the function itself through an immutable binding. It makes self-recursion independent of any outer variable and improves stack traces.`,
        code: `const sum = function total(list) {
  return list.length ? list[0] + total(list.slice(1)) : 0;
};
console.log(sum([1, 2, 3])); // 6`
      },
      {
        question: `What is the difference between storing state in a function property and in a closure?`,
        answer: `A function property is public and mutable, so anyone with a reference to the function can read or overwrite it. A closure variable is private to the function that created it. Use properties for diagnostics and counters you want to inspect, and closures for state that must not be tampered with.`
      }
    ],
    faq: [
      {
        question: `How do I get the name of a function in JavaScript?`,
        answer: `Read the name property: myFunction.name. It comes from the declaration, the variable, the object key, or an NFE name. Anonymous functions have an empty string, and minifiers may change the value in production builds.`,
        code: `const render = () => {};
console.log(render.name); // "render"`
      },
      {
        question: `Why is function.length different from the arguments I pass?`,
        answer: `length describes the declared parameters, not the call. A function declared with three parameters has length 3 even if you call it with one argument. To count actual arguments inside the function, use a rest parameter or arguments.length.`
      },
      {
        question: `What is the difference between a function declaration and a named function expression?`,
        answer: `A declaration adds its name to the surrounding scope and is hoisted. A named function expression keeps its name private to its own body and is not hoisted. Both produce a function whose name property equals the identifier.`
      },
      {
        question: `Can I change a function's name property?`,
        answer: `Not by assignment, because the property is read-only. It is configurable, so Object.defineProperty(fn, "name", { value: "newName" }) works. This is mainly useful for wrappers that want to mimic the function they wrap.`
      }
    ],
    furtherReading: [
      { label: `MDN: Function`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Function` },
      { label: `MDN: Function.prototype.name`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Function/name` },
      { label: `MDN: Function.prototype.length`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Function/length` },
      { label: `MDN: function expression`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/function` }
    ],
    related: [
      { label: `Recursion and the stack`, path: `/javascript/v1/advanced-working/recursion-and-stack` },
      { label: `Variable scope and closures`, path: `/javascript/v1/advanced-working/variable-scope` },
      { label: `Decorators and forwarding`, path: `/javascript/v1/advanced-working/decorators` },
      { label: `Function binding`, path: `/javascript/v1/advanced-working/function-binding` }
    ],
    metaTitle: `JavaScript Function Object and NFE Explained | Learnbyte`,
    metaDescription: `Learn the JavaScript function object: name and length properties, custom function properties, and named function expressions (NFE) with working examples.`,
    keywords: [`javascript function object`, `named function expression`, `NFE`, `function name property`, `function length`, `javascript closures`],
    level: `intermediate`,
    readTime: 17
  },
  'new-function': {
    title: `The new Function Syntax in JavaScript: Creating Functions from Strings Safely`,
    subtitle: `Understand how new Function turns text into a callable function, why its scope is global only, and when (rarely) it is worth the risk.`,
    introduction: [
      `Almost every function you write is fixed when the file is parsed. The new Function syntax is the odd one out: it takes strings at run time and builds a working function from them. That makes it the right tool for a handful of unusual jobs, such as a formula engine that lets an analyst type a rule into a settings page, and the wrong tool for nearly everything else.`,
      `The trouble is that a string is data until the moment it becomes code, and it is easy to forget which side of that line you are standing on. Programs that build functions from user-supplied text end up in security reports. Pages with a strict content security policy refuse to run such code at all. And the function you get back cannot see your local variables, which surprises people who expect a closure.`,
      `In this lesson you will learn the exact syntax, what scope the created function runs in, how it relates to eval, where the security problems come from, how a content security policy interferes, and what safer designs look like for the rare cases where you really need user-defined logic.`
    ],
    sections: [
      {
        heading: `1. Syntax: building a function from strings`,
        paragraphs: [
          `The Function constructor takes zero or more strings for the parameter names, followed by one final string that is the function body. new Function("a", "b", "return a + b") gives you a function equivalent to the one you would write with a normal expression, except that the engine has to parse your text at the moment you call the constructor instead of when the script loaded.`,
          `The result is an ordinary function object. You can call it, pass it around, bind it, and store it. Internally the engine wraps the pieces into a function source text, hands it to the parser, and returns the compiled function. If the text is not valid JavaScript, the constructor throws a SyntaxError immediately, not later when the function is called.`,
          `The new keyword is optional. Function("a", "return a") does the same thing as new Function("a", "return a"). Most style guides still prefer the new form because it makes the construction explicit, and linters usually flag both with a rule called no-new-func.`
        ],
        analogy: `A print shop usually produces flyers from templates it stored in advance. Using new Function is like walking in with a handwritten sheet and asking them to typeset and print it right now. It works, but the shop has to read and set the whole sheet on the spot, and they have no idea who wrote it.`,
        code: `const addFees = new Function("subtotal", "fee", "return subtotal + fee;");

console.log(addFees(100, 7));
console.log(typeof addFees);
console.log(new Function("return 7")());

try {
  new Function("subtotal", "return subtotal +");
} catch (error) {
  console.log(error.name + ": " + error.message);
}`,
        output: `Prints 107, then function, then 7, then "SyntaxError: Unexpected token '}'". The syntax error surfaces when the function is created, not when it is called.`,
        note: `The exact SyntaxError wording differs between engines. Do not match on message text in code.`,
        mistakes: [
          `Passing the whole function as one string, such as new Function("function add(a,b){return a+b}"). That makes a function whose body just declares another function and returns nothing useful.`,
          `Forgetting the return statement in the body string, so the created function returns undefined.`,
          `Expecting syntax errors to appear when the function is called. They are thrown by the constructor itself.`
        ],
        subsections: [
          {
            heading: `1.1 Ways to write the parameter list`,
            paragraphs: [
              `Each argument before the last is one parameter name, but you can also pack several names into one string separated by commas. new Function("a, b", "return a + b") works exactly like the two-string form. Parameters can use any syntax that is legal in a normal parameter list: default values, destructuring patterns, and rest parameters.`,
              `The body string can contain several statements. Just remember that it is not wrapped in braces for you, and that a line break inside the string is a real line break in the source, so automatic semicolon insertion applies as usual.`
            ],
            analogy: `Ordering a pizza, you can say "one topping, another topping" as two requests or as a single sentence listing both. The kitchen ends up with the same order either way.`,
            code: `const separate = new Function("width", "height", "return width * height");
const packed = new Function("width, height", "return width * height");
const withPattern = new Function("{ width, height }", "return width * height");
const withRest = new Function("...sides", "return sides.length");

console.log(separate(3, 4), packed(3, 4));
console.log(withPattern({ width: 5, height: 6 }));
console.log(withRest(1, 2, 3, 4));
console.log(separate.length, packed.length, withRest.length);`,
            output: `Prints "12 12", then 30, then 4, then "2 2 0".`,
            note: `Because of the comma-packing rule, the length of the created function counts every name in the list, not the number of arguments you gave to the constructor.`
          },
          {
            heading: `1.2 What the created function looks like`,
            paragraphs: [
              `A function made with the constructor reports its name as "anonymous", regardless of any variable you assign it to. That is the one place the usual name inference does not apply. In a stack trace you will see anonymous frames, so these functions are harder to debug.`,
              `Calling toString on the result shows the wrapped source the engine actually compiled. You will see the keyword function, the name anonymous, your parameter list, and your body on a new line inside braces. That text is the clearest way to confirm what you built.`
            ],
            analogy: `A parcel with no sender label arrives at the sorting centre. It is delivered, but anybody who wants to know where it came from has to open it.`,
            code: `const addTax = new Function("price", "return price * 1.18");

console.log(addTax.name);
console.log(addTax.length);
console.log(addTax.toString());`,
            output: `Prints anonymous, then 1, then the compiled source over four lines: "function anonymous(price", then ") {", then "return price * 1.18", then "}". That is the compiled source with its parameter list and body.`,
            note: `Add a debugging label by assigning through Object.defineProperty(fn, "name", { value: "addTax" }) if you need better traces.`
          }
        ]
      },
      {
        heading: `2. Scope: the created function sees only the global scope`,
        paragraphs: [
          `A normal function remembers the scope where it was written. That is the closure rule: it can see variables from every enclosing function. A function created with new Function does not follow that rule. Its [[Environment]] is set to the global environment, no matter where in your code the constructor call sits. The only outer names it can see are those on the global object and the global lexical scope.`,
          `That is the main behavioural difference from a function expression, and it makes the constructor much less useful than it first seems. You cannot write one that quietly uses a local variable. You have to pass in everything the body needs as parameters, which is sometimes a good discipline anyway.`,
          `What counts as global differs by runtime. In a classic browser script, top-level const and let are visible to the created function, as is anything on window. In a Node file, top-level declarations are file-local, so only true globals, such as those you put on globalThis, are visible.`
        ],
        analogy: `A message dropped into the city's public suggestion box can be read by anyone downtown, but it cannot refer to what is on the private desk in your office. Whatever the message needs has to be written into it.`,
        code: `const taxRate = 0.18;                 // module-level, not visible
globalThis.currency = "INR";          // global, visible

function priceLabel() {
  const discount = 10;
  const built = new Function("return typeof discount + ' ' + typeof taxRate + ' ' + typeof currency");
  const closure = () => typeof discount + " " + typeof taxRate + " " + typeof currency;
  return [built(), closure()];
}

console.log(priceLabel());`,
        output: `Prints [ 'undefined undefined string', 'number number string' ]. The created function sees only the global currency, while the closure sees all three.`,
        note: `In a classic browser script, top-level const and let are part of the global scope, so taxRate would show as "number" for both. Modules and Node files keep them private.`,
        mistakes: [
          `Writing a body that uses a local variable and then getting "ReferenceError: discount is not defined" when it is called.`,
          `Testing in the browser console, where top-level declarations are global, then running in a module where the same code fails.`,
          `Assuming the function inherits strict mode from the surrounding code. It does not: the body is sloppy unless it starts with "use strict".`
        ],
        subsections: [
          {
            heading: `2.1 Why locals are invisible`,
            paragraphs: [
              `The scope chain of a function is decided by where it was created. For a Function constructor call, the specification says to create the function in the global environment, not the current one. The call site could be six functions deep and it makes no difference: the created function starts from the top.`,
              `This is also why the code is slightly safer than direct eval for local data. A string run by new Function cannot reach your local variables, though that protection is weak, because it can still reach everything global.`
            ],
            analogy: `A courier trained only on the city map knows the public roads. Giving them an address inside a gated community with no gate code means they cannot find the way in, even if they are standing right at the gate.`,
            code: `function bookingDesk() {
  const seatsLeft = 12;
  const peek = new Function("return typeof seatsLeft");
  const direct = eval("typeof seatsLeft");
  return [peek(), direct];
}

console.log(bookingDesk());`,
            output: `Prints [ 'undefined', 'number' ]. The constructor cannot see seatsLeft, while direct eval can.`,
            note: `Direct eval calls are also slower and make engines give up optimising the whole surrounding function. Another reason to avoid it.`
          },
          {
            heading: `2.2 Passing data in through parameters`,
            paragraphs: [
              `Since the body cannot reach local state, you give it what it needs as arguments when you call it. That makes the function self-contained: the same text with the same arguments always gives the same result, which is much easier to test and reason about.`,
              `If you find yourself wanting the body to reach into outer variables, stop and add a parameter. If there are too many, pass a single object and destructure it in the parameter list.`
            ],
            analogy: `A recipe card that says "add the salt we have in the cupboard" is useless in someone else's kitchen. A card that lists "1 teaspoon salt" travels with its own ingredients.`,
            code: `const makeScorer = (formula) => new Function("marks", "weight", "return " + formula);
const scorer = makeScorer("marks * weight / 100");
console.log(scorer(80, 25));

// Wrong way: relies on an outer variable
const bonus = 5;
const broken = new Function("marks", "return marks + bonus");
try {
  broken(80);
} catch (error) {
  console.log(error.message);
}`,
            output: `Prints 20, then "bonus is not defined" (in Node, where the module-level const is not global).`,
            note: `Passing the parameter names as an array of strings and spreading them (new Function(...names, body)) is how dynamic formula tools stay flexible.`
          }
        ]
      },
      {
        heading: `3. Security: injection, eval, and why this is dangerous`,
        paragraphs: [
          `The danger is simple to state. Whatever text you hand to new Function runs with the full power of your program's global scope. If any part of that text came from a user, a URL, a database row somebody else could edit, or a third-party response, you have given that source the ability to run code in your page or on your server. That is code injection, and it is the root cause of cross-site scripting in many client apps.`,
          `Concatenating strings is the usual route. A developer builds a function body by gluing a user's name or a filter expression into a template, and an attacker supplies text that closes the string or expression early and adds their own statements. Escaping by hand is fragile. The reliable fix is not to build code from untrusted text at all.`,
          `There are performance costs too. Each call to the constructor parses and compiles the text. Engines cannot cache across calls the way they do for functions in your script, and the compiled functions are harder for the optimiser to inline. For a hot path that is a real loss.`
        ],
        analogy: `Imagine a receptionist who types whatever a visitor dictates into the building's door-control system. If the visitor says "open every door", the system obeys, because it cannot tell a name from an instruction.`,
        code: `const memberName = 'Priya" + (globalThis.hacked = true) + "';

// Wrong way: gluing text into source code
const unsafe = new Function('return "Welcome, ' + memberName + '"');
console.log(unsafe());
console.log(globalThis.hacked);

// Right way: JSON.stringify turns the text into a safe literal
globalThis.hacked = false;
const safe = new Function("return " + JSON.stringify("Welcome, " + memberName));
console.log(safe());
console.log(globalThis.hacked);`,
        output: `The first call prints "Welcome, Priyatrue" and then true, because the injected assignment ran. The second prints the name as plain text, including its quotes and parentheses, and the flag stays false.`,
        note: `JSON.stringify protects only string literals. It does not make it safe to run arbitrary expressions from untrusted users.`,
        mistakes: [
          `Building a function body by concatenating request data, URL parameters, or stored user content.`,
          `Assuming a regex filter on the input makes it safe. Attackers find characters you did not think of, such as a template string or a unicode escape.`,
          `Running new Function in a server process with access to secrets, file system, and network, where a successful injection is a full compromise.`
        ],
        subsections: [
          {
            heading: `3.1 Calculator injection`,
            paragraphs: [
              `A common first use for new Function is a small calculator: take "2 + 3 * 4" from a text box, run it, show the result. It works on the happy path. It also runs anything else a user types into that box, such as an expression that writes to the global object, reads cookies, or sends data to another server.`,
              `The point of the demonstration below is not to teach attacks. It is to show that a harmless-looking feature becomes an arbitrary code runner. Always treat an expression box as a code box.`
            ],
            analogy: `A vending machine that accepts any coin works fine until someone feeds it a foreign coin that triggers a refund bug. Accepting more than you meant is the bug.`,
            code: `const calculate = (expression) => new Function("return (" + expression + ")")();

console.log(calculate("2 + 3 * 4"));

const hostile = "(globalThis.stolenSession = 'abc123', 0)";
console.log(calculate(hostile));
console.log(globalThis.stolenSession);`,
            output: `Prints 14, then 0, then abc123. The hostile text ran code and left a value on the global object.`,
            note: `On a server, the same pattern can read process.env or spawn commands. The impact depends on what the process can reach.`
          },
          {
            heading: `3.2 eval versus new Function`,
            paragraphs: [
              `eval and new Function both turn a string into code, but they differ in scope. A direct eval call, written as eval(text) in your code, runs in the current scope and can read and write local variables. An indirect call, such as (0, eval)(text), runs in the global scope like the constructor does. new Function always runs in the global scope.`,
              `That makes new Function the narrower of the two, and it also forces you to declare parameters explicitly. It does not make it safe. Both can run anything that the global scope can reach.`
            ],
            analogy: `Direct eval is a guest who walks into your living room. Indirect eval and the constructor are visitors who stay in the lobby. The lobby is safer than the living room, but it still has a phone.`,
            code: `let queueLength = 3;

function direct() {
  return eval("queueLength = queueLength + 1");
}
console.log(direct(), queueLength);

const indirect = (0, eval)("typeof queueLength");
const viaConstructor = new Function("return typeof queueLength")();
console.log(indirect, viaConstructor);`,
            output: `Prints "4 4" for the direct call, which changed the local variable. Then prints "undefined undefined" because neither the indirect eval nor the constructor can see a file-local let in Node.`,
            note: `In strict mode, direct eval gets its own variable scope, so var declarations inside it do not leak out. That is one more reason to write modern code in strict mode.`
          }
        ]
      },
      {
        heading: `4. Content Security Policy and string-to-code APIs`,
        paragraphs: [
          `Browsers let a site send a Content-Security-Policy header that restricts where scripts can come from and what they may do. By default, a policy that restricts scripts also blocks the string-to-code APIs: eval, the Function constructor, and setTimeout or setInterval called with a string. The reason is the same as the security section above. These functions are the main route by which injected text turns into running code.`,
          `To allow them, the policy has to include the keyword 'unsafe-eval', and most security reviews will not accept that. When the policy blocks the constructor, the browser throws an EvalError whose message says that evaluating a string as JavaScript was refused because 'unsafe-eval' is not an allowed source of script. This error is thrown by the constructor call itself, so any code path that relies on it breaks at that point.`,
          `The practical lesson: a library that uses new Function internally will fail on pages with a strict policy. Several template engines and validators had to ship a precompiled mode for exactly this reason. If you ship a library, avoid the constructor or provide a build-time alternative.`
        ],
        analogy: `A secure office building does not let visitors bring in sealed parcels that can only be opened inside. If your delivery relies on opening a sealed parcel at the desk, the guard will turn you away.`,
        code: `const allowsEval = (policy) => {
  const directives = policy.split(";").map((part) => part.trim());
  const scriptRule = directives.find((part) => part.startsWith("script-src"))
    ?? directives.find((part) => part.startsWith("default-src"));
  if (!scriptRule) return true;
  return scriptRule.split(" ").includes("'unsafe-eval'");
};

console.log(allowsEval("script-src 'self'"));
console.log(allowsEval("default-src 'self'; script-src 'self' 'unsafe-eval'"));
console.log(allowsEval("img-src https:"));`,
        output: `Prints false, true, true. A policy with no script or default rule does not restrict eval at all.`,
        note: `This helper only illustrates the rule. In real code you cannot read the policy from a script, you detect support by trying, as the next subsection shows.`,
        mistakes: [
          `Shipping a library that calls new Function at startup and breaking every site with a strict policy.`,
          `Testing only on a development page without a policy header, then discovering the failure in production.`,
          `Adding 'unsafe-eval' to fix an error without considering that it removes the main defence against injected scripts.`
        ],
        subsections: [
          {
            heading: `4.1 Detecting whether the constructor is allowed`,
            paragraphs: [
              `You cannot ask the browser "is eval blocked?", but you can try to create a trivial function inside a try block. If it succeeds, the constructor is allowed. If it throws, catch the error and fall back.`,
              `Run the probe once, at startup, and remember the answer. Calling it repeatedly wastes time and may spam the console with policy violation reports, which many sites collect.`
            ],
            analogy: `Before planning a barbecue in a park, you phone the council once to ask if open flames are allowed, and you remember the answer.`,
            code: `const canCompileStrings = (() => {
  try {
    new Function("return 1");
    return true;
  } catch (error) {
    return false;
  }
})();

console.log(canCompileStrings);`,
            output: `Prints true in Node and on pages without a restrictive policy. On a page that blocks the constructor it prints false.`,
            note: `A report-only policy does not block anything, it only logs. The probe returns true there, so check your console for violation reports too.`
          },
          {
            heading: `4.2 Falling back to a design that needs no eval`,
            paragraphs: [
              `If compilation is not allowed, the feature should degrade rather than crash. The usual fallback is an interpreter: a function that walks a small data structure and performs the operations directly. It is slower than compiled code, but it works under any policy.`,
              `Design for the fallback first when you can, and treat compiled code as an optimisation. A rule engine that stores its rules as plain data can run anywhere.`
            ],
            analogy: `If the oven is out of order, a cook still makes dinner on the hob. It takes longer, but nobody goes hungry.`,
            code: `const rules = [
  { field: "age", op: ">=", value: 18 },
  { field: "balance", op: ">", value: 500 }
];

const compare = {
  ">=": (a, b) => a >= b,
  ">": (a, b) => a > b,
  "<": (a, b) => a < b
};

const passes = (record) =>
  rules.every((rule) => compare[rule.op](record[rule.field], rule.value));

console.log(passes({ age: 21, balance: 900 }));
console.log(passes({ age: 17, balance: 900 }));`,
            output: `Prints true, then false.`,
            note: `Whitelisting the operations in a lookup object means unknown operators fail loudly with "TypeError: compare[rule.op] is not a function".`
          }
        ]
      },
      {
        heading: `5. Legitimate uses and safer alternatives`,
        paragraphs: [
          `There are real cases for the constructor. Code that must compile a user-authored formula for speed. A playground that runs the visitor's own snippets in their own browser tab. A build tool that generates specialised functions from a schema to avoid a slow generic loop. In all of these, the text is either trusted or the damage is contained, and the author has decided that the cost is worth it.`,
          `If you must use it, shrink the attack surface. Validate the text against a strict grammar before compiling. Restrict the identifiers allowed to the names you passed as parameters. Do not run it in a context with secrets. Run it in a worker or an iframe with a sandbox attribute when the text is hostile by nature.`,
          `For everything else, prefer data. A lookup table of operations, a small parser, a JSON document that describes a rule, or a configuration object cover most needs without compiling anything. Dropping the constructor from your design is usually the best security change you can make.`
        ],
        analogy: `A chef can follow a recipe someone dictated by phone, but a careful one checks every ingredient against the pantry list first. And if the caller is a stranger, the chef cooks in a separate kitchen.`,
        code: `const compileFormula = (formula, names) => {
  if (!/^[A-Za-z0-9_ +*/().-]+$/.test(formula)) {
    throw new Error("Illegal characters in formula");
  }
  const used = formula.match(/[A-Za-z_][A-Za-z0-9_]*/g) ?? [];
  const unknown = used.filter((word) => !names.includes(word));
  if (unknown.length > 0) {
    throw new Error("Unknown names: " + unknown.join(", "));
  }
  return new Function(...names, "return " + formula + ";");
};

const average = compileFormula("(maths + science) / 2", ["maths", "science"]);
console.log(average(80, 90));

try {
  compileFormula("process.exit()", ["maths"]);
} catch (error) {
  console.log(error.message);
}`,
        output: `Prints 85, then "Unknown names: process, exit".`,
        note: `Allowing only the declared names matters. Without that check, the word process or fetch would reach the global scope.`,
        mistakes: [
          `Validating only characters and forgetting identifiers, so global names such as process or document stay reachable.`,
          `Compiling the same text again on every request instead of compiling once and reusing the function.`,
          `Using the constructor where a lookup table or JSON.parse would do the job with no risk.`
        ],
        subsections: [
          {
            heading: `5.1 Compile once, reuse many times`,
            paragraphs: [
              `Compilation cost is paid per constructor call, so a good design compiles each distinct formula once and stores the result in a Map keyed by the text. Later calls look up the compiled function instead of building a new one.`,
              `Check the cache size too. If users can submit unlimited distinct formulas, an unbounded cache is a slow memory leak and a denial-of-service route.`
            ],
            analogy: `A bakery keeps its popular dough in the fridge instead of mixing a fresh batch for every single customer.`,
            code: `const cache = new Map();
let compilations = 0;

const getRule = (body) => {
  if (!cache.has(body)) {
    compilations += 1;
    cache.set(body, new Function("cartTotal", "return " + body));
  }
  return cache.get(body);
};

const freeShipping = getRule("cartTotal >= 999");
console.log(freeShipping(1200), getRule("cartTotal >= 999")(500));
console.log("compilations:", compilations);`,
            output: `Prints "true false" and then "compilations: 1".`,
            note: `A cap such as "if (cache.size > 500) cache.clear()" is a simple guard against unlimited growth.`
          },
          {
            heading: `5.2 Safer alternatives: parse, do not run`,
            paragraphs: [
              `For simple arithmetic, a few lines of parsing beat any compiled approach. Match the input against a strict pattern, convert the numbers, and look up the operator in a table. Anything that does not match is rejected, and there is no path from text to arbitrary code.`,
              `For structured data, JSON.parse is the standard tool. It accepts only data, so even a hostile string can produce nothing worse than an object. Reach for it any time the input is meant to describe values, not behaviour.`
            ],
            analogy: `Instead of letting visitors write instructions on the control panel, give them a short menu of buttons. They can only press what exists.`,
            code: `const operations = {
  "+": (a, b) => a + b,
  "-": (a, b) => a - b,
  "*": (a, b) => a * b,
  "/": (a, b) => a / b
};

const evaluate = (text) => {
  const match = /^ *(-?[0-9.]+) *([-+*/]) *(-?[0-9.]+) *$/.exec(text);
  if (!match) throw new Error("Not a simple calculation: " + text);
  return operations[match[2]](Number(match[1]), Number(match[3]));
};

console.log(evaluate("12 * 4"));
console.log(evaluate("9.5 - 0.5"));
try {
  evaluate("1 + (globalThis.x = 5)");
} catch (error) {
  console.log(error.message);
}`,
            output: `Prints 48, then 9, then "Not a simple calculation: 1 + (globalThis.x = 5)".`,
            note: `This handles one operation. For full expressions use a small tokenizer and a precedence parser, or a vetted library, rather than extending the regex.`
          }
        ]
      }
    ],
    challenge: `Write a function makeValidator(rule, fieldNames) that builds a validation function from a text rule such as "age >= 18 && country == 'IN'". It should accept only letters, digits, spaces, quotes, and the characters = < > ! & | ( ), reject any identifier that is not in fieldNames (JavaScript keywords like true are not needed), and return a function that takes a record object and returns a boolean. Use new Function with destructuring of the record, and show one accepted and one rejected rule.`,
    solution: `const makeValidator = (rule, fieldNames) => {
  if (!/^[A-Za-z0-9_ '"=<>!&|()]+$/.test(rule)) {
    throw new Error("Illegal characters in rule");
  }
  const withoutStrings = rule.replace(/'[^']*'|"[^"]*"/g, "");
  const words = withoutStrings.match(/[A-Za-z_][A-Za-z0-9_]*/g) ?? [];
  const unknown = words.filter((word) => !fieldNames.includes(word));
  if (unknown.length) throw new Error("Unknown names: " + unknown.join(", "));
  const check = new Function("{ " + fieldNames.join(", ") + " }", "return " + rule);
  return (record) => Boolean(check(record));
};

const isEligible = makeValidator("age >= 18 && country == 'IN'", ["age", "country"]);
console.log(isEligible({ age: 25, country: "IN" }));
console.log(isEligible({ age: 25, country: "US" }));
try {
  makeValidator("process.exit()", ["age"]);
} catch (error) {
  console.log(error.message);
}
// true
// false
// Illegal characters in rule`,
    miniProject: {
      title: `A guarded formula engine for a gradebook`,
      description: [
        `Teachers type grade formulas such as "(maths + science) / 2" into a settings page. This engine validates each formula against the allowed subject names, compiles it once with new Function, caches the compiled function, and applies it to a list of students.`,
        `It covers the constructor syntax, the global-only scope (all data arrives through parameters), injection defence through an identifier allow-list, and reuse through a cache. A bad formula is rejected with a clear message instead of ever being compiled.`
      ],
      code: `const subjects = ["maths", "science", "english"];
const compiled = new Map();

const getGrader = (formula) => {
  if (compiled.has(formula)) return compiled.get(formula);
  if (!/^[A-Za-z0-9_ +*/().-]+$/.test(formula)) {
    throw new Error("Rejected (characters): " + formula);
  }
  const words = formula.match(/[A-Za-z_][A-Za-z0-9_]*/g) ?? [];
  const unknown = words.filter((word) => !subjects.includes(word));
  if (unknown.length) throw new Error("Rejected (names): " + unknown.join(", "));
  const grader = new Function(...subjects, "return " + formula + ";");
  compiled.set(formula, grader);
  return grader;
};

const students = [
  { name: "Asha", maths: 90, science: 80, english: 70 },
  { name: "Ravi", maths: 60, science: 75, english: 88 }
];

const grade = (formula) => {
  const grader = getGrader(formula);
  return students.map((s) => s.name + ": " + grader(s.maths, s.science, s.english).toFixed(1));
};

console.log(grade("(maths + science + english) / 3"));
console.log(grade("(maths + science + english) / 3").length, compiled.size);
for (const bad of ["maths + fetch", "process.exit()"]) {
  try { grade(bad); } catch (error) { console.log(error.message); }
}`,
      output: `Prints [ 'Asha: 80.0', 'Ravi: 74.3' ], then "2 1" (the second call reuses the cached function), then "Rejected (names): fetch" and "Rejected (names): process, exit". The dot and parentheses pass the character check, so the identifier allow-list is what stops the second formula.`
    },
    commonMistakes: [
      `Building the function body by concatenating user input, which opens the door to code injection.`,
      `Expecting the created function to see local variables. It runs in the global scope only.`,
      `Forgetting the return statement in the body string, so the function returns undefined.`,
      `Passing the full function source as the only argument instead of a parameter list and a body.`,
      `Assuming the constructor will work on every page. A Content Security Policy without 'unsafe-eval' throws an EvalError.`,
      `Validating only characters and not identifiers, leaving globals such as process or fetch reachable.`,
      `Compiling the same string over and over instead of caching the compiled function.`,
      `Using eval or the constructor where a lookup table, a parser, or JSON.parse would work.`
    ],
    bestPractices: [
      `Treat any string that becomes code as an attack surface and ask first whether data could do the job instead.`,
      `Pass every value the body needs as a parameter. Do not depend on globals.`,
      `Validate the text against a strict grammar and an allow-list of identifiers before compiling.`,
      `Compile once, cache by source text, and cap the cache size.`,
      `Embed text values with JSON.stringify, never with raw concatenation.`,
      `Probe for support once at startup with try and catch, and provide a non-compiling fallback.`,
      `Keep the feature out of processes that hold secrets, or run untrusted text in a sandboxed worker or iframe.`,
      `Turn on the no-new-func and no-eval lint rules and allow exceptions explicitly in the few files that need them.`
    ],
    prerequisites: [
      `You should be comfortable writing functions with parameters and return values, and know what a closure is.`,
      `A basic understanding of the global object and of how scope works will help, so the lesson on the global object is a good one to read first.`,
      `Some familiarity with try and catch and with regular expressions is useful for the validation examples.`
    ],
    summary: [
      `new Function takes parameter names and a body as strings and returns a normal function. Syntax errors are thrown at creation time.`,
      `The created function runs in the global scope. It cannot see local variables, and in modules and Node files it cannot see file-level declarations either.`,
      `Its name is "anonymous", and toString shows the compiled source, including the wrapper.`,
      `Gluing untrusted text into the body is code injection. JSON.stringify makes text safe as a string literal only.`,
      `Direct eval sees local scope, indirect eval and the constructor see only the global scope. None of them are safe with untrusted input.`,
      `A Content Security Policy without 'unsafe-eval' makes the constructor throw an EvalError, so libraries that rely on it break on strict sites.`,
      `Legitimate uses are rare. Validate identifiers, compile once, and prefer data tables, parsers, or JSON over compiled strings.`
    ],
    reviewQuestions: [
      {
        question: `What scope does a function created with new Function have?`,
        answer: `It is created in the global scope, regardless of where the constructor is called. It cannot see local variables or closures from the surrounding code, so everything it needs has to be passed as arguments or exist on the global object.`,
        code: `function demo() {
  const secret = 42;
  return new Function("return typeof secret")();
}
console.log(demo()); // "undefined"`
      },
      {
        question: `How do eval and new Function differ?`,
        answer: `A direct eval call runs in the current scope and can read and write local variables. new Function and indirect eval run in the global scope. The constructor also requires explicit parameter names and returns a reusable function, while eval returns the completion value of the code and runs once.`
      },
      {
        question: `Why can a Content Security Policy break code that uses new Function?`,
        answer: `A policy that restricts scripts blocks eval, the Function constructor, and string-based timers unless it includes 'unsafe-eval'. The blocked call throws an EvalError, so code or libraries that compile strings at runtime stop working on such pages.`
      },
      {
        question: `How would you let users enter a formula without risking injection?`,
        answer: `Avoid compiling arbitrary text. Parse the formula into a small syntax tree and evaluate it with a table of allowed operations, or validate it against a strict grammar and an identifier allow-list before compiling. For plain data, use JSON.parse instead of any code path.`
      }
    ],
    faq: [
      {
        question: `What is new Function in JavaScript?`,
        answer: `It is a constructor that creates a function from strings: the first arguments are parameter names and the last one is the body. The function runs in the global scope and its name is "anonymous".`,
        code: `const double = new Function("n", "return n * 2");
console.log(double(21)); // 42`
      },
      {
        question: `Is new Function the same as eval?`,
        answer: `No. Both turn strings into code, but eval runs once and, when called directly, can see local variables. new Function returns a reusable function that only sees the global scope. Both carry the same injection risks.`
      },
      {
        question: `Why does ESLint warn about no-new-func?`,
        answer: `The rule flags the Function constructor because it evaluates strings as code, which hurts security, debugging, and performance. You can disable it for specific lines when the use is deliberate and the input is validated.`
      },
      {
        question: `Can I use new Function with a Content Security Policy?`,
        answer: `Only if the policy allows 'unsafe-eval', which weakens its protection. Otherwise the call throws an EvalError. Prefer designs that avoid string compilation, or precompile at build time.`
      }
    ],
    furtherReading: [
      { label: `MDN: Function() constructor`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Function/Function` },
      { label: `MDN: eval()`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/eval` },
      { label: `MDN: Content Security Policy`, url: `https://developer.mozilla.org/en-US/docs/Web/HTTP/CSP` },
      { label: `ECMAScript specification`, url: `https://tc39.es/ecma262/` }
    ],
    related: [
      { label: `Global object`, path: `/javascript/v1/advanced-working/global-object` },
      { label: `Function object and NFE`, path: `/javascript/v1/advanced-working/function-object` },
      { label: `Variable scope and closures`, path: `/javascript/v1/advanced-working/variable-scope` },
      { label: `Error handling with try and catch`, path: `/javascript/v1/error-handling/try-catch` }
    ],
    metaTitle: `JavaScript new Function Syntax Explained | Learnbyte`,
    metaDescription: `Learn the JavaScript new Function syntax: building functions from strings, global-only scope, eval risks, CSP limits, and safer alternatives.`,
    keywords: [`new Function javascript`, `function constructor`, `javascript eval`, `code injection`, `content security policy`, `unsafe-eval`, `dynamic functions`],
    level: `advanced`,
    readTime: 17
  },
  'scheduling': {
    title: `JavaScript setTimeout and setInterval: Scheduling Code to Run Later`,
    subtitle: `Learn how JavaScript timers really work, why a delay is a minimum and not a promise, and how to build polling, debounce, and throttle on top of them.`,
    introduction: [
      `JavaScript runs your code on a single thread, so you cannot simply pause and wait for something. If you did, the page would freeze and the server would stop answering. Instead the language gives you timers: you hand over a function and a delay, and the runtime calls the function later. The JavaScript setTimeout and setInterval functions are the two basic tools for that, and almost every delay, retry, animation tick, and polling loop in the wild is built from them.`,
      `Timers look trivial and still cause a surprising number of bugs. A delay of 100 milliseconds does not mean the function runs at exactly 100 milliseconds. A setInterval can pile up calls when the work inside it is slow. A zero delay does not mean "right now". And forgetting to clear a timer keeps code running long after the page or component that needed it is gone.`,
      `This lesson starts with setTimeout and clearTimeout, moves to setInterval, compares it with nested setTimeout calls, explains zero delays and minimum clamping through the event loop, and ends with two patterns every front-end developer should be able to write from memory: debounce and throttle.`
    ],
    sections: [
      {
        heading: `1. setTimeout: run something once, later`,
        paragraphs: [
          `setTimeout(callback, delay) asks the runtime to call your function after at least delay milliseconds. The call returns immediately with an identifier, and your code carries on with the next line. When the time has passed and the call stack is empty, the runtime picks the callback and runs it. The important phrase is "at least": the delay is a lower bound, not a schedule.`,
          `The timer itself is not part of the JavaScript engine. The browser or Node provides it, counts the time outside your thread, and then places the callback into a queue. The event loop takes the callback from that queue only when whatever is running now has finished. A page busy with a long calculation will make every timer late.`,
          `Extra arguments after the delay are passed to the callback, so you rarely need a wrapper function. In browsers the identifier is a number. In Node it is a Timeout object with extra methods. Either way, you hand it to clearTimeout to cancel the call before it runs.`
        ],
        analogy: `You drop a letter at the post office with a note saying "deliver after Friday". The clerk does not stand beside you waiting, and the letter does not arrive on the stroke of midnight. It arrives when the next delivery round gets to it, which is always at or after Friday.`,
        code: `console.log("1: order placed");

setTimeout(() => console.log("3: kitchen finished"), 50);
setTimeout(() => console.log("2: payment confirmed"), 10);

console.log("1b: waiting, code keeps running");`,
        output: `Prints "1: order placed", "1b: waiting, code keeps running", then "2: payment confirmed", then "3: kitchen finished". The timers fire in order of their delays, after the synchronous code is done.`,
        note: `Timers with equal delays run in the order you created them. Timers with different delays run in order of their due time, regardless of creation order.`,
        mistakes: [
          `Writing setTimeout(sendReminder(), 1000). That calls sendReminder right away and passes its result (usually undefined) to the timer. Node answers with "TypeError [ERR_INVALID_ARG_TYPE]: The callback argument must be of type function. Received undefined".`,
          `Expecting the callback to run before the next line. It always runs after the current synchronous code finishes.`,
          `Treating the delay as exact and building precise timing logic on it, such as a clock that adds a second per tick.`
        ],
        subsections: [
          {
            heading: `1.1 Passing arguments and avoiding the immediate-call trap`,
            paragraphs: [
              `Anything you put after the delay is forwarded to the callback when it runs. That keeps the call site short and avoids the extra arrow function. If you do use an arrow function, remember it captures variables by reference, so a variable that changes before the timer fires will be seen with its new value.`,
              `The classic slip is putting parentheses after the function name. The parentheses call it. The timer needs the function itself, not its result.`
            ],
            analogy: `Handing a courier a sealed envelope with an address is passing a function and its arguments. Reading the letter aloud first and then handing over a blank page is the parentheses mistake.`,
            code: `function sendReminder(member, title) {
  console.log("Reminder for " + member + ": return " + title);
}

setTimeout(sendReminder, 20, "Asha", "Middlemarch");

// Wrong way: calls sendReminder now, passes undefined to the timer
try {
  setTimeout(sendReminder("Ravi", "Dune"), 20);
} catch (error) {
  console.log(error.code);
}`,
            output: `The wrong way prints "Reminder for Ravi: return Dune" immediately, then ERR_INVALID_ARG_TYPE. Roughly 20 ms later the right way prints "Reminder for Asha: return Middlemarch".`,
            note: `Browsers do not throw for the immediate-call mistake, they just ignore the undefined callback, which makes the bug quieter and harder to spot.`
          },
          {
            heading: `1.2 Cancelling with clearTimeout`,
            paragraphs: [
              `clearTimeout takes the identifier returned by setTimeout and removes the pending call. If the callback has already run, or the identifier is not valid, nothing happens and nothing throws. That makes it safe to call defensively, for example in cleanup code that may run twice.`,
              `Cancellation is how you implement hold-and-release logic: start a timer for the "give up" case and cancel it when the success case arrives first.`
            ],
            analogy: `A cinema holds your seat for ten minutes. If you pay in five, the hold is cancelled. If you do not, the seat goes back on sale.`,
            code: `const hold = setTimeout(() => console.log("seat released"), 40);

setTimeout(() => {
  clearTimeout(hold);
  clearTimeout(hold);   // clearing twice is harmless
  console.log("payment arrived, hold cancelled");
}, 10);`,
            output: `Prints only "payment arrived, hold cancelled". The "seat released" message never appears.`,
            note: `In UI frameworks, clear timers in the cleanup hook of the component that started them, or a late callback will touch an element that is gone.`
          },
          {
            heading: `1.3 A promise-based sleep helper`,
            paragraphs: [
              `Callbacks nest awkwardly when you need to wait between steps. Wrapping setTimeout in a promise gives you a sleep function that works with await, so sequential waits read top to bottom. Node also ships one in the timers/promises module, but the small wrapper works everywhere.`,
              `This does not block the thread. The async function is suspended at the await, other code keeps running, and the function resumes when the timer fires.`
            ],
            analogy: `Setting an alarm and going back to the other things on your list, rather than staring at the clock until it rings.`,
            code: `const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const brewTea = async () => {
  console.log("kettle on");
  await sleep(30);
  console.log("water hot");
  await sleep(20);
  console.log("tea ready");
};

brewTea();
console.log("meanwhile, the toast is made");`,
            output: `Prints "kettle on", then "meanwhile, the toast is made", then "water hot", then "tea ready".`,
            note: `An uncaught rejection inside brewTea would not be caught by code outside it. Attach a catch or await it inside try and catch.`
          }
        ]
      },
      {
        heading: `2. setInterval: repeat on a schedule`,
        paragraphs: [
          `setInterval(callback, delay) calls your function again and again, roughly every delay milliseconds, until you stop it with clearInterval. It returns an identifier in the same way setTimeout does. It is the obvious tool for a clock tick, a heartbeat message, or a poll every few seconds.`,
          `The repetition does not end by itself. If you forget to clear the interval, it keeps running for as long as the page or process lives. In a single page application that means a timer that outlives the screen that created it, still pushing updates into components that are no longer visible. In Node, a live interval keeps the process from exiting.`,
          `Internally the runtime remembers the next due time, which is the start of the previous run plus the delay. It does not care how long your callback took. That detail matters when the callback is slow, as the later subsections show.`
        ],
        analogy: `A railway station announces "next train" every ten minutes by an automatic clock. The clock does not check whether the last announcement finished or whether anyone listened. It simply fires.`,
        code: `let reading = 0;

const timerId = setInterval(() => {
  reading += 1;
  console.log("temperature reading #" + reading);

  if (reading === 3) {
    clearInterval(timerId);
    console.log("station offline");
  }
}, 20);`,
        output: `Prints "temperature reading #1", "temperature reading #2", "temperature reading #3" about 20 ms apart, then "station offline", and the program ends because the interval is cleared.`,
        note: `The interval id is a const that the callback refers to. That works because the callback runs later, after the const has been initialised.`,
        mistakes: [
          `Starting an interval in a function that can be called many times and never clearing the earlier ones, so ticks multiply.`,
          `Clearing with the wrong variable, or losing the id after a re-render, so the interval can never be stopped.`,
          `Using setInterval for work that takes longer than the interval, which makes calls overlap or queue up.`
        ],
        subsections: [
          {
            heading: `2.1 Intervals and the Node process lifetime`,
            paragraphs: [
              `In Node a pending timer keeps the event loop alive, so a program with an active interval never exits on its own. That is what you want for a server heartbeat, but not for a background task that should not block shutdown. The Timeout object has an unref method that tells Node not to wait for it.`,
              `Calling unref does not cancel the timer. It only removes its vote on whether the process may exit. If something else is keeping the process alive, the interval keeps firing. Browsers have no equivalent, because a page is closed by the user, not by running out of work.`
            ],
            analogy: `A night watchman checks the doors every hour. The building closes when the last tenant leaves, even if the watchman still has hourly rounds scheduled, if you tell him his rounds do not count as a reason to keep the building open.`,
            code: `const heartbeat = setInterval(() => console.log("tick"), 1000);

console.log("has ref before:", heartbeat.hasRef());
heartbeat.unref();
console.log("has ref after:", heartbeat.hasRef());
console.log("main code finished, process may exit now");`,
            output: `Prints "has ref before: true", "has ref after: false", and "main code finished, process may exit now". The process then exits at once without printing "tick".`,
            note: `Use unref for housekeeping timers such as cache pruning, so tests and scripts do not hang waiting for them.`
          },
          {
            heading: `2.2 When the work is slower than the interval`,
            paragraphs: [
              `setInterval does not wait for your callback's work to finish before it counts the next interval. With asynchronous work, such as a network call that takes longer than the delay, a new call starts while the previous one is still running. Requests pile up, responses return out of order, and a slow server gets slower.`,
              `The demonstration below uses a pretend job that takes 35 ms with a 10 ms interval. By the fourth tick, several jobs are in flight at the same time. The fix is shown in the next section: schedule the next run only after the current one has finished.`
            ],
            analogy: `A cashier who rings a bell every minute, and each customer takes three minutes to serve, ends up with a line of customers at the desk instead of one.`,
            code: `const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
let running = 0;
let maxRunning = 0;
let ticks = 0;

const id = setInterval(async () => {
  running += 1;
  maxRunning = Math.max(maxRunning, running);
  await sleep(35);              // pretend network call
  running -= 1;
}, 10);

setTimeout(() => {
  clearInterval(id);
  console.log("overlap observed:", maxRunning >= 3);
}, 55);`,
            output: `Prints "overlap observed: true". By the 55 ms mark at least three jobs were running at once.`,
            note: `A guard flag such as "if (running) return" skips overlapping ticks, but nested setTimeout is cleaner because it also removes the pile-up risk.`
          }
        ]
      },
      {
        heading: `3. Nested setTimeout versus setInterval`,
        paragraphs: [
          `Instead of setInterval you can write a function that does its work and then schedules itself again with setTimeout. This looks like a small change but behaves differently. The next delay starts after the current run finishes, so the gap between runs is guaranteed. A slow job never causes a pile-up, because the next one is not even scheduled until the previous one is done.`,
          `Nested timers also give you control over the delay. Each call can decide how long to wait next: double the wait after a failure, shorten it when the server is busy, stop altogether when the work is done. A setInterval has one fixed delay for its whole life.`,
          `The price is a bit more code. The scheduling call lives inside the callback, and you need to remember to stop by simply not scheduling again, or by clearing the stored id. For polling and retry logic, the nested form is almost always the better choice.`
        ],
        analogy: `One approach is a teacher who says "a quiz every Monday, no matter what". The other is "a quiz three days after the last one is marked". The second teacher never ends up with two quizzes waiting at the same time.`,
        code: `let delay = 10;
let attempt = 0;

const poll = () => {
  attempt += 1;
  const ready = attempt === 4;
  console.log("attempt " + attempt + ", waited " + delay + "ms, ready: " + ready);
  if (ready) return;

  delay *= 2;                   // back off after each miss
  setTimeout(poll, delay);
};

setTimeout(poll, delay);`,
        output: `Prints "attempt 1, waited 10ms, ready: false", "attempt 2, waited 20ms, ready: false", "attempt 3, waited 40ms, ready: false", and "attempt 4, waited 80ms, ready: true". Then it stops by not scheduling again.`,
        note: `Add a maximum delay and a maximum number of attempts, otherwise exponential back-off can wait for minutes.`,
        mistakes: [
          `Scheduling the next call at the top of the function and then throwing an error before the work is done. Decide whether the next run should happen on failure.`,
          `Forgetting a stop condition, so the chain runs forever.`,
          `Using nested setTimeout and then wondering why the total time drifts. Each run adds its own work time to the cycle.`
        ],
        subsections: [
          {
            heading: `3.1 The guaranteed gap`,
            paragraphs: [
              `Here is the behavioural difference in numbers. Both versions run a task that blocks for 30 ms, with a requested delay of 20 ms. With setInterval the next run is due 20 ms after the previous one started, which is already past by the time the task ends, so the next run starts almost immediately. With nested setTimeout the 20 ms wait starts after the task, so there is always breathing room.`,
              `For work that must not hammer a resource, such as polling a rate-limited API, the guaranteed gap is the right property.`
            ],
            analogy: `A runner who sets "rest 20 minutes between laps" actually rests 20 minutes after each lap. A runner on a fixed lap timetable who runs slowly gets no rest at all.`,
            code: `const busy = (ms) => { const end = Date.now() + ms; while (Date.now() < end) {} };

let intervalGap = Infinity;
let intervalEnd = 0;
let runs = 0;

const id = setInterval(() => {
  if (runs > 0) intervalGap = Math.min(intervalGap, Date.now() - intervalEnd);
  busy(30);
  intervalEnd = Date.now();
  if (++runs === 3) { clearInterval(id); startNested(); }
}, 20);

function startNested() {
  let nestedGap = Infinity, end = 0, count = 0;
  const step = () => {
    if (count > 0) nestedGap = Math.min(nestedGap, Date.now() - end);
    busy(30);
    end = Date.now();
    if (++count < 3) setTimeout(step, 20);
    else {
      console.log("setInterval gap under 10ms:", intervalGap < 10);
      console.log("nested gap at least 19ms:", nestedGap >= 19);
    }
  };
  step();
}`,
            output: `Prints "setInterval gap under 10ms: true" and "nested gap at least 19ms: true".`,
            note: `A busy loop like the one in busy() freezes everything. It is used here only to simulate slow work. Never do that in real code.`
          },
          {
            heading: `3.2 Drift and self-correcting timers`,
            paragraphs: [
              `Every timer fires a little late, and with nested timers each lateness is added to the next cycle. A clock that adds one second per tick will slowly fall behind real time. For a stopwatch, a countdown, or a rhythm app that matters.`,
              `The fix is to stop trusting the tick count and compare with the real clock. Record the intended start time, calculate when the next tick should land, and set the next delay to the difference. The timer is then self-correcting: a late tick is followed by a shorter wait.`
            ],
            analogy: `A tour guide who says "meet back in 30 minutes" every time will slip further behind the plan after each delay. One who checks the watch and says "meet back at 3:30" stays on schedule.`,
            code: `const stepMs = 20;
const totalTicks = 5;
const startedAt = Date.now();
let tick = 0;

const next = () => {
  tick += 1;
  if (tick === totalTicks) {
    const elapsed = Date.now() - startedAt;
    console.log("ticks:", tick);
    console.log("within 30ms of the ideal 100ms:", Math.abs(elapsed - 100) < 30);
    return;
  }
  const ideal = startedAt + (tick + 1) * stepMs;
  setTimeout(next, Math.max(0, ideal - Date.now()));
};

setTimeout(next, stepMs);`,
            output: `Prints "ticks: 5" and "within 30ms of the ideal 100ms: true".`,
            note: `Use performance.now() instead of Date.now() for timing, since it is monotonic and not affected by clock changes.`
          }
        ]
      },
      {
        heading: `4. Zero delay, clamping, and the event loop`,
        paragraphs: [
          `setTimeout(fn, 0) does not run fn now. It places the callback in the timer queue, and the event loop will take it only after the current script and all pending microtasks are finished. That is why a zero-delay timer is a common way to say "after the current work, but soon". It defers; it does not interrupt.`,
          `The order of events in one turn of the loop is: run the current synchronous code, then drain the microtask queue (promise callbacks and queueMicrotask), then pick the next due timer or other task. Promises always get ahead of a zero-delay timeout, however the code is arranged. This ordering explains many "why does my log print in this order" puzzles.`,
          `Delays are also adjusted by the runtime. In Node, a delay below 1 is treated as 1. Browsers apply a minimum of 4 ms to timers nested more than five levels deep, and throttle timers in background tabs to at least one second. These clamps exist to protect battery and avoid runaway loops. They mean you should never rely on a very short delay for exact timing.`
        ],
        analogy: `Queueing at a coffee counter: whoever is being served finishes first, then the barista handles any quick questions from regulars (microtasks), and only then calls the next order from the numbered queue (timers).`,
        code: `setTimeout(() => console.log("timeout 0"), 0);
Promise.resolve().then(() => console.log("promise microtask"));
queueMicrotask(() => console.log("queueMicrotask"));
console.log("sync end");`,
        output: `Prints "sync end", then "promise microtask", then "queueMicrotask", then "timeout 0".`,
        note: `Microtasks run until the microtask queue is empty. A microtask that keeps adding microtasks can starve timers and rendering forever.`,
        mistakes: [
          `Using setTimeout with 0 to wait for a promise to finish. The promise callback runs first anyway, so the timer is unnecessary or hides a race.`,
          `Assuming a delay of 0 and a delay of 1 are different. Both are clamped to 1 ms in Node.`,
          `Depending on a short timer for animation timing. Use requestAnimationFrame in browsers for frame-aligned updates.`
        ],
        subsections: [
          {
            heading: `4.1 Splitting long work so the loop can breathe`,
            paragraphs: [
              `A loop over a big list blocks everything until it finishes: no clicks, no repaints, no other timers. Splitting the work into batches and scheduling each batch with a zero-delay timeout lets other tasks run between batches.`,
              `The trade-off is total time. Each hop through the queue adds overhead, so the whole job finishes a little later, but the page stays responsive. Pick a batch size that keeps each slice well under 50 ms.`
            ],
            analogy: `A cleaner mopping a long corridor pauses after each section so people can walk through, instead of closing the entire corridor for the whole job.`,
            code: `const invoices = Array.from({ length: 10 }, (_, i) => "INV-" + (i + 1));

setTimeout(() => console.log("a click was handled in between"), 0);

const processBatch = (start) => {
  const batch = invoices.slice(start, start + 4);
  console.log("processed", batch.join(", "));
  if (start + 4 < invoices.length) {
    setTimeout(() => processBatch(start + 4), 0);
  }
};

processBatch(0);`,
            output: `Prints "processed INV-1, INV-2, INV-3, INV-4", then "a click was handled in between", then "processed INV-5, INV-6, INV-7, INV-8", then "processed INV-9, INV-10".`,
            note: `For heavy computation in browsers, a Web Worker is better than slicing. Slicing is for medium jobs that must stay on the main thread.`
          },
          {
            heading: `4.2 Minimum delay and clamping rules`,
            paragraphs: [
              `Node treats any delay that is less than 1, not a number, or larger than 2147483647 (about 24.8 days) as 1 ms. The overflow case is nasty: a timer for 30 days fires almost immediately, with a TimeoutOverflowWarning. If you need a longer wait, chain shorter timers or store a target date.`,
              `Because 0, negative values, and 1 all become 1 ms, they behave the same and run in creation order. Timers with different durations are kept in separate lists, so mixing delays such as 1 and 2 can give an order that is not obvious. Browsers add their own rules on top, so measure on the platforms you ship to.`
            ],
            analogy: `A lift that cannot travel less than one floor treats a request for half a floor as a full one. Any request below the minimum is rounded up to it.`,
            code: `setTimeout(() => console.log("first: delay -5"), -5);
setTimeout(() => console.log("second: delay 0"), 0);
setTimeout(() => console.log("third: delay 1"), 1);

console.log("scheduled all three");`,
            output: `Prints "scheduled all three" and then "first: delay -5", "second: delay 0", "third: delay 1". All three delays are clamped to 1 ms, so they share one queue and run in creation order.`,
            note: `Do not build logic on the order of timers with different delays that are a millisecond or two apart. Chain with promises or nested timers when order matters.`
          }
        ]
      },
      {
        heading: `5. Debounce and throttle`,
        paragraphs: [
          `Some events fire in bursts: keystrokes in a search box, window resizing, scrolling, mouse movement. Running real work on every event is wasteful. Debounce and throttle are two ways to reduce the call rate, and both are built from a timer and a closure.`,
          `Debounce waits until the events stop. Every new event cancels the pending timer and starts a new one, so the function runs only after a quiet period. It suits search-as-you-type and autosave, where only the final value matters. Throttle runs the function at most once per time window, however many events arrive. It suits scroll and resize handlers, where you want regular updates but not hundreds per second.`,
          `Both helpers return a new function that wraps your original, which is the decorator pattern. They rely on a variable that persists between calls, usually the timer id, kept in a closure so each wrapped function has its own state.`
        ],
        analogy: `Debounce is the lift door that stays open while people keep stepping in, and closes only after a quiet moment. Throttle is a turnstile that lets one person through every few seconds no matter how many are queueing.`,
        code: `const debounce = (fn, wait) => {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), wait);
  };
};

const search = debounce((query) => console.log("searching for " + query), 60);

["b", "bo", "boo", "book"].forEach((query, i) => {
  setTimeout(() => search(query), i * 10);
});`,
        output: `Prints only "searching for book", about 60 ms after the last keystroke. The first three keystrokes were cancelled by the next one.`,
        note: `The timer variable lives in the closure of the returned function. Create one debounced function per input, not one per event.`,
        mistakes: [
          `Creating the debounced function inside the event handler, so each event gets its own timer and nothing is debounced.`,
          `Using debounce for a scroll animation. The handler waits until scrolling stops, so the animation freezes during the scroll. Throttle is right there.`,
          `Losing this or arguments in the wrapper. Use rest parameters and call the original with them, or use a regular function if you need this.`
        ],
        subsections: [
          {
            heading: `5.1 Debounce with leading edge and cancel`,
            paragraphs: [
              `The basic version runs the function at the end of the quiet period, which is called the trailing edge. Sometimes you want a response at the very first event and silence after it, for example a save button that must react instantly but should not save twice from rapid double clicks. That is the leading edge.`,
              `Adding a cancel method lets the caller drop a pending call, for example when a component is removed. A pending debounce timer is exactly the kind of leftover that causes updates on a dead screen.`
            ],
            analogy: `A doorbell that rings at the first press and ignores the rest for a moment, so an impatient visitor does not wake the whole house.`,
            code: `const debounce = (fn, wait, { leading = false } = {}) => {
  let timer;
  const wrapped = (...args) => {
    const callNow = leading && timer === undefined;
    clearTimeout(timer);
    timer = setTimeout(() => {
      timer = undefined;
      if (!leading) fn(...args);
    }, wait);
    if (callNow) fn(...args);
  };
  wrapped.cancel = () => { clearTimeout(timer); timer = undefined; };
  return wrapped;
};

const save = debounce(() => console.log("saved"), 30, { leading: true });
save(); save(); save();                 // only the first one fires
setTimeout(() => save(), 80);           // quiet period passed, fires again

const autosave = debounce(() => console.log("autosaved"), 30);
autosave();
autosave.cancel();                      // never prints`,
            output: `Prints "saved" immediately and "saved" again at about 80 ms. "autosaved" never prints because the call was cancelled.`,
            note: `Most utility libraries also offer a maxWait option, so a continuous stream of events cannot postpone the call forever.`
          },
          {
            heading: `5.2 Throttle: at most once per window`,
            paragraphs: [
              `A throttle runs the function immediately, then ignores further calls until a timer says the window is over. The simplest version uses a boolean lock and a timer that releases it. It drops the calls that arrive during the lock, which is fine for something like scroll position where only the latest matters.`,
              `If you must not lose the last event, a trailing version stores the latest arguments and runs them when the window closes. That is a small extension and worth adding when the final state matters.`
            ],
            analogy: `A water tap on a timer: it releases one cup of water every minute no matter how many times you press the button in between.`,
            code: `const throttle = (fn, wait) => {
  let locked = false;
  return (...args) => {
    if (locked) return;
    locked = true;
    fn(...args);
    setTimeout(() => { locked = false; }, wait);
  };
};

const onScroll = throttle((y) => console.log("position " + y), 150);

for (let i = 0; i < 6; i++) {
  setTimeout(() => onScroll(i * 100), i * 60);
}`,
            output: `Prints "position 0" and then "position 300". Events at 60 and 120 ms hit the lock, the event at 180 ms passes after the lock opens at about 150 ms, and the later ones hit the new lock.`,
            note: `Timing-based demos can vary a few milliseconds on a busy machine. The structure of the output stays the same.`
          }
        ]
      }
    ],
    challenge: `Write retry(task, attempts, delayMs) that calls the async function task(attemptNumber). If it throws, wait delayMs (doubling every time) and try again, up to the given number of attempts. If all attempts fail, rethrow the last error. Print a line each time you wait. Test it with a task that fails twice and succeeds on the third try.`,
    solution: `const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const retry = async (task, attempts, delayMs) => {
  for (let attempt = 1; attempt <= attempts; attempt++) {
    try {
      return await task(attempt);
    } catch (error) {
      if (attempt === attempts) throw error;
      console.log("attempt " + attempt + " failed, waiting " + delayMs + "ms");
      await sleep(delayMs);
      delayMs *= 2;
    }
  }
};

const flakyTask = async (attempt) => {
  if (attempt < 3) throw new Error("timeout");
  return "ok on try " + attempt;
};

retry(flakyTask, 5, 10).then(console.log);
// attempt 1 failed, waiting 10ms
// attempt 2 failed, waiting 20ms
// ok on try 3`,
    miniProject: {
      title: `Weather station poller with back-off, debounce, and a watchdog`,
      description: [
        `A weather station sends a reading every few milliseconds, but the sensor sometimes fails. The poller uses nested setTimeout, so each run decides its own next delay: back off when a read fails, reset after a success. A debounced summary prints once the readings stop, and a watchdog timer is cancelled with clearTimeout when the job finishes.`,
        `It combines setTimeout and clearTimeout, nested scheduling instead of setInterval, a closure-based debounce, and the idea that every wait is a minimum delay that the event loop honours after the current work.`
      ],
      code: `const debounce = (fn, wait) => {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), wait);
  };
};

const logSummary = debounce((text) => console.log("summary: " + text), 100);
const samples = [21.5, null, 22.0, 22.5, 23.0];
const collected = [];
let index = 0;
let delay = 10;

const watchdog = setTimeout(() => console.log("watchdog fired"), 500);

const poll = () => {
  const value = samples[index++];
  if (value === null) {
    delay *= 2;
    console.log("sensor failed, retry in " + delay + "ms");
  } else {
    delay = 10;
    collected.push(value);
    logSummary(collected.length + " readings, latest " + value);
  }
  if (collected.length === 4) {
    clearTimeout(watchdog);
    console.log("done: " + collected.join(", "));
    return;
  }
  setTimeout(poll, delay);
};

setTimeout(poll, delay);`,
      output: `Prints "sensor failed, retry in 20ms", then "done: 21.5, 22, 22.5, 23", and about 100 ms later "summary: 4 readings, latest 23". The watchdog never fires because it is cancelled when the fourth reading arrives.`
    },
    commonMistakes: [
      `Passing the result of a function call to setTimeout instead of the function itself, so it runs immediately.`,
      `Treating the delay as an exact time instead of a minimum.`,
      `Never clearing intervals and timeouts when the work that needed them is finished or the component is destroyed.`,
      `Using setInterval for asynchronous work that can take longer than the interval, so calls pile up.`,
      `Expecting setTimeout with 0 to run before promise callbacks. Microtasks always go first.`,
      `Blocking the thread with a loop and then wondering why every timer is late.`,
      `Using a delay larger than about 24.8 days, which overflows and fires almost at once.`,
      `Creating a debounced function inside an event handler, so every event gets a fresh timer.`
    ],
    bestPractices: [
      `Store the timer id and clear it in the same place that created it, including cleanup hooks and shutdown paths.`,
      `Prefer nested setTimeout over setInterval for polling and anything asynchronous, so runs never overlap.`,
      `Add a maximum retry count and a maximum delay to every back-off loop.`,
      `Compare against the real clock (performance.now or Date.now) when timing must be accurate, instead of counting ticks.`,
      `Use unref on housekeeping timers in Node so they do not keep the process alive.`,
      `Use debounce for "act when the user stops" and throttle for "act regularly while it continues".`,
      `Wrap setTimeout in a promise-based sleep helper to keep sequential waits readable with async and await.`,
      `Use requestAnimationFrame for visual updates and Web Workers for heavy computation instead of tiny timers.`
    ],
    prerequisites: [
      `You should be comfortable with functions as values, including passing a function to another function and writing arrow functions.`,
      `A basic understanding of closures helps in the debounce and throttle section.`,
      `Knowing that JavaScript runs on one thread and that promises exist is enough background for the event loop discussion.`
    ],
    summary: [
      `setTimeout runs a function once after at least the given delay. The delay is a lower bound because the callback waits until the call stack is clear.`,
      `The callback must be passed as a function, with extra arguments after the delay. Putting parentheses after the name calls it immediately.`,
      `clearTimeout and clearInterval cancel pending calls and are safe to call with stale or missing ids.`,
      `setInterval counts from the start of the previous run, so slow work can overlap or run back to back. Nested setTimeout guarantees a gap and lets each run choose its next delay.`,
      `A timer with delay 0 still waits for the current code and for all microtasks, so promise callbacks always run before it.`,
      `Runtimes clamp delays: Node treats values below 1 or above 2147483647 as 1 ms, and browsers throttle nested and background timers.`,
      `Debounce waits for quiet, throttle limits the rate. Both are closures around a timer, and both need cleanup when their owner goes away.`
    ],
    reviewQuestions: [
      {
        question: `Why does setTimeout(fn, 0) not run fn immediately?`,
        answer: `The callback is put in the timer queue and the event loop takes it only when the current script has finished and all pending microtasks have run. The delay is also clamped to at least 1 ms in Node. So it defers the call to a later turn of the loop.`,
        code: `setTimeout(() => console.log("timer"), 0);
Promise.resolve().then(() => console.log("promise"));
console.log("sync");
// sync, promise, timer`
      },
      {
        question: `What is the difference between setInterval and a recursive setTimeout?`,
        answer: `setInterval schedules the next run based on when the previous one started, so slow work can leave no gap or overlap with async work. A recursive setTimeout schedules the next run after the current one is done, so the delay is a guaranteed gap, and each run can choose a different delay.`
      },
      {
        question: `Implement debounce.`,
        answer: `Return a function that clears a stored timer and sets a new one on each call. The wrapped function runs only after the given quiet period. Keep the timer in a closure so each debounced function has independent state.`,
        code: `const debounce = (fn, wait) => {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), wait);
  };
};`
      },
      {
        question: `How does debounce differ from throttle?`,
        answer: `Debounce delays the call until events stop for a quiet period, so a burst results in one call at the end. Throttle allows a call at most once per time window, so a long burst produces regular calls. Use debounce for search and autosave and throttle for scroll and resize.`
      },
      {
        question: `Why can a long setTimeout delay fire immediately in Node?`,
        answer: `Delays are stored as a 32-bit signed integer. Anything above 2147483647 ms (about 24.8 days) overflows, and Node sets it to 1 ms after emitting a TimeoutOverflowWarning. Chain shorter timers or compare against a target date instead.`
      }
    ],
    faq: [
      {
        question: `How do I stop a setInterval in JavaScript?`,
        answer: `Store the value returned by setInterval and pass it to clearInterval. You can call it from inside the callback once a condition is met, or from a cleanup function when the owner of the timer is destroyed.`,
        code: `const id = setInterval(() => console.log("tick"), 1000);
setTimeout(() => clearInterval(id), 3500);`
      },
      {
        question: `Is setTimeout accurate?`,
        answer: `No, the delay is a minimum. Timers fire late if the thread is busy, and runtimes clamp very short delays. For accurate clocks, compare against Date.now or performance.now and correct the next delay.`
      },
      {
        question: `How do I pass arguments to a function in setTimeout?`,
        answer: `Put them after the delay, or wrap the call in an arrow function. Do not call the function in the first argument, because that runs it immediately.`,
        code: `setTimeout(console.log, 100, "hello", "world");`
      },
      {
        question: `Should I use setTimeout or setInterval for polling an API?`,
        answer: `Prefer a recursive setTimeout. It waits until the previous request has finished before scheduling the next one, so slow responses never overlap, and you can back off after errors.`
      }
    ],
    furtherReading: [
      { label: `MDN: setTimeout()`, url: `https://developer.mozilla.org/en-US/docs/Web/API/setTimeout` },
      { label: `MDN: setInterval()`, url: `https://developer.mozilla.org/en-US/docs/Web/API/setInterval` },
      { label: `MDN: The event loop`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Event_loop` },
      { label: `Node.js: Timers`, url: `https://nodejs.org/api/timers.html` }
    ],
    related: [
      { label: `Decorators and forwarding`, path: `/javascript/v1/advanced-working/decorators` },
      { label: `Microtasks and the event loop`, path: `/javascript/v1/promises/microtasks` },
      { label: `Callbacks`, path: `/javascript/v1/promises/callbacks` },
      { label: `Async and await`, path: `/javascript/v1/promises/async-await` }
    ],
    metaTitle: `JavaScript setTimeout and setInterval Guide | Learnbyte`,
    metaDescription: `Master JavaScript setTimeout and setInterval: clearing timers, nested timeouts vs intervals, zero delay, the event loop, debounce and throttle examples.`,
    keywords: [`javascript setTimeout`, `setInterval`, `clearTimeout`, `debounce`, `throttle`, `event loop`, `javascript timers`],
    level: `intermediate`,
    readTime: 18
  }
};
