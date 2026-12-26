import { JavaScriptLesson } from '../fundamentals-lesson/fundamentals-lesson.interface';

const errorHandlingOverview: JavaScriptLesson = {
  title: `JavaScript Error Handling: Module Overview`,
  subtitle: `A map of how JavaScript reports failures, how you catch them, and how you design your own error types.`,
  metaTitle: `JavaScript Error Handling Module Overview | Learnbyte`,
  metaDescription: `Start the JavaScript error handling module: what errors are, how try...catch and finally work, and how custom errors keep real applications debuggable.`,
  keywords: [`javascript error handling`, `try catch`, `custom errors`, `javascript exceptions`, `error handling module`],
  level: `intermediate`,
  readTime: 5,
  introduction: [
    `Every program runs into trouble sooner or later. A file is missing, a user types nonsense, a server stops answering, or you simply make a typo that only shows up at run time. What separates a fragile script from a dependable application is not that it never fails, but that it knows what to do when something does.`,
    `This module is about that part of programming. You will learn how JavaScript signals problems with exceptions, how to catch them and clean up afterwards, and how to define your own kinds of errors so your code can respond to specific problems instead of guessing from message text.`,
  ],
  sections: [
    {
      heading: `1. What the module covers`,
      paragraphs: [
        `JavaScript handles failures with a mechanism called exceptions. When code hits a problem, it throws a value, usually an Error object. The engine then abandons whatever was running, walks back up through the functions that called it, and looks for a handler. If it finds one, execution continues there. If not, the script stops and the message appears in your console or terminal.`,
        `Two lessons make up the module, and they are meant to be read in order. The first teaches the mechanics. The second teaches design. Mechanics without design leads to code that catches errors but cannot tell them apart. Design without mechanics leads to fancy error classes that nobody knows how to use properly.`,
        `Neither lesson assumes you have used try...catch before, though both gradually move into the details that experienced developers care about, such as what happens when finally contains a return, or what an error looks like after it crosses a boundary between threads.`,
      ],
    },
    {
      heading: `2. Roadmap of the lessons`,
      paragraphs: [
        `The first lesson, Error handling, try...catch, starts with the three blocks: try for risky code, catch for the response, and finally for cleanup that must always happen. It then looks inside the error object, the family of built-in types such as TypeError and RangeError, how to throw your own, why you should rethrow what you cannot handle, and the odd corner cases of finally. It ends with the limits: try...catch only protects synchronous code, which is why a timer callback needs its own guard and why await matters.`,
        `The second lesson, Custom errors, extending Error, picks up where the first leaves off. You will write classes that extend Error, set a proper name, attach fields like a status code, and organize them into a hierarchy so that instanceof can route problems to the right handler. It covers the cause option for wrapping lower-level failures, serialization pitfalls when an error must be logged or sent over the network, and AggregateError for reporting several problems at once.`,
        `Between them, the two lessons take you from a first working catch block to a layered design where each part of an application throws errors in its own vocabulary while keeping the original problem attached for debugging.`,
      ],
    },
    {
      heading: `3. Why it matters`,
      paragraphs: [
        `Most production bugs are not in the happy path. They live in the branch where the network is slow, the input is odd, or the data is half missing. Handling those cases properly is where real applications earn their reliability, and it is also what makes a bug report solvable. A log line with a clear error name, a useful message and a stack trace can save an afternoon. A line saying "something went wrong" costs one.`,
        `Error handling also shapes the user experience. A form that says "Email looks wrong" is a better product than a blank page. That kind of message comes from code that can distinguish a validation problem from a crash, and that is exactly what custom errors give you.`,
        `Finally, this module is the foundation for what comes next. Promises, async functions, Node servers and frameworks like Express all build their error handling on the same concepts. If the basics here are solid, those later topics will feel familiar.`,
      ],
    },
    {
      heading: `4. How to get the most from it`,
      paragraphs: [
        `Run the examples. The messages you see, such as "Cannot read properties of undefined", are worth recognizing on sight, and typing the code yourself fixes the shapes in memory far better than reading.`,
        `Try breaking the examples in new ways. Add a return to a finally block and see what happens to a thrown error. Move a try...catch around a setTimeout and watch the catch never run. Each experiment teaches you something no explanation can.`,
        `When you finish both lessons, go back to code you have already written and look for empty catch blocks, thrown strings and error messages that say nothing. Fixing those is the best practice you can get.`,
      ],
    },
  ],
  challenge: `Look at any small script you have written that reads user input or parses data. Find every place it could fail and decide, for each one, whether it should be handled on the spot, rethrown, or left alone.`,
  solution: `// There is no single correct answer. A good result looks like this:
// - parsing user input: handle on the spot, show a friendly message
// - reading a config file: wrap with a clear message and rethrow
// - a bug such as reading a property of undefined: do not catch it, fix it
console.log('Decide where each failure should be handled');`,
  summary: [
    `Exceptions let a function stop at a problem and pass responsibility up the call stack.`,
    `try, catch and finally give you a place to react and a place to clean up.`,
    `Custom error classes let code distinguish problems by type instead of by message text.`,
  ],
  reviewQuestions: [
    {
      question: `What happens to a thrown error that nobody catches?`,
      answer: `The engine unwinds the whole call stack looking for a handler. If none exists, Node prints the stack trace and exits the process, and a browser logs it to the console and abandons the current task.`,
    },
    {
      question: `Why would you build custom error classes instead of using plain Error everywhere?`,
      answer: `A class lets a catch block ask err instanceof NotFoundError rather than parsing a message. Classes can also carry extra fields, such as a status code or the name of the invalid form field.`,
    },
    {
      question: `Which part of the module explains why a catch around setTimeout never runs?`,
      answer: `The try...catch lesson, in its section on what try...catch cannot catch. The callback runs later on a fresh call stack, after the try block has already finished.`,
    },
  ],
  faq: [
    {
      question: `Where should I start with JavaScript error handling?`,
      answer: `Start with the try...catch lesson to learn the mechanics, then continue with custom errors. Both lessons build on each other in that order.`,
    },
    {
      question: `Do I need to know promises before this module?`,
      answer: `No. The module mentions async code only to explain the limits of try...catch. Promises and async/await have their own module later, where error handling for them is covered in depth.`,
    },
    {
      question: `Is error handling different in Node and in the browser?`,
      answer: `The language features are identical. What differs is how uncaught errors are reported: Node prints the stack and exits, while a browser logs to the console and keeps the page running.`,
    },
  ],
  furtherReading: [
    { label: `MDN: Control flow and error handling`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Control_flow_and_error_handling` },
    { label: `MDN: Error`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Error` },
    { label: `Node.js documentation: Errors`, url: `https://nodejs.org/api/errors.html` },
  ],
  related: [
    { label: `Error handling, try...catch`, path: `/javascript/v1/error-handling/try-catch` },
    { label: `Custom errors, extending Error`, path: `/javascript/v1/error-handling/extending-error` },
    { label: `Error handling with promises`, path: `/javascript/v1/promises/error-handling-with` },
  ],
};

const advancedIterationOverview: JavaScriptLesson = {
  title: `JavaScript Generators and Advanced Iteration: Module Overview`,
  subtitle: `How to produce values on demand, pause and resume functions, and loop over data that has not arrived yet.`,
  metaTitle: `JavaScript Generators and Iteration Overview | Learnbyte`,
  metaDescription: `Overview of the advanced iteration module: JavaScript generators, lazy sequences, yield, and async iteration with for await...of for streams and paged data.`,
  keywords: [`javascript generators`, `advanced iteration`, `async iteration`, `lazy evaluation`, `for await of`, `iterators javascript`],
  level: `advanced`,
  readTime: 5,
  introduction: [
    `By now you have written plenty of loops over arrays, strings and objects. They all share one assumption: the data is already there. This module deals with the cases where it is not. The data may be endless, too big to hold in memory, expensive to compute, or still on its way over the network.`,
    `Two language features handle those cases: generators, which are functions that can pause and resume, and async iteration, which lets a loop wait for each item. Together they give you a clean way to describe a sequence of values without building the whole sequence first.`,
  ],
  sections: [
    {
      heading: `1. What the module covers`,
      paragraphs: [
        `Iteration in JavaScript is based on a simple agreement called the iteration protocol. Something is iterable if it has a Symbol.iterator method, and that method returns an iterator, an object with a next() function that gives back a value and a flag saying whether it is finished. Arrays, strings, Maps and Sets all follow it, which is why for...of, spread and destructuring work on all of them.`,
        `Writing iterators by hand is fiddly, because you have to store your own position between calls. Generators remove that chore. A generator function can stop in the middle, hand a value to its caller, and continue later exactly where it left off, with all its local variables intact. The engine does the bookkeeping.`,
        `Async iteration extends the protocol to values that take time. The iterator returns promises, and a special loop, for await...of, waits for each one. Combined with async generators, you can write code that reads naturally from top to bottom, even though it is pulling pages from a server or messages from a socket.`,
      ],
    },
    {
      heading: `2. Roadmap of the lessons`,
      paragraphs: [
        `The first lesson is Generators. It starts with function* and yield, then shows how next() returns value and done. You will learn how to send values back into a paused generator with next(value), how return() and throw() end or interrupt it, and how generators plug into for...of, spread and destructuring. It then covers lazy and infinite sequences, small pipelines made of map, filter and take, pagination, and composing generators with yield*.`,
        `The second lesson is Async iteration and generators. It begins with for await...of over promises, then shows the Symbol.asyncIterator protocol by building an async iterable by hand. From there it introduces async function*, with an example of streaming pages from a simulated API with fake delays. It finishes with pipelines, event feeds that need buffering, errors, timeouts and early exit with cleanup.`,
        `Read them in order. Everything in the async lesson is the generator lesson plus promises, so skipping ahead makes the async material harder than it needs to be.`,
      ],
    },
    {
      heading: `3. Why it matters`,
      paragraphs: [
        `Lazy sequences save memory and time. If you only need the first twenty matches out of a million records, a generator pipeline touches about twenty records, while a chain of array methods would touch all million before returning anything. When the source is a database cursor or a large file, that difference decides whether the program works at all.`,
        `Generators also make code easier to read. A function that walks a nested folder tree with yield* is shorter and clearer than the same walk with a manual stack. A paginated API client written as an async generator hides the paging details behind a simple loop, so the code that uses it does not care how many requests were needed.`,
        `You will meet these ideas in real frameworks too. Node streams are async iterable, many database drivers expose cursors that way, and libraries like RxJS cover similar ground with a different style. Understanding the language-level feature makes the library versions much easier to learn.`,
      ],
    },
    {
      heading: `4. How to get the most from it`,
      paragraphs: [
        `Run each example and change it. Remove the take from an infinite pipeline to see why you need it, but only if you are ready to stop the program. Add a console.log inside a generator body to see when it actually runs, because the surprise that it does not run at creation is the single most useful thing to feel for yourself.`,
        `Pay special attention to cleanup. Generators have finally blocks that run when a consumer stops early, and that is one of the most practical features of the whole topic. If you only remember one habit, make it putting resource cleanup in finally.`,
        `Finally, do not reach for generators when an array will do. They shine for large, endless or time-dependent data. For a short list in memory, map and filter are simpler.`,
      ],
    },
  ],
  challenge: `Write a generator that yields the integers from 1 upward, and a second generator that takes any iterable and yields only the first n items. Print the first five numbers using both.`,
  solution: `function* counting() {
  let n = 1;
  while (true) yield n++;
}

function* firstN(iterable, n) {
  if (n <= 0) return;
  let seen = 0;
  for (const item of iterable) {
    yield item;
    if (++seen >= n) return;
  }
}

console.log([...firstN(counting(), 5)]);`,
  summary: [
    `Generators are functions that can pause at yield and resume later with their state intact.`,
    `A generator object is both an iterator and an iterable, so it works with for...of, spread and destructuring.`,
    `Async iteration lets a loop wait for each item, which suits paged APIs, streams and event feeds.`,
  ],
  reviewQuestions: [
    {
      question: `What is the main benefit of a generator over building an array of results?`,
      answer: `Laziness. A generator produces values only when asked, so it can describe endless or very large sequences and use almost no memory. An array must compute and store all items first.`,
    },
    {
      question: `How does for await...of differ from for...of?`,
      answer: `It awaits each item before the loop body runs and uses Symbol.asyncIterator when present. It can wait for items that arrive over time, and it is only allowed inside async functions or ES modules.`,
    },
    {
      question: `Which lesson in this module should you read first, and why?`,
      answer: `Generators. Async generators are the same idea with await added, so the mechanics of yield, next and return need to be familiar before the async lesson makes sense.`,
    },
  ],
  faq: [
    {
      question: `Do I need generators for everyday JavaScript?`,
      answer: `Not for everyday code, but they are very useful for custom iterables, lazy pipelines and anything that pages through data. Many libraries use them behind the scenes.`,
    },
    {
      question: `What is the difference between an iterable and an iterator?`,
      answer: `An iterable has a Symbol.iterator method that returns an iterator. An iterator has a next() method that returns { value, done }. Generator objects are both.`,
    },
    {
      question: `Are async generators supported in Node and browsers?`,
      answer: `Yes. They are part of ES2018 and work in Node 10 and later and in all current browsers.`,
    },
  ],
  furtherReading: [
    { label: `MDN: Iterators and generators`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Iterators_and_generators` },
    { label: `MDN: Iteration protocols`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Iteration_protocols` },
    { label: `MDN: for await...of`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/for-await...of` },
  ],
  related: [
    { label: `Generators`, path: `/javascript/v1/advanced-iteration/generators` },
    { label: `Async iteration and generators`, path: `/javascript/v1/advanced-iteration/async-iteration` },
    { label: `Iterables`, path: `/javascript/v1/primitives-data-types/iterables` },
  ],
};
const tryCatchLesson: JavaScriptLesson = {
  title: `JavaScript try...catch: Error Handling with try, catch and finally`,
  subtitle: `Learn how JavaScript errors travel up the call stack, how try...catch stops them, and where it quietly stops working.`,
  metaTitle: `JavaScript try...catch and finally Explained | Learnbyte`,
  metaDescription: `Learn JavaScript try...catch with finally, the error object, rethrowing and why async errors escape. Practical examples with real error messages and output.`,
  keywords: [`javascript try catch`, `javascript error handling`, `try catch finally`, `javascript throw error`, `rethrow error javascript`, `error.stack`, `optional catch binding`],
  level: `beginner`,
  readTime: 16,
  introduction: [
    `Every program eventually receives data it did not expect: a JSON file with a stray comma, a user who types "ten" into a number field, a sensor object with half its properties missing. Without any plan, JavaScript responds to these moments by throwing an error, and an uncaught error stops the current script or request dead. JavaScript try...catch is the language feature that lets you decide what happens next instead of letting the whole program fall over.`,
    `The idea is small: run risky code inside a try block, and if something throws, jump straight to a catch block where you can recover, log, or translate the problem. An optional finally block runs no matter what, which makes it the right place for cleanup. The syntax takes five minutes to learn. The judgment about where to put it, what to catch, and what to leave alone takes longer, and that is what most of this lesson is about.`,
    `You will also see the limits. try...catch only guards code that runs synchronously inside the block, so it does nothing for a callback fired later by a timer. Knowing that boundary saves you from the classic bug where a perfectly written catch never fires.`,
  ],
  prerequisites: [
    `You should be comfortable writing functions and calling them from other functions, because errors travel along the chain of calls.`,
    `You should know the basic data types, objects, and how property access like order.items.length works, since most errors in this lesson come from touching a property of something that is not there.`,
    `A rough idea of what a callback is helps in the last topic, but you do not need to know promises yet.`,
  ],
  sections: [
    {
      heading: `1. The try, catch and finally blocks`,
      paragraphs: [
        `A try block is a fenced area. JavaScript runs the statements inside it from top to bottom, and as long as nothing throws, the catch block is skipped entirely. The moment a statement throws, the engine abandons the rest of the try block, never running the lines after the failing one, and jumps to catch with the thrown value attached to the name you chose in parentheses.`,
        `Under the hood the engine keeps a call stack. When something throws, it looks at the current function for an enclosing try. If there is none, it pops that function off the stack and looks at the caller, then the caller's caller, until it finds a catch or runs out of functions. This is called unwinding. If nothing catches the error, Node prints the stack trace and exits, and a browser logs it to the console and abandons the current task.`,
        `The syntax has three shapes: try with catch, try with finally, or all three together. A try on its own is a syntax error. You get a SyntaxError for writing try { } with nothing after it, because the engine has no idea what you meant to happen on failure.`,
      ],
      analogy: `Think of a bank teller counting a customer's cash. If every note is genuine, the teller never touches the alarm drawer. If one note is clearly forged, the teller stops counting right there, sets the pile aside, and follows the forged-note procedure. The procedure is the catch block, and the part of the pile that was never counted is exactly like the lines in a try block that never run.`,
      code: `const goodPayload = '{"items": [{"sku": "A-12", "qty": 2}, {"sku": "B-07", "qty": 1}]}';
const brokenPayload = '{"items": [{"sku": "A-12", "qty": 2},]}';

function countCartLines(text) {
  try {
    const cart = JSON.parse(text);
    return cart.items.length;
  } catch (err) {
    console.log('Could not read cart:', err.name);
    return 0;
  }
}

console.log(countCartLines(goodPayload));
console.log(countCartLines(brokenPayload));`,
      output: `The first call prints 2. The second call fails inside JSON.parse because of the trailing comma, so you see the line "Could not read cart: SyntaxError" followed by 0.`,
      note: `Variables declared with let or const inside try are scoped to that block. If you need a value after the whole statement, declare the variable above the try.`,
      mistakes: [
        `Writing try { ... } without catch or finally. Node reports "SyntaxError: Missing catch or finally after try".`,
        `Putting a huge function body in one try block and then guessing which line failed. Keep the block around the single risky call.`,
        `Swallowing the error with an empty catch. The program keeps going with bad data and the bug shows up three screens later.`,
      ],
      subsections: [
        {
          heading: `1.1 Reading the caught error`,
          paragraphs: [
            `The value that arrives in catch is whatever was thrown. For errors raised by the engine, and for anything created with new Error(), it is an object with at least three useful fields: name, message, and stack. The name tells you the category, such as TypeError. The message is the human sentence. The stack is a multi-line string whose first line repeats name and message, followed by one line per function call that led to the failure.`,
            `Messages are written by the engine and can differ slightly between V8 versions and between browsers, so treat them as something to read and log rather than something to compare against with ===. Compare the name or use instanceof instead.`,
          ],
          analogy: `A hospital triage note has the same three parts: a category (what kind of problem), a short description in plain words, and a trail of who handled the patient before. The error object is the triage note for your program.`,
          code: `function readOutdoorTemperature(station) {
  return station.sensors.outdoor.celsius;
}

try {
  readOutdoorTemperature({ id: 'WX-9' });
} catch (err) {
  console.log(err.name);
  console.log(err.message);
  console.log(err.stack.split('\\n')[0]);
  console.log(err instanceof TypeError);
}`,
          output: `TypeError
Cannot read properties of undefined (reading 'outdoor')
TypeError: Cannot read properties of undefined (reading 'outdoor')
true`,
          note: `The stack property is not part of the language standard, but every major engine provides it, and it is the single most useful thing to log.`,
        },
        {
          heading: `1.2 Cleanup with finally`,
          paragraphs: [
            `A finally block runs after try and catch, whichever way they ended: normal completion, a caught error, or even an error that nobody catches. It exists for the code that has to happen regardless, like releasing a lock, closing a file handle, stopping a loading spinner or resetting a flag.`,
            `Without finally you would have to repeat the cleanup at the end of the try block and again at the end of the catch block, and sooner or later someone adds a return in between and the cleanup is skipped.`,
          ],
          analogy: `A library desk has a single lamp that says "serving a customer". The librarian switches it off after every customer, whether the checkout went smoothly or the book turned out to be lost. Switching off the lamp is the finally block.`,
          code: `let deskBusy = false;

function checkOut(bookId) {
  deskBusy = true;
  try {
    if (bookId === 'LOST-1') {
      throw new Error('Book ' + bookId + ' is marked lost');
    }
    console.log('Checked out', bookId);
  } catch (err) {
    console.log('Desk error:', err.message);
  } finally {
    deskBusy = false;
    console.log('Desk free again');
  }
}

checkOut('BK-204');
checkOut('LOST-1');
console.log(deskBusy);`,
          output: `Checked out BK-204
Desk free again
Desk error: Book LOST-1 is marked lost
Desk free again
false`,
          note: `If you only need cleanup and want the error to keep travelling upward, use try with finally and no catch. The error still propagates after finally finishes.`,
        },
      ],
    },
    {
      heading: `2. The error object and built-in error types`,
      paragraphs: [
        `JavaScript ships with a small family of error constructors, and the engine picks one for you when something goes wrong. ReferenceError means you used a name that does not exist. TypeError means a value was the wrong kind for the operation, like reading a property of null. RangeError means a number was outside its allowed range, such as an invalid array length. SyntaxError is what the parser or JSON.parse throws when text is not valid. URIError comes from malformed URI functions, and EvalError exists for historical reasons and you will almost never see it.`,
        `All of them inherit from Error, so err instanceof Error is true for each. That shared parent is why a catch block can treat them uniformly, and why you can sort them with instanceof when you need to react differently.`,
        `Internally, creating an error object records a stack trace at the moment of creation, not at the moment of the throw. That is a cheap but not free operation, so avoid creating errors in extremely hot loops purely for control flow.`,
      ],
      analogy: `Think of the colored cards a football referee holds. They are all signals that something went wrong, but the type of card tells the players what kind of rule was broken. Error types are the same: one family, several specific cards.`,
      code: `const attempts = [
  () => missingFunction(),
  () => null.length,
  () => new Array(-1),
  () => JSON.parse('{oops}'),
  () => (12.5).toFixed(101),
  () => decodeURIComponent('%'),
];

for (const attempt of attempts) {
  try {
    attempt();
  } catch (err) {
    console.log(err.name + ': ' + err.message);
  }
}`,
      output: `ReferenceError: missingFunction is not defined
TypeError: Cannot read properties of null (reading 'length')
RangeError: Invalid array length
SyntaxError: Expected property name or '}' in JSON at position 1
RangeError: toFixed() digits argument must be between 0 and 100
URIError: URI malformed`,
      note: `The exact JSON.parse message depends on your Node or browser version. Newer engines print the line and column as well. Do not build logic on the wording.`,
      mistakes: [
        `Checking err.message.includes('undefined') to decide what to do. Messages change between engine versions. Check err.name or use instanceof.`,
        `Assuming every failure is a TypeError. A bad array length is a RangeError, and a missing variable is a ReferenceError, so a single instanceof check will miss cases.`,
      ],
      subsections: [
        {
          heading: `2.1 Optional catch binding`,
          paragraphs: [
            `Since ES2019 you can write catch without the parenthesized name. This is the right choice when you do not care why it failed, only that it did. Declaring an unused err variable is noise, and linters complain about it.`,
            `Use it for yes-or-no helpers like "is this text valid JSON?". If you find yourself wanting the error afterwards to log or decide, bring the binding back.`,
          ],
          analogy: `You ask a neighbour whether the shop is open. All you need is yes or no. You do not need a story about why the lights are off.`,
          code: `function isValidJson(text) {
  try {
    JSON.parse(text);
    return true;
  } catch {
    return false;
  }
}

console.log(isValidJson('{"ok": true}'));
console.log(isValidJson('{ok: true}'));
console.log(isValidJson(''));`,
          output: `true
false
false`,
          note: `A bare catch also hides bugs. If JSON.parse were replaced by a function with a typo, the typo would silently produce false forever.`,
        },
        {
          heading: `2.2 Throwing anything versus throwing an Error`,
          paragraphs: [
            `The throw statement accepts any value. Strings, numbers, plain objects and even undefined all work and all get delivered to catch. The language does not care. Your debugging does.`,
            `A thrown string has no stack property, so the log tells you what went wrong but never where. An Error object captures the stack when it is constructed. Always throw Error instances or subclasses of Error, and your future self reading a production log will thank you.`,
          ],
          analogy: `Handing someone a sticky note saying "out of stock" is not the same as filing an incident report with the date, shelf and staff member. The note says what, the report lets you investigate.`,
          code: `function failWithString() {
  throw 'out of stock';
}
function failWithError() {
  throw new Error('out of stock');
}

try {
  failWithString();
} catch (e) {
  console.log(typeof e, e.stack);
}

try {
  failWithError();
} catch (e) {
  console.log(typeof e, e.stack.split('\\n')[0]);
}`,
          output: `string undefined
object Error: out of stock`,
          note: `Because catch can receive anything, code that must be defensive should not assume err.message exists. In library code you will see err instanceof Error ? err.message : String(err).`,
        },
      ],
    },
    {
      heading: `3. Throwing your own errors`,
      paragraphs: [
        `Built-in errors fire when the engine is confused. You throw your own when your rules are broken, such as a withdrawal larger than the balance. The point is to stop the function the moment its assumptions fail, rather than carrying a nonsense value deeper into the program where the eventual crash has nothing to do with the real cause.`,
        `Pick the type that fits. TypeError for a wrong kind of argument, RangeError for a value outside what you accept, and plain Error for business rules. The message should say what was wrong and include the offending value when that is safe, because "Invalid input" is useless at 3 a.m.`,
        `Throwing is also how a function reports failure without using the return value. Returning null or -1 forces every caller to remember to check. A thrown error cannot be ignored by accident, which is its main strength.`,
      ],
      analogy: `A vending machine that refuses your coin and drops it back, with a light saying "exact change only", is throwing an error. A machine that silently keeps your coin and gives you nothing is returning a bad value.`,
      code: `function withdraw(wallet, amount) {
  if (typeof amount !== 'number' || Number.isNaN(amount)) {
    throw new TypeError('Amount must be a number');
  }
  if (amount <= 0) {
    throw new RangeError('Amount must be positive');
  }
  if (amount > wallet.balance) {
    throw new Error('Insufficient funds: balance is ' + wallet.balance);
  }
  wallet.balance -= amount;
  return wallet.balance;
}

const wallet = { balance: 120 };
for (const amount of [50, -5, 'ten', 500]) {
  try {
    console.log('New balance:', withdraw(wallet, amount));
  } catch (err) {
    console.log(err.name + ' -> ' + err.message);
  }
}`,
      output: `New balance: 70
RangeError -> Amount must be positive
TypeError -> Amount must be a number
Error -> Insufficient funds: balance is 70`,
      note: `Validate first, mutate second. The wallet balance is only changed after every check passed, so a failed call leaves no half-done state.`,
      mistakes: [
        `Returning an error object instead of throwing it. The caller gets a normal-looking value and carries on, which is the exact problem throw solves.`,
        `Messages like "Something went wrong" with no value or field name. Include what you were given and what you expected.`,
      ],
      subsections: [
        {
          heading: `3.1 Rethrowing what you cannot handle`,
          paragraphs: [
            `A catch block catches everything thrown inside the try, including bugs you never thought about. If you only know how to deal with one kind of failure, handle that kind and throw the rest again so someone further up gets a chance.`,
            `The pattern is an instanceof check at the top of catch, a recovery for the known case, and a bare throw err at the bottom. Rethrowing the same object preserves the original stack, which is what you want.`,
          ],
          analogy: `A receptionist can deal with a visitor who forgot an appointment. A visitor who collapses in the lobby is not the receptionist's problem to solve, so they call someone who can. They do not pretend nothing happened.`,
          code: `function loadSettings(text) {
  try {
    return JSON.parse(text);
  } catch (err) {
    if (err instanceof SyntaxError) {
      return { theme: 'light' };
    }
    throw err;
  }
}

console.log(loadSettings('{bad'));

try {
  loadSettings(Symbol('x'));
} catch (err) {
  console.log('Rethrown:', err.name, '-', err.message);
}`,
          output: `{ theme: 'light' }
Rethrown: TypeError - Cannot convert a Symbol value to a string`,
          note: `Wrong way: catch (err) { return defaults; } for every error. That also hides real programming mistakes behind a silent fallback.`,
        },
        {
          heading: `3.2 Errors bubbling through the call stack`,
          paragraphs: [
            `You do not have to put try...catch in every function. A thrown error unwinds through callers until something catches it, so you can let low-level helpers throw and place a single catch at the level that knows what a good response is, such as the function that produces the invoice.`,
            `This keeps small helpers simple. parsePrice does not need to know what an invoice is. It only needs to refuse bad input. The caller decides what refusing means.`,
          ],
          analogy: `A message goes up a chain of command. The warehouse worker does not decide whether a damaged delivery is refunded. They report it up until a manager with the authority picks it up.`,
          code: `function parsePrice(text) {
  const value = Number(text);
  if (Number.isNaN(value)) {
    throw new Error('Bad price: ' + text);
  }
  return value;
}

function sumPrices(list) {
  console.log('summing');
  return list.map(parsePrice).reduce((a, b) => a + b, 0);
}

function printInvoice(list) {
  try {
    console.log('Total:', sumPrices(list));
  } catch (err) {
    console.log('Invoice skipped ->', err.message);
  } finally {
    console.log('invoice step done');
  }
}

printInvoice(['4.5', '10']);
printInvoice(['4.5', 'ten', '2']);`,
          output: `summing
Total: 14.5
invoice step done
summing
Invoice skipped -> Bad price: ten
invoice step done`,
          note: `Notice that the Total line never printed in the failing run. The throw inside parsePrice skipped the console.log wrapped around sumPrices.`,
        },
      ],
    },
    {
      heading: `4. finally in depth: return, throw and ordering`,
      paragraphs: [
        `finally has some behavior that surprises people the first time. When a try block hits a return, the engine evaluates the return value, then runs finally, then actually returns. So cleanup code always gets its turn before the function exits, which is what you want from it.`,
        `The trouble starts when finally itself contains a return or throw. A return inside finally replaces whatever the try or catch was about to return, and it also discards any error that was in flight. The same goes for break and continue inside a loop. Most linters flag this pattern for good reason: it silently eats exceptions.`,
        `When try blocks are nested, finally blocks run from the innermost outward, mirroring how resources were acquired in the opposite order. That is the property that makes nested try...finally good for cleanup.`,
      ],
      analogy: `Imagine checking out of a hotel. Before the taxi takes you away, you hand back the room key. The key return happens before you leave, even though you already decided to leave. If you also tell the receptionist you never stayed, the whole stay is erased, which is what a return inside finally does.`,
      code: `function lookupDiscount(code) {
  try {
    console.log('checking', code);
    return 'from try';
  } finally {
    console.log('cleanup runs before the value is delivered');
  }
}

console.log(lookupDiscount('SAVE10'));`,
      output: `checking SAVE10
cleanup runs before the value is delivered
from try`,
      note: `If the cleanup code throws, that new error replaces the return value and the original result is lost.`,
      mistakes: [
        `Using return in finally. It cancels a pending throw, so a failed operation looks successful to the caller.`,
        `Doing slow or failure-prone work in finally, such as network calls. If that fails, you lose the original error.`,
      ],
      subsections: [
        {
          heading: `4.1 A return in finally wins`,
          paragraphs: [
            `Here is the case worth memorizing so you can spot it in a code review. The try block throws, nobody catches it, and yet the function returns normally because finally returned first.`,
            `This is allowed by the language, which is exactly why it is dangerous. No warning, no log, no stack trace. The exception just vanishes.`,
          ],
          analogy: `A smoke alarm goes off and someone standing next to it quietly pulls the battery out. The building is not safer, you just stopped hearing about the fire.`,
          code: `function badSave() {
  try {
    throw new Error('disk is full');
  } finally {
    // Wrong way: this return hides the error above
    return 'saved';
  }
}

function goodSave() {
  try {
    throw new Error('disk is full');
  } finally {
    // Right way: cleanup only, no return
    console.log('closing file handle');
  }
}

console.log(badSave());
try {
  goodSave();
} catch (err) {
  console.log('Caller sees:', err.message);
}`,
          output: `saved
closing file handle
Caller sees: disk is full`,
          note: `Turn on the no-unsafe-finally ESLint rule. It exists for exactly this situation.`,
        },
        {
          heading: `4.2 Nested cleanup order`,
          paragraphs: [
            `Real resources come in layers. A car park opens its gate, finds a slot, prints a ticket. If the printer jams, you still want the printer closed first and the gate closed last. Nested try...finally gives you this ordering without extra bookkeeping.`,
            `The outer catch then runs after all the finally blocks have finished, which is why the log in the example reads in that order.`,
          ],
          analogy: `Closing a shop at night: you switch off the till, then the lights, then lock the door. Reverse of how you opened it.`,
          code: `function parkCar(log) {
  log.push('open gate');
  try {
    log.push('find slot');
    try {
      log.push('print ticket');
      throw new Error('printer jam');
    } finally {
      log.push('close printer');
    }
  } finally {
    log.push('close gate');
  }
}

const log = [];
try {
  parkCar(log);
} catch (err) {
  log.push('caught: ' + err.message);
}
console.log(log.join(' > '));`,
          output: `open gate > find slot > print ticket > close printer > close gate > caught: printer jam`,
          note: `Cleanup runs even when nobody handles the error. The catch at the very bottom only matters for the caller, not for the cleanup.`,
        },
      ],
    },
    {
      heading: `5. What try...catch cannot catch`,
      paragraphs: [
        `try...catch is synchronous. It protects the exact moment in time while the try block is executing on the call stack. Once the block finishes, the guard is gone. A callback scheduled with setTimeout, an event handler, or a promise reaction runs later, from a clean stack, so an error thrown there never travels back through the original try.`,
        `In Node, an uncaught error in a timer callback crashes the process with the familiar stack trace. In a browser it lands in the console and, if you set window.onerror, in that handler. Either way your catch block never runs.`,
        `The fix is to put the try...catch inside the callback, or use promises and async/await, where a rejected promise becomes an exception at the await line. There is one more category: syntax errors in the same file are found before any code runs, so no try in that file can catch them. A try can only catch syntax errors that happen at run time, such as JSON.parse or the Function constructor.`,
      ],
      analogy: `You can put a net under a trapeze artist for tonight's performance. You cannot put the same net under tomorrow's performance in a different tent. The net only covers what happens while it is in place.`,
      code: `// Wrong way: the callback runs after this try block has already finished
// try {
//   setTimeout(() => { throw new Error('too late'); }, 0);
// } catch (err) { /* never runs */ }

// Right way: the guard lives inside the callback
setTimeout(() => {
  try {
    throw new Error('sensor offline');
  } catch (err) {
    console.log('Handled inside the callback:', err.message);
  }
}, 0);

console.log('outer try is long gone');`,
      output: `outer try is long gone
Handled inside the callback: sensor offline`,
      note: `The commented-out wrong way really does crash a Node script with "Error: too late". Try it yourself in a scratch file to see.`,
      mistakes: [
        `Wrapping a fetch(...).then(...) chain in try...catch and expecting rejections to be caught. Without await, the chain returns immediately and the rejection happens later.`,
        `Calling an async function inside try without await. The function returns a promise, the try ends happily, and the error becomes an unhandled rejection.`,
      ],
      subsections: [
        {
          heading: `5.1 try...catch with await`,
          paragraphs: [
            `await changes the picture. When you await a promise inside an async function and the promise rejects, the rejection is rethrown at that line as a normal exception. The function is suspended, then resumed with a throw, and your enclosing try...catch sees it.`,
            `So the same syntax you just learned works for asynchronous code, as long as you actually write await. Forgetting it is the number one reason a catch appears broken.`,
          ],
          analogy: `You order a parcel and stand at the door until the courier arrives. If the courier says the parcel is lost, you handle it right there. If you walk away and come back later, the bad news arrives while you are somewhere else.`,
          code: `const fetchStock = (sku) =>
  new Promise((resolve, reject) => {
    setTimeout(() => {
      if (sku === 'X-0') reject(new Error('Unknown SKU'));
      else resolve(14);
    }, 10);
  });

async function showStock(sku) {
  try {
    const count = await fetchStock(sku);
    console.log(sku, 'has', count, 'in stock');
  } catch (err) {
    console.log('Stock lookup failed:', err.message);
  }
}

showStock('A-1').then(() => showStock('X-0'));`,
          output: `A-1 has 14 in stock
Stock lookup failed: Unknown SKU`,
          note: `Remove the await from the example and the catch will never run. You will get an unhandled rejection warning instead.`,
        },
        {
          heading: `5.2 Keep the guarded block small`,
          paragraphs: [
            `Modern engines compile functions containing try...catch just as well as any others, so the old advice to avoid it in hot code is outdated. The real cost is readability. A catch that covers forty lines does not tell you which line you expected to fail.`,
            `Wrap the single risky step and keep the loop outside, so one bad record does not abort all the good ones. In the example below, a malformed row is recorded and skipped, and the rest of the class still gets processed.`,
          ],
          analogy: `A teacher marking exam papers does not tear up the whole pile because one sheet is blank. She sets that sheet aside, notes the name, and carries on with the rest.`,
          code: `const lines = ['Asha,82', 'Ben,seventy', 'Chen,91'];
const marks = [];
const rejected = [];

for (const line of lines) {
  try {
    const [name, raw] = line.split(',');
    const mark = Number(raw);
    if (Number.isNaN(mark)) {
      throw new TypeError('mark for ' + name + ' is not numeric');
    }
    marks.push(mark);
  } catch (err) {
    rejected.push(err.message);
  }
}

console.log(marks, rejected);`,
          output: `[ 82, 91 ] [ 'mark for Ben is not numeric' ]`,
          note: `If the whole batch should fail when one row fails, move the try...catch outside the loop. Decide on purpose, not by accident.`,
        },
      ],
    },
  ],
  challenge: `Write safeDivide(a, b). It should throw a TypeError if either argument is not a number and a RangeError if b is zero. Then write runDivisions(pairs) that calls safeDivide for each pair [a, b], collects the successful results in one array and the error messages in another, and counts how many pairs it processed using a finally block.`,
  solution: `function safeDivide(a, b) {
  if (typeof a !== 'number' || typeof b !== 'number') {
    throw new TypeError('Both arguments must be numbers');
  }
  if (b === 0) {
    throw new RangeError('Cannot divide by zero');
  }
  return a / b;
}

function runDivisions(pairs) {
  const results = [];
  const errors = [];
  let processed = 0;
  for (const [a, b] of pairs) {
    try {
      results.push(safeDivide(a, b));
    } catch (err) {
      errors.push(err.name + ': ' + err.message);
    } finally {
      processed++;
    }
  }
  return { results, errors, processed };
}

console.log(runDivisions([[10, 4], [3, 0], ['x', 2], [9, 3]]));`,
  miniProject: {
    title: `Order import checker`,
    description: [
      `A shop receives order lines as JSON text, one per line. Some lines are not valid JSON and some orders have no items. Build an importer that counts valid items, records each failure with a useful message, keeps the original error as the cause, and reports how many lines it looked at.`,
      `The project uses try...catch around the single risky parse, throws a RangeError for the business rule, rethrows anything that is not an Error, and uses finally to count every line regardless of the outcome.`,
    ],
    code: `function parseOrder(line) {
  let order;
  try {
    order = JSON.parse(line);
  } catch (err) {
    throw new Error('Invalid JSON: ' + line.slice(0, 12), { cause: err });
  }
  if (!Array.isArray(order.items) || order.items.length === 0) {
    throw new RangeError('Order ' + order.id + ' has no items');
  }
  return order;
}

function importOrders(lines) {
  const failed = [];
  let ok = 0;
  let processed = 0;
  for (const line of lines) {
    try {
      ok += parseOrder(line).items.length;
    } catch (err) {
      if (!(err instanceof Error)) throw err;
      failed.push(err.name + ': ' + err.message);
    } finally {
      processed++;
    }
  }
  return { ok, failed, processed };
}

const report = importOrders([
  '{"id":1,"items":["pen","book"]}',
  '{"id":2,"items":[]}',
  'not json at all',
  '{"id":4,"items":["lamp"]}',
]);
console.log(JSON.stringify(report, null, 2));`,
    output: `The report shows ok: 3 items, processed: 4 lines, and two failures: "RangeError: Order 2 has no items" and "Error: Invalid JSON: not json at " (with a trailing space, because slice cuts at 12 characters).`,
  },
  commonMistakes: [
    `Using try...catch to guard asynchronous code that is not awaited. The catch is gone by the time the error happens.`,
    `Writing an empty catch block. If you truly want to ignore an error, leave a comment that says why, and ideally log it at debug level.`,
    `Throwing strings or plain objects. You lose the stack trace and instanceof checks stop working.`,
    `Catching everything and recovering from all of it, including programmer mistakes. Check the type and rethrow the unknown.`,
    `Returning inside finally, which swallows pending exceptions and overrides earlier return values.`,
    `Wrapping a huge function body in try, so a catch cannot tell you which step failed.`,
    `Comparing err.message text with === in logic. Messages are not a stable API.`,
  ],
  bestPractices: [
    `Throw Error objects or subclasses, never raw strings or numbers.`,
    `Wrap the smallest block that can fail and handle only the failures you know how to fix.`,
    `Put one catch at the layer that knows what a good response is, and let helper functions throw.`,
    `Use finally for cleanup that must always happen, and keep it short and unlikely to fail.`,
    `Use optional catch binding when you truly do not need the error, and keep the binding when you want to log.`,
    `Write messages that include the offending value and the expectation, not just "invalid".`,
    `Log err.stack, not just err.message, when you record an unexpected failure.`,
  ],
  summary: [
    `try runs risky code, catch receives whatever was thrown, and finally runs in every case, including early returns.`,
    `The error object carries name, message and stack. Branch on name or instanceof, never on message wording.`,
    `You can throw any value, but only Error objects carry a stack trace, so always throw those.`,
    `Rethrow errors you cannot handle so they still reach code that can.`,
    `A return or throw inside finally replaces the pending result or error. Avoid it.`,
    `Nested finally blocks run innermost first, which makes them a natural fit for layered cleanup.`,
    `try...catch only covers code running synchronously inside the block. Callbacks need their own guard, and await brings rejections back into your try.`,
  ],
  reviewQuestions: [
    {
      question: `What is the difference between throwing a string and throwing an Error?`,
      answer: `Both reach the catch block, but an Error object records the stack trace at construction time and exposes name and message. A string has none of that, so debugging gets harder and instanceof checks do not work. The convention is to always throw Error or a subclass.`,
    },
    {
      question: `Why does this catch never run? try { setTimeout(() => { throw new Error('x'); }, 0); } catch (e) { console.log(e); }`,
      answer: `The timer callback executes after the try block has finished, on a fresh call stack, so there is no enclosing try at that moment. Place the try...catch inside the callback, or use a promise with await.`,
    },
    {
      question: `What does this function return, and what is printed?`,
      answer: `It prints "cleanup" and then returns "A". finally runs after the return value is computed but before the function actually exits. If finally had its own return, that value would win.`,
      code: `function demo() {
  try {
    return 'A';
  } finally {
    console.log('cleanup');
  }
}
console.log(demo());`,
    },
    {
      question: `When would you rethrow an error from a catch block?`,
      answer: `When the catch can only handle certain error types. You check with instanceof, handle the known case, and use throw err for anything else so a higher layer can deal with it and the original stack is preserved.`,
    },
  ],
  faq: [
    {
      question: `Does try...catch slow down JavaScript?`,
      answer: `Not in any way you would notice. Modern engines such as V8 optimize functions that contain try...catch. Creating Error objects and capturing stacks costs more than the block itself, so avoid throwing thousands of errors per second as a normal control-flow tool.`,
    },
    {
      question: `Can I use try...catch with async/await?`,
      answer: `Yes. Wrap the await expression in try...catch and a rejected promise is delivered to your catch as an exception. Without the await keyword the catch will not see the rejection.`,
      code: `async function load() {
  try {
    await Promise.reject(new Error('offline'));
  } catch (err) {
    console.log(err.message);
  }
}
load();`,
    },
    {
      question: `What is the difference between throw and return for errors?`,
      answer: `Returning an error value means each caller has to remember to inspect it. Throwing interrupts the normal flow and travels up the call stack until something catches it, so it cannot be silently ignored. Use throw for failures and return for results.`,
    },
    {
      question: `How do I see where an error came from?`,
      answer: `Read err.stack. Its first line repeats the name and message, and each following line is a function call that was active when the error was created. Logging the whole stack is far more useful than logging err.message alone.`,
    },
  ],
  furtherReading: [
    { label: `MDN: try...catch statement`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/try...catch` },
    { label: `MDN: Error`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Error` },
    { label: `MDN: throw statement`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/throw` },
    { label: `ECMAScript specification: try statement`, url: `https://tc39.es/ecma262/` },
  ],
  related: [
    { label: `Custom errors, extending Error`, path: `/javascript/v1/error-handling/extending-error` },
    { label: `Error handling with promises`, path: `/javascript/v1/promises/error-handling-with` },
    { label: `Async/await`, path: `/javascript/v1/promises/async-await` },
  ],
};
const extendingErrorLesson: JavaScriptLesson = {
  title: `Custom Errors in JavaScript: Extending the Error Class`,
  subtitle: `Build your own error types with extra fields, organize them into families, and wrap low-level failures without losing the original cause.`,
  metaTitle: `Custom Errors in JavaScript: extends Error | Learnbyte`,
  metaDescription: `Create custom errors in JavaScript by extending Error: set name, add fields, build hierarchies, route with instanceof and keep the cause. Runnable examples.`,
  keywords: [`javascript custom error`, `extends error`, `custom error class javascript`, `error cause`, `instanceof error`, `AggregateError`, `error hierarchy`],
  level: `intermediate`,
  readTime: 17,
  introduction: [
    `Built-in errors are good at saying what kind of thing broke in the language: a type was wrong, a name was missing, a number was out of range. They are bad at saying what broke in your application. A plain Error with the message "failed" does not tell a catch block whether the user typed a bad value, the seat was already sold, or the database fell over, and parsing English messages to find out is fragile.`,
    `Custom errors in JavaScript solve this by giving each kind of failure its own class. You create them with class extends Error, so they inherit the stack trace behavior for free and add their own fields, like which form field was invalid or which HTTP status to answer with. A catch block can then ask err instanceof NotFoundError instead of squinting at a string.`,
    `This lesson goes from the minimum viable custom error through hierarchies, the cause option for wrapping lower-level problems, serialization quirks, and AggregateError for collecting several problems at once.`,
  ],
  prerequisites: [
    `You should know the basics of try, catch and throw, and what the name, message and stack properties of an error mean.`,
    `You should be comfortable with ES6 classes: constructor, super, and extends.`,
    `Knowing how instanceof walks the prototype chain will make the hierarchy topic easier, but it is explained again as we go.`,
  ],
  sections: [
    {
      heading: `1. Your first custom error class`,
      paragraphs: [
        `A custom error is an ordinary class that extends Error. Inside the constructor you call super(message), which makes the base class build the message and capture the stack trace, and then you attach whatever extra data your application cares about. The result is a real Error: it can be thrown, caught, logged, and it passes err instanceof Error.`,
        `Under the hood, extends sets up two prototype links. Instances of your class get your class prototype in their chain, then Error.prototype, then Object.prototype. Static inheritance is set up too, so the constructor function itself inherits from Error. That is why instanceof checks for the class and its parents both succeed.`,
        `The one detail that trips people up is the name property. If you do not set it, the instance inherits name from Error.prototype and prints as plain "Error", so your stack trace and logs hide the type you worked to create.`,
      ],
      analogy: `A post office uses a standard envelope for everything, but it stamps different labels on it: "Registered", "Express", "Return to sender". The envelope is the Error base class. Your custom class is the label that tells the sorting machine where it goes.`,
      code: `class ValidationError extends Error {
  constructor(message, field) {
    super(message);
    this.name = 'ValidationError';
    this.field = field;
  }
}

function checkAge(input) {
  const age = Number(input);
  if (!Number.isInteger(age) || age < 0) {
    throw new ValidationError('Age must be a whole number, got ' + input, 'age');
  }
  return age;
}

try {
  checkAge('abc');
} catch (err) {
  console.log(err.name, '|', err.field, '|', err.message);
  console.log(err instanceof ValidationError, err instanceof Error);
  console.log(String(err));
}`,
      output: `ValidationError | age | Age must be a whole number, got abc
true true
ValidationError: Age must be a whole number, got abc`,
      note: `If you forget to call super() before touching this in a derived constructor, JavaScript throws "ReferenceError: Must call super constructor in derived class before accessing 'this' or returning from derived constructor".`,
      mistakes: [
        `Not setting this.name. Every one of your errors then shows up as "Error" in logs and in String(err).`,
        `Forgetting to pass message to super(). The error is created with an empty message and the log reads "ValidationError: " with nothing after it.`,
        `Using function-style constructors with Error.call(this, message). That does not initialize the instance properly. Use class syntax.`,
      ],
      subsections: [
        {
          heading: `1.1 Setting the name without repeating yourself`,
          paragraphs: [
            `Hard-coding this.name = 'ValidationError' in every class works but gets tedious, and it rots when somebody renames the class and forgets the string. A neat trick is new.target.name, which is the name of the class that new was actually called on. In a base class constructor it gives you the most derived class name, so subclasses get the right name without any code of their own.`,
            `Be aware that minifiers can rename classes in production bundles, which changes new.target.name. If a name has to stay stable, such as one you send to an API consumer, write the string out.`,
          ],
          analogy: `A school fills in the student's name on the exam sheet automatically from the roll number rather than asking each student to write it. Fewer typos, and renaming a student in one place updates every sheet.`,
          code: `class PlainFail extends Error {}
const plain = new PlainFail('nothing set');
console.log(plain.name, '|', plain.toString(), '|', plain.constructor.name);

class NamedFail extends Error {
  constructor(message) {
    super(message);
    this.name = new.target.name;
  }
}
class LateFeeError extends NamedFail {}

const fee = new LateFeeError('Fee overdue');
console.log(fee.name, '|', fee.toString());
console.log(fee.stack.split('\\n')[0]);`,
          output: `Error | Error: nothing set | PlainFail
LateFeeError | LateFeeError: Fee overdue
LateFeeError: Fee overdue`,
          note: `The stack's first line is built when the error is created, so it uses the name as it was at that moment. Set this.name right after super() and the usual stack header will use it, as you see above.`,
        },
        {
          heading: `1.2 Which properties are enumerable`,
          paragraphs: [
            `When you assign this.name or this.field in the constructor, those become normal own properties, which means they are enumerable and show up in Object.keys and JSON.stringify. The built-in message and stack are also own properties, but they are defined as non-enumerable. This is why JSON.stringify of an error often looks incomplete, and we will use that in the serialization topic.`,
            `It also means the shape you give your custom errors is visible in logs. Keep the extra fields small and meaningful, such as an id, a code, or a field name, rather than attaching entire request objects.`,
          ],
          analogy: `Think of a name badge pinned to a jacket versus a name sewn inside the lining. Anyone who looks at the jacket sees the badge. The sewn label is there, but you only find it if you look for it specifically.`,
          code: `class RefundError extends Error {
  constructor(message, orderId) {
    super(message);
    this.name = 'RefundError';
    this.orderId = orderId;
  }
}

const refund = new RefundError('Refund window closed', 'ORD-5521');
console.log(Object.keys(refund));
console.log(JSON.stringify(refund));
console.log(Object.getOwnPropertyNames(refund));`,
          output: `[ 'name', 'orderId' ]
{"name":"RefundError","orderId":"ORD-5521"}
[ 'stack', 'message', 'name', 'orderId' ]`,
          note: `The order of getOwnPropertyNames can differ between engines. The point is that message and stack exist but do not appear in Object.keys.`,
        },
      ],
    },
    {
      heading: `2. Error hierarchies and instanceof routing`,
      paragraphs: [
        `Once you have more than two or three custom errors, group them under a common base class for your application. An AppError that extends Error, with NotFoundError and PermissionError that extend AppError, lets a catch block ask the broad question ("is this one of ours?") and the narrow question ("is it a missing record?") using the same operator.`,
        `instanceof checks whether the constructor's prototype appears anywhere in the instance's prototype chain. A NotFoundError instance has NotFoundError.prototype, then AppError.prototype, then Error.prototype in its chain, so it answers true to all three. It answers false to PermissionError even though they share a parent. Siblings do not match each other.`,
        `The routing pattern is a chain of if statements in catch, specific classes first and general ones last, ending with a bare throw err for anything that is not yours. This is how a web server turns an exception into a 404 or a 403 without a giant switch on strings.`,
      ],
      analogy: `A hospital has departments: cardiology and neurology are both specialties, and both belong to the hospital. If you ask "does this patient belong to cardiology?", you get a narrow answer. If you ask "is this patient ours?", you get a broad one. The hierarchy makes both questions easy.`,
      code: `class AppError extends Error {
  constructor(message, options) {
    super(message, options);
    this.name = new.target.name;
  }
}
class NotFoundError extends AppError {}
class PermissionError extends AppError {}

function findBook(id, user) {
  const shelf = { 101: 'Dune', 102: 'Emma' };
  if (user.role !== 'member') throw new PermissionError('Guests cannot borrow');
  if (!(id in shelf)) throw new NotFoundError('No book with id ' + id);
  return shelf[id];
}

function describeOutcome(id, user) {
  try {
    return 'Got ' + findBook(id, user);
  } catch (err) {
    if (err instanceof NotFoundError) return 'Not found (404)';
    if (err instanceof PermissionError) return 'Forbidden (403)';
    if (err instanceof AppError) return 'App problem';
    throw err;
  }
}

console.log(describeOutcome(101, { role: 'member' }));
console.log(describeOutcome(999, { role: 'member' }));
console.log(describeOutcome(101, { role: 'guest' }));`,
      output: `Got Dune
Not found (404)
Forbidden (403)`,
      note: `Passing options through to super(message, options) in the base class is what lets every subclass accept the cause option later without extra code.`,
      mistakes: [
        `Checking the general class first. If you test err instanceof AppError before NotFoundError, the specific branches are never reached.`,
        `Catching errors by comparing err.constructor === NotFoundError. That fails for subclasses. instanceof handles inheritance, equality does not.`,
        `Making every error a direct child of Error with no shared base. You lose the ability to ask "is this one of our own failures?".`,
      ],
      subsections: [
        {
          heading: `2.1 Order of checks and sibling classes`,
          paragraphs: [
            `Deeper hierarchies are where order starts to matter. Imagine HttpError as a child of AppError, and TeapotError as a child of HttpError. A TeapotError instance is also an HttpError and an AppError, so any of those checks could claim it. Put the most specific class first.`,
            `You can inspect the relationship directly. Object.getPrototypeOf on a class returns its parent class, which is how static inheritance is wired. For instances, the prototype chain does the work.`,
          ],
          analogy: `Sorting mail: you check for "fragile" stickers first, then "parcel", then "mail". If you checked for "mail" first, everything would match it and the stickers would be ignored.`,
          code: `class AppError extends Error {}
class HttpError extends AppError {}
class TeapotError extends HttpError {}

const brewFailure = new TeapotError('short and stout');
const checks = [
  ['AppError', brewFailure instanceof AppError],
  ['HttpError', brewFailure instanceof HttpError],
  ['TeapotError', brewFailure instanceof TeapotError],
  ['TypeError', brewFailure instanceof TypeError],
];
for (const [label, result] of checks) {
  console.log(label, result);
}
console.log(Object.getPrototypeOf(TeapotError) === HttpError);`,
          output: `AppError true
HttpError true
TeapotError true
TypeError false
true`,
          note: `A good rule of thumb: no more than two or three levels deep. Deep trees are hard to remember and rarely add information.`,
        },
        {
          heading: `2.2 Codes and statuses instead of more classes`,
          paragraphs: [
            `You do not need a class for every variation. When the handling is identical but the details differ, add a code field to one class and look up behavior from a table. Classes are for failures that need different handling logic. Codes are for failures that need different wording.`,
            `Codes also survive serialization. A string like CARD_DECLINED can be sent in a JSON response or written to a log, then matched by a client that has no idea what your classes are called.`,
          ],
          analogy: `A restaurant bill has one type, "Bill", but each has a table number. You do not create a separate form for table 4 and table 5. The number is data.`,
          code: `class PaymentError extends Error {
  constructor(message, code, status) {
    super(message);
    this.name = 'PaymentError';
    this.code = code;
    this.status = status;
  }
}

const hints = {
  CARD_DECLINED: 'Try another card',
  CARD_EXPIRED: 'Update your card details',
};

const declined = new PaymentError('Card declined', 'CARD_DECLINED', 402);
console.log(declined.status, hints[declined.code]);
console.log(JSON.stringify({ code: declined.code, status: declined.status }));`,
          output: `402 Try another card
{"code":"CARD_DECLINED","status":402}`,
          note: `Pick codes that read well as constants and never change them once clients depend on them. Messages can be edited freely, codes cannot.`,
        },
      ],
    },
    {
      heading: `3. Wrapping errors with the cause option`,
      paragraphs: [
        `Low-level failures rarely make sense to the person who reads the log. "ENOENT: no such file" is accurate, but the useful sentence is "Config could not be loaded". You want both: the friendly summary at the layer you are in, and the original problem underneath for debugging. That is the job of the cause option.`,
        `Since ES2022, the Error constructor accepts a second argument, an options object with a cause property. Write new Error('summary', { cause: originalError }) and the new error gets an own, non-enumerable cause property pointing to the original. Node and browser consoles print the chain when you log such an error, so the trail is not lost.`,
        `The alternative is to create the new error and throw away the old one, which leaves you guessing about the real root. Another bad option is gluing err.message into the new message, which loses the stack of the original.`,
      ],
      analogy: `A courier delivers your parcel back with a printed card: "Delivery failed". Stapled to it is the driver's handwritten note: "Gate locked, no answer". The card is what you read first, the note is what you need when you call to complain.`,
      code: `function readFileFake(path) {
  throw new Error('ENOENT: no such file ' + path);
}

function loadConfig(path) {
  try {
    return readFileFake(path);
  } catch (err) {
    throw new Error('Config could not be loaded', { cause: err });
  }
}

try {
  loadConfig('/etc/app.json');
} catch (err) {
  console.log(err.message);
  console.log(err.cause.message);
  console.log(err.cause instanceof Error);
}`,
      output: `Config could not be loaded
ENOENT: no such file /etc/app.json
true`,
      note: `Older runtimes ignore the second argument silently. In Node 16.9 and later and all current browsers, cause works as shown.`,
      mistakes: [
        `Throwing a new error in catch without cause. The original stack is gone and you have to reproduce the problem to find out what happened.`,
        `Passing the cause as a plain second argument, new Error('msg', err). It must be wrapped as { cause: err } or it is ignored.`,
      ],
      subsections: [
        {
          heading: `3.1 Wrapping a low-level error in a domain error`,
          paragraphs: [
            `Combine custom classes with cause. The calling code throws a DatabaseError, which its callers know how to handle, and keeps the driver error attached for logs. Nobody upstream needs to import the database driver just to catch its error type.`,
            `This is a layering rule: each layer throws errors in its own vocabulary and keeps the lower layer's error as the cause.`,
          ],
          analogy: `A customer asks the shop assistant for a book. The assistant says "It's out of print", not "The supplier's warehouse system returned code 503". The detail exists, but only the manager needs it.`,
          code: `class DatabaseError extends Error {
  constructor(message, options) {
    super(message, options);
    this.name = 'DatabaseError';
  }
}

function runQuery(sql) {
  const driverError = new Error('connection refused');
  driverError.code = 'ECONNREFUSED';
  throw driverError;
}

function getUser(id) {
  try {
    return runQuery('SELECT * FROM users WHERE id = ' + id);
  } catch (err) {
    throw new DatabaseError('Could not load user ' + id, { cause: err });
  }
}

try {
  getUser(7);
} catch (err) {
  console.log(err.name, '->', err.message);
  console.log(err.cause.code);
  console.log(Object.hasOwn(err, 'cause'));
}`,
          output: `DatabaseError -> Could not load user 7
ECONNREFUSED
true`,
          note: `Never build SQL by concatenating ids in real code. The example does it only to keep the snippet short.`,
        },
        {
          heading: `3.2 Walking the cause chain`,
          paragraphs: [
            `Because every cause can have its own cause, you end up with a linked list of errors. A small helper that loops until cause is undefined lets you print the whole story in one go, which is exactly what a log formatter or a support tool wants.`,
            `Watch out for cycles. A cause that points back to an ancestor would loop forever, so cap the depth if the errors come from untrusted code.`,
          ],
          analogy: `Following a trail of "who told you that?" until you reach the person who actually saw the event. Each step names the next person, until nobody is left.`,
          code: `function causeChain(error, maxDepth = 10) {
  const chain = [];
  let current = error;
  while (current && chain.length < maxDepth) {
    chain.push(current.name + ': ' + current.message);
    current = current.cause;
  }
  return chain;
}

const socketProblem = new TypeError('socket closed');
const uploadProblem = new Error('upload failed', { cause: socketProblem });
const topLevel = new Error('Profile not saved', { cause: uploadProblem });

console.log(causeChain(topLevel).join('\\n'));`,
          output: `Error: Profile not saved
Error: upload failed
TypeError: socket closed`,
          note: `Node's util.inspect and most browser consoles already print the chain for you. A manual walk is for custom formats, such as sending the chain to a log service.`,
        },
      ],
    },
    {
      heading: `4. Serialization, stacks and crossing boundaries`,
      paragraphs: [
        `Errors have a strange relationship with serialization. JSON.stringify only includes enumerable own properties, and message and stack are not enumerable, so stringifying a plain error gives you {}. Your custom fields do appear because assignment makes them enumerable, but the message that explains them does not.`,
        `That matters the moment an error leaves your process: a JSON API response, a log line, a message to a worker thread. You need an explicit plan for what goes across, usually a toJSON method or a small helper that builds a plain object.`,
        `Stacks are captured when the error is constructed, not when it is thrown. Creating an error in one function and throwing it in another shows the creator in the trace. V8 also offers Error.captureStackTrace, which lets a custom error hide its own constructor frames. It is not standard, so guard it with optional chaining.`,
      ],
      analogy: `Packing for a flight: the airline only carries what goes in the suitcase. If you leave the important papers on the kitchen table, they do not arrive. Serialization is deciding what goes in the suitcase.`,
      code: `class ProfileError extends Error {
  constructor(message, field) {
    super(message);
    this.name = 'ProfileError';
    this.field = field;
  }
}

const bad = new ProfileError('Bad email', 'email');
console.log(JSON.stringify(bad));
console.log(bad.message);
console.log(Object.keys(bad));`,
      output: `{"name":"ProfileError","field":"email"}
Bad email
[ 'name', 'field' ]`,
      note: `JSON.stringify(new Error('x')) returns "{}". It surprises almost everybody once.`,
      mistakes: [
        `Sending JSON.stringify(err) to a client or a log service and getting "{}" or a payload with no message.`,
        `Sending err.stack to API clients. It leaks file paths and internals. Keep the stack in your own logs.`,
      ],
      subsections: [
        {
          heading: `4.1 Where the stack points`,
          paragraphs: [
            `The stack describes where the error object was created. That is almost always where it was thrown too, but not when you build the error in a factory function and throw it elsewhere. If your trace points at the factory instead of the failing code, that is why.`,
            `On V8, Error.captureStackTrace(this, ClassName) rewrites the stack so that frames above and including the given constructor are dropped. The first line then points at the code that did new, not at the error class internals.`,
          ],
          analogy: `A passport records where it was issued, not where you have used it. The stack records where the error was issued.`,
          code: `function makeProblem() {
  return new Error('created here');
}
function throwIt(problem) {
  throw problem;
}

try {
  throwIt(makeProblem());
} catch (err) {
  const lines = err.stack.split('\\n');
  console.log(lines[0]);
  console.log(lines[1].trim().split(' ')[1]);
}`,
          output: `Error: created here
makeProblem`,
          note: `Frame text such as "at makeProblem (file:line:col)" is engine-specific. Do not parse stacks in production logic.`,
        },
        {
          heading: `4.2 Errors that cross a boundary`,
          paragraphs: [
            `When an error is copied between realms, such as through structuredClone, postMessage to a worker, or a worker thread boundary, the engine reconstructs it using one of the built-in types. The name and message survive, but your subclass does not, so instanceof against your custom class turns false on the other side.`,
            `That is why a toJSON that includes a stable name or code is worth writing: the receiving side can rebuild the right class from the data instead of relying on instanceof.`,
          ],
          analogy: `Faxing a signed contract: the text arrives, but the original paper and the wet-ink signature stay behind. What arrives is a description, not the object itself.`,
          code: `class SeatTakenError extends Error {
  constructor(message, seat) {
    super(message);
    this.name = 'SeatTakenError';
    this.seat = seat;
  }
  toJSON() {
    return { name: this.name, message: this.message, seat: this.seat };
  }
}

const original = new SeatTakenError('Seat taken', '14C');
const copy = structuredClone(original);
console.log(copy instanceof SeatTakenError, copy instanceof Error, copy.message);
console.log(JSON.stringify(original));`,
          output: `false true Seat taken
{"name":"SeatTakenError","message":"Seat taken","seat":"14C"}`,
          note: `Exactly which extra properties survive structuredClone differs between engines, so rely on toJSON for anything you care about.`,
        },
      ],
    },
    {
      heading: `5. Collecting several errors and telling bugs from expected failures`,
      paragraphs: [
        `Sometimes one failure is not the whole story. A signup form can have a bad email and a short password at the same time, and telling the user about only the first problem makes them submit twice. Instead of throwing on the first issue, collect the problems and throw once. JavaScript has a built-in class for that, AggregateError, which takes an array of errors and a message.`,
        `An AggregateError has an errors property with the original instances, so each one keeps its type and fields. It is the same class that Promise.any rejects with when every promise fails, so you may already have seen it.`,
        `The second idea in this topic is a distinction that experienced teams make. Some errors are expected in normal operation: the seat is taken, the password is wrong. Others are bugs: reading a property of undefined. Expected failures get friendly messages. Bugs get logged loudly and alerted on. A flag or a base class lets one handler tell them apart.`,
      ],
      analogy: `A building inspector does not stop at the first violation and walk out. She walks the whole building, writes up every issue on one report, and hands it over. Meanwhile, a burst pipe is not a violation on the report, it is an emergency that someone gets called about right away.`,
      code: `class ValidationError extends Error {
  constructor(message, field) {
    super(message);
    this.name = 'ValidationError';
    this.field = field;
  }
}

function validateSignup(form) {
  const problems = [];
  if (!form.email?.includes('@')) {
    problems.push(new ValidationError('Email looks wrong', 'email'));
  }
  if ((form.password ?? '').length < 8) {
    problems.push(new ValidationError('Password too short', 'password'));
  }
  if (problems.length > 0) {
    throw new AggregateError(problems, 'Signup form is invalid');
  }
  return true;
}

try {
  validateSignup({ email: 'nobody', password: 'abc' });
} catch (err) {
  console.log(err.name, '-', err.message, '-', err.errors.length);
  for (const item of err.errors) {
    console.log(' -', item.field + ':', item.message);
  }
}`,
      output: `AggregateError - Signup form is invalid - 2
 - email: Email looks wrong
 - password: Password too short`,
      note: `AggregateError was added in ES2021. It is available in Node 15 and later and every current browser.`,
      mistakes: [
        `Throwing on the first problem when the user could have been told about all of them at once.`,
        `Treating all errors the same. A friendly "seat is taken" message and an alert for a TypeError are different responses.`,
      ],
      subsections: [
        {
          heading: `5.1 Accumulate, then throw once`,
          paragraphs: [
            `Validation functions are the natural home for accumulation. Run every check, push each failure into an array, and decide at the end. The array can hold plain objects too, but using your custom error class keeps the field names and codes attached in a consistent shape.`,
            `If the caller wants the list without exceptions, return it instead of throwing. The pattern is the same, only the last line changes.`,
          ],
          analogy: `A mechanic doing a service inspects every part, writes the full list, and then phones the owner once with the total, rather than calling after each worn tyre.`,
          code: `function checkParcel(parcel) {
  const issues = [];
  if (parcel.weightKg > 30) issues.push('too heavy');
  if (!parcel.address) issues.push('missing address');
  if (parcel.fragile && !parcel.insured) issues.push('fragile items need insurance');
  return issues;
}

console.log(checkParcel({ weightKg: 12, address: 'Dock 4', fragile: false }));
console.log(checkParcel({ weightKg: 45, fragile: true, insured: false }));`,
          output: `[]
[ 'too heavy', 'missing address', 'fragile items need insurance' ]`,
          note: `Returning a list of issues suits UI forms. Throwing an AggregateError suits flows where an invalid state must stop the process.`,
        },
        {
          heading: `5.2 Expected failures versus bugs`,
          paragraphs: [
            `Give expected failures a shared base class or an operational flag. The top-level handler asks one question, "is this a known outcome?", and either shows the message to the user or reports the problem to the team.`,
            `Do not use this to hide bugs. A TypeError thrown by your own code means something is wrong with the program, not with the user. Report it, and show the user a generic message.`,
          ],
          analogy: `A cashier says "That card was declined" for a normal payment outcome. If the till catches fire, they do not say "please try again", they call the manager.`,
          code: `class OperationalError extends Error {
  constructor(message, options) {
    super(message, options);
    this.name = new.target.name;
    this.operational = true;
  }
}
class SeatTakenError extends OperationalError {}

function handleFailure(err) {
  if (err instanceof OperationalError) {
    return 'tell the user: ' + err.message;
  }
  return 'log and alert the team: ' + err.message;
}

console.log(handleFailure(new SeatTakenError('Seat 14C is taken')));
console.log(handleFailure(new TypeError("Cannot read properties of undefined (reading 'price')")));`,
          output: `tell the user: Seat 14C is taken
log and alert the team: Cannot read properties of undefined (reading 'price')`,
          note: `Show users a friendly message from the error. Show developers the stack and the cause chain.`,
        },
      ],
    },
  ],
  challenge: `Build a tiny error family for a library app: LibraryError as the base, with BookNotFoundError and LoanLimitError underneath. LoanLimitError should store limit and current. Write borrow(member, bookId) that throws the right error, and a function that catches errors and returns a user-friendly string, rethrowing anything that is not a LibraryError.`,
  solution: `class LibraryError extends Error {
  constructor(message, options) {
    super(message, options);
    this.name = new.target.name;
  }
}
class BookNotFoundError extends LibraryError {}
class LoanLimitError extends LibraryError {
  constructor(limit, current) {
    super('Loan limit of ' + limit + ' reached (' + current + ' on loan)');
    this.limit = limit;
    this.current = current;
  }
}

function borrow(member, bookId) {
  const catalog = new Set([1, 2, 3]);
  if (!catalog.has(bookId)) throw new BookNotFoundError('Book ' + bookId + ' not found');
  if (member.loans >= 2) throw new LoanLimitError(2, member.loans);
  member.loans++;
  return 'Borrowed ' + bookId;
}

function safeBorrow(member, bookId) {
  try {
    return borrow(member, bookId);
  } catch (err) {
    if (err instanceof LibraryError) return err.name + ': ' + err.message;
    throw err;
  }
}

const member = { loans: 1 };
console.log(safeBorrow(member, 2));
console.log(safeBorrow(member, 3));
console.log(safeBorrow(member, 99));`,
  miniProject: {
    title: `Ticket booking service with layered errors`,
    description: [
      `Build a small booking function that uses a hierarchy of custom errors, wraps a simulated storage failure as the cause of a domain error, and returns friendly messages for expected failures while rethrowing bugs.`,
      `The program defines BookingError as the base class, SeatTakenError as an expected failure, and StorageError that wraps a lower-level error. A report function prints the full cause chain for the one unexpected failure.`,
    ],
    code: `class BookingError extends Error {
  constructor(message, options) {
    super(message, options);
    this.name = new.target.name;
  }
}
class SeatTakenError extends BookingError {}
class StorageError extends BookingError {}

const sold = new Set(['14C']);

function saveSeat(seat) {
  if (seat === 'DB-DOWN') throw new Error('connection reset');
  sold.add(seat);
}

function book(seat) {
  if (sold.has(seat)) throw new SeatTakenError('Seat ' + seat + ' is taken');
  try {
    saveSeat(seat);
  } catch (err) {
    throw new StorageError('Could not save seat ' + seat, { cause: err });
  }
  return 'Booked ' + seat;
}

for (const seat of ['9A', '14C', 'DB-DOWN']) {
  try {
    console.log(book(seat));
  } catch (err) {
    console.log(err.name + ': ' + err.message);
    if (err.cause) console.log('  caused by ' + err.cause.message);
  }
}`,
    output: `Booked 9A
SeatTakenError: Seat 14C is taken
StorageError: Could not save seat DB-DOWN
  caused by connection reset`,
  },
  commonMistakes: [
    `Forgetting to set name, so every custom error prints as "Error" in logs and stack traces.`,
    `Calling this before super() in a derived constructor, which throws a ReferenceError.`,
    `Using instanceof checks in the wrong order, so a general class swallows cases meant for a specific one.`,
    `Comparing err.constructor to a class with === and missing every subclass.`,
    `Throwing a new error inside catch without the cause option, which discards the original stack.`,
    `Serializing an error with JSON.stringify and wondering why message and stack are missing.`,
    `Creating a deep tree of error classes where a code property on one class would do.`,
    `Putting sensitive data, such as passwords or tokens, into error fields that end up in logs.`,
  ],
  bestPractices: [
    `Create one application base error that every custom error extends, and use it to separate your failures from unknown ones.`,
    `Set name once in the base constructor using new.target.name, unless the name must survive minification.`,
    `Accept an options argument and pass it to super so any subclass can take a cause.`,
    `Attach small, serializable data such as codes, field names and ids. Avoid attaching whole objects.`,
    `Wrap low-level errors with cause at layer boundaries instead of leaking driver-specific types upward.`,
    `Handle with instanceof from most specific to most general, and rethrow what you do not recognise.`,
    `Give errors a toJSON or a dedicated serializer before they are sent to a client or a log service.`,
  ],
  summary: [
    `A custom error is a class that extends Error, calls super(message), and sets name so logs show the real type.`,
    `new.target.name lets a base class name every subclass automatically, at the cost of being fragile under minification.`,
    `A shared application base class turns instanceof into a cheap routing tool, as long as you check specific classes first.`,
    `Use a code property for variations that need different wording but the same handling.`,
    `new Error(message, { cause }) keeps the original failure attached when you wrap it for a higher layer.`,
    `message and stack are non-enumerable, so JSON.stringify drops them. Write toJSON or a serializer on purpose.`,
    `AggregateError carries an array of errors and suits validation that should report everything at once.`,
    `Separating expected failures from bugs lets the top-level handler respond appropriately to each.`,
  ],
  reviewQuestions: [
    {
      question: `Why does a custom error show up as "Error" in logs if you do not set the name property?`,
      answer: `The name lookup falls through to Error.prototype.name, which is "Error". Your class name is not used automatically. Set this.name in the constructor, either as a string or via new.target.name.`,
    },
    {
      question: `What does the cause option do, and why is it better than concatenating the original message?`,
      answer: `It attaches the original error object as a cause property on the new error. Both stacks and any extra fields stay available, and consoles print the chain. Concatenating only keeps the text and throws the original stack away.`,
      code: `const root = new Error('disk full');
const wrapper = new Error('Backup failed', { cause: root });
console.log(wrapper.cause === root);`,
    },
    {
      question: `Given class A extends Error, class B extends A, and const b = new B(), what do b instanceof A and b instanceof Error return?`,
      answer: `Both return true because the prototype chain of b contains B.prototype, A.prototype and Error.prototype. A sibling class C extends A would return false for b instanceof C.`,
    },
    {
      question: `Why does JSON.stringify(new Error('x')) return "{}", and how do you fix it for custom errors?`,
      answer: `message and stack are own but non-enumerable, and JSON.stringify only copies enumerable own properties. Add a toJSON method that returns a plain object with name, message and any custom fields, or write a serializer function.`,
    },
    {
      question: `When would you use AggregateError?`,
      answer: `When several independent problems should be reported together, most commonly form validation. It holds an array of the individual errors in its errors property. Promise.any also rejects with one when all promises fail.`,
    },
  ],
  faq: [
    {
      question: `How do I create a custom error in JavaScript?`,
      answer: `Write a class that extends Error, call super(message) in the constructor, and set this.name. Add any extra fields after that.`,
      code: `class StockError extends Error {
  constructor(sku) {
    super('Out of stock: ' + sku);
    this.name = 'StockError';
    this.sku = sku;
  }
}
console.log(String(new StockError('B-07')));`,
    },
    {
      question: `Should I use error codes or custom classes?`,
      answer: `Use classes when different handling logic is needed, because instanceof checks are easy to read. Use a code property when the handling is the same but you need a stable identifier for clients or logs. Many projects use both.`,
    },
    {
      question: `Why is instanceof false for my custom error after it came back from a worker?`,
      answer: `Cloning an error across a boundary rebuilds it from the built-in types, so your subclass identity is lost. Send a plain object with a name or code, and rebuild the class on the receiving side if you need it.`,
    },
    {
      question: `Does the cause option work in all environments?`,
      answer: `It works in Node 16.9 and later and in all modern browsers. In older environments the second argument is ignored, so test the oldest runtime you support.`,
    },
  ],
  furtherReading: [
    { label: `MDN: Error`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Error` },
    { label: `MDN: Error cause`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Error/cause` },
    { label: `MDN: AggregateError`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/AggregateError` },
    { label: `Node.js documentation: Errors`, url: `https://nodejs.org/api/errors.html` },
  ],
  related: [
    { label: `Error handling, try...catch`, path: `/javascript/v1/error-handling/try-catch` },
    { label: `Class inheritance`, path: `/javascript/v1/classes/class-inheritance` },
    { label: `Extending built-in classes`, path: `/javascript/v1/classes/extending-built` },
    { label: `Error handling with promises`, path: `/javascript/v1/promises/error-handling-with` },
  ],
};
const generatorsLesson: JavaScriptLesson = {
  title: `JavaScript Generators: function*, yield and Lazy Sequences`,
  subtitle: `Pause a function in the middle, hand a value out, and pick up exactly where you left off, which is the easiest way to write your own iterators.`,
  metaTitle: `JavaScript Generators: function*, yield, next | Learnbyte`,
  metaDescription: `Understand JavaScript generators: function*, yield, next(value), return, throw, yield* and lazy sequences. Clear explanations with runnable examples and output.`,
  keywords: [`javascript generators`, `function*`, `yield javascript`, `generator next`, `yield*`, `lazy evaluation javascript`, `javascript iterator`],
  level: `intermediate`,
  readTime: 18,
  introduction: [
    `Normal functions are all-or-nothing. You call one, it runs to the end, and you get a single result back. That is awkward when the answer is a long or even endless series, such as every ticket number a queue machine will ever print, or the pages of a report you only want to read one at a time. Building the whole list first wastes memory and time. JavaScript generators fix this by letting a function pause and resume.`,
    `A generator is declared with function* and uses the yield keyword to hand out one value and stop. The caller decides when to ask for the next value. Nothing runs until somebody asks, which means a generator can describe an infinite sequence without ever computing more than what is consumed.`,
    `This lesson starts with the pause-and-resume mechanics, then looks at two-way communication using next(value), return and throw. After that you will see how generators plug into for...of and spread as iterators, build lazy pipelines, and compose generators with yield*.`,
  ],
  prerequisites: [
    `You should know regular functions, parameters and return values, and be comfortable with loops such as while and for.`,
    `You should have met the idea of iterables: arrays, strings and Sets can be used in for...of loops.`,
    `Familiarity with try, catch and finally helps in the topic on return and throw.`,
  ],
  sections: [
    {
      heading: `1. Your first generator: function* and yield`,
      paragraphs: [
        `Put an asterisk after the function keyword and you have a generator function. Calling it does not run the body. It returns a generator object, which is a ready-to-go machine that remembers where it is. Each call to next() on that object runs the body until the next yield, then pauses and gives you whatever was yielded.`,
        `Internally, the engine saves the function's local variables and its current position when it hits yield, then restores them on the next call. Unlike a regular call, the stack frame is not thrown away at the pause. That is how a while (true) loop inside a generator can exist without hanging the program: it only advances one yield at a time.`,
        `The result of next() is always an object with two fields: value, the yielded or returned value, and done, a boolean that says whether the generator has finished. Once done is true, further calls keep returning { value: undefined, done: true }.`,
      ],
      analogy: `A ticket machine in a clinic waiting room. It does not print every number for the whole year in advance. Each time someone presses the button, it prints the next one, and it remembers where it left off.`,
      code: `function* ticketNumbers(prefix) {
  let n = 1;
  while (true) {
    yield prefix + '-' + String(n).padStart(3, '0');
    n++;
  }
}

const tickets = ticketNumbers('Q');
console.log(tickets.next().value);
console.log(tickets.next().value);
console.log(tickets.next().value);`,
      output: `Q-001
Q-002
Q-003`,
      note: `The star can sit next to function or next to the name, function* name or function *name. Both are valid. Pick one style and keep it.`,
      mistakes: [
        `Calling the generator function and expecting the result. ticketNumbers('Q') gives you a generator object, not a ticket string. You still have to call next().`,
        `Writing yield outside a generator function. In a normal function the parser complains with "SyntaxError: Unexpected identifier" or treats yield as a variable name in sloppy mode.`,
        `Arrow functions cannot be generators. There is no arrow-star syntax, so use function* or a generator method.`,
      ],
      subsections: [
        {
          heading: `1.1 The shape of next(): value and done`,
          paragraphs: [
            `Every call to next() answers two questions: what is the value, and is there more? yield produces a result with done: false. A return statement produces a result with done: true, and its value is the return value of the generator. Falling off the end of the function is the same as return undefined.`,
            `The detail that catches people is that the value attached to done: true is not included when you loop with for...of or spread. Those only visit values from yield. If you want the return value, you must call next() yourself.`,
          ],
          analogy: `A flight with stops. Each landing is announced as "now at Dubai", and the last one is announced as "final destination: London". After that, the flight is over and asking again gets you only a shrug.`,
          code: `function* flightStops() {
  yield 'Delhi';
  yield 'Dubai';
  return 'London';
}

const trip = flightStops();
console.log(trip.next());
console.log(trip.next());
console.log(trip.next());
console.log(trip.next());`,
          output: `{ value: 'Delhi', done: false }
{ value: 'Dubai', done: false }
{ value: 'London', done: true }
{ value: undefined, done: true }`,
          note: `Spreading flightStops() with [...] gives ['Delhi', 'Dubai']. The return value London is silently left out.`,
        },
        {
          heading: `1.2 Laziness: nothing runs until you ask`,
          paragraphs: [
            `Creating a generator object does not execute even the first line of the body. The first next() call starts running from the top. Every following next() resumes after the previous yield. This is lazy evaluation, and it is why generators are cheap to create even if the work they describe is huge.`,
            `Because of this, side effects in the body happen on demand. A generator that logs, reads a file, or calls an API will only do so when the consumer pulls the next value, which is useful and, if you forget it, confusing.`,
          ],
          analogy: `A recipe card sitting in a drawer does not cook anything. Cooking begins when you start following the steps, and you can stop after any step and continue the next day.`,
          code: `function* bakeSteps() {
  console.log('mixing');
  yield 'dough ready';
  console.log('baking');
  yield 'bread ready';
}

const steps = bakeSteps();
console.log('generator created');
console.log(steps.next().value);
console.log(steps.next().value);
console.log(steps.next());`,
          output: `generator created
mixing
dough ready
baking
bread ready
{ value: undefined, done: true }`,
          note: `Wrong way to debug: calling bakeSteps() and wondering why "mixing" never prints. It prints at the first next(), not at creation.`,
        },
      ],
    },
    {
      heading: `2. Two-way communication: next(value), return and throw`,
      paragraphs: [
        `Generators are not a one-way street. yield is an expression, and the value you pass to next(value) becomes the result of the yield that was waiting. The generator hands something out and receives something back, which is how you can build little state machines and coroutines.`,
        `Mechanically, the very first next() call has no yield waiting, so any argument you give it is thrown away. The first call just runs the generator up to its first yield. From the second call on, the argument is delivered to the paused yield expression.`,
        `Two other methods control the generator from outside. return(value) ends it early, running any finally blocks on the way out. throw(error) raises the error at the paused yield, as if it had happened there, so the generator can catch it with try...catch and carry on.`,
      ],
      analogy: `A cashier and a customer at the till. The cashier says "your total so far is 5" (a yield), and the customer hands over more items (the next value). The conversation goes back and forth over the same ongoing transaction.`,
      code: `function* runningTotal() {
  let total = 0;
  while (true) {
    const amount = yield total;
    total += amount;
  }
}

const till = runningTotal();
till.next();
console.log(till.next(5).value);
console.log(till.next(12.5).value);
console.log(till.next(3).value);`,
      output: `5
17.5
20.5`,
      note: `The first till.next() is a priming call. Its job is only to run the generator to the first yield. Anything passed to it is lost.`,
      mistakes: [
        `Passing a value to the first next() and expecting the generator to see it. It never does. Use a parameter on the generator function for initial data.`,
        `Forgetting to prime the generator. If you call next(5) first, you get 0 back, not 5, and the 5 vanishes.`,
      ],
      subsections: [
        {
          heading: `2.1 Finishing early with return()`,
          paragraphs: [
            `Calling gen.return(value) tells a paused generator to stop right now. It acts as if a return statement ran at the paused yield. Any finally blocks around that yield run, so cleanup code still gets its chance, and the result you get back is { value, done: true }.`,
            `This is the same mechanism that for...of uses when you break out of a loop. The loop calls return() on the iterator behind your back so resources get released.`,
          ],
          analogy: `Closing a book halfway through. You still put the bookmark back and turn off the lamp, even though you never reached the last page.`,
          code: `function* openFile() {
  console.log('file opened');
  try {
    yield 'line 1';
    yield 'line 2';
    yield 'line 3';
  } finally {
    console.log('file closed');
  }
}

const reader = openFile();
console.log(reader.next().value);
console.log(reader.return('stopped early'));
console.log(reader.next());`,
          output: `file opened
line 1
file closed
{ value: 'stopped early', done: true }
{ value: undefined, done: true }`,
          note: `If you call return() on a generator that has not started yet, it simply finishes without running any of its body.`,
        },
        {
          heading: `2.2 Injecting errors with throw()`,
          paragraphs: [
            `gen.throw(err) resumes the generator by throwing err at the paused yield. If the generator has a try...catch around that yield, it can handle the problem and continue, yielding the next value as usual. If it does not, the error propagates out of throw() to the caller and the generator is finished.`,
            `That gives the consumer a way to tell a producer about a problem on its side, for example "the sensor reading was rejected, send a fallback value".`,
          ],
          analogy: `A radio host reading headlines gets a note from the producer: "that story is wrong, pull it". The host reacts on air and moves on to the next headline without leaving the studio.`,
          code: `function* sensorReader() {
  while (true) {
    try {
      yield 'reading ok';
    } catch (err) {
      console.log('recovering from:', err.message);
      yield 'default 0.0';
    }
  }
}

const sensor = sensorReader();
console.log(sensor.next().value);
console.log(sensor.throw(new Error('spike detected')).value);
console.log(sensor.next().value);`,
          output: `reading ok
recovering from: spike detected
default 0.0
reading ok`,
          note: `If throw() is called on a generator that has not started, the error is thrown immediately and the generator is closed.`,
        },
      ],
    },
    {
      heading: `3. Generators as iterators`,
      paragraphs: [
        `Before generators, making your own object work with for...of meant writing an iterator by hand: an object with a next() method that tracks its own position in a closure or field. That is a lot of bookkeeping for something that usually boils down to "loop over this data and give me each item".`,
        `Generators are iterators already. A generator object has a next() method, and it also has a Symbol.iterator method that returns itself, which is what for...of, spread, destructuring, Array.from and new Set(...) look for. So you can attach a generator method to a class as *[Symbol.iterator]() and the instance becomes iterable.`,
        `Under the hood, for...of calls Symbol.iterator once, then calls next() repeatedly until done is true. If you leave the loop early with break, return or an exception, it calls return() on the iterator, which for a generator runs the finally blocks.`,
      ],
      analogy: `A shop that lets you browse its catalog one page at a time. The catalog (iterable) can hand you a bookmark (iterator) whenever you ask. You flip forward with the bookmark, and when you stop reading, you return it to the counter.`,
      code: `class Playlist {
  constructor(name) {
    this.name = name;
    this.songs = [];
  }
  add(title) {
    this.songs.push(title);
    return this;
  }
  *[Symbol.iterator]() {
    for (const song of this.songs) {
      yield this.name + ': ' + song;
    }
  }
}

const mix = new Playlist('Road').add('Highway').add('Sunrise').add('Detour');
for (const line of mix) console.log(line);
console.log([...mix].length);`,
      output: `Road: Highway
Road: Sunrise
Road: Detour
3`,
      note: `The method name must be a computed key, [Symbol.iterator], and the star goes before it: *[Symbol.iterator]().`,
      mistakes: [
        `Writing [Symbol.iterator]() { yield ... } without the star. That is a normal method, and yield inside it is a syntax error.`,
        `Returning an array from [Symbol.iterator]() instead of an iterator. You get "TypeError: Result of the Symbol.iterator method is not an object" or a similar message from the consumer.`,
      ],
      subsections: [
        {
          heading: `3.1 Early exit and cleanup in for...of`,
          paragraphs: [
            `When a loop stops before the generator finishes, JavaScript calls return() for you. Array destructuring does the same, since it takes only as many items as it needs and then closes the iterator. This is why a finally block in a generator is a reliable place to release a resource.`,
            `The catch is that you only get this guarantee when something drives the generator with the iteration protocol. If you call next() manually and walk away, nobody calls return().`,
          ],
          analogy: `When you leave a hotel dinner buffet early, the staff still clear and reset your table. Nobody leaves your plates there just because you did not finish.`,
          code: `function* countdown(from) {
  try {
    for (let i = from; i > 0; i--) yield i;
  } finally {
    console.log('countdown cleaned up');
  }
}

for (const n of countdown(5)) {
  if (n === 3) break;
  console.log(n);
}

const [first, second] = countdown(5);
console.log(first, second);`,
          output: `5
4
countdown cleaned up
countdown cleaned up
5 4`,
          note: `The first cleanup message comes from the break, the second from destructuring. Both closed the generator.`,
        },
        {
          heading: `3.2 Iterable versus iterator`,
          paragraphs: [
            `An iterable is an object that has a Symbol.iterator method. An iterator is an object that has next(). Arrays are iterables, and each call to their Symbol.iterator gives you a brand-new iterator, so two loops over the same array are independent.`,
            `A generator object is both. Its Symbol.iterator returns itself. That means a generator can only be consumed once: loop over it a second time and you get nothing, because it is already finished. If you need to loop repeatedly, call the generator function again, or make a class with *[Symbol.iterator]() that creates a fresh generator each time.`,
          ],
          analogy: `A deck of cards is iterable: you can deal it as many times as you like. A deal in progress is an iterator, and when the last card is dealt, that deal is over.`,
          code: `const gen = (function* () { yield 1; })();
console.log(gen[Symbol.iterator]() === gen);
console.log(typeof gen.next, typeof gen[Symbol.iterator]);

const scores = [10, 20];
console.log(scores[Symbol.iterator]() === scores[Symbol.iterator]());
console.log(Object.prototype.toString.call(gen));`,
          output: `true
function function
false
[object Generator]`,
          note: `Wrong way: storing one generator object in a variable and iterating over it in two separate loops. The second loop sees an empty sequence.`,
        },
      ],
    },
    {
      heading: `4. Lazy sequences and pipelines`,
      paragraphs: [
        `Generators let you describe an endless sequence without building it. A Fibonacci generator with while (true) never ends, but it also never needs to, because the consumer decides how many values to take. Memory use stays constant: only the current state is kept.`,
        `The trick is to pair endless generators with something that stops. A small take helper that yields the first n items and then returns does exactly that. Once take returns, the for...of inside it closes the upstream generator, which stops the infinite loop.`,
        `Chain several generator functions, each pulling from the previous one, and you get a pipeline that processes one item at a time from start to finish. No intermediate arrays are created. That is the same laziness you would get from stream libraries, in plain JavaScript.`,
      ],
      analogy: `A conveyor belt in a bottling plant. Each bottle moves through washing, filling and capping one at a time. You do not wash all the bottles in the world before filling the first one.`,
      code: `function* fibonacci() {
  let [a, b] = [0, 1];
  while (true) {
    yield a;
    [a, b] = [b, a + b];
  }
}

function* take(iterable, count) {
  if (count <= 0) return;
  let seen = 0;
  for (const item of iterable) {
    yield item;
    if (++seen >= count) return;
  }
}

console.log([...take(fibonacci(), 10)].join(', '));`,
      output: `0, 1, 1, 2, 3, 5, 8, 13, 21, 34`,
      note: `Spreading an infinite generator without take, as in [...fibonacci()], never finishes and eventually crashes with "RangeError: Invalid array length" or runs out of memory.`,
      mistakes: [
        `Looping over an endless generator with no break condition. The loop never ends and the tab or process hangs.`,
        `Checking the limit before yielding in take. You would pull one item too many from the source, which matters when the source has side effects.`,
      ],
      subsections: [
        {
          heading: `4.1 map, filter and take as small generators`,
          paragraphs: [
            `Writing map and filter as generators takes three lines each. They accept any iterable and yield transformed or selected items, which makes them work with arrays, Sets, strings and other generators alike.`,
            `Order matters. In the pipeline below, only as many natural numbers are examined as it takes to find four multiples of three, because take stops pulling after the fourth result.`,
          ],
          analogy: `An airport security line: one officer checks tickets, the next scans bags, the next pats down. A traveller moves through all of them, and nobody processes passengers who have not arrived yet.`,
          code: `function* map(iterable, fn) {
  for (const x of iterable) yield fn(x);
}
function* filter(iterable, keep) {
  for (const x of iterable) if (keep(x)) yield x;
}
function* take(iterable, count) {
  let seen = 0;
  if (count <= 0) return;
  for (const x of iterable) {
    yield x;
    if (++seen >= count) return;
  }
}
function* naturals() {
  let n = 1;
  while (true) yield n++;
}

const squaresOfThrees = take(map(filter(naturals(), (n) => n % 3 === 0), (n) => n * n), 4);
console.log([...squaresOfThrees]);`,
          output: `[ 9, 36, 81, 144 ]`,
          note: `For finite data, array methods are simpler and faster. Reach for generator pipelines when the data is huge, endless or expensive to compute.`,
        },
        {
          heading: `4.2 Paging through data`,
          paragraphs: [
            `A paginator is a natural generator: yield one page of rows at a time and let the caller decide when to stop. The same shape works whether the data is an in-memory array or something that is slow to fetch.`,
            `Keep the page-size logic inside the generator. The consumer just loops over pages and never touches slice or offsets, so changing the paging strategy later does not touch calling code.`,
          ],
          analogy: `A librarian carrying a trolley of returned books and handing them out two at a time to be shelved. The trolley holds everything, but you only receive what you can shelve in one go.`,
          code: `function* paginate(items, pageSize) {
  for (let start = 0; start < items.length; start += pageSize) {
    yield {
      page: start / pageSize + 1,
      rows: items.slice(start, start + pageSize),
    };
  }
}

const books = ['Dune', 'Emma', 'Ulysses', 'Beloved', 'Middlemarch'];
for (const { page, rows } of paginate(books, 2)) {
  console.log('Page', page, rows);
}`,
          output: `Page 1 [ 'Dune', 'Emma' ]
Page 2 [ 'Ulysses', 'Beloved' ]
Page 3 [ 'Middlemarch' ]`,
          note: `A pageSize of 0 makes this loop forever because start never advances. Validate it before you start.`,
        },
      ],
    },
    {
      heading: `5. Composing generators with yield*`,
      paragraphs: [
        `yield* hands control to another iterable. Writing yield* otherGenerator() inside a generator makes every value from that inner generator come out as if the outer one had yielded it, and next(), return() and throw() calls are forwarded to the inner one while it runs.`,
        `It works with any iterable, not just generators. yield* ['tea', 'coffee'] yields each array item in turn. This is the clean way to concatenate sequences or split a large generator into small named parts.`,
        `The yield* expression also has a value: the return value of the inner generator. That value never appears in the stream of yielded items, but the outer generator can capture it with const x = yield* inner(). It makes yield* useful for subroutines that both stream data and report a final status.`,
      ],
      analogy: `A restaurant menu assembled from several sections. The waiter reads the starters card, then the mains card, then the drinks list, and to the customer it sounds like one smooth menu.`,
      code: `function* starters() {
  yield 'soup';
  yield 'salad';
}
function* mains() {
  yield 'pasta';
  yield 'curry';
}
function* fullMenu() {
  yield* starters();
  yield '--';
  yield* mains();
  yield* ['tea', 'coffee'];
}

console.log([...fullMenu()].join(' | '));`,
      output: `soup | salad | -- | pasta | curry | tea | coffee`,
      note: `A bare yield without the star would yield the generator object itself as a single value, not its contents.`,
      mistakes: [
        `Forgetting the star and yielding the generator object. The consumer sees "Object [Generator] {}" instead of the values.`,
        `Expecting yield* to put the inner return value into the stream. It does not. Capture it with const result = yield* inner().`,
      ],
      subsections: [
        {
          heading: `5.1 Capturing a return value from yield*`,
          paragraphs: [
            `A subroutine generator can stream progress and finish with a summary. The caller uses const summary = yield* subroutine() to receive that summary while forwarding the streamed values.`,
            `This is a good fit for staged workflows: validate, then charge, then confirm. Each stage is its own generator, and each reports back what happened.`,
          ],
          analogy: `A contractor sends daily progress notes while building, and delivers a final report when finished. The notes go to everybody following the site. The final report goes to the project manager who hired them.`,
          code: `function* validateCard() {
  yield 'checking card';
  return 'card ok';
}

function* checkout() {
  const status = yield* validateCard();
  yield 'status: ' + status;
  return 'done';
}

const run = checkout();
console.log(run.next());
console.log(run.next());
console.log(run.next());`,
          output: `{ value: 'checking card', done: false }
{ value: 'status: card ok', done: false }
{ value: 'done', done: true }`,
          note: `The return value of the outer generator, 'done', also appears only as the final result and not in spread or for...of.`,
        },
        {
          heading: `5.2 Recursive traversal`,
          paragraphs: [
            `Recursion and generators fit together well. A tree traversal yields the current node, then uses yield* on a recursive call for each child. The depth of the tree does not matter, and the caller sees a flat sequence of nodes.`,
            `Doing the same with arrays means passing an accumulator through every recursive call. With yield* the function body looks almost like the plain-English description of the walk.`,
          ],
          analogy: `Walking through a building floor by floor: you announce the floor, then each room on it, then go to the next floor. The route is a nested set of places, but you experience it as one long walk.`,
          code: `function* walk(folder, depth = 0) {
  yield '  '.repeat(depth) + folder.name;
  for (const child of folder.children ?? []) {
    yield* walk(child, depth + 1);
  }
}

const tree = {
  name: 'photos',
  children: [
    { name: '2023', children: [{ name: 'beach' }, { name: 'hike' }] },
    { name: '2024' },
  ],
};

for (const line of walk(tree)) console.log(line);`,
          output: `photos
  2023
    beach
    hike
  2024`,
          note: `Each level of yield* adds a small cost per value passed through. For trees many thousands of levels deep, an explicit stack is safer than recursion.`,
        },
      ],
    },
  ],
  challenge: `Write a generator function chunk(iterable, size) that yields arrays of up to size items. Then write idGenerator(prefix) that yields prefix-1, prefix-2 and so on forever, and combine them so that you print the first two chunks of three ids each.`,
  solution: `function* chunk(iterable, size) {
  let bucket = [];
  for (const item of iterable) {
    bucket.push(item);
    if (bucket.length === size) {
      yield bucket;
      bucket = [];
    }
  }
  if (bucket.length > 0) yield bucket;
}

function* idGenerator(prefix) {
  let n = 1;
  while (true) yield prefix + '-' + n++;
}

let chunksSeen = 0;
for (const group of chunk(idGenerator('INV'), 3)) {
  console.log(group);
  if (++chunksSeen === 2) break;
}`,
  miniProject: {
    title: `Library catalog browser`,
    description: [
      `Build a catalog that is iterable, filters lazily by genre, and pages its results. It uses a class with *[Symbol.iterator], a filter and take pipeline, a paginate generator, and yield* to put a header in front of the output.`,
      `Nothing is computed until the loop asks for it, and the pipeline stops as soon as enough results have been seen.`,
    ],
    code: `class Catalog {
  constructor(books) {
    this.books = books;
  }
  *[Symbol.iterator]() {
    yield* this.books;
  }
}

function* whereGenre(iterable, genre) {
  for (const book of iterable) if (book.genre === genre) yield book;
}
function* limit(iterable, count) {
  if (count <= 0) return;
  let seen = 0;
  for (const item of iterable) {
    yield item;
    if (++seen >= count) return;
  }
}
function* pages(iterable, size) {
  let page = [];
  for (const item of iterable) {
    page.push(item.title);
    if (page.length === size) { yield page; page = []; }
  }
  if (page.length) yield page;
}
function* report(iterable) {
  yield 'Sci-fi results';
  yield* iterable;
}

const catalog = new Catalog([
  { title: 'Dune', genre: 'scifi' }, { title: 'Emma', genre: 'classic' },
  { title: 'Solaris', genre: 'scifi' }, { title: 'Hyperion', genre: 'scifi' },
  { title: 'Neuromancer', genre: 'scifi' }, { title: 'Ulysses', genre: 'classic' },
]);

for (const line of report(pages(limit(whereGenre(catalog, 'scifi'), 4), 3))) {
  console.log(line);
}`,
    output: `Sci-fi results
[ 'Dune', 'Solaris', 'Hyperion' ]
[ 'Neuromancer' ]`,
  },
  commonMistakes: [
    `Calling a generator function and treating the result as the final value instead of a generator object.`,
    `Passing a value to the first next() and expecting the generator to receive it.`,
    `Iterating a generator object twice. The second pass is always empty because the generator is already finished.`,
    `Spreading or looping over an infinite generator with no stop condition.`,
    `Forgetting the star in *[Symbol.iterator]() or in yield*, which gives either a syntax error or a wrong result.`,
    `Expecting for...of or spread to include the generator's return value. It only sees yielded values.`,
    `Putting cleanup after the loop instead of in finally, so it never runs when the consumer breaks early.`,
    `Using generators for small arrays where a plain array method would be simpler and faster.`,
  ],
  bestPractices: [
    `Use generators for sequences that are large, endless, expensive or naturally staged, and plain arrays for small, finite data.`,
    `Put cleanup for files, connections and timers in finally so break, return() and errors all release them.`,
    `Prime a two-way generator in a helper so callers do not have to remember the empty first next().`,
    `Write small generator utilities, such as take, map and filter, and compose them instead of one big generator.`,
    `Expose a class as iterable with *[Symbol.iterator] so each loop gets a fresh generator.`,
    `Use yield* to delegate to another iterable instead of copying its loop.`,
    `Keep side effects in a generator obvious and documented, because they run on demand rather than at creation.`,
  ],
  summary: [
    `function* creates a generator function. Calling it returns a generator object and runs none of the body yet.`,
    `next() runs to the next yield and returns { value, done }. The value from return appears only with done: true.`,
    `The argument of next(value) becomes the result of the paused yield. The first call's argument is ignored.`,
    `return() ends the generator early and runs finally blocks. throw() raises an error at the paused yield.`,
    `Generators are iterators and iterables at the same time, so for...of, spread and destructuring all work, and a generator can be consumed once.`,
    `Breaking out of a loop closes the generator through return(), so finally blocks are a reliable place for cleanup.`,
    `Lazy generators allow endless sequences, as long as something like take stops the consumption.`,
    `yield* delegates to another iterable and evaluates to the inner generator's return value.`,
  ],
  reviewQuestions: [
    {
      question: `What does a generator function return when you call it?`,
      answer: `A generator object. None of the function body has run yet. The first call to next() starts it, and it runs until the first yield.`,
    },
    {
      question: `What does this print, and why is the 1 never seen?`,
      answer: `It prints 2 and then 3. The first next(1) only runs the generator to its first yield, and nobody is waiting for the 1, so it is discarded. The second call, next(2), is delivered to the first yield, so x is 2. The third call, next(3), is delivered to the second yield, so y is 3.`,
      code: `function* demo() {
  const x = yield 'first';
  console.log(x);
  const y = yield 'second';
  console.log(y);
}
const d = demo();
d.next(1);
d.next(2);
d.next(3);`,
    },
    {
      question: `How does for...of use the iterator protocol, and what happens on break?`,
      answer: `It calls the object's Symbol.iterator method to get an iterator, then calls next() until done is true. On break, return or a thrown error, it calls the iterator's return() method if it exists, which for generators runs finally blocks.`,
    },
    {
      question: `What is the difference between yield and yield*?`,
      answer: `yield produces one value. yield* iterates another iterable and yields each of its values in turn, forwarding next, return and throw. Its own value is the inner generator's return value.`,
    },
    {
      question: `Why can you not loop over the same generator object twice?`,
      answer: `A generator object is its own iterator. After it finishes, it stays finished and always reports done: true. To loop again, call the generator function to make a new one, or build an iterable whose Symbol.iterator creates a fresh generator on each call.`,
    },
  ],
  faq: [
    {
      question: `What is a generator function in JavaScript used for?`,
      answer: `It is used when a sequence should be produced lazily, one value at a time: large or endless data, custom iterables, paginated data, and step-by-step workflows that need to pause and resume.`,
    },
    {
      question: `What is the difference between a generator and an iterator?`,
      answer: `An iterator is any object with a next() method that returns { value, done }. A generator is a convenient way to create iterators: the engine builds the object and keeps the state for you. Generator objects are both iterators and iterables.`,
    },
    {
      question: `Can I use return inside a generator?`,
      answer: `Yes. It ends the generator and sets the value of the final result with done: true. for...of ignores that value, but you can read it by calling next() yourself or by using yield*.`,
      code: `function* demo() {
  yield 1;
  return 'finished';
}
const it = demo();
console.log(it.next(), it.next());`,
    },
    {
      question: `Are generators slower than arrays?`,
      answer: `For small data, yes, a little: each value goes through next() and creates a result object. For large or endless data they win because they never build the whole list. Measure before choosing one for performance.`,
    },
  ],
  furtherReading: [
    { label: `MDN: function* declaration`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/function*` },
    { label: `MDN: Generator objects`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Generator` },
    { label: `MDN: Iteration protocols`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Iteration_protocols` },
    { label: `ECMAScript specification: Generator objects`, url: `https://tc39.es/ecma262/` },
  ],
  related: [
    { label: `Async iteration and generators`, path: `/javascript/v1/advanced-iteration/async-iteration` },
    { label: `Iterables`, path: `/javascript/v1/primitives-data-types/iterables` },
    { label: `Error handling, try...catch`, path: `/javascript/v1/error-handling/try-catch` },
  ],
};
const asyncIterationLesson: JavaScriptLesson = {
  title: `Async Iteration in JavaScript: for await...of and Async Generators`,
  subtitle: `Loop over data that arrives over time, such as pages from an API, lines from a stream or events from a feed, using the same loop syntax you already know.`,
  metaTitle: `Async Iteration: for await, Async Generators | Learnbyte`,
  metaDescription: `Learn async iteration in JavaScript: Symbol.asyncIterator, for await...of and async generators, with API paging, streams and event feed examples and output.`,
  keywords: [`async iteration javascript`, `for await of`, `async generator`, `Symbol.asyncIterator`, `async function*`, `javascript streams`, `async iterable`],
  level: `advanced`,
  readTime: 19,
  introduction: [
    `Plenty of data does not exist yet at the moment you start looping. The next page of search results is still on the network. The next line of a big log file has not been read from disk. The next chat message has not been typed. A normal for...of loop cannot wait, because every step must produce a value immediately. Async iteration in JavaScript is the answer for that situation: a loop that can pause between items and wait for each one.`,
    `The syntax is for await (const item of source). It works on async iterables, which are objects with a Symbol.asyncIterator method whose next() returns a promise. The easiest way to build one is an async generator, written async function*, where you can both await and yield in the same body.`,
    `This lesson builds up from awaiting an array of promises to writing your own async iterable by hand, then to async generators that stream pages from a simulated API. After that you will make pipelines, turn event-style sources into something you can loop over, and handle errors, timeouts and early exits properly.`,
  ],
  prerequisites: [
    `You should be comfortable with promises and async/await, including what an await does to the surrounding function.`,
    `You should know ordinary generators, with function*, yield and next(), because async generators are their asynchronous cousins.`,
    `You should understand the iteration protocol: an iterable has Symbol.iterator, and an iterator has next() returning { value, done }.`,
  ],
  sections: [
    {
      heading: `1. Waiting inside a loop with for await...of`,
      paragraphs: [
        `for await...of is the first piece of the puzzle. It looks like a for...of loop, but before it uses each item, it awaits it. That means you can put promises in an array and loop over the results in order, with the loop pausing at any promise that has not settled yet.`,
        `The statement can only appear where await is allowed: inside an async function, or at the top level of an ES module. In a classic script outside a function you get "SyntaxError: Unexpected reserved word" or a similar complaint.`,
        `Order is by position, not by finish time. If the second promise resolves before the first, the loop still handles the first one first. The loop is a sequence, not a race. It also gives you ordinary exception handling: a rejected promise throws at the loop header, and a try...catch around the loop catches it.`,
      ],
      analogy: `People queuing at a bakery counter: the baker serves the person at the front, then the next one, even if the third customer already has their money out. The line decides the order.`,
      code: `const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const readStation = (name, ms, temp) =>
  sleep(ms).then(() => name + ': ' + temp + 'C');

async function main() {
  const readings = [
    readStation('North', 30, 14),
    readStation('South', 10, 21),
    readStation('East', 20, 17),
  ];
  for await (const line of readings) {
    console.log(line);
  }
}
main();`,
      output: `North: 14C
South: 21C
East: 17C`,
      note: `All three timers start at once. The total time is about 30 ms, the slowest one, not 60 ms. The loop only controls the order in which you look at results.`,
      mistakes: [
        `Using for await outside an async function. Wrap the code in an async function or use an ES module for top-level await.`,
        `Expecting the loop to process results in the order they finish. It always processes in the order of the array.`,
        `Using for await on a plain object. You get "TypeError: source is not async iterable" because the object has no Symbol.asyncIterator or Symbol.iterator.`,
      ],
      subsections: [
        {
          heading: `1.1 A rejected promise throws at the loop`,
          paragraphs: [
            `When the loop reaches a promise that rejects, the rejection is thrown from the for await statement itself. Everything after it in the array is abandoned, and the loop exits. Put the try...catch around the whole loop if you want to stop at the first failure, or inside the loop body with a per-item wrapper if you want to continue.`,
            `Note that the later promises in the array are still running. Stopping the loop does not cancel them.`,
          ],
          analogy: `A courier delivering a list of parcels who finds the second address does not exist. They can either stop the whole route and report back, or skip that stop and carry on. You decide where the report goes.`,
          code: `const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function sendInvoices() {
  const batch = [
    sleep(5).then(() => 'invoice 1 sent'),
    sleep(15).then(() => {
      throw new Error('mail server down');
    }),
    'invoice 3 sent',
  ];
  try {
    for await (const result of batch) console.log(result);
  } catch (err) {
    console.log('stopped:', err.message);
  }
}
sendInvoices();`,
          output: `invoice 1 sent
stopped: mail server down`,
          note: `Invoice 3 is never printed even though it is a ready value. After a throw, the loop does not continue.`,
        },
        {
          heading: `1.2 Plain values work too`,
          paragraphs: [
            `for await accepts any ordinary iterable, and it awaits each element. Promises are unwrapped, and plain values pass through unchanged. That makes it a handy way to treat a mixed list of values and promises uniformly, though Promise.all is usually clearer when you just want an array of results.`,
            `The difference from for...of is subtle but real: with for...of you would see the promise objects themselves, while for await gives you their results.`,
          ],
          analogy: `A mail sorter handling a tray that has some opened letters and some sealed envelopes. A sorter who opens everything first gets contents in both cases.`,
          code: `async function main() {
  const names = ['Asha', Promise.resolve('Ben'), 'Chen'];
  const seen = [];
  for await (const name of names) seen.push(name);
  console.log(seen);
  console.log(names[1] instanceof Promise);
}
main();`,
          output: `[ 'Asha', 'Ben', 'Chen' ]
true`,
          note: `The array still contains the original promise. Awaiting does not change the source.`,
        },
      ],
    },
    {
      heading: `2. Symbol.asyncIterator: building an async iterable by hand`,
      paragraphs: [
        `An async iterable is an object that has a method keyed by Symbol.asyncIterator. Calling that method returns an async iterator, which is an object whose next() method returns a promise of { value, done }. for await...of calls the first method once, then awaits next() repeatedly until the result has done: true.`,
        `The only difference from the synchronous protocol is that next() returns a promise. That one change is what lets the producer take as long as it needs before answering. The consumer loop simply waits.`,
        `If the loop is left early by break, return or a throw, the loop calls the iterator's optional return() method, and awaits it. That is the hook for releasing connections, closing files and stopping timers.`,
      ],
      analogy: `A vending machine with a slow dispenser. You press the button for the next snack, and the machine says "working on it". Eventually the snack drops, or a light says the machine is empty. The button press is next(), and the waiting is the promise.`,
      code: `const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const ticker = {
  from: 3,
  [Symbol.asyncIterator]() {
    let current = this.from;
    return {
      async next() {
        await sleep(10);
        if (current > 0) return { value: 'tick ' + current--, done: false };
        return { value: undefined, done: true };
      },
    };
  },
};

async function main() {
  for await (const t of ticker) console.log(t);
}
main();`,
      output: `tick 3
tick 2
tick 1`,
      note: `The async next() could also be a plain function that returns a promise. An async function is just the shortest way to write that.`,
      mistakes: [
        `Putting the method under Symbol.iterator instead of Symbol.asyncIterator. The loop then treats the object as synchronous and does not wait for promises returned by next().`,
        `Returning the value directly from next() instead of a promise of the result object. for await tolerates it, but the contract says promise, and other consumers may break.`,
      ],
      subsections: [
        {
          heading: `2.1 Calling the protocol yourself`,
          paragraphs: [
            `Looking at the raw protocol makes the loop less mysterious. You get the iterator by calling the Symbol.asyncIterator method, then you await each next(). Each call returns a promise immediately, so you can see that the call itself is synchronous and only the result is delayed.`,
            `Manually stepping like this is useful in tests, and when you want to read just a header line from a stream and hand the rest to a loop.`,
          ],
          analogy: `A waiter who brings dishes one at a time on request. If you ask for the next dish, a ticket is given to you immediately. The dish itself arrives when the kitchen is ready.`,
          code: `const stream = {
  [Symbol.asyncIterator]() {
    let i = 0;
    return {
      next() {
        if (i < 2) return Promise.resolve({ value: 'chunk ' + ++i, done: false });
        return Promise.resolve({ value: undefined, done: true });
      },
    };
  },
};

async function main() {
  const iterator = stream[Symbol.asyncIterator]();
  const first = iterator.next();
  console.log(first instanceof Promise);
  console.log(await first);
  console.log(await iterator.next());
  console.log(await iterator.next());
}
main();`,
          output: `true
{ value: 'chunk 1', done: false }
{ value: 'chunk 2', done: false }
{ value: undefined, done: true }`,
          note: `Never call next() a second time before the first promise settled unless you know the iterator copes with it. Built-in async generators queue such calls, but hand-written iterators often do not.`,
        },
        {
          heading: `2.2 Cleaning up with return()`,
          paragraphs: [
            `If the loop body breaks, the loop asks the iterator to shut down by calling return(). A hand-written async iterable can implement it to close a socket or stop polling. Because return() is awaited, it can be asynchronous too.`,
            `This is why a well-behaved async iterator always has somewhere to put cleanup. A loop that breaks without it would leave the connection open until the program exits.`,
          ],
          analogy: `Leaving a phone call early: you say goodbye and hang up, which tells the other end to free the line. Without the hang-up, the line stays busy.`,
          code: `const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

class Feed {
  constructor(items) {
    this.items = items;
  }
  [Symbol.asyncIterator]() {
    let i = 0;
    const items = this.items;
    return {
      async next() {
        await sleep(5);
        if (i < items.length) return { value: items[i++], done: false };
        return { value: undefined, done: true };
      },
      async return() {
        console.log('connection closed');
        return { value: undefined, done: true };
      },
    };
  }
}

async function main() {
  for await (const post of new Feed(['alpha', 'beta', 'gamma'])) {
    console.log(post);
    if (post === 'beta') break;
  }
}
main();`,
          output: `alpha
beta
connection closed`,
          note: `return() runs on break, on a return from the enclosing function, and on an exception inside the loop body. It does not run when the iterator finishes by itself.`,
        },
      ],
    },
    {
      heading: `3. Async generators: async function*`,
      paragraphs: [
        `Writing an iterator by hand is verbose. An async generator is the shortcut: add async before function*, and you can use await and yield in the same body. Calling it returns an async generator object, which is already an async iterator and async iterable, so you can plug it straight into for await...of.`,
        `Each yield pauses the generator until the consumer asks for the next item. Each await inside it pauses the generator until the awaited thing is ready. The consumer sees only the yielded items, in order, with the waiting hidden inside next().`,
        `Behind the scenes, the engine keeps an internal queue of pending next() calls, so even if a consumer asks twice in a row without waiting, the generator handles the requests one at a time in order. That is the safe default you would otherwise have to code yourself.`,
      ],
      analogy: `A reporter filing stories from a slow-moving event. They wait for something to happen, file a story, and then go back to waiting. The editor reads the stories as they arrive, one by one, without needing to know how long each one took.`,
      code: `const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const catalog = [['Dune', 'Emma'], ['Ulysses', 'Beloved'], ['Middlemarch']];

async function fetchPage(n) {
  await sleep(10);
  return { items: catalog[n], next: n + 1 < catalog.length ? n + 1 : null };
}

async function* allBooks() {
  let page = 0;
  while (page !== null) {
    const response = await fetchPage(page);
    console.log('fetched page', page + 1);
    yield* response.items;
    page = response.next;
  }
}

async function main() {
  for await (const title of allBooks()) console.log('shelving', title);
}
main();`,
      output: `fetched page 1
shelving Dune
shelving Emma
fetched page 2
shelving Ulysses
shelving Beloved
fetched page 3
shelving Middlemarch`,
      note: `Notice that page 2 is only fetched after the consumer finished with page 1. The generator does nothing between yields unless it is asked.`,
      mistakes: [
        `Forgetting the async keyword and using await inside a plain function*. That is a syntax error, because await needs an async function.`,
        `Using yield on a promise and expecting the consumer to receive a promise. In an async generator, yield awaits its operand, so consumers get the resolved value.`,
        `Fetching everything first and then yielding items. That defeats the point, because the first item is delayed until all pages have been downloaded.`,
      ],
      subsections: [
        {
          heading: `3.1 Manual stepping and the AsyncGenerator type`,
          paragraphs: [
            `An async generator object responds to next() with a promise. The values it passes along are the same { value, done } pairs as in sync generators, only wrapped in promises. Its internal tag is AsyncGenerator, and it has a Symbol.asyncIterator method returning itself.`,
            `Just as with sync generators, a finished async generator cannot be restarted. Call the function again to get a fresh one.`,
          ],
          analogy: `A kitchen pass window. Each time the waiter taps the bell, the kitchen eventually puts a plate in the window. When the kitchen closes, the bell just dings with no plate.`,
          code: `const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function* poll(label, times) {
  for (let i = 1; i <= times; i++) {
    await sleep(5);
    yield label + ' #' + i;
  }
}

async function main() {
  const gen = poll('status', 2);
  console.log(await gen.next());
  console.log(await gen.next());
  console.log(await gen.next());
  console.log(Object.prototype.toString.call(gen), typeof gen[Symbol.asyncIterator]);
}
main();`,
          output: `{ value: 'status #1', done: false }
{ value: 'status #2', done: false }
{ value: undefined, done: true }
[object AsyncGenerator] function`,
          note: `You can also call gen.return() and gen.throw() just as with sync generators. They return promises.`,
        },
        {
          heading: `3.2 Breaking early and finally`,
          paragraphs: [
            `Because the loop calls return() on a break, an async generator's finally block runs. That is where you close the connection, release the lock, or clear the interval, and it will still run if the consumer stopped before the end.`,
            `If your finally block itself awaits something, the loop waits for it before it moves on to the code after the loop. That is usually what you want.`,
          ],
          analogy: `Walking out of a swimming pool: the lifeguard checks you have left the water and logs it. It does not matter whether you finished your laps or just got cold.`,
          code: `const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function* download(files) {
  console.log('opening connection');
  try {
    for (const file of files) {
      await sleep(5);
      yield file;
    }
  } finally {
    console.log('closing connection');
  }
}

async function main() {
  for await (const file of download(['a.zip', 'b.zip', 'c.zip'])) {
    console.log('got', file);
    if (file === 'b.zip') break;
  }
  console.log('loop finished');
}
main();`,
          output: `opening connection
got a.zip
got b.zip
closing connection
loop finished`,
          note: `The connection opens on the first next(), not when you call download(). It never opens if you never start the loop.`,
        },
      ],
    },
    {
      heading: `4. Pipelines and transformations`,
      paragraphs: [
        `Async generators compose the same way sync ones do. A function that takes an async iterable and returns an async generator can be chained with others. Each stage pulls from the previous one using for await, transforms or filters, and yields onward. Nothing runs until the final consumer starts the loop, and each item flows through the whole pipeline before the next one is requested.`,
        `That one-at-a-time flow has a memory advantage. A pipeline that reads a million rows only ever holds a handful in memory. It also has a speed tradeoff: the stages run in sequence for each item, so a slow stage slows the whole line.`,
        `Because for await accepts plain iterables as well, your helper functions work for arrays and generators too. A single map or filter helper can serve both worlds.`,
      ],
      analogy: `A car wash tunnel: each car enters the washing stage, then the rinse, then the dryer. Nobody washes a hundred cars before starting to dry the first one.`,
      code: `const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function* sensor() {
  let n = 0;
  while (true) {
    await sleep(2);
    yield 15 + (n++ % 4);
  }
}
async function* map(source, fn) {
  for await (const item of source) yield fn(item);
}
async function* filter(source, keep) {
  for await (const item of source) if (keep(item)) yield item;
}
async function* take(source, count) {
  if (count <= 0) return;
  let seen = 0;
  for await (const item of source) {
    yield item;
    if (++seen >= count) return;
  }
}

async function main() {
  const warm = filter(sensor(), (c) => c >= 17);
  const fahrenheit = map(warm, (c) => (c * 9) / 5 + 32);
  const results = [];
  for await (const f of take(fahrenheit, 3)) results.push(f);
  console.log(results);
}
main();`,
      output: `[ 62.6, 64.4, 62.6 ]`,
      note: `The sensor never stops by itself. take returns after three items, which makes for await close each upstream generator in turn.`,
      mistakes: [
        `Using a normal function* for a stage and a for await inside it. await only works inside async functions, so the stage must be async function*.`,
        `Chaining helpers on an endless source without take or a break. The loop never ends.`,
      ],
      subsections: [
        {
          heading: `4.1 Collecting an async iterable into an array`,
          paragraphs: [
            `There is no built-in toArray for async iterables in every environment, so most code carries a small helper. It loops with for await and pushes each item into an array. It is useful in tests and for small, finite sources.`,
            `Do not use it on large streams. Collecting everything into memory throws away the benefit of streaming.`,
          ],
          analogy: `Emptying a conveyor belt into a single box at the end. Fine for a few items, a bad idea for the whole day's production.`,
          code: `async function toArray(source) {
  const all = [];
  for await (const item of source) all.push(item);
  return all;
}

async function* numbers() {
  yield 1;
  yield 2;
  yield 3;
}

async function main() {
  console.log(await toArray(numbers()));
  console.log(await toArray([4, Promise.resolve(5)]));
}
main();`,
          output: `[ 1, 2, 3 ]
[ 4, 5 ]`,
          note: `Newer runtimes are adding Array.fromAsync for exactly this purpose. Check your target environment before relying on it.`,
        },
        {
          heading: `4.2 Sequential loops versus parallel work`,
          paragraphs: [
            `for await processes one item at a time. If each item's work is slow and independent, that is a bottleneck. Promise.all, which starts everything at once, is faster, but loads the server, API or disk with all the requests at the same moment.`,
            `The middle path is to limit concurrency to a few at a time, which usually means a small worker pool or a library. The point is to choose on purpose. Sequential is simple and gentle, parallel is fast and hungry.`,
          ],
          analogy: `One cashier serving a queue versus three cashiers. Three are faster, but only if the shop has three tills and the stockroom can keep up.`,
          code: `const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const download = async (name) => {
  await sleep(20);
  return name;
};

async function main() {
  const names = ['a', 'b', 'c'];

  let start = Date.now();
  for (const name of names) await download(name);
  const sequential = Date.now() - start;

  start = Date.now();
  await Promise.all(names.map(download));
  const parallel = Date.now() - start;

  console.log('sequential took ~60ms:', sequential >= 55);
  console.log('parallel took ~20ms:', parallel < 45);
}
main();`,
          output: `sequential took ~60ms: true
parallel took ~20ms: true`,
          note: `The checks use ranges because timers are never exact. Do not assert exact milliseconds in real tests.`,
        },
      ],
    },
    {
      heading: `5. Event streams, buffering and failure`,
      paragraphs: [
        `Events are push-based: something happens, and your callback fires. Async iteration is pull-based: the loop asks for the next item. Bridging them needs a buffer in the middle. The producer pushes values into a queue. The consumer's next() takes from the queue, or waits if it is empty. Node has this built in for event emitters through events.on, which returns an async iterable of event arguments.`,
        `Buffers raise the question of what to do when the producer is faster than the consumer. The queue grows without limit unless you decide otherwise. Real systems either cap the buffer and drop or block, or slow the producer down. That feedback is called backpressure, and it is the main reason Node streams exist.`,
        `Failure works naturally with for await. If the async generator throws, the error is raised at the loop, and the same try...catch you already know handles it. Timeouts are a little more work: you race the next() promise against a timer, and give up on the source if the timer wins.`,
      ],
      analogy: `A mailbox at the end of a driveway: the postal service drops letters whenever it likes, and you collect them when you walk out. The mailbox is the buffer. If nobody empties it for a week, it overflows, which is what unbounded queues do to memory.`,
      code: `const { EventEmitter, on } = require('node:events');

async function main() {
  const bus = new EventEmitter();
  const stop = new AbortController();

  setTimeout(() => {
    bus.emit('order', 'order #1');
    bus.emit('order', 'order #2');
    bus.emit('done');
  }, 10);
  bus.once('done', () => stop.abort());

  try {
    for await (const [order] of on(bus, 'order', { signal: stop.signal })) {
      console.log(order);
    }
  } catch (err) {
    console.log(err.name);
  }
}
main();`,
      output: `order #1
order #2
AbortError`,
      note: `This snippet needs Node (the events module). The AbortError is how events.on signals that you cancelled it, so catching it is the normal way to leave the loop.`,
      mistakes: [
        `Forgetting that events.on never ends by itself. Without a signal or a break, the loop waits forever for events that may never come.`,
        `Letting a buffer grow without limit when the consumer is slower than the producer. Memory climbs until the process dies.`,
      ],
      subsections: [
        {
          heading: `5.1 A queue that turns pushes into a stream`,
          paragraphs: [
            `You can write the bridge yourself in about twenty lines. Keep an array as the buffer and a wake-up function for when the consumer is waiting. The producer pushes and wakes the consumer. The async generator yields from the buffer, and when it is empty it awaits a promise that the next push resolves.`,
            `Do not forget a way to close the stream, or the loop never ends. The close flag lets the generator return when the buffer drains.`,
          ],
          analogy: `A restaurant pass: cooks put plates there when they are ready, and a waiter takes them when free. If there are no plates, the waiter stands by. When the kitchen shuts, they go home.`,
          code: `function createQueueStream() {
  const buffer = [];
  let wake = null;
  let closed = false;
  return {
    push(value) {
      buffer.push(value);
      wake?.();
      wake = null;
    },
    close() {
      closed = true;
      wake?.();
      wake = null;
    },
    async *[Symbol.asyncIterator]() {
      while (true) {
        if (buffer.length > 0) {
          yield buffer.shift();
          continue;
        }
        if (closed) return;
        await new Promise((resolve) => { wake = resolve; });
      }
    },
  };
}

async function main() {
  const chat = createQueueStream();
  chat.push('hi');
  chat.push('anyone here?');
  setTimeout(() => { chat.push('yes!'); chat.close(); }, 15);
  for await (const message of chat) console.log('message:', message);
  console.log('chat closed');
}
main();`,
          output: `message: hi
message: anyone here?
message: yes!
chat closed`,
          note: `This version supports one consumer. With several consumers sharing the same queue you would need a list of waiting resolvers.`,
        },
        {
          heading: `5.2 Errors and timeouts`,
          paragraphs: [
            `A throw inside an async generator rejects the pending next() promise, which for await rethrows at the loop. After a throw the generator is finished. There is nothing to resume.`,
            `For slow sources, wrap the iterator in a helper that races each next() against a timer. If the timer wins, call return() on the source so it can clean up, and throw your own error. Without that step, a stalled source would hold the loop forever.`,
          ],
          analogy: `Waiting for a friend who said they were on their way. After half an hour of no reply, you leave a note and go home. That is a timeout.`,
          code: `const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function* flaky() {
  yield 'row 1';
  await sleep(5);
  throw new Error('stream reset');
}
async function* slow() {
  yield 'a';
  await sleep(200);
  yield 'b';
}
async function* withTimeout(source, ms) {
  const iterator = source[Symbol.asyncIterator]();
  while (true) {
    const winner = await Promise.race([iterator.next(), sleep(ms).then(() => 'timeout')]);
    if (winner === 'timeout') {
      await iterator.return?.();
      throw new Error('no data for ' + ms + 'ms');
    }
    if (winner.done) return;
    yield winner.value;
  }
}

async function main() {
  try {
    for await (const row of flaky()) console.log(row);
  } catch (err) {
    console.log('caught:', err.message);
  }
  try {
    for await (const value of withTimeout(slow(), 30)) console.log(value);
  } catch (err) {
    console.log(err.message);
  }
}
main();`,
          output: `row 1
caught: stream reset
a
no data for 30ms`,
          note: `The pending next() of the stalled generator keeps running in the background after the timeout. Real code passes an AbortSignal down so the underlying work can really stop.`,
        },
      ],
    },
  ],
  challenge: `Write an async generator countPages(totalPages) that waits 10 ms per page and yields page numbers from 1 to totalPages. Then write consume(source, maxItems) that uses for await to collect at most maxItems values and returns them, breaking out of the loop early. Prove that the generator's finally block ran by logging inside it.`,
  solution: `const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function* countPages(totalPages) {
  try {
    for (let page = 1; page <= totalPages; page++) {
      await sleep(10);
      yield page;
    }
  } finally {
    console.log('countPages cleaned up');
  }
}

async function consume(source, maxItems) {
  const collected = [];
  for await (const value of source) {
    collected.push(value);
    if (collected.length >= maxItems) break;
  }
  return collected;
}

consume(countPages(10), 3).then((pages) => console.log(pages));`,
  miniProject: {
    title: `Paged order exporter with a live feed`,
    description: [
      `Simulate an order API that serves pages slowly. An async generator walks every page, a filter keeps only paid orders, and a take stage stops after five. A try...finally in the generator proves the connection closes even though not all pages were read.`,
      `The program combines for await, an async generator, a small pipeline and early exit with cleanup.`,
    ],
    code: `const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const pages = [
  [{ id: 1, paid: true }, { id: 2, paid: false }, { id: 3, paid: true }],
  [{ id: 4, paid: true }, { id: 5, paid: false }, { id: 6, paid: true }],
  [{ id: 7, paid: true }, { id: 8, paid: true }, { id: 9, paid: false }],
];

async function* orders() {
  console.log('connection open');
  try {
    for (let i = 0; i < pages.length; i++) {
      await sleep(10);
      console.log('page', i + 1, 'arrived');
      yield* pages[i];
    }
  } finally {
    console.log('connection closed');
  }
}

async function* onlyPaid(source) {
  for await (const order of source) if (order.paid) yield order;
}

async function* first(source, count) {
  let seen = 0;
  for await (const item of source) {
    yield item;
    if (++seen === count) return;
  }
}

async function main() {
  const ids = [];
  for await (const order of first(onlyPaid(orders()), 5)) ids.push(order.id);
  console.log('exported', ids);
}
main();`,
    output: `connection open
page 1 arrived
page 2 arrived
page 3 arrived
connection closed
exported [ 1, 3, 4, 6, 7 ]`,
  },
  commonMistakes: [
    `Using for await outside an async function or module, which fails with a syntax error.`,
    `Assuming for await runs items in parallel. It handles them strictly one at a time, in order.`,
    `Putting a cleanup call after the loop instead of in finally, so a break or an error skips it.`,
    `Calling an async generator function and awaiting the result as if it were a promise. You get a generator object, not data.`,
    `Using an unbounded queue between a fast producer and a slow consumer, which eventually exhausts memory.`,
    `Forgetting a stop condition on an endless async source, so the loop waits forever.`,
    `Loading all the pages into an array first and then yielding, which destroys the streaming advantage.`,
    `Expecting a timeout to cancel the underlying work. Without an AbortSignal, the work keeps running.`,
  ],
  bestPractices: [
    `Use for await...of when items arrive over time, and plain loops with Promise.all when you just need many results at once.`,
    `Prefer async generators to hand-written async iterators. They handle queuing and state for you.`,
    `Put all resource cleanup in finally inside the generator so break, return and errors all trigger it.`,
    `Keep pipeline stages small and single-purpose, and compose them as functions that take and return async iterables.`,
    `Bound buffers and think about backpressure whenever you convert events into a stream.`,
    `Add timeouts and AbortSignals for sources that depend on the network.`,
    `Handle errors with a single try...catch around the loop unless you really need per-item recovery.`,
  ],
  summary: [
    `for await...of awaits each item, so promises in an iterable are unwrapped in order, and rejections are thrown at the loop.`,
    `An async iterable has Symbol.asyncIterator, which returns an iterator whose next() returns a promise of { value, done }.`,
    `The loop calls return() on early exit, which is the right place for cleanup in hand-written iterators.`,
    `async function* lets you await and yield in one body. Its consumers only see the yielded values.`,
    `finally in an async generator runs on break, return or error, making it the safest place for cleanup.`,
    `Pipelines of async generators process one item at a time with no big intermediate arrays.`,
    `Event sources need a buffer to become async iterables, and a bounded buffer or other backpressure strategy to stay safe.`,
    `Timeouts need an explicit race against the next() promise, and the source needs a way to cancel.`,
  ],
  reviewQuestions: [
    {
      question: `What is the difference between for...of and for await...of?`,
      answer: `for...of uses Symbol.iterator and takes each value as it is. for await...of uses Symbol.asyncIterator first, falling back to Symbol.iterator, and awaits each result before running the body. It can only be used in async functions or ES modules.`,
    },
    {
      question: `What does an async generator return when you call it?`,
      answer: `An async generator object. It has a next() method returning promises of { value, done } and a Symbol.asyncIterator method returning itself, so it can be used directly with for await...of.`,
    },
    {
      question: `In what order does this print?`,
      answer: `It prints 'slow' first and then 'fast'. for await handles items in array order, even though the second promise resolves sooner.`,
      code: `const wait = (ms, label) => new Promise((r) => setTimeout(() => r(label), ms));
(async () => {
  for await (const label of [wait(30, 'slow'), wait(5, 'fast')]) {
    console.log(label);
  }
})();`,
    },
    {
      question: `How do you make sure a connection is closed when the consumer breaks out of a for await loop?`,
      answer: `Put the cleanup in a finally block inside the async generator, or implement return() on a hand-written async iterator. The loop calls return() on break, and the generator runs its finally block.`,
    },
    {
      question: `Why might you need backpressure when turning events into an async iterable?`,
      answer: `Events can arrive faster than the loop processes them. A buffer between them grows without limit, which eventually uses all memory. Backpressure means limiting or slowing the producer, or dropping items, so the buffer stays bounded.`,
    },
  ],
  faq: [
    {
      question: `Can I use for await...of at the top level?`,
      answer: `Yes in ES modules, where top-level await is allowed. In a classic script or CommonJS file you need to wrap it in an async function.`,
      code: `async function main() {
  for await (const n of [1, Promise.resolve(2)]) console.log(n);
}
main();`,
    },
    {
      question: `How do I loop over paginated API results in JavaScript?`,
      answer: `Write an async generator that fetches one page, yields each item, then follows the next-page token until there is none. Consumers use for await...of and never see the paging logic.`,
    },
    {
      question: `Is for await...of sequential or parallel?`,
      answer: `Sequential. It takes one item, runs the body, and only then asks for the next. For parallel work, start the promises first and use Promise.all or a concurrency limiter.`,
    },
    {
      question: `What is the difference between Symbol.iterator and Symbol.asyncIterator?`,
      answer: `Symbol.iterator returns an iterator whose next() gives results immediately. Symbol.asyncIterator returns one whose next() returns a promise of the result, so the producer can take time between items.`,
    },
  ],
  furtherReading: [
    { label: `MDN: for await...of`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/for-await...of` },
    { label: `MDN: async function*`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/async_function*` },
    { label: `MDN: Iteration protocols`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Iteration_protocols` },
    { label: `Node.js documentation: events.on`, url: `https://nodejs.org/api/events.html` },
  ],
  related: [
    { label: `Generators`, path: `/javascript/v1/advanced-iteration/generators` },
    { label: `Async/await`, path: `/javascript/v1/promises/async-await` },
    { label: `Promise`, path: `/javascript/v1/promises/promise` },
  ],
};

export const errorsIterationLessons: Record<string, JavaScriptLesson> = {
  'error-handling': errorHandlingOverview,
  'try-catch': tryCatchLesson,
  'extending-error': extendingErrorLesson,
  'advanced-iteration': advancedIterationOverview,
  'generators': generatorsLesson,
  'async-iteration': asyncIterationLesson,
};
