import { JavaScriptLesson } from '../fundamentals-lesson/fundamentals-lesson.interface';

export const promisesCoreLessons: Record<string, JavaScriptLesson> = {
  promises: {
    title: `JavaScript Promises and async/await: Module Overview`,
    subtitle: `A map of the module that teaches you to write code that waits without freezing the page.`,
    introduction: [
      `Almost everything interesting in a JavaScript program involves waiting. A request goes to a server and the answer comes back in a few hundred milliseconds. A file is read from disk. A user clicks a button some time after the page loaded. JavaScript promises and async/await are the tools the language gives you to describe that waiting in code that still reads from top to bottom.`,
      `This module starts with the oldest technique, the callback, and walks forward to the syntax most teams write today. Each lesson solves a problem the previous one left open, so the order matters. Read this page first to see the whole route, then move through the lessons in sequence.`
    ],
    sections: [
      {
        heading: `1. What the module is about`,
        paragraphs: [
          `JavaScript runs your code on a single thread. While one piece of code is running, nothing else on that thread can run, which includes painting the screen and reacting to clicks in a browser, or answering other requests in Node.js. If a network call simply blocked until the reply arrived, the whole page would freeze for that time. So the language and its host environments take a different approach: you start the slow work, hand over a plan for what to do when it finishes, and carry on.`,
          `That plan has taken three main shapes over the years. First came callbacks, plain functions that the environment calls later. Then came promises, objects that stand for a result that is not ready yet. Finally came async and await, a syntax that lets you write promise-based code as if it were ordinary sequential code. They are not rivals. Async functions are built on promises, and promises exist largely because callbacks became painful at scale.`,
        ],
        analogy: `Think of a coffee shop. You order, get a numbered ticket, and step aside. The barista keeps taking orders from other people while your drink is made, and your number is called when it is ready. You never stood at the till waiting, and the till never stopped working. The ticket is the promise.`,
        code: `console.log("1. order placed");
setTimeout(() => console.log("4. payment confirmed (timer)"), 10);
Promise.resolve().then(() => console.log("3. stock checked (promise)"));
console.log("2. receipt printed");`,
        output: `The lines print in the order 1, 2, 3, 4. The two plain console.log calls run first, then the promise reaction, and the timer fires last. Understanding why is the goal of this module.`,
        note: `Do not assume that code which appears earlier in the file always runs earlier. Asynchronous callbacks are queued and run after the current script finishes.`
      },
      {
        heading: `2. The roadmap, lesson by lesson`,
        paragraphs: [
          `Start with "Introduction: callbacks". It shows how asynchronous work was written before promises existed, introduces the error-first convention, and lets you feel the pyramid of nested functions that pushed the language toward something better. You need to have felt that pain to appreciate what comes next.`,
          `"Promise" introduces the object itself: the three states, the executor function, and the then, catch and finally methods. "Promises chaining" shows that every then call returns a new promise, which is what lets you line up steps one after another and also what causes the classic forgotten-return bug. "Error handling with promises" covers where to put catch, how errors travel down a chain, and what happens when nobody handles a rejection.`,
          `After these four core lessons the module continues with "Promise API", which gives you Promise.all, allSettled, race and any for running work in parallel. "Promisification" converts old callback functions into promise-returning ones. "Microtasks" explains the queue behind the ordering you saw in the example above. "Async/await" finishes the route with the syntax you will write every day, and it will make much more sense once the earlier pieces are in your head.`
        ],
        analogy: `A driving course does not begin on the motorway. You learn the pedals, then steering, then junctions, and only then merge into fast traffic. The lessons here are ordered the same way, with each one adding a single new skill on top of the last.`,
      },
      {
        heading: `3. Why it matters`,
        paragraphs: [
          `Every web application you will build talks to a server, and every Node.js service talks to a database, a file system or another service. All of that is asynchronous. The frameworks you will use later, including Angular, Express, NestJS and Sequelize, return promises or observables from nearly every interesting call. If you misunderstand asynchronous flow, the bugs you create are the hard kind: data that is sometimes missing, requests that run twice, errors that vanish without a trace.`,
        ],
        analogy: `A restaurant kitchen that cooks one dish at a time to completion is slow for everyone. A kitchen that starts the soup, then chops vegetables while it simmers, serves faster with the same staff. Writing asynchronous code well is about being the second kitchen without burning anything.`,
      },
      {
        heading: `4. How to get the most from these lessons`,
        paragraphs: [
          `Type the examples instead of pasting them, and change them. Make a delay longer, make a function fail, remove a return statement, and watch what the output does. Asynchronous behaviour is much easier to understand when you have been surprised by it a few times on your own.`,
          `Before you run an example, write down the order you expect the lines to print. Then run it. Every mismatch between your prediction and the real result is a gap worth closing, and the explanation is usually in the lesson you just read. Keep a small scratch file open for this.`,
        ],
        analogy: `Learning to cook from a recipe book works best if you cook, taste and adjust. Reading about salt will not teach you how much to add. Running code, breaking it and fixing it is the equivalent of tasting.`,
      }
    ],
    challenge: `Predict, without running it, the order in which these four lines print, then run the code to check yourself: a console.log at the top, a setTimeout with a delay of 0, a promise callback created with Promise.resolve().then, and a console.log at the bottom.`,
    solution: `console.log("top");
setTimeout(() => console.log("timer"), 0);
Promise.resolve().then(() => console.log("promise"));
console.log("bottom");
// top
// bottom
// promise
// timer`,
    summary: [
      `JavaScript is single-threaded, so slow work must be started and finished later instead of being waited for in place.`,
      `Callbacks, promises and async/await are three layers of the same idea, each built to fix the weaknesses of the one before.`,
      `Code in a callback or a promise reaction runs after the current script finishes, never in the middle of it.`,
      `The module goes from callbacks to the Promise object, chaining, error handling, the Promise API, promisification, microtasks and async/await.`,
      `Predicting output order before running code is the fastest way to find gaps in your understanding.`
    ],
    reviewQuestions: [
      {
        question: `Why can JavaScript not simply wait for a network response before moving to the next line?`,
        answer: `It runs your code on one thread. Blocking that thread would stop rendering and event handling in a browser, and stop other requests in Node.js. So the call is started, the engine continues, and the result is delivered later through a callback or a promise.`
      },
      {
        question: `What is the relationship between promises and async/await?`,
        answer: `An async function always returns a promise, and await pauses that function until a promise settles. The syntax is a more readable way of writing promise chains, not a separate mechanism.`
      },
      {
        question: `In what order do synchronous code, promise reactions and timers run?`,
        answer: `Synchronous code finishes first, then queued promise reactions (microtasks), then timer callbacks (macrotasks), even if the timer delay is zero.`,
        code: `setTimeout(() => console.log("timer"), 0);
Promise.resolve().then(() => console.log("promise"));
console.log("sync");
// sync, promise, timer`
      }
    ],
    faq: [
      {
        question: `Should I learn callbacks if everyone uses async/await now?`,
        answer: `Yes, briefly. Many Node.js APIs, DOM events and older libraries still use callbacks, and promises are explained in terms of what they fix. An hour spent understanding callbacks saves days of confusion later.`
      },
      {
        question: `Is asynchronous code the same as multithreaded code?`,
        answer: `No. Your JavaScript still runs on one thread. The waiting (network, disk, timers) is handled by the environment outside your code, and your callbacks are run one at a time when results arrive. Worker threads are a separate feature for real parallel computation.`
      },
      {
        question: `Which lesson should I read first if I am short on time?`,
        answer: `Read Promise and Promises chaining first, then Async/await. Come back to callbacks, error handling and microtasks when you meet a bug that needs them.`
      }
    ],
    furtherReading: [
      { label: `MDN: Using promises`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Using_promises` },
      { label: `MDN: Asynchronous JavaScript`, url: `https://developer.mozilla.org/en-US/docs/Learn/JavaScript/Asynchronous` },
      { label: `MDN: Promise reference`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise` },
      { label: `ECMAScript specification: Promise objects`, url: `https://tc39.es/ecma262/` }
    ],
    related: [
      { label: `Introduction: callbacks`, path: `/javascript/v1/promises/callbacks` },
      { label: `Promise`, path: `/javascript/v1/promises/promise` },
      { label: `Promises chaining`, path: `/javascript/v1/promises/promises-chaining` },
      { label: `Async/await`, path: `/javascript/v1/promises/async-await` }
    ],
    metaTitle: `JavaScript Promises and async/await Overview | Learnbyte`,
    metaDescription: `Start here for JavaScript promises and async/await: a clear roadmap from callbacks to chaining, error handling, the Promise API and async functions.`,
    keywords: [`javascript promises`, `async await`, `javascript callbacks`, `asynchronous javascript`, `promise chaining`, `event loop`],
    level: `intermediate`,
    readTime: 6
  },
  callbacks: {
    title: `JavaScript Callbacks: Asynchronous Code, Error-First Style and the Pyramid of Doom`,
    subtitle: `See how JavaScript callbacks work, why asynchronous results cannot be returned, and where the pattern starts to hurt.`,
    introduction: [
      `A JavaScript callback is a function you hand to some other code so that it can be called later. That sounds trivial until the "later" part involves a timer, a disk read or a network request. At that point the function that started the work has already returned, and the only way to get the result back into your program is through the function you passed in.`,
      `Callbacks were the original answer to waiting in JavaScript, and they are still everywhere: DOM events, Node.js file APIs, timers and plenty of older libraries. They work fine for one step. The trouble starts when step two depends on step one, then step three depends on step two, and each can fail. This lesson shows the pattern from the basics, the conventions Node.js settled on, and the exact places where it becomes painful, so the lesson on promises has something to fix.`
    ],
    sections: [
      {
        heading: `1. What a callback is`,
        paragraphs: [
          `In JavaScript, functions are values. You can store them in variables, put them in arrays and pass them as arguments. A callback is simply a function passed as an argument with the expectation that the receiving code will call it at the right moment. The name describes the relationship: you ask the other code to call you back.`,
          `Callbacks come in two flavours, and mixing them up causes a lot of confusion. A synchronous callback runs immediately, inside the function you passed it to, before that function returns. Array methods like forEach and map work this way. An asynchronous callback is stored and run later, after the current piece of code has finished. Timers, events and I/O work this way.`,
          `Internally, the engine keeps asynchronous callbacks in a queue. When the call stack becomes empty, the event loop takes the next ready callback from the queue and runs it to completion. Nothing interrupts a running callback, which is why a slow callback freezes everything else on the page.`
        ],
        analogy: `You leave your phone number at a repair shop and go home. The shop calls you when the laptop is fixed. You did not stand at the counter for three days, and the shop did not need to know what you would do when you picked up the phone.`,
        code: `console.log("A: library opens");
setTimeout(() => console.log("C: bell rings, timer callback runs"), 0);
console.log("B: staff arrives");`,
        output: `A: library opens
B: staff arrives
C: bell rings, timer callback runs`,
        diagram: `call stack            queue of ready callbacks
-----------           ------------------------
main script  ----->   [ bell callback ]
(runs to the end first, then the event loop picks the next callback)`,
        note: `A timer delay of 0 does not mean "now". It means "as soon as the current script has finished and the timer is due".`,
        mistakes: [
          `Passing the result of calling a function instead of the function itself, for example setTimeout(sendReminder(), 1000). The call runs at once and setTimeout receives undefined, and newer Node versions throw TypeError [ERR_INVALID_ARG_TYPE]: The "callback" argument must be of type function.`,
          `Assuming an asynchronous callback will have run by the next line of code. It will not.`
        ],
        subsections: [
          {
            heading: `1.1 Synchronous callbacks`,
            paragraphs: [
              `A synchronous callback is the easiest to reason about. The function you wrote is called one or more times while the host function is still running, and everything has finished by the time the host function returns. You can see the results on the very next line.`,
              `They are a good way to separate "what to do for each item" from "how to walk the list". The caller supplies the decision, the callee supplies the loop.`
            ],
            analogy: `A teacher reads out each exam paper in turn and asks you to write pass or retake beside each name. She waits for your answer before moving to the next paper.`,
            code: `const marks = [72, 45, 88, 61];
function applyToEach(list, action) {
  for (const item of list) action(item);
}
applyToEach(marks, (mark) => console.log(mark >= 60 ? "pass" : "retake"));
console.log("done");`,
            output: `pass
retake
pass
pass
done`,
            note: `If the callback is called before the host function returns, it is synchronous, and a thrown error inside it can be caught with try/catch around the call.`
          },
          {
            heading: `1.2 Asynchronous callbacks`,
            paragraphs: [
              `An asynchronous callback is stored by the environment and run once the thing you are waiting for has happened. The function that scheduled it has long returned by then, so its local variables are only reachable through closures.`,
              `Order of completion is decided by the clock, not by the order in which you wrote the calls. Two timers with different delays will fire shortest first, regardless of which one you started first.`
            ],
            analogy: `You drop two parcels at a courier. The one going across town arrives before the one going to another country, even though you handed over the far one first.`,
            code: `function remindLater(name, delayMs, callback) {
  setTimeout(() => callback(\`Return "\${name}" to the desk\`), delayMs);
}
remindLater("Dune", 30, (msg) => console.log(msg));
remindLater("Emma", 10, (msg) => console.log(msg));
console.log("Reminders scheduled");`,
            output: `Reminders scheduled
Return "Emma" to the desk
Return "Dune" to the desk`,
            note: `Closures are what let the callback remember name and delayMs after remindLater has returned.`
          }
        ]
      },
      {
        heading: `2. Simulating slow work with setTimeout`,
        paragraphs: [
          `You do not need a real server to practise asynchronous code. A setTimeout call stands in for anything slow: a file read, a database query, an HTTP request. The function you write looks like the real thing from the outside, takes its input, does nothing for a while and then calls back with data.`,
          `This is the pattern almost every callback-based API follows: the last parameter is a function, and the function does its work later and calls that last parameter when it is done. Node.js file functions, for example, work exactly like this, with the file system doing the waiting instead of a timer.`,
          `A fake implementation is also useful for tests and demos because you control the delay and the data. Later lessons reuse these helpers, so the examples remain short and focused on control flow.`
        ],
        analogy: `A driving instructor uses a simulator before putting a learner on a real road. The controls feel familiar, but nothing can go badly wrong, and you can replay the tricky bit as often as you like.`,
        code: `const fakeDisk = { "settings.json": '{"theme":"dark","pageSize":20}' };

function readFileLater(path, onText) {
  setTimeout(() => onText(fakeDisk[path]), 20);
}

console.log("requesting file");
readFileLater("settings.json", (text) => {
  const settings = JSON.parse(text);
  console.log("page size is", settings.pageSize);
});
console.log("request sent, doing other work");`,
        output: `requesting file
request sent, doing other work
page size is 20`,
        note: `Keep simulated delays distinct (10, 20, 30 ms) when the order matters. Two timers with the same delay run in the order they were created, but that is easy to forget.`,
        mistakes: [
          `Using a very short random delay and then writing a test that depends on the order. The result changes from run to run.`,
          `Forgetting the delay argument. setTimeout(fn) behaves like a delay of 0, which hides ordering bugs.`
        ],
        subsections: [
          {
            heading: `2.1 Return values do not cross the asynchronous boundary`,
            paragraphs: [
              `Beginners nearly always try to return the answer from the function that started the work. It cannot work. The outer function finishes immediately, returning undefined, and the inner callback runs much later, with nowhere for its return value to go.`,
              `The fix is not a trick. You pass the code that needs the answer into the function, and it is called from inside the callback.`
            ],
            analogy: `You ask a colleague to find the meeting room booking and walk away holding nothing. Their answer arrives later, and it goes to whoever left a note saying where to deliver it.`,
            code: `// Wrong way: the return belongs to the timer callback, not getTemperature
function getTemperatureWrong(city) {
  setTimeout(() => { return 21; }, 10);
}
console.log(getTemperatureWrong("Oslo"));

// Right way: pass in what should happen with the answer
function getTemperature(city, onReading) {
  setTimeout(() => onReading(21), 10);
}
getTemperature("Oslo", (degrees) => console.log(\`Oslo is \${degrees} C\`));`,
            output: `undefined
Oslo is 21 C`,
            note: `If you ever see "undefined" where data should be, check whether you are reading an asynchronous result too early.`
          },
          {
            heading: `2.2 Parallel calls finish in latency order`,
            paragraphs: [
              `When you start several asynchronous operations one after another without waiting, they all run at once. They will not report back in the order you started them, only in the order they finish. A slow request that started first will land last.`,
              `If your page needs the answers in a certain order, you must put them back in order yourself, for example by writing each result into an array slot using its index.`
            ],
            analogy: `Three people order at a food court at the same moment. The sandwich is ready first, the pizza next, and the curry last, regardless of who stood closest to the counter.`,
            code: `function fetchWeather(city, latencyMs, callback) {
  setTimeout(() => callback({ city, tempC: city.length * 3 }), latencyMs);
}
const arrivals = [];
fetchWeather("Lagos", 40, (data) => arrivals.push(data.city));
fetchWeather("Oslo", 10, (data) => arrivals.push(data.city));
fetchWeather("Kyoto", 25, (data) => arrivals.push(data.city));
setTimeout(() => console.log("arrival order:", arrivals.join(", ")), 80);`,
            output: `arrival order: Oslo, Kyoto, Lagos`,
            note: `A fixed 80 ms wait to "be sure everything finished" is a hack. The later sections replace it with proper coordination.`
          }
        ]
      },
      {
        heading: `3. The error-first convention`,
        paragraphs: [
          `Asynchronous work can fail, and the failure happens long after your calling code has moved on. You cannot throw an error to the caller because the caller is no longer on the stack. So the error also has to travel through the callback.`,
          `Node.js standardised the shape: the first argument of the callback is the error, or null if everything went well, and the remaining arguments carry the result. People call this error-first or Node-style callbacks. Because every API follows the same rule, a single check at the top of your handler, if (err), becomes a habit.`,
          `When you write such a function yourself, three rules keep it predictable. Always pass an Error object, not a bare string. Call the callback exactly once. And call it asynchronously every time, even for errors you detect immediately, so callers never have to wonder whether the callback might run before the function returns.`
        ],
        analogy: `A delivery slip has two boxes: "problem" and "contents". The courier always fills in the first box, either with a note or with "none", before anyone opens the parcel.`,
        code: `const fakeDisk = { "notes.txt": "buy milk" };

function readFileLater(path, callback) {
  setTimeout(() => {
    if (!(path in fakeDisk)) {
      callback(new Error(\`ENOENT: no such file or directory, open '\${path}'\`));
      return;
    }
    callback(null, fakeDisk[path]);
  }, 10);
}

readFileLater("notes.txt", (err, text) => console.log(err ? err.message : text));
readFileLater("missing.txt", (err, text) => console.log(err ? err.message : text));`,
        output: `buy milk
ENOENT: no such file or directory, open 'missing.txt'`,
        note: `The null in callback(null, value) is not decoration. It lets handlers write if (err) without checking what kind of value is in the first slot.`,
        mistakes: [
          `Wrapping the call in try/catch and expecting it to catch a failure reported later. By then the try block has finished, and a throw inside a timer callback ends up as an uncaught exception that can terminate a Node process.`,
          `Ignoring the err argument altogether and reading the data, which then fails with TypeError: Cannot read properties of undefined (reading 'length').`
        ],
        subsections: [
          {
            heading: `3.1 Writing an error-first function`,
            paragraphs: [
              `Validate input first, then do the slow part. Both kinds of failure, bad arguments and failed work, go to the same callback so the caller needs only one error path.`,
              `Return after calling the callback with an error. The return keeps the success path from running afterwards, and it is the single most commonly forgotten line in callback code.`
            ],
            analogy: `A bank teller checks your ID before counting out the cash. If the ID is wrong she says so and stops, instead of counting the money and then saying so.`,
            code: `function withdraw(balance, amount, callback) {
  setTimeout(() => {
    if (!Number.isFinite(amount) || amount <= 0) {
      return callback(new RangeError("Amount must be a positive number"));
    }
    if (amount > balance) {
      return callback(new Error(\`Insufficient funds: balance \${balance}, requested \${amount}\`));
    }
    callback(null, balance - amount);
  }, 5);
}
const show = (err, left) => console.log(err ? err.message : \`left: \${left}\`);
withdraw(100, 30, show);
withdraw(100, 500, show);
withdraw(100, -5, show);`,
            output: `left: 70
Insufficient funds: balance 100, requested 500
Amount must be a positive number`,
            note: `Even the validation errors are reported from inside the timer, so the callback is never called synchronously for some inputs and asynchronously for others.`
          },
          {
            heading: `3.2 Calling the callback exactly once`,
            paragraphs: [
              `A callback that fires twice is a nasty bug. The customer is charged twice, the confirmation email goes out twice, or the program moves to the next step with half-finished data. It usually comes from a missing return after an error branch.`,
              `The program keeps running after the error callback is invoked, reaches the success line, and calls the callback again with a result that should never have existed.`
            ],
            analogy: `A receptionist tells a visitor "sorry, the room is booked" and then, a few seconds later, hands them the key anyway because she carried on with the next line of her checklist.`,
            code: `function checkSeatWrong(seat, callback) {
  setTimeout(() => {
    if (seat < 1) callback(new Error("Seat numbers start at 1")); // missing return
    callback(null, \`Seat \${seat} is free\`);
  }, 0);
}
function checkSeat(seat, callback) {
  setTimeout(() => {
    if (seat < 1) return callback(new Error("Seat numbers start at 1"));
    callback(null, \`Seat \${seat} is free\`);
  }, 0);
}
const print = (label) => (err, msg) => console.log(label, err ? err.message : msg);
checkSeatWrong(0, print("wrong:"));
checkSeat(0, print("right:"));`,
            output: `wrong: Seat numbers start at 1
wrong: Seat 0 is free
right: Seat numbers start at 1`,
            note: `Write return callback(...) as one statement for every early exit. It reads well and removes the whole class of bug.`
          }
        ]
      },
      {
        heading: `4. Sequencing steps and the pyramid of doom`,
        paragraphs: [
          `Real tasks have steps that depend on each other. You cannot charge a card before you know the item is in stock, and you cannot print a shipping label before you have a receipt. With callbacks, the only way to say "do B after A is finished" is to start B from inside A's callback.`,
          `Each dependent step goes one level deeper. The code drifts to the right with every step, and what you end up with is a triangle of indentation, with closing brackets stacked at the bottom. People call it the pyramid of doom or callback hell. The indentation itself is only a symptom. The real cost is that every level repeats its own error check, and the reader has to hold the whole nesting in their head to understand the flow.`,
          `Control flow also stops matching reading order. Variables from outer levels are in scope in inner ones, which is convenient but makes it hard to move a block somewhere else without breaking something.`
        ],
        analogy: `Imagine a recipe where each instruction is printed inside the previous one: "when the water boils, then (when the pasta is soft, then (when the sauce is hot, then (serve)))". Following it is possible, but you have to count brackets.`,
        diagram: `checkStock(...
  chargeCard(...
    scheduleShipping(...
      done      <- the happy path lives at the deepest indent`,
        code: `function checkStock(item, cb) { setTimeout(() => cb(null, { item, inStock: true }), 5); }
function chargeCard(item, cb) { setTimeout(() => cb(null, { item, receipt: "R-1001" }), 5); }
function scheduleShipping(receipt, cb) { setTimeout(() => cb(null, "ships tomorrow"), 5); }

checkStock("lamp", (err, stock) => {
  if (err) return console.log(err.message);
  chargeCard(stock.item, (err, payment) => {
    if (err) return console.log(err.message);
    scheduleShipping(payment.receipt, (err, eta) => {
      if (err) return console.log(err.message);
      console.log(\`lamp \${eta} (\${payment.receipt})\`);
    });
  });
});`,
        output: `lamp ships tomorrow (R-1001)`,
        note: `Three levels is already uncomfortable. Real order flows have six or seven steps plus logging and cleanup.`,
        mistakes: [
          `Reusing the name err at every level. Inside the deepest handler you might check the wrong one, and linters flag the shadowing.`,
          `Forgetting the return after the error check and letting the success path run with undefined data.`
        ],
        subsections: [
          {
            heading: `4.1 Flattening with named functions`,
            paragraphs: [
              `The cheapest cure is to stop writing the callbacks inline. Give each step a name and declare it at the top level of the module. The flow then reads as a list of small functions, each calling the next, and the indentation disappears.`,
              `You pay for this with some jumping around in the file. Named steps are easier to test and reuse, but you give up the ability to read the sequence in one visual block unless you also add a short comment on the entry point.`
            ],
            analogy: `Instead of one long run-on sentence, you write a numbered checklist, where each line names the next line.`,
            code: `function reserveSeat(show, next) { setTimeout(() => next(null, { show, seat: "C7" }), 5); }
function payTicket(booking, next) { setTimeout(() => next(null, { ...booking, paid: true }), 5); }
function emailTicket(booking, next) { setTimeout(() => next(null, \`ticket for \${booking.show}, seat \${booking.seat}\`), 5); }

function onReserved(err, booking) {
  if (err) return console.log("failed:", err.message);
  payTicket(booking, onPaid);
}
function onPaid(err, booking) {
  if (err) return console.log("failed:", err.message);
  emailTicket(booking, onEmailed);
}
function onEmailed(err, message) {
  console.log(err ? \`failed: \${err.message}\` : message);
}
reserveSeat("Hamlet", onReserved);`,
            output: `ticket for Hamlet, seat C7`,
            note: `Named functions fix the indentation but not the other problems: error checks are still repeated and the order is still implicit.`
          },
          {
            heading: `4.2 Running a list one item at a time`,
            paragraphs: [
              `Looping over a list with asynchronous work is harder than it looks. A plain for loop starts every operation at once, which is sometimes fine and sometimes not. If each upload must finish before the next one begins, you need a function that calls itself from inside the callback.`,
              `This recursive shape is another sign of callback strain: even a simple loop becomes an exercise in control flow.`
            ],
            analogy: `A single photocopier handles one document at a time. The next person steps up only after the previous stack has come out.`,
            code: `function uploadFile(name, callback) {
  setTimeout(() => callback(null, \`\${name} uploaded\`), 10);
}
function uploadInOrder(names, done) {
  const results = [];
  function next(index) {
    if (index === names.length) return done(null, results);
    uploadFile(names[index], (err, message) => {
      if (err) return done(err);
      results.push(message);
      next(index + 1);
    });
  }
  next(0);
}
uploadInOrder(["a.png", "b.png", "c.png"], (err, all) => console.log(all.join(" | ")));`,
            output: `a.png uploaded | b.png uploaded | c.png uploaded`,
            note: `Total time here is the sum of every upload. Starting them all at once would take only as long as the slowest one, at the cost of ordering and load.`
          }
        ]
      },
      {
        heading: `5. Why callbacks hurt at scale`,
        paragraphs: [
          `Nesting is the visible problem, but there are deeper ones. The first is inversion of control. When you pass a callback to a library, you hand it the right to decide when and how often your code runs. You are trusting it to call you once, with the right arguments, asynchronously, and to report errors in the agreed way. Your code cannot check any of that from the outside.`,
          `The second is that composition is manual. Running two things in parallel and waiting for both, retrying a failed step, or timing out after two seconds each needs custom counters, flags and recursion. Every team ends up writing its own helper functions for these jobs, and every helper has subtle bugs.`,
          `The third is error handling. Errors do not propagate automatically, so each callback has to check and forward them. Forget a single check and the failure is swallowed silently. This is the set of problems that promises were designed to remove, and the next lesson shows how they do it.`
        ],
        analogy: `Giving your house key to a stranger and trusting them to open the door only once, only at noon and only to the plumber is inversion of control. You may well be right about them, but you have no way to enforce it.`,
        code: `let attempts = 0;
function unstableApi(cb) {
  setTimeout(() => {
    attempts++;
    if (attempts < 3) cb(new Error(\`timeout on attempt \${attempts}\`));
    else cb(null, "payload");
  }, 5);
}
function retry(task, times, cb) {
  task((err, data) => {
    if (!err) return cb(null, data);
    if (times <= 1) return cb(err);
    console.log("retrying after:", err.message);
    retry(task, times - 1, cb);
  });
}
retry(unstableApi, 3, (err, data) => console.log(err ? \`gave up: \${err.message}\` : \`got \${data}\`));`,
        output: `retrying after: timeout on attempt 1
retrying after: timeout on attempt 2
got payload`,
        note: `The retry helper works, but you had to write it yourself, and it has already used recursion and manual counting for a very common need.`,
        mistakes: [
          `Trusting that a third-party function calls your callback only once. When it does not, you may repeat side effects such as charging a customer.`,
          `Letting an error disappear because one nested handler forgot to check err or to pass it up.`
        ],
        subsections: [
          {
            heading: `5.1 Inversion of control and the once wrapper`,
            paragraphs: [
              `You cannot change a misbehaving library, but you can protect your own side. A small wrapper that remembers whether the callback has already run makes repeated calls harmless.`,
              `This is defensive code you would rather not write. It shows the weakness of the pattern: the safety checks have to be added by the receiver of the callback, every time.`
            ],
            analogy: `A turnstile lets one ticket through and ignores the same ticket shown a second time, even if the person holding it insists.`,
            code: `function once(fn) {
  let called = false;
  return (...args) => {
    if (called) return;
    called = true;
    return fn(...args);
  };
}
function flakyGateway(amount, callback) {
  setTimeout(() => callback(null, \`charged \${amount}\`), 0);
  setTimeout(() => callback(null, \`charged \${amount}\`), 1);
}
flakyGateway(40, once((err, msg) => console.log(msg)));`,
            output: `charged 40`,
            note: `Without the wrapper the message prints twice, which in a real payment flow is a refund request waiting to happen.`
          },
          {
            heading: `5.2 Waiting for several callbacks`,
            paragraphs: [
              `Starting tasks in parallel is easy; knowing when they are all finished is not. The usual hand-rolled solution is a counter of tasks still pending, plus a flag so that only the first error is reported.`,
              `Results should be stored by index, not by arrival order, otherwise the output order depends on network speed. Every project ends up with some variation of this helper, and edge cases like an empty task list are easy to miss.`
            ],
            analogy: `A group dinner cannot be served until the last guest sits down. The host keeps a tally of who is still missing and rings the bell when the number reaches zero.`,
            code: `function loadAll(tasks, done) {
  const results = [];
  let remaining = tasks.length;
  let failed = false;
  tasks.forEach((task, i) => task((err, value) => {
    if (failed) return;
    if (err) { failed = true; return done(err); }
    results[i] = value;
    if (--remaining === 0) done(null, results);
  }));
}
const slow = (name, ms) => (cb) => setTimeout(() => cb(null, name), ms);
loadAll([slow("profile", 30), slow("orders", 10), slow("wishlist", 20)],
  (err, list) => console.log(JSON.stringify(list)));`,
            output: `["profile","orders","wishlist"]`,
            note: `Call loadAll with an empty array and done never fires, because nothing ever decrements the counter. Handle that case explicitly in real code.`
          }
        ]
      }
    ],
    challenge: `Write a function loadProfile(userId, callback) that simulates a 15 ms database lookup. It should call back with an error whose message is "User 7 not found" for any id that is not in a small fake users object, and with the user object otherwise. Then call it twice, once with a valid id and once with a missing one, and print either the name or the error message.`,
    solution: `const users = { 1: { name: "Asha" }, 2: { name: "Marco" } };

function loadProfile(userId, callback) {
  setTimeout(() => {
    const user = users[userId];
    if (!user) return callback(new Error(\`User \${userId} not found\`));
    callback(null, user);
  }, 15);
}

loadProfile(2, (err, user) => console.log(err ? err.message : user.name));
loadProfile(7, (err, user) => console.log(err ? err.message : user.name));
// Marco
// User 7 not found`,
    miniProject: {
      title: `Library desk: borrow a book in three dependent steps`,
      description: [
        `Build a small borrowing flow for a library. A member asks for a title. The desk must look the member up, check that the book is available, and then record the loan. Each step is a simulated asynchronous call, and each can fail.`,
        `Use error-first callbacks, name each step instead of nesting inline, and make sure the final callback is called exactly once whether the flow succeeds or fails.`
      ],
      code: `const members = { m1: { name: "Ines", fines: 0 }, m2: { name: "Tomas", fines: 12 } };
const shelf = { Dune: 1, Emma: 0 };

const later = (fn) => setTimeout(fn, 5);
function findMember(id, cb) {
  later(() => (members[id] ? cb(null, members[id]) : cb(new Error(\`Unknown member \${id}\`))));
}
function checkFines(member, cb) {
  later(() => (member.fines > 0 ? cb(new Error(\`\${member.name} owes \${member.fines} in fines\`)) : cb(null, member)));
}
function reserveCopy(title, member, cb) {
  later(() => (shelf[title] > 0 ? cb(null, \`\${member.name} borrowed \${title}\`) : cb(new Error(\`\${title} is out\`))));
}
function borrow(memberId, title, done) {
  findMember(memberId, (err, member) => {
    if (err) return done(err);
    checkFines(member, (err2, ok) => {
      if (err2) return done(err2);
      reserveCopy(title, ok, done);
    });
  });
}
const report = (label) => (err, msg) => console.log(label, err ? "ERROR " + err.message : msg);
borrow("m1", "Dune", report("1:"));
borrow("m2", "Dune", report("2:"));
borrow("m1", "Emma", report("3:"));
borrow("m9", "Dune", report("4:"));`,
      output: `The four flows run concurrently. Flow 4 fails after one step, flow 2 after two, and flows 1 and 3 after three, so the failures that stop early appear first.
4: ERROR Unknown member m9
2: ERROR Tomas owes 12 in fines
1: Ines borrowed Dune
3: ERROR Emma is out`
    },
    summary: [
      `A callback is a function passed to other code to be called later; it may run immediately (array methods) or after the current script ends (timers, I/O, events).`,
      `Asynchronous results cannot be returned. The code that needs the answer must be passed in and run from inside the callback.`,
      `In Node-style callbacks the first argument is the error or null, and the rest is the result. Call the callback once, and return after every error callback.`,
      `try/catch around a call cannot catch an error that is reported later through a callback.`,
      `Dependent steps nest deeper with every level, forming the pyramid of doom. Named functions flatten the shape but not the other problems.`,
      `Inversion of control, manual error forwarding and hand-written coordination code are the real reasons the pattern does not scale.`,
      `Parallel callbacks finish in latency order; store results by index if order matters.`
    ],
    reviewQuestions: [
      {
        question: `What is the difference between a synchronous and an asynchronous callback?`,
        answer: `A synchronous callback runs during the call that received it, so it has finished by the time that call returns (Array.prototype.map is an example). An asynchronous callback is queued and runs later, after the current code finishes and the event loop reaches it (setTimeout, event handlers, I/O).`
      },
      {
        question: `Why does this print undefined, and how do you fix it?`,
        answer: `The return statement is inside the timer callback, so it returns to the timer machinery, not to getLabel's caller. getLabel itself finishes immediately and returns nothing. Accept a callback parameter and call it with the value.`,
        code: `function getLabel() {
  setTimeout(() => "ready", 10);
}
console.log(getLabel()); // undefined`
      },
      {
        question: `What is the error-first callback convention?`,
        answer: `The callback receives the error as its first argument (null when there is none) and the result after it. Callers check the first argument before using the data. The function must call the callback once and pass real Error objects.`
      },
      {
        question: `What is inversion of control and why does it matter for callbacks?`,
        answer: `When you pass a callback to someone else's code, that code decides when, how often and with what arguments to call yours. You cannot verify its behaviour, so a bug on their side (calling twice, calling synchronously, never calling) becomes a bug in your program.`
      }
    ],
    faq: [
      {
        question: `Why is a JavaScript callback not returning a value?`,
        answer: `A callback runs later, after the function that scheduled it has already returned. Its return value goes back to the code that invoked it, such as the timer, not to your original caller. Use the value inside the callback or pass it on to another callback.`
      },
      {
        question: `How do I avoid callback hell in JavaScript?`,
        answer: `Name your callback functions and keep them at the top level, return early on errors, and split big flows into small functions. For anything with more than two or three dependent steps, promises or async/await are a better fit.`
      },
      {
        question: `Does try/catch work with asynchronous callbacks?`,
        answer: `Not across the asynchronous boundary. A try/catch only covers code that runs while the try block is on the call stack. An error thrown later inside a callback is outside it, so errors must be passed through the callback arguments or handled inside the callback.`
      },
      {
        question: `Are callbacks still used in modern JavaScript?`,
        answer: `Yes. Event listeners, timers, array methods and many Node.js APIs are callback-based. Modern code mostly wraps asynchronous callbacks in promises, but the underlying mechanism is the same.`
      }
    ],
    furtherReading: [
      { label: `MDN: Callback function`, url: `https://developer.mozilla.org/en-US/docs/Glossary/Callback_function` },
      { label: `MDN: Introducing asynchronous JavaScript`, url: `https://developer.mozilla.org/en-US/docs/Learn/JavaScript/Asynchronous/Introducing` },
      { label: `MDN: setTimeout`, url: `https://developer.mozilla.org/en-US/docs/Web/API/setTimeout` },
      { label: `Node.js docs: The Node.js Event Loop`, url: `https://nodejs.org/en/learn/asynchronous-work/event-loop-timers-and-nexttick` }
    ],
    prerequisites: [
      `You should be comfortable writing and calling functions, and know that functions can be stored in variables and passed as arguments.`,
      `A working knowledge of closures helps, since callbacks rely on them to remember variables.`,
      `You need a place to run code: a browser console or Node.js 18 or newer.`
    ],
    commonMistakes: [
      `Calling the function instead of passing it, as in setTimeout(run(), 100).`,
      `Trying to return an asynchronous result from the outer function.`,
      `Forgetting return after callback(err), which leads to the callback being called twice.`,
      `Throwing errors inside asynchronous callbacks and expecting an outer try/catch to catch them.`,
      `Mixing synchronous and asynchronous callback calls in the same function, so callers cannot predict ordering.`,
      `Starting independent tasks inside a for loop and then assuming results arrive in order.`,
      `Nesting more than two levels deep without extracting named functions.`
    ],
    bestPractices: [
      `Put the callback last and follow the error-first shape for any function that can fail.`,
      `Return immediately after calling the callback with an error.`,
      `Always call the callback asynchronously, even for early validation errors.`,
      `Pass Error objects with useful messages, not strings or error codes alone.`,
      `Name steps and keep them flat; avoid anonymous functions deeper than two levels.`,
      `Write a small helper for parallel waiting once and test it, instead of writing counters inline.`,
      `When a step list grows past three, move to promises.`
    ],
    related: [
      { label: `Promise`, path: `/javascript/v1/promises/promise` },
      { label: `Promisification`, path: `/javascript/v1/promises/promisification` },
      { label: `Variables and scope`, path: `/javascript/v1/fundamentals/variables` },
      { label: `Error handling with try/catch`, path: `/javascript/v1/error-handling/try-catch` }
    ],
    metaTitle: `JavaScript Callbacks Explained: Async Basics | Learnbyte`,
    metaDescription: `Learn how JavaScript callbacks work: asynchronous callbacks, the error-first convention, the pyramid of doom and why promises were needed. Runnable examples.`,
    keywords: [`javascript callbacks`, `asynchronous callbacks`, `error-first callback`, `callback hell`, `pyramid of doom`, `setTimeout callback`],
    level: `intermediate`,
    readTime: 18
  },
  promise: {
    title: `JavaScript Promise: States, Executor and then, catch, finally`,
    subtitle: `Learn what a JavaScript Promise really is, how it moves between states, and how to consume its result safely.`,
    introduction: [
      `A JavaScript Promise is an object that stands in for a value you do not have yet. You get it back immediately from a function that started slow work, and later it either holds the result or holds the reason the work failed. Instead of passing a callback into the function, you attach handlers to the object it returned.`,
      `That small change fixes a surprising number of callback problems. A promise settles once, handlers always run asynchronously, and failures travel along a defined path. This lesson takes the object apart: its three states, the executor function that creates one, the three consumer methods, and the timing rules that decide when your handlers run. The next lessons build chains and error handling on top of what you learn here.`
    ],
    sections: [
      {
        heading: `1. What a promise is`,
        paragraphs: [
          `A promise is a placeholder for the eventual outcome of an asynchronous operation. It is created in one of three ways you will meet in this lesson: with the Promise constructor, with the helpers Promise.resolve and Promise.reject, or as the return value of a function someone else wrote, such as fetch. Whoever creates it is the producer. Whoever attaches handlers to it is the consumer.`,
          `The producer and the consumer are separated on purpose. The producer holds the controls (resolve and reject) and the consumer only gets the read-only side (then, catch, finally). This means a consumer cannot accidentally settle somebody else's promise.`,
          `Internally a promise is a small state machine with a stored result and two lists of waiting handlers. When it settles, the engine schedules every waiting handler as a microtask. You never poll the promise; the engine calls you.`
        ],
        analogy: `A restaurant buzzer is a promise. You are handed it immediately and it does nothing for a while. When your food is ready it buzzes, or the kitchen tells you they ran out. Either way you were free to sit and read in the meantime.`,
        code: `const coffeeReady = new Promise((resolve) => {
  setTimeout(() => resolve("latte for table 4"), 20);
});
console.log(coffeeReady);
coffeeReady.then((order) => console.log("served:", order));`,
        output: `Promise { <pending> }
served: latte for table 4`,
        note: `Printing a promise shows its current state, not its eventual value. You always need then (or await) to read the value.`,
        mistakes: [
          `Treating the promise itself as the value, for example doing arithmetic on it and getting NaN, or concatenating it into a string and seeing "[object Promise]".`,
          `Creating a promise and never attaching any handler, which means any failure goes unnoticed.`
        ],
        subsections: [
          {
            heading: `1.1 Creating a promise with the constructor`,
            paragraphs: [
              `The Promise constructor takes one function, the executor. The engine calls it right away, synchronously, passing in two functions: resolve and reject. Your job inside the executor is to start the work and call one of them later.`,
              `Because the executor runs immediately, any synchronous code inside it happens before the constructor returns. Only the settling is allowed to happen later.`
            ],
            analogy: `When you sign up for a waiting list, the clerk writes your name down on the spot. Only the call back to you happens later.`,
            code: `console.log("before");
const p = new Promise((resolve) => {
  console.log("executor runs now");
  resolve(1);
});
console.log("after");`,
            output: `before
executor runs now
after`,
            note: `Expensive work inside an executor blocks everything, because the executor is not deferred in any way.`
          },
          {
            heading: `1.2 The three states`,
            paragraphs: [
              `Every promise is in exactly one state. It starts as pending. It can then become fulfilled with a value, or rejected with a reason, and after that it never changes again. Fulfilled and rejected together are called settled.`,
              `The spec uses the word resolved for something slightly different, which trips people up. A promise can be resolved to another promise and still be pending. For daily use, think of resolve as "make it succeed" and reject as "make it fail".`
            ],
            analogy: `A parcel in transit is pending. Once it is either delivered or returned to the sender, its status is final. A delivered parcel cannot later become undelivered.`,
            code: `const pending = new Promise(() => {});
const done = Promise.resolve(42);
const failed = Promise.reject(new Error("card declined"));
console.log(pending);
console.log(done);
failed.catch((err) => console.log("rejected:", err.message));`,
            output: `Promise { <pending> }
Promise { 42 }
rejected: card declined`,
            note: `You cannot read a promise's state synchronously in code. Only a console shows it, and only for debugging.`
          }
        ]
      },
      {
        heading: `2. The executor, resolve and reject`,
        paragraphs: [
          `The executor is where the producer works. It receives resolve and reject, usually starts something asynchronous, and calls one of them with the outcome. The convention is to pass an Error object to reject, exactly as you would throw one, so that stack traces and message handling work the same way.`,
          `A function that returns a promise should be a wrapper around the constructor, not a place where you expose resolve and reject to the outside. Return the promise, keep the controls inside.`,
          `The calls are one-way. You can pass a value to resolve, but you cannot read back what happened. If you need to know that the promise is already settled, you design for it with your own state, because the promise will not tell you.`
        ],
        analogy: `A ticket office has two stamps: "confirmed" and "refused". The clerk uses one of them once on your booking form and files it. They do not walk around stamping it again.`,
        code: `function reserveSeat(seat, taken) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (taken.includes(seat)) reject(new Error(\`Seat \${seat} is taken\`));
      else resolve(\`Seat \${seat} reserved\`);
    }, 10);
  });
}
reserveSeat("B2", ["A1"]).then(console.log);
reserveSeat("A1", ["A1"]).catch((err) => console.log(err.message));`,
        output: `Seat B2 reserved
Seat A1 is taken`,
        note: `Rejecting with a string works, but you lose the stack trace and instanceof checks. Use Error or a subclass.`,
        mistakes: [
          `Calling resolve with a value and then continuing to run code below it, assuming the function stopped. Write return resolve(value) when later lines should not run.`,
          `Using the constructor around a function that already returns a promise. That is wrapping a promise in a promise for no gain.`
        ],
        subsections: [
          {
            heading: `2.1 A promise settles only once`,
            paragraphs: [
              `Calls to resolve or reject after the first one are silently ignored. No error is thrown, nothing is logged. The first call wins.`,
              `This is a feature: a promise gives consumers the guarantee that they see exactly one outcome. It also means that a bug in the producer, such as a second call, does not leak into the consumer.`
            ],
            analogy: `In a race, the first runner over the line sets the winner. Whoever crosses the line later changes nothing in the results table.`,
            code: `const gate = new Promise((resolve, reject) => {
  resolve("first");
  resolve("second");
  reject(new Error("too late"));
  console.log("executor finished");
});
gate.then((value) => console.log("value:", value));`,
            output: `executor finished
value: first`,
            note: `The silence cuts both ways: a second resolve you did not intend is also swallowed, so a bug can hide.`
          },
          {
            heading: `2.2 Errors thrown in the executor`,
            paragraphs: [
              `If the executor throws synchronously, the engine catches the error and rejects the promise with it. So the constructor behaves as if the executor body were wrapped in a try/catch.`,
              `This does not extend to errors thrown later in a timer callback inside the executor. By then the executor has finished and nothing is watching. Call reject yourself in that case. And if the promise has already been resolved, a throw afterwards is ignored.`
            ],
            analogy: `A shop assistant who drops a tray while still at the counter is noticed by the manager standing there. If the same slip happens in the back room an hour later, no one is watching.`,
            code: `const loadPrices = new Promise((resolve) => {
  const prices = null;
  resolve(prices.apple);
});
loadPrices.catch((err) => console.log(err.name, "-", err.message));

new Promise((resolve) => {
  resolve("ok");
  throw new Error("ignored, already resolved");
}).then((value) => console.log(value));`,
            output: `TypeError - Cannot read properties of null (reading 'apple')
ok`,
            note: `Rely on this only for synchronous errors. Inside setTimeout or event callbacks, use try/catch and reject explicitly.`
          }
        ]
      },
      {
        heading: `3. Consuming a promise: then, catch and finally`,
        paragraphs: [
          `Three methods attach handlers. then takes a success handler and optionally a failure handler. catch is shorthand for then with only the failure handler. finally takes a function that runs whichever way the promise ended, and receives no arguments.`,
          `Each of the three returns a new promise. That is what makes chaining possible and it is the topic of the next lesson. For now, the useful rule is that your handlers are not called with the promise itself, only with its value or its reason.`,
          `Handlers are held until the promise settles. If it never settles, they never run, and no timeout is applied for you. A forgotten resolve call produces a request that hangs forever without an error message.`
        ],
        analogy: `After placing an order you can leave a number for success ("text me when it is ready"), a number for failure ("call me if you cannot make it") and a note that says "either way, take my table off the reserved list".`,
        code: `const checkStock = (item) => new Promise((resolve, reject) => {
  setTimeout(() => {
    if (item === "lamp") resolve({ item, left: 3 });
    else reject(new Error(\`\${item} is not stocked\`));
  }, 10);
});
checkStock("lamp")
  .then((r) => console.log(\`\${r.item}: \${r.left} left\`))
  .finally(() => console.log("lookup finished (lamp)"));
checkStock("chair")
  .catch((err) => console.log("error:", err.message))
  .finally(() => console.log("lookup finished (chair)"));`,
        output: `lamp: 3 left
lookup finished (lamp)
error: chair is not stocked
lookup finished (chair)`,
        note: `Prefer .catch(handler) over then(ok, fail) in most code. It also covers errors thrown by the success handler.`,
        mistakes: [
          `Writing promise.then(handleResult) and nothing for failure. A rejection then ends up as an unhandled rejection, which crashes Node 15 and later with an error like [UnhandledPromiseRejection: This error originated either by throwing inside of an async function without a catch block...].`,
          `Expecting finally to receive the value. It receives nothing.`
        ],
        subsections: [
          {
            heading: `3.1 then with two arguments versus catch`,
            paragraphs: [
              `then(onSuccess, onFailure) looks equivalent to then(onSuccess).catch(onFailure), but there is one difference. The failure handler in the two-argument form only sees rejections of the original promise. If onSuccess itself throws, nobody handles that error.`,
              `In the chained form, catch sits one step later and sees both kinds of failure.`
            ],
            analogy: `A security guard at the front door watches who comes in. A guard at the exit also watches what the staff do inside. Only one of them notices a problem that starts within the building.`,
            code: `Promise.resolve("ok")
  .then(
    () => { throw new Error("handler broke"); },
    () => console.log("not reached for errors from the handler above")
  )
  .catch((err) => console.log("caught later:", err.message));`,
            output: `caught later: handler broke`,
            note: `Make a habit of ending a promise chain with a catch, so no error can slip past.`
          },
          {
            heading: `3.2 finally passes results through`,
            paragraphs: [
              `finally is for cleanup: hide a spinner, close a connection, release a lock. Its callback gets no arguments and its return value is ignored, so it cannot change the result.`,
              `The original value or error continues along the chain after finally has run. The one exception is that throwing inside finally, or returning a rejected promise from it, replaces the outcome with that failure.`
            ],
            analogy: `A hotel cleaner resets the room after any guest, whether they enjoyed the stay or checked out angry. The cleaning does not change what the guest said in the review.`,
            code: `Promise.resolve("receipt-9")
  .finally(() => { console.log("closing spinner"); return "ignored"; })
  .then((value) => console.log("value passes through:", value));

Promise.reject(new Error("offline"))
  .finally(() => console.log("closing spinner again"))
  .catch((err) => console.log("error passes through:", err.message));`,
            output: `closing spinner
closing spinner again
value passes through: receipt-9
error passes through: offline`,
            note: `Do not do work in finally that needs the result. Use then for that, since finally cannot see it.`
          }
        ]
      },
      {
        heading: `4. Handlers always run asynchronously`,
        paragraphs: [
          `Even a promise that is already fulfilled does not call your handler immediately. The handler is queued as a microtask and runs after the current synchronous code has finished. This holds for every promise, so the behaviour is predictable: you never have a handler that runs sometimes in the middle of your code and sometimes later.`,
          `Microtasks run before the next timer or I/O callback, but after whatever script is currently executing. That is why a promise handler beats a setTimeout with a delay of zero, which was the surprise in the module overview.`,
          `The practical effect is that code after .then() always runs first. If you want something to happen after the result, put it inside the handler, not on the line below.`
        ],
        analogy: `If you hand a colleague a note while they are in the middle of typing a sentence, they finish the sentence before reading it. They never stop mid-word, regardless of how urgent the note looks.`,
        code: `const ready = Promise.resolve("menu loaded");
console.log("1 before then");
ready.then((msg) => console.log("3", msg));
console.log("2 after then");`,
        output: `1 before then
2 after then
3 menu loaded`,
        diagram: `script running ... script ends -> microtask queue drained -> next timer/event
 then() just queues  ^ promise handlers run here`,
        note: `This is the same guarantee a well-written callback API tries to give with "always call back asynchronously". With promises it is built in.`,
        mistakes: [
          `Reading a variable on the line after .then() that is only assigned inside the handler. It is still undefined at that point.`,
          `Assuming a handler on an already settled promise will run before the next line.`
        ],
        subsections: [
          {
            heading: `4.1 Attaching a handler after the promise settled`,
            paragraphs: [
              `A promise remembers its result. If you call then on a promise that finished a minute ago, you still get the value, delivered in a microtask. There is no race between settling and subscribing.`,
              `Callbacks and events do not behave like this. An event that fired before you added a listener is gone forever. A promise is closer to a stored message than to a broadcast.`
            ],
            analogy: `A voicemail waits for you however late you call back, but a live announcement is lost if you arrive after it was made.`,
            code: `const invoice = new Promise((resolve) => resolve("paid"));
setTimeout(() => {
  invoice.then((status) => console.log("late subscriber sees:", status));
}, 50);`,
            output: `late subscriber sees: paid`,
            note: `This is why caching a promise (not its value) in a variable is a popular, simple pattern for loading data once.`
          },
          {
            heading: `4.2 Many handlers on one promise`,
            paragraphs: [
              `You can call then on the same promise as many times as you like. Each handler gets the same value, in the order you attached them. The work behind the promise ran only once.`,
              `That makes it a cheap way to share one request between several parts of an app, as long as everyone shares the same promise object instead of calling the loader function again.`
            ],
            analogy: `One notice pinned on a board can be read by everyone who passes. The author wrote it only once.`,
            code: `const rates = new Promise((resolve) => {
  setTimeout(() => {
    console.log("fetching once");
    resolve({ eur: 0.92 });
  }, 10);
});
rates.then((r) => console.log("header shows", r.eur));
rates.then((r) => console.log("cart shows", r.eur));
rates.then((r) => console.log("footer shows", r.eur));`,
            output: `fetching once
header shows 0.92
cart shows 0.92
footer shows 0.92`,
            note: `Handlers share the same object, so if the value is mutable, one handler's change is visible to the others.`
          }
        ]
      },
      {
        heading: `5. Promises compared with callbacks`,
        paragraphs: [
          `The two styles can do the same job, and the difference is in the guarantees. With a callback, you rely on the function author to call you once, with correct arguments and asynchronously. With a promise, the language enforces it: one settlement, one outcome, always asynchronous delivery, and a failure path that is part of the API.`,
          `Promises also compose. Because a promise is a value, you can return it, store it, pass it to another function, and combine several of them. Callbacks are not values you can combine; they are instructions to be executed.`,
          `The cost is a little more ceremony for simple cases. A single event handler for a button click is better as a callback, because a click is not a once-only event. Use promises for operations that complete once.`
        ],
        analogy: `Callbacks are like leaving your key with a neighbour and hoping they water the plants correctly. A promise is a signed service contract: the same task, but the terms of delivery are fixed in advance.`,
        code: `// callback style
function readSensor(cb) { setTimeout(() => cb(null, 18.5), 5); }
// promise style
const readSensorAsync = () => new Promise((resolve) => setTimeout(() => resolve(18.5), 5));

readSensor((err, celsius) => console.log("callback:", celsius));
readSensorAsync().then((celsius) => console.log("promise:", celsius));`,
        output: `callback: 18.5
promise: 18.5`,
        note: `A promise is not faster than a callback. It buys you reliability and composition, not speed.`,
        mistakes: [
          `Using a promise for something that can happen many times, such as a click or a websocket message. A promise settles once, so only the first occurrence would be seen.`,
          `Mixing both styles in one function so it returns a promise and also takes a callback.`
        ],
        subsections: [
          {
            heading: `5.1 Promise.resolve and Promise.reject`,
            paragraphs: [
              `Sometimes you already know the answer, for example because it is in a cache, or because the input is invalid. Promise.resolve(value) and Promise.reject(error) make already-settled promises for these cases.`,
              `They keep the function's return type consistent. A function that sometimes returns a value and sometimes a promise forces callers to handle both. Always returning a promise means callers always write the same code.`
            ],
            analogy: `A shop that always hands out a receipt, even for a free sample, keeps its till process uniform, no matter what the customer buys.`,
            code: `const cache = new Map([["EUR", 0.92]]);
function getRate(code) {
  if (cache.has(code)) return Promise.resolve(cache.get(code));
  if (!/^[A-Z]{3}$/.test(code)) {
    return Promise.reject(new TypeError(\`Bad currency code: \${code}\`));
  }
  return new Promise((resolve) => setTimeout(() => resolve(1.1), 5));
}
getRate("EUR").then((rate) => console.log("cached", rate));
getRate("usd").catch((err) => console.log(err.message));
getRate("GBP").then((rate) => console.log("fetched", rate));`,
            output: `cached 0.92
Bad currency code: usd
fetched 1.1`,
            note: `Throwing synchronously from a function that normally returns a promise is a trap for callers. Return a rejected promise instead.`
          },
          {
            heading: `5.2 Wrapping a callback API in a promise`,
            paragraphs: [
              `You will often need to use a callback-based function from promise-based code. The recipe is mechanical: create a promise, call the original function inside the executor, and in its callback call reject if there is an error and resolve otherwise.`,
              `The next lessons cover this pattern in more detail under the name promisification. The key point here is that the executor is where the old and new styles meet.`
            ],
            analogy: `An adapter plug lets a foreign appliance work in your wall socket. The appliance and the socket are unchanged; the adapter does the translation.`,
            code: `function withdrawCb(balance, amount, cb) {
  setTimeout(() => {
    if (amount > balance) cb(new Error("Insufficient funds"));
    else cb(null, balance - amount);
  }, 5);
}
function withdraw(balance, amount) {
  return new Promise((resolve, reject) => {
    withdrawCb(balance, amount, (err, left) => (err ? reject(err) : resolve(left)));
  });
}
withdraw(100, 40).then((left) => console.log("left:", left));
withdraw(100, 400).catch((err) => console.log("failed:", err.message));`,
            output: `left: 60
failed: Insufficient funds`,
            note: `Notice that the err check comes first and sends the error to reject. Passing err to resolve would hide failures.`
          }
        ]
      }
    ],
    challenge: `Write a function delay(ms, value) that returns a promise which fulfills with value after ms milliseconds. Then write failAfter(ms, message) that returns a promise rejecting with an Error after ms milliseconds. Attach then, catch and finally handlers to one of each and print what happens, including the order of the lines.`,
    solution: `const delay = (ms, value) => new Promise((resolve) => setTimeout(() => resolve(value), ms));
const failAfter = (ms, message) => new Promise((_, reject) => setTimeout(() => reject(new Error(message)), ms));

delay(10, "report ready")
  .then((v) => console.log("ok:", v))
  .finally(() => console.log("first done"));
failAfter(20, "printer offline")
  .catch((e) => console.log("error:", e.message))
  .finally(() => console.log("second done"));
// ok: report ready
// first done
// error: printer offline
// second done`,
    miniProject: {
      title: `Ticket desk: booking seats with promises`,
      description: [
        `Build a tiny ticket desk. checkSeats looks at how many seats remain for an event after a short delay and returns a promise. book wraps it, reduces the count on success and returns a confirmation message.`,
        `Try four requests: a successful one, one that wants too many seats, one for an event with none left, and one for an unknown event. Use then and catch and print one line for each.`
      ],
      code: `const events = { jazz: 2, opera: 0 };

function checkSeats(event, count) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const left = events[event];
      if (left === undefined) return reject(new Error(\`Unknown event \${event}\`));
      if (left < count) return reject(new Error(\`Only \${left} seat(s) left for \${event}\`));
      resolve(left);
    }, 10);
  });
}

function book(event, count) {
  return checkSeats(event, count).then((left) => {
    events[event] = left - count;
    return \`\${count} seat(s) booked for \${event}\`;
  });
}

const attempts = [["jazz", 2], ["jazz", 1], ["opera", 1], ["ballet", 1]];
for (const [event, count] of attempts) {
  book(event, count)
    .then((message) => console.log("OK:", message))
    .catch((err) => console.log("FAIL:", err.message));
}`,
      output: `All four checks fire in the same millisecond window, in order, and each chain finishes before the next timer starts.
OK: 2 seat(s) booked for jazz
FAIL: Only 0 seat(s) left for jazz
FAIL: Only 0 seat(s) left for opera
FAIL: Unknown event ballet`
    },
    summary: [
      `A promise is an object representing a result that is not ready yet; it is pending, then either fulfilled or rejected, and never changes after that.`,
      `The executor runs synchronously when the promise is constructed, and receives resolve and reject to settle it.`,
      `Only the first call to resolve or reject counts, and a synchronous throw in the executor becomes a rejection.`,
      `then, catch and finally attach handlers; each handler is called asynchronously, even on an already settled promise.`,
      `finally cleans up without altering the value or error passing through it.`,
      `A settled promise remembers its outcome, so late handlers still receive it and many handlers can share it.`,
      `Promises beat callbacks on guarantees and composition, but are for operations that complete once.`,
      `Always attach a failure path, or rejections become unhandled.`
    ],
    reviewQuestions: [
      {
        question: `What are the three states of a promise, and can they change back?`,
        answer: `Pending, fulfilled and rejected. A pending promise can move to fulfilled or rejected exactly once. After that the state and the result are fixed, and further resolve or reject calls are ignored.`
      },
      {
        question: `When does the executor function run?`,
        answer: `Immediately and synchronously, during the call to new Promise. Only the handlers attached with then, catch and finally are deferred.`,
        code: `console.log(1);
new Promise(() => console.log(2));
console.log(3);
// 1 2 3`
      },
      {
        question: `What is the output, and why?`,
        answer: `It prints sync, then promise, then timer. Synchronous code finishes first, promise handlers are microtasks that run when the stack empties, and the timer callback is a later macrotask.`,
        code: `setTimeout(() => console.log("timer"), 0);
Promise.resolve().then(() => console.log("promise"));
console.log("sync");`
      },
      {
        question: `How is then(a, b) different from then(a).catch(b)?`,
        answer: `With then(a, b), b only handles rejection of the original promise and does not see an error thrown by a. With then(a).catch(b), b handles rejections from both the original promise and a.`
      }
    ],
    faq: [
      {
        question: `What does a pending promise in JavaScript mean?`,
        answer: `It means the asynchronous work has not finished and the promise has neither a value nor an error yet. It stays pending until resolve or reject is called, or forever if neither is ever called.`
      },
      {
        question: `Does a promise start running when I create it?`,
        answer: `Yes. The executor runs immediately when you call new Promise, so the work begins at creation, not when you call then. then only registers what to do with the result.`
      },
      {
        question: `Can I cancel a JavaScript promise?`,
        answer: `Not with the promise itself; there is no cancel method. APIs that support cancellation take an AbortSignal, as fetch does, and reject with an AbortError when you abort them.`
      },
      {
        question: `What is the difference between resolve and fulfill?`,
        answer: `Fulfilled is a state: the promise holds a value. Resolve is an action. Resolving with a plain value fulfills the promise, while resolving with another promise makes it follow that promise's outcome.`
      }
    ],
    furtherReading: [
      { label: `MDN: Promise`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise` },
      { label: `MDN: Using promises`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Using_promises` },
      { label: `MDN: Promise.prototype.finally`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/finally` },
      { label: `ECMAScript specification`, url: `https://tc39.es/ecma262/` }
    ],
    prerequisites: [
      `You should have read the callbacks lesson, or at least be comfortable with setTimeout and passing functions around.`,
      `Know how arrow functions and template literals work.`,
      `Have Node.js 18 or newer, or a browser console, ready for experiments.`
    ],
    commonMistakes: [
      `Forgetting to call resolve or reject on some path, which leaves the promise pending forever.`,
      `Rejecting with strings instead of Error objects, losing stack traces.`,
      `Expecting code below .then() to run after the handler.`,
      `Calling resolve and then carrying on running code without a return.`,
      `Using new Promise around something that already returns a promise.`,
      `Leaving out a catch so that rejections become unhandled.`,
      `Throwing inside timer callbacks within an executor instead of calling reject.`,
      `Using a promise for events that can fire repeatedly.`
    ],
    bestPractices: [
      `Return the promise from functions and keep resolve and reject private to the executor.`,
      `Reject with Error objects, ideally with a clear message and context.`,
      `Make functions return a promise on every path, including early validation errors.`,
      `End consumer code with a catch, or let the caller decide and document it.`,
      `Use finally for cleanup only.`,
      `Cache the promise, not the value, when several parts of the app need the same data.`,
      `Keep executors short; start the work and settle it.`
    ],
    related: [
      { label: `Promises chaining`, path: `/javascript/v1/promises/promises-chaining` },
      { label: `Error handling with promises`, path: `/javascript/v1/promises/error-handling-with` },
      { label: `Microtasks`, path: `/javascript/v1/promises/microtasks` },
      { label: `Introduction: callbacks`, path: `/javascript/v1/promises/callbacks` }
    ],
    metaTitle: `JavaScript Promise: States, then and catch | Learnbyte`,
    metaDescription: `Understand the JavaScript Promise: pending, fulfilled and rejected states, the executor, then, catch and finally, and how it differs from callbacks.`,
    keywords: [`javascript promise`, `promise states`, `promise executor`, `then catch finally`, `promise vs callback`, `resolve reject`],
    level: `intermediate`,
    readTime: 18
  },
  'promises-chaining': {
    title: `JavaScript Promise Chaining: Sequencing Async Steps with then`,
    subtitle: `Understand how each then call returns a new promise, how values and promises flow down the chain, and why a missing return breaks it.`,
    introduction: [
      `JavaScript promise chaining is the feature that finally lets you write dependent asynchronous steps in a flat line instead of a pyramid. Fetch a user, then fetch their orders, then format a summary: each step starts when the previous one is done, and each receives what the previous one produced.`,
      `The mechanism is one sentence long. Every call to then returns a brand new promise, and whatever your handler returns decides how that new promise settles. Most chaining bugs come from not holding that sentence in your head, especially the case where a handler forgets to return something. This lesson walks through the rules, the classic mistakes, the odd corner called thenables, and finishes with a chain that talks to a simulated API the way real fetch code does.`
    ],
    sections: [
      {
        heading: `1. then returns a new promise`,
        paragraphs: [
          `When you write promise.then(handler), you do not get the original promise back. You get a different promise, which I will call the derived promise. It is pending at first. When the original settles and the handler runs, the derived promise settles based on what the handler did: it is fulfilled with the handler's return value, or rejected if the handler throws.`,
          `That is why a second .then can be attached directly to the first. It listens to the derived promise, so it receives the value that the first handler returned. Each link in the chain transforms the value and passes it on, similar to a conveyor belt where every station has its own job.`,
          `The original promise is not changed. It keeps its own value, and anyone else holding it still sees the original result.`
        ],
        analogy: `A bakery has three stations: mix, bake, wrap. The dough that leaves the first station is not the dough that arrives at the second; each station hands over a new product to the next one.`,
        code: `const basket = Promise.resolve([12.5, 3, 8.25]);
basket
  .then((prices) => prices.reduce((sum, price) => sum + price, 0))
  .then((subtotal) => subtotal * 1.2)
  .then((total) => console.log("total with tax:", total.toFixed(2)));`,
        output: `total with tax: 28.50`,
        note: `A chain reads top to bottom, but each handler still runs asynchronously, one microtask after the previous one.`,
        mistakes: [
          `Believing that p.then(...) returns p. It returns a different promise, so p === p.then(f) is always false.`,
          `Building the chain and not returning or awaiting it from a function, so callers cannot wait for it or catch its failure.`
        ],
        subsections: [
          {
            heading: `1.1 Returning plain values`,
            paragraphs: [
              `If your handler returns an ordinary value, the derived promise is fulfilled with that value right away, and the next then receives it. If your handler returns nothing, the next handler receives undefined.`,
              `Because the original promise is untouched, the same value can be read from it later, even while the derived promise carries a changed one.`
            ],
            analogy: `A photocopier gives you a copy and leaves the original on the glass. Marking up the copy does not change the document.`,
            code: `const first = Promise.resolve(5);
const second = first.then((n) => n * 2);
console.log(first === second);
second.then((n) => console.log("second sees", n));
first.then((n) => console.log("first still holds", n));`,
            output: `false
first still holds 5
second sees 10`,
            note: `The second line prints before "second sees 10" because the second promise is still waiting for its handler to run.`
          },
          {
            heading: `1.2 Chaining is not the same as branching`,
            paragraphs: [
              `If you call then several times on the same promise, you get several separate branches, each of which sees the original value. The return value of one branch has no effect on the other. Only handlers connected end to end form a chain.`,
              `People sometimes write several then calls on one variable and expect each to build on the last. They do not. Check that the next call is attached to the result of the previous one.`
            ],
            analogy: `A tap with three buckets underneath fills each one with the same water. Pouring a bucket into another is a chain; having three buckets under one tap is branching.`,
            code: `const cart = Promise.resolve(40);
cart.then((n) => n + 10); // branch whose result nobody reads
cart.then((n) => console.log("second branch still sees", n));
cart.then((n) => n + 10).then((n) => console.log("chained sees", n));`,
            output: `second branch still sees 40
chained sees 50`,
            note: `If the shared value is an object and a handler mutates it, every branch observes the mutation. Treat values flowing through promises as read-only.`
          }
        ]
      },
      {
        heading: `2. Returning a promise from a handler`,
        paragraphs: [
          `The real power appears when a handler returns another promise. The derived promise then adopts it: it stays pending until the returned promise settles, and takes on its outcome. The next then in the chain receives the unwrapped value, not a promise.`,
          `This is how asynchronous steps are sequenced. The second operation starts only after the first one has delivered, because the second is created inside the first one's handler. There is no nesting of callbacks and no manual counter.`,
          `You can also return a rejected promise, or throw, to send the chain to the nearest catch. The chain follows the same rules for success and failure, which is why handling errors in one place at the end works.`
        ],
        analogy: `A relay race: the next runner does not begin until the baton arrives. The coach only needs to know who runs in which order, not manage the handover.`,
        code: `const lookupUser = (id) => new Promise((resolve) => setTimeout(() => resolve({ id, name: "Asha" }), 10));
const lookupOrders = (user) => new Promise((resolve) =>
  setTimeout(() => resolve([\`\${user.name}-order-1\`, \`\${user.name}-order-2\`]), 10));

lookupUser(7)
  .then((user) => lookupOrders(user))
  .then((orders) => console.log("orders:", orders.join(", ")));`,
        output: `orders: Asha-order-1, Asha-order-2`,
        note: `The value that arrives in the second then is an array, not a promise of an array. The unwrapping is done for you.`,
        mistakes: [
          `Returning an array of promises from a handler and expecting the next step to receive their values. It receives the array of promise objects. Use Promise.all for that, covered in the Promise API lesson.`,
          `Starting the second operation outside the handler, so it runs at the same time as the first instead of after it.`
        ],
        subsections: [
          {
            heading: `2.1 Sequencing asynchronous steps`,
            paragraphs: [
              `Each then waits for the promise returned by the previous handler. The order of the output follows the order of the chain, not the delays inside the steps.`,
              `That makes it easy to write a recipe-like sequence where a short step still waits for a long one before it.`
            ],
            analogy: `You cannot plate a dish before it has been fried, even if plating takes five seconds and frying takes ten minutes.`,
            code: `const step = (name, ms) => new Promise((resolve) => {
  setTimeout(() => { console.log("done:", name); resolve(name); }, ms);
});
step("chop", 30)
  .then(() => step("fry", 10))
  .then(() => step("plate", 5))
  .then(() => console.log("served"));`,
            output: `done: chop
done: fry
done: plate
served`,
            note: `The total time is the sum of the steps (about 45 ms). If the steps are independent, run them together instead.`
          },
          {
            heading: `2.2 Carrying earlier values forward`,
            paragraphs: [
              `A handler only receives the value of the step directly before it. If a later step needs something from two steps back, you need to carry it along. The simplest way is to return an object that bundles what you need.`,
              `Nesting a then inside a handler is fine when you do it on purpose to keep earlier variables in scope, as long as you return the inner promise.`
            ],
            analogy: `When passing a form from desk to desk, each clerk adds a stamp but keeps the original form in the folder so that the last desk can see everything.`,
            code: `const getCustomer = (id) => Promise.resolve({ id, name: "Ines" });
const getBalance = (customer) => Promise.resolve(customer.name === "Ines" ? 120 : 0);

getCustomer(3)
  .then((customer) => getBalance(customer).then((balance) => ({ customer, balance })))
  .then(({ customer, balance }) => console.log(\`\${customer.name} has \${balance}\`));`,
            output: `Ines has 120`,
            note: `Async/await makes this much easier because earlier variables stay in the same scope. You will see that in its own lesson.`
          }
        ]
      },
      {
        heading: `3. The forgotten return bug`,
        paragraphs: [
          `The most common chaining bug is starting an asynchronous operation inside a handler and not returning it. The handler returns undefined, so the derived promise fulfills immediately with undefined, and the next step runs too early with no data. The operation you started is still running, but nothing is waiting for it.`,
          `It is easy to write by accident. You add a console.log, or wrap the body in curly braces, or split a line, and the implicit return of an arrow function disappears. The symptoms are confusing: "undefined" in places that should have data, steps happening out of order, and errors from the forgotten operation that nobody catches.`,
          `When something in a chain is undefined or out of order, check each handler for a return before looking anywhere else. It is the first thing worth ruling out.`
        ],
        analogy: `A courier takes your parcel to the depot and leaves without scanning it. The next stage in the delivery system sees an empty slot and carries on, while your parcel sits on the floor.`,
        code: `const loadScores = () => new Promise((resolve) => setTimeout(() => resolve([70, 90]), 10));
const average = (list) => new Promise((resolve) =>
  setTimeout(() => resolve(list.reduce((a, b) => a + b) / list.length), 10));

// Wrong way: the promise from average() is not returned
loadScores()
  .then((scores) => { average(scores); })
  .then((avg) => console.log("wrong:", avg));

// Right way
loadScores()
  .then((scores) => average(scores))
  .then((avg) => console.log("right:", avg));`,
        output: `wrong: undefined
right: 80`,
        note: `The wrong version prints first, after only one delay, because it never waited for average.`,
        mistakes: [
          `Using braces on an arrow function and forgetting the return keyword.`,
          `Returning from the inner callback of a nested function (like forEach) and thinking it returns from the handler.`
        ],
        subsections: [
          {
            heading: `3.1 Braces and implicit returns`,
            paragraphs: [
              `An arrow function without braces returns the expression automatically. With braces it needs an explicit return. Switching between the two forms while editing is the usual cause of the bug.`,
              `Linters have a rule for this (consistent-return and promise rules in eslint-plugin-promise) that is worth turning on.`
            ],
            analogy: `A shop that gives you a receipt when you buy something without being asked is different from one where you must request it. Both are valid, but you need to know which one you are in.`,
            code: `const double = Promise.resolve(4);
double.then((n) => { n * 2; }).then((v) => console.log("braces, no return:", v));
double.then((n) => n * 2).then((v) => console.log("expression body:", v));
double.then((n) => { return n * 2; }).then((v) => console.log("braces with return:", v));`,
            output: `braces, no return: undefined
expression body: 8
braces with return: 8`,
            note: `A multi-line arrow with braces and a trailing expression that is not returned is a silent bug, not a syntax error.`
          },
          {
            heading: `3.2 Nesting instead of chaining`,
            paragraphs: [
              `A related mistake is rebuilding the callback pyramid inside promises: starting the next operation in a nested then without returning it. The outer chain finishes early, an error in the inner part cannot be caught by the outer catch, and the code looks no better than the callback version.`,
              `The fix is to return the inner promise, or better, flatten it so each step is one then at the same level.`
            ],
            analogy: `A manager who delegates a task to a colleague and then reports "all done" to the director without waiting has done exactly this.`,
            code: `const getUser = () => Promise.resolve({ id: 1 });
const getPosts = (user) => new Promise((resolve) => setTimeout(() => resolve([\`post of \${user.id}\`]), 10));

// Wrong way: inner promise is not returned
getUser()
  .then((user) => { getPosts(user).then((posts) => console.log("nested:", posts[0])); })
  .then(() => console.log("outer finished early"));

// Right way: flat chain
getUser().then(getPosts).then((posts) => console.log("flat:", posts[0]));`,
            output: `outer finished early
nested: post of 1
flat: post of 1`,
            note: `You can pass a function name directly, as in .then(getPosts), when the signature matches. It is shorter, but be careful that extra arguments are not passed unexpectedly.`
          }
        ]
      },
      {
        heading: `4. Thenables and how a handler's result is unwrapped`,
        paragraphs: [
          `A thenable is any object with a then method. The promise machinery does not care whether something is a real Promise. If a handler returns a thenable, or you pass one to Promise.resolve, the engine calls its then method with resolve and reject functions and waits for it to call one of them.`,
          `This is what lets different promise libraries work together, and it is the reason Promise.resolve(x) is a safe way to turn anything into a real promise. The steps are in the spec under the promise resolution procedure, and they are the same ones that unwrap a returned promise.`,
          `It also has a side effect: any object that happens to have a then property can be treated as a thenable, even when you did not intend it. Naming a method then on an ordinary class is therefore a bad idea.`
        ],
        analogy: `A bank accepts any document that has the right stamp, not only documents printed by its own press. Anything that behaves like the real one is accepted.`,
        code: `const thenable = {
  then(onFulfilled) {
    setTimeout(() => onFulfilled("from thenable"), 10);
  }
};
Promise.resolve(thenable).then((value) => console.log(value));`,
        output: `from thenable`,
        note: `A thenable that calls its callback more than once is protected: the engine ignores calls after the first.`,
        mistakes: [
          `Adding a method called then to a class (for example in a query builder) and then returning instances from async code. The engine will call it and wait for a callback that never comes.`,
          `Assuming only native promises can be returned from a handler.`
        ],
        subsections: [
          {
            heading: `4.1 Returning a thenable from a handler`,
            paragraphs: [
              `Returning a thenable from a handler has the same effect as returning a promise. The chain pauses until the thenable reports back. Older libraries and some database objects behave this way.`,
              `Class instances can be thenables too. The then method receives resolve and reject as its two arguments.`
            ],
            analogy: `A pizza place that accepts both its own vouchers and a partner's vouchers, as long as the voucher exposes the expected redemption slot.`,
            code: `class Countdown {
  constructor(seconds) { this.seconds = seconds; }
  then(resolve) {
    setTimeout(() => resolve(\`liftoff after \${this.seconds}\`), this.seconds * 5);
  }
}
Promise.resolve("start")
  .then(() => new Countdown(3))
  .then((message) => console.log(message));`,
            output: `liftoff after 3`,
            note: `A thenable's then is called in a microtask, not synchronously, to keep the timing predictable.`
          },
          {
            heading: `4.2 A promise cannot wait for itself`,
            paragraphs: [
              `If a handler returns the same derived promise it belongs to, the promise would be waiting for itself forever. The engine detects that and rejects with a TypeError.`,
              `It is a rare mistake, but it shows that the resolution procedure checks for cycles instead of hanging silently.`
            ],
            analogy: `A queue where the person at the front says they will leave as soon as they have finished waiting behind themselves.`,
            code: `const loop = Promise.resolve().then(() => loop);
loop.catch((err) => console.log(err.name + ": " + err.message));`,
            output: `TypeError: Chaining cycle detected for promise #<Promise>`,
            note: `You are unlikely to write this on purpose, but accidental versions occur in recursive loaders that return their own promise.`
          }
        ]
      },
      {
        heading: `5. A fetch-style chain with a simulated API`,
        paragraphs: [
          `Real data fetching with fetch follows a fixed pattern. The first promise resolves with a response object once the headers arrive. Then you check response.ok, and then you call response.json(), which returns a second promise for the parsed body. Chaining stitches these two waiting periods together.`,
          `fetch does not reject for HTTP errors like 404 or 500. It only rejects for network failures. If you want a failing status to travel down the catch path, you have to check response.ok yourself and throw. That detail trips up many people the first time.`,
          `To practise without a server, a small fake with the same shape is enough: a function returning a promise for a response object with ok, status and a json method.`
        ],
        analogy: `Ordering from a mail-order catalogue: the first reply tells you whether the item exists, and a second delivery brings the actual item. You need both steps before you can use it.`,
        code: `function fakeFetch(url) {
  const db = {
    "/api/weather/oslo": { city: "Oslo", tempC: 4 },
    "/api/weather/lagos": { city: "Lagos", tempC: 31 }
  };
  return new Promise((resolve) => setTimeout(() => {
    const body = db[url];
    resolve({ ok: body !== undefined, status: body ? 200 : 404, json: () => Promise.resolve(body) });
  }, 10));
}
fakeFetch("/api/weather/oslo")
  .then((response) => {
    if (!response.ok) throw new Error(\`HTTP \${response.status}\`);
    return response.json();
  })
  .then((data) => \`\${data.city}: \${data.tempC} C\`)
  .then(console.log)
  .catch((err) => console.log("failed:", err.message));`,
        output: `Oslo: 4 C`,
        note: `Passing console.log as a handler works, but only for the value. For anything else, write an arrow function.`,
        mistakes: [
          `Skipping the response.ok check and trying to read data from an error page, which produces confusing errors further down.`,
          `Forgetting to return response.json(), so the next step gets undefined.`
        ],
        subsections: [
          {
            heading: `5.1 Recovering in the middle of a chain`,
            paragraphs: [
              `A catch in the middle of a chain handles earlier failures and then lets the chain continue with whatever the catch handler returns. That is how you supply a default value instead of failing everything.`,
              `Everything after that catch sees a normal fulfilled value, so later steps do not need to know a failure happened.`
            ],
            analogy: `If the usual supplier is out of stock, the shop quietly substitutes a similar item. The customer receives something and never sees the shortage.`,
            code: `function fakeFetch(url) {
  const db = { "/api/weather/oslo": { city: "Oslo", tempC: 4 } };
  return new Promise((resolve) => setTimeout(() => {
    const body = db[url];
    resolve({ ok: body !== undefined, status: body ? 200 : 404, json: () => Promise.resolve(body) });
  }, 10));
}
const getJson = (url) => fakeFetch(url).then((r) => {
  if (!r.ok) throw new Error(\`HTTP \${r.status}\`);
  return r.json();
});
getJson("/api/weather/mars")
  .catch((err) => { console.log("using fallback because:", err.message); return { city: "Unknown", tempC: 0 }; })
  .then((d) => console.log("show", d.city, d.tempC));
getJson("/api/weather/oslo").then((d) => console.log("show", d.city, d.tempC));`,
            output: `using fallback because: HTTP 404
show Unknown 0
show Oslo 4`,
            note: `Place the recovering catch right after the step that can fail, not at the end, or you may hide failures from later steps too.`
          },
          {
            heading: `5.2 Dependent requests in one chain`,
            paragraphs: [
              `Many screens need data from one request to build the next one: look up a city, then get its weather, then compose a message. Each then returns the next request, and the final then formats the result.`,
              `Because everything is sequential, the total time is the sum of all three requests. Use this shape only when each step truly needs the previous result.`
            ],
            analogy: `You cannot ask for directions to a street until you know which town it is in. Each answer decides the next question.`,
            code: `const api = {
  "/api/city/oslo": { id: "oslo", country: "Norway" },
  "/api/weather/oslo": { tempC: 4 }
};
const getJson = (url) => new Promise((resolve, reject) => {
  setTimeout(() => (url in api ? resolve(api[url]) : reject(new Error(\`HTTP 404 \${url}\`))), 10);
});
getJson("/api/city/oslo")
  .then((city) => getJson(\`/api/weather/\${city.id}\`).then((w) => ({ city, w })))
  .then(({ city, w }) => \`\${city.id} (\${city.country}) is \${w.tempC < 10 ? "cold" : "mild"} at \${w.tempC} C\`)
  .then(console.log);`,
            output: `oslo (Norway) is cold at 4 C`,
            note: `Fail early: if the first request rejects, none of the later steps run and the nearest catch receives that error.`
          }
        ]
      }
    ],
    challenge: `Write three functions that each return a promise: getCart() resolving with [20, 35, 10] after 10 ms, applyDiscount(list) that resolves with the list with every price reduced by 10 percent after 10 ms, and getTotal(list) that resolves with the sum. Chain them so that the final line prints the total with two decimals. Then deliberately remove one return and note what changes.`,
    solution: `const getCart = () => new Promise((resolve) => setTimeout(() => resolve([20, 35, 10]), 10));
const applyDiscount = (list) => new Promise((resolve) => setTimeout(() => resolve(list.map((p) => p * 0.9)), 10));
const getTotal = (list) => Promise.resolve(list.reduce((sum, p) => sum + p, 0));

getCart()
  .then(applyDiscount)
  .then(getTotal)
  .then((total) => console.log("total:", total.toFixed(2)));
// total: 58.50`,
    miniProject: {
      title: `Bookshelf loader: book, author and reviews in one chain`,
      description: [
        `Write a loader for a book detail page. It first fetches the book, then uses its author id to fetch the author, then fetches the reviews and builds a one-line summary with the average rating.`,
        `Run it for an existing book and a missing one. Handle failures with a single catch and always print a closing line from finally.`
      ],
      code: `const api = {
  "/books/42": { title: "Dune", authorId: 9 },
  "/authors/9": { name: "Frank Herbert" },
  "/reviews/42": [5, 4, 4]
};
const get = (url) => new Promise((resolve, reject) => {
  setTimeout(() => (url in api ? resolve(api[url]) : reject(new Error(\`HTTP 404 for \${url}\`))), 10);
});

function describeBook(id) {
  return get(\`/books/\${id}\`)
    .then((book) => get(\`/authors/\${book.authorId}\`).then((author) => ({ book, author })))
    .then(({ book, author }) => get(\`/reviews/\${id}\`).then((scores) => {
      const avg = scores.reduce((a, b) => a + b, 0) / scores.length;
      return \`\${book.title} by \${author.name}, rating \${avg.toFixed(1)} from \${scores.length} reviews\`;
    }));
}

for (const id of [42, 99]) {
  describeBook(id)
    .then(console.log)
    .catch((err) => console.log("failed:", err.message))
    .finally(() => console.log(\`loader closed (\${id})\`));
}`,
      output: `Book 99 fails on the first request, so its failure and closing line appear before the three-step chain for book 42 finishes.
failed: HTTP 404 for /books/99
loader closed (99)
Dune by Frank Herbert, rating 4.3 from 3 reviews
loader closed (42)`
    },
    summary: [
      `Every then call returns a new promise; the original is not changed.`,
      `The return value of a handler fulfills the derived promise; a thrown error rejects it.`,
      `Returning a promise from a handler makes the chain wait for it, and the next step receives the unwrapped value.`,
      `Multiple then calls on the same promise are branches, not a chain.`,
      `A missing return is the most common chaining bug and shows up as undefined or steps running too early.`,
      `Thenables, objects with a then method, are accepted anywhere a promise is, and a promise cannot resolve to itself.`,
      `fetch only rejects on network failure; check response.ok yourself and throw for HTTP errors.`,
      `A catch in the middle recovers and lets the chain continue with a fallback value.`
    ],
    reviewQuestions: [
      {
        question: `What does promise.then(handler) return, and how is it settled?`,
        answer: `A new promise. It fulfills with the handler's return value (unwrapped if the value is a promise or thenable) and rejects if the handler throws or returns a rejected promise. If there is no handler for the original outcome, the derived promise copies it.`
      },
      {
        question: `Why does this log undefined?`,
        answer: `The first handler uses braces and has no return, so the derived promise is fulfilled with undefined immediately, and the next handler gets that. Add return before fetchPrice(id), or remove the braces.`,
        code: `const fetchPrice = (id) => Promise.resolve(id * 10);
Promise.resolve(4)
  .then((id) => { fetchPrice(id); })
  .then((price) => console.log(price)); // undefined`
      },
      {
        question: `What is the difference between chaining and branching?`,
        answer: `A chain attaches each then to the promise returned by the previous then, so values flow forward. Branching calls then several times on the same promise; each branch gets the original value, and the return values of branches do not affect each other.`
      },
      {
        question: `Does fetch reject on a 404 response?`,
        answer: `No. It rejects only when the request itself fails, for example when the network is down. A 404 produces a fulfilled promise with response.ok set to false, so you check ok or status and throw if you want a rejection.`
      }
    ],
    faq: [
      {
        question: `How do I run promises one after another in JavaScript?`,
        answer: `Chain them: return the next promise from each then handler, so the next step starts only when the previous one has settled. For lists, reduce over the items building a chain, or use a for loop with await in an async function.`
      },
      {
        question: `Why is my promise chain returning undefined?`,
        answer: `A handler somewhere does not return its value. Check for arrow functions with braces and no return, and for inner promises that are started but not returned.`
      },
      {
        question: `Can I return a value and a promise from the same then handler?`,
        answer: `Yes. A handler may return either, and the chain treats both the same way. A plain value fulfills the next promise at once, while a promise makes it wait. Keep the choice consistent when writing helper functions.`
      }
    ],
    furtherReading: [
      { label: `MDN: Using promises (chaining)`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Using_promises` },
      { label: `MDN: Promise.prototype.then`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/then` },
      { label: `MDN: Using the Fetch API`, url: `https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch` },
      { label: `ECMAScript specification: Promise objects`, url: `https://tc39.es/ecma262/` }
    ],
    prerequisites: [
      `You should understand how to create a promise and how then, catch and finally behave, as covered in the Promise lesson.`,
      `Be comfortable with arrow functions, including the difference between an expression body and a block body.`,
      `Know how setTimeout works, since the examples simulate network delays with it.`
    ],
    commonMistakes: [
      `Forgetting return in a handler, so the next step receives undefined.`,
      `Nesting then calls inside handlers instead of returning the inner promise.`,
      `Attaching several then calls to one promise and expecting them to build on each other.`,
      `Returning an array of promises and expecting resolved values in the next step.`,
      `Starting the next operation outside the handler, which runs it in parallel by accident.`,
      `Not returning the chain from a function, so callers cannot wait for it or catch its errors.`,
      `Assuming fetch rejects on HTTP error statuses.`,
      `Naming a method then on a class that is returned from async code.`
    ],
    bestPractices: [
      `Return from every handler, and let a linter check for it.`,
      `Keep chains flat; extract steps into named functions that take one value and return a value or a promise.`,
      `Return the whole chain from your function so callers decide how to handle completion.`,
      `Use an object when a later step needs more than one earlier value.`,
      `Check response.ok before reading a fetch body.`,
      `Put a recovering catch right after the step that can fail and a general catch at the end.`,
      `Prefer parallel helpers when steps do not depend on each other.`
    ],
    related: [
      { label: `Promise`, path: `/javascript/v1/promises/promise` },
      { label: `Error handling with promises`, path: `/javascript/v1/promises/error-handling-with` },
      { label: `Promise API`, path: `/javascript/v1/promises/promise-API` },
      { label: `Async/await`, path: `/javascript/v1/promises/async-await` }
    ],
    metaTitle: `JavaScript Promise Chaining Explained | Learnbyte`,
    metaDescription: `Learn JavaScript promise chaining: how then returns a new promise, how to return values and promises, the forgotten return bug, thenables and fetch chains.`,
    keywords: [`promise chaining`, `javascript then`, `forgotten return`, `thenable`, `fetch chain`, `sequential promises`],
    level: `intermediate`,
    readTime: 18
  },
  'error-handling-with': {
    title: `JavaScript Promise Error Handling: catch, Rethrow and Unhandled Rejections`,
    subtitle: `Learn where to place catch, how errors travel down a promise chain, and what happens when a rejection is never handled.`,
    introduction: [
      `Promise error handling looks simple until the first time an error disappears. A request fails, nothing is logged, and the page just sits there. Or the opposite: a tiny rejection nobody noticed takes down a Node.js server at three in the morning. Both come from not knowing where rejections go once they leave the place where they were created.`,
      `This lesson follows a rejection through a chain, shows how catch, rethrowing and finally change its path, and explains the implicit try/catch that wraps executors and handlers. Then it covers the uncomfortable part: what Node.js and browsers do with a rejection that nobody handled, including the actual messages you will see, and the global events you can use as a safety net.`
    ],
    sections: [
      {
        heading: `1. How a rejection travels down a chain`,
        paragraphs: [
          `A rejected promise passes its failure to the next promise in the chain. If the next then has no failure handler, the derived promise is rejected with the same reason, and so on, until some handler deals with it. Every success handler along the way is skipped. That is why one catch at the end can protect a chain of ten steps.`,
          `Once a catch handler runs and returns normally, the chain is back on the success path. The promise that catch returns is fulfilled with the handler's return value, which is undefined if the handler returns nothing. Handlers further down then run as usual. A catch is not just an observer, it is a recovery point.`,
          `Internally, nothing special happens. Each then registers one reaction for fulfillment and one for rejection. When there is no function for a case, the engine plugs in a default that passes the value or the reason along unchanged.`
        ],
        analogy: `A parcel passes from depot to depot. If the address is wrong, each depot forwards the problem note along without opening the box, until the customer service desk deals with it. After that, a replacement parcel carries on to the customer normally.`,
        code: `const step = (name, fail = false) => new Promise((resolve, reject) => {
  setTimeout(() => (fail ? reject(new Error(\`\${name} failed\`)) : resolve(name)), 5);
});
step("login")
  .then(() => step("load cart", true))
  .then(() => console.log("checkout page"))
  .then(() => console.log("payment page"))
  .catch((err) => console.log("caught:", err.message));`,
        output: `caught: load cart failed`,
        note: `The two success handlers in the middle never ran. A rejection skips them without any code of yours involved.`,
        mistakes: [
          `Putting a catch in the middle of a chain just to log, and forgetting that it returns undefined and turns the failure into a success for later steps.`,
          `Assuming a catch at the top of a file protects promises created elsewhere. A catch only covers the chain it is attached to.`
        ],
        subsections: [
          {
            heading: `1.1 Rejections skip success handlers`,
            paragraphs: [
              `A then with only a success handler passes rejections through untouched. You can put as many as you like in a row, and the failure arrives at the first catch.`,
              `After the catch, the chain is fulfilled again. Anything attached below it runs, even though something failed earlier. That surprises people who read the chain as one unit.`
            ],
            analogy: `A fire alarm skips every floor's coffee break and goes straight to the evacuation team. Once the team has dealt with it, normal work resumes.`,
            code: `Promise.reject(new Error("offline"))
  .then(() => console.log("A: never printed"))
  .then(() => console.log("B: never printed"))
  .catch((err) => console.log("caught", err.message))
  .then(() => console.log("after catch, chain continues"));`,
            output: `caught offline
after catch, chain continues`,
            note: `If you want everything after the catch to be skipped too, rethrow from the catch. The next section covers that.`
          },
          {
            heading: `1.2 Throwing inside a handler`,
            paragraphs: [
              `A throw inside a then handler is turned into a rejection of the derived promise. You do not need to call Promise.reject. Throwing keeps validation code looking the same as in synchronous code.`,
              `The thrown value can be anything, but throw Error objects so that stack traces and instanceof checks work.`
            ],
            analogy: `A warehouse worker who spots a damaged box pulls the red lever. The conveyor belt stops sending that box downstream and calls the supervisor.`,
            code: `Promise.resolve({ sku: "lamp-9", qty: 0 })
  .then((item) => {
    if (item.qty === 0) throw new RangeError("Out of stock");
    return item;
  })
  .then(() => console.log("shipped"))
  .catch((err) => console.log(err.name, "->", err.message));`,
            output: `RangeError -> Out of stock`,
            note: `Using throw inside handlers is usually cleaner than returning Promise.reject(new Error(...)), and both behave the same.`
          }
        ]
      },
      {
        heading: `2. Rethrowing and recovering`,
        paragraphs: [
          `A catch handler has two honest options. It can recover, by returning a value that lets the chain continue as if nothing happened. Or it can rethrow, by throwing again so the failure keeps moving toward someone who can handle it. Returning nothing is the dangerous third option, because it recovers by accident.`,
          `Good error handling is mostly about deciding at each level whether you are the right place to handle the failure. A low-level function that talks to the database knows what went wrong technically, but it does not know whether the user should see a message or the request should be retried. It should add context and pass the error up.`,
          `Rethrowing is also how you handle only the errors you understand. Check the type of the error, deal with the case you expect, and throw everything else again so unexpected bugs stay visible.`
        ],
        analogy: `A receptionist can sort out a wrong room number, but a fire in the building is not something to quietly fix. She passes it on to the people who can deal with it.`,
        code: `const loadConfig = () => Promise.reject(new Error("ENOENT: config.json not found"));
loadConfig()
  .catch((err) => {
    console.log("logging:", err.message);
    throw err;
  })
  .then(() => console.log("not reached"))
  .catch((err) => console.log("handled upstream:", err.message));`,
        output: `logging: ENOENT: config.json not found
handled upstream: ENOENT: config.json not found`,
        note: `Logging and rethrowing at every level produces duplicate log lines. Log where you handle, not where you pass through.`,
        mistakes: [
          `Writing catch((err) => console.log(err)) and nothing else. The error is swallowed, and the chain continues with undefined.`,
          `Throwing a string or an object literal and losing the stack trace.`
        ],
        subsections: [
          {
            heading: `2.1 Adding context with a wrapped error`,
            paragraphs: [
              `When you rethrow, you can wrap the original error in a more meaningful one. Since ES2022 the Error constructor accepts an options object with a cause property, so the original is kept for debugging.`,
              `The outer error speaks the language of your layer ("could not charge the card") and the cause keeps the technical detail ("socket hang up").`
            ],
            analogy: `A doctor's referral letter says "patient has chest pain" and attaches the original test results. The specialist gets the summary and the evidence.`,
            code: `class PaymentError extends Error {
  constructor(message, options) {
    super(message, options);
    this.name = "PaymentError";
  }
}
Promise.reject(new Error("socket hang up"))
  .catch((err) => { throw new PaymentError("Could not charge the card", { cause: err }); })
  .catch((err) => console.log(\`\${err.name}: \${err.message} (cause: \${err.cause.message})\`));`,
            output: `PaymentError: Could not charge the card (cause: socket hang up)`,
            note: `Node.js 16.9 and newer support the cause option, and so do current browsers.`
          },
          {
            heading: `2.2 Recovering from one kind of error only`,
            paragraphs: [
              `A recover-or-rethrow handler checks the type of the error first. If it is the expected one, it returns a fallback. Otherwise it throws the same error again.`,
              `This keeps real bugs, such as a TypeError from broken code, from being treated as an ordinary "not found" case.`
            ],
            analogy: `A librarian who handles a request for an out-of-print book but escalates the fire alarm to the building manager.`,
            code: `class NotFoundError extends Error {}
const findBook = (id) => (id === 1
  ? Promise.resolve({ title: "Dune" })
  : Promise.reject(new NotFoundError(\`Book \${id} missing\`)));

function titleOrDefault(id) {
  return findBook(id)
    .catch((err) => {
      if (err instanceof NotFoundError) return { title: "(unknown)" };
      throw err;
    })
    .then((book) => book.title);
}
titleOrDefault(1).then(console.log);
titleOrDefault(2).then(console.log);`,
            output: `Dune
(unknown)`,
            note: `If you subclass Error with an empty class body, set this.name in the constructor, or the name shown in logs stays "Error".`
          }
        ]
      },
      {
        heading: `3. The implicit try/catch around executors and handlers`,
        paragraphs: [
          `The Promise constructor and the then, catch and finally handlers all behave as if their bodies were wrapped in a try/catch. A synchronous throw inside any of them becomes a rejection of the related promise instead of an exception that unwinds the call stack. That is what lets promise code skip to catch on its own.`,
          `The protection has a limit that matters a lot in practice: it only covers code that runs while the executor or handler is still on the stack. An error thrown later, from inside a timer or an event callback that the executor set up, belongs to a different call stack. Nothing catches it automatically.`,
          `The fix is to move the risky part into your own try/catch inside that callback and call reject, or to use promise-returning APIs so no raw callbacks are left in your code.`
        ],
        analogy: `A safety net hangs under the trapeze act during the performance. Once an artist climbs out to the roof afterwards, the net is not under them any more.`,
        code: `const parseOrder = (text) => new Promise((resolve) => resolve(JSON.parse(text)));
parseOrder('{"id":1}').then((order) => console.log("parsed id", order.id));
parseOrder("not json").catch((err) => console.log("rejected with", err.name));`,
        output: `parsed id 1
rejected with SyntaxError`,
        note: `JSON.parse throws synchronously, so the executor's implicit try/catch turned it into a rejection without extra code.`,
        mistakes: [
          `Throwing inside a setTimeout or an event callback created in an executor, expecting the promise to reject. The error becomes an uncaught exception instead.`,
          `Forgetting that errors thrown after resolve was called are silently ignored.`
        ],
        subsections: [
          {
            heading: `3.1 Errors thrown later in an executor`,
            paragraphs: [
              `If you start a timer inside the executor and throw inside the timer callback, the executor is long gone. In Node.js that throw is an uncaught exception and ends the process by default. In a browser it appears as an error in the console and the promise stays pending forever.`,
              `Wrap the body of the callback in try/catch and call reject.`
            ],
            analogy: `A message left with a colleague who has since gone home gets no reply. You have to write the message so that it names an alternative contact.`,
            code: `function readLater(failWith) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      try {
        if (failWith) throw new Error(failWith);
        resolve("data");
      } catch (err) {
        reject(err);
      }
    }, 5);
  });
}
readLater("disk unplugged").catch((err) => console.log("rejected:", err.message));`,
            output: `rejected: disk unplugged`,
            note: `A throw in a timer without the try/catch would crash this script with an uncaught exception, and the catch above would never be called.`
          },
          {
            heading: `3.2 Throwing before the promise exists`,
            paragraphs: [
              `A function that returns a promise should never also throw synchronously. If it validates its arguments before creating the promise and throws, the caller's .catch is never reached because there is no promise yet. The caller has to write both try/catch and .catch.`,
              `Return a rejected promise instead, or build the function so that the validation happens inside the executor or inside an async function.`
            ],
            analogy: `A shop that sometimes gives you a receipt and sometimes throws you out before the till makes it impossible to write one clear procedure for the cashier.`,
            code: `function getUserWrong(id) {
  if (!Number.isInteger(id)) throw new TypeError("id must be an integer");
  return Promise.resolve({ id });
}
const getUserRight = (id) => new Promise((resolve) => {
  if (!Number.isInteger(id)) throw new TypeError("id must be an integer");
  resolve({ id });
});
try {
  getUserWrong("x").catch(() => console.log("never reached"));
} catch (err) {
  console.log("had to use try/catch:", err.message);
}
getUserRight("x").catch((err) => console.log("normal catch:", err.message));`,
            output: `had to use try/catch: id must be an integer
normal catch: id must be an integer`,
            note: `Async functions solve this by design: any throw inside them becomes a rejected promise.`
          }
        ]
      },
      {
        heading: `4. Unhandled rejections`,
        paragraphs: [
          `A rejection is unhandled if a promise is rejected and no handler is attached to it by the time the engine looks. The check happens after the microtask queue is drained, so a handler added in the same tick still counts, but one added after a timer does not.`,
          `What happens next depends on the platform. In browsers, an unhandledrejection event is fired on window and the error is logged to the console. In Node.js 15 and later the default mode is to throw: the rejection is turned into an uncaught exception and the process exits with code 1. Older Node versions only printed a warning, which is why old tutorials claim nothing bad happens.`,
          `The message you see in Node depends on the reason. If you rejected with an Error, Node prints that error with its stack. If you rejected with something else, such as a string, it prints an ERR_UNHANDLED_REJECTION error explaining that the promise was rejected with that reason, and mentions throwing inside an async function without a catch block.`
        ],
        analogy: `A smoke alarm that rings and nobody comes. In a browser the alarm just beeps in the corridor. In Node.js the building management switches the power off.`,
        code: `const { spawnSync } = require("node:child_process");
const script = \`Promise.reject(new Error("card declined"));\`;
const result = spawnSync(process.execPath, ["-e", script], { encoding: "utf8" });
console.log("exit code:", result.status);
console.log(result.stderr.split("\\n").find((line) => line.startsWith("Error:")));`,
        output: `exit code: 1
Error: card declined`,
        note: `The script above starts a separate Node process, because an unhandled rejection in the same process would stop your demo.`,
        mistakes: [
          `Testing on an old Node version where nothing crashes, then deploying to a newer one where the process exits.`,
          `Creating a rejected promise early and attaching a handler later, after an await or a timer. The engine already reported it as unhandled.`
        ],
        subsections: [
          {
            heading: `4.1 The Node.js behaviour and process.on`,
            paragraphs: [
              `Node reports unhandled rejections through the process object. If you add a listener for unhandledRejection, Node calls it with the reason and does not crash for that event. Use it for logging and graceful shutdown, not for pretending nothing happened.`,
              `A rejection with a non-Error value, such as the string "oops", produces a message that ends with: The promise rejected with the reason "oops", plus code: 'ERR_UNHANDLED_REJECTION'. That is another reason to reject with Error objects, because their stack tells you where the problem started.`
            ],
            analogy: `A last-resort phone line to the duty manager. It does not fix the fault, but it makes sure someone knows before the shop closes for the night.`,
            code: `const { spawnSync } = require("node:child_process");
const script = \`
process.on("unhandledRejection", (reason) => {
  console.log("logged:", reason.message);
});
Promise.reject(new Error("card declined"));\`;
const result = spawnSync(process.execPath, ["-e", script], { encoding: "utf8" });
console.log("exit code:", result.status);
console.log(result.stdout.trim());`,
            output: `exit code: 0
logged: card declined`,
            note: `Treat an unhandledRejection listener as a safety net that logs and then exits cleanly. The program state is uncertain after an unexpected failure.`
          },
          {
            heading: `4.2 The unhandledrejection event in browsers`,
            paragraphs: [
              `Browsers fire a unhandledrejection event on window when a rejection has no handler. The event object has a promise property and a reason property. Calling preventDefault on it stops the browser from printing the default console error.`,
              `A rejectionhandled event follows if a handler is attached later. Monitoring tools use these events to report errors that slipped through.`
            ],
            analogy: `A building's central alarm panel records every alarm that no local guard answered, so that the security team can review them.`,
            code: `window.addEventListener("unhandledrejection", (event) => {
  console.log("unhandled:", event.reason.message);
  event.preventDefault();
});
Promise.reject(new Error("avatar upload failed"));`,
            output: `In a browser console this prints "unhandled: avatar upload failed", and no default error line is added because preventDefault was called.`,
            note: `Do not use this to hide errors. Send the reason to your logging service and fix the missing catch.`
          }
        ]
      },
      {
        heading: `5. finally, cleanup and retrying`,
        paragraphs: [
          `Cleanup should not depend on whether the operation succeeded. finally runs in both cases, receives no arguments, and passes the original outcome along. Use it for releasing connections, hiding loading indicators and clearing timers.`,
          `If a finally callback throws, or returns a rejected promise, that failure replaces the original outcome. A normal return value is ignored, so you cannot rescue a rejection by returning something from finally.`,
          `Once errors travel reliably, composition patterns become short. Retrying a failed operation is a catch that calls the same function again, as the last example shows. Compare it with the callback version in the first lesson of this module: the control flow is much easier to read.`
        ],
        analogy: `A hotel housekeeper cleans the room after every guest, happy or not, and the guest's review is not affected by the clean-up.`,
        code: `let openConnections = 0;
const query = (sql) => new Promise((resolve, reject) => {
  openConnections++;
  setTimeout(() => (sql.startsWith("SELECT")
    ? resolve([1, 2])
    : reject(new Error(\`Syntax error near "\${sql}"\`))), 5);
}).finally(() => { openConnections--; });

query("SELECT 1").then((rows) => console.log("rows:", rows.length));
query("SELEC oops").catch((err) => console.log("error:", err.message));
setTimeout(() => console.log("open connections:", openConnections), 30);`,
        output: `rows: 2
error: Syntax error near "SELEC oops"
open connections: 0`,
        note: `Attach finally to the promise inside the function, as here, so every caller gets the cleanup without having to remember it.`,
        mistakes: [
          `Doing cleanup only in then and catch, which duplicates code and misses the paths where one of them throws.`,
          `Expecting finally to receive the result or the error as an argument.`
        ],
        subsections: [
          {
            heading: `5.1 Overriding the outcome in finally`,
            paragraphs: [
              `A finally that throws replaces the earlier outcome. That is almost never what you want, because the original error is lost, but it explains confusing logs when cleanup code itself fails.`,
              `Returning a value from finally has no effect on a rejection. It stays rejected.`
            ],
            analogy: `A contractor who breaks a window while tidying up after a failed job hides the original problem under a new one.`,
            code: `Promise.reject(new Error("original failure"))
  .finally(() => { throw new Error("cleanup failed"); })
  .catch((err) => console.log("caught:", err.message));

Promise.reject(new Error("still failing"))
  .finally(() => "rescued?")
  .catch((err) => console.log("not rescued:", err.message));`,
            output: `caught: cleanup failed
not rescued: still failing`,
            note: `Wrap risky cleanup in its own try/catch so that it cannot mask the primary error.`
          },
          {
            heading: `5.2 Retrying a failed promise`,
            paragraphs: [
              `A retry helper takes a function that returns a promise, calls it, and in catch decides whether to try again. Because catch can return a promise, the helper returns the next attempt and the chain waits for it.`,
              `Pass the task as a function, not as an existing promise. A promise has already started and cannot be run again.`
            ],
            analogy: `Redialling a busy phone line: you hang up, wait, and call again, giving up after a few failed tries.`,
            code: `let calls = 0;
const flaky = () => new Promise((resolve, reject) => {
  setTimeout(() => (++calls < 3 ? reject(new Error(\`attempt \${calls} timed out\`)) : resolve("payload")), 5);
});
function retry(task, times) {
  return task().catch((err) => {
    if (times <= 1) throw err;
    console.log("retrying after:", err.message);
    return retry(task, times - 1);
  });
}
retry(flaky, 3)
  .then((data) => console.log("got", data))
  .catch((err) => console.log("gave up:", err.message));`,
            output: `retrying after: attempt 1 timed out
retrying after: attempt 2 timed out
got payload`,
            note: `Real retries should wait between attempts, with growing delays, and should only retry errors that can be temporary, such as timeouts.`
          }
        ]
      }
    ],
    challenge: `Write loadSettings() that returns a promise rejecting with an Error "settings.json missing" after 10 ms. Chain a catch that logs the message and returns the default object { theme: "light" }, then a then that prints the theme, and a finally that prints "startup complete". Finally, change the catch so it rethrows when the message is anything else.`,
    solution: `const loadSettings = () => new Promise((_, reject) => setTimeout(() => reject(new Error("settings.json missing")), 10));

loadSettings()
  .catch((err) => {
    if (err.message !== "settings.json missing") throw err;
    console.log("using defaults:", err.message);
    return { theme: "light" };
  })
  .then((settings) => console.log("theme:", settings.theme))
  .finally(() => console.log("startup complete"));
// using defaults: settings.json missing
// theme: light
// startup complete`,
    miniProject: {
      title: `Checkout pipeline with typed errors and cleanup`,
      description: [
        `Build a checkout function that reserves an item, then charges a card. A sold-out item should not fail the request: the customer is put on a waitlist instead. A declined card should reach the caller as a PaymentError.`,
        `Always switch the spinner off, and use a different error class for each failure so the handler can tell them apart.`
      ],
      code: `class StockError extends Error { constructor(m) { super(m); this.name = "StockError"; } }
class PaymentError extends Error { constructor(m) { super(m); this.name = "PaymentError"; } }
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
let spinnerOn = false;

const reserve = (item) => wait(5).then(() => {
  if (item === "rug") throw new StockError("rug is sold out");
  return item;
});
const charge = (item, card) => wait(5).then(() => {
  if (card === "0000") throw new PaymentError("card 0000 declined");
  return \`receipt for \${item}\`;
});

function checkout(item, card) {
  spinnerOn = true;
  return reserve(item)
    .then((reserved) => charge(reserved, card))
    .catch((err) => {
      if (err instanceof StockError) return \`waitlisted: \${err.message}\`;
      throw err;
    })
    .finally(() => { spinnerOn = false; });
}

for (const [item, card] of [["lamp", "4242"], ["rug", "4242"], ["lamp", "0000"]]) {
  checkout(item, card)
    .then((result) => console.log("OK:", result))
    .catch((err) => console.log(\`\${err.name}: \${err.message}\`));
}
setTimeout(() => console.log("spinner on:", spinnerOn), 50);`,
      output: `The sold-out rug is resolved after one wait, so it prints first. The two lamp orders finish after their charge step.
OK: waitlisted: rug is sold out
OK: receipt for lamp
PaymentError: card 0000 declined
spinner on: false`
    },
    summary: [
      `A rejection skips every success handler and travels to the nearest catch; a catch that returns normally puts the chain back on the success path.`,
      `Inside a catch you either recover by returning a fallback or rethrow; returning nothing recovers by accident.`,
      `Throwing inside a handler or an executor becomes a rejection, but only while that code is still on the stack.`,
      `Errors thrown later in timers or events inside an executor are not caught; use try/catch and call reject.`,
      `Return rejected promises instead of throwing before a promise exists, so callers need only one error path.`,
      `An unhandled rejection crashes Node.js 15 and later with exit code 1 and fires unhandledrejection in browsers.`,
      `process.on("unhandledRejection") and the browser event are safety nets for logging, not substitutes for catch.`,
      `finally cleans up without changing the outcome, unless it throws.`
    ],
    reviewQuestions: [
      {
        question: `What happens to a rejected promise that has no catch attached?`,
        answer: `It becomes an unhandled rejection. Browsers fire an unhandledrejection event and log the error. Node.js 15 and later turns it into an uncaught exception, prints the error and exits with code 1, unless a process unhandledRejection listener exists.`
      },
      {
        question: `What does this print, and why?`,
        answer: `It prints "recovered" and then "value: undefined". The catch handler returns nothing, so it fulfills the chain with undefined, and the following then runs on the success path.`,
        code: `Promise.reject(new Error("fail"))
  .catch(() => console.log("recovered"))
  .then((value) => console.log("value:", value));`
      },
      {
        question: `Why does an error thrown inside setTimeout in a promise executor not reject the promise?`,
        answer: `The executor's implicit try/catch only covers code that runs while the executor is on the call stack. The timer callback runs later on a fresh stack, so the exception is uncaught. Wrap the callback in try/catch and call reject yourself.`
      },
      {
        question: `How does finally differ from then and catch?`,
        answer: `Its callback takes no arguments, its return value is ignored, and the original value or error passes through. If it throws or returns a rejected promise, that new failure replaces the original outcome.`
      }
    ],
    faq: [
      {
        question: `Why is my promise rejection not caught by try/catch?`,
        answer: `try/catch only catches synchronous exceptions, and a rejection is delivered later. Use .catch on the promise, or await it inside the try block in an async function.`
      },
      {
        question: `How do I fix UnhandledPromiseRejection in Node.js?`,
        answer: `Find the promise that rejected and attach a catch, or await it inside try/catch. Make sure every promise you create or call has a failure path, and return promises from functions so the caller can handle them.`
      },
      {
        question: `Should I use catch at the end of every promise chain?`,
        answer: `Handle errors at the level that knows what to do about them. A chain that you return can leave the catch to the caller, but whoever finally owns the chain, such as a route handler or event handler, must end it with a catch.`
      },
      {
        question: `Is it better to use then(a, b) or then(a).catch(b)?`,
        answer: `Prefer then(a).catch(b). The catch also receives errors thrown inside a, while the second argument of then does not.`
      }
    ],
    furtherReading: [
      { label: `MDN: Promise.prototype.catch`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/catch` },
      { label: `MDN: unhandledrejection event`, url: `https://developer.mozilla.org/en-US/docs/Web/API/Window/unhandledrejection_event` },
      { label: `MDN: Error cause`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Error/cause` },
      { label: `Node.js docs: Process events`, url: `https://nodejs.org/api/process.html` }
    ],
    prerequisites: [
      `You should be comfortable creating promises and chaining then calls, as covered in the two previous lessons.`,
      `Know how try/catch and throw work for synchronous code, and how to create Error subclasses.`,
      `A recent Node.js (18 or newer) is useful, so the unhandled rejection behaviour matches what is described here.`
    ],
    commonMistakes: [
      `Logging an error in a catch and not rethrowing, so later steps run with undefined data.`,
      `Leaving a promise without any catch, which crashes Node.js 15 and later.`,
      `Throwing inside timers or event callbacks created within an executor.`,
      `Using try/catch around a promise-returning call without awaiting it.`,
      `Rejecting with strings or plain objects instead of Error instances.`,
      `Attaching a handler to a rejected promise long after it was created.`,
      `Using the second argument of then and missing errors from the success handler.`,
      `Throwing from finally and hiding the original error.`
    ],
    bestPractices: [
      `Return promises from functions and let the owner of the work decide how to handle errors.`,
      `Reject with Error objects or subclasses, and use cause when wrapping.`,
      `Handle only the errors you understand and rethrow the rest.`,
      `Never throw synchronously from a function that returns a promise.`,
      `Use finally for cleanup that must happen on every path.`,
      `Install an unhandledRejection logger in Node.js and in the browser for monitoring, and fix the root cause when it fires.`,
      `Keep a catch close to the step it protects when you want a fallback, and one at the end for everything else.`
    ],
    related: [
      { label: `Promises chaining`, path: `/javascript/v1/promises/promises-chaining` },
      { label: `Promise`, path: `/javascript/v1/promises/promise` },
      { label: `Error handling with try/catch`, path: `/javascript/v1/error-handling/try-catch` },
      { label: `Custom errors, extending Error`, path: `/javascript/v1/error-handling/extending-error` }
    ],
    metaTitle: `JavaScript Promise Error Handling and catch | Learnbyte`,
    metaDescription: `Learn JavaScript promise error handling: where to put catch, rethrowing, the implicit try/catch, unhandled rejections in Node.js and browsers, and finally.`,
    keywords: [`promise error handling`, `javascript catch`, `unhandled promise rejection`, `unhandledrejection`, `promise finally`, `rethrow error`],
    level: `intermediate`,
    readTime: 18
  },
};
