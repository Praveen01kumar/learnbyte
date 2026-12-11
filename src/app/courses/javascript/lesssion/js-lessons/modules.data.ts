import { JavaScriptLesson } from '../fundamentals-lesson/fundamentals-lesson.interface';

export const modulesLessons: Record<string, JavaScriptLesson> = {
  modules: {
    title: 'JavaScript Modules: Organising Code Into Separate Files',
    subtitle: 'A map of the module system: what a module is, how files talk to each other, and where this part of the course goes.',
    introduction: [
      `Every program starts as one file. Then it grows. A shopping cart needs price rules, the price rules need a currency formatter, the formatter is wanted by the invoice page, and suddenly you are scrolling through two thousand lines trying to remember which helper is safe to rename. JavaScript modules are the language's answer to that mess: each file gets its own private space and chooses exactly what it shares.`,
      `This part of the course covers modules from three angles. First, what a module is and how a browser or Node decides to treat a file as one. Second, the export and import syntax you will type every day. Third, dynamic import(), which lets you load code only when somebody actually needs it. Together they explain why a modern project looks like a tree of small files rather than one giant script.`
    ],
    sections: [
      {
        heading: '1. What a module actually is',
        paragraphs: [
          `A module is a JavaScript file that the engine treats differently from a classic script. Its top-level variables stay inside the file. Nothing leaks onto the global object unless you deliberately put it there. The only way other files can see a value is if the module exports it, and the only way a file can use another file's value is by importing it.`,
          `There are two details that surprise newcomers. A module runs in strict mode automatically, so you never type "use strict". And a module is evaluated once, no matter how many files import it. The first import runs the file; every later import reuses the same result. That single fact explains how shared settings, caches and singletons work in modern JavaScript.`
        ],
        analogy: `Think of an office building where each team has its own locked room. Teams can pass notes through a mail slot, but nobody can walk into another room and move the furniture. The exports are the mail slot; the imports are the notes you decide to pick up.`,
        code: `// file: greeting.mjs
export function greet(visitor) {
  return 'Welcome, ' + visitor + '!';
}

// file: main.mjs
import { greet } from './greeting.mjs';
console.log(greet('Anika'));`,
        output: 'Welcome, Anika!'
      },
      {
        heading: '2. The road through this module',
        paragraphs: [
          `The next lesson, Modules, introduction, answers the "why" and the "how it loads". You will see the script type="module" attribute, why modules are always strict and always deferred, how the engine evaluates each file once, what top-level await and import.meta do, and how all of this differs from the CommonJS require() style you meet in older Node code.`,
          `Export and Import is the syntax lesson. It covers named exports, default exports, import * as namespaces, renaming with as, re-exports, live bindings, circular imports and the barrel files that many projects use to tidy their folders (along with the price they can quietly charge you at build time).`,
          `Dynamic imports closes the module. The import() function returns a promise, so you can load code on demand, pick an implementation at runtime, handle loading failures, and understand exactly what the module cache does when you import the same file twice.`
        ],
        analogy: `Reading the three lessons in order is like learning to run a library: first you learn what a shelf and a catalogue card are, then how books are lent between branches, then how to order a rare book only when a reader asks for it.`
      },
      {
        heading: '3. Why modules matter in real projects',
        paragraphs: [
          `Without modules, teams invent conventions: prefixes on global names, one big namespace object, a strict loading order of script tags. Every convention breaks the day two developers pick the same name. Modules push that responsibility into the language, so a name collision becomes impossible by default and a missing dependency becomes a clear error at load time.`,
          `Modules also let tools understand your code. A bundler can follow the import graph, drop functions nobody uses and split the output into chunks. Node and browsers can cache each file separately. Your editor can jump from a call to its definition. None of that works well when everything is a global variable.`,
          `There is a cost to know about as well. Every extra file is a potential network request in the browser, and every barrel file can pull in code you did not ask for. The lessons here show you how to get the benefits and keep the bill small.`
        ],
        analogy: `A kitchen with labelled drawers is faster to cook in than one big bin of utensils, even though opening a drawer takes a second. You pay a little for the structure and save a lot every time you look for something.`
      },
      {
        heading: '4. How to practise as you go',
        paragraphs: [
          `Module code needs real files, so the console of a browser tab is not enough. Make a scratch folder, save files with the .mjs extension and run them with node main.mjs. Node 20 treats .mjs as ES modules without any configuration, which keeps your experiments honest.`,
          `When a snippet in these lessons is split into several parts, each part starts with a comment such as // file: tickets.mjs. Copy each part into a file with that name in the same folder and run the last one. Break things on purpose: delete an export, misspell an import, create a cycle. The error messages are part of what you are learning.`
        ],
        analogy: `Learning modules by reading alone is like learning to drive from a manual. A parking lot and an empty afternoon teach you more than another chapter.`
      }
    ],
    challenge: `Create two files, wallet.mjs and main.mjs. In wallet.mjs export a function formatRupees(amount) that returns a string such as "Rs 250.00". In main.mjs import it and print the formatted value of 250.`,
    solution: `// file: wallet.mjs
export function formatRupees(amount) {
  return 'Rs ' + amount.toFixed(2);
}

// file: main.mjs
import { formatRupees } from './wallet.mjs';
console.log(formatRupees(250));`,
    summary: [
      `A module is a file with its own scope that shares only what it exports.`,
      `Modules are strict by default and evaluated once, which makes shared state predictable.`,
      `The three lessons that follow cover loading and scope, import and export syntax, and on-demand loading with import().`,
      `Real files are the best way to practise; use .mjs and run them with Node.`,
      `Structure costs a little in extra files and pays back in tooling, caching and fewer name collisions.`
    ],
    reviewQuestions: [
      {
        question: `What is the practical difference between a script and a module?`,
        answer: `A script shares the global scope with every other script and runs in sloppy mode unless it opts in. A module has its own scope, is always strict, runs once per URL, and can import and export values.`
      },
      {
        question: `Why can two modules both declare a top-level const named total without clashing?`,
        answer: `Top-level declarations in a module belong to that module's scope, not to the global object. Each file has its own total, and the other file can only see it if it is exported and imported.`
      },
      {
        question: `What does this snippet print, and why?`,
        answer: `It prints 5 tickets sold and then undefined. The report function can read the private counter, but main.mjs cannot see the name sold at all, because it was never exported.`,
        code: `// file: tickets.mjs
let sold = 0;
export const sell = (n) => (sold += n);
export const report = () => sold + ' tickets sold';

// file: main.mjs
import { sell, report } from './tickets.mjs';
sell(5);
console.log(report());
console.log(typeof sold);`
      }
    ],
    metaTitle: 'JavaScript Modules Overview | Learnbyte',
    metaDescription: 'A plain overview of JavaScript modules: what they are, how files share code, and a roadmap through import, export and dynamic import lessons.',
    keywords: ['javascript modules', 'es modules', 'import export', 'module system', 'dynamic import', 'javascript files'],
    level: 'intermediate',
    readTime: 6,
    faq: [
      {
        question: `Do I need a bundler to use JavaScript modules?`,
        answer: `No. Modern browsers and Node load ES modules natively. A bundler becomes useful when you want to cut the number of requests, drop unused code or compile TypeScript, but it is not required to learn modules.`
      },
      {
        question: `Which file extension should I use for modules?`,
        answer: `In Node, .mjs always means ES module, and a plain .js file is a module when the nearest package.json has "type": "module". Browsers only care about the script type and the MIME type, not the extension.`
      },
      {
        question: `Are JavaScript modules the same as classes or namespaces?`,
        answer: `No. A class describes a kind of object, while a module is a file-level boundary. A module can export classes, functions, constants or all of them together.`
      }
    ],
    furtherReading: [
      { label: 'MDN: JavaScript modules guide', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules' },
      { label: 'MDN: import statement', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/import' },
      { label: 'MDN: export statement', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/export' },
      { label: 'Node.js: ECMAScript modules', url: 'https://nodejs.org/api/esm.html' }
    ],
    related: [
      { label: 'Modules, introduction', path: '/javascript/v1/modules/modules-duction' },
      { label: 'Export and Import', path: '/javascript/v1/modules/export-and-import' },
      { label: 'Dynamic imports', path: '/javascript/v1/modules/dynamic-imports' }
    ]
  },
  'modules-duction': {
    title: 'JavaScript Modules Introduction: Scope, Strict Mode and Loading',
    subtitle: 'Why modules replaced global scripts, how the browser and Node load them, and what changes the moment a file becomes a module.',
    introduction: [
      `For years, the only way to split a JavaScript program into files was to add more script tags and hope the names never collided. One careless var in an analytics file could overwrite a variable in the checkout file, and the bug showed up only on the page where the scripts loaded in an unlucky order. JavaScript modules fix this at the language level: every file gets its own scope and has to declare what it shares.`,
      `This lesson explains what makes a file a module, how to load one with script type="module", why module code is always strict, why a module runs only once, and what top-level await and import.meta give you. It ends with the difference between ES modules and CommonJS, which is the question every Node developer hits sooner or later.`,
      `If you can write functions and objects, you are ready. You will need Node 20 or a recent browser, and a folder where you can save .mjs files.`
    ],
    sections: [
      {
        heading: '1. Why modules exist',
        paragraphs: [
          `A classic script runs in the global scope. Every top-level var and function declaration becomes a property of the global object, and every script on the page shares that one object. Two files that both say var cartTotal are not two variables; they are the same variable, and whichever script runs last wins.`,
          `Teams worked around this with naming prefixes, giant namespace objects and immediately-invoked function expressions. The workarounds hid names behind a function scope, but you still had to order script tags by hand and nothing told you when a dependency was missing. Modules keep the privacy idea and add explicit dependencies: a file states what it needs, and the engine loads and orders the files for you.`,
          `Internally, the engine builds a graph. It starts at one entry file, reads the import lines, fetches those files, reads their imports, and continues until the graph is complete. Only then does it run any code. That is why a typo in an import path fails before the first line of your program executes.`
        ],
        analogy: `Picture a shared whiteboard in a busy office. Anyone can write on it, and the last person to erase a number and write a new one decides what everybody else sees. Modules give each team its own notebook and a mail slot.`,
        code: `// Classic scripts: both files share one global scope (simulated in one snippet).
var cartTotal = 0;                 // checkout.js
function addItem(price) { cartTotal += price; }
addItem(40);

var cartTotal = 'none';            // analytics.js, written by another teammate
addItem(10);
console.log(cartTotal);`,
        output: 'none10 — the analytics script silently replaced the number with a string, and the next addition glued 10 onto it.',
        note: `The bug never throws an error. It just produces a wrong total on one page, which is the worst kind of bug to track down.`,
        mistakes: [
          `Assuming a var at the top of a script is private. It is a global, and any other script can read or overwrite it.`,
          `Relying on script tag order to satisfy dependencies. Moving one tag breaks the page with "ReferenceError: formatPrice is not defined".`,
          `Fixing collisions with ever longer global names such as shopCheckoutTotalV2 instead of giving the code a real scope.`
        ],
        subsections: [
          {
            heading: '1.1 Hiding names with an IIFE',
            paragraphs: [
              `Before modules, the usual fix was to wrap a file in a function and call it immediately. Variables declared inside that function are invisible outside it, and only the object you return is public. You will still meet this pattern in older libraries.`,
              `It works, but it is a convention rather than a rule. Nothing stops the next developer from forgetting the wrapper, and the wrapper cannot say which other files it depends on.`
            ],
            analogy: `It is like putting a sheet of paper over a spreadsheet and cutting a small window in it. Only the cells in the window are visible, but anyone can still lift the paper.`,
            code: `const ticketCounter = (() => {
  let sold = 0;                       // private
  return {
    sell(count) { sold += count; return sold; },
    report() { return sold + ' tickets sold'; }
  };
})();

ticketCounter.sell(3);
ticketCounter.sell(2);
console.log(ticketCounter.report());
console.log(typeof sold);`,
            output: '5 tickets sold, then undefined (the counter variable is private).',
            note: `Wrong way: forget the final () and you assign a function, not an object, to ticketCounter. Modules remove that class of slip.`
          },
          {
            heading: '1.2 The same idea as a real module',
            paragraphs: [
              `Here is the ticket counter rewritten as a module. The variable sold is simply not exported, so nothing outside the file can touch it. No wrapper function, no return object, no trailing parentheses to forget.`,
              `The importing file lists exactly what it wants. If tickets.mjs stops exporting report, the program fails at load time with a clear message instead of failing halfway through a checkout.`
            ],
            analogy: `A club membership office hands you a card with a printed list of what you may use. If the club removes the pool, the card is reissued; you find out at the door, not in the middle of a swim.`,
            code: `// file: tickets.mjs
let sold = 0;
export function sell(count) { sold += count; return sold; }
export function report() { return sold + ' tickets sold'; }

// file: main.mjs
import { sell, report } from './tickets.mjs';
sell(3);
sell(2);
console.log(report());
console.log(typeof sold);`,
            output: '5 tickets sold, then undefined (sold was never exported).',
            note: `Save both parts into the same folder and run node main.mjs. The .mjs extension tells Node to treat the file as an ES module.`
          }
        ]
      },
      {
        heading: '2. Loading a module with script type="module"',
        paragraphs: [
          `In a browser, a file becomes a module because of how you load it, not because of what is inside it. Write script type="module" src="./main.js" and the browser fetches main.js, then every file it imports, and runs them as modules. A plain script tag with no type attribute gives you the old global behaviour even if the file contains import lines, and the console shows "SyntaxError: Cannot use import statement outside a module".`,
          `Module scripts are deferred by default. The browser downloads them in parallel while it keeps parsing the HTML, and it runs them only after the document has been parsed, in the order the tags appear. You do not need the defer attribute; it has no extra effect on modules. Adding async instead tells the browser to run the module the moment it and its imports are ready, ignoring document order.`,
          `Module files must be served over HTTP with a JavaScript MIME type. Opening index.html from the file system fails with "Access to script at 'file:///.../main.js' from origin 'null' has been blocked by CORS policy", because module loading uses CORS and file URLs have no origin. Run any small local server instead.`
        ],
        analogy: `A deferred module is like a guest who waits in the lobby until the host has finished setting the table. Classic scripts stop and make everybody wait while they get seated.`,
        code: `// index.html (browser only)
//   <script type="module" src="./boot.js"></script>
//   <script src="./legacy.js"></script>

// file: boot.js
console.log('module runs when readyState is', document.readyState);

// file: legacy.js
console.log('classic runs when readyState is', document.readyState);`,
        output: 'The classic script logs first, with readyState "loading". The module logs second, with readyState "interactive", even though its tag comes first in the HTML.',
        mistakes: [
          `Opening a module page by double-clicking the HTML file and then wondering about the CORS error. Use a local dev server.`,
          `Leaving out type="module" on the entry script. The import line then throws "Cannot use import statement outside a module".`,
          `Serving .js files with a text/html MIME type, which the browser rejects with "Failed to load module script: Expected a JavaScript module script but the server responded with a MIME type of text/html".`
        ],
        subsections: [
          {
            heading: '2.1 Execution order and the async attribute',
            paragraphs: [
              `Several module scripts run in the order of their tags, after parsing. Each module also waits for its own imports, so a module never starts before everything it imports has been evaluated.`,
              `With the async attribute, the module becomes independent of order. That is useful for analytics or ads, and risky for anything that depends on another script having run first.`
            ],
            analogy: `Deferred modules queue at a ticket counter and are served in the order they arrived. Async modules are like couriers who deliver the moment their parcel is ready.`,
            code: `// index.html (browser only)
//   <script type="module" src="./first.js"></script>
//   <script type="module" src="./second.js"></script>
//   <script type="module" async src="./tracker.js"></script>

// file: first.js
console.log('first');
// file: second.js
console.log('second');
// file: tracker.js
console.log('tracker (order not guaranteed)');`,
            output: 'first and second always appear in that order. tracker can appear before, between or after them depending on how quickly it loads.',
            note: `Rule of thumb: use async only for scripts that do not talk to anything else on the page.`
          },
          {
            heading: '2.2 Inline modules and the nomodule fallback',
            paragraphs: [
              `A module script does not need a src. Put the code between the tags, and it can still use import. An inline module is deferred as well, and it has its own scope, so it will not pollute the page.`,
              `Very old browsers ignore script type="module" and run nothing. A second tag with the nomodule attribute is the reverse: modern browsers skip it, old ones run it. Today most teams drop that fallback, but you will meet it in older projects.`
            ],
            analogy: `A restaurant prints two menus: a modern one with today's specials and a simple card for guests who cannot read the new format. Each guest gets exactly one of them.`,
            code: `// index.html (browser only)
//   <script type="module">
//     import { report } from './tickets.mjs';
//     document.title = report();
//   </script>
//   <script nomodule>
//     document.title = 'Please update your browser';
//   </script>

// file: tickets.mjs
export const report = () => 'Tickets page ready';`,
            output: 'Modern browsers set the document title to "Tickets page ready"; browsers without module support show the fallback title.',
            note: `Inline modules are still fetched with CORS rules for their imports, so import paths need a server too.`
          }
        ]
      },
      {
        heading: '3. Strict mode and private scope',
        paragraphs: [
          `Module code is always in strict mode. You cannot opt out. Strict mode turns several silent mistakes into real errors: assigning to an undeclared name throws a ReferenceError instead of creating a global, writing to a frozen object throws a TypeError instead of being ignored, and the top-level value of this is undefined rather than the global object.`,
          `The scope rule is the second half. A top-level const, let, var or function in a module belongs to the module, not to the global object. Even a top-level var does not become a property of window or globalThis. Two files can each declare their own total and never meet.`,
          `Internally the engine creates a module environment record for each file. Exports are entries in that record, and imports are references to the same entries in another record. That is also why a plain script cannot use import: a script has no module record to attach the reference to.`
        ],
        analogy: `Strict mode is a library that actually enforces its rules. Before, the librarian waved you through when you walked off with a reference book. Now an alarm sounds and you find out immediately.`,
        code: `// strict.mjs  (run with: node strict.mjs)
console.log(this);                      // undefined at the top of a module

try {
  deliveryFee = 49;                     // undeclared name
} catch (error) {
  console.log(error.name + ': ' + error.message);
}

export {};                              // makes the file a module even without imports`,
        output: 'undefined, then "ReferenceError: deliveryFee is not defined".',
        note: `In a classic script the same assignment quietly creates a global variable named deliveryFee. That is how typos turn into shared state.`,
        mistakes: [
          `Expecting this at the top of a module to be window. It is undefined, so code like this.title = 'x' throws a TypeError.`,
          `Relying on var to publish a value for another script. Module top-level var does not create a global property.`,
          `Forgetting that every .mjs file and every type="module" script is strict, then copying sloppy-mode code into it and being surprised by new errors.`
        ],
        subsections: [
          {
            heading: '3.1 Silent failures become errors',
            paragraphs: [
              `Sloppy mode ignores a lot of illegal operations. Writing to a frozen object does nothing and gives no warning. In a module the same line throws, which is what you want while developing.`,
              `This is one reason migrated code sometimes starts failing after you rename .js to .mjs. The code was always wrong; it was just never told.`
            ],
            analogy: `A vending machine that swallows your coin without dispensing anything is sloppy mode. One that shows "out of order" before it takes the coin is strict mode.`,
            code: `// prices.mjs
const taxRates = Object.freeze({ standard: 0.18, reduced: 0.05 });

try {
  taxRates.standard = 0.2;
} catch (error) {
  console.log(error.name + ': ' + error.message);
}
console.log(taxRates.standard);

export {};`,
            output: 'TypeError: Cannot assign to read only property \'standard\' of object \'#<Object>\', then 0.18.',
            note: `Freezing is shallow. A nested object inside a frozen one can still be changed.`
          },
          {
            heading: '3.2 Top-level names stay private',
            paragraphs: [
              `Two modules can use the same top-level names without any conflict. Each module has its own scope, and only exported names are visible from outside.`,
              `You can confirm that nothing leaked by reading the same name from globalThis. It is undefined, because the declaration never touched the global object.`
            ],
            analogy: `Two apartments in the same building both have a drawer labelled cutlery. Neither tenant sees the other's drawer, and the building has no shared drawer at all.`,
            code: `// file: morning.mjs
const total = 120;
export const morningTotal = () => total;

// file: evening.mjs
const total = 340;
export const eveningTotal = () => total;

// file: main.mjs
import { morningTotal } from './morning.mjs';
import { eveningTotal } from './evening.mjs';
console.log(morningTotal(), eveningTotal(), globalThis.total);`,
            output: '120 340 undefined',
            note: `Sloppy-mode scripts doing the same thing would hit "SyntaxError: Identifier 'total' has already been declared" if both used const.`
          }
        ]
      },
      {
        heading: '4. Evaluated once: the module cache and the graph',
        paragraphs: [
          `A module is identified by its resolved URL. The first time the engine meets that URL, it fetches the file, parses it and runs the top-level code. The resulting module record is stored in a cache, and every later import of the same URL receives the same record. The file is not run again.`,
          `That is why a module can act as a singleton without any special code. If settings.mjs exports an object, every importer receives a reference to that one object. Changing a property in one place is visible everywhere.`,
          `Evaluation order follows the graph depth first. A module runs after all the modules it imports have run. Import statements are hoisted, so they take effect before the rest of the importing file, wherever you type them.`
        ],
        analogy: `A hotel keeps one guest register at the front desk. Every department checks the same book, and nobody photocopies it at the door.`,
        code: `// file: visitors.mjs
console.log('visitors.mjs evaluating');
export const log = [];
export function record(name) { log.push(name); return log.length; }

// file: desk.mjs
import { record } from './visitors.mjs';
export const checkIn = (name) => record(name);

// file: kiosk.mjs
import { record } from './visitors.mjs';
export const scan = (name) => record(name);

// file: main.mjs
import { checkIn } from './desk.mjs';
import { scan } from './kiosk.mjs';
import { log } from './visitors.mjs';
checkIn('Asha');
scan('Ravi');
checkIn('Meena');
console.log(log);`,
        output: '"visitors.mjs evaluating" appears once, then [ \'Asha\', \'Ravi\', \'Meena\' ]. Three files import visitors.mjs, but it runs a single time.',
        note: `Because of the cache, a module is a convenient place for shared state. It is also a convenient place for hidden global state, so use it on purpose.`,
        mistakes: [
          `Expecting an import to run the file again. A second import of the same URL returns the cached record.`,
          `Exporting a mutable object as configuration and then changing it from many files, which makes bugs hard to trace.`,
          `Assuming query strings are ignored. In the browser, main.js?v=1 and main.js?v=2 are different modules.`
        ],
        subsections: [
          {
            heading: '4.1 One instance shared by every importer',
            paragraphs: [
              `When two files import the same exported object, they hold references to one object. This is how a tiny settings module works across a whole app.`,
              `It also means two test files running in the same process share that state unless you reset it. Keep exported state small and give it a reset function.`
            ],
            analogy: `A shared whiteboard in the staff room: when one teacher changes the room number, the next teacher reads the new number.`,
            code: `// file: settings.mjs
export const settings = { theme: 'light', fontSize: 14 };

// file: toolbar.mjs
import { settings } from './settings.mjs';
export function darken() { settings.theme = 'dark'; }

// file: main.mjs
import { settings } from './settings.mjs';
import { darken } from './toolbar.mjs';
console.log(settings.theme);
darken();
console.log(settings.theme);`,
            output: 'light, then dark',
            note: `You can change properties of an imported object, but you cannot reassign the imported name itself. That rule is covered in the next lesson.`
          },
          {
            heading: '4.2 Evaluation order across the graph',
            paragraphs: [
              `Dependencies run first. If main imports a and b, and a imports c, the order is c, a, b, main. This depth-first, post-order rule is deterministic, so you can reason about initialisation without guessing.`,
              `Side-effect logging in modules is the quickest way to see the order for yourself. Remove it afterwards; modules that print on import are surprising to their users.`
            ],
            analogy: `Cooking a meal: you finish chopping the vegetables for the sauce before the sauce starts, and the sauce is done before the plates go out.`,
            code: `// file: c.mjs
console.log('c');

// file: a.mjs
import './c.mjs';
console.log('a');

// file: b.mjs
console.log('b');

// file: main.mjs
import './a.mjs';
import './b.mjs';
console.log('main');`,
            output: 'c, a, b, main (one per line).',
            note: `A bare import './c.mjs' with no names is valid. It runs the file for its side effects only.`
          }
        ]
      },
      {
        heading: '5. Top-level await and import.meta',
        paragraphs: [
          `Inside a module you can use await directly, without wrapping it in an async function. This is top-level await. A module that awaits something pauses its own evaluation, and every module that imports it waits as well. Modules that do not depend on it keep going.`,
          `It is handy for one-time setup: reading a configuration file, opening a connection, loading a WebAssembly file. It is also a way to make an entire import graph start slowly, because a slow await at the bottom delays everything above it. Use it for setup that really is required before anything else.`,
          `import.meta is an object the engine fills in for each module. The most useful property is url, the full URL of the current file. In a browser it is an http address, and in Node it is a file:// URL. Node 20.11 and later also provide import.meta.dirname and import.meta.filename, which are the string forms for local files.`
        ],
        analogy: `Top-level await is the hotel receptionist who will not hand you a key until the room is cleaned. Guests waiting for that room queue behind it; guests with other rooms walk straight in.`,
        code: `// file: prices.mjs
const response = await new Promise((resolve) => {
  setTimeout(() => resolve({ usdToEur: 0.9 }), 50);   // stands in for a network call
});
export const rate = response.usdToEur;

// file: main.mjs
import { rate } from './prices.mjs';
console.log('rate ready:', rate);`,
        output: 'rate ready: 0.9 (printed after about 50 ms, because main.mjs waited for prices.mjs).',
        note: `Top-level await only works in modules. In a CommonJS file you get "SyntaxError: await is only valid in async functions and the top level bodies of modules".`,
        mistakes: [
          `Using top-level await in a classic script or a .cjs file.`,
          `Putting a slow network call at the top of a widely imported module, which delays startup of the whole app.`,
          `Forgetting that a rejected top-level await makes the whole module fail to load, and every importer fails with it.`
        ],
        subsections: [
          {
            heading: '5.1 What a pending await blocks',
            paragraphs: [
              `Only the modules that import the waiting module have to wait. Sibling modules can finish in the meantime, which is why the order of log lines below is not the order of the import statements.`,
              `When you have two independent setups, put them in two modules rather than one. They then run side by side instead of one after the other.`
            ],
            analogy: `Two chefs prepare different dishes. The one waiting for dough to rise does not stop the other from plating a salad, but the waiter cannot serve the whole table until both are ready.`,
            code: `// file: slow.mjs
await new Promise((resolve) => setTimeout(resolve, 40));
console.log('slow ready');

// file: quick.mjs
console.log('quick ready');

// file: main.mjs
import './slow.mjs';
import './quick.mjs';
console.log('main');`,
            output: 'quick ready, slow ready, main (one per line). main starts only when both imports have finished.',
            note: `Evaluation of siblings overlaps only when one of them awaits. Synchronous modules still run strictly one after another.`
          },
          {
            heading: '5.2 import.meta.url for locating files',
            paragraphs: [
              `Modules have no __dirname or __filename. To find a file next to the current module, build a URL relative to import.meta.url. That works the same way in browsers and in Node, which is why it is the portable choice.`,
              `When you need a file system path in Node, convert the URL with fileURLToPath from the node:url module.`
            ],
            analogy: `The module's address is on the door. If you want to deliver a parcel to the room next to it, you do not need to know the street name; you just say "next door".`,
            code: `// where.mjs
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const here = fileURLToPath(import.meta.url);
console.log(path.basename(here));

const dataUrl = new URL('./data.json', import.meta.url);
console.log(dataUrl.href.endsWith('/data.json'));`,
            output: 'where.mjs, then true',
            note: `new URL('./data.json', import.meta.url) resolves relative to the module, not to the folder you ran node from. That is the usual bug with relative paths in fs calls.`
          }
        ]
      },
      {
        heading: '6. ES modules versus CommonJS, and the Node setup',
        paragraphs: [
          `Node started with CommonJS: require() to load a file synchronously, module.exports to share values, and the variables __dirname and __filename in every file. ES modules arrived later and are the standard in browsers and in Node. They use import and export, are loaded asynchronously, and are always strict.`,
          `Node decides which system to use per file. A .mjs file is always an ES module, a .cjs file is always CommonJS, and a .js file follows the nearest package.json: with "type": "module" it is an ES module, otherwise it is CommonJS. Mixing the two works in one direction easily. ESM can import CommonJS, but a CommonJS file cannot use a static import and, in Node 20, cannot require() an ES module; it gets "Error [ERR_REQUIRE_ESM]: require() of ES Module ... not supported".`,
          `The deepest difference is what you receive. CommonJS hands you a copy of the exported values at the moment of require. An ES import creates a live link to the exporter's variable. The next lesson shows that difference with code.`
        ],
        analogy: `CommonJS is like photocopying a page of a ledger: you hold a snapshot. An ES import is like a window onto the ledger itself: when the page changes, your view changes with it.`,
        code: `// file: tax.cjs  (CommonJS)
exports.rate = 0.18;
exports.addTax = (amount) => Math.round(amount * (1 + exports.rate));

// file: main.mjs  (ES module)
import tax, { rate } from './tax.cjs';
console.log(rate);
console.log(tax.addTax(200));`,
        output: '0.18, then 236',
        note: `ES modules can import a CommonJS file: the default import is the whole module.exports object, and named imports work when Node can detect the names.`,
        mistakes: [
          `Writing import in a .js file with no "type": "module" in package.json and getting "SyntaxError: Cannot use import statement outside a module".`,
          `Using require or __dirname in an ES module and seeing "ReferenceError: require is not defined in ES module scope, you can use import instead".`,
          `Forgetting file extensions in Node ES module imports. Node reports "ERR_MODULE_NOT_FOUND: Cannot find module ... imported from ..." and may suggest the right path.`
        ],
        subsections: [
          {
            heading: '6.1 package.json type and the missing CommonJS globals',
            paragraphs: [
              `Adding "type": "module" to package.json switches every .js file below it into ES module mode. In that mode require, module, exports, __filename and __dirname do not exist. If you still need CommonJS for one file, name it .cjs.`,
              `This is the first thing to check when a copied snippet from an older tutorial refuses to run. Look at the file extension and at package.json before you look at the code.`
            ],
            analogy: `It is like a country that switches the side of the road its cars drive on. Same cars and same streets, but every driver has to follow the new rule from day one.`,
            code: `// package.json (excerpt)
//   { "name": "ticket-desk", "type": "module" }

// check.mjs
console.log(typeof require, typeof module, typeof __dirname);
export {};`,
            output: 'undefined undefined undefined',
            note: `In a CommonJS file the same line prints "function object string".`
          },
          {
            heading: '6.2 Crossing the line between the two systems',
            paragraphs: [
              `A CommonJS file can load an ES module with dynamic import(), because that returns a promise and does not need synchronous loading. An ES module can load CommonJS with a normal import, or with createRequire from node:module when it wants a require function.`,
              `Pick one system for each project and treat the other as a boundary. A mixed codebase with require inside half the files and import inside the rest is hard to maintain.`
            ],
            analogy: `Two offices use different languages. A translator can carry messages across, but you would not hold every meeting through one.`,
            code: `// file: report.mjs
export const title = () => 'Monthly report';

// file: legacy.cjs
import('./report.mjs').then((report) => {
  console.log(report.title());
});`,
            output: 'Monthly report',
            note: `Run node legacy.cjs. The dynamic import is the only door from CommonJS into an ES module on Node 20.`
          }
        ]
      }
    ],
    challenge: `Create settings.mjs that exports an object { language: 'en' } and counter.mjs that logs "counter loaded" and exports a function next(). Import both from main.mjs twice (import the settings from two different helper files) and show that "counter loaded" prints only once. Then print import.meta.url.endsWith('main.mjs').`,
    solution: `// file: settings.mjs
export const settings = { language: 'en' };

// file: counter.mjs
console.log('counter loaded');
let value = 0;
export const next = () => ++value;

// file: helperA.mjs
import { next } from './counter.mjs';
export const first = () => next();

// file: helperB.mjs
import { next } from './counter.mjs';
export const second = () => next();

// file: main.mjs
import { first } from './helperA.mjs';
import { second } from './helperB.mjs';
console.log(first(), second());
console.log(import.meta.url.endsWith('main.mjs'));`,
    miniProject: {
      title: 'Ticket desk with a private counter',
      description: [
        `Build a tiny ticket desk made of three modules. The counter module keeps the number of tickets sold private, the pricing module exports a rate, and main.mjs combines them.`,
        `The project uses what the lesson covered: private scope, a shared instance imported by two files, evaluation order, and strict mode catching a mistake.`
      ],
      code: `// file: counter.mjs
console.log('counter ready');
let sold = 0;
export function sell(count) { sold += count; return sold; }
export function soldSoFar() { return sold; }

// file: pricing.mjs
export const ticketPrice = 250;
export const totalFor = (count) => count * ticketPrice;

// file: desk.mjs
import { sell } from './counter.mjs';
import { totalFor } from './pricing.mjs';
export function bookTickets(count) {
  sell(count);
  return totalFor(count);
}

// file: main.mjs
import { bookTickets } from './desk.mjs';
import { soldSoFar } from './counter.mjs';
console.log(bookTickets(2));
console.log(bookTickets(3));
console.log(soldSoFar());
try {
  undeclaredDiscount = 10;
} catch (error) {
  console.log(error.name);
}`,
      output: 'counter ready, 500, 750, 5, ReferenceError (one per line). counter.mjs runs once even though two modules import it.'
    },
    commonMistakes: [
      `Opening an HTML file from disk and loading modules through file://. Browsers block this with a CORS error; use a local server.`,
      `Leaving off the file extension in a Node ES module import. Node does not guess extensions for ES modules.`,
      `Using require, module.exports or __dirname inside an ES module.`,
      `Writing import in a .js file when package.json has no "type": "module".`,
      `Putting slow top-level await at the root of a module that many others import.`,
      `Exporting a mutable object as global configuration and changing it from several files.`,
      `Assuming a top-level var in a module creates a global variable.`
    ],
    bestPractices: [
      `Give every module one clear job and keep its exports small.`,
      `Use the .mjs extension or "type": "module" consistently so that tools and teammates know what a file is.`,
      `Prefer new URL(..., import.meta.url) over hand-built paths when loading neighbouring files.`,
      `Keep top-level code in a module cheap. Anything slow belongs behind a function that is called on demand.`,
      `Do not print from a module at import time except while debugging evaluation order.`,
      `Expose shared state through functions rather than a freely editable object when more than one team will touch it.`,
      `Treat CommonJS as a boundary and do not mix require and import within the same file group.`
    ],
    prerequisites: [
      `You should know how to declare variables with const and let and how scope works inside functions.`,
      `You should be comfortable writing functions, arrow functions and plain objects.`,
      `You need Node 20 or a current browser and a way to save files with a custom extension.`
    ],
    summary: [
      `Classic scripts share one global scope, which makes name collisions silent and hard to find.`,
      `A module has its own scope, is always in strict mode and shares only what it exports.`,
      `In a browser, script type="module" is what turns a file into a module; it is deferred by default.`,
      `The engine builds the import graph first, then evaluates dependencies before the files that need them.`,
      `Each module URL is evaluated once, so exported objects behave like shared singletons.`,
      `Top-level await pauses the module and everything that imports it; import.meta.url tells you where the file lives.`,
      `In Node, .mjs and "type": "module" select ES modules; .cjs and the default select CommonJS.`
    ],
    reviewQuestions: [
      {
        question: `Why does a module not need "use strict"?`,
        answer: `Module code is always evaluated in strict mode by the language specification. There is no way to run a module in sloppy mode.`
      },
      {
        question: `Three files import the same module. How many times does its top-level code run?`,
        answer: `Once. The engine caches the module record by URL, so later imports reuse the same record and the same exported values.`
      },
      {
        question: `What is the value of this at the top level of an ES module, and how does that differ from a classic script?`,
        answer: `It is undefined. In a classic browser script it is the global object, window.`,
        code: `// top.mjs
console.log(this);
export {};`
      },
      {
        question: `Why can a CommonJS file not simply require() an ES module in Node 20?`,
        answer: `ES modules load asynchronously and can contain top-level await, so a synchronous require cannot be guaranteed to finish. Node 20 throws ERR_REQUIRE_ESM. Use dynamic import() from the CommonJS side.`
      }
    ],
    metaTitle: 'JavaScript Modules Introduction | Learnbyte',
    metaDescription: 'Learn JavaScript modules from scratch: module scope, strict mode, script type module, evaluation order, top-level await and CommonJS versus ESM in Node.',
    keywords: ['javascript modules', 'es modules', 'script type module', 'commonjs vs esm', 'top-level await', 'import.meta', 'strict mode'],
    level: 'intermediate',
    readTime: 17,
    faq: [
      {
        question: `What is a JavaScript module?`,
        answer: `A module is a file with its own scope that shares values only through export and imports values from other files with import. It runs in strict mode and is evaluated once per URL.`
      },
      {
        question: `Why do I get "Cannot use import statement outside a module"?`,
        answer: `The file is being treated as a classic script or a CommonJS file. In the browser add type="module" to the script tag. In Node use the .mjs extension or set "type": "module" in package.json.`
      },
      {
        question: `How do I use __dirname in an ES module?`,
        answer: `It does not exist there. Build the path from import.meta.url with fileURLToPath, or on Node 20.11 and later read import.meta.dirname.`,
        code: `import { fileURLToPath } from 'node:url';
import path from 'node:path';
const dirname = path.dirname(fileURLToPath(import.meta.url));
console.log(path.basename(dirname).length > 0);`
      },
      {
        question: `Is top-level await safe to use in production?`,
        answer: `Yes in modules on current browsers and on Node 14.8 and later, as long as the awaited work is quick or truly required. A slow top-level await delays every module that imports that file.`
      }
    ],
    furtherReading: [
      { label: 'MDN: JavaScript modules guide', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules' },
      { label: 'MDN: import.meta', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/import.meta' },
      { label: 'Node.js: ECMAScript modules', url: 'https://nodejs.org/api/esm.html' },
      { label: 'Node.js: Modules packages and the type field', url: 'https://nodejs.org/api/packages.html' },
      { label: 'ECMAScript specification: Modules', url: 'https://tc39.es/ecma262/' }
    ],
    related: [
      { label: 'Export and Import', path: '/javascript/v1/modules/export-and-import' },
      { label: 'Dynamic imports', path: '/javascript/v1/modules/dynamic-imports' },
      { label: 'Variable scope', path: '/javascript/v1/advanced-working/variable-scope' },
      { label: 'Async and await', path: '/javascript/v1/promises/async-await' }
    ]
  },
  'export-and-import': {
    title: 'JavaScript Export and Import: Named, Default and Re-exports',
    subtitle: 'The complete syntax for sharing values between files, plus the behaviours that catch people out: live bindings, cycles and barrel files.',
    introduction: [
      `Splitting code into files only helps if the files can share things safely. JavaScript export and import statements are how a module publishes functions, classes and constants and how another module picks them up. The syntax looks small, but it has several forms, and choosing the wrong one leads to renamed-by-accident imports, confusing errors and slow builds.`,
      `In this lesson you will write named and default exports, import everything as a namespace, rename on the way in and out, re-export from another file, and see why an imported value is a live link rather than a copy. Then come the two advanced topics that bite real projects: circular imports and barrel files.`,
      `Every multi-file snippet here is split into labelled parts. Save each part under the name in its // file: comment and run the last part with Node 20.`
    ],
    sections: [
      {
        heading: '1. Named exports and imports',
        paragraphs: [
          `A named export attaches a name to a value. You can put the export keyword in front of a declaration, or list names in braces. The importing file must use the same name inside braces. Names are matched exactly, including capital letters, so canBorrow and canborrow are different exports.`,
          `Internally, the module's environment record gets one entry per exported name, and an import creates a binding that points at that entry. That is why a bad name is caught while the engine is linking the graph, before any code runs: "SyntaxError: The requested module './library.mjs' does not provide an export named 'canBorow'".`,
          `You can export as many names as you like. Exports can be const, let, var, function, async function, generator functions and classes. What you cannot do is export inside a block, an if statement or a function; export is a top-level statement only.`
        ],
        analogy: `A library desk keeps a printed list of items a visitor may borrow. You ask for something by its exact title on the list. If you misspell it, the desk tells you straight away that it is not on the list, before you walk into the stacks.`,
        code: `// file: library.mjs
export const MAX_LOANS = 3;
export function canBorrow(activeLoans) { return activeLoans < MAX_LOANS; }
export class Member {
  constructor(name) { this.name = name; this.loans = 0; }
}

// file: main.mjs
import { MAX_LOANS, canBorrow, Member } from './library.mjs';
const ravi = new Member('Ravi');
ravi.loans = 2;
console.log(MAX_LOANS, canBorrow(ravi.loans), canBorrow(3));`,
        output: '3 true false',
        note: `The path must start with ./ or ../ (or be a full URL or package name). A bare './library' without the extension fails in Node with ERR_MODULE_NOT_FOUND.`,
        mistakes: [
          `Misspelling a name in the import braces. You get "does not provide an export named" at link time.`,
          `Forgetting the file extension in Node: "Error [ERR_MODULE_NOT_FOUND]: Cannot find module ... imported from ...".`,
          `Writing export inside an if or a function, which is a SyntaxError. Conditional loading needs dynamic import() instead.`
        ],
        subsections: [
          {
            heading: '1.1 Inline exports versus one export list',
            paragraphs: [
              `You can mark each declaration with export as you write it, or declare everything normally and put one export { ... } line at the bottom. The two forms mean the same thing. The list form has a real advantage: a reader sees the public surface of the file in one place.`,
              `The list can also export names that are declared later in the file, because exports refer to bindings, not to values at that line.`
            ],
            analogy: `Some shops put a price sticker on each item. Others hang a single menu board at the door. Both tell you what is for sale; the board is quicker to scan.`,
            code: `// file: parking.mjs
const totalBays = 40;
let occupied = 12;

function freeBays() { return totalBays - occupied; }
function park(count) { occupied += count; }

export { freeBays, park };

// file: main.mjs
import { freeBays, park } from './parking.mjs';
console.log(freeBays());
park(5);
console.log(freeBays());`,
            output: '28, then 23',
            note: `totalBays and occupied stay private. Only the two names inside the braces leave the file.`
          },
          {
            heading: '1.2 Importing everything as a namespace',
            paragraphs: [
              `import * as name from './file.mjs' collects all named exports into a single module namespace object. You then write name.something. This is helpful when a file exports many related helpers, or when you want the call site to show where a function came from.`,
              `The namespace object is special. It has a null prototype, its keys are sorted alphabetically, and you cannot add, delete or assign properties on it.`
            ],
            analogy: `Instead of picking items off the menu one by one you take the whole tray and label it "kitchen", so everyone sees kitchen.knife and kitchen.spoon.`,
            code: `// file: temperature.mjs
export const celsiusToFahrenheit = (c) => c * 9 / 5 + 32;
export const celsiusToKelvin = (c) => c + 273.15;

// file: main.mjs
import * as temperature from './temperature.mjs';
console.log(Object.keys(temperature));
console.log(temperature.celsiusToFahrenheit(25));
console.log(temperature.celsiusToKelvin(0));
console.log(Object.getPrototypeOf(temperature));`,
            output: '[ \'celsiusToFahrenheit\', \'celsiusToKelvin\' ], 77, 273.15, null (one per line).',
            note: `Bundlers can still drop unused functions from a namespace import in most cases, but passing the whole namespace object around as a value makes that harder.`
          }
        ]
      },
      {
        heading: '2. Default exports',
        paragraphs: [
          `Each module may have one default export, written export default. It represents the main thing the file offers. The importer receives it without braces and picks its own local name: import scaleRecipe from './recipe.mjs'. The default can be a function, a class, an object, or any expression.`,
          `Under the hood, a default export is just a named export whose name is the string "default". That is why you can also write import { default as scaleRecipe } from './recipe.mjs', and why a dynamic import() result has a property called default.`,
          `The ease of naming the default whatever you like is both the appeal and the trap. Two files can import the same function under different names, and a search for the function's name then finds only half the usages.`
        ],
        analogy: `A restaurant has one signature dish. Guests call it "the house special" or "the usual" depending on who is asking, but the kitchen only has one recipe behind it.`,
        code: `// file: recipe.mjs
export default function scaleRecipe(ingredients, factor) {
  return ingredients.map(({ name, grams }) => ({ name, grams: grams * factor }));
}

// file: main.mjs
import scaleRecipe from './recipe.mjs';
const dough = [{ name: 'flour', grams: 250 }, { name: 'water', grams: 160 }];
console.log(scaleRecipe(dough, 2));`,
        output: '[ { name: \'flour\', grams: 500 }, { name: \'water\', grams: 320 } ]',
        note: `If you write import { scaleRecipe } from './recipe.mjs' for a default export, you get "does not provide an export named 'scaleRecipe'".`,
        mistakes: [
          `Putting braces around a default import, or leaving them off a named one.`,
          `Using many differently named imports of the same default in one codebase, which breaks search and refactoring.`,
          `Trying to write two defaults in one file. The second gives "SyntaxError: Duplicate export of 'default'".`
        ],
        subsections: [
          {
            heading: '2.1 Default or named: choosing',
            paragraphs: [
              `Named exports force the same name everywhere. That makes autocompletion, search and rename tools work well, and it is the safer default for libraries and shared code. A default export suits a file that is truly about one thing: a single class, a React-style component, a configuration object.`,
              `Many teams settle on named exports only. The decision matters less than applying it consistently.`
            ],
            analogy: `A named export is a person with a name badge. A default export is "the manager" who anybody can address with any nickname.`,
            code: `// file: invoice.mjs
export default function totalWithTax(amount) { return amount * 1.18; }

// file: main.mjs
import totalWithTax from './invoice.mjs';
import grandTotal from './invoice.mjs';      // same function, different local name
import { default as payable } from './invoice.mjs';
console.log(totalWithTax === grandTotal, grandTotal === payable);
console.log(Math.round(payable(100)));`,
            output: 'true true, then 118',
            note: `Searching the repository for totalWithTax would miss the two other names. That is the cost of unconstrained default naming.`
          },
          {
            heading: '2.2 Mixing default and named, and what gets exported',
            paragraphs: [
              `A module can have both a default and named exports. You import them together with import def, { named } from ... . The default always comes first.`,
              `Two edge cases are worth knowing. An anonymous default function gets the name "default". And export default expression exports the value of the expression at that moment: it is not a live link to a variable, so later reassignments of a variable you passed in are not seen by importers.`
            ],
            analogy: `A bakery sells one signature loaf at the counter, and also lists a few side items on a card. You can ask for both in one order.`,
            code: `// file: scores.mjs
export default function () { return 'average'; }
export const PASS_MARK = 40;

// file: main.mjs
import compute, { PASS_MARK } from './scores.mjs';
console.log(compute.name, PASS_MARK);
console.log(compute());`,
            output: 'default 40, then average',
            note: `Prefer a named function after default (export default function average() ...) so stack traces show a useful name.`
          }
        ]
      },
      {
        heading: '3. Renaming and re-exporting',
        paragraphs: [
          `Both sides can rename. The exporter writes export { internalName as publicName }, and the importer writes import { publicName as localName }. Renaming on import is the standard way to resolve two modules that export the same name, or to give a long name a shorter one.`,
          `A re-export forwards names from another module without creating a local binding. export { x } from './other.mjs' publishes x, but you cannot use x inside the re-exporting file. export * from './other.mjs' forwards every named export except default, and export * as util from './other.mjs' publishes the other module's namespace as a single name.`,
          `Because renaming exists, the name a function has inside a file does not need to match the public API. That helps you refactor internal names without breaking importers.`
        ],
        analogy: `A shop sells goods under its own label. Inside the warehouse the box says "SKU-8841", but the shelf label says "Notebook, A5". Customers only see the shelf label.`,
        code: `// file: cart.mjs
function sumOfPrices(items) { return items.reduce((sum, item) => sum + item.price, 0); }
export { sumOfPrices as cartTotal };

// file: main.mjs
import { cartTotal as total } from './cart.mjs';
console.log(total([{ price: 120 }, { price: 80 }]));`,
        output: '200',
        note: `Rename on import; avoid renaming a default into something unrelated, or the next reader will not recognise it.`,
        mistakes: [
          `Using the original name after renaming it: after import { cartTotal as total } the name cartTotal is not defined in the importer.`,
          `Using export { x } from './other.mjs' and then expecting to call x in the same file.`,
          `Expecting export * to include the default export. It does not.`
        ],
        subsections: [
          {
            heading: '3.1 Re-exporting from another module',
            paragraphs: [
              `Re-exports let a folder expose a clean entry file. The importer says import { formatDate } from './utils/index.mjs' and never learns that the function lives in date.mjs.`,
              `export * as name from creates a namespace under a single name, which is useful for grouping.`
            ],
            analogy: `A reception desk forwards your enquiry to the right department. You never learn which room the answer came from.`,
            code: `// file: date.mjs
export const formatDay = (d) => d.toISOString().slice(0, 10);

// file: money.mjs
export const formatMoney = (v) => 'Rs ' + v.toFixed(2);
export default 'ignored by export *';

// file: index.mjs
export { formatDay } from './date.mjs';
export * as money from './money.mjs';

// file: main.mjs
import { formatDay, money } from './index.mjs';
console.log(formatDay(new Date('2025-03-09T10:00:00Z')));
console.log(money.formatMoney(5), money.default);`,
            output: '2025-03-09, then "Rs 5.00 ignored by export *"',
            note: `export * as money keeps default under money.default; plain export * would have dropped it.`
          },
          {
            heading: '3.2 Name clashes with export *',
            paragraphs: [
              `If two export * lines forward the same name, the engine treats the name as ambiguous. The module still loads, but importing that name fails with a link-time error. The fix is to rename one of them explicitly or to export names individually.`,
              `Explicit exports beat star exports whenever the API matters. A star export can silently start exporting new names when a source file changes.`
            ],
            analogy: `Two couriers both claim parcel 17. Rather than guess, the sorting office refuses to deliver it until someone decides.`,
            code: `// file: a.mjs
export const format = 'a';
// file: b.mjs
export const format = 'b';
// file: all.mjs
export * from './a.mjs';
export * from './b.mjs';
// file: main.mjs
try {
  await import('./check.mjs');
} catch (error) {
  console.log(error.name + ': ' + error.message);
}
// file: check.mjs
import { format } from './all.mjs';
console.log(format);`,
            output: 'SyntaxError: The requested module \'./all.mjs\' contains conflicting star exports for name \'format\'',
            note: `Fix: in all.mjs write export { format as formatA } from './a.mjs' and export { format as formatB } from './b.mjs'.`
          }
        ]
      },
      {
        heading: '4. Live bindings',
        paragraphs: [
          `An imported name is not a copy of the exported value. It is a read-only view of the exporter's variable. If the exporting module changes that variable later, every importer sees the new value the next time it reads the name. These are called live bindings.`,
          `The importer cannot assign to an imported name. The binding behaves like a const in the importing file, even when the exporter declared it with let. Only the module that owns the variable may change it, usually through an exported function.`,
          `Live bindings are what make circular imports workable and let a module publish state that changes over time. They are also the biggest difference from CommonJS, where require returns a copy of the exported value at that moment.`
        ],
        analogy: `A live binding is a shop window. The display changes when the owner rearranges it, and everyone looking in sees the new arrangement. You cannot reach through the glass and move things yourself.`,
        code: `// file: wallet.mjs
export let balance = 100;
export function deposit(amount) { balance += amount; }

// file: main.mjs
import { balance, deposit } from './wallet.mjs';
console.log(balance);
deposit(50);
console.log(balance);`,
        output: '100, then 150',
        note: `The importing file did nothing to refresh balance. Reading the name always goes back to the exporter's variable.`,
        mistakes: [
          `Trying to assign to an imported name. You get "TypeError: Assignment to constant variable."`,
          `Destructuring an imported object into local variables and expecting them to update. The destructured locals are ordinary copies.`,
          `Assuming a default export of a primitive stays live. export default balance exports the value at that moment.`
        ],
        subsections: [
          {
            heading: '4.1 CommonJS copies, ES modules link',
            paragraphs: [
              `Here is the same wallet in CommonJS. The object returned by require holds the value of balance that existed when the file was first loaded. Later changes happen to the local variable and are not copied across.`,
              `That behaviour is why code ported from require to import sometimes changes meaning: reads that used to be stale become fresh.`
            ],
            analogy: `A printed bank statement shows the balance on the day it was printed. Online banking shows the balance right now.`,
            code: `// file: wallet.cjs
let balance = 100;
function deposit(amount) { balance += amount; }
module.exports = { balance, deposit };

// file: main.mjs
import wallet from './wallet.cjs';
console.log(wallet.balance);
wallet.deposit(50);
console.log(wallet.balance);`,
            output: '100, then 100 (the copied balance never changes).',
            note: `If a CommonJS module must publish changing state, export a getter function or an object whose property you mutate.`
          },
          {
            heading: '4.2 Read-only for importers: what to do instead',
            paragraphs: [
              `Writing to an imported binding throws, and so does writing through the namespace object. If other files need to change the value, the owner must export a function that does it.`,
              `This keeps writes in one place, which makes it easy to add validation or logging later.`
            ],
            analogy: `You can look at the shop window, but if you want a different display you ask the shopkeeper to change it.`,
            code: `// file: wallet.mjs
export let balance = 100;
export function deposit(amount) { balance += amount; }

// file: main.mjs
import * as wallet from './wallet.mjs';
import { balance } from './wallet.mjs';
try { balance = 5; } catch (e) { console.log(e.name + ': ' + e.message); }
try { wallet.balance = 5; } catch (e) { console.log(e.name + ': ' + e.message); }
wallet.deposit(10);
console.log(wallet.balance);`,
            output: 'TypeError: Assignment to constant variable., then TypeError: Cannot assign to read only property \'balance\' of object \'[object Module]\', then 110 (one per line).',
            note: `Wrong way: balance = 5 from the importer. Right way: call deposit, or add an exported setBalance with checks.`
          }
        ]
      },
      {
        heading: '5. Circular imports',
        paragraphs: [
          `A cycle happens when module A imports B and B imports A, directly or through other files. ES modules allow this. The engine links the whole graph first, so both modules have bindings to each other's exports, and then evaluates them in a defined order: the dependency of the entry point that is reached first is evaluated first, and when it meets a module that is already in progress it simply continues.`,
          `The result is that one module runs while the other is only partly ready. Function declarations are initialised during linking, so calling a function from the other side works as long as it happens later. A const, let or class is not initialised until its line runs. Reading it too early throws "ReferenceError: Cannot access 'X' before initialization".`,
          `Cycles often point to code that wants to be in a third file. Sometimes they are harmless, but you should know how to read the error when one is not.`
        ],
        analogy: `Two colleagues each wait for the other's signature before they sign. If either of them only needs to know the other exists, the paperwork flows. If one needs the other's signature right now, nothing moves.`,
        code: `// file: author.mjs
import { listBooks } from './book.mjs';
export function describeAuthor(name) {
  return name + ' wrote ' + listBooks(name).length + ' book(s)';
}

// file: book.mjs
import { describeAuthor } from './author.mjs';
const shelf = [
  { title: 'Tide Tables', author: 'Mira' },
  { title: 'Salt Roads', author: 'Mira' }
];
export function listBooks(author) { return shelf.filter((b) => b.author === author); }
export function bookLine(book) { return book.title + ' - ' + describeAuthor(book.author); }

// file: main.mjs
import { bookLine, listBooks } from './book.mjs';
console.log(bookLine(listBooks('Mira')[0]));`,
        output: 'Tide Tables - Mira wrote 2 book(s)',
        note: `This works because the cross-calls happen inside functions, after both modules finished evaluating.`,
        mistakes: [
          `Using an imported const at the top level of a module that is part of a cycle.`,
          `Debugging a cycle by adding console.log at the top of every file and misreading the order. Draw the import graph on paper first.`,
          `Hiding a cycle behind a barrel file so nobody sees it until startup fails in production.`
        ],
        subsections: [
          {
            heading: '5.1 When a cycle throws: the temporal dead zone',
            paragraphs: [
              `If a module in the cycle uses an imported const at its top level, the other side may not have run yet. The binding exists but is uninitialised, which is the same temporal dead zone you meet with let.`,
              `The error message names the variable, but not which file ran too early. Follow the import chain from the entry point to find the order.`
            ],
            analogy: `You are handed a seat number for a theatre that has not been built. The number exists on your ticket, but there is nothing to sit on yet.`,
            code: `// file: seats.mjs
import { capacity } from './hall.mjs';
export const MAX_SEATS = 50;
export const doubled = () => capacity;

// file: hall.mjs
import { MAX_SEATS } from './seats.mjs';
export const capacity = MAX_SEATS * 2;

// file: main.mjs
try {
  await import('./seats.mjs');
} catch (error) {
  console.log(error.name + ': ' + error.message);
}`,
            output: 'ReferenceError: Cannot access \'MAX_SEATS\' before initialization',
            note: `seats.mjs imports hall.mjs first, so hall.mjs runs before MAX_SEATS has been assigned.`
          },
          {
            heading: '5.2 Breaking the cycle with a third module',
            paragraphs: [
              `The simplest durable fix is to move the shared piece into its own file that imports nothing from the cycle. Both old modules then import that file and no longer need each other.`,
              `If you cannot restructure, move the risky read inside a function so that it runs later, after evaluation has finished.`
            ],
            analogy: `Two neighbours keep borrowing each other's ladder. Buying one ladder for the shared fence ends the argument.`,
            code: `// file: limits.mjs
export const MAX_SEATS = 50;

// file: hall.mjs
import { MAX_SEATS } from './limits.mjs';
export const capacity = MAX_SEATS * 2;

// file: seats.mjs
import { capacity } from './hall.mjs';
import { MAX_SEATS } from './limits.mjs';
export const report = () => MAX_SEATS + ' seats, capacity ' + capacity;

// file: main.mjs
import { report } from './seats.mjs';
console.log(report());`,
            output: '50 seats, capacity 100',
            note: `Tools such as madge or eslint-plugin-import can detect cycles automatically in a larger project.`
          }
        ]
      },
      {
        heading: '6. Barrel files and their cost',
        paragraphs: [
          `A barrel is an index file whose job is to re-export from several siblings, so that callers import from one place: import { Button, Modal } from './components'. It makes imports shorter and gives a folder a public surface.`,
          `The cost is that importing one name from the barrel loads the whole barrel. The engine must fetch and evaluate every file the barrel re-exports, even if you only wanted one. In a browser that can mean extra network requests, in a test run it can mean slow startup, and in a bundle it can defeat tree-shaking when the files have side effects.`,
          `A bundler can remove unused re-exports if the modules are free of side effects, and package.json can promise that with "sideEffects": false. Without that promise the bundler has to keep them. Measure before you decide that a barrel is harmless.`
        ],
        analogy: `A barrel is like ordering one dish from a restaurant that cooks the entire menu every time anyone orders. The dish arrives, but the kitchen did a lot of unnecessary work.`,
        code: `// file: pdf.mjs
console.log('pdf.mjs evaluated');
export const exportPdf = () => 'pdf';

// file: csv.mjs
console.log('csv.mjs evaluated');
export const exportCsv = () => 'csv';

// file: xml.mjs
console.log('xml.mjs evaluated');
export const exportXml = () => 'xml';

// file: index.mjs
export * from './pdf.mjs';
export * from './csv.mjs';
export * from './xml.mjs';

// file: main.mjs
import { exportCsv } from './index.mjs';
console.log(exportCsv());`,
        output: 'pdf.mjs evaluated, csv.mjs evaluated, xml.mjs evaluated, then csv (one per line). Only csv was needed, but all three ran.',
        note: `Barrel files that also import each other can create the cycles described in the previous topic.`,
        mistakes: [
          `Importing from the folder barrel inside the same folder. Siblings should import each other directly.`,
          `Adding export * to a barrel and later discovering that internal helpers became public API.`,
          `Assuming the bundler always removes unused exports without checking for side effects.`
        ],
        subsections: [
          {
            heading: '6.1 Importing straight from the source file',
            paragraphs: [
              `The quickest way to avoid the cost is to import from the file that defines the name. You lose the neat one-line import, but only the needed module is loaded.`,
              `Some teams use barrels only at package boundaries, where an outside consumer wants a stable entry point, and use direct paths inside the package.`
            ],
            analogy: `You walk to the exact shelf for the book you need instead of asking the front desk to bring every book in the section.`,
            code: `// file: pdf.mjs
console.log('pdf.mjs evaluated');
export const exportPdf = () => 'pdf';

// file: csv.mjs
console.log('csv.mjs evaluated');
export const exportCsv = () => 'csv';

// file: main.mjs
import { exportCsv } from './csv.mjs';
console.log(exportCsv());`,
            output: 'csv.mjs evaluated, then csv. pdf.mjs never runs.',
            note: `In large monorepos this choice can shave seconds from test start-up and kilobytes from bundles.`
          },
          {
            heading: '6.2 A barrel that guards its internals',
            paragraphs: [
              `A good barrel lists its exports one by one. That keeps private helpers private and makes the public surface visible in code review.`,
              `This is the form to use when the folder is a feature that other parts of the app should only touch through a small API.`
            ],
            analogy: `A shop's front window shows only what the owner chooses; the stockroom stays behind the door.`,
            code: `// file: pricing.mjs
const roundToPaise = (v) => Math.round(v * 100) / 100;
export const applyDiscount = (price, pct) => roundToPaise(price * (1 - pct / 100));
export const applyTax = (price, pct) => roundToPaise(price * (1 + pct / 100));

// file: index.mjs
export { applyDiscount } from './pricing.mjs';

// file: main.mjs
import * as pricing from './index.mjs';
console.log(Object.keys(pricing));
console.log(pricing.applyDiscount(999, 15));`,
            output: '[ \'applyDiscount\' ], then 849.15',
            note: `applyTax is still importable from pricing.mjs directly, so a barrel is a convention and not a security boundary.`
          }
        ]
      }
    ],
    challenge: `Create stock.mjs with a live binding: export let itemsLeft = 10 and a function sellOne(). In main.mjs import both, call sellOne() three times, and print itemsLeft before and after. Then try to assign itemsLeft = 0 inside try/catch and print the error name.`,
    solution: `// file: stock.mjs
export let itemsLeft = 10;
export function sellOne() { itemsLeft -= 1; }

// file: main.mjs
import { itemsLeft, sellOne } from './stock.mjs';
console.log(itemsLeft);
sellOne(); sellOne(); sellOne();
console.log(itemsLeft);
try { itemsLeft = 0; } catch (error) { console.log(error.name); }`,
    miniProject: {
      title: 'Gym membership desk',
      description: [
        `Build a small membership module with a private data file, a public barrel, a default export for the main service and a live counter.`,
        `main.mjs imports through the barrel, renames one import, and shows that the member count updates without re-importing.`
      ],
      code: `// file: rules.mjs
export const MONTHLY_FEE = 1200;
export let memberCount = 0;
export function register(name) {
  memberCount += 1;
  return { id: memberCount, name };
}

// file: billing.mjs
import { MONTHLY_FEE } from './rules.mjs';
export default function invoiceFor(months) { return months * MONTHLY_FEE; }

// file: index.mjs
export { register, memberCount } from './rules.mjs';
export { default as invoiceFor } from './billing.mjs';

// file: main.mjs
import { register, memberCount as members, invoiceFor } from './index.mjs';
console.log(members);
const first = register('Divya');
register('Karan');
console.log(first, members);
console.log(invoiceFor(3));`,
      output: '0, then { id: 1, name: \'Divya\' } 2, then 3600 (one per line). members is live even though it was renamed and read through the barrel.'
    },
    commonMistakes: [
      `Forgetting braces around a named import, or adding them around a default import.`,
      `Leaving the file extension off a relative import in Node ES modules.`,
      `Assigning to an imported name instead of calling a function the owner exports.`,
      `Using export * and not realising that default is skipped and name clashes become ambiguous.`,
      `Reading an imported const at the top level of a module that sits inside a circular import.`,
      `Building a barrel that re-exports a whole folder and then importing from it inside the same folder.`,
      `Using require-style thinking about copies and expecting an imported primitive to stay frozen.`,
      `Exporting inside a conditional block. Exports are only allowed at the top level.`
    ],
    bestPractices: [
      `Prefer named exports for shared code so names stay consistent across the project.`,
      `Put an export list at the bottom of a file if the file has more than a few exports.`,
      `Import from the file that defines the name inside a package, and keep barrels for package boundaries.`,
      `Expose changes to module state through functions, not by letting importers assign.`,
      `Break cycles by moving shared constants and types into a leaf module.`,
      `Use as to avoid name collisions, and choose names that explain the source.`,
      `Keep side effects out of modules that are re-exported by barrels, and mark packages with "sideEffects": false when it is true.`,
      `Run a cycle detector as part of continuous integration on larger codebases.`
    ],
    prerequisites: [
      `You should have read the lesson on modules, introduction, so that scope, strict mode and module caching are familiar.`,
      `You should be comfortable with functions, classes and destructuring.`,
      `You need Node 20 so you can save .mjs files and run them.`
    ],
    summary: [
      `Named exports are matched by exact name, and mistakes are reported at link time before any code runs.`,
      `A default export is a named export called default; the importer chooses the local name, which helps and hurts.`,
      `as renames on both sides, and export ... from forwards names without making them available locally.`,
      `export * skips default and turns name clashes into errors when you import the clashing name.`,
      `Imports are live read-only bindings; CommonJS require gives a snapshot copy.`,
      `Circular imports work when the cross-use happens later inside functions, and fail with a ReferenceError when a const is read too early.`,
      `Barrel files shorten imports but load everything they re-export, so use them with care.`
    ],
    reviewQuestions: [
      {
        question: `What is the difference between import { x } from './a.mjs' and import x from './a.mjs'?`,
        answer: `The first imports a named export called x. The second imports the default export and calls it x locally. Using the wrong form gives "does not provide an export named" or hands you the wrong value.`
      },
      {
        question: `What is a live binding? Show an example.`,
        answer: `An import is a read-only reference to the exporter's variable, so it reflects later changes made by the exporter.`,
        code: `// file: clock.mjs
export let ticks = 0;
export const tick = () => { ticks += 1; };

// file: main.mjs
import { ticks, tick } from './clock.mjs';
tick(); tick();
console.log(ticks); // 2`
      },
      {
        question: `Why does a circular import sometimes throw "Cannot access 'X' before initialization"?`,
        answer: `One module in the cycle reads an imported const, let or class at its top level before the exporting module has finished evaluating. Function declarations are available early, but those bindings are in the temporal dead zone until their line runs.`
      },
      {
        question: `What does export * from './a.mjs' leave out?`,
        answer: `The default export. Names that clash with another star export are also ambiguous and cannot be imported.`
      },
      {
        question: `Why can a barrel file slow an application down?`,
        answer: `Importing one name from the barrel makes the engine load and evaluate every module the barrel re-exports. Bundlers can drop unused ones only when they can prove the modules have no side effects.`
      }
    ],
    metaTitle: 'JavaScript Export and Import Guide | Learnbyte',
    metaDescription: 'Learn JavaScript export and import: named and default exports, namespaces, re-exports, live bindings, circular imports and barrel file pitfalls.',
    keywords: ['javascript export import', 'named exports', 'default export', 'live bindings', 'circular imports', 'barrel files', 're-export'],
    level: 'intermediate',
    readTime: 19,
    faq: [
      {
        question: `When should I use a default export instead of a named export?`,
        answer: `Use a default export when a file is about one main thing, such as a class or a component. For utility files and shared libraries, named exports keep names consistent and are easier to search and rename.`
      },
      {
        question: `Why do I get "does not provide an export named"?`,
        answer: `The name in your import braces does not match any named export, often because of a typo, a different capitalisation, or because the value is the default export and needs no braces.`
      },
      {
        question: `Are imports copies or references?`,
        answer: `References. An ES module import is a live, read-only binding to the exporter's variable. CommonJS require returns a copy of the exported value.`
      },
      {
        question: `Do barrel files hurt performance?`,
        answer: `They can. Importing one name from a barrel evaluates every file it re-exports. With side-effect-free modules and a bundler that tree-shakes, the cost can disappear, but you should measure it.`
      }
    ],
    furtherReading: [
      { label: 'MDN: export statement', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/export' },
      { label: 'MDN: import statement', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/import' },
      { label: 'MDN: JavaScript modules guide', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules' },
      { label: 'Node.js: ECMAScript modules', url: 'https://nodejs.org/api/esm.html' }
    ],
    related: [
      { label: 'Modules, introduction', path: '/javascript/v1/modules/modules-duction' },
      { label: 'Dynamic imports', path: '/javascript/v1/modules/dynamic-imports' },
      { label: 'Destructuring', path: '/javascript/v1/primitives-data-types/destructuring' },
      { label: 'Variable scope', path: '/javascript/v1/advanced-working/variable-scope' }
    ]
  },
  'dynamic-imports': {
    title: 'JavaScript Dynamic Imports: Load Modules on Demand with import()',
    subtitle: 'Use the import() function to load code when you need it, pick implementations at runtime and handle loading failures.',
    introduction: [
      `Static import statements are resolved before your program runs. That is great for dependencies you always need, and wasteful for the rest: a chart library used on one admin page, a PDF exporter behind a button, a language pack for a locale most visitors never choose. JavaScript dynamic imports solve this with import(), a function-like expression that loads a module whenever you call it and gives you back a promise.`,
      `This lesson shows how import() works, how it enables lazy loading and code splitting, how to pick a module based on conditions, how to destructure the result (including the default export quirk), how to handle failures, and what the module cache does when you import the same file again.`,
      `The examples use Node 20 with .mjs files. The same ideas apply in browsers, where import() is how a bundler or a framework router loads a page's code only when you visit it.`
    ],
    sections: [
      {
        heading: '1. import() returns a promise',
        paragraphs: [
          `The call import('./formatter.mjs') starts loading the module and immediately returns a promise. When the module and its own dependencies have been fetched and evaluated, the promise fulfils with the module namespace object, the same kind of object you get from import * as name. If anything goes wrong, the promise rejects.`,
          `Unlike a static import, import() is an expression, not a statement. You can call it inside a function, inside an if, in a loop, or at the top level of a module with await. The specifier can be any string expression, including one built at runtime. Because the string is evaluated when the code runs, the engine and your bundler cannot always know in advance what you will load.`,
          `The syntax looks like a function call but import is not a function. You cannot store it in a variable or call it with call or apply, and it uses the module's own location to resolve relative paths.`
        ],
        analogy: `A static import is ordering all the ingredients for the week before you start cooking. A dynamic import is walking to the shop when you realise you need lemons, and having a receipt promising they will arrive.`,
        code: `// file: formatter.mjs
export const currency = (value) => '$' + value.toFixed(2);
export default function shout(text) { return text.toUpperCase() + '!'; }

// file: main.mjs
const pending = import('./formatter.mjs');
console.log(pending instanceof Promise);

const formatter = await pending;
console.log(Object.keys(formatter));
console.log(formatter.currency(4.5), formatter.default('sale'));`,
        output: 'true, then [ \'currency\', \'default\' ], then $4.50 SALE! (one per line).',
        note: `The namespace object comes back inside the promise, never directly. Forgetting await gives you a pending promise instead of the module.`,
        mistakes: [
          `Forgetting await or then and trying to read exports from the promise. You get "TypeError: formatter.currency is not a function".`,
          `Treating import as a regular function: const load = import; is a SyntaxError.`,
          `Building a specifier from user input without checking it, which lets users load arbitrary files.`
        ],
        subsections: [
          {
            heading: '1.1 import() works outside modules too',
            paragraphs: [
              `A classic script or a CommonJS file cannot use import statements, but it can call import(). That is the main route for CommonJS code to use an ES module.`,
              `Without top-level await you attach then, or wrap the call in an async function.`
            ],
            analogy: `A visitor without a membership card can still use the guest entrance. It is slower and asynchronous, but it works.`,
            code: `// file: themes.mjs
export const palette = { sky: '#87ceeb', night: '#101820' };

// file: main.cjs
async function pickColor(name) {
  const { palette } = await import('./themes.mjs');
  return palette[name];
}
pickColor('sky').then((color) => console.log(color));`,
            output: '#87ceeb',
            note: `Name the entry main.cjs (or use "type": "commonjs") so that Node does not treat it as a module.`
          },
          {
            heading: '1.2 What the namespace object looks like',
            paragraphs: [
              `The fulfilled value is a module namespace object. It has a null prototype, its string tag is Module, and its properties are live, read-only views of the exports.`,
              `Because it is a normal object in other respects, you can loop over it with Object.entries, which is useful for plug-in systems.`
            ],
            analogy: `It is like a catalogue booklet that always shows the current stock, but you cannot write in it.`,
            code: `// file: plugins.mjs
export const name = 'csv-export';
export function run() { return 'exported'; }

// file: main.mjs
const plugin = await import('./plugins.mjs');
console.log(Object.prototype.toString.call(plugin));
console.log(Object.getPrototypeOf(plugin));
for (const [key, value] of Object.entries(plugin)) {
  console.log(key, typeof value);
}`,
            output: '[object Module], null, name string, run function (one per line).',
            note: `Assigning to a property of the namespace throws a TypeError, same as with a static import.`
          }
        ]
      },
      {
        heading: '2. Lazy loading and code splitting',
        paragraphs: [
          `Lazy loading means waiting to load code until it is needed. A report exporter, for example, is only needed when someone clicks Export. If it sits behind import(), the program starts faster and the exporter's cost is paid only by people who use it.`,
          `In a browser, bundlers such as Vite, webpack and esbuild treat each import() call with a static string as a split point. They place the target in a separate chunk file, which the browser downloads at that moment. This is what people call code splitting. Without a bundler, the browser fetches the file you named directly.`,
          `The trade-off is latency. The first click on Export now includes a network round trip. You can hide that by starting the import early, for example on hover or when the browser is idle, and awaiting the promise later.`
        ],
        analogy: `A restaurant does not cook every dish on the menu at opening time. It prepares what is ordered. Preparing the popular dishes during a quiet hour keeps waiting short.`,
        code: `// file: pdf-export.mjs
console.log('pdf-export loaded');
export function exportRows(rows) { return 'Exported ' + rows.length + ' rows'; }

// file: main.mjs
console.log('app started');

async function onExportClick(rows) {
  const { exportRows } = await import('./pdf-export.mjs');
  return exportRows(rows);
}

console.log(await onExportClick([1, 2, 3]));`,
        output: 'app started, pdf-export loaded, Exported 3 rows (one per line). If the user never clicks, pdf-export.mjs is never loaded.',
        note: `In a real page, onExportClick would be an event handler. The logic is the same.`,
        mistakes: [
          `Splitting too aggressively. Dozens of tiny chunks make dozens of requests.`,
          `Lazy-loading code that is needed in the first screen, which only moves the delay to a worse moment.`,
          `Forgetting a loading state, so the button seems dead while the chunk downloads.`
        ],
        subsections: [
          {
            heading: '2.1 Loading in response to a user action',
            paragraphs: [
              `Event handlers are the classic place for import(). The handler is async, awaits the module, then uses it. The code is downloaded once; later clicks reuse the cached module.`,
              `In a browser this is usually written as an async click listener. Here it is a plain function so you can run it in Node.`
            ],
            analogy: `You only call the plumber when a pipe leaks. The plumber's phone number sits in a drawer all year, costing nothing.`,
            code: `// file: chart.mjs
console.log('chart module loaded');
export const drawBars = (values) => values.map((v) => '#'.repeat(v)).join(' | ');

// file: main.mjs
const handlers = {
  async showChart(data) {
    const { drawBars } = await import('./chart.mjs');
    return drawBars(data);
  }
};
console.log(await handlers.showChart([1, 3, 2]));
console.log(await handlers.showChart([2, 2]));`,
            output: 'chart module loaded appears once, then "# | ### | ##" and "## | ##". The second call is served from the module cache.',
            note: `In the browser, a click listener would look like button.addEventListener('click', async () => { ... }).`
          },
          {
            heading: '2.2 Preloading so the user never waits',
            paragraphs: [
              `Start the import before you need the result and keep the promise. When the moment arrives, await it. If it has already finished, the await resolves almost instantly.`,
              `Use Promise.all when you need several modules at once; they download in parallel instead of one after another.`
            ],
            analogy: `You put the kettle on while you set out the cups. By the time the cups are ready, so is the water.`,
            code: `// file: formatter.mjs
export const fmt = (n) => n.toFixed(1);

// file: stats.mjs
export const mean = (xs) => xs.reduce((a, b) => a + b, 0) / xs.length;

// file: main.mjs
const preload = Promise.all([import('./formatter.mjs'), import('./stats.mjs')]);
const readings = [21.4, 22.1, 20.9];

// ... later, when the numbers are needed:
const [{ fmt }, { mean }] = await preload;
console.log(fmt(mean(readings)));`,
            output: '21.5',
            note: `Browsers also offer link rel="modulepreload" in HTML for fetching a module early without running it.`
          }
        ]
      },
      {
        heading: '3. Conditional and computed imports',
        paragraphs: [
          `Static imports cannot sit inside an if. Dynamic imports can. That lets you load a module only when a condition holds: a feature flag is on, the user belongs to a locale, the environment is a browser or a server, or a rarely used feature is requested.`,
          `You can also compute the specifier: import('./messages/' + locale + '.mjs'). A bundler turns this into a context module, a small lookup that includes every file that could match the pattern. Be aware that this can make the bundle larger than you expect.`,
          `Always validate computed specifiers against a known list. If the locale comes from a URL or a cookie and you pass it straight into import(), someone can ask for a file you never meant to expose.`
        ],
        analogy: `A tour guide picks a story depending on which language the group speaks, and only fetches that script from the cupboard.`,
        code: `// file: en.mjs
export default { greeting: 'Good morning' };

// file: fr.mjs
export default { greeting: 'Bonjour' };

// file: main.mjs
const supported = ['en', 'fr'];
async function loadMessages(locale) {
  const safe = supported.includes(locale) ? locale : 'en';
  const module = await import('./' + safe + '.mjs');
  return module.default;
}
console.log((await loadMessages('fr')).greeting);
console.log((await loadMessages('de')).greeting);`,
        output: 'Bonjour, then Good morning (the unsupported locale falls back to English).',
        note: `Keep the list of allowed values in code. Never pass raw user input as the specifier.`,
        mistakes: [
          `Passing an unchecked variable as the specifier.`,
          `Using a completely dynamic specifier such as import(someVariable) and expecting a bundler to find the right file.`,
          `Loading the same module in every branch of an if, instead of choosing once.`
        ],
        subsections: [
          {
            heading: '3.1 Feature flags and environments',
            paragraphs: [
              `A common use is to load a heavy or environment-specific module only when it applies. A server-only module should never reach the browser bundle, and a debug panel should be loaded only in development.`,
              `The check itself must be cheap and synchronous, such as a constant or a configuration value.`
            ],
            analogy: `A shop opens the extra till only when the queue is long. On quiet days it is not even unpacked.`,
            code: `// file: memory-store.mjs
export const store = { kind: 'memory' };

// file: disk-store.mjs
export const store = { kind: 'disk' };

// file: main.mjs
const useDisk = false;                       // imagine this comes from config
const { store } = await import(useDisk ? './disk-store.mjs' : './memory-store.mjs');
console.log(store.kind);`,
            output: 'memory',
            note: `Both files have the same export shape, so the rest of the code does not care which one it received.`
          },
          {
            heading: '3.2 Feature detection and optional dependencies',
            paragraphs: [
              `You can try to load an optional module and fall back when it is not installed. This is how libraries support optional peer dependencies.`,
              `Check the error code rather than swallowing every failure. A syntax error in the optional module is a bug, not a missing feature.`
            ],
            analogy: `You knock on the neighbour's door to borrow a ladder. If nobody answers, you use the step stool instead.`,
            code: `// main.mjs
async function loadOptional(path) {
  try {
    return await import(path);
  } catch (error) {
    if (error.code === 'ERR_MODULE_NOT_FOUND') return null;
    throw error;
  }
}
const extras = await loadOptional('./not-installed.mjs');
console.log(extras === null ? 'running without extras' : 'extras ready');`,
            output: 'running without extras',
            note: `Browsers do not set error.code; they throw a TypeError such as "Failed to fetch dynamically imported module".`
          }
        ]
      },
      {
        heading: '4. Destructuring and the default export',
        paragraphs: [
          `Because await import(...) yields a namespace object, you can destructure it directly: const { currency } = await import('./formatter.mjs'). The names in braces are the export names, and you can rename with a colon, exactly like normal object destructuring.`,
          `The default export lives under the key default. Since default is a reserved word, you cannot use it as a variable name, so you rename it while destructuring: const { default: shout } = await import(...). Or you keep the module object and write module.default.`,
          `There is a quiet difference from static imports. A static import of a missing name fails at link time. Destructuring a missing name from a namespace object just gives undefined, and the error shows up later when you call it.`
        ],
        analogy: `Opening a parcel and taking out only the items you need. The signature dish is in a box labelled "default", and you have to rename that label before you put it on your own shelf.`,
        code: `// file: formatter.mjs
export const currency = (value) => '$' + value.toFixed(2);
export default function shout(text) { return text.toUpperCase() + '!'; }

// file: main.mjs
const { currency: money, default: shout } = await import('./formatter.mjs');
console.log(money(12), shout('closing time'));`,
        output: '$12.00 CLOSING TIME!',
        note: `Wrong way: const { default } = await import(...) is a SyntaxError because default is a keyword. Right way: rename it with default: shout.`,
        mistakes: [
          `Writing const shout = await import('./formatter.mjs') and calling shout(), which is a namespace object, not a function.`,
          `Misspelling a destructured name. It becomes undefined with no warning until you use it.`,
          `Forgetting that the default export is under .default.`
        ],
        subsections: [
          {
            heading: '4.1 Missing names fail late',
            paragraphs: [
              `A static import with a wrong name stops the program at start. A destructure with a wrong name keeps going with undefined. Code that follows may run for a while before it blows up.`,
              `If you want the early failure, check explicitly or use a small wrapper that throws when a required export is missing.`
            ],
            analogy: `A static import is a guest list at the door: wrong name, no entry. A destructure is an open door where the missing person only gets noticed when dinner is served.`,
            code: `// file: formatter.mjs
export const currency = (v) => '$' + v.toFixed(2);

// file: main.mjs
const { currencyy } = await import('./formatter.mjs');   // typo
console.log(currencyy);
try {
  currencyy(5);
} catch (error) {
  console.log(error.name + ': ' + error.message);
}`,
            output: 'undefined, then TypeError: currencyy is not a function',
            note: `TypeScript catches this at compile time, which is a good argument for using it with dynamic imports.`
          },
          {
            heading: '4.2 Importing CommonJS: everything is under default',
            paragraphs: [
              `When import() loads a CommonJS file, the namespace object has a default property holding module.exports. Node also tries to detect named exports, but that detection is not guaranteed for every pattern.`,
              `Reading from default is the reliable choice for CommonJS packages.`
            ],
            analogy: `The whole toolbox arrives in one box labelled "default". Individual tools may also appear on the lid if the labels were readable, but the box is always there.`,
            code: `// file: legacy-math.cjs
module.exports = { double: (n) => n * 2, triple: (n) => n * 3 };

// file: main.mjs
const legacy = await import('./legacy-math.cjs');
console.log(typeof legacy.default.double);
console.log(legacy.default.triple(4));`,
            output: 'function, then 12',
            note: `Bundlers may add their own interop wrapper, so check how your build tool shapes the default export.`
          }
        ]
      },
      {
        heading: '5. Error handling for dynamic imports',
        paragraphs: [
          `Loading can fail for many reasons: a wrong path, a network error, a server returning HTML with the wrong MIME type, or a runtime error inside the module's own top-level code. In every case, the promise returned by import() rejects. That makes try/catch with await, or a catch on the promise, the standard way to handle it.`,
          `In Node, a missing file is reported with error.code set to ERR_MODULE_NOT_FOUND. In browsers the rejection is a TypeError with a message such as "Failed to fetch dynamically imported module: https://example.com/chunk-4f1a.js". A common cause after a deployment is that the old page asks for a chunk file whose hashed name no longer exists.`,
          `A module that throws while evaluating also rejects the import, and the failure is remembered. The next import() of the same specifier rejects with the same error, without running the module again.`
        ],
        analogy: `You order a book from a warehouse. It might not be in stock, the courier might get lost, or the book might arrive with pages missing. You need a plan for each case instead of assuming delivery.`,
        code: `// file: main.mjs
async function tryLoad(path) {
  try {
    const module = await import(path);
    return 'loaded ' + Object.keys(module).join(',');
  } catch (error) {
    return 'failed: ' + error.code;
  }
}
console.log(await tryLoad('./exists.mjs'));
console.log(await tryLoad('./missing.mjs'));

// file: exists.mjs
export const ok = true;`,
        output: 'loaded ok, then failed: ERR_MODULE_NOT_FOUND',
        note: `Show the user a retry button for chunk failures. Reloading the page is often the simplest recovery after a deploy.`,
        mistakes: [
          `Leaving import() without a catch, which produces an unhandled promise rejection and, in Node, can end the process.`,
          `Catching every error and returning null, which hides real bugs in the loaded module.`,
          `Retrying forever. Use a small, fixed number of attempts.`
        ],
        subsections: [
          {
            heading: '5.1 Errors thrown inside the loaded module',
            paragraphs: [
              `If the module's top-level code throws, the import rejects with that error. The engine stores the failure for that module, so a second import() gets the same rejection and the module code does not run again.`,
              `This is why retrying a broken module in the same page does not help. A fix needs a new URL or a fresh page.`
            ],
            analogy: `A recipe that burns the first time will burn the same way if you follow it again exactly, and the kitchen keeps the burnt dish on record.`,
            code: `// file: broken.mjs
console.log('broken.mjs running');
throw new Error('config missing');

// file: main.mjs
for (let attempt = 1; attempt <= 2; attempt++) {
  try {
    await import('./broken.mjs');
  } catch (error) {
    console.log('attempt ' + attempt + ': ' + error.message);
  }
}`,
            output: 'broken.mjs running, attempt 1: config missing, attempt 2: config missing (one per line). The module body ran only once.',
            note: `Check this on your target runtime. Some older browser versions retried evaluation.`
          },
          {
            heading: '5.2 Falling back to another implementation',
            paragraphs: [
              `A loader that tries a list of candidates in order, and picks the first that loads, is a neat way to deal with optional or alternative modules.`,
              `Collect the failures so that when every candidate fails you can report all of them, not just the last one.`
            ],
            analogy: `You try the first bakery, then the second, then the supermarket. You only go home empty-handed if all three are closed.`,
            code: `// file: basic-report.mjs
export const render = () => 'basic report';

// file: main.mjs
async function firstAvailable(paths) {
  const failures = [];
  for (const path of paths) {
    try {
      return await import(path);
    } catch (error) {
      failures.push(path + ' (' + error.code + ')');
    }
  }
  throw new Error('No module loaded: ' + failures.join(', '));
}
const report = await firstAvailable(['./fancy-report.mjs', './basic-report.mjs']);
console.log(report.render());`,
            output: 'basic report',
            note: `If the first candidate exists but throws a different error, the loop moves on. Decide whether that is what you want.`
          }
        ]
      },
      {
        heading: '6. Cache behaviour',
        paragraphs: [
          `Dynamic imports use the same module cache as static ones. The cache key is the resolved URL. Calling import() twice with the same specifier yields the same namespace object, and the module body runs only the first time.`,
          `If two calls happen at nearly the same time, they share one loading process. The module is fetched and evaluated once, and both promises fulfil with the same namespace.`,
          `There is no public way to unload a module. Once imported, it stays in memory for the life of the page or process. If you need fresh state, either design the module to expose a reset function, or change the URL, for example with a query string such as ?v=2. A different URL is a different module, and the old one still sits in memory.`
        ],
        analogy: `A library keeps one copy of a reference book on the shelf. The second reader gets the same copy, and nobody can burn it. If you want a clean copy you have to buy an edition with a different ISBN.`,
        code: `// file: session.mjs
console.log('session.mjs evaluated');
export const startedAt = Math.random();

// file: main.mjs
const first = await import('./session.mjs');
const second = await import('./session.mjs');
console.log(first === second);
console.log(first.startedAt === second.startedAt);`,
        output: 'session.mjs evaluated appears once, then true, then true.',
        note: `Node and browsers both key the cache by the full URL, including the query string.`,
        mistakes: [
          `Expecting a second import() to run the module again and reset its state.`,
          `Using query strings for cache busting in a long-running server, which leaks memory because old modules are never freed.`,
          `Assuming a static import and a dynamic import of the same file are different instances. They share one.`
        ],
        subsections: [
          {
            heading: '6.1 Cache busting with a query string',
            paragraphs: [
              `Adding a query string creates a new URL, and therefore a new module record. The file is fetched and evaluated again. This is occasionally used in development tools that hot-reload modules.`,
              `Every variant stays in memory. Use it for tooling, not for application logic.`
            ],
            analogy: `Asking for edition 2 of a book does not remove edition 1 from the shelf; both now take up room.`,
            code: `// file: config.mjs
console.log('config.mjs evaluated');
export const loadedAt = Date.now();

// file: main.mjs
const a = await import('./config.mjs?v=1');
const b = await import('./config.mjs?v=2');
const c = await import('./config.mjs?v=1');
console.log(a === b, a === c);`,
            output: 'config.mjs evaluated appears twice, then false true.',
            note: `Node supports query strings on file URLs in import specifiers. Some bundlers do not; check yours.`
          },
          {
            heading: '6.2 Concurrent imports share one load',
            paragraphs: [
              `If five parts of the app all call import() for the same module at the same moment, the file is not fetched five times. They all wait for the same loading process.`,
              `This makes it safe to call import() from independent places without building your own cache. Keep the promise only when you want to avoid awaiting the same call repeatedly.`
            ],
            analogy: `Five people ask the reception desk for the same brochure while the printer is warming up. The desk prints one batch and hands copies to all.`,
            code: `// file: heavy.mjs
console.log('heavy.mjs evaluated');
export const answer = 42;

// file: main.mjs
const [x, y, z] = await Promise.all([
  import('./heavy.mjs'),
  import('./heavy.mjs'),
  import('./heavy.mjs')
]);
console.log(x === y && y === z, x.answer);`,
            output: 'heavy.mjs evaluated appears once, then true 42.',
            note: `Memoising the import promise yourself is rarely needed, because the runtime already does it.`
          }
        ]
      }
    ],
    challenge: `Write greeter-en.mjs and greeter-hi.mjs that each export default a function hello(name). In main.mjs write async function greet(lang, name) that imports the right file from a safe list, falls back to English for unknown languages, and returns the greeting. Print greet('hi', 'Asha') and greet('xx', 'Asha').`,
    solution: `// file: greeter-en.mjs
export default function hello(name) { return 'Hello, ' + name; }

// file: greeter-hi.mjs
export default function hello(name) { return 'Namaste, ' + name; }

// file: main.mjs
const supported = ['en', 'hi'];
async function greet(lang, name) {
  const safe = supported.includes(lang) ? lang : 'en';
  const { default: hello } = await import('./greeter-' + safe + '.mjs');
  return hello(name);
}
console.log(await greet('hi', 'Asha'));
console.log(await greet('xx', 'Asha'));`,
    miniProject: {
      title: 'Report exporter with lazy formats',
      description: [
        `Build a small exporter that loads a format module only when it is requested. Each format file prints a message when it is evaluated, so you can see the laziness.`,
        `The loader validates the format name, caches nothing by hand, reports a clear error for unknown formats, and shows that asking for the same format twice does not load it twice.`
      ],
      code: `// file: csv-format.mjs
console.log('csv-format loaded');
export default function toText(rows) { return rows.map((r) => r.join(',')).join('\\n'); }

// file: json-format.mjs
console.log('json-format loaded');
export default function toText(rows) { return JSON.stringify(rows); }

// file: main.mjs
const formats = ['csv', 'json'];

async function exportRows(format, rows) {
  if (!formats.includes(format)) {
    throw new Error('Unknown format: ' + format);
  }
  const { default: toText } = await import('./' + format + '-format.mjs');
  return toText(rows);
}

const rows = [['pen', 3], ['ink', 1]];
console.log(await exportRows('csv', rows));
console.log(await exportRows('csv', rows));
console.log(await exportRows('json', rows));
try {
  await exportRows('xml', rows);
} catch (error) {
  console.log(error.message);
}`,
      output: 'csv-format loaded, pen,3 and ink,1 on two lines, the same two lines again without a second "loaded" message, json-format loaded, [["pen",3],["ink",1]], then Unknown format: xml.'
    },
    commonMistakes: [
      `Forgetting to await import() and treating the promise as the module.`,
      `Passing user-controlled strings straight into import().`,
      `Lazy-loading code that is needed for the first screen.`,
      `Destructuring a misspelled name and discovering undefined much later.`,
      `Calling const { default } = await import(...), which is a syntax error. Rename with default: name.`,
      `Expecting a second import() to re-run the module or reset its state.`,
      `Leaving import() calls without a catch handler.`,
      `Using query strings for cache busting on a long-running process and leaking memory.`
    ],
    bestPractices: [
      `Use static imports for what you always need and import() for what only some users reach.`,
      `Validate computed specifiers against an allow-list.`,
      `Show a loading state and an error state around any import() that follows a user action.`,
      `Preload on hover, idle time or route prediction when the delay would be noticeable.`,
      `Keep the export shape of interchangeable modules identical.`,
      `Check error.code in Node, and handle the browser TypeError message in the browser.`,
      `Group related lazy imports with Promise.all so they download in parallel.`,
      `Test the failure path: rename a file on purpose and see what the user sees.`
    ],
    prerequisites: [
      `You should understand promises, async functions and await.`,
      `You should have read the lessons on modules, introduction, and export and import, so that module scope, namespaces and the cache are familiar.`,
      `You need Node 20 to run the multi-file examples as .mjs files.`
    ],
    summary: [
      `import() is an expression that returns a promise for the module namespace object.`,
      `It works in scripts, CommonJS and modules, and it can run inside conditions and loops.`,
      `Lazy loading and code splitting use import() to postpone the cost of rarely needed code.`,
      `Computed specifiers need an allow-list; a bundler may include every file that could match.`,
      `Destructure the result, rename the default as default: name, and remember that wrong names become undefined.`,
      `Failures reject the promise: handle ERR_MODULE_NOT_FOUND in Node and fetch errors in browsers.`,
      `The module cache is keyed by URL: repeated and concurrent imports share one evaluation, and modules cannot be unloaded.`
    ],
    reviewQuestions: [
      {
        question: `What does import() return, and what is inside it?`,
        answer: `It returns a promise. When it fulfils, the value is the module namespace object holding all exports, including default under the key default.`
      },
      {
        question: `How do you get the default export out of a dynamic import?`,
        answer: `Read the default property, or rename it while destructuring because default is a reserved word.`,
        code: `const { default: render } = await import('./view.mjs');
// or
const view = await import('./view.mjs');
view.default();`
      },
      {
        question: `If you call import('./a.mjs') twice, how many times does a.mjs run?`,
        answer: `Once. The module cache is keyed by the resolved URL, so the second call returns the same namespace object. A different query string counts as a different URL.`
      },
      {
        question: `Why is a computed import specifier risky?`,
        answer: `If the value comes from user input, a caller can load any module the server can reach. Bundlers may also have to include every file the pattern could match. Use an allow-list.`
      },
      {
        question: `How do you handle a failed dynamic import?`,
        answer: `Wrap it in try/catch or add .catch. In Node check error.code for ERR_MODULE_NOT_FOUND. In a browser the error is usually a TypeError about failing to fetch the module, and a page reload or retry button is a common recovery.`
      }
    ],
    metaTitle: 'JavaScript Dynamic Imports with import() | Learnbyte',
    metaDescription: 'Learn JavaScript dynamic imports: use import() for lazy loading, code splitting, conditional modules, error handling and the module cache, with Node examples.',
    keywords: ['javascript dynamic import', 'import()', 'lazy loading', 'code splitting', 'module cache', 'es modules', 'async import'],
    level: 'advanced',
    readTime: 18,
    faq: [
      {
        question: `What is the difference between import and import() in JavaScript?`,
        answer: `import is a static declaration resolved before the code runs and must be at the top level. import() is an expression evaluated at runtime that returns a promise, and it can be used anywhere, including inside functions and conditions.`
      },
      {
        question: `Does dynamic import work in CommonJS?`,
        answer: `Yes. import() is available in CommonJS files in Node, and it is the way to load an ES module from CommonJS code on Node 20.`
      },
      {
        question: `Does import() cache the module?`,
        answer: `Yes. Modules are cached by URL, so importing the same specifier again returns the same namespace without running the module again. A new query string creates a new entry.`
      },
      {
        question: `How do I get the default export from import()?`,
        answer: `Use the default property of the result or rename it in destructuring.`,
        code: `const { default: parse } = await import('./parser.mjs');`
      }
    ],
    furtherReading: [
      { label: 'MDN: import() dynamic import', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/import' },
      { label: 'MDN: JavaScript modules guide', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules' },
      { label: 'Node.js: import() expressions', url: 'https://nodejs.org/api/esm.html' },
      { label: 'ECMAScript specification', url: 'https://tc39.es/ecma262/' }
    ],
    related: [
      { label: 'Export and Import', path: '/javascript/v1/modules/export-and-import' },
      { label: 'Modules, introduction', path: '/javascript/v1/modules/modules-duction' },
      { label: 'Async and await', path: '/javascript/v1/promises/async-await' },
      { label: 'Error handling with promises', path: '/javascript/v1/promises/error-handling-with' }
    ]
  },
};
