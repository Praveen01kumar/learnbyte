import { JavaScriptLesson } from '../fundamentals-lesson/fundamentals-lesson.interface';

export const functionsCoreLessons: Record<string, JavaScriptLesson> = {
  'advanced-working': {
    title: `Advanced Working with JavaScript Functions: Module Overview`,
    subtitle: `A map of the functions module: recursion, scope, closures, timers, binding and the corners of the language most tutorials skip.`,
    introduction: [
      `You already know how to declare a function and call it. This module is about the part that comes after: how functions actually behave once your programs get larger than a single file of tidy examples. Advanced working with functions means understanding what a function remembers, where it can see variables, how it calls itself, how it gets delayed, and how its meaning of "this" can change under your feet.`,
      `Most real bugs in JavaScript are not syntax errors. They are a counter that resets, a callback that sees the wrong variable, a timer that fires with the wrong "this", or a recursive call that quietly eats the whole call stack. Every one of those comes from a rule in this module. Learn the rules once and a whole class of mysterious bugs stops being mysterious.`,
      `Nothing here needs a framework. Every lesson uses plain JavaScript that runs in Node or a browser console, so you can paste examples in and break them on purpose, which is the fastest way to learn.`
    ],
    sections: [
      {
        heading: `1. What this module covers`,
        paragraphs: [
          `The module has eleven lessons and they build on each other, so the order matters. The first group deals with how functions get their data: they pass lists around, call themselves and look up variables. The middle group looks at the function as a value: it is an object, it can be created from a string, and it can be scheduled to run later. The last group is about wrapping and rebinding functions so they behave the way you want in awkward places such as event handlers and class methods.`,
          `Think of it as moving from "functions that compute things" to "functions that are things". Once a function is a value you can store it, return it, wrap it, delay it and pin its context. That is what frameworks and libraries do all day, and it is why interviewers love these topics.`
        ],
        analogy: `Learning basic functions is like learning to drive in an empty car park. This module is the first time you take the car onto a real road with traffic, junctions and other drivers. The car is the same, but now timing, awareness of your surroundings and knowing what the car will do in a skid all start to matter.`,
        code: `// A tiny taste of what the module ties together
function makeStampCounter(prefix) {
  let issued = 0; // remembered between calls: closure
  return function stamp() {
    issued += 1;
    return prefix + '-' + String(issued).padStart(3, '0');
  };
}

const parcelStamp = makeStampCounter('PCL');
console.log(parcelStamp());
console.log(parcelStamp());
console.log(parcelStamp());`,
        output: `PCL-001
PCL-002
PCL-003`,
        note: `That tiny counter already uses scope, closures, a returned function and a bit of string formatting. By the end of the module none of that will feel like magic.`
      },
      {
        heading: `2. The roadmap, lesson by lesson`,
        paragraphs: [
          `Start with Recursion and stack. It is the easiest place to see the call stack, and every later lesson refers to it. Then read Rest parameters and spread syntax, Variable scope, closure, and The old var in that order, because the second half of scope only makes sense once you have seen the first half. After those four the module opens up and you can pick, but the printed order is the one that tends to work best.`,
          `Next comes Global object, then Function object, NFE, then The new Function syntax. These three are shorter and show you what a function really is under the hood. Scheduling: setTimeout and setInterval brings in the event loop. Decorators and forwarding, call/apply, Function binding and Arrow functions revisited finish the module, and they lean on everything before them.`
        ],
        analogy: `It is the same as learning a recipe in stages: you chop and measure first, then you cook, and only after that do you worry about plating and timing for a dinner party.`,
        code: `const lessonOrder = [
  'Recursion and stack',
  'Rest parameters and spread syntax',
  'Variable scope, closure',
  'The old var',
  'Global object',
  'Function object, NFE',
  'The new Function syntax',
  'Scheduling: setTimeout and setInterval',
  'Decorators and forwarding, call/apply',
  'Function binding',
  'Arrow functions revisited'
];
console.log(lessonOrder.length + ' lessons after this overview');
console.log('First up:', lessonOrder[0]);`,
        output: `11 lessons after this overview
First up: Recursion and stack`,
        note: `If you only have an hour, read variable scope and closure, then scheduling. Those two fix the largest share of everyday bugs.`
      },
      {
        heading: `3. Why these topics matter in real projects`,
        paragraphs: [
          `Frameworks lean on this module constantly. A React hook, an Angular service, an Express middleware chain and a Node event handler are all closures, callbacks or bound functions. If you can read them without squinting, you can debug them. If you cannot, you copy and paste and hope.`,
          `There is a hiring angle too. Interview questions about closures in loops, about what "this" is inside a timer callback, or about why a recursive function blew the stack are famous because they separate people who have used the language from people who have understood it. The questions are not tricks. They test whether you have a correct mental model of the engine.`,
          `Finally there is plain debugging speed. When you see "RangeError: Maximum call stack size exceeded" or a value that is mysteriously undefined inside a callback, you will know in a minute which rule bit you instead of spending an afternoon on it.`
        ],
        analogy: `A mechanic who knows how the engine works fixes the car faster than one who only knows which button to press. The warning light is the same, but the diagnosis takes minutes instead of days.`,
        code: `// Two bugs this module will make boring
try {
  const runAway = () => runAway();
  runAway();
} catch (error) {
  console.log(error.name + ': ' + error.message);
}

const meter = {
  reading: 41,
  show() { return this?.reading; }
};
const detached = meter.show;
console.log(detached());`,
        output: `RangeError: Maximum call stack size exceeded
undefined`,
        note: `Both lines of output come from rules you will learn in this module: the call stack and the "this" lookup.`
      }
    ],
    challenge: `Without running it first, predict what this prints, then run it and explain any difference: create a function makeTicketDesk(name) that returns an object with issue() and count(). issue() increases a private counter and returns the string name plus a dash plus the new number. count() returns the current number.`,
    solution: `function makeTicketDesk(name) {
  let issued = 0;
  return {
    issue() { issued += 1; return name + '-' + issued; },
    count() { return issued; }
  };
}
const desk = makeTicketDesk('GATE');
console.log(desk.issue());
console.log(desk.issue());
console.log(desk.count());`,
    summary: [
      `This module treats functions as values that remember, delay, wrap and rebind, not just as blocks of statements.`,
      `Read the first four lessons in order: recursion, spread, scope and closure, the old var.`,
      `Closures and the call stack explain most of the strange behaviour beginners report.`,
      `Scheduling and binding are where the value of "this" most often goes wrong.`,
      `Frameworks are made of the patterns taught here, so time spent now pays off later.`,
      `Run every example yourself and change it until it breaks.`
    ],
    reviewQuestions: [
      {
        question: `Why does a function declared inside another function still see the outer variables after the outer function has returned?`,
        answer: `Because the inner function keeps a reference to the lexical environment it was created in. That is a closure. The outer variables stay alive for as long as anything can still reach them through the inner function.`
      },
      {
        question: `What causes "RangeError: Maximum call stack size exceeded"?`,
        answer: `Too many pending function calls stacked up without returning, typically a recursive function with no base case or one that never moves toward it. Every call adds a frame to the call stack and the stack has a fixed size.`,
        code: `try { (function loop() { loop(); })(); } catch (e) { console.log(e.name); }`
      },
      {
        question: `Why can a method lose its "this" when you pass it as a callback?`,
        answer: `Because "this" is decided by how a function is called, not where it was defined. A bare callback call has no object before the dot, so "this" becomes undefined in strict mode or the global object otherwise. You can fix it with bind, an arrow wrapper, or call/apply.`
      }
    ],
    faq: [
      {
        question: `What counts as an advanced function topic in JavaScript?`,
        answer: `Anything about how functions behave beyond declaring and calling them: closures, recursion, scope, hoisting, timers, call and apply, bind and arrow function semantics. These topics explain behaviour that the basic syntax hides.`
      },
      {
        question: `Do I need to learn the old var keyword in 2026?`,
        answer: `You should not write it in new code, but you must be able to read it. Old libraries, tutorials and interview questions still use var and rely on its hoisting and function scope.`
      },
      {
        question: `In what order should I read the functions lessons?`,
        answer: `Follow the module order: recursion, spread syntax, scope and closure, the old var, then global object, function objects, new Function, scheduling, decorators, binding and arrow functions. Each lesson assumes the previous ones.`
      }
    ],
    furtherReading: [
      { label: `MDN: Functions guide`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Functions` },
      { label: `MDN: Closures`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Closures` },
      { label: `ECMAScript specification`, url: `https://tc39.es/ecma262/` }
    ],
    related: [
      { label: `Recursion and stack`, path: `/javascript/v1/advanced-working/recursion-and-stack` },
      { label: `Rest parameters and spread syntax`, path: `/javascript/v1/advanced-working/spread-syntax` },
      { label: `Variable scope, closure`, path: `/javascript/v1/advanced-working/variable-scope` },
      { label: `The old var`, path: `/javascript/v1/advanced-working/the-old` }
    ],
    metaTitle: `Advanced JavaScript Functions Overview | Learnbyte`,
    metaDescription: `Overview of advanced working with JavaScript functions: recursion, scope, closures, timers and binding, with a clear roadmap of every lesson in the module.`,
    keywords: [`advanced javascript functions`, `javascript closures`, `javascript recursion`, `javascript scope`, `javascript function binding`, `javascript course`],
    level: `intermediate`,
    readTime: 6
  },
  'recursion-and-stack': {
    title: `JavaScript Recursion and the Call Stack Explained`,
    subtitle: `How a function calls itself safely, what the engine stores for every pending call, and what to do when the stack runs out.`,
    introduction: [
      `JavaScript recursion is a function calling itself to solve a smaller copy of the same problem. It sounds like a party trick until you have to total up folders inside folders, walk a comment thread of unknown depth, or flatten a nested menu. Loops are awkward for those shapes. A function that calls itself fits them naturally.`,
      `The price is that every call has to be remembered until it finishes, and that memory is a small, fixed-size area called the call stack. Forget to stop the calls and you get "RangeError: Maximum call stack size exceeded". This lesson shows you how to write a recursive function that actually stops, how to picture what the engine is doing, how to make repeated work cheap with memoization, and how to rewrite recursion as a loop when the data is too deep.`,
      `Every example uses everyday scenarios: invoices, shelves of books, staff charts and delivery grids. Run them as you read, and try breaking them on purpose.`
    ],
    sections: [
      {
        heading: `1. Recursion basics: base case and recursive case`,
        paragraphs: [
          `Every recursive function has two parts. The base case is the situation where the answer is obvious and the function returns without calling itself. The recursive case reduces the problem a little and calls the function again on the smaller version. If you forget the first part, the function never stops. If you forget the second part, you do not have recursion, you have an ordinary function.`,
          `The engine treats a recursive call like any other call. There is nothing special about calling yourself: JavaScript looks up the name, creates a fresh set of local variables for the new call, runs it, and comes back to the line it left. The "magic" is only that the new call gets its own parameters, so each call works on its own slice of the problem.`,
          `The syntax is just a normal function whose body contains a call to its own name. The habit that keeps you safe is writing the base case first, before you write anything else in the body.`
        ],
        analogy: `Think of a queue at a bank counter. The clerk looks at the first person, serves them, and then deals with the shorter queue that remains. When nobody is left in the queue, the clerk stops. "Nobody left" is the base case, "serve one, handle the rest" is the recursive case.`,
        code: `function printCountdown(seconds) {
  if (seconds === 0) {            // base case
    console.log('Liftoff');
    return;
  }
  console.log(seconds);
  printCountdown(seconds - 1);    // smaller problem
}

printCountdown(3);`,
        output: `3
2
1
Liftoff`,
        note: `Write the base case first. Ten seconds of thinking about "when do I stop?" saves you a frozen tab.`,
        mistakes: [
          `Forgetting the base case entirely, which ends in "RangeError: Maximum call stack size exceeded".`,
          `Writing a base case that the input can never reach, for example checking n === 0 when n can be 2.5 or negative.`,
          `Calling yourself with the same argument, so the problem never gets smaller.`
        ],
        subsections: [
          {
            heading: `1.1 Accumulating a result on the way back`,
            paragraphs: [
              `Most recursion does not just print. It builds a value. The usual shape is "my answer equals this one item combined with the answer for everything else". The function trusts that the recursive call returns the right answer for the smaller list, and it only has to add its own piece.`,
              `That trust is the hard part for beginners. You do not trace every call in your head. You check two things: the base case is right, and if the recursive call gave the right answer for the smaller input, the combination is right for the bigger one.`
            ],
            analogy: `A bookkeeper totalling a pile of invoices can say: "the total of this pile is the top invoice plus the total of the rest". They never need to know how the rest gets totalled, only that somebody does it correctly.`,
            code: `const invoiceTotals = [120, 45.5, 80, 19.5];

function sumInvoices(list, index = 0) {
  if (index === list.length) return 0;          // nothing left
  return list[index] + sumInvoices(list, index + 1);
}

console.log(sumInvoices(invoiceTotals));`,
            output: `265`,
            note: `Passing an index instead of slicing the array avoids copying the list on every call.`
          },
          {
            heading: `1.2 Shrinking the input from both ends`,
            paragraphs: [
              `Sometimes the problem shrinks from two sides at once. Checking whether a word reads the same backwards is a good example. Compare the first and last characters. If they differ you are done. If they match, the same question applies to what is between them.`,
              `This one has two base cases: an empty string and a single character are both trivially palindromes. Having more than one stopping condition is normal.`
            ],
            analogy: `Two people walk toward each other along a corridor, checking that the posters on the left and right walls match. If any pair does not match they stop. If they meet in the middle, everything matched.`,
            code: `function isPalindrome(text) {
  if (text.length < 2) return true;               // base cases: '' and one char
  if (text[0] !== text[text.length - 1]) return false;
  return isPalindrome(text.slice(1, -1));         // strip both ends
}

console.log(isPalindrome('racecar'), isPalindrome('ticket'), isPalindrome(''));`,
            output: `true false true`,
            note: `Each slice creates a new string. For a one-off check on short text that is fine; for a million characters, use two index variables instead.`
          }
        ]
      },
      {
        heading: `2. The call stack: what happens on every call`,
        paragraphs: [
          `When a function is called, the engine pushes an execution context, usually called a frame, onto the call stack. The frame holds the parameters, the local variables and a marker for where to resume in the caller. When the function returns, its frame is popped and the caller carries on exactly where it stopped. It is a last in, first out structure, which is why it is called a stack.`,
          `In a recursive function the stack grows one frame per call until the base case is hit. Then the frames start returning, one by one, in reverse order. That is also why recursive code can do work "on the way back": the pending multiplication in a factorial only happens after the deeper call returns.`,
          `The stack has a size limit set by the engine. In current versions of Node it is around ten thousand simple frames, and browsers differ. The exact figure depends on how much each frame uses, so do not rely on a specific number. Just treat the depth of recursion as something you must bound.`
        ],
        analogy: `Picture a stack of paperwork on a desk. Each time your boss hands you a new urgent form, you put it on top and start on that one. You only go back to the earlier forms when the pile above them is gone. The desk is small, so a pile that never ends eventually collapses.`,
        code: `function factorial(n, depth = 0) {
  const pad = ' '.repeat(depth * 2);
  console.log(pad + 'enter factorial(' + n + ')');
  const result = n <= 1 ? 1 : n * factorial(n - 1, depth + 1);
  console.log(pad + 'exit  factorial(' + n + ') = ' + result);
  return result;
}

factorial(3);`,
        output: `enter factorial(3)
  enter factorial(2)
    enter factorial(1)
    exit  factorial(1) = 1
  exit  factorial(2) = 2
exit  factorial(3) = 6`,
        diagram: `call stack while factorial(1) is running

  | factorial(1)  n = 1   |  <- top, running now
  | factorial(2)  n = 2   |  waiting for result
  | factorial(3)  n = 3   |  waiting for result
  | global code           |  bottom`,
        note: `Stack traces in your console are just a printout of this stack at the moment an error was created. Read them from top to bottom to see who called whom.`,
        mistakes: [
          `Believing recursion uses no extra memory. Every pending call keeps its own frame alive.`,
          `Assuming the limit is a fixed number like 10,000. It varies by engine, by version and by frame size.`
        ],
        subsections: [
          {
            heading: `2.1 Every frame has its own variables`,
            paragraphs: [
              `Local variables are not shared between calls. When countdownLabels(3) calls countdownLabels(2), the second call has its own n and its own label. The first call's label is untouched and still waiting for it.`,
              `This is the reason recursion works at all, and also the reason it differs from a loop with a single variable that changes. Inspecting the order of output is a quick way to see the unwinding.`
            ],
            analogy: `Each person in a relay team has their own baton notes written on their own hand. When the last runner finishes, they each read their own note, in reverse order of who started.`,
            code: `function countdownLabels(n) {
  const label = 'T-' + n;               // one label per frame
  if (n > 1) countdownLabels(n - 1);
  console.log(label);                   // runs while unwinding
}

countdownLabels(3);`,
            output: `T-1
T-2
T-3`,
            note: `Code placed after the recursive call runs in reverse order. Code placed before it runs forwards.`
          },
          {
            heading: `2.2 Stack overflow: what the error means`,
            paragraphs: [
              `When the stack is full, the engine throws a RangeError with the message "Maximum call stack size exceeded". It is a normal exception, so a try/catch can catch it, but by that point the real problem is in your logic, not in the catch block.`,
              `The classic cause is an unreachable base case. A function that tests for exactly zero never stops if the input is a fraction or a negative number. The safer test is "less than or equal to zero".`
            ],
            analogy: `A lift has a weight limit. Keep letting people in without anyone getting out and the alarm sounds, no matter how polite everybody is.`,
            code: `function sumToBad(n) {
  if (n === 0) return 0;            // Wrong way: 2.5 never equals 0
  return n + sumToBad(n - 1);
}
function sumTo(n) {
  if (n <= 0) return 0;             // Right way: any small value stops
  return n + sumTo(n - 1);
}

try { sumToBad(2.5); } catch (error) { console.log(error.name + ': ' + error.message); }
console.log(sumTo(2.5), sumTo(4));`,
            output: `RangeError: Maximum call stack size exceeded
4.5 10`,
            note: `Catching a stack overflow to "keep going" is almost always hiding a bug. Fix the base case instead.`
          }
        ]
      },
      {
        heading: `3. Recursion on nested data and trees`,
        paragraphs: [
          `Recursion shines when the data repeats its own shape: folders contain folders, comments contain replies, menus contain submenus. A loop needs you to know how deep it goes. A recursive function does not care, because each level is handled by the same code.`,
          `The pattern is the same everywhere. Handle the current node. Then call the function for every child. The base case is usually a node with no children, and it often needs no explicit code because the loop over children simply does nothing.`,
          `This is called depth-first traversal. The function goes all the way down one branch before it moves sideways. The call stack remembers which sibling comes next.`
        ],
        analogy: `Counting the size of a nested set of storage boxes: you open the outer box, note its contents, then open each smaller box inside it and do exactly the same. You never need to know in advance how many boxes sit inside boxes.`,
        code: `const projectFolder = {
  name: 'project', size: 4,
  children: [
    { name: 'src', size: 10, children: [
      { name: 'app.js', size: 52, children: [] },
      { name: 'util.js', size: 18, children: [] }
    ] },
    { name: 'README.md', size: 6, children: [] }
  ]
};

function folderSize(node) {
  return node.size + node.children.reduce((sum, child) => sum + folderSize(child), 0);
}

console.log(folderSize(projectFolder));`,
        output: `90`,
        note: `A node with an empty children array is the base case. reduce over an empty array returns the starting value 0, so no special check is needed.`,
        mistakes: [
          `Forgetting that the children array can be missing. node.children.reduce throws "TypeError: Cannot read properties of undefined (reading 'reduce')". Use node.children ?? [] when the data is not under your control.`,
          `Traversing data that contains a cycle, such as an object that points back to its parent. That never ends and overflows the stack.`
        ],
        subsections: [
          {
            heading: `3.1 Counting people and measuring depth`,
            paragraphs: [
              `Two questions you can ask about a tree are "how many nodes" and "how deep". The first adds one for the current node plus the counts of the children. The second takes one plus the largest depth among the children.`,
              `Notice that Math.max with no arguments gives negative infinity. Spreading an empty array into Math.max would break the answer for a leaf, so the code adds a zero as a safety floor.`
            ],
            analogy: `A company chart where you ask "how many people report up to this manager, directly or not" and "how many layers of management are there". Same chart, two different questions.`,
            code: `const orgChart = {
  name: 'Asha', reports: [
    { name: 'Ben', reports: [ { name: 'Dev', reports: [] } ] },
    { name: 'Chen', reports: [] }
  ]
};

const headcount = (person) => 1 + person.reports.reduce((n, r) => n + headcount(r), 0);
const chainLength = (person) => 1 + Math.max(0, ...person.reports.map((r) => chainLength(r)));

console.log(headcount(orgChart), chainLength(orgChart));`,
            output: `4 3`,
            note: `Wrapping the recursive call in an arrow inside map avoids map passing its index as a second argument by accident.`
          },
          {
            heading: `3.2 Flattening unknown depth`,
            paragraphs: [
              `Array.prototype.flat takes a depth argument and Infinity works, but writing the recursion yourself shows the pattern. For every item, if it is an array, recurse and spread the result. If not, push it.`,
              `The result is built in one array that grows as the recursion returns. Order is preserved because the loop and the recursion both go left to right.`
            ],
            analogy: `Emptying a shelf of bags inside bags onto a table. Each time you find a bag you open it and empty it out the same way, until only loose items remain on the table.`,
            code: `function flattenDeep(items) {
  const flat = [];
  for (const item of items) {
    if (Array.isArray(item)) flat.push(...flattenDeep(item));
    else flat.push(item);
  }
  return flat;
}

const shelves = ['atlas', ['novel', ['poetry', ['haiku']], 'comic'], [['manual']]];
console.log(flattenDeep(shelves));`,
            output: `[ 'atlas', 'novel', 'poetry', 'haiku', 'comic', 'manual' ]`,
            note: `In real code, shelves.flat(Infinity) does the same job. Write it by hand once so you recognise the shape elsewhere.`
          }
        ]
      },
      {
        heading: `4. Repeated work and memoization`,
        paragraphs: [
          `Some recursive problems split into pieces that overlap. The classic one is the Fibonacci sequence: fib(5) needs fib(4) and fib(3), and fib(4) also needs fib(3). Without any help, the same value is computed many times and the number of calls grows exponentially.`,
          `Memoization fixes this by remembering answers. Before computing, look in a cache keyed by the input. If it is there, return it. If not, compute, store, return. The cache turns an exponential algorithm into a linear one.`,
          `A Map is the usual store because keys can be anything and lookups are constant time. Plain objects work for string or number keys, but Map avoids surprises with names like "constructor".`
        ],
        analogy: `A teacher grading identical multiple choice papers. After working out the answer to question 7 once, they write it on a sheet and just look at that sheet for every later paper.`,
        code: `let naiveCalls = 0;
function fibNaive(n) {
  naiveCalls++;
  return n < 2 ? n : fibNaive(n - 1) + fibNaive(n - 2);
}

let memoCalls = 0;
function fibMemo(n, cache = new Map()) {
  memoCalls++;
  if (n < 2) return n;
  if (cache.has(n)) return cache.get(n);
  const value = fibMemo(n - 1, cache) + fibMemo(n - 2, cache);
  cache.set(n, value);
  return value;
}

console.log(fibNaive(20), naiveCalls);
console.log(fibMemo(20), memoCalls);`,
        output: `6765 21891
6765 39`,
        note: `The answers match. Only the number of calls changed, from 21,891 to 39 for n = 20. At n = 40 the naive version takes a noticeable pause.`,
        mistakes: [
          `Creating a new cache inside the function on every call, so nothing is ever reused. Pass the cache in, or keep it outside the function.`,
          `Memoizing functions that depend on outside state such as the current time, where the same input should not give the same output.`
        ],
        subsections: [
          {
            heading: `4.1 A reusable memoize helper`,
            paragraphs: [
              `Writing the cache into every function gets repetitive. A helper can wrap any pure function and add the cache. It builds a key from the arguments, usually with JSON.stringify, and checks the Map first.`,
              `This works for arguments that serialise cleanly. It does not distinguish between two different objects that look the same, and it fails on functions or circular data.`
            ],
            analogy: `A courier company keeps a price list for each zone and weight. The clerk looks it up instead of recalculating the same quote for each customer.`,
            code: `function memoize(fn) {
  const cache = new Map();
  return (...args) => {
    const key = JSON.stringify(args);
    if (cache.has(key)) return cache.get(key);
    const value = fn(...args);
    cache.set(key, value);
    return value;
  };
}

let lookups = 0;
const shippingCost = memoize((zone, kg) => { lookups++; return zone * 3 + kg * 1.5; });
console.log(shippingCost(2, 4), shippingCost(2, 4), lookups);`,
            output: `12 12 1`,
            note: `A cache that only grows is a memory leak with a nicer name. For long-running programs, cap its size or clear it.`
          },
          {
            heading: `4.2 Counting routes on a grid`,
            paragraphs: [
              `Memoization is not only for Fibonacci. Any function whose result depends only on a few arguments, and which gets called with the same arguments repeatedly, benefits. Counting the routes a delivery robot can take from the top left to the bottom right of a grid, moving only right or down, is a good one.`,
              `The key is a pair of numbers, so the string "rows,cols" works. Without the cache a modest 18 by 18 grid would take a very long time. With it, it returns instantly.`
            ],
            analogy: `A courier tracking routes through a city grid notes how many ways there are to reach each junction once, then reuses that count whenever another route passes through the same junction.`,
            code: `function gridPaths(rows, cols, memo = new Map()) {
  if (rows === 1 || cols === 1) return 1;         // a single lane
  const key = rows + ',' + cols;
  if (memo.has(key)) return memo.get(key);
  const total = gridPaths(rows - 1, cols, memo) + gridPaths(rows, cols - 1, memo);
  memo.set(key, total);
  return total;
}

console.log(gridPaths(3, 3), gridPaths(18, 18));`,
            output: `6 2333606220`,
            note: `The cache lives for one top-level call here. If you want results shared across calls, hoist the Map outside.`
          }
        ]
      },
      {
        heading: `5. Turning recursion into loops and avoiding overflow`,
        paragraphs: [
          `Recursion is clear but costs stack space. When the depth could reach tens of thousands, such as summing a very long list the recursive way, you need an alternative. The simplest is a plain loop when the recursion is linear. For trees you keep your own stack, as an array, and process nodes until it is empty.`,
          `The ECMAScript specification includes proper tail calls, which would let a function whose last action is calling itself reuse the frame. In practice only Safari ships it, so you cannot rely on it in Node or Chrome. Write code as if there is no tail call optimisation.`,
          `A third option is the trampoline. Instead of calling itself, the function returns a small function describing the next step, and a driver loop runs those steps one at a time. The stack never grows.`
        ],
        analogy: `Instead of asking a colleague to ask a colleague to ask a colleague, you keep a to-do list on your own desk and work through it item by item. The number of people involved stays at one.`,
        code: `function sumRecursive(n) { return n === 0 ? 0 : n + sumRecursive(n - 1); }
function sumLoop(n) {
  let total = 0;
  for (let i = 1; i <= n; i++) total += i;
  return total;
}

try { sumRecursive(200000); } catch (error) { console.log('recursive:', error.message); }
console.log('loop:', sumLoop(200000));`,
        output: `recursive: Maximum call stack size exceeded
loop: 20000100000`,
        note: `For this particular sum there is a closed formula, n * (n + 1) / 2. Always check if the maths already solves it before writing any recursion or loop.`,
        mistakes: [
          `Assuming a function that "looks" like a tail call is optimised. In Node and Chrome it still grows the stack.`,
          `Rewriting recursion into a loop and changing the order of traversal by accident, for example popping from the end of an array when the original visited items from the front.`
        ],
        subsections: [
          {
            heading: `5.1 Your own stack for tree walks`,
            paragraphs: [
              `A tree traversal can use an array as a stack. Push the root, then repeat: pop a node, handle it, push its children. The loop ends when the array is empty. It visits the same nodes as the recursive version, possibly in a different order, and the depth of the tree no longer matters because the array lives on the heap.`
            ],
            analogy: `Instead of leaving sticky notes inside every box you open, you keep one clipboard listing the boxes still to open.`,
            code: `const catalogue = {
  label: 'Shop', items: 2, subs: [
    { label: 'Books', items: 120, subs: [ { label: 'Comics', items: 35, subs: [] } ] },
    { label: 'Toys', items: 60, subs: [] }
  ]
};

function countItems(root) {
  const stack = [root];
  let total = 0;
  while (stack.length > 0) {
    const node = stack.pop();
    total += node.items;
    stack.push(...node.subs);
  }
  return total;
}

console.log(countItems(catalogue));`,
            output: `217`,
            note: `Use shift instead of pop and you get a breadth-first walk. That is a one-word change.`
          },
          {
            heading: `5.2 The trampoline`,
            paragraphs: [
              `A trampoline keeps the recursive shape of the code but moves the repeated calls into a loop. Each step returns either a final value or a function that does the next step. The driver keeps calling functions until it gets something that is not a function.`,
              `The catch is obvious: if the real answer of your computation is a function, the driver will call it. Use it for numbers, strings and objects.`
            ],
            analogy: `A relay where each runner does not run the whole race, but just hands a card to the umpire saying where to send the next runner. The umpire stays put the entire time.`,
            code: `function trampoline(fn) {
  return (...args) => {
    let result = fn(...args);
    while (typeof result === 'function') result = result();
    return result;
  };
}

const sumDown = trampoline(function step(n, acc = 0) {
  return n === 0 ? acc : () => step(n - 1, acc + n);
});

console.log(sumDown(100000));`,
            output: `5000050000`,
            note: `A trampoline is slower than a plain loop. Reach for it only when you want to keep recursive-looking code that must handle deep inputs.`
          }
        ]
      }
    ],
    challenge: `Write a recursive function power(base, exponent) for non-negative whole exponents that halves the exponent on every call instead of subtracting one. For example power(2, 10) should call itself about four times, not ten. Print power(2, 10) and power(3, 5).`,
    solution: `function power(base, exponent) {
  if (exponent === 0) return 1;
  const half = power(base, Math.floor(exponent / 2));
  return exponent % 2 === 0 ? half * half : half * half * base;
}

console.log(power(2, 10), power(3, 5));`,
    miniProject: {
      title: `Library shelf analyser`,
      description: [
        `Build a small tool for a library that stores sections inside sections. It should total the books recursively, find the path to a named section, and verify the answer with an iterative version.`,
        `The mini project uses a base case, recursion over nested data, an early return when a path is found, and a stack-based loop so you can compare the two styles side by side.`
      ],
      code: `const library = {
  name: 'Central Library', books: 0,
  sections: [
    { name: 'Fiction', books: 340, sections: [
      { name: 'Crime', books: 120, sections: [] },
      { name: 'Fantasy', books: 95, sections: [] }
    ] },
    { name: 'Science', books: 210, sections: [
      { name: 'Physics', books: 80, sections: [
        { name: 'Optics', books: 25, sections: [] }
      ] }
    ] }
  ]
};

function totalBooks(section) {
  return section.books + section.sections.reduce((n, s) => n + totalBooks(s), 0);
}

function findPath(section, target, trail = []) {
  const here = [...trail, section.name];
  if (section.name === target) return here;
  for (const child of section.sections) {
    const found = findPath(child, target, here);
    if (found) return found;
  }
  return null;
}

function totalBooksLoop(root) {
  const stack = [root];
  let total = 0;
  while (stack.length) {
    const node = stack.pop();
    total += node.books;
    stack.push(...node.sections);
  }
  return total;
}

console.log(totalBooks(library));
console.log(findPath(library, 'Optics').join(' > '));
console.log(findPath(library, 'Poetry'));
console.log(totalBooksLoop(library));`,
      output: `870
Central Library > Science > Physics > Optics
null
870`
    },
    commonMistakes: [
      `Writing the recursive call before deciding on a base case, then hitting "RangeError: Maximum call stack size exceeded" the first time the function runs.`,
      `Using a base case with strict equality such as n === 0 when the input can be negative or fractional.`,
      `Not making the problem smaller on each call, for example passing the same array or index again.`,
      `Slicing arrays or strings on every call for large inputs, which makes an otherwise linear algorithm quadratic in time and memory.`,
      `Memoizing with a cache created inside the function, so every call starts with an empty cache.`,
      `Forgetting that recursion on user-supplied or cyclic data can loop forever. Track visited nodes with a Set when cycles are possible.`,
      `Assuming tail call optimisation exists. It does not in Node or Chrome.`
    ],
    bestPractices: [
      `Write the base case first and test it in isolation before adding the recursive step.`,
      `Prefer a loop for simple linear problems like sums and counters. Reach for recursion when the data is a tree or nested list.`,
      `Pass indexes or accumulators rather than copying slices when the input could be large.`,
      `Use a Map cache for functions with overlapping subproblems, and decide who owns the cache and when it gets cleared.`,
      `Add a depth or visited-node guard when walking data you did not build yourself.`,
      `If depth could reach thousands, plan for an explicit stack from the beginning rather than discovering the limit in production.`,
      `Name the recursive function so the stack trace in an error message is readable.`
    ],
    prerequisites: [
      `You should be comfortable declaring functions, passing arguments and returning values.`,
      `You should know how arrays and objects work, including reduce and the for...of loop.`,
      `Basic knowledge of try/catch helps for the stack overflow demonstrations.`
    ],
    summary: [
      `A recursive function needs a base case that is reachable and a step that makes the input smaller.`,
      `Each call gets its own frame on the call stack, with its own parameters and local variables.`,
      `Code after the recursive call runs while the stack unwinds, in reverse order of the calls.`,
      `"Maximum call stack size exceeded" means the pending calls outgrew the stack, almost always because the base case is unreachable.`,
      `Trees and nested lists are the natural home of recursion because the shape repeats at every level.`,
      `Memoization with a Map turns exponential repeated work into linear work when subproblems overlap.`,
      `For deep inputs, switch to a loop, an explicit stack array, or a trampoline, because tail call optimisation is not available in Node or Chrome.`
    ],
    reviewQuestions: [
      {
        question: `What are the two parts every correct recursive function needs?`,
        answer: `A base case that returns without calling the function again, and a recursive case that calls it with a smaller or simpler input so it eventually reaches the base case.`
      },
      {
        question: `Why does a recursive Fibonacci take so long for n = 40, and how do you fix it?`,
        answer: `It recomputes the same values over and over, so the number of calls grows exponentially. Memoize with a Map so each value is calculated once, or use a loop with two variables.`,
        code: `const fib = (n, memo = new Map()) => n < 2 ? n : memo.get(n) ?? (memo.set(n, fib(n - 1, memo) + fib(n - 2, memo)), memo.get(n));
console.log(fib(40));`
      },
      {
        question: `How can you process a very deep tree without overflowing the stack?`,
        answer: `Keep your own stack in an array and loop until it is empty. Each iteration pops a node, handles it and pushes its children. The array lives on the heap, which is much larger than the call stack.`
      },
      {
        question: `Does JavaScript optimise tail calls?`,
        answer: `The language specification allows it, but only Safari implements it. Node and Chrome do not, so a tail-recursive function still grows the stack and can still overflow.`
      }
    ],
    faq: [
      {
        question: `What is the maximum recursion depth in JavaScript?`,
        answer: `There is no fixed number in the language. It depends on the engine and the size of each frame. In Node it is typically around ten thousand simple calls. Bound your recursion rather than relying on a figure.`
      },
      {
        question: `How do I fix "Maximum call stack size exceeded"?`,
        answer: `Look for a missing or unreachable base case first. If the logic is right but the input is simply deep, convert to a loop or use an explicit stack.`
      },
      {
        question: `Is recursion slower than a loop in JavaScript?`,
        answer: `Usually a bit, because each call creates a frame. For small inputs the difference is irrelevant. Choose the version that is clearest, then measure if you suspect a hotspot.`
      }
    ],
    furtherReading: [
      { label: `MDN: Recursion`, url: `https://developer.mozilla.org/en-US/docs/Glossary/Recursion` },
      { label: `MDN: RangeError: Maximum call stack size exceeded`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Errors/Too_much_recursion` },
      { label: `MDN: Call stack`, url: `https://developer.mozilla.org/en-US/docs/Glossary/Call_stack` },
      { label: `ECMAScript specification`, url: `https://tc39.es/ecma262/` }
    ],
    related: [
      { label: `Rest parameters and spread syntax`, path: `/javascript/v1/advanced-working/spread-syntax` },
      { label: `Variable scope, closure`, path: `/javascript/v1/advanced-working/variable-scope` },
      { label: `Array methods`, path: `/javascript/v1/primitives-data-types/array-methods` }
    ],
    metaTitle: `JavaScript Recursion and Call Stack Explained | Learnbyte`,
    metaDescription: `Learn JavaScript recursion with examples: base cases, the call stack, stack overflow errors, tree traversal, memoization and converting recursion to loops.`,
    keywords: [`javascript recursion`, `call stack`, `maximum call stack size exceeded`, `recursive function`, `memoization`, `tree traversal javascript`, `trampoline`],
    level: `intermediate`,
    readTime: 17
  },
  'spread-syntax': {
    title: `JavaScript Rest Parameters and Spread Syntax Explained`,
    subtitle: `The three dots do two opposite jobs: rest gathers many values into one array, spread unpacks one collection into many values.`,
    introduction: [
      `JavaScript rest parameters and spread syntax share a symbol, three dots, and that is the main reason people mix them up. They do opposite jobs. Rest collects loose values into a single array. Spread takes a collection apart and hands out its pieces one by one.`,
      `You need both every day. A function that accepts any number of prices, a call to Math.max with an array, a settings object that merges defaults with user choices, a state update that must not mutate the old state: all of them are one or two dots away. They also hide one nasty trap, the shallow copy, which has bitten almost everybody who has ever written a reducer.`,
      `This lesson goes from the plain cases to the awkward ones. You will see how rest differs from the old arguments object, what spread does with strings, sets and sparse arrays, how key order decides which object value wins, and when a copy is not really a copy.`
    ],
    sections: [
      {
        heading: `1. Rest parameters: collecting arguments`,
        paragraphs: [
          `A rest parameter is written as three dots in front of the last parameter name. When the function is called, every argument that does not match an earlier named parameter is gathered into a real array under that name. If there are no extra arguments, you get an empty array, never undefined.`,
          `Inside the engine the call creates a fresh array for the rest parameter on every invocation, so changing it cannot affect the caller. It is a genuine Array, which means map, filter and reduce are available immediately.`,
          `The syntax rule is strict: only one rest parameter is allowed, and it must be last. The function's length property also ignores it, so function (a, ...rest) has length 1.`
        ],
        analogy: `A shop assistant is handed a tray at the till. The first item is the customer's loyalty card, which has its own slot. Everything else the customer puts down goes into one shopping basket, however many items there are.`,
        code: `function cartTotal(taxRate, ...prices) {
  const subtotal = prices.reduce((sum, price) => sum + price, 0);
  return +(subtotal * (1 + taxRate)).toFixed(2);
}

console.log(cartTotal(0.1, 20, 15.5, 4.5));
console.log(cartTotal(0.1));`,
        output: `44
0`,
        note: `An empty rest array makes reduce with an initial value return that value, so zero extra arguments needs no special case.`,
        mistakes: [
          `Putting the rest parameter anywhere but last. That is a SyntaxError: "Rest parameter must be last formal parameter".`,
          `Trying to give a rest parameter a default value. It is not allowed, because it is already an empty array when nothing is passed.`,
          `Passing an array to a rest function and expecting it to be unpacked. cartTotal(0.1, [1, 2]) gives you rest equal to [[1, 2]].`
        ],
        subsections: [
          {
            heading: `1.1 Named parameters first, rest last`,
            paragraphs: [
              `Normal parameters are filled from the left and rest takes the remainder. This gives you a clean pattern for functions that have a few required inputs and an open-ended list of extras, like a logger with a level, a source and any number of details.`
            ],
            analogy: `A form has fixed boxes for name and date and then a blank area headed "other notes", where you can write as many lines as you wish.`,
            code: `function logEntry(level, source, ...details) {
  console.log('[' + level.toUpperCase() + '] ' + source + ': ' + details.join(' | '));
  return details.length;
}

logEntry('warn', 'payments', 'card declined', 'retry 2 of 3');

// Wrong way: rest in the middle
try { new Function('...a, b', ''); } catch (error) { console.log(error.name + ': ' + error.message); }`,
            output: `[WARN] payments: card declined | retry 2 of 3
SyntaxError: Rest parameter must be last formal parameter`,
            note: `new Function is used only so the SyntaxError can be caught inside the demo. A normal function declaration with that signature would fail when the file is parsed.`
          },
          {
            heading: `1.2 Rest versus the arguments object`,
            paragraphs: [
              `Before rest existed, every ordinary function got a hidden arguments object. It looks like an array, has a length and indexes, but it is not an array: no map, no filter. Arrow functions do not have their own arguments at all, they see the one from the enclosing function.`,
              `Rest is better in every way. It has a name, it is a real array, it works in arrow functions and it makes the signature honest, because a reader can see the function takes extra values.`
            ],
            analogy: `The arguments object is a stack of paper receipts held together by a clip. Rest is the same pile sorted into a proper folder that you can search and rearrange.`,
            code: `function oldStyle() {
  console.log(typeof arguments.map, Array.isArray(arguments), arguments.length);
  return Array.prototype.slice.call(arguments).map((n) => n * 2);
}
const modern = (...nums) => nums.map((n) => n * 2);

console.log(oldStyle(1, 2, 3));
console.log(modern(1, 2, 3));`,
            output: `undefined false 3
[ 2, 4, 6 ]
[ 2, 4, 6 ]`,
            note: `You will still read arguments in older code. Convert it to rest whenever you touch the function.`
          }
        ]
      },
      {
        heading: `2. Spread in function calls`,
        paragraphs: [
          `Spread works the other way round. In a call, f(...list) takes every value the iterable produces and passes each as a separate argument. It is the modern replacement for fn.apply(null, list), and unlike apply it can be mixed with ordinary arguments anywhere in the list.`,
          `Spread works on anything iterable: arrays, strings, Sets, Maps, generators and typed arrays. It does not work on a plain object, because a plain object has no iterator. That throws a TypeError.`,
          `One practical limit: the engine puts every spread value on the stack, so spreading an array with hundreds of thousands of items into a call such as Math.max can throw "RangeError: Maximum call stack size exceeded". For huge lists use reduce or a loop.`
        ],
        analogy: `A teacher holds a pile of exam papers and deals them one by one to the students, one paper per desk. The pile is the array, the desks are the parameters.`,
        code: `const quizMarks = [72, 88, 64, 95, 81];

console.log(Math.max(...quizMarks));
console.log(Math.min(...quizMarks));
console.log(Math.max.apply(null, quizMarks));   // the old way`,
        output: `95
64
95`,
        note: `Math.max() with an empty array spread gives -Infinity, not an error. Check for empty input when it matters.`,
        mistakes: [
          `Spreading a plain object into a call: "TypeError: Spread syntax requires ...iterable[Symbol.iterator] to be a function".`,
          `Spreading undefined or null in an array position: "undefined is not iterable". Default with ...(list ?? []).`,
          `Spreading a very large array into Math.max, which can overflow the stack.`
        ],
        subsections: [
          {
            heading: `2.1 Spreading strings, Sets and Maps`,
            paragraphs: [
              `Any iterable can be spread. A string splits into its characters, by code point rather than by UTF-16 unit, so emoji and rare characters stay in one piece. A Set gives its unique values and a Map gives its entries or, through keys() and values(), the parts you ask for.`
            ],
            analogy: `A bag of Scrabble tiles can be poured out as individual letters. A guest list pours out as names. What comes out depends on what the container is.`,
            code: `function describe(a, b, c) { return [a, b, c]; }

const tags = new Set(['sale', 'new', 'sale']);
console.log(describe(...'xyz'));
console.log(describe(...tags, 'extra'));

const prices = new Map([['tea', 3], ['coffee', 4]]);
console.log([...prices.keys()]);`,
            output: `[ 'x', 'y', 'z' ]
[ 'sale', 'new', 'extra' ]
[ 'tea', 'coffee' ]`,
            note: `The Set removed the duplicate 'sale' before the spread, so only two values came out of it.`
          },
          {
            heading: `2.2 Several spreads and fixed arguments together`,
            paragraphs: [
              `You can use spread more than once in the same call and mix it freely with regular values. The final argument list is built left to right. Spread also works with new, which apply cannot do directly.`
            ],
            analogy: `Packing a bag: some items go in from the morning shelf, a few loose things get tossed in, and then the whole evening shelf follows.`,
            code: `const morning = ['bread', 'milk'];
const evening = ['rice', 'beans'];

function packBag(owner, ...items) { return owner + ' carries ' + items.join(', '); }
console.log(packBag('Lena', ...morning, 'eggs', ...evening));

const slot = new Date(...[2025, 0, 15, 9, 30]);
console.log(slot.getMonth(), slot.getHours());`,
            output: `Lena carries bread, milk, eggs, rice, beans
0 9`,
            note: `Month numbers start at zero in Date, so 0 is January.`
          }
        ]
      },
      {
        heading: `3. Spread with arrays: copy, merge, insert`,
        paragraphs: [
          `Inside an array literal, spread copies the elements of one array into the new one. That gives you a clean way to copy an array, join several arrays, and build a new array with extra values at the start, middle or end, all without touching the originals.`,
          `Under the hood spread uses the iterator protocol: it asks the source for an iterator and pulls values until it is done. That is why it handles Sets and generators as easily as arrays, and also why a missing value in a sparse array arrives as undefined.`,
          `The copy is shallow. The new array holds the same references as the old one, which matters when the items are objects. The fifth topic covers that in detail.`
        ],
        analogy: `Photocopying a shopping list lets you add items to your copy without scribbling on your partner's original.`,
        code: `const weekdayShifts = ['Mon', 'Tue', 'Wed'];
const weekendShifts = ['Sat', 'Sun'];

const allShifts = [...weekdayShifts, 'Thu', 'Fri', ...weekendShifts];
const backup = [...weekdayShifts];
backup.push('Extra');

console.log(allShifts.join(' '));
console.log(weekdayShifts.length, backup.length);`,
        output: `Mon Tue Wed Thu Fri Sat Sun
3 4`,
        note: `Compare with weekdayShifts.concat(...). Spread reads better when you also want loose values in the middle.`,
        mistakes: [
          `Using const copy = original and thinking you copied. Both names point at the same array.`,
          `Spreading inside a loop to build one growing array, which copies everything again each time and gets slow. Use push for that.`
        ],
        subsections: [
          {
            heading: `3.1 Inserting and removing without mutation`,
            paragraphs: [
              `Immutable updates are the everyday use. Slice the array in two, spread each half around the new item. To drop the first item, either slice or destructure with a rest element. The original stays as it was, which is exactly what state management code wants.`
            ],
            analogy: `A queue board at a clinic. Instead of rubbing out names, the receptionist prints a fresh board with the new name in the right slot.`,
            code: `const queue = ['Ana', 'Bilal', 'Chitra'];

const withInsert = [...queue.slice(0, 1), 'Dmitri', ...queue.slice(1)];
const [first, ...others] = queue;

console.log(withInsert, first, others);`,
            output: `[ 'Ana', 'Dmitri', 'Bilal', 'Chitra' ] Ana [ 'Bilal', 'Chitra' ]`,
            note: `The rest element in destructuring is the same dots again, on the left of an equals sign, so it gathers instead of spreading.`
          },
          {
            heading: `3.2 Turning iterables into arrays, and sparse holes`,
            paragraphs: [
              `Spreading a string or a Set into an array literal is the shortest way to get a real array from it. Array.from does the same and also accepts a mapping function.`,
              `Holes behave differently. A sparse array such as [1, , 3] has a missing slot. Spread turns that hole into an explicit undefined, whereas map skips holes and keeps them empty.`
            ],
            analogy: `A row of lockers with one locker missing. Spread installs a locker that is empty, while map walks past the gap as if it were not there.`,
            code: `const letters = [...'hello'];
const unique = [...new Set(letters)];
const sparse = [1, , 3];

console.log(letters.length, unique.join(''));
console.log([...sparse]);
console.log(sparse.map((n) => n * 2));`,
            output: `5 helo
[ 1, undefined, 3 ]
[ 2, <1 empty item>, 6 ]`,
            note: `Holes are rare in practice. They show up when someone writes arr[10] = x on a short array.`
          }
        ]
      },
      {
        heading: `4. Spread with objects: merging and overriding`,
        paragraphs: [
          `Object spread copies the own, enumerable properties of a source object into a new object literal. Later properties win over earlier ones, so the order in which you write the spreads is the order of priority.`,
          `It copies symbol keys too, reads getters (copying the value they return, not the getter itself), and ignores the prototype chain entirely. A class instance spread into a literal becomes a plain object without its methods.`,
          `Nothing is mutated. The result is a brand new object, so defaults stay defaults.`
        ],
        analogy: `Layers of tracing paper. The bottom sheet is the default drawing. Anything drawn on a higher sheet covers what is underneath at the same spot.`,
        code: `const defaults = { theme: 'light', fontSize: 14, notifications: true };
const userChoice = { fontSize: 18, theme: 'dark' };

const settings = { ...defaults, ...userChoice };
console.log(settings);
console.log(defaults);`,
        output: `{ theme: 'dark', fontSize: 18, notifications: true }
{ theme: 'light', fontSize: 14, notifications: true }`,
        note: `Key order in the result follows the first time each key appeared, even if a later spread changes its value.`,
        mistakes: [
          `Spreading a class instance and expecting methods to come along. They live on the prototype and are not copied.`,
          `Assuming undefined values are skipped. They are copied and overwrite earlier values.`,
          `Spreading null or undefined into an object is fine and adds nothing, but spreading a number or boolean also adds nothing without any warning, which can hide a typo.`
        ],
        subsections: [
          {
            heading: `4.1 Order decides the winner`,
            paragraphs: [
              `Put defaults first and overrides last. Reverse them and your defaults crush the user's choices. A literal property written before a spread can be overwritten by it, and one written after cannot.`,
              `The undefined case bites in forms and APIs: a field the user left empty arrives as undefined, and spreading it wipes the default value.`
            ],
            analogy: `Two people edit the same document one after the other. Whoever saves last decides what the page says, even if they saved a blank line.`,
            code: `const base = { plan: 'free', seats: 1 };
const override = { plan: 'team', seats: undefined };

console.log({ ...base, ...override });   // undefined overwrites
console.log({ ...override, ...base });   // defaults win here
console.log({ plan: 'pro', ...base });   // spread overwrites the literal`,
            output: `{ plan: 'team', seats: undefined }
{ plan: 'free', seats: 1 }
{ plan: 'free', seats: 1 }`,
            note: `Filter undefined values out of the patch first if you want "missing means keep the default".`
          },
          {
            heading: `4.2 Removing keys and conditional properties`,
            paragraphs: [
              `Object rest in destructuring lets you pull a key out and keep the remainder, a tidy way to hide sensitive fields before returning data. For optional properties, spread a conditional: spreading false or undefined adds nothing, spreading an object adds its keys.`
            ],
            analogy: `Photocopying a form but covering the signature box with paper first. The copy has everything except that one box.`,
            code: `const account = { id: 7, owner: 'Kavya', passwordHash: 'x9f', balance: 250 };
const { passwordHash, ...publicAccount } = account;

const isVip = true;
const view = { ...publicAccount, ...(isVip && { badge: 'gold' }) };

console.log(publicAccount);
console.log(view);`,
            output: `{ id: 7, owner: 'Kavya', balance: 250 }
{ id: 7, owner: 'Kavya', balance: 250, badge: 'gold' }`,
            note: `Your linter may complain that passwordHash is unused. A leading underscore or a lint comment is the usual answer.`
          }
        ]
      },
      {
        heading: `5. The shallow copy caveat and real deep copies`,
        paragraphs: [
          `Spread copies one level. Primitive values are copied by value, but objects and arrays inside are copied by reference, so the copy and the original share them. Change a nested array through the copy and the original changes too.`,
          `There are two ways out. For state updates you spread each level you change, which keeps unchanged branches shared and cheap. For a fully independent copy you use structuredClone, built into modern browsers and Node 17 and later.`,
          `structuredClone handles dates, maps, sets and nested structures, even cycles, but throws on functions. JSON.parse(JSON.stringify(x)) is the old trick and silently turns dates into strings and drops undefined, so avoid it unless the data is plain JSON.`
        ],
        analogy: `Copying a folder of shortcuts instead of the actual files. The folder looks new, but every shortcut still opens the same original document.`,
        code: `const original = { name: 'Rhea', cart: { items: ['pen'], total: 3 } };
const copy = { ...original };

copy.name = 'Sam';
copy.cart.items.push('notebook');

console.log(original.name, original.cart.items);
console.log(copy.cart === original.cart);`,
        output: `Rhea [ 'pen', 'notebook' ]
true`,
        note: `The name stayed separate because strings are primitives. The nested cart did not, because it is an object.`,
        mistakes: [
          `Trusting spread for nested data and mutating the copy. The original changes and the bug appears somewhere unrelated.`,
          `Using JSON.parse(JSON.stringify(x)) on data with dates, Maps, undefined or functions.`
        ],
        subsections: [
          {
            heading: `5.1 Immutable nested updates`,
            paragraphs: [
              `To change something deep, rebuild only the path to it. Every object on the path gets a new copy and everything else is reused. This is exactly what a Redux-style reducer does, and the unchanged branches keep their identity, which makes change detection cheap.`
            ],
            analogy: `Reprinting only the page of a book that changed, plus a new cover. All other pages are reused from the previous edition.`,
            code: `const state = { user: 'Rhea', cart: { items: ['pen'], total: 3 } };

const next = {
  ...state,
  cart: { ...state.cart, items: [...state.cart.items, 'notebook'], total: state.cart.total + 5 }
};

console.log(state.cart.items, next.cart.items);
console.log(state.cart === next.cart, state.user === next.user);`,
            output: `[ 'pen' ] [ 'pen', 'notebook' ]
false true`,
            note: `The deeper the nesting, the clumsier this gets. That is the moment libraries such as Immer start to look attractive.`
          },
          {
            heading: `5.2 Full copies with structuredClone`,
            paragraphs: [
              `structuredClone walks the whole structure and builds an independent copy. Dates stay dates. Functions cannot be cloned and it throws a DataCloneError. Class instances lose their prototype and come back as plain objects.`
            ],
            analogy: `Photocopying every page of the contract rather than just the cover sheet. The new stack no longer depends on the old one in any way.`,
            code: `const ticket = { seat: 'A4', holder: { name: 'Iris' }, booked: new Date('2025-03-01T10:00:00Z') };
const deep = structuredClone(ticket);

deep.holder.name = 'Jon';
console.log(ticket.holder.name, deep.holder.name);
console.log(deep.booked instanceof Date, deep.booked.getTime() === ticket.booked.getTime());

try { structuredClone({ run() {} }); } catch (error) { console.log(error.name); }`,
            output: `Iris Jon
true true
DataCloneError`,
            note: `Deep copies cost time and memory proportional to the data size. Do not do it on every keystroke.`
          }
        ]
      }
    ],
    challenge: `Write topScores(count, ...scores) that returns the count highest scores in descending order without changing the array the caller passed in. Call it with the spread of [55, 91, 78, 64] and count 2, then print the original array to prove it was not sorted.`,
    solution: `function topScores(count, ...scores) {
  return [...scores].sort((a, b) => b - a).slice(0, count);
}

const marks = [55, 91, 78, 64];
console.log(topScores(2, ...marks));
console.log(marks);`,
    miniProject: {
      title: `Gift order builder`,
      description: [
        `Build helpers for an online shop that create orders without mutating the defaults. mergeOrder accepts any number of patches (rest) and merges them in order, including a nested gift object. addLines appends line items using spread, and totalOf sums them.`,
        `It combines rest parameters, array spread, object spread with priority, and a one-level nested update, and finally proves the default object was not changed.`
      ],
      code: `const defaultOrder = { currency: 'USD', express: false, gift: { wrap: false, note: '' } };

function mergeOrder(base, ...patches) {
  return patches.reduce(
    (order, patch) => ({ ...order, ...patch, gift: { ...order.gift, ...patch.gift } }),
    base
  );
}

function addLines(order, ...lines) {
  return { ...order, lines: [...(order.lines ?? []), ...lines] };
}

const totalOf = (order) => order.lines.reduce((sum, line) => sum + line.price * line.qty, 0);

const first = mergeOrder(
  defaultOrder,
  { express: true },
  { gift: { wrap: true } },
  { gift: { note: 'Happy birthday' } }
);
const full = addLines(first, { sku: 'MUG', price: 8, qty: 2 }, { sku: 'TEA', price: 5.5, qty: 1 });

console.log(first.express, first.gift);
console.log(full.lines.length, totalOf(full));
console.log(defaultOrder.gift);`,
      output: `true { wrap: true, note: 'Happy birthday' }
2 21.5
{ wrap: false, note: '' }`
    },
    commonMistakes: [
      `Confusing rest and spread. Dots in a parameter list or on the left of a destructuring pattern gather. Dots in a call, array literal or object literal spread.`,
      `Putting a rest parameter anywhere but last, which is a SyntaxError.`,
      `Assuming a spread copy is deep and mutating nested objects or arrays in the copy.`,
      `Writing the spreads in the wrong order, so defaults overwrite the user's values.`,
      `Letting undefined values in a patch overwrite good values in the base object.`,
      `Spreading a huge array into Math.max or push and hitting a stack limit.`,
      `Spreading a plain object into a function call or array literal and getting "Spread syntax requires ...iterable[Symbol.iterator] to be a function".`,
      `Expecting class instances to keep their methods after being spread into a plain object.`
    ],
    bestPractices: [
      `Prefer rest parameters over the arguments object in all new code.`,
      `Put defaults first and overrides last when merging objects, and say so in a comment if the order is surprising.`,
      `Use spread for immutable updates, and copy only the levels you change.`,
      `Use structuredClone when you truly need an independent deep copy, and know which data types it rejects.`,
      `Guard optional collections with ...(list ?? []) before spreading.`,
      `For very large arrays use loops or reduce rather than spreading into a function call.`,
      `Keep a function's named parameters few and use a single options object when the list grows beyond three or four.`
    ],
    prerequisites: [
      `You should know how to declare functions with parameters and how to call them.`,
      `You should be familiar with arrays, plain objects and basic destructuring syntax.`,
      `Understanding that objects are stored by reference will help with the shallow copy section.`
    ],
    summary: [
      `Rest gathers leftover arguments into a real array and must be the final parameter.`,
      `Spread expands an iterable into separate arguments or elements, or an object into key-value pairs.`,
      `The arguments object is array-like only and missing in arrow functions, so use rest instead.`,
      `Object spread follows write order: the later property always wins, including undefined values.`,
      `Spread only copies one level. Nested objects and arrays are shared between the original and the copy.`,
      `Update nested state by spreading each level on the path to the change.`,
      `structuredClone makes an independent deep copy but cannot clone functions.`
    ],
    reviewQuestions: [
      {
        question: `What is the difference between rest and spread?`,
        answer: `Rest collects multiple values into one array, and appears in a parameter list or on the left side of a destructuring pattern. Spread expands one iterable or object into multiple values and appears in calls and in array and object literals.`
      },
      {
        question: `Is { ...obj } a deep copy?`,
        answer: `No. It copies own enumerable properties one level deep. Nested objects are shared by reference, so mutating them through the copy also changes the original.`,
        code: `const a = { n: { v: 1 } };
const b = { ...a };
b.n.v = 2;
console.log(a.n.v);`
      },
      {
        question: `In { ...a, ...b }, which value wins when both have the same key?`,
        answer: `The value from b, because later properties overwrite earlier ones. That includes b values that are undefined.`
      },
      {
        question: `Why can Math.max(...hugeArray) fail?`,
        answer: `Every spread element becomes an argument on the call stack. With hundreds of thousands of elements the stack can overflow and throw a RangeError. Use reduce or a loop instead.`
      }
    ],
    faq: [
      {
        question: `What is the difference between the spread operator and rest parameters in JavaScript?`,
        answer: `They use the same three dots but work in opposite directions. Rest packs values into an array at the end of a parameter list. Spread unpacks a collection where values are expected, such as in a call or a literal.`
      },
      {
        question: `How do I copy an array in JavaScript?`,
        answer: `Use [...arr] or arr.slice() for a shallow copy. For nested data use structuredClone(arr).`
      },
      {
        question: `Can I spread an object into an array?`,
        answer: `Not directly, because plain objects are not iterable. Use Object.values, Object.keys or Object.entries to get an array first, then spread that.`,
        code: `const stock = { pens: 4, inks: 2 };
console.log([...Object.values(stock)]);`
      }
    ],
    furtherReading: [
      { label: `MDN: Rest parameters`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Functions/rest_parameters` },
      { label: `MDN: Spread syntax`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Spread_syntax` },
      { label: `MDN: structuredClone`, url: `https://developer.mozilla.org/en-US/docs/Web/API/structuredClone` },
      { label: `ECMAScript specification`, url: `https://tc39.es/ecma262/` }
    ],
    related: [
      { label: `Destructuring assignment`, path: `/javascript/v1/primitives-data-types/destructuring` },
      { label: `Recursion and stack`, path: `/javascript/v1/advanced-working/recursion-and-stack` },
      { label: `Object references and copying`, path: `/javascript/v1/objects/object-references` }
    ],
    metaTitle: `JavaScript Rest and Spread Syntax Explained | Learnbyte`,
    metaDescription: `Understand JavaScript rest parameters and spread syntax: gather arguments, copy and merge arrays and objects, and avoid the shallow copy trap with examples.`,
    keywords: [`javascript spread syntax`, `rest parameters`, `spread operator`, `shallow copy javascript`, `structuredClone`, `merge objects javascript`],
    level: `beginner`,
    readTime: 16
  },
  'variable-scope': {
    title: `JavaScript Variable Scope and Closures Explained`,
    subtitle: `Where a name is visible, how the engine looks it up, and how a function carries its surroundings around with it.`,
    introduction: [
      `JavaScript variable scope decides which parts of your program can see a given name, and closures are what happen when a function takes its scope with it. If you have ever written a counter that kept its value between calls, or a loop of callbacks that all printed the same number, you have already met both of them without a name for the idea.`,
      `This matters because scope bugs rarely crash loudly. They return the wrong value, overwrite something far away, or keep memory alive longer than you expected. Once you understand how the engine stores variables in linked environments, those bugs become predictable.`,
      `You will go from the three kinds of scope, through the lookup chain, into closures as counters, factories and private state, then into the famous loop problem, and finish with the temporal dead zone and memory behaviour. All examples are small, concrete and meant to be run.`
    ],
    sections: [
      {
        heading: `1. Block, function and global scope`,
        paragraphs: [
          `Scope is the region of code where a name can be used. Modern JavaScript has block scope for let, const and class, function scope for var and parameters, and a global scope at the outside. A block is anything between curly braces: an if body, a loop body, a bare pair of braces.`,
          `A name declared with let or const lives only inside the nearest pair of braces. Code outside cannot see it, and trying to use it raises a ReferenceError. A var declaration ignores blocks and belongs to the enclosing function, which is one of the reasons it fell out of favour. The old var lesson in this module covers that in detail.`,
          `In a browser script, top-level var and function declarations become properties of the global object, while let and const do not. In an ES module or in Node's CommonJS files, top-level declarations stay inside the module scope and do not leak.`
        ],
        analogy: `A large office building with rooms. Notices on the main lobby wall are visible to everyone. A note on a manager's door is for that department. A sticky note inside a drawer is only for whoever opens that drawer.`,
        code: `const storeName = 'Corner Books';

function openShop() {
  const owner = 'Mina';
  if (true) {
    let shelf = 'poetry';
    var till = 'open';
    console.log(storeName, owner, shelf);
  }
  console.log(till);
  try { console.log(shelf); } catch (error) { console.log(error.name + ': ' + error.message); }
}

openShop();`,
        output: `Corner Books Mina poetry
open
ReferenceError: shelf is not defined`,
        note: `The var inside the if block leaked out to the function level. The let did not. That difference alone is a good reason to default to let and const.`,
        mistakes: [
          `Using a block-scoped variable outside its block and getting "ReferenceError: shelf is not defined".`,
          `Declaring a variable in a try block and trying to use it in the catch or after it. Declare it with let before the try.`,
          `Assuming that curly braces around a switch case create a new scope. They do only if you write them yourself.`
        ],
        subsections: [
          {
            heading: `1.1 Shadowing: same name, different variable`,
            paragraphs: [
              `A variable in an inner scope can have the same name as one outside. The inner one shadows the outer, and inside that scope the outer one cannot be reached by name. They are two separate variables. Changing one does nothing to the other.`,
              `Shadowing is legal and sometimes useful, but it is also a source of confusion when the shadowing variable is introduced by accident. Many linters can warn about it.`
            ],
            analogy: `Two people called Sam work in the same building. In the accounts room, "Sam" means the accountant. In the warehouse, "Sam" means the forklift driver. Same name, different person, depending on where you are.`,
            code: `const discount = 10;

function checkout(total) {
  const discount = 25;
  {
    const discount = 5;
    console.log('inner block', discount);
  }
  console.log('function', discount, total - discount);
}

checkout(100);
console.log('outer', discount);`,
            output: `inner block 5
function 25 75
outer 10`,
            note: `You cannot shadow a let with a var in the same scope. "SyntaxError: Identifier 'discount' has already been declared".`
          },
          {
            heading: `1.2 Accidental globals and strict mode`,
            paragraphs: [
              `If you assign to a name that has never been declared, a sloppy-mode script quietly creates a global variable. That is how typos turn into shared state. Strict mode, which is on by default in ES modules and classes, turns the same line into a ReferenceError.`,
              `Add "use strict" at the top of old scripts, or better, use modules. The error appears at the exact line with the typo instead of weeks later in some unrelated function.`
            ],
            analogy: `Writing on a public whiteboard in a lobby because you could not find your own notebook. Everyone can read it and anyone can overwrite it.`,
            code: `'use strict';

function recordVisit() {
  visitCount = 1;          // Wrong way: never declared
}

try { recordVisit(); } catch (error) { console.log(error.name + ': ' + error.message); }`,
            output: `ReferenceError: visitCount is not defined`,
            note: `Without strict mode the same code runs happily and creates globalThis.visitCount. The error message is the better outcome.`
          }
        ]
      },
      {
        heading: `2. Lexical environments and the scope chain`,
        paragraphs: [
          `Under the surface, every running scope has an object called a lexical environment. It holds the variables declared in that scope and a link to the environment that surrounds it. When your code uses a name, the engine looks in the current environment, then follows the link outward, one environment at a time, until it finds the name or reaches the global one. If it never finds it, you get a ReferenceError.`,
          `The word lexical matters. The outer link is decided by where a function is written in the source code, not by where it is called from. A function remembers the environment in which it was created through a hidden reference, and uses it every time it runs, whoever calls it.`,
          `Because lookup follows the chain at run time, each variable is a live binding. The function sees the current value, not a snapshot taken when it was created.`
        ],
        analogy: `Asking for a document in a chain of offices. You check your own desk, then your department's shelf, then the company archive. You stop at the first place that has it. Which archive counts depends on where your department sits in the company, not on who walked in to ask.`,
        code: `const level = 'global';

function outer() {
  const level = 'outer';
  function inner() { return level; }
  return inner;
}

function caller() {
  const level = 'caller';
  return outer()();
}

console.log(caller());`,
        output: `outer`,
        diagram: `inner's environment      { }                      -> outer link
outer's environment      { level: 'outer' }       -> outer link
module / global          { level: 'global', ... } -> null

caller's environment is NOT in this chain.
It only holds { level: 'caller' } for the caller's own code.`,
        note: `Languages that decide by who calls are said to use dynamic scope. JavaScript does not. The caller's level never matters here.`,
        mistakes: [
          `Expecting a function to read a variable from the place that calls it. It reads from the place it was written.`,
          `Thinking the engine copies values into the function when it is defined. It stores a link to the environment, so later changes are visible.`
        ],
        subsections: [
          {
            heading: `2.1 Walking the chain`,
            paragraphs: [
              `A function that returns another function shows the chain working across three levels. The inner function uses a parameter from the middle level and a constant from the outermost one, and has its own local constant besides. None of these are passed in. They are found by lookup.`
            ],
            analogy: `A cashier needs the tax rate, which is on the shop wall, and the item price, which was handed in at the counter, plus a service fee kept in the till. Three places, one calculation.`,
            code: `const taxRate = 0.2;

function priceWithTax(price) {
  const fee = 2;
  return function final() {
    return price * (1 + taxRate) + fee;
  };
}

console.log(priceWithTax(50)());`,
            output: `62`,
            note: `final has no variables of its own. Everything it uses comes from outer environments.`
          },
          {
            heading: `2.2 Bindings are live, not snapshots`,
            paragraphs: [
              `Because the function keeps a link rather than a copy, assigning to the variable later changes what the function sees. This is both the feature that makes closures useful and the source of the loop bug you will meet in topic four.`
            ],
            analogy: `A whiteboard in a warehouse showing the current stock. People who read it at nine see one number, people who read it at noon see another. They did not receive a printout.`,
            code: `let stock = 5;
const report = () => 'stock is ' + stock;

console.log(report());
stock = 2;
console.log(report());`,
            output: `stock is 5
stock is 2`,
            note: `If you want a snapshot, copy the value into a new const first and use that inside the function.`
          }
        ]
      },
      {
        heading: `3. Closures: counters, factories and private state`,
        paragraphs: [
          `A closure is a function together with the environment it was created in. You get one every time a function is defined inside another and survives its parent. The engine keeps the parent's environment alive for as long as the inner function can be reached.`,
          `That solves a real problem: state that persists between calls but is not a global. A counter, a cache, a configuration set once, a flag that records whether something already ran. Each call to the outer function creates a brand new environment, so each returned function has its own private copy.`,
          `There is no special syntax. Closures are simply a consequence of lexical scope and functions being values.`
        ],
        analogy: `A pocket notebook that a courier carries on every round. The notebook is created when the courier is hired, and keeps its notes for the courier's whole career. Another courier carries another notebook and the two never mix.`,
        code: `function makeTurnstile() {
  let visitors = 0;
  return {
    enter() { visitors += 1; return visitors; },
    reset() { visitors = 0; }
  };
}

const gateA = makeTurnstile();
const gateB = makeTurnstile();
gateA.enter(); gateA.enter(); gateB.enter();

console.log(gateA.enter(), gateB.enter());
console.log(gateA.visitors);`,
        output: `3 2
undefined`,
        note: `The visitors counter exists, but outside code cannot reach it. gateA.visitors is undefined because it is not a property, it is a variable in a hidden environment.`,
        mistakes: [
          `Expecting two calls to the same factory to share state. Every call makes a new environment.`,
          `Keeping a closure around in a long-lived structure, such as a global array of handlers, and so keeping everything it references alive.`
        ],
        subsections: [
          {
            heading: `3.1 Function factories`,
            paragraphs: [
              `A factory takes configuration once and returns a specialised function. The configuration lives in the closure. You get small, readable functions without repeating the same argument at every call.`
            ],
            analogy: `A rubber stamp maker produces one stamp that always prints the same text. You pick the text once when the stamp is made, and afterwards you just press.`,
            code: `function makeDiscount(percent) {
  return (price) => +(price * (1 - percent / 100)).toFixed(2);
}

const studentPrice = makeDiscount(20);
const seasonalPrice = makeDiscount(35);

console.log(studentPrice(50), seasonalPrice(50), studentPrice(19.99));`,
            output: `40 32.5 15.99`,
            note: `This is partial application in disguise. Libraries use the same trick for validators, formatters and event handlers.`
          },
          {
            heading: `3.2 Private state with controlled access`,
            paragraphs: [
              `Before class private fields existed, closures were the way to hide data. The variables inside the factory cannot be touched from outside, so the only way to change the balance is through the functions you decided to expose. That lets you enforce rules, such as refusing a withdrawal bigger than the balance.`
            ],
            analogy: `A bank teller window. You can ask the teller to deposit or withdraw, but you cannot climb into the vault and change the ledger yourself.`,
            code: `function createWallet(opening) {
  let balance = opening;
  const history = [];
  const record = (type, amount) => history.push(type + ':' + amount);
  return {
    deposit(amount) { balance += amount; record('in', amount); return balance; },
    spend(amount) {
      if (amount > balance) throw new Error('Insufficient funds');
      balance -= amount; record('out', amount); return balance;
    },
    statement() { return [...history]; }
  };
}

const wallet = createWallet(100);
wallet.deposit(50);
try { wallet.spend(500); } catch (error) { console.log(error.message); }
console.log(wallet.spend(30), wallet.statement());`,
            output: `Insufficient funds
120 [ 'in:50', 'out:30' ]`,
            note: `statement returns a copy of the history so callers cannot push into your private array.`
          }
        ]
      },
      {
        heading: `4. Closures in loops`,
        paragraphs: [
          `Put a function inside a loop and have it use the loop variable. Then run the functions after the loop has finished. With var, every function prints the same final value, because there is only one variable for the whole loop and they all share it.`,
          `With let, the language does something extra. Each iteration gets a fresh copy of the loop variable. The engine creates a new environment per iteration and copies the current value across before running the increment. So each function closes over its own number.`,
          `That small difference ended an entire category of interview questions, and is one of the strongest practical reasons to use let.`
        ],
        analogy: `Ten people write their seat number on the same shared whiteboard, then walk away. When they come back and read it, everyone sees the last number written. Give each person their own card and each reads their own.`,
        code: `const wrong = [];
for (var i = 1; i <= 3; i++) wrong.push(() => 'seat ' + i);

const right = [];
for (let j = 1; j <= 3; j++) right.push(() => 'seat ' + j);

console.log(wrong.map((fn) => fn()));
console.log(right.map((fn) => fn()));`,
        output: `[ 'seat 4', 'seat 4', 'seat 4' ]
[ 'seat 1', 'seat 2', 'seat 3' ]`,
        note: `The var loop ends with i equal to 4, because that is the value that made the condition false. All three closures read that final value.`,
        mistakes: [
          `Using var in a loop that creates callbacks, timers or event handlers.`,
          `Assuming let fixes sharing when the variable is declared outside the loop. Only a let in the loop header gets per-iteration copies.`
        ],
        subsections: [
          {
            heading: `4.1 What per-iteration binding really does`,
            paragraphs: [
              `The copy happens at the end of each iteration, just before the increment expression runs. So changes you make to the variable inside the body carry over into the next iteration's copy, but the previous iteration's closure keeps the value as it was at the end of that body.`
            ],
            analogy: `A relay baton that is photocopied at each handover. The runner keeps their own copy, and the next runner continues with the copy and writes on it.`,
            code: `const printers = [];
for (let n = 0; n < 6; n += 2) {
  printers.push(() => n);
}

console.log(printers.map((p) => p()));`,
            output: `[ 0, 2, 4 ]`,
            note: `Each closure sees its own n. The increment n += 2 acted on the next copy, not on the one the closure holds.`
          },
          {
            heading: `4.2 Fixing a var loop in legacy code`,
            paragraphs: [
              `When you cannot change var to let, create a new scope per iteration by calling a function. An immediately invoked function or a small helper factory both work, because the parameter is a separate variable for each call.`
            ],
            analogy: `Instead of everyone sharing the whiteboard, hand each person an envelope with their number sealed inside.`,
            code: `var tasks = [];
for (var k = 1; k <= 3; k++) {
  tasks.push((function (slot) {
    return () => 'slot ' + slot;
  })(k));
}

console.log(tasks.map((t) => t()));`,
            output: `[ 'slot 1', 'slot 2', 'slot 3' ]`,
            note: `A named helper like makeSlot(k) reads better than an inline IIFE and is easier to test.`
          }
        ]
      },
      {
        heading: `5. Temporal dead zone and memory behaviour`,
        paragraphs: [
          `let, const and class declarations are known to the engine from the start of their scope, but they cannot be used until the line that declares them has run. The time between entering the scope and reaching the declaration is the temporal dead zone. Touching the variable in that window throws a ReferenceError with a very specific message.`,
          `This is deliberate. It catches the mistake of using a value before it exists, which var would silently turn into undefined. The error says "Cannot access 'ticketPrice' before initialization", which is more helpful than a mysterious undefined three functions later.`,
          `On the memory side, a closure keeps alive the variables it uses. That is normal, and usually small. It becomes a problem when a long-lived function, such as an event listener or a cache, holds a reference to something large that you no longer need.`
        ],
        analogy: `A reserved table at a restaurant is on the plan from the start of the evening, but nobody may sit at it until the booking party arrives. Sitting down early gets you politely sent away.`,
        code: `try {
  console.log(ticketPrice);
  const ticketPrice = 12;
} catch (error) {
  console.log(error.name + ': ' + error.message);
}`,
        output: `ReferenceError: Cannot access 'ticketPrice' before initialization`,
        note: `typeof also throws inside the dead zone for let and const. It is no longer the safe check it was for undeclared names.`,
        mistakes: [
          `Reading a const at the top of a file from a function that runs before the const line, typically through a circular import.`,
          `Believing the error means the variable does not exist. It exists, it is just not initialised yet.`
        ],
        subsections: [
          {
            heading: `5.1 Functions that run before the declaration`,
            paragraphs: [
              `Defining a function that uses a variable before the variable's declaration is fine. Only calling it too early is a problem. That is why code organised as "functions first, constants below" usually works, while top-level code that calls such a function before the constants is a trap.`
            ],
            analogy: `A recipe can mention "the sauce" in step one, as long as nobody tries to pour it before step five has made it.`,
            code: `function show() { return limit; }

try { show(); } catch (error) { console.log(error.message); }

const limit = 3;
console.log(show());`,
            output: `Cannot access 'limit' before initialization
3`,
            note: `The function body is not run until it is called, so the reference to limit is only resolved then.`
          },
          {
            heading: `5.2 What closures keep alive`,
            paragraphs: [
              `The engine retains only what a closure can reach. A cache hidden inside a factory is held for as long as the returned functions exist, so give it a way to be cleared. Modern engines also drop variables the inner function does not mention, though using eval or a debugger can defeat that.`,
              `When you attach a listener and remove the element later, remove the listener too, or the closure and anything it points to may linger.`
            ],
            analogy: `A storage unit you keep paying for. Nobody forbids you from keeping it, but a unit full of old boxes costs money until you clear it.`,
            code: `function makeCache() {
  const store = new Map();
  return {
    add(key, value) { store.set(key, value); },
    size() { return store.size; },
    clear() { store.clear(); }
  };
}

const cache = makeCache();
cache.add('a', 1);
cache.add('b', 2);
console.log(cache.size());
cache.clear();
console.log(cache.size());`,
            output: `2
0`,
            note: `A cache without a size limit or a clear method is the classic slow memory leak in Node services.`
          }
        ]
      }
    ],
    challenge: `Write once(fn), a function that returns a new function which runs fn the first time it is called and afterwards simply returns the remembered result without running fn again. Test it with a function that logs "connecting" and returns 42, and call the wrapper twice.`,
    solution: `function once(fn) {
  let done = false;
  let result;
  return (...args) => {
    if (!done) {
      done = true;
      result = fn(...args);
    }
    return result;
  };
}

const init = once(() => { console.log('connecting'); return 42; });
console.log(init(), init());`,
    miniProject: {
      title: `Parking lot ticket desk`,
      description: [
        `Build a parking lot with a fixed number of slots. The state (slots and the ticket counter) is private in a closure. park assigns the first free slot and issues a ticket. leave frees a slot through a releaser function created per slot in a let loop.`,
        `It uses function scope, private state through closures, per-iteration let bindings and live variable reads from several functions at once.`
      ],
      code: `function createParkingLot(capacity) {
  const slots = new Array(capacity).fill(null);
  let ticketNo = 0;
  const releasers = [];

  for (let slot = 0; slot < capacity; slot++) {
    releasers.push(() => {
      const car = slots[slot];
      slots[slot] = null;
      return car;
    });
  }

  return {
    park(plate) {
      const free = slots.indexOf(null);
      if (free === -1) return null;
      slots[free] = plate;
      ticketNo += 1;
      return 'T' + ticketNo + '@' + free;
    },
    leave(slot) { return releasers[slot](); },
    free() { return slots.filter((s) => s === null).length; }
  };
}

const lot = createParkingLot(3);
console.log(lot.park('KA01'), lot.park('KA02'));
console.log(lot.free());
console.log(lot.leave(0), lot.free());
console.log(lot.park('KA03'), lot.park('KA04'), lot.park('KA05'));`,
      output: `T1@0 T2@1
1
KA01 2
T3@0 T4@2 null`
    },
    commonMistakes: [
      `Using var in loops that create closures, so every callback sees the final value.`,
      `Forgetting that scope is decided by where the code is written, and expecting a function to see the caller's variables.`,
      `Creating accidental globals by assigning to an undeclared name in sloppy mode.`,
      `Using a let or const variable before its declaration line and getting "Cannot access 'x' before initialization".`,
      `Shadowing a variable by accident and then changing the wrong one.`,
      `Expecting two closures from different factory calls to share state.`,
      `Holding closures in long-lived arrays or listeners, which keeps large objects in memory.`,
      `Believing a closure copies values. It keeps a live link to the variables.`
    ],
    bestPractices: [
      `Default to const, use let when you must reassign, and avoid var in new code.`,
      `Keep scopes small. Declare a variable as close as possible to where it is used.`,
      `Use strict mode, or ES modules, so typos do not create globals.`,
      `Use closures for private state and configuration, and expose only the functions callers need.`,
      `Turn on a lint rule against shadowed variables and against use before define.`,
      `Remove event listeners and clear caches when you are done with them.`,
      `Return copies of internal arrays and objects so callers cannot mutate your private state.`,
      `Give factory functions descriptive names so stack traces and logs stay readable.`
    ],
    prerequisites: [
      `You should be able to declare variables with let and const and write simple functions.`,
      `You should understand that functions are values that can be returned and passed around.`,
      `Knowing basic loops and arrays makes the loop-closure section easier to follow.`
    ],
    summary: [
      `let and const are block scoped, var is function scoped, and top-level module code is not global.`,
      `Name lookup walks outward through linked lexical environments until it finds a match.`,
      `Scope is lexical: it depends on where a function is written, not where it is called.`,
      `A closure is a function plus the environment it was created in, and variables are live links, not copies.`,
      `Each call of a factory creates a fresh environment, giving every returned function its own private state.`,
      `let in a for loop header creates a fresh binding per iteration, which is why it fixes the var loop bug.`,
      `The temporal dead zone makes early access to let and const an explicit ReferenceError.`,
      `Closures keep what they reference alive, so release caches and listeners you no longer need.`
    ],
    reviewQuestions: [
      {
        question: `What is a closure?`,
        answer: `A function bundled with the lexical environment where it was created. It keeps access to the variables of its surrounding scopes even after those scopes have finished running.`
      },
      {
        question: `Why does this print 3 three times, and how do you fix it?`,
        answer: `All three arrow functions share one var i, which is 3 when the loop ends. Declaring the variable with let gives every iteration its own binding, so the output becomes 0, 1, 2.`,
        code: `for (var i = 0; i < 3; i++) setTimeout(() => console.log(i), 0);
// fix: for (let i = 0; i < 3; i++) ...`
      },
      {
        question: `What is the temporal dead zone?`,
        answer: `The period between entering a scope and executing the line that declares a let, const or class binding. During it the name exists but cannot be read or written, and access throws a ReferenceError.`
      },
      {
        question: `What is the difference between lexical and dynamic scope?`,
        answer: `Lexical scope resolves names according to where functions are written in the source. Dynamic scope would resolve them according to the call stack at run time. JavaScript uses lexical scope, though "this" behaves dynamically.`
      }
    ],
    faq: [
      {
        question: `What is the difference between local and global variables in JavaScript?`,
        answer: `A local variable exists inside a function or block and disappears from view when it ends. A global variable lives in the outermost scope and is visible everywhere, which makes it easy to overwrite by accident.`
      },
      {
        question: `Do closures cause memory leaks?`,
        answer: `Not by themselves. They keep alive what they reference, which is what you want. A leak happens when a long-lived closure references large data you no longer need, such as an old DOM node or a growing cache.`
      },
      {
        question: `Why do I get "Cannot access before initialization" for a const?`,
        answer: `You used the variable before the line that declares it ran. Move the declaration above the first use, or make sure no code calls the function that reads it too early.`
      }
    ],
    furtherReading: [
      { label: `MDN: Closures`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Closures` },
      { label: `MDN: Scope (glossary)`, url: `https://developer.mozilla.org/en-US/docs/Glossary/Scope` },
      { label: `MDN: let and the temporal dead zone`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/let` },
      { label: `ECMAScript specification: environment records`, url: `https://tc39.es/ecma262/` }
    ],
    related: [
      { label: `The old var`, path: `/javascript/v1/advanced-working/the-old` },
      { label: `Recursion and stack`, path: `/javascript/v1/advanced-working/recursion-and-stack` },
      { label: `Variables`, path: `/javascript/v1/fundamentals/variables` },
      { label: `Garbage collection`, path: `/javascript/v1/objects/garbage-collection` }
    ],
    metaTitle: `JavaScript Variable Scope and Closures | Learnbyte`,
    metaDescription: `Understand JavaScript variable scope and closures: block and function scope, lexical environments, closures in loops, the temporal dead zone and memory notes.`,
    keywords: [`javascript variable scope`, `javascript closures`, `lexical environment`, `temporal dead zone`, `closure in loop`, `block scope`, `javascript scope chain`],
    level: `intermediate`,
    readTime: 17
  },
  'the-old': {
    title: `The Old JavaScript var: Hoisting, Scope and Why let Replaced It`,
    subtitle: `How var really behaves, why it surprises people, and how to read and migrate legacy code with confidence.`,
    introduction: [
      `The old JavaScript var keyword was the only way to declare a variable until 2015, and it still fills millions of lines of code on the web. You will meet it in older libraries, in copy-pasted answers, in jQuery-era plugins and in interview questions. If you cannot read var correctly you will misjudge what that code does.`,
      `var is not broken, it just follows rules that differ from let and const: it ignores blocks, it is hoisted to the top of its function with a value of undefined, it allows the same name to be declared twice, and at the top level of a classic browser script it leaks onto the global object. Each of those rules was reasonable on its own. Together they produced a steady stream of bugs.`,
      `This lesson explains each rule with a small example, shows the IIFE pattern that developers used to work around them, then explains what let and const fixed and how to migrate old code without introducing new bugs.`
    ],
    sections: [
      {
        heading: `1. var has function scope, not block scope`,
        paragraphs: [
          `A var declaration belongs to the nearest enclosing function, or to the global scope if there is none. Curly braces of an if, for or while do nothing to restrict it. A variable declared inside a loop body is still alive after the loop ends, and a variable declared in an if branch exists even when the branch never ran.`,
          `The engine builds this at the moment the function starts. Before executing a single line, it scans the function body for var declarations and creates every one of them in the function's environment. Where the declaration sits inside the function body only matters for when the assignment happens, not for where the variable lives.`,
          `Parameters and the function's own inner function declarations live in the same environment, so a var with the same name as a parameter simply reuses it.`
        ],
        analogy: `A var is like a stall in a market hall. The stalls belong to the hall, not to whichever corner of the hall you were standing in when you decided to set one up. Walls drawn inside the hall do not divide stalls.`,
        code: `function countStock() {
  for (var shelf = 1; shelf <= 3; shelf++) {
    var label = 'shelf-' + shelf;
  }
  console.log(shelf, label);
}

countStock();`,
        output: `4 shelf-3`,
        note: `Both shelf and label are still readable after the loop. shelf is 4 because that is the value that made the loop condition false.`,
        mistakes: [
          `Reusing the same var name in two loops in one function and carrying over a leftover value.`,
          `Assuming a var declared in a block is gone after the block ends.`,
          `Declaring var inside a block to make something private. It is not private, only let and const are block scoped.`
        ],
        subsections: [
          {
            heading: `1.1 var ignores blocks, let respects them`,
            paragraphs: [
              `Put a var and a let side by side inside an if block. After the block, the var is reachable, and holds undefined if the branch did not run. The let is simply not there, and checking it with typeof returns the string "undefined" because the name is not visible outside the block.`
            ],
            analogy: `A meeting room whiteboard that is wiped when the meeting ends versus a notice board in the hallway. Both were used during the meeting, but only one survives it.`,
            code: `function pickGreeting(isMorning) {
  if (isMorning) {
    var greeting = 'Good morning';
    let tone = 'cheerful';
  }
  return [greeting, typeof tone];
}

console.log(pickGreeting(true));
console.log(pickGreeting(false));`,
            output: `[ 'Good morning', 'undefined' ]
[ undefined, 'undefined' ]`,
            note: `For the false case, greeting exists and is undefined. The var declaration was hoisted even though the assignment never ran.`
          },
          {
            heading: `1.2 Redeclaring a var is allowed`,
            paragraphs: [
              `You can declare the same name with var as many times as you like in one scope. The second declaration does nothing except possibly assign a new value. That makes it easy to overwrite a variable from earlier in a long function by accident, with no warning at all.`,
              `let and const refuse. A second declaration of the same name in the same scope is a SyntaxError raised before any code runs.`
            ],
            analogy: `Two cashiers both sign in at till number three with the same login. The system happily accepts the second, and the first one's work is now mixed in with the second's.`,
            code: `var cashier = 'Ravi';
var cashier = 'Lata';          // legal, silently replaces
console.log(cashier);

try {
  new Function('let item = 1; let item = 2;');
} catch (error) {
  console.log(error.name + ': ' + error.message);
}`,
            output: `Lata
SyntaxError: Identifier 'item' has already been declared`,
            note: `new Function compiles a string at run time. It is only used here so the SyntaxError can be caught and printed.`
          }
        ]
      },
      {
        heading: `2. Hoisting: declarations move, values do not`,
        paragraphs: [
          `Hoisting is the name people give to what the engine does when it creates the function's environment first and runs the code second. A var is registered at the start and initialised to undefined. Reading it earlier than its assignment therefore gives undefined, not an error.`,
          `The assignment itself stays where you wrote it. So var total = 100; behaves like two steps: the declaration happens at the top, and the assignment happens when execution reaches that line. Nothing physically moves in your source, but thinking of the declaration as lifted to the top predicts the behaviour correctly.`,
          `Function declarations are treated more generously. The entire function, name and body, is available from the start of the scope, so you can call a declared function before the line where it is written.`
        ],
        analogy: `A theatre prints the cast list and puts every actor's name on the programme before the show starts, but the actors only walk on stage when their scene arrives. Before that, you can see the name but there is nobody to talk to.`,
        code: `console.log(total);
var total = 100;
console.log(total);`,
        output: `undefined
100`,
        note: `This is the single most common var surprise. The first log does not fail, it just reports undefined.`,
        mistakes: [
          `Reading a var before its assignment and getting undefined, then crashing later with "Cannot read properties of undefined".`,
          `Assuming hoisting moves the value too. Only the declaration is lifted.`
        ],
        subsections: [
          {
            heading: `2.1 Function declarations versus function expressions`,
            paragraphs: [
              `A function declaration is hoisted completely, so calling it above its definition works. A function expression assigned to a var follows the var rule: the variable is hoisted as undefined, and the function arrives only when the assignment runs. Calling it earlier throws a TypeError, since undefined is not callable.`
            ],
            analogy: `A shop that has a printed price list on the wall from the start of the day (declaration), versus a delivery of stock that arrives at ten and cannot be sold before (expression).`,
            code: `console.log(welcome());
function welcome() { return 'welcome in'; }

try { farewell(); } catch (error) { console.log(error.name + ': ' + error.message); }
var farewell = function () { return 'bye'; };`,
            output: `welcome in
TypeError: farewell is not a function`,
            note: `The message says "not a function" rather than "not defined", which is the clue that you are looking at a hoisted var.`
          },
          {
            heading: `2.2 Hoisting that hides an outer variable`,
            paragraphs: [
              `The hoisted declaration also shadows variables from outer scopes for the whole function. If you read a name and later declare it with var in the same function, the early read sees the function's own undefined and never reaches the outer value.`,
              `This is the classic "why is my variable undefined, I can see it right there" bug.`
            ],
            analogy: `A colleague puts a "reserved" sign on a desk at the start of the day. You might have wanted the desk next door, but now you are told this desk is reserved, and it is empty.`,
            code: `var city = 'Pune';

function showCity() {
  console.log(city);     // hoisted local city shadows the outer one
  var city = 'Delhi';
}

showCity();`,
            output: `undefined`,
            note: `With let this same code throws a ReferenceError, which makes the mistake obvious immediately.`
          }
        ]
      },
      {
        heading: `3. IIFE: creating scope by calling a function`,
        paragraphs: [
          `Since var only respects function boundaries, developers made a function just to get a private scope, and called it on the spot. This is an immediately invoked function expression, or IIFE. The parentheses around the function turn it into an expression, and the final pair of parentheses calls it.`,
          `Everything declared inside stays inside. Only what the function returns, or what it deliberately assigns to an outer name, is visible outside. It was how people kept a script's variables off the global object, before modules existed.`,
          `The pattern is still worth knowing. You will see it in bundler output, in snippets that run once at start-up and in async startup code.`
        ],
        analogy: `A pop-up kitchen set up for one event. Everything used in it is cleared away when the event ends, and only the plates that were served leave the room.`,
        code: `(function () {
  var secretLimit = 3;
  console.log('inside', secretLimit);
})();

console.log(typeof secretLimit);`,
        output: `inside 3
undefined`,
        note: `Starting the line with a bracket after a line without a semicolon can be read as a call on the previous line. Always end earlier statements with a semicolon before an IIFE.`,
        mistakes: [
          `Writing function () {}() without the surrounding parentheses, which is a SyntaxError because it parses as a declaration without a name.`,
          `Leaving the semicolon off the previous line and getting a "TypeError: ... is not a function".`
        ],
        subsections: [
          {
            heading: `3.1 The module pattern`,
            paragraphs: [
              `An IIFE that returns an object gives you private state and a public API, built purely from var and closures. Every jQuery plugin and many pre-2015 libraries are written like this. The inner variables are invisible, and only the returned methods can touch them.`
            ],
            analogy: `A ticket booth with a window. You pass money through and get tickets, but the cash drawer and the roll of tickets stay behind the glass.`,
            code: `var ticketBooth = (function () {
  var sold = 0;
  return {
    sell: function (count) { sold += count; return sold; },
    total: function () { return sold; }
  };
})();

ticketBooth.sell(2);
ticketBooth.sell(3);
console.log(ticketBooth.total());`,
            output: `5`,
            note: `Today the same job is done by a module file or a class with private fields.`
          },
          {
            heading: `3.2 Modern IIFE forms and block replacements`,
            paragraphs: [
              `Arrow functions and async functions can be invoked immediately too, which is useful when you need await at the top of a non-module script. For simple scoping you no longer need a function at all, a bare block with let or const does the job.`
            ],
            analogy: `For a quick job you do not hire a whole contractor. You use a clip-on workbench for a few minutes and fold it away.`,
            code: `const result = (() => {
  const base = 4;
  return base * base;
})();

{
  const temp = 'block';
  console.log(temp);
}

(async () => {
  const value = await Promise.resolve('done');
  console.log(value);
})();

console.log(result);`,
            output: `block
16
done`,
            note: `The async function logs last because await always hands control back to the caller first, even for an already resolved promise.`
          }
        ]
      },
      {
        heading: `4. Global leakage and shared variables`,
        paragraphs: [
          `At the top level of a classic browser script, var and function declarations are created as properties of the global object, window. So are variables you assign without declaring them in sloppy mode. Every script on the page shares that one namespace, which means two files that both say var total or var i are quietly overwriting each other.`,
          `let and const at the top level of a script do not become properties of window, though they are still in the shared global scope for lookup. Inside ES modules and in Node's CommonJS files, nothing at the top level is global at all, because each file has its own scope.`,
          `The failure mode is nasty because nothing throws. A counter from one library changes under another, a loop variable from one function ends another function's loop early, and the symptom appears far from the cause.`
        ],
        analogy: `A shared kitchen where everyone labels their food with just their first name. Three people called Sam and the milk is anybody's guess.`,
        code: `const sloppy = new Function('var local = 1; implicitFlag = 2; return typeof local;');

console.log(sloppy(), typeof implicitFlag);`,
        output: `number number`,
        note: `Code created with new Function always runs in sloppy mode. The var stayed local, but the undeclared assignment created a global named implicitFlag.`,
        mistakes: [
          `Declaring helper variables at the top level of a classic script and clashing with other scripts.`,
          `Forgetting the var in a for loop header (for (i = 0; ...)), which creates or reuses a global i.`
        ],
        subsections: [
          {
            heading: `4.1 One shared loop counter`,
            paragraphs: [
              `The most expensive version of this bug is two functions that share a loop variable. When an inner function changes the counter that an outer loop depends on, the outer loop skips iterations or runs forever. Each function should declare its own counter.`
            ],
            analogy: `Two people counting boxes with the same tally clicker. Each time one clicks, the other loses their place.`,
            code: `var i = 0;                                   // shared by accident

function printLabels(names) {
  for (i = 0; i < names.length; i++) console.log(names[i]);
}
function printAll(groups) {
  for (i = 0; i < groups.length; i++) printLabels(groups[i]);
}

printAll([['a', 'b'], ['c']]);`,
            output: `a
b`,
            note: `The label c is never printed. After the inner loop finished i was 2, the outer increment made it 3, and the outer loop stopped. With let i in each loop, all three print.`
          },
          {
            heading: `4.2 What const adds to the picture`,
            paragraphs: [
              `const stops the other kind of overwrite: reassigning a name you meant to keep fixed. Assigning to a const throws a TypeError with a clear message. Remember that const protects the binding, not the contents, so an object assigned to a const can still change inside.`
            ],
            analogy: `Engraving a name on a locker door versus locking the locker. The engraving cannot be changed, but what is inside can.`,
            code: `const rate = 0.2;

try {
  rate = 0.3;
} catch (error) {
  console.log(error.name + ': ' + error.message);
}

const profile = { name: 'Isha', points: 10 };
profile.points += 5;
console.log(profile.points);`,
            output: `TypeError: Assignment to constant variable.
15`,
            note: `Use Object.freeze if you also need the object contents to be locked, and remember it is shallow.`
          }
        ]
      },
      {
        heading: `5. Why let and const replaced var, and migrating safely`,
        paragraphs: [
          `ES2015 introduced let and const to fix exactly the problems above: block scope, a temporal dead zone instead of silent undefined, no redeclaration, and per-iteration bindings in loops. Their rules match what most programmers expect from other languages, so code reads the way it behaves.`,
          `The default today is const for everything that is not reassigned, and let for the few things that are. There is almost no case where var is better. The only reason to write var is when you are matching the style of an old file or targeting an engine that does not support ES2015, and a build tool usually handles the latter.`,
          `Migrating is mostly mechanical, but be careful. A tool that blindly replaces var with let can change behaviour when the old code depended on hoisting or on a variable leaking out of a block. Read each one.`
        ],
        analogy: `Replacing old wiring in a house. The new wiring is safer, but if some appliance was quietly relying on the quirks of the old circuit, it will complain once the swap happens. You find out room by room.`,
        code: `function legacyTotal(items) {
  var sum = 0;
  for (var i = 0; i < items.length; i++) {
    var item = items[i];
    sum += item.price * item.qty;
  }
  return sum;
}

const modernTotal = (items) => items.reduce((sum, { price, qty }) => sum + price * qty, 0);

const basket = [{ price: 4, qty: 3 }, { price: 2.5, qty: 2 }];
console.log(legacyTotal(basket), modernTotal(basket));`,
        output: `17 17`,
        note: `Both compute the same result. The modern version has no mutable loop variable at all, so there is nothing to leak.`,
        mistakes: [
          `Running a global find-and-replace from var to let and shipping it without testing.`,
          `Converting a var that is intentionally read after its block, which now throws a ReferenceError.`,
          `Using let for everything. Prefer const so that readers can see which values never change.`
        ],
        subsections: [
          {
            heading: `5.1 Choosing between const and let`,
            paragraphs: [
              `Start with const. Change it to let only when a later line reassigns the name. Counters, accumulators and values updated in a loop are the common let cases. If a variable never changes, saying so helps every reader and the linter, and it costs nothing.`
            ],
            analogy: `Writing in pen for facts and pencil for working figures. The reader can tell at a glance which numbers can still move.`,
            code: `const prices = [5, 12, 7];
let runningTotal = 0;

for (const price of prices) {
  runningTotal += price;
}

console.log(runningTotal, prices.length);`,
            output: `24 3`,
            note: `A for...of loop with const is legal, because each iteration gets a new binding rather than reassigning the old one.`
          },
          {
            heading: `5.2 Bugs that appear after migration`,
            paragraphs: [
              `Migration can expose hidden bugs rather than cause new ones. Code that read a variable before its assignment used to get undefined and carry on. After conversion it throws a ReferenceError at the exact line. That is an improvement, but expect to see it.`
            ],
            analogy: `A smoke alarm that finally works will start beeping about a fault that was always there.`,
            code: `function legacyRead() {
  console.log(token);
  var token = 'abc';
}

function modernRead() {
  try {
    console.log(token);
  } catch (error) {
    console.log(error.name);
  }
  let token = 'abc';
}

legacyRead();
modernRead();`,
            output: `undefined
ReferenceError`,
            note: `Search the function for any use above the declaration. If you find one, the old code was relying on undefined, and you should decide what the real intent was.`
          }
        ]
      }
    ],
    challenge: `Predict the output of this function without running it: function report() { console.log(unit); var unit = 'kg'; if (false) { var weight = 5; } console.log(weight, unit); } Then rewrite it with const and let so the mistake in the first log becomes an error, and fix it so it prints a sensible result.`,
    solution: `function report() {
  const unit = 'kg';
  const weight = 5;
  console.log(weight, unit);
}

report();
// Original printed: undefined, then "undefined kg".`,
    miniProject: {
      title: `Legacy cart refactor`,
      description: [
        `Take a small piece of 2012-style code and compare it to the modern equivalent. The legacy cart uses an IIFE and var to keep its state private. The loop section shows the classic var closure bug next to the let fix. The final line proves that the IIFE kept its variables out of the outer scope.`,
        `It uses function scope, an IIFE module pattern, the closure-in-loop difference, and typeof as a safe check for names that do not exist.`
      ],
      code: `var legacyCart = (function () {
  var items = [];
  var total = 0;
  function add(name, price) {
    items.push(name);
    total += price;
    return items.length;
  }
  return {
    add: add,
    summary: function () { return items.join('+') + '=' + total; }
  };
})();

legacyCart.add('pen', 3);
legacyCart.add('book', 12);
console.log(legacyCart.summary());

const handlersLegacy = [];
for (var n = 1; n <= 3; n++) {
  handlersLegacy.push(function () { return n; });
}
const handlersModern = [];
for (let m = 1; m <= 3; m++) {
  handlersModern.push(() => m);
}
console.log(handlersLegacy.map((h) => h()), handlersModern.map((h) => h()));
console.log(typeof total, typeof items);`,
      output: `pen+book=15
[ 4, 4, 4 ] [ 1, 2, 3 ]
undefined undefined`
    },
    commonMistakes: [
      `Expecting var inside a block to stay inside that block.`,
      `Reading a var before its assignment and treating the resulting undefined as a bug elsewhere.`,
      `Calling a function expression assigned to a var before the assignment, getting "TypeError: x is not a function".`,
      `Redeclaring the same var name twice in a long function and overwriting a value.`,
      `Sharing one var loop counter between functions or between nested loops.`,
      `Creating globals by assigning to undeclared names in sloppy mode.`,
      `Putting var-based closures in a loop and getting the last value everywhere.`,
      `Blindly replacing var with let during migration without checking for hoisting or leaking.`
    ],
    bestPractices: [
      `Write const by default and let when you must reassign. Do not write var in new code.`,
      `Turn on strict mode or use ES modules so undeclared assignments throw.`,
      `Enable lint rules such as no-var, prefer-const, no-redeclare and no-use-before-define.`,
      `When maintaining old code, read every var for hoisting or leaking before converting it.`,
      `Prefer modules over IIFEs for keeping names private.`,
      `Declare variables at the point of first use, not at the top out of habit.`,
      `Declare loop counters in the loop header with let so each loop has its own.`
    ],
    prerequisites: [
      `You should know how to declare variables and write basic functions.`,
      `You should have seen block scope and closures, as covered in the variable scope lesson.`
    ],
    summary: [
      `var is scoped to the enclosing function, never to a block.`,
      `var declarations are hoisted and initialised to undefined, so early reads return undefined instead of throwing.`,
      `Function declarations are hoisted whole. Function expressions assigned to a var are not callable until the assignment runs.`,
      `var lets you redeclare a name in the same scope, which hides mistakes.`,
      `Top-level var in a classic browser script becomes a property of window, causing collisions between scripts.`,
      `An IIFE creates a private scope and was the tool for modules before ES modules existed.`,
      `let and const fix scope, hoisting and redeclaration. Use const first and let when you need to reassign.`
    ],
    reviewQuestions: [
      {
        question: `What does this log, and why?`,
        answer: `It logs undefined. The var declaration is hoisted to the top of the function and initialised to undefined, but the assignment of 'Delhi' only runs on the second line.`,
        code: `var city = 'Pune';
function show() {
  console.log(city);
  var city = 'Delhi';
}
show();`
      },
      {
        question: `What is the difference between var and let?`,
        answer: `var is function scoped, hoisted with undefined, can be redeclared and attaches to the global object at the top level of a classic script. let is block scoped, sits in a temporal dead zone until its declaration, cannot be redeclared in the same scope and does not become a property of the global object.`
      },
      {
        question: `What is an IIFE and why was it used?`,
        answer: `An immediately invoked function expression is a function defined and called in one step. Because var only respects function scope, an IIFE was the way to create a private scope and avoid polluting the global namespace.`
      },
      {
        question: `Why does calling a function expression assigned to a var before its line throw "is not a function"?`,
        answer: `The variable is hoisted and holds undefined until the assignment executes. Calling undefined throws a TypeError. A function declaration, in contrast, is hoisted with its body.`
      }
    ],
    faq: [
      {
        question: `Should I still use var in JavaScript?`,
        answer: `No, not in new code. Use const and let. Learn var so you can read legacy code and answer interview questions, but avoid writing it.`
      },
      {
        question: `What is hoisting in JavaScript?`,
        answer: `The engine registers declarations at the start of their scope before running the code. For var the name exists and holds undefined. For function declarations the whole function is available. For let and const the name exists but cannot be used until its declaration runs.`
      },
      {
        question: `Why is var considered bad practice?`,
        answer: `Its function scope, hoisting and redeclaration rules let bugs through without any error, and top-level var pollutes the global object. let and const fail loudly instead.`
      }
    ],
    furtherReading: [
      { label: `MDN: var`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/var` },
      { label: `MDN: Hoisting`, url: `https://developer.mozilla.org/en-US/docs/Glossary/Hoisting` },
      { label: `MDN: IIFE`, url: `https://developer.mozilla.org/en-US/docs/Glossary/IIFE` },
      { label: `MDN: const`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/const` }
    ],
    related: [
      { label: `Variable scope, closure`, path: `/javascript/v1/advanced-working/variable-scope` },
      { label: `Global object`, path: `/javascript/v1/advanced-working/global-object` },
      { label: `Variables`, path: `/javascript/v1/fundamentals/variables` }
    ],
    metaTitle: `The Old JavaScript var: Hoisting and Scope | Learnbyte`,
    metaDescription: `Learn how the old JavaScript var works: function scope, hoisting, redeclaration, IIFE and global leakage, and why let and const replaced it in modern code.`,
    keywords: [`javascript var`, `var hoisting`, `var vs let`, `iife javascript`, `function scope`, `javascript global leakage`, `legacy javascript`],
    level: `beginner`,
    readTime: 16
  },

};
