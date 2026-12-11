import { JavaScriptLesson } from '../fundamentals-lesson/fundamentals-lesson.interface';

export const promisesAdvancedLessons: Record<string, JavaScriptLesson> = {
  'promise-api': {
    title: `JavaScript Promise API: Promise.all, allSettled, race and any`,
    subtitle: `Run several asynchronous jobs at once and decide, for each situation, whether one failure should stop everything or just be recorded.`,
    introduction: [
      `A single promise is easy to reason about. The trouble starts when a screen needs a profile, a list of orders and a set of alerts, and you have three promises instead of one. If you await them one after another, the page takes as long as all three added together. If you start them together but combine them badly, one failed request can hide two good ones, or a hung server can freeze the whole screen.`,
      `The JavaScript Promise API gives you four combinators for this, Promise.all, Promise.allSettled, Promise.race and Promise.any, plus Promise.resolve and Promise.reject for building promises by hand. They look similar in a cheat sheet and behave very differently when something goes wrong. That difference is the whole lesson.`,
      `You will learn what each combinator waits for, what it hands back, how to build timeouts and concurrency limits on top of them, and which one to pick when the question is "do I need everything, or is something enough?"`
    ],
    sections: [
      {
        heading: `1. Promise.all: wait for everything, stop at the first failure`,
        paragraphs: [
          `Promise.all takes an iterable of promises (or plain values) and returns one new promise. That promise fulfills when every input has fulfilled, and its value is an array of the results in the same order as the inputs. If any input rejects, the returned promise rejects right away with that reason, and the remaining results are thrown away.`,
          `The important word is "started". By the time you pass promises into Promise.all, they are already running. The combinator does not start work, it only watches it. That is why three requests passed to Promise.all take as long as the slowest one, not the sum of all three.`,
          `Internally, Promise.all attaches a then handler to each input, stores each fulfillment value into a slot at its original index, and counts down. When the counter reaches zero it resolves with the array. The first rejection calls the outer reject function, and because a promise can only settle once, everything after that is ignored.`
        ],
        analogy: `Think of a group dinner where nobody eats until every dish has reached the table. If one dish is burnt and the kitchen shouts that it is cancelled, the dinner is called off immediately, even though the other dishes are still sitting on the pass.`,
        code: `const wait = (ms, value) => new Promise((resolve) => setTimeout(resolve, ms, value));

async function loadDashboard() {
  const [profile, orders, alerts] = await Promise.all([
    wait(30, { name: 'Meera' }),
    wait(10, [101, 102]),
    wait(20, 'no alerts')
  ]);
  console.log(profile.name, orders.length, alerts);
}

loadDashboard();`,
        output: `Meera 2 no alerts (printed after about 30 ms, the time of the slowest job, not 60 ms).`,
        note: `Array destructuring on the result is the cleanest way to name each answer, but it only works because the order of results matches the order of inputs.`,
        mistakes: [
          `Awaiting inside a loop and thinking you used Promise.all. "for (const id of ids) await load(id)" is strictly sequential.`,
          `Passing functions instead of promises: Promise.all([loadUser, loadOrders]) resolves immediately with two function objects and never calls them.`,
          `Forgetting a catch. When one input rejects, Promise.all rejects, and an unhandled rejection can crash a Node process with "[UnhandledPromiseRejection: This error originated either by throwing inside of an async function without a catch block...]".`
        ],
        subsections: [
          {
            heading: `1.1 Results keep input order, not finish order`,
            paragraphs: [
              `The array you get back is indexed by position in the input, regardless of which promise finished first. This is a deliberate design choice, and it is what makes destructuring safe. You never have to ask "which result is this?" because the slot tells you.`,
              `If you also want to know the order of completion, you have to record it yourself, for example by attaching a then handler to each promise before you hand it to Promise.all.`
            ],
            analogy: `A school bus drops children at different times, but the attendance sheet is still printed in roll-number order. The sheet describes who is who, not who arrived first.`,
            code: `const wait = (ms, value) => new Promise((resolve) => setTimeout(resolve, ms, value));
const finished = [];
const track = (label, ms) =>
  wait(ms, label).then((value) => {
    finished.push(value);
    return value;
  });

async function main() {
  const results = await Promise.all([track('slow', 40), track('fast', 5), track('medium', 20)]);
  console.log('results :', results.join(', '));
  console.log('finished:', finished.join(', '));
}
main();`,
            output: `results : slow, fast, medium
finished: fast, medium, slow`,
            note: `If you need the fastest result, Promise.all is the wrong tool. Look at Promise.race or Promise.any further down.`
          },
          {
            heading: `1.2 Fail-fast and the work that keeps running`,
            paragraphs: [
              `When one input rejects, Promise.all rejects immediately. That is fail-fast behavior, and it is right whenever the combined result is useless unless every part is present: a checkout page cannot render without the cart total, for example.`,
              `What fail-fast does not do is cancel the other promises. Promises have no cancel button. The slower jobs run to completion, their side effects still happen, and their results are simply ignored. If those jobs write to a database, they still write.`,
              `Also note that the later rejections are silently swallowed by Promise.all, because it has already attached handlers to every input. You will not see "unhandled rejection" for the losers, which also means you will not see their errors at all.`
            ],
            analogy: `Cancelling a group order at a restaurant after the first dish fails does not un-cook the pasta. The chef still finishes it; nobody eats it.`,
            code: `const wait = (ms, value) => new Promise((resolve) => setTimeout(resolve, ms, value));
const failAfter = (ms, message) =>
  new Promise((_, reject) => setTimeout(reject, ms, new Error(message)));

async function main() {
  const log = [];
  const invoice = wait(40).then(() => log.push('invoice was still generated'));
  try {
    await Promise.all([invoice, failAfter(10, 'inventory service down')]);
  } catch (error) {
    console.log('caught:', error.message);
  }
  await wait(60);
  console.log(log.join(', '));
}
main();`,
            output: `caught: inventory service down
invoice was still generated`,
            note: `Fail-fast saves the caller time, not the server work. Use AbortController with fetch if the work really must stop.`
          },
          {
            heading: `1.3 Empty arrays, plain values and bad input`,
            paragraphs: [
              `Promise.all does not insist on promises. Any non-promise value is treated as if it were Promise.resolve(value), so mixing constants and promises is fine. An empty iterable resolves immediately with an empty array, which is convenient when a list of jobs might be empty.`,
              `Passing something that is not iterable at all, such as the number 42, does not throw synchronously. It returns a rejected promise with a TypeError. That matters because a try/catch without await will not catch it.`
            ],
            analogy: `A shopping list with some items already in the bag works the same way: the checkout is complete when every line is ticked, and a line that was already ticked counts immediately.`,
            code: `Promise.all([]).then((value) => console.log('empty:', value.length));
Promise.all([1, Promise.resolve(2), 'three']).then((value) => console.log('mixed:', value.join('|')));
Promise.all(42).catch((error) => console.log('bad input:', error.name));`,
            output: `empty: 0
bad input: TypeError
mixed: 1|2|three`,
            note: `The mixed case prints last because real promises need extra microtask ticks to be unwrapped; the order of the first two lines is a quirk you should not depend on.`
          }
        ]
      },
      {
        heading: `2. Promise.allSettled: collect every outcome`,
        paragraphs: [
          `Promise.allSettled waits for every input to finish, whether it fulfilled or rejected, and then fulfills with an array of result objects. It never rejects because of an input. A fulfilled entry looks like { status: 'fulfilled', value } and a rejected one looks like { status: 'rejected', reason }.`,
          `Use it when partial success is acceptable and you want to report what happened to each job. A report that shows three charts and one "unavailable" tile is better than a blank page.`,
          `The cost is that you take on the responsibility the combinator used to carry for you. Nothing throws, so if you forget to inspect the statuses, errors vanish. The returned array keeps input order, the same as Promise.all, so index i of the output describes index i of the input.`
        ],
        analogy: `A teacher collecting homework does not stop when one student has lost their notebook. She collects everything, then writes a list: handed in, missing, late.`,
        code: `const wait = (ms, value) => new Promise((resolve) => setTimeout(resolve, ms, value));

async function main() {
  const results = await Promise.allSettled([
    wait(10, 'math: 82'),
    Promise.reject(new Error('science sheet missing')),
    wait(5, 'history: 74')
  ]);
  console.log(results[0]);
  console.log(results[1].status, '-', results[1].reason.message);
  console.log(results.map((entry) => entry.status).join(', '));
}
main();`,
        output: `{ status: 'fulfilled', value: 'math: 82' }
rejected - science sheet missing
fulfilled, rejected, fulfilled`,
        note: `The rejected entry stores the error under reason, not error and not value. This one is easy to misspell.`,
        mistakes: [
          `Reading result.value on every entry. For a rejected entry it is undefined, and result.value.name throws "TypeError: Cannot read properties of undefined (reading 'name')".`,
          `Using allSettled when you really need all-or-nothing. You end up writing manual checks that Promise.all gives you for free.`
        ],
        subsections: [
          {
            heading: `2.1 Splitting fulfilled and rejected results`,
            paragraphs: [
              `Most code that uses allSettled ends with the same two filter calls: one for the successes, one for the failures. Write them once as a small helper and reuse it, instead of repeating the status checks all over the project.`
            ],
            analogy: `At the end of an exam, the invigilator sorts the papers into two piles: submitted and not submitted. The sorting is mechanical, and everything after it works on a pile.`,
            code: `const wait = (ms, value) => new Promise((resolve) => setTimeout(resolve, ms, value));
const loadStudent = (id) =>
  id === 3 ? Promise.reject(new Error('student 3 not found')) : wait(id, { id, marks: 60 + id });

function partition(settled) {
  const ok = settled.filter((entry) => entry.status === 'fulfilled').map((entry) => entry.value);
  const failed = settled.filter((entry) => entry.status === 'rejected').map((entry) => entry.reason.message);
  return { ok, failed };
}

Promise.allSettled([1, 2, 3, 4].map(loadStudent)).then((settled) => {
  const { ok, failed } = partition(settled);
  console.log(ok.map((s) => s.id + ':' + s.marks).join(' '));
  console.log(failed);
});`,
            output: `1:61 2:62 4:64
[ 'student 3 not found' ]`,
            note: `Sorting into piles is also the right moment to log the failures. Do not drop them silently.`
          },
          {
            heading: `2.2 Mapping failures back to their inputs`,
            paragraphs: [
              `A rejection reason alone often does not say which input caused it. Because allSettled preserves order, you can zip the original inputs with the results and build a useful error report, or retry only the jobs that failed.`,
              `This is the pattern behind "send 200 notification emails and tell me which addresses bounced". You do not want to abort at the first bad address, and you do need to know which ones to try again.`
            ],
            analogy: `A courier returning from a delivery round hands you the list with a tick or a cross beside each house. The cross is only useful because it sits next to an address.`,
            code: `const wait = (ms, value) => new Promise((resolve) => setTimeout(resolve, ms, value));
const send = (address) =>
  address.endsWith('.invalid') ? Promise.reject(new Error('mailbox rejected')) : wait(5, 'sent');

async function main() {
  const addresses = ['ria@shop.test', 'oops@mail.invalid', 'dev@shop.test', 'x@y.invalid'];
  const settled = await Promise.allSettled(addresses.map(send));
  const retryList = addresses.filter((_, index) => settled[index].status === 'rejected');
  console.log('to retry:', retryList.join(', '));
}
main();`,
            output: `to retry: oops@mail.invalid, x@y.invalid`,
            note: `Index-based zipping is safe only because the output order matches the input order. Do not sort either array in between.`
          }
        ]
      },
      {
        heading: `3. Promise.race: the first one to settle wins`,
        paragraphs: [
          `Promise.race settles as soon as any input settles, in either direction. If the first input to finish fulfills, you get its value. If the first one to finish rejects, you get its error, even if a slower input would have succeeded.`,
          `The classic use is a timeout: race the real operation against a timer that rejects. Another is asking several mirrors the same question and taking the first answer, though for that Promise.any is often better because it ignores early failures.`,
          `Race has two properties that surprise people. The losers are not cancelled, and a race over an empty array never settles. It stays pending forever.`
        ],
        analogy: `Two taxis leave the airport for the same hotel and the passenger in the lobby just wants to know which arrives first. Whoever pulls up gets the story told, and the other taxi still drives all the way over.`,
        code: `const wait = (ms, value) => new Promise((resolve) => setTimeout(resolve, ms, value));

async function main() {
  const winner = await Promise.race([wait(40, 'mirror-eu'), wait(15, 'mirror-us'), wait(25, 'mirror-asia')]);
  console.log('first answer from', winner);
}
main();`,
        output: `first answer from mirror-us`,
        note: `Race tells you who was first, not who was best. Fast failures count as first.`,
        mistakes: [
          `Using race to pick the first success. A server that fails instantly wins the race and you get its error.`,
          `Racing against a timer and never clearing the timer, which keeps the process alive and holds memory for no reason.`
        ],
        subsections: [
          {
            heading: `3.1 Building a timeout wrapper`,
            paragraphs: [
              `A timeout wrapper races the real promise against a promise that rejects after a delay. Wrapping the logic in a function means every call site gets the same behavior and the same error message.`,
              `Clear the timer in a finally handler. If the real promise wins, the timer would otherwise stay scheduled until it fires, which delays process exit in scripts and wastes work in servers.`
            ],
            analogy: `A parking meter is a timeout: the car is allowed to stay, but once the clock runs out the outcome is a ticket. Paying and driving away early cancels the clock.`,
            code: `const wait = (ms, value) => new Promise((resolve) => setTimeout(resolve, ms, value));

function withTimeout(promise, ms, label) {
  let timer;
  const limit = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new Error(label + ' timed out after ' + ms + 'ms')), ms);
  });
  return Promise.race([promise, limit]).finally(() => clearTimeout(timer));
}

async function main() {
  console.log(await withTimeout(wait(10, 'weather ok'), 50, 'weather'));
  try {
    await withTimeout(wait(200, 'late'), 20, 'forecast');
  } catch (error) {
    console.log(error.message);
  }
}
main();`,
            output: `weather ok
forecast timed out after 20ms`,
            note: `The timed-out operation keeps going in the background. Pair this with an AbortSignal when the operation supports one.`
          },
          {
            heading: `3.2 Losers keep running and empty races hang`,
            paragraphs: [
              `Two edge cases are worth knowing before they bite you in production. First, the promises that lose the race are untouched. Their code runs, their callbacks fire, and their side effects land. Second, Promise.race([]) returns a promise that never settles. If you build the array from user data and it can be empty, guard for that.`,
              `One more detail: if the first promise to settle is a rejection, race rejects, even when a slower input would have fulfilled. That makes race a poor fit for "any mirror will do".`
            ],
            analogy: `Imagine two people dialing the same plumber. The first call is answered by an answering machine saying "we are closed". That is the first answer, and the race is over, even though the second caller would have reached a human a second later.`,
            code: `const wait = (ms, value) => new Promise((resolve) => setTimeout(resolve, ms, value));

async function main() {
  const log = [];
  const slow = wait(30).then(() => log.push('slow work still ran'));
  const quickFail = new Promise((_, reject) => setTimeout(reject, 5, new Error('quick failure')));
  try {
    await Promise.race([slow, quickFail]);
  } catch (error) {
    console.log('race rejected:', error.message);
  }

  let emptySettled = false;
  Promise.race([]).then(() => (emptySettled = true), () => (emptySettled = true));
  await wait(50);
  console.log(log.join(), '| empty race settled:', emptySettled);
}
main();`,
            output: `race rejected: quick failure
slow work still ran | empty race settled: false`,
            note: `A permanently pending promise is not an error, which is exactly why it is hard to debug. A hang with no message usually means one of these.`
          }
        ]
      },
      {
        heading: `4. Promise.any and AggregateError: the first success wins`,
        paragraphs: [
          `Promise.any is the optimistic cousin of race. It fulfills with the first input that fulfills and ignores rejections along the way. Only when every input has rejected does it reject, and then it uses a special error type called AggregateError.`,
          `An AggregateError carries a list of the individual errors in its errors property, in input order. Its message is a generic "All promises were rejected", so the useful information is in that array, not in the message.`,
          `Choose any when you have several interchangeable sources, such as mirrored servers or a cache plus a database, and any successful answer is fine. Choose race when failing quickly is also a legitimate answer.`
        ],
        analogy: `You text four friends asking if anyone can lend you a charger. The first yes ends your search, and the ones who say no or never reply do not matter. Only when all four say no do you have a problem.`,
        code: `const wait = (ms, value) => new Promise((resolve) => setTimeout(resolve, ms, value));
const fail = (ms, message) => new Promise((_, reject) => setTimeout(reject, ms, new Error(message)));

async function main() {
  const answer = await Promise.any([
    fail(5, 'mirror-eu is down'),
    wait(30, 'mirror-us'),
    wait(50, 'mirror-asia')
  ]);
  console.log('served by', answer);
}
main();`,
        output: `served by mirror-us`,
        note: `Promise.any needs Node 15 or newer. In older runtimes it is undefined and the call throws a TypeError.`,
        mistakes: [
          `Catching the error and logging error.message. You get "All promises were rejected" and no clue why. Read error.errors.`,
          `Assuming the first listed input is preferred. any picks the first to fulfill in time, not by position.`
        ],
        subsections: [
          {
            heading: `4.1 Inspecting an AggregateError`,
            paragraphs: [
              `When everything fails, the error you catch is an instance of AggregateError. It extends Error, so error.name is "AggregateError" and error.errors is an array of the original rejection reasons in the order the inputs were given.`,
              `Report the whole array. If you only look at the first entry you will fix one failure and be surprised that the other three remain.`
            ],
            analogy: `A building inspector who finds every room failing writes one report with a line per room. The headline says "failed inspection", but the lines tell you which pipes to fix.`,
            code: `const fail = (ms, message) => new Promise((_, reject) => setTimeout(reject, ms, new Error(message)));

async function main() {
  try {
    await Promise.any([fail(10, 'timeout from replica-1'), fail(5, 'auth refused by replica-2'), fail(15, 'DNS failed for replica-3')]);
  } catch (error) {
    console.log(error.name, '-', error.message);
    console.log(error instanceof AggregateError);
    error.errors.forEach((inner, index) => console.log(index, inner.message));
  }
}
main();`,
            output: `AggregateError - All promises were rejected
true
0 timeout from replica-1
1 auth refused by replica-2
2 DNS failed for replica-3`,
            note: `You can create your own with new AggregateError([err1, err2], 'message') when you collect errors in a loop.`
          },
          {
            heading: `4.2 A tiered fallback: cache, database, remote`,
            paragraphs: [
              `Combining any with a small label lets you answer a practical question: which source gave me the value? Wrap each source so it fulfills with an object that includes its name, then read the name from the winner.`,
              `Remember the tradeoff: all sources start at once, so you pay for the slower ones too. If the remote call is expensive, a sequential fallback chain (try the cache, then the database, then the remote) may be a better fit, and you can build that with a plain loop.`
            ],
            analogy: `Asking the whole office "does anyone know the wifi password?" gets a faster answer than walking from desk to desk, but it interrupts everyone.`,
            code: `const wait = (ms, value) => new Promise((resolve) => setTimeout(resolve, ms, value));
const missing = (ms) => new Promise((_, reject) => setTimeout(reject, ms, new Error('not found')));
const from = (source, promise) => promise.then((value) => ({ source, value }));

async function lookupPrice(sku) {
  return Promise.any([
    from('cache', missing(2)),
    from('database', wait(20, 49.5)),
    from('remote', wait(60, 51))
  ]);
}

lookupPrice('sku-33').then((hit) => console.log(hit.source, hit.value));`,
            output: `database 49.5`,
            note: `Label the winner. When cache hit rates drop, you want the logs to tell you without guessing.`
          }
        ]
      },
      {
        heading: `5. Promise.resolve and Promise.reject: building promises by hand`,
        paragraphs: [
          `Promise.resolve(value) returns a promise already fulfilled with the value, and Promise.reject(reason) returns one already rejected. They are shortcuts for "wrap this plain value so the caller can treat everything as a promise".`,
          `Promise.resolve has one subtle rule: if the argument is already a genuine promise created by the same constructor, you get that very same object back, not a new one. If the argument is a thenable, an object with a then method, Promise.resolve adopts its behavior and returns a real promise that follows it.`,
          `Under the hood, the then callbacks of an already settled promise still run asynchronously, as microtasks. A function that returns Promise.resolve(x) never calls its consumers synchronously, which keeps ordering predictable.`
        ],
        analogy: `A gift card with the balance already loaded is an instantly fulfilled promise. A card that was declined at activation is the rejected version. Either way, the cashier handles both through the same card reader.`,
        code: `const cache = new Map([['sku-9', { name: 'Desk lamp', stock: 4 }]]);

function getProduct(sku) {
  if (cache.has(sku)) return Promise.resolve(cache.get(sku));
  return Promise.reject(new Error('Unknown SKU ' + sku));
}

getProduct('sku-9').then((product) => console.log(product.name));
getProduct('sku-1').catch((error) => console.log(error.message));`,
        output: `Desk lamp
Unknown SKU sku-1`,
        note: `Rejecting with a plain string works but loses the stack trace. Reject with an Error.`,
        mistakes: [
          `Wrapping a promise in new Promise((resolve) => resolve(somePromise)) when it is already a promise. This is the "explicit promise construction" pitfall and it hides errors if you forget the reject path.`,
          `Calling Promise.reject() with no argument. The reason is undefined, and "catch (e) { console.log(e.message) }" fails with "Cannot read properties of undefined".`
        ],
        subsections: [
          {
            heading: `5.1 Identity: when you get the same promise back`,
            paragraphs: [
              `Promise.resolve is idempotent for native promises, which means wrapping a promise again costs nothing and returns the same object. The Promise constructor is different: resolving a new promise with an existing one creates a fresh promise that follows the old one.`,
              `Thenables get converted. Libraries that predate native promises, and hand-written objects with a then method, can be wrapped this way so the rest of your code can use ordinary promise methods.`
            ],
            analogy: `Handing someone a boarding pass that is already printed does not require printing another. Handing them a booking reference that has to be turned into a boarding pass does.`,
            code: `const original = Promise.resolve('ticket-77');
const wrapped = Promise.resolve(original);
const viaConstructor = new Promise((resolve) => resolve(original));

console.log(original === wrapped);
console.log(original === viaConstructor);

const legacyApi = { then(resolve) { resolve('from thenable'); } };
Promise.resolve(legacyApi).then((value) => console.log(value));`,
            output: `true
false
from thenable`,
            note: `A thenable whose then method throws becomes a rejected promise, which is another reason to normalize with Promise.resolve.`
          },
          {
            heading: `5.2 Normalizing sync-or-async functions`,
            paragraphs: [
              `Sometimes a function accepts a callback that may return a value or a promise, and may throw. Promise.resolve().then(() => callback()) turns all three cases into promise behavior: a returned value becomes fulfillment, a returned promise is followed, and a thrown error becomes a rejection.`,
              `An async arrow function does the same thing with less ceremony. The older style is still worth recognizing, because you will meet it in code written before async functions were common.`
            ],
            analogy: `A mail room scans every incoming item, letters and parcels alike, into one tracking system. Staff downstream never need to ask what kind of item it was.`,
            code: `function readSetting(key, source) {
  return Promise.resolve().then(() => source(key));
}

const syncSource = (key) => {
  if (key === 'bad') throw new Error('bad key');
  return key.toUpperCase();
};

readSetting('theme', syncSource).then((value) => console.log(value));
readSetting('bad', syncSource).catch((error) => console.log('rejected:', error.message));`,
            output: `THEME
rejected: bad key`,
            note: `Because the call runs inside then, the callback always starts on the next microtask, never synchronously.`
          }
        ]
      },
      {
        heading: `6. Concurrency patterns: limits, batches and retries`,
        paragraphs: [
          `Promise.all over ten thousand items starts ten thousand jobs at once. Servers answer with 429 Too Many Requests, databases run out of connections, and Node's own memory grows. In real programs you want parallelism with a ceiling.`,
          `The simplest controlled pattern is a pool of workers, often called lanes. Start a small number of async loops, and have each loop pull the next item from a shared index until the list is empty. Because JavaScript runs one piece of code at a time, incrementing a shared counter is safe.`,
          `Promise.all then waits for the lanes, not for the items, so you get a clean "all done" signal. This pattern also keeps results in order if you write each result to results[index].`
        ],
        analogy: `A bank with five counters and a hundred customers does not open a hundred counters. Each clerk calls the next number as soon as the previous customer leaves, and the queue drains steadily.`,
        code: `const wait = (ms, value) => new Promise((resolve) => setTimeout(resolve, ms, value));

async function runLimited(items, limit, worker) {
  const results = new Array(items.length);
  let next = 0;
  async function lane() {
    while (next < items.length) {
      const index = next++;
      results[index] = await worker(items[index], index);
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, lane));
  return results;
}

let active = 0;
let peak = 0;
runLimited([30, 10, 20, 10, 5, 15], 2, async (ms, index) => {
  active++;
  peak = Math.max(peak, active);
  await wait(ms);
  active--;
  return 'job' + index;
}).then((out) => console.log(out.join(','), 'peak', peak));`,
        output: `job0,job1,job2,job3,job4,job5 peak 2`,
        note: `The peak counter is a handy sanity check in tests: it proves the limit is real.`,
        mistakes: [
          `Using items.map(async ...) and calling it "limited". map starts every job immediately.`,
          `Sharing one index between lanes but incrementing it after the await. Two lanes then pick the same item. Increment before awaiting, as in the example.`
        ],
        subsections: [
          {
            heading: `6.1 Batching with Promise.all`,
            paragraphs: [
              `Batching is the blunt version of a pool: slice the list into chunks, run each chunk with Promise.all, and wait for the whole chunk before starting the next. It is easy to write and easy to read.`,
              `Its weakness is the slowest item in each chunk. If one job in a chunk of five takes ten times longer, four lanes sit idle. A pool avoids that, so choose batching when simplicity matters more than throughput.`
            ],
            analogy: `A ferry that waits to fill up, carries a full load across, and only then boards the next group. Everyone in a group leaves together, even when some were ready earlier.`,
            code: `const wait = (ms, value) => new Promise((resolve) => setTimeout(resolve, ms, value));

async function inBatches(items, size, worker) {
  const output = [];
  for (let start = 0; start < items.length; start += size) {
    const chunk = items.slice(start, start + size);
    console.log('batch of', chunk.length);
    output.push(...(await Promise.all(chunk.map(worker))));
  }
  return output;
}

inBatches([1, 2, 3, 4, 5, 6, 7], 3, (seat) => wait(5, 'seat-' + seat)).then((seats) => console.log(seats.length, 'booked'));`,
            output: `batch of 3
batch of 3
batch of 1
7 booked`,
            note: `Pick the batch size from what the downstream service can bear, not from a round number.`
          },
          {
            heading: `6.2 Retrying a flaky task`,
            paragraphs: [
              `Retries combine naturally with async functions: a loop, a try/catch, and a final throw when attempts run out. Keep the last error so the caller sees a real failure reason instead of a generic one.`,
              `In production you would add a delay between attempts, and usually grow the delay each time, so you do not hammer a service that is already struggling. The structure stays identical.`
            ],
            analogy: `Redialing a busy phone number: you try again a couple of times, and if it is still busy after the third try you give up and tell someone.`,
            code: `async function withRetry(task, attempts) {
  let lastError;
  for (let attempt = 1; attempt <= attempts; attempt++) {
    try {
      return await task(attempt);
    } catch (error) {
      lastError = error;
      console.log('attempt', attempt, 'failed:', error.message);
    }
  }
  throw lastError;
}

const flakyPayment = async (attempt) => {
  if (attempt < 3) throw new Error('gateway busy');
  return 'payment accepted on attempt ' + attempt;
};

withRetry(flakyPayment, 5).then(console.log);`,
            output: `attempt 1 failed: gateway busy
attempt 2 failed: gateway busy
payment accepted on attempt 3`,
            note: `Only retry errors that can plausibly succeed next time, like timeouts. Retrying a validation error just wastes attempts.`
          }
        ]
      }
    ],
    challenge: `Write firstSuccessful(tasks, label): tasks is an array of functions that each return a promise. Call them one at a time (not in parallel). Resolve with the first value that succeeds. If every task fails, reject with an AggregateError that contains all the individual errors. Test it with three fake mirrors where the first two fail.`,
    solution: `async function firstSuccessful(tasks) {
  const errors = [];
  for (const task of tasks) {
    try {
      return await task();
    } catch (error) {
      errors.push(error);
    }
  }
  throw new AggregateError(errors, 'every task failed');
}

const wait = (ms, value) => new Promise((resolve) => setTimeout(resolve, ms, value));
const down = (name) => () => Promise.reject(new Error(name + ' is down'));

async function main() {
  console.log(await firstSuccessful([down('eu'), down('us'), () => wait(5, 'asia answered')]));
  try {
    await firstSuccessful([down('eu'), down('us')]);
  } catch (error) {
    console.log(error.message, '|', error.errors.map((e) => e.message).join('; '));
  }
}
main();`,
    miniProject: {
      title: `Parallel report builder with timeouts and partial results`,
      description: [
        `Build a function that gathers four data sources for a daily shop report. Each source is a function returning a promise. The sources run in parallel, each is limited by a timeout, and the report is built from whatever succeeds.`,
        `This ties together Promise.race (timeouts), Promise.allSettled (partial success) and the rule that results keep input order, so each outcome can be matched back to its source name.`
      ],
      code: `const wait = (ms, value) => new Promise((resolve) => setTimeout(resolve, ms, value));

function withTimeout(promise, ms, label) {
  let timer;
  const limit = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new Error(label + ' timed out')), ms);
  });
  return Promise.race([promise, limit]).finally(() => clearTimeout(timer));
}

const sources = {
  sales: () => wait(20, { total: 1200 }),
  stock: () => wait(10, { low: 3 }),
  refunds: () => wait(200, { count: 1 }),
  staff: () => Promise.reject(new Error('HR service offline'))
};

async function buildReport() {
  const names = Object.keys(sources);
  const settled = await Promise.allSettled(names.map((name) => withTimeout(sources[name](), 60, name)));
  const report = {};
  settled.forEach((result, index) => {
    report[names[index]] =
      result.status === 'fulfilled' ? result.value : 'unavailable (' + result.reason.message + ')';
  });
  return report;
}

buildReport().then((report) => {
  Object.entries(report).forEach(([name, value]) => console.log(name + ':', JSON.stringify(value)));
});`,
      output: `sales: {"total":1200}
stock: {"low":3}
refunds: "unavailable (refunds timed out)"
staff: "unavailable (HR service offline)"`
    },
    commonMistakes: [
      `Believing Promise.all starts the work. It only observes promises that are already running, so create them first and combine them second.`,
      `Using await inside a for loop for independent requests and wondering why the page takes the sum of all delays.`,
      `Forgetting that Promise.all and Promise.race do not cancel the losers. Side effects of the slower jobs still happen.`,
      `Picking Promise.race when the goal is "first success". A fast failure wins the race. Use Promise.any.`,
      `Logging AggregateError.message. It is always "All promises were rejected"; the real reasons are in error.errors.`,
      `Using allSettled and never looking at the statuses, so every failure is silently swallowed.`,
      `Launching thousands of promises with Promise.all(items.map(...)) and overloading a server or database.`,
      `Racing against a timeout without clearing the timer, which keeps scripts alive and wastes resources.`
    ],
    bestPractices: [
      `Decide first: do I need everything (all), a report of everything (allSettled), the quickest answer (race), or any success (any). Then pick.`,
      `Create promises before awaiting them when the jobs are independent, and destructure the Promise.all result so each value has a name.`,
      `Wrap timeouts in one helper that clears its timer in finally, and use it everywhere instead of ad hoc races.`,
      `Cap concurrency with a lane-based pool for large lists, and pick the limit from what the downstream service tolerates.`,
      `Reject with Error objects, never with strings or undefined, so you always get a stack and a message.`,
      `Log every rejected entry from allSettled, even when the user sees only a friendly message.`,
      `Pass an AbortSignal to operations that support it if losing a race or hitting a timeout should actually stop the work.`
    ],
    prerequisites: [
      `You should be comfortable creating a promise and attaching then, catch and finally handlers, as covered in the Promise and Promise chaining lessons.`,
      `You should know how setTimeout schedules a callback, since the examples use it to simulate slow work.`,
      `Basic array methods like map and filter, and array destructuring, are used throughout.`
    ],
    summary: [
      `Promise.all fulfills with an array in input order and rejects at the first failure. It is the right tool when every part is required.`,
      `Promise.allSettled never rejects because of an input and returns status objects. Use it for partial results and reports, then actually read the statuses.`,
      `Promise.race settles with the first outcome of either kind, which makes it the building block for timeouts, but its losers keep running and an empty race never settles.`,
      `Promise.any resolves with the first success and rejects with an AggregateError carrying every reason in error.errors.`,
      `Promise.resolve returns the same object for a native promise, converts thenables, and is the simplest way to normalize values into promises.`,
      `Combinators observe running work. To limit parallel work, use a pool of lanes or batches rather than mapping everything at once.`,
      `Nothing here cancels work. Cancellation needs AbortController or cooperation from the operation itself.`
    ],
    reviewQuestions: [
      {
        question: `What is the difference between Promise.all and Promise.allSettled?`,
        answer: `Promise.all rejects as soon as one input rejects and otherwise gives you an array of values. Promise.allSettled waits for every input and always fulfills with an array of { status, value } or { status, reason } objects. Use all when every result is required and allSettled when partial success is acceptable.`
      },
      {
        question: `When would you choose Promise.any over Promise.race?`,
        answer: `Pick any when you want the first successful result and want early failures ignored, such as mirrored servers. Pick race when the first settlement counts either way, such as a timeout where a rejection from the timer is the expected answer. any rejects only if all inputs reject, with an AggregateError.`
      },
      {
        question: `Does Promise.all run promises in parallel? What happens to the others when one rejects?`,
        answer: `The promises are already running when you pass them in, so their work overlaps, but Promise.all itself does not start anything. If one rejects, Promise.all rejects immediately. The other promises are not cancelled and keep running, and their results are discarded.`
      },
      {
        question: `Implement a tiny version of Promise.all.`,
        answer: `Keep an array of results, a counter, and attach then to each input. Store each value at its index, decrement the counter, and resolve when it reaches zero. Reject on the first failure. Handle the empty array by resolving immediately.`,
        code: `function myAll(inputs) {
  return new Promise((resolve, reject) => {
    const items = Array.from(inputs);
    const results = new Array(items.length);
    let remaining = items.length;
    if (remaining === 0) return resolve(results);
    items.forEach((item, index) => {
      Promise.resolve(item).then((value) => {
        results[index] = value;
        if (--remaining === 0) resolve(results);
      }, reject);
    });
  });
}

myAll([1, Promise.resolve(2), 3]).then((values) => console.log(values.join(',')));`
      }
    ],
    faq: [
      {
        question: `Is Promise.all faster than awaiting promises one by one?`,
        answer: `For independent work, yes. Awaiting in sequence makes the total time the sum of all delays, while Promise.all lets the jobs overlap so the total is close to the slowest single job. It only helps when the jobs do not depend on each other and the work is waiting on I/O rather than using the CPU.`
      },
      {
        question: `How do I limit how many promises run at once in JavaScript?`,
        answer: `Use a small pool of async loops that share an index, as in runLimited above, or process the list in chunks with Promise.all per chunk. Libraries such as p-limit package the same idea, but no dependency is required.`
      },
      {
        question: `Why does Promise.any throw an AggregateError?`,
        answer: `Because it can fail with several reasons at once, one per input. AggregateError is an Error subclass that holds all of them in its errors array, so you can inspect each failure.`,
        code: `Promise.any([Promise.reject(new Error('a')), Promise.reject(new Error('b'))]).catch((error) =>
  console.log(error.errors.map((inner) => inner.message).join('+'))
);`
      },
      {
        question: `Can I cancel a promise that lost a Promise.race?`,
        answer: `No. Promises have no cancellation. You can ignore the result, or pass an AbortSignal to the underlying operation, such as fetch, and abort it when the race is decided.`
      }
    ],
    furtherReading: [
      { label: `MDN: Promise`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise` },
      { label: `MDN: Promise.allSettled()`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/allSettled` },
      { label: `MDN: AggregateError`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/AggregateError` },
      { label: `ECMAScript specification: Promise objects`, url: `https://tc39.es/ecma262/` }
    ],
    related: [
      { label: `Promises chaining`, path: `/javascript/v1/promises/promises-chaining` },
      { label: `Error handling with promises`, path: `/javascript/v1/promises/error-handling-with` },
      { label: `Microtasks`, path: `/javascript/v1/promises/microtasks` },
      { label: `Async/await`, path: `/javascript/v1/promises/async-await` }
    ],
    metaTitle: `Promise API in JavaScript: all, race, any | Learnbyte`,
    metaDescription: `Learn the JavaScript Promise API with real examples: Promise.all, allSettled, race and any, timeouts, AggregateError and concurrency limits for async code.`,
    keywords: [`javascript promise api`, `promise.all`, `promise.allsettled`, `promise.race`, `promise.any`, `aggregateerror`, `promise concurrency`],
    level: 'intermediate',
    readTime: 18
  },
  promisification: {
    title: `JavaScript Promisification: Turning Callback APIs into Promises`,
    subtitle: `Wrap old error-first callback functions so they work with then, catch and await, and learn where the wrapping can go wrong.`,
    introduction: [
      `A lot of useful JavaScript was written before promises existed. Older Node modules, browser APIs, vendor SDKs and your own five-year-old helpers all take a function as the last argument and call it later with the result. That style works, but it does not compose: you cannot await it, you cannot pass it to Promise.all, and a few steps of it turn into a staircase of nested functions.`,
      `Promisification is the small act of wrapping such a function so that it returns a promise instead. Once you can do it by hand, Node's util.promisify stops being magic, and you can handle the awkward cases where the built-in helper does not quite fit: callbacks with several results, methods that depend on this, and APIs that call back twice.`,
      `This lesson builds the wrapper from the ground up, shows util.promisify and its escape hatches, writes a reusable promisify helper of your own, and finishes with the traps that cause silent bugs.`
    ],
    sections: [
      {
        heading: `1. The error-first callback convention and a manual wrapper`,
        paragraphs: [
          `Node popularized one convention that almost every older API follows: the callback is the last argument, and its first parameter is an error. If the operation worked, the first argument is null or undefined and the result comes next. If it failed, the first argument is an Error and the rest are usually ignored.`,
          `A promise has two exits, fulfill and reject, which map neatly onto that convention. The wrapper creates a new Promise, calls the original function with a callback of its own, and inside that callback it decides: error present means reject, otherwise resolve.`,
          `Two details matter. The wrapper must be created per call, because every call needs its own promise. And the original function starts running as soon as the executor runs, which is immediately, so a wrapper returns an already running operation, exactly like a function that returns fetch(...).`
        ],
        analogy: `Think of a pizza shop that gives you a pager. The pager (callback) buzzes later, with either a ready pizza or a message that the oven broke. Promisifying is like asking the shop to give you a ticket instead, one that you can hand to someone else who will collect whatever turns up.`,
        code: `function loadBook(isbn, callback) {
  setTimeout(() => {
    if (isbn === '000') return callback(new Error('No such book'));
    callback(null, { isbn, title: 'Field Notes on Birds' });
  }, 10);
}

function loadBookAsync(isbn) {
  return new Promise((resolve, reject) => {
    loadBook(isbn, (error, book) => {
      if (error) reject(error);
      else resolve(book);
    });
  });
}

loadBookAsync('123').then((book) => console.log(book.title));
loadBookAsync('000').catch((error) => console.log('failed:', error.message));`,
        output: `Field Notes on Birds
failed: No such book`,
        note: `Keep the original function untouched. You add a promise-returning twin next to it, so old callers keep working.`,
        mistakes: [
          `Calling the original function outside the Promise executor. Any synchronous throw then escapes as a normal exception instead of becoming a rejection.`,
          `Writing "if (error) reject(error)" and then forgetting the else. After reject, the code still runs resolve(book) with undefined data. It is ignored, but the code looks wrong and confuses readers.`
        ],
        subsections: [
          {
            heading: `1.1 From a callback staircase to a flat async function`,
            paragraphs: [
              `The practical payoff shows up when steps depend on each other. With callbacks you nest one level per step and repeat the error check at every level. With promisified versions you write the steps in reading order and use a single try/catch.`,
              `Here the same three-step lookup is written both ways. Notice that the logic is identical; only the plumbing changes.`
            ],
            analogy: `Giving directions as "turn left, and when you reach the bakery, turn right, and when you see the school..." in a single breathless sentence is the nested version. A numbered list of steps is the flat one.`,
            code: `const getMember = (id, cb) => setTimeout(() => cb(null, { id, name: 'Asha' }), 5);
const getLoans = (member, cb) => setTimeout(() => cb(null, ['Dune', 'Emma']), 5);
const getFine = (loans, cb) => setTimeout(() => cb(null, loans.length * 0.5), 5);

const wrap = (fn) => (...args) => new Promise((resolve, reject) => {
  fn(...args, (error, value) => (error ? reject(error) : resolve(value)));
});

async function flat() {
  const member = await wrap(getMember)(1);
  const loans = await wrap(getLoans)(member);
  const fine = await wrap(getFine)(loans);
  console.log('flat fine:', fine);
}

getMember(1, (e1, member) => {
  if (e1) return console.log(e1);
  getLoans(member, (e2, loans) => {
    if (e2) return console.log(e2);
    getFine(loans, (e3, fine) => {
      if (e3) return console.log(e3);
      console.log('nested fine:', fine);
      flat();
    });
  });
});`,
            output: `nested fine: 1
flat fine: 1`,
            note: `Three nested levels already need three separate error checks. The async version needs none until you decide where to catch.`
          },
          {
            heading: `1.2 Why the first argument must never be resolved as data`,
            paragraphs: [
              `A very common first attempt is to pass resolve straight in as the callback: loadBook(isbn, resolve). It looks tidy and it is wrong. The callback receives the error in its first slot, so resolve gets the error as if it were a good value, and your promise fulfills with an Error object.`,
              `The symptom is nasty because nothing crashes. The code downstream gets an Error where it expected data, and you see strange messages like "Cannot read properties of undefined (reading 'title')" far from the real cause.`
            ],
            analogy: `If the pager buzzes with a note saying "oven broke", you do not carry that note to the counter and say "here is my pizza". You read the note first.`,
            code: `const readTemperature = (city, callback) =>
  setTimeout(() => (city === 'Atlantis' ? callback(new Error('Unknown city: Atlantis')) : callback(null, 21)), 5);

// Wrong way: the Error becomes a "successful" value
const wrong = (city) => new Promise((resolve) => readTemperature(city, resolve));

// Right way: look at the first argument
const right = (city) =>
  new Promise((resolve, reject) =>
    readTemperature(city, (error, value) => (error ? reject(error) : resolve(value)))
  );

wrong('Atlantis').then((value) => console.log('wrong way fulfilled with:', value instanceof Error ? 'an Error object' : value));
right('Atlantis').catch((error) => console.log('right way rejected:', error.message));`,
            output: `wrong way fulfilled with: an Error object
right way rejected: Unknown city: Atlantis`,
            note: `The only time resolve can be passed directly is an API that has no error argument at all. Check the docs before assuming.`
          }
        ]
      },
      {
        heading: `2. Callbacks that deliver more than one value`,
        paragraphs: [
          `A promise fulfills with exactly one value. If the callback is called as callback(null, temperature, humidity), the second result has nowhere to go. The wrapper written in the previous section would resolve with the temperature and silently throw the humidity away.`,
          `You have two choices: bundle the extra values into an object or an array, or accept that you only care about the first. Bundling is almost always better, because named fields are self-explanatory at the call site and survive refactoring.`,
          `Remember that resolve(a, b) is not an error in JavaScript. The extra argument is simply ignored, which is why this bug stays hidden until someone asks "where did the humidity go?".`
        ],
        analogy: `A courier hands you a single box. If the sender wanted to send both a jacket and a pair of shoes, they have to be packed into one box with a packing slip. Otherwise one item is left on the doorstep.`,
        code: `function readStation(stationId, callback) {
  setTimeout(() => callback(null, 18.5, 64), 5);
}

// Wrong way: humidity is dropped silently
const lossy = new Promise((resolve, reject) =>
  readStation('st-1', (error, temp, humidity) => (error ? reject(error) : resolve(temp, humidity)))
);

// Right way: bundle into one object
const full = new Promise((resolve, reject) =>
  readStation('st-1', (error, temp, humidity) => (error ? reject(error) : resolve({ temp, humidity })))
);

lossy.then((value) => console.log('lossy:', value));
full.then((reading) => console.log('full:', reading.temp, reading.humidity));`,
        output: `lossy: 18.5
full: 18.5 64`,
        note: `If you pick an array instead of an object, document the order. Destructuring an array by position is where mixups happen.`,
        mistakes: [
          `Calling resolve(a, b) and assuming both reach the caller. Only a does.`,
          `Resolving with an array of values in one place and an object in another place in the same codebase, so every caller has to remember which one.`
        ],
        subsections: [
          {
            heading: `2.1 Naming the results with a small helper`,
            paragraphs: [
              `Writing the bundling by hand for every function is tedious. A helper that accepts a list of names can turn positional callback arguments into an object. The names are the documentation: promisifyNamed(fn, ['kg', 'unit']) says exactly what the callback delivers.`,
              `This is the same trick Node itself uses for a few built-in functions that have custom promisified versions returning objects.`
            ],
            analogy: `A form with labelled boxes ("name", "date of birth") is easier to read than one that just says "fill in five things in order".`,
            code: `function promisifyNamed(fn, names) {
  return (...args) =>
    new Promise((resolve, reject) => {
      fn(...args, (error, ...values) => {
        if (error) return reject(error);
        resolve(Object.fromEntries(names.map((name, index) => [name, values[index]])));
      });
    });
}

const weighParcel = (parcelId, callback) => setTimeout(() => callback(null, 2.4, 'kg', 'checked'), 5);

promisifyNamed(weighParcel, ['weight', 'unit', 'status'])('P-100').then((result) => {
  console.log(result.weight + ' ' + result.unit + ' (' + result.status + ')');
});`,
            output: `2.4 kg (checked)`,
            note: `If the callback delivers fewer values than names, the missing fields are undefined, not errors.`
          },
          {
            heading: `2.2 Success and failure as two separate callbacks`,
            paragraphs: [
              `Some older APIs do not use the error-first convention. They take two callbacks, one for success and one for failure, in that order. This is the easy case: you hand the promise's resolve and reject straight over.`,
              `Other APIs take a single callback with no error parameter at all, for example "tell me when this is ready". There, only resolve is needed. The skill is reading the documented signature before you choose a wrapper.`
            ],
            analogy: `A restaurant that gives you a green card to wave when the food is ready and a red card to wave if something is wrong. You do not decode one signal; you hand over the right card for the right event.`,
            code: `function findFreeSpot(lot, onFound, onFull) {
  setTimeout(() => (lot === 'north' ? onFound('A-12') : onFull(new Error(lot + ' lot is full'))), 5);
}

const findFreeSpotAsync = (lot) =>
  new Promise((resolve, reject) => findFreeSpot(lot, resolve, reject));

findFreeSpotAsync('north').then((spot) => console.log('spot', spot));
findFreeSpotAsync('south').catch((error) => console.log(error.message));`,
            output: `spot A-12
south lot is full`,
            note: `Passing resolve and reject directly is safe because they ignore extra calls, but see the section on callbacks that fire twice.`
          }
        ]
      },
      {
        heading: `3. util.promisify in Node`,
        paragraphs: [
          `Node ships a standard wrapper: util.promisify(fn) returns a new function that behaves like fn, minus the final callback argument, and returns a promise. It assumes the error-first convention, so it only works on functions that follow it.`,
          `Internally it does what you wrote in section 1. It adds its own callback as the last argument, rejects when the first argument is truthy, and resolves with the second argument otherwise. A few core functions carry a special marker so that promisify returns a custom version instead, for example setTimeout and fs.exists.`,
          `It is available in every supported Node version and it is the preferred first choice in Node code. In the browser there is no util module, so you write the helper yourself.`
        ],
        analogy: `A power adapter at an airport. The plug on the wall and the plug on your charger are the same electricity with different shapes, and one small adapter makes them fit.`,
        code: `const { promisify } = require('node:util');

function convertCurrency(amount, rate, callback) {
  setTimeout(() => {
    if (rate <= 0) return callback(new Error('Invalid rate'));
    callback(null, amount * rate);
  }, 5);
}

const convert = promisify(convertCurrency);

async function main() {
  console.log((await convert(100, 0.012)).toFixed(2));
  try {
    await convert(100, 0);
  } catch (error) {
    console.log('error:', error.message);
  }
}
main();`,
        output: `1.20
error: Invalid rate`,
        note: `promisify returns a new function. It does not modify the original, so convertCurrency still works with callbacks.`,
        mistakes: [
          `Using promisify on a function that is not error-first. You get a promise that fulfills with the first argument even when it is meant as the result, and TypeErrors like "callback is not a function" if the callback position is not last.`,
          `Calling promisify inside a hot loop. It creates a new wrapper each time. Create it once at module level and reuse it.`
        ],
        subsections: [
          {
            heading: `3.1 Custom promisified versions with util.promisify.custom`,
            paragraphs: [
              `Not every callback API fits the standard pattern. setTimeout takes the callback first and the delay second, so a naive wrapper would break. Node solves this by attaching a function under the symbol util.promisify.custom, and promisify returns that function instead of building a generic one.`,
              `You can do the same for your own functions. It is useful when you publish a library with a callback API and want users of promisify to get a nicer result, such as an object instead of a positional list.`
            ],
            analogy: `A shop that sells a printer with a normal USB plug, but ships its own special cable for the one model that has an odd port. The generic adapter is skipped because the right cable is already in the box.`,
            code: `const { promisify } = require('node:util');

const sleep = promisify(setTimeout);
sleep(10, 'woke up').then((value) => console.log(value));

function legacyPing(host, callback) {
  callback(null, 'pong from ' + host);
}
legacyPing[promisify.custom] = (host) => Promise.resolve('custom pong for ' + host);

promisify(legacyPing)('db-1').then(console.log);`,
            output: `custom pong for db-1
woke up`,
            note: `The custom version prints first because it resolves immediately, while the sleep waits ten milliseconds.`
          },
          {
            heading: `3.2 Methods lose their this`,
            paragraphs: [
              `Promisifying a method by pulling it off its object gives you a bare function, and calling that function later has no object to run against. Inside the method, this is undefined, and you see errors like "TypeError: Cannot read properties of undefined (reading 'count')".`,
              `The fix is the same as for any detached method: bind it, wrap it in an arrow function, or pass the object into the call. Because promisify forwards this from the call, calling the wrapper as counter.tickAsync() also works if you assign it onto the object.`
            ],
            analogy: `A remote control taken out of its box and tried without the TV. It still has buttons, but there is nothing for them to act on.`,
            code: `const { promisify } = require('node:util');

class TicketCounter {
  constructor() {
    this.sold = 0;
  }
  sell(callback) {
    this.sold++;
    setTimeout(() => callback(null, this.sold), 1);
  }
}

const counter = new TicketCounter();

// Wrong way: detached from counter
const detached = promisify(counter.sell);
detached().catch((error) => console.log('wrong way:', error.constructor.name));

// Right way: bind to the instance
const bound = promisify(counter.sell).bind(counter);
bound().then((sold) => console.log('right way, sold =', sold));`,
            output: `wrong way: TypeError
right way, sold = 1`,
            note: `The same problem hits fs methods taken from custom wrappers and database connection objects. Bind first, promisify second, or the reverse with bind afterwards.`
          }
        ]
      },
      {
        heading: `4. Writing your own generic promisify helper`,
        paragraphs: [
          `Writing your own is a ten-line exercise and it teaches you what util.promisify actually does. The helper takes a function and returns a new function. The new function collects its arguments, appends a callback, and returns a promise built around that callback.`,
          `Use a regular function expression for the returned wrapper, not an arrow function, if you want it to pass this along to the original. Arrow functions capture this lexically and cannot be rebound.`,
          `The same helper works in the browser and in Node, which matters when you target both. You can extend it with options for multiple results, which you will do in a moment.`
        ],
        analogy: `A translator who stands between two people who speak different languages. Whatever one says gets converted into the other's language, in both directions, without either person changing how they talk.`,
        code: `function toPromise(fn) {
  return function (...args) {
    return new Promise((resolve, reject) => {
      fn.call(this, ...args, (error, value) => {
        if (error) reject(error);
        else resolve(value);
      });
    });
  };
}

const loadWeather = (city, callback) =>
  setTimeout(() => callback(null, { city, tempC: 24 }), 5);

const loadWeatherAsync = toPromise(loadWeather);

async function main() {
  const report = await loadWeatherAsync('Pune');
  console.log(report.city + ' is ' + report.tempC + ' C');
}
main();`,
        output: `Pune is 24 C`,
        note: `Name it clearly in your codebase, since toPromise or promisify collides in people's heads with util.promisify.`,
        mistakes: [
          `Using an arrow function for the returned wrapper and then wondering why this is undefined when the original is a method.`,
          `Spreading args after the callback, like fn(callback, ...args). The callback must be last for error-first APIs.`
        ],
        subsections: [
          {
            heading: `4.1 Keeping methods working with this`,
            paragraphs: [
              `Because the wrapper is a normal function and forwards this with call, you can attach the wrapped version to the same object and the method keeps access to the object's fields.`,
              `This is the quickest way to give an old service object a modern face: add an Async twin of each method, keep the callback versions around while callers are migrated, and delete the originals later.`
            ],
            analogy: `Adding a second door to a shop. The same counter and the same staff, a new entrance for people who prefer it.`,
            code: `function toPromise(fn) {
  return function (...args) {
    return new Promise((resolve, reject) => {
      fn.call(this, ...args, (error, value) => (error ? reject(error) : resolve(value)));
    });
  };
}

const wallet = {
  balance: 50,
  charge(amount, callback) {
    setTimeout(() => {
      if (amount > this.balance) return callback(new Error('Insufficient funds'));
      this.balance -= amount;
      callback(null, this.balance);
    }, 5);
  }
};
wallet.chargeAsync = toPromise(wallet.charge);

async function main() {
  console.log('left:', await wallet.chargeAsync(20));
  await wallet.chargeAsync(100).catch((error) => console.log(error.message));
}
main();`,
            output: `left: 30
Insufficient funds`,
            note: `This works only because chargeAsync is called as wallet.chargeAsync(...). Extract it into a variable and the same this problem returns.`
          },
          {
            heading: `4.2 A multiArgs option`,
            paragraphs: [
              `Adding one option lets the same helper handle callbacks with several results. When multiArgs is true, the promise fulfills with an array of every value after the error. When it is false, you keep the single-value behavior.`,
              `This is a good example of a design rule: add options to a helper only when you have a real second use case in front of you. Here you do, because section 2 showed APIs that deliver more than one value.`
            ],
            analogy: `A cashier who by default hands you only the receipt, but who puts the receipt, the coupon and the warranty card in a bag if you say "I would like everything".`,
            code: `function toPromise(fn, { multiArgs = false } = {}) {
  return function (...args) {
    return new Promise((resolve, reject) => {
      fn.call(this, ...args, (error, ...values) => {
        if (error) return reject(error);
        resolve(multiArgs ? values : values[0]);
      });
    });
  };
}

const measure = (callback) => setTimeout(() => callback(null, 7.2, 'km/h', 'north'), 5);

toPromise(measure)().then((value) => console.log('single:', value));
toPromise(measure, { multiArgs: true })().then((values) => console.log('all:', values.join(' ')));`,
            output: `single: 7.2
all: 7.2 km/h north`,
            note: `An empty callback (callback(null)) gives values[0] as undefined and an empty array with multiArgs, which is exactly what you want.`
          }
        ]
      },
      {
        heading: `5. Pitfalls: callbacks that fire twice, synchronously, or throw`,
        paragraphs: [
          `A promise settles once. The first call to resolve or reject wins, and anything afterwards is ignored without a warning. That is a nice property in most code and an unpleasant one when the underlying callback API fires more than once. A second call carrying an error will vanish, and you will never hear about it.`,
          `Two other behaviors matter. A callback that fires synchronously, before the original function returns, still produces a promise whose then handlers run asynchronously. And if the original function throws synchronously, the throw inside the executor turns into a rejection, which is usually what you want.`,
          `Finally, remember that APIs that call back repeatedly, like streams and event emitters, are not a fit for promisification at all. A promise cannot represent a sequence of values. For those you need an async iterator or a different pattern.`
        ],
        analogy: `A doorbell that rings twice. Someone who answers after the first ring has already left the porch to open the door, and the second ring is never answered by anyone.`,
        code: `function downloadReceipt(orderId, callback) {
  setTimeout(() => callback(null, 'receipt for ' + orderId), 5);
  setTimeout(() => callback(new Error('late checksum failure')), 15);
}

let calls = 0;
const promise = new Promise((resolve, reject) => {
  downloadReceipt('A-7', (error, value) => {
    calls++;
    if (error) reject(error);
    else resolve(value);
  });
});

promise.then((value) => console.log(value));
setTimeout(() => console.log('callback calls:', calls, '- the second one was swallowed'), 30);`,
        output: `receipt for A-7
callback calls: 2 - the second one was swallowed`,
        note: `If a double callback is a bug in the library you wrap, log it in the wrapper instead of letting the promise hide it.`,
        mistakes: [
          `Trusting that a second reject will surface. It will not; the promise is already settled.`,
          `Promisifying an event emitter's 'data' event. The promise settles with the first chunk and every later chunk is lost.`
        ],
        subsections: [
          {
            heading: `5.1 Synchronous callbacks and synchronous throws`,
            paragraphs: [
              `Some callback APIs call you back immediately when the answer is cached. If the wrapper uses a promise, the consumer still gets the result in a later microtask, so the surrounding code keeps its consistent order: everything after the call runs first.`,
              `If the original function validates its input and throws before it ever calls the callback, the throw happens inside the Promise executor and becomes a rejection. You can handle it with catch like any other async failure, with no extra try/catch around the call.`
            ],
            analogy: `A receptionist who always says "I will call you back" even when the answer is sitting on her desk. It sounds slow, but every caller gets the same experience in the same order.`,
            code: `function toPromise(fn) {
  return (...args) =>
    new Promise((resolve, reject) => {
      fn(...args, (error, value) => (error ? reject(error) : resolve(value)));
    });
}

function cachedLookup(key, callback) {
  callback(null, 'cached ' + key); // fires synchronously
}
function strictLookup(path, callback) {
  if (!path) throw new TypeError('path is required');
  callback(null, 'ok');
}

console.log('before');
toPromise(cachedLookup)('k1').then((value) => console.log(value));
toPromise(strictLookup)('').catch((error) => console.log('rejected:', error.message));
console.log('after');`,
            output: `before
after
cached k1
rejected: path is required`,
            note: `The order "before, after, then results" is the contract that makes promises predictable. Do not try to make it synchronous.`
          },
          {
            heading: `5.2 Throwing inside the callback`,
            paragraphs: [
              `An exception thrown inside the callback you pass to the original function, after it has been called asynchronously, is outside the Promise executor. It is not caught, it reaches the event loop as an uncaught exception, and in Node it terminates the process.`,
              `The safe habit is to keep the wrapper callback tiny, only reject or resolve, and do all your real work in then handlers where thrown errors become rejections.`
            ],
            analogy: `Handing a courier a sealed envelope versus asking the courier to open it and do your paperwork at the door. Only the first keeps your mistakes off their route.`,
            code: `const readConfig = (name, callback) => setTimeout(() => callback(null, '{"port": 8080}'), 5);

const readConfigAsync = (name) =>
  new Promise((resolve, reject) =>
    readConfig(name, (error, text) => (error ? reject(error) : resolve(text)))
  );

// Right way: parse inside then, so a failure becomes a rejection
readConfigAsync('app')
  .then((text) => JSON.parse(text).port)
  .then((port) => console.log('port', port));

readConfigAsync('app')
  .then((text) => JSON.parse(text + 'oops'))
  .catch((error) => console.log('caught', error.name));`,
            output: `port 8080
caught SyntaxError`,
            note: `Wrong way would be calling JSON.parse(text) inside the wrapper callback itself. A bad file would then crash the process instead of rejecting.`
          }
        ]
      },
      {
        heading: `6. Promisifying whole modules, going back, and built-in promise APIs`,
        paragraphs: [
          `Real projects rarely have a single callback function. A legacy service object might expose a dozen methods. A tiny loop that builds an Async twin for each named method turns the whole object into a promise-friendly API in a few lines.`,
          `Before wrapping anything yourself, check whether the platform already did it. Node ships promise versions of its main modules (fs/promises, timers/promises, dns/promises, stream/promises) and events.once for waiting on an event. Wrapping those by hand adds noise and risk for no benefit.`,
          `Going the other direction is occasionally needed too. When a library insists on a callback and you have an async function, util.callbackify gives you the reverse adapter.`
        ],
        analogy: `Retrofitting a whole library with a new card catalog is a bigger job than relabelling one book, but the process is the same for each book, so you do it with a checklist rather than by hand.`,
        code: `function promisifyMethods(target, names) {
  const twin = {};
  for (const name of names) {
    twin[name] = (...args) =>
      new Promise((resolve, reject) => {
        target[name](...args, (error, value) => (error ? reject(error) : resolve(value)));
      });
  }
  return twin;
}

const legacyCatalog = {
  find: (isbn, cb) => setTimeout(() => cb(null, { isbn, copies: 2 }), 5),
  reserve: (isbn, member, cb) => setTimeout(() => cb(null, member + ' reserved ' + isbn), 5)
};

const catalog = promisifyMethods(legacyCatalog, ['find', 'reserve']);

async function main() {
  const book = await catalog.find('978-1');
  if (book.copies > 0) console.log(await catalog.reserve(book.isbn, 'Ravi'));
}
main();`,
        output: `Ravi reserved 978-1`,
        note: `If a method uses this inside, call it as target[name](...) as shown, so this stays the original object.`,
        mistakes: [
          `Promisifying every method blindly, including ones that are synchronous or that return values directly. Those have no callback, and the wrapper hangs forever waiting for one.`,
          `Forgetting that wrappers for stream-based methods (createReadStream) cannot work, since they return an object, not a result via callback.`
        ],
        subsections: [
          {
            heading: `6.1 util.callbackify: the reverse direction`,
            paragraphs: [
              `callbackify takes an async function and returns a function that takes a callback as the last argument. When the promise fulfills, the callback is called with null and the value. When it rejects, the callback is called with the error as the first argument.`,
              `You need it when you must plug modern code into an older framework, such as a plugin hook that insists on node-style callbacks. One oddity: if a promise rejects with a falsy value, callbackify wraps it in an Error, since a falsy first argument would look like success.`
            ],
            analogy: `A bilingual phone operator who can take a request in either language, so old and new departments can still talk to each other.`,
            code: `const { callbackify } = require('node:util');

async function priceWithTax(net) {
  if (net < 0) throw new Error('Negative price');
  return Math.round(net * 118) / 100;
}

const priceWithTaxCb = callbackify(priceWithTax);

priceWithTaxCb(100, (error, total) => console.log(error ? error.message : 'total ' + total));
priceWithTaxCb(-1, (error, total) => console.log(error ? error.message : 'total ' + total));`,
            output: `total 118
Negative price`,
            note: `The callback runs on a later tick, in a microtask, never synchronously. A thrown error inside the callback becomes an uncaught exception, so keep it simple.`
          },
          {
            heading: `6.2 Use the built-in promise APIs when they exist`,
            paragraphs: [
              `Prefer require('node:fs/promises') over promisify(fs.readFile). It is shorter, supports the newer features, and gets optimized in future releases. The same goes for timers/promises, which gives you setTimeout that returns a promise, and for events.once, which turns "wait for this one event" into an awaitable.`,
              `Check the Node documentation page for each module. If a section is named "Promises API", that is your answer.`
            ],
            analogy: `Buying a ready-made cake instead of buying flour and building a mixing machine first. When the bakery already exists, use it.`,
            code: `const fs = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
const { setTimeout: delay } = require('node:timers/promises');
const { once, EventEmitter } = require('node:events');

async function main() {
  const file = path.join(os.tmpdir(), 'learnbyte-note.txt');
  await fs.writeFile(file, 'remember the milk');
  console.log(await fs.readFile(file, 'utf8'));
  await fs.unlink(file);

  const kitchen = new EventEmitter();
  delay(5).then(() => kitchen.emit('ready', 'soup'));
  const [dish] = await once(kitchen, 'ready');
  console.log('ready:', dish);
}
main();`,
            output: `remember the milk
ready: soup`,
            note: `events.once rejects if the emitter fires an 'error' event first, which is exactly the error-first behavior you want.`
          }
        ]
      }
    ],
    challenge: `Write promisifyWithTimeout(fn, ms). It returns a function that calls fn with the given arguments plus an error-first callback and returns a promise. If the callback has not been called after ms milliseconds, the promise rejects with an Error whose message says the call timed out. A callback that arrives late must be ignored. Test it with one fast and one slow fake API.`,
    solution: `function promisifyWithTimeout(fn, ms) {
  return (...args) =>
    new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error('timed out after ' + ms + 'ms')), ms);
      fn(...args, (error, value) => {
        clearTimeout(timer);
        if (error) reject(error);
        else resolve(value);
      });
    });
}

const fastApi = (name, cb) => setTimeout(() => cb(null, 'hello ' + name), 5);
const slowApi = (name, cb) => setTimeout(() => cb(null, 'hello ' + name), 100);

async function main() {
  console.log(await promisifyWithTimeout(fastApi, 30)('Mira'));
  try {
    await promisifyWithTimeout(slowApi, 30)('Mira');
  } catch (error) {
    console.log(error.message);
  }
}
main();`,
    miniProject: {
      title: `Library desk adapter`,
      description: [
        `A legacy library system exposes three callback methods. Wrap them in promises with a generic helper, then write a single async function that checks out a book: find it, check the member's fines, reserve it, and report problems clearly.`,
        `The project combines the error-first wrapper, binding of this, bundled multi-value results and error handling with one try/catch.`
      ],
      code: `function promisifyMethods(target, names) {
  const twin = {};
  for (const name of names) {
    twin[name] = (...args) =>
      new Promise((resolve, reject) => {
        target[name](...args, (error, ...values) => {
          if (error) reject(error);
          else resolve(values.length > 1 ? values : values[0]);
        });
      });
  }
  return twin;
}

const legacyDesk = {
  stock: { 'sql-basics': 1, 'rust-intro': 0 },
  fines: { asha: 0, ravi: 4.5 },
  findBook(title, cb) {
    setTimeout(() => (title in this.stock ? cb(null, title, this.stock[title]) : cb(new Error('Unknown title: ' + title))), 3);
  },
  getFine(member, cb) {
    setTimeout(() => cb(null, this.fines[member] ?? 0), 3);
  },
  reserve(title, member, cb) {
    setTimeout(() => cb(null, member + ' has ' + title), 3);
  }
};

const desk = promisifyMethods(legacyDesk, ['findBook', 'getFine', 'reserve']);

async function checkout(title, member) {
  try {
    const [, copies] = await desk.findBook(title);
    if (copies === 0) throw new Error('No copies left of ' + title);
    const fine = await desk.getFine(member);
    if (fine > 0) throw new Error(member + ' owes ' + fine.toFixed(2));
    return await desk.reserve(title, member);
  } catch (error) {
    return 'Refused: ' + error.message;
  }
}

async function main() {
  for (const [title, member] of [['sql-basics', 'asha'], ['sql-basics', 'ravi'], ['rust-intro', 'asha'], ['go-guide', 'asha']]) {
    console.log(await checkout(title, member));
  }
}
main();`,
      output: `asha has sql-basics
Refused: ravi owes 4.50
Refused: No copies left of rust-intro
Refused: Unknown title: go-guide`
    },
    commonMistakes: [
      `Passing resolve directly as the callback to an error-first API, so errors become "successful" values.`,
      `Calling resolve with more than one argument and expecting every value to reach the caller.`,
      `Promisifying a method without binding it, then hitting "TypeError: Cannot read properties of undefined" inside the method.`,
      `Using util.promisify on a function that is not error-first or does not put the callback last.`,
      `Doing risky work inside the wrapper's callback, where a throw becomes an uncaught exception instead of a rejection.`,
      `Promisifying APIs that call back repeatedly, such as streams and event emitters, and losing every call after the first.`,
      `Hand-wrapping fs, timers or events when a promise-based version already exists in Node.`
    ],
    bestPractices: [
      `Create each promisified function once at module level and reuse it.`,
      `Prefer the built-in promise APIs (fs/promises, timers/promises, events.once) over wrapping callbacks yourself.`,
      `Keep the wrapper callback to exactly two jobs: reject on error, resolve with data. Do all other work in then or after await.`,
      `Bundle multiple callback results into a named object so callers do not depend on positional order.`,
      `Bind or call methods through their owner so this stays correct.`,
      `Keep the original callback function and expose a promise-based twin next to it while callers migrate.`,
      `Add a timeout around promisified calls to services that can hang, because a callback that never fires is a promise that never settles.`
    ],
    prerequisites: [
      `You should understand callbacks and the error-first convention from the Callbacks lesson.`,
      `You need a working knowledge of creating and consuming promises with new Promise, then and catch.`,
      `Node examples use require; if you run them in an ES module, switch to import syntax.`
    ],
    summary: [
      `Promisification wraps a callback API so it returns a promise: reject if the first callback argument is an error, otherwise resolve with the result.`,
      `Never pass resolve directly as the callback to an error-first function; the error ends up as a successful value.`,
      `A promise fulfills with one value, so bundle several callback results into an object or an array.`,
      `util.promisify handles the standard case and honors custom implementations for functions like setTimeout. Detached methods need bind.`,
      `A generic helper is a few lines long; use a regular function for the returned wrapper if you want this to pass through.`,
      `A callback that fires twice is half ignored by the promise, and event-style APIs that fire repeatedly cannot be promisified.`,
      `Check for built-in promise modules before writing a wrapper, and use util.callbackify to go the other way.`
    ],
    reviewQuestions: [
      {
        question: `What does util.promisify do, and what does it require of the function you give it?`,
        answer: `It returns a function that returns a promise. It appends its own error-first callback as the last argument. The original must therefore take the callback as the last parameter and call it with (error, value). If the function carries util.promisify.custom, that custom version is returned instead.`
      },
      {
        question: `Why does the following wrapper lose data, and how do you fix it?`,
        answer: `A promise carries only one fulfillment value, so resolve(temp, humidity) delivers temp and drops humidity. Resolve with an object or an array instead.`,
        code: `// lossy
new Promise((resolve) => setTimeout(() => resolve(18.5, 64), 1)).then((v) => console.log('lossy:', v));
// fixed
new Promise((resolve) => setTimeout(() => resolve({ temp: 18.5, humidity: 64 }), 1)).then((v) => console.log('fixed:', v.temp, v.humidity));`
      },
      {
        question: `What happens if a callback API calls its callback twice and you have promisified it?`,
        answer: `The first call settles the promise. Later calls to resolve or reject are ignored silently, so a late error is lost. Log or count calls in the wrapper if you suspect a double callback.`
      },
      {
        question: `Why can't you promisify an event emitter or a stream with util.promisify?`,
        answer: `They emit many values over time. A promise settles once, so it can represent only a single result. Use events.once for a single event, or an async iterator (for await) for a sequence.`
      }
    ],
    faq: [
      {
        question: `How do I convert a callback function to a promise in JavaScript?`,
        answer: `Return new Promise from a wrapper, call the original with an error-first callback, reject if the error argument is set and resolve with the value otherwise. In Node you can use util.promisify instead.`,
        code: `const wrap = (fn) => (...args) =>
  new Promise((resolve, reject) => fn(...args, (e, v) => (e ? reject(e) : resolve(v))));
wrap((a, b, cb) => cb(null, a + b))(2, 3).then(console.log);`
      },
      {
        question: `Is util.promisify deprecated?`,
        answer: `No. It is stable and still the standard way to wrap a callback function. What has changed is that most core modules now offer promise versions directly, so you often do not need it for those.`
      },
      {
        question: `How do I promisify a function with multiple callback arguments?`,
        answer: `Resolve with an object or array that contains all the values, because a promise can only fulfill with one value. A small helper that takes a list of names makes it readable.`
      },
      {
        question: `Why does my promisified method say this is undefined?`,
        answer: `The method was detached from its object before being wrapped. Bind it with promisify(obj.method).bind(obj), or call it through the object it belongs to.`
      }
    ],
    furtherReading: [
      { label: `Node.js: util.promisify`, url: `https://nodejs.org/api/util.html#utilpromisifyoriginal` },
      { label: `Node.js: util.callbackify`, url: `https://nodejs.org/api/util.html#utilcallbackifyoriginal` },
      { label: `Node.js: fs promises API`, url: `https://nodejs.org/api/fs.html#promises-api` },
      { label: `MDN: Using promises`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Using_promises` }
    ],
    related: [
      { label: `Callbacks`, path: `/javascript/v1/promises/callbacks` },
      { label: `Promise basics`, path: `/javascript/v1/promises/promise` },
      { label: `Promise API`, path: `/javascript/v1/promises/promise-API` },
      { label: `Async/await`, path: `/javascript/v1/promises/async-await` }
    ],
    metaTitle: `JavaScript Promisification and util.promisify | Learnbyte`,
    metaDescription: `JavaScript promisification explained: wrap callback APIs in promises, use util.promisify, handle many-argument callbacks, this binding and double callbacks.`,
    keywords: [`javascript promisification`, `util.promisify`, `callback to promise`, `error-first callback`, `util.callbackify`, `promisify function`],
    level: 'intermediate',
    readTime: 16
  },
  microtasks: {
    title: `JavaScript Microtasks and the Event Loop: Promise vs setTimeout Order`,
    subtitle: `Learn why promise callbacks always run before timers, how the two queues interact, and how to predict the output of tricky ordering puzzles.`,
    introduction: [
      `Sooner or later you hit a snippet where a setTimeout with a delay of zero prints after a promise that was created later, and you wonder who broke the rules. Nobody did. JavaScript keeps more than one waiting line for callbacks, and the line promises use is served first, completely, before the engine looks at the line timers use. That first line is the microtask queue.`,
      `Understanding microtasks explains output-order puzzles, but it also explains real bugs: a loop that freezes the page even though it only uses promises, an error that is logged one tick too late, a library that behaves differently depending on whether a value was cached. These are the things this lesson is about.`,
      `We will separate macrotasks from microtasks, walk through one turn of the loop, see exactly when promise handlers get queued, study starvation, look at how unhandled rejections are detected, and finish with puzzles you can solve on paper.`
    ],
    sections: [
      {
        heading: `1. Two queues: macrotasks and microtasks`,
        paragraphs: [
          `Your script, a timer callback, a click handler and a network response each arrive as a task, often called a macrotask. The event loop takes one task, runs it to the end, and then looks for the next one. Whatever a task does synchronously happens before anything else gets a turn.`,
          `Microtasks are smaller jobs that are scheduled by the language itself: promise reaction handlers (then, catch, finally), the continuation of an async function after an await, queueMicrotask callbacks and MutationObserver callbacks in the browser. They sit in a separate queue.`,
          `The rule is simple and strict: after the current task finishes, and before the next macrotask starts, the engine runs every microtask until the queue is empty. Microtasks that are added while draining are run in the same drain. That is why a promise handler beats a zero-delay timer no matter what order you wrote them in.`
        ],
        analogy: `A restaurant kitchen takes big orders from the ticket rail one at a time. After each order, the chef quickly handles all the little stuck-on notes, such as "no onions" and "extra napkin", before pulling the next ticket. The notes are the microtasks. Nobody gets the next ticket until the notes are cleared.`,
        diagram: `  task finishes
       |
       v
  [ microtask queue ]  <- drain completely, including new arrivals
       |
       v
  (browser may render)
       |
       v
  next macrotask: timer, click, network, I/O ...`,
        code: `console.log('1 script start');

setTimeout(() => console.log('5 timeout'), 0);

Promise.resolve().then(() => console.log('3 promise'));
queueMicrotask(() => console.log('4 queueMicrotask'));

console.log('2 script end');`,
        output: `1 script start
2 script end
3 promise
4 queueMicrotask
5 timeout`,
        note: `The script itself is a macrotask. That is why even the first two lines print before any microtask runs.`,
        mistakes: [
          `Believing setTimeout(fn, 0) means "run right now". It means "queue a macrotask as soon as the timer is due", which is after the current task and all its microtasks.`,
          `Assuming a promise callback runs synchronously because the promise is already resolved. then handlers are never called inline, even for settled promises.`
        ],
        subsections: [
          {
            heading: `1.1 queueMicrotask: scheduling your own microtask`,
            paragraphs: [
              `queueMicrotask(fn) schedules fn at the back of the microtask queue, without creating a promise. It is the cleanest way to say "do this after the current code finishes, but before anything else happens". A typical use is batching: many synchronous updates collapse into one flush.`,
              `Compared with Promise.resolve().then(fn), queueMicrotask avoids allocating a promise and reports errors differently: a throw inside it is an uncaught exception, not a rejected promise.`
            ],
            analogy: `A waiter who collects three orders from a table with a nod and walks to the kitchen once, instead of running back and forth for each dish.`,
            code: `let flushQueued = false;
const changes = [];

function updateCart(item) {
  changes.push(item);
  if (!flushQueued) {
    flushQueued = true;
    queueMicrotask(() => {
      flushQueued = false;
      console.log('rendered once with:', changes.splice(0).join(', '));
    });
  }
}

updateCart('apple');
updateCart('milk');
updateCart('bread');
console.log('updates queued');`,
            output: `updates queued
rendered once with: apple, milk, bread`,
            note: `Three updates, one render. This is the same idea UI frameworks use to avoid re-rendering for every state change.`
          },
          {
            heading: `1.2 process.nextTick: Node's extra, earlier queue`,
            paragraphs: [
              `Node has a third mechanism, process.nextTick. Its callbacks live in their own queue, which Node drains before the promise microtask queue after each operation. In practice that means nextTick callbacks run before promise callbacks scheduled in the same turn.`,
              `Use it sparingly. It exists for internal reasons and for libraries that must emit an event after a constructor returns. Overusing it starves everything else, including I/O, because the queue is drained fully.`
            ],
            analogy: `A VIP line at the airport security gate. It is still a queue, but it is always served before the ordinary one.`,
            code: `Promise.resolve().then(() => console.log('promise then'));
process.nextTick(() => console.log('nextTick'));
queueMicrotask(() => console.log('queueMicrotask'));
console.log('sync');`,
            output: `sync
nextTick
promise then
queueMicrotask`,
            note: `In browsers nextTick does not exist. Write code that only depends on the promise or queueMicrotask ordering if it must run in both places.`
          }
        ]
      },
      {
        heading: `2. One turn of the event loop`,
        paragraphs: [
          `Think of the loop as a small program: take a macrotask, run it, drain the microtask queue, maybe render, repeat. Timers, I/O completions, user input events and script loads are the sources of macrotasks. Promises and async functions are the sources of microtasks.`,
          `An important detail is that the drain happens after every macrotask, not after a group of them. If two timers are due at the same moment, the microtasks created by the first timer callback run before the second timer callback starts. (Very old Node versions before 11 batched timers differently, which is a reason to check the version when you read old blog posts.)`,
          `Rendering in the browser is another step that slots between macrotasks. Because microtasks run before it, a microtask that keeps scheduling more microtasks stops the screen from updating, which comes up again in the section on starvation.`
        ],
        analogy: `A teacher collects exam papers one student at a time. After each student leaves, she stamps and files that student's paper (the microtask work) before calling the next student in.`,
        code: `setTimeout(() => {
  console.log('timer A');
  Promise.resolve().then(() => console.log('microtask created by A'));
}, 0);

setTimeout(() => console.log('timer B'), 0);`,
        output: `timer A
microtask created by A
timer B`,
        note: `If you run an old Node (before 11) you may see timer B before the microtask. On any current version the order above holds.`,
        mistakes: [
          `Believing all due timers run together and all microtasks come after them. The drain happens between every pair of callbacks.`,
          `Assuming the browser re-renders between microtasks. It renders after the drain finishes.`
        ],
        subsections: [
          {
            heading: `2.1 Microtasks that schedule microtasks`,
            paragraphs: [
              `A microtask can queue more microtasks, and they go to the back of the same queue. The drain continues until the queue is empty, so every generation of follow-ups runs before the next macrotask.`,
              `This is why a long chain of then calls, each one triggering the next, finishes completely before a zero-delay timer fires, even if the chain is a hundred steps long.`
            ],
            analogy: `A cashier who processes every item that gets added to the conveyor belt, including items placed there during scanning, before opening the register for the next customer.`,
            code: `setTimeout(() => console.log('timer'), 0);

Promise.resolve().then(() => {
  console.log('m1');
  Promise.resolve().then(() => {
    console.log('m2');
    queueMicrotask(() => console.log('m3'));
  });
});`,
            output: `m1
m2
m3
timer`,
            note: `Because the drain only ends when the queue is empty, a chain that never ends will never let a timer run.`
          },
          {
            heading: `2.2 A toy event loop you can read in one glance`,
            paragraphs: [
              `The real implementation is far more involved, but the control flow is faithfully captured by two arrays and a loop. The outer loop shifts a macrotask, and the inner loop empties the microtask array.`,
              `Reading it as code makes the rule feel less like trivia and more like inevitable behavior.`
            ],
            analogy: `A mail sorter with two trays: a big tray of packages and a small tray of urgent notes. The sorter always clears the small tray before touching the next package.`,
            code: `const macro = [];
const micro = [];

function runLoop() {
  while (macro.length > 0) {
    macro.shift()();
    while (micro.length > 0) micro.shift()();
  }
}

macro.push(() => {
  console.log('task 1');
  micro.push(() => console.log('micro of task 1'));
});
macro.push(() => console.log('task 2'));

runLoop();`,
            output: `task 1
micro of task 1
task 2`,
            note: `Real engines have several macrotask queues with priorities, but the micro-drain rule is exactly this.`
          }
        ]
      },
      {
        heading: `3. When a promise handler becomes a microtask`,
        paragraphs: [
          `A promise stores two lists internally, handlers for fulfillment and handlers for rejection, plus its state. Calling then registers a handler. If the promise is still pending, the handler waits in the list. If the promise has already settled, the engine queues a microtask for that handler right away.`,
          `When a pending promise later settles, every waiting handler is queued as a microtask in the order they were registered. Nothing runs inline. The code that called resolve() finishes first.`,
          `The number of ticks matters for ordering puzzles. A plain handler costs one tick. But if a handler returns another promise, the outer promise must wait for that promise to settle, which takes extra ticks. This is the origin of the puzzles where a chain with a returned promise comes out later than you expect.`
        ],
        analogy: `A hotel front desk with a "call me when my room is ready" list. When the room opens, the desk does not call guests in the middle of cleaning. It finishes the current task, then works down the list in order.`,
        code: `const settled = Promise.resolve('ready');

settled.then((value) => console.log('handler ran with', value));
console.log('after the then call');`,
        output: `after the then call
handler ran with ready`,
        note: `A resolved promise runs the handler asynchronously. This consistency is called "always async", and it keeps code predictable.`,
        mistakes: [
          `Putting code after promise.then(...) and expecting it to run after the handler. It runs before.`,
          `Treating the executor passed to new Promise as asynchronous. The executor runs synchronously. Only the handlers are deferred.`
        ],
        subsections: [
          {
            heading: `3.1 Handlers wait for the resolving code to finish`,
            paragraphs: [
              `When you call resolve() on a pending promise, its waiting handlers are queued, not executed. The statement after resolve() runs first, then the rest of the current function, and only when the stack is empty do the handlers fire.`,
              `This is the property that prevents re-entrancy problems. A handler can never see the world half-way through the function that settled the promise.`
            ],
            analogy: `Shouting "dinner is ready" does not make the family appear in the room mid-sentence. They come once you stop talking, one after another, in the order they sat down.`,
            code: `let finish;
const job = new Promise((resolve) => { finish = resolve; });

job.then(() => console.log('then 1'));
job.then(() => console.log('then 2'));

console.log('resolving');
finish();
console.log('resolved, handlers not run yet');`,
            output: `resolving
resolved, handlers not run yet
then 1
then 2`,
            note: `Handlers registered on the same promise run in registration order. That is guaranteed by the specification.`
          },
          {
            heading: `3.2 Returning a promise from then costs extra ticks`,
            paragraphs: [
              `If a then handler returns a non-promise value, the next promise in the chain resolves one tick later. If it returns a promise, the engine has to attach to that promise and wait, which costs two more ticks. Two parallel chains therefore drift apart.`,
              `You are unlikely to depend on this in production, and you should not. But it appears in interview puzzles and it explains why code that "looks" equivalent can print in a different order.`
            ],
            analogy: `Two couriers carrying parcels between depots. One drops parcels directly at each depot. The other has to hand each parcel to a sub-courier at the second stop, which adds a short delay.`,
            code: `Promise.resolve()
  .then(() => {
    console.log('A1');
    return Promise.resolve('x');
  })
  .then(() => console.log('A2'));

Promise.resolve()
  .then(() => console.log('B1'))
  .then(() => console.log('B2'))
  .then(() => console.log('B3'))
  .then(() => console.log('B4'));`,
            output: `A1
B1
B2
B3
A2
B4`,
            note: `A2 waits three rounds because of the returned promise. Compare with the same chain that returns a plain value, where A2 would appear right after B1.`
          }
        ]
      },
      {
        heading: `4. Starvation: when microtasks never let go`,
        paragraphs: [
          `The drain rule has a dark side. The queue is emptied completely, and if every microtask schedules another one, it never becomes empty. Timers, clicks, network callbacks and screen rendering all wait. The page looks frozen, and a Node server stops answering requests, even though there is no visible loop in the code.`,
          `The same thing happens with long synchronous work, but microtask recursion is sneakier because each individual step looks small and each step goes through async-flavored code that appears polite.`,
          `The cure is to yield to the macrotask queue now and then. A setTimeout of zero, a MessageChannel or, in Node, setImmediate lets the engine run other tasks and render before continuing.`
        ],
        analogy: `A receptionist who keeps getting handed one more urgent file by the person in front of her. She technically never refuses anyone, but the line behind that person waits all day.`,
        code: `let count = 0;
function spin() {
  if (++count < 100000) queueMicrotask(spin);
}

setTimeout(() => console.log('timer fired after', count, 'microtasks'), 0);
spin();`,
        output: `timer fired after 100000 microtasks`,
        note: `Make the limit infinite and the timer line never prints. In a browser tab the page would stop responding to clicks.`,
        mistakes: [
          `Writing a polling loop with while (true) { await somethingAlreadyResolved(); }. Each await only yields to microtasks, so I/O never gets a turn.`,
          `Using process.nextTick recursively in Node. The nextTick queue is drained before I/O, and the error message you get is nothing at all: just a process that stops serving.`
        ],
        subsections: [
          {
            heading: `4.1 Yielding between chunks with a macrotask`,
            paragraphs: [
              `To process a large list without freezing, cut it into chunks and await a macrotask-based pause between chunks. A promise wrapped around setTimeout(resolve, 0) does that, because the continuation is only resumed after the timer macrotask runs, giving every other queued task a turn.`,
              `Pick a chunk size so each chunk takes only a few milliseconds. The smaller the chunk, the more responsive the app, and the more overhead you pay for scheduling.`
            ],
            analogy: `A cleaner who tidies five rooms and then checks whether any guest is waiting at the front desk, rather than working through the whole floor first.`,
            code: `const items = [1, 2, 3, 4, 5, 6];
setTimeout(() => console.log('  another task got a turn'), 0);

async function processInChunks() {
  for (let start = 0; start < items.length; start += 2) {
    console.log('chunk', items.slice(start, start + 2).join('+'));
    await new Promise((resolve) => setTimeout(resolve, 0));
  }
}
processInChunks();`,
            output: `chunk 1+2
  another task got a turn
chunk 3+4
chunk 5+6`,
            note: `Between chunks the browser can also paint, so users see progress instead of a frozen page.`
          },
          {
            heading: `4.2 await alone does not yield to timers`,
            paragraphs: [
              `A common misunderstanding is that await somehow makes a function polite. It does not. Awaiting an already-resolved value only gives other microtasks a chance, since the continuation is itself a microtask. Timers still wait until the whole chain is done.`,
              `If you want other tasks to run, you need a real macrotask boundary, as shown in the previous subsection.`
            ],
            analogy: `Saying "after you" to the person at the next desk, who is in the same team, does nothing for the queue of customers waiting outside the door.`,
            code: `setTimeout(() => console.log('timer finally ran'), 0);

async function issueTickets() {
  for (let ticket = 1; ticket <= 3; ticket++) {
    await null; // wrong way: only yields to microtasks
    console.log('ticket', ticket);
  }
}
issueTickets();`,
            output: `ticket 1
ticket 2
ticket 3
timer finally ran`,
            note: `The timer was registered before the loop even started, and it still came last.`
          }
        ]
      },
      {
        heading: `5. Unhandled rejections and when they are detected`,
        paragraphs: [
          `When a promise rejects and nobody has attached a rejection handler, the engine does not complain immediately. It waits until the microtask queue has been drained, and then checks whether any rejected promise still has no handler. That is why attaching a catch in the same turn, even a few lines later, is fine.`,
          `In Node, an unhandled rejection raises the unhandledRejection event on process, and since Node 15 the default behavior is to print the error and exit with a non-zero code: "[UnhandledPromiseRejection: This error originated either by throwing inside of an async function without a catch block, or by rejecting a promise which was not handled with .catch()...]". In browsers the equivalent is the unhandledrejection event on window, which just logs a console error.`,
          `If a handler is attached after the check, Node also emits rejectionHandled. That tells you that a rejection that was reported as unhandled is now handled, which is a sign that your code has a timing problem rather than a missing catch.`
        ],
        analogy: `A teacher marks homework only at the end of the school day. A student who hands in a late fix before the bell is fine. A student who hands it in tomorrow is already on the missing list.`,
        code: `const process = require('node:process');

process.on('unhandledRejection', (reason) => console.log('unhandled:', reason.message));
process.on('rejectionHandled', () => console.log('handled late'));

const early = Promise.reject(new Error('payment declined'));
early.catch(() => console.log('caught in time'));

const late = Promise.reject(new Error('stock lookup failed'));
setTimeout(() => late.catch(() => console.log('caught after the check')), 10);`,
        output: `caught in time
unhandled: stock lookup failed
caught after the check
handled late`,
        note: `Do not rely on attaching handlers later. Treat the first unhandledRejection report as a bug even if a handler appears eventually.`,
        mistakes: [
          `Ignoring an "unhandled rejection" warning in development because the app seems to work. In production Node 15+ will exit the process.`,
          `Creating a promise now and awaiting it only after a long await elsewhere. The rejection can happen in between and be reported as unhandled.`
        ],
        subsections: [
          {
            heading: `5.1 Missing catch at the end of a chain`,
            paragraphs: [
              `Each call to then or catch returns a new promise. A failure travels down the chain until something handles it. If the last promise in the chain is rejected and no handler is attached to it, that is the unhandled rejection, even though earlier links had handlers for other things.`,
              `finally does not count as handling. It runs your cleanup and then passes the rejection along unchanged.`
            ],
            analogy: `A relay race where the last runner drops the baton. It does not matter that the first three passed it cleanly; the race still ends with a drop that no official recorded.`,
            code: `const process = require('node:process');
process.on('unhandledRejection', (reason) => console.log('reported:', reason.message));

Promise.resolve('basket')
  .then((value) => {
    throw new Error('coupon expired for ' + value);
  })
  .finally(() => console.log('cleanup ran'));
// Right way: add .catch((error) => console.log(error.message)) at the end`,
            output: `cleanup ran
reported: coupon expired for basket`,
            note: `A good rule is that every promise chain you start must end with either a catch, an await inside a try/catch, or a return to a caller that does.`
          },
          {
            heading: `5.2 Throwing in a promise handler vs in a queueMicrotask callback`,
            paragraphs: [
              `A throw inside a then handler becomes a rejection of the derived promise, so catch can see it. A throw inside a queueMicrotask callback has no promise to reject. It surfaces as an uncaught exception, which in Node terminates the process unless you install an uncaughtException listener.`,
              `This is a good reason to use promise handlers, not bare queueMicrotask, for work that can fail.`
            ],
            analogy: `A mistake made on a form that goes through a reviewer is flagged and sent back. A mistake made by someone writing straight onto the wall has no review stage.`,
            code: `const process = require('node:process');
process.on('uncaughtException', (error) => console.log('uncaught:', error.message));

Promise.resolve()
  .then(() => { throw new Error('inside then'); })
  .catch((error) => console.log('catch saw:', error.message));

queueMicrotask(() => { throw new Error('inside queueMicrotask'); });`,
            output: `uncaught: inside queueMicrotask
catch saw: inside then`,
            note: `The uncaught exception is reported first here because the microtask was queued before the then chain's catch reached its turn. Do not depend on that ordering.`
          }
        ]
      },
      {
        heading: `6. Output-order puzzles, solved step by step`,
        paragraphs: [
          `Order puzzles are popular because they test whether you hold the right mental model. You can solve any of them with a short procedure: run all the synchronous code top to bottom and note what gets queued; drain the microtask queue in order, adding new microtasks to the back; then take the next macrotask and repeat.`,
          `Await needs one extra rule. When you await a promise, the function stops, and its continuation is queued as a microtask once that promise settles. For an already-resolved native promise or a plain value that costs one tick. The part of an async function before the first await runs synchronously, as part of the caller.`,
          `Write the two queues on paper while you trace. It sounds childish, and it works.`
        ],
        analogy: `Solving a puzzle like this is like following a recipe with two timers going. You keep a list of what is waiting in each, and you always check the short timer's list first.`,
        code: `async function first() {
  console.log('first start');
  await second();
  console.log('first end');
}
async function second() {
  console.log('second');
}

console.log('script start');
setTimeout(() => console.log('timeout'), 0);
first();
Promise.resolve()
  .then(() => console.log('promise 1'))
  .then(() => console.log('promise 2'));
console.log('script end');`,
        output: `script start
first start
second
script end
first end
promise 1
promise 2
timeout`,
        note: `second() runs synchronously and returns a resolved promise, so the continuation of first is queued before promise 1.`,
        mistakes: [
          `Thinking an async function body runs later. It runs synchronously up to the first await.`,
          `Forgetting that code after the last synchronous line of the script still runs before any microtask.`
        ],
        subsections: [
          {
            heading: `6.1 Timers, ticks and a promise that schedules a timer`,
            paragraphs: [
              `This puzzle mixes three macrotasks with microtasks created at different times. Trace the first drain, which comes straight after the script, and note that a timer scheduled from a microtask goes to the back of the timer line.`,
              `Pay attention to T2. Inside a timer callback, Node drains nextTick callbacks first, then promise microtasks, before moving to T3.`
            ],
            analogy: `A bank teller serves three customers in a row. After each customer, she clears her small stack of urgent forms before calling the next, and a new customer who walks in meanwhile joins the end of the line.`,
            code: `setTimeout(() => console.log('T1'), 0);
setTimeout(() => {
  console.log('T2');
  Promise.resolve().then(() => console.log('T2 micro'));
  process.nextTick(() => console.log('T2 tick'));
}, 0);
setTimeout(() => console.log('T3'), 0);

Promise.resolve().then(() => {
  console.log('P1');
  setTimeout(() => console.log('T4'), 0);
});`,
            output: `P1
T1
T2
T2 tick
T2 micro
T3
T4`,
            note: `T4 is last because it was scheduled after T1, T2 and T3, even though the promise ran first.`
          },
          {
            heading: `6.2 await versus then, tick by tick`,
            paragraphs: [
              `When an async function awaits a plain value, its continuation takes one microtask tick, the same as a single then handler. Two chains that each use one tick per step therefore interleave: one step of each in turn, in the order they were started.`,
              `If you can predict this interleaving, you understand why library code sometimes appears to run in a different order after being refactored from then chains to async functions.`
            ],
            analogy: `Two runners taking turns at a water station, one sip each, in the order they arrived. Neither can drink twice in a row while the other waits.`,
            code: `(async () => {
  console.log('a1');
  await null;
  console.log('a2');
  await null;
  console.log('a3');
})();

Promise.resolve()
  .then(() => console.log('p1'))
  .then(() => console.log('p2'))
  .then(() => console.log('p3'));

console.log('sync');`,
            output: `a1
sync
a2
p1
a3
p2
p3`,
            note: `The async function started first, so its continuation is first in each round. Swap the start order and the interleaving swaps too.`
          }
        ]
      }
    ],
    challenge: `Predict, without running it, the exact output order of this program, then run it to check yourself: a script that logs 'A', schedules a setTimeout logging 'B', creates a promise chain that logs 'C' and then 'D', calls queueMicrotask to log 'E', and logs 'F' last. Then rewrite it so that 'B' is guaranteed to come right after 'F' without using setTimeout.`,
    solution: `console.log('A');
setTimeout(() => console.log('B'), 0);
Promise.resolve()
  .then(() => console.log('C'))
  .then(() => console.log('D'));
queueMicrotask(() => console.log('E'));
console.log('F');
// Prints: A F C E D B
// Rewrite without setTimeout: print B synchronously right after F,
// for example by replacing the setTimeout line with a plain console.log('B') placed after the F line.`,
    miniProject: {
      title: `Task scheduler with microtask batching and fair chunking`,
      description: [
        `Build a tiny scheduler for a to-do app. Updates that arrive in the same turn are collected and flushed once, as a microtask. Long jobs are split into chunks that yield to the macrotask queue so a status timer can still run between them.`,
        `It uses queueMicrotask for batching, a promise around setTimeout for yielding, and prints enough to see the order.`
      ],
      code: `const pendingTitles = [];
let flushScheduled = false;

function addTask(title) {
  pendingTitles.push(title);
  if (flushScheduled) return;
  flushScheduled = true;
  queueMicrotask(() => {
    flushScheduled = false;
    console.log('flush:', pendingTitles.splice(0).join(' | '));
  });
}

const yieldToEventLoop = () => new Promise((resolve) => setTimeout(resolve, 0));

async function archiveInChunks(taskCount, chunkSize) {
  for (let done = 0; done < taskCount; done += chunkSize) {
    const upTo = Math.min(done + chunkSize, taskCount);
    console.log('archived tasks', done + 1, 'to', upTo);
    await yieldToEventLoop();
  }
  console.log('archive finished');
}

setTimeout(() => console.log('status timer ran'), 0);
addTask('buy milk');
addTask('send invoice');
addTask('book dentist');
console.log('tasks added');
archiveInChunks(5, 2);`,
      output: `tasks added
archived tasks 1 to 2
flush: buy milk | send invoice | book dentist
status timer ran
archived tasks 3 to 4
archived tasks 5 to 5
archive finished`
    },
    commonMistakes: [
      `Expecting setTimeout(fn, 0) to run before promise callbacks. Microtasks always drain first.`,
      `Putting code after promise.then(...) and assuming it runs after the handler.`,
      `Writing code that recursively schedules microtasks or nextTick callbacks without a stop condition, which freezes the page or the server.`,
      `Believing await yields to timers. It only yields to other microtasks.`,
      `Leaving a rejected promise without a handler across a macrotask boundary, which triggers the unhandled rejection event.`,
      `Depending on the exact tick count of returned promises or thenables in production logic. It can change with engine versions.`,
      `Throwing inside queueMicrotask or setTimeout callbacks and expecting a surrounding try/catch or a promise catch to see it.`
    ],
    bestPractices: [
      `Treat the microtask queue as a short-lived hand-off area, and do not run long loops of microtasks.`,
      `Use real macrotask yields (setTimeout, setImmediate, MessageChannel) when chunking heavy work.`,
      `Prefer promise handlers or async functions over bare queueMicrotask for work that can throw.`,
      `Attach rejection handlers in the same turn the promise is created, or return the promise to a caller who will.`,
      `Install an unhandledRejection logger in Node services so that missing catches are reported with context.`,
      `Never rely on cross-chain ordering between independent promise chains. Express dependencies explicitly with await or Promise.all.`,
      `When debugging ordering, add numbered console.log lines and trace with two lists on paper before running anything.`
    ],
    prerequisites: [
      `You should be comfortable with promises and then chains, and know what an async function returns.`,
      `You should know that JavaScript runs on one thread and that setTimeout schedules a callback for later.`,
      `Node examples use process and require, so run them as CommonJS files with node file.js.`
    ],
    summary: [
      `After every macrotask, the engine drains the microtask queue completely, including microtasks added during the drain, before running the next macrotask or rendering.`,
      `Promise handlers, async continuations, queueMicrotask callbacks and MutationObserver callbacks are microtasks. Timers, I/O and UI events are macrotasks.`,
      `then handlers are never called synchronously, even on settled promises. The promise executor, however, does run synchronously.`,
      `An async function runs synchronously until its first await. After an await on a settled promise or value, the rest resumes as one microtask.`,
      `A microtask that keeps scheduling microtasks starves timers, I/O and rendering. Chunk long work with a real macrotask yield.`,
      `Unhandled rejections are checked after the microtask drain, so catch handlers must be attached in the same turn.`,
      `In Node, process.nextTick callbacks run before promise microtasks and can starve I/O if overused.`
    ],
    reviewQuestions: [
      {
        question: `Why does a promise callback run before a setTimeout callback with a delay of zero?`,
        answer: `The promise handler is a microtask, and the engine drains the entire microtask queue after the current task and before the next macrotask. The timer callback is a macrotask, so it waits for the drain to finish.`
      },
      {
        question: `What is the output order, and why?`,
        answer: `It prints 1, 2, 3, 4, 5. The lines 1 and 2 run synchronously, because an async function body runs until its first await. Then 3 prints, still synchronous. After the script ends, the microtasks run in the order they were queued: the continuation after await (4) first, then the promise handler (5).`,
        code: `async function task() {
  console.log('2');
  await null;
  console.log('4');
}
console.log('1');
task();
Promise.resolve().then(() => console.log('5'));
console.log('3');`
      },
      {
        question: `How can microtasks freeze a page or a server?`,
        answer: `If each microtask queues another one, the queue never empties and the engine never gets back to the macrotask queue. Clicks, timers, network callbacks and rendering all wait. Break long work into chunks and yield with a macrotask such as setTimeout.`
      },
      {
        question: `When does an unhandled rejection get reported, and how can you avoid a false report?`,
        answer: `After the microtask queue has drained, the engine checks for rejected promises without handlers. Attach catch or use await inside try/catch in the same turn, and the report never fires.`
      }
    ],
    faq: [
      {
        question: `What is the difference between microtasks and macrotasks in JavaScript?`,
        answer: `Macrotasks are whole tasks such as scripts, timers and events, run one at a time. Microtasks are small follow-up jobs from promises and queueMicrotask that run after each macrotask and before the next one, until the queue is empty.`
      },
      {
        question: `Does await block the event loop?`,
        answer: `No. await pauses only the async function. The engine goes back to other work, and the function resumes later as a microtask. But code in the function between awaits still runs to completion and can block if it is long.`
      },
      {
        question: `Is queueMicrotask faster than Promise.resolve().then?`,
        answer: `Slightly, because it skips creating a promise, but the ordering is the same, as both enqueue at the back of the microtask queue. Use whichever expresses intent better, and prefer promises if you need error handling.`,
        code: `queueMicrotask(() => console.log('queued first'));
Promise.resolve().then(() => console.log('queued second'));`
      },
      {
        question: `What does process.nextTick do compared to promises in Node?`,
        answer: `nextTick callbacks are stored in a separate queue that Node drains before it runs promise microtasks. That makes them run earlier in the same turn. Overusing it can starve I/O.`
      }
    ],
    furtherReading: [
      { label: `MDN: Using microtasks in JavaScript with queueMicrotask()`, url: `https://developer.mozilla.org/en-US/docs/Web/API/HTML_DOM_API/Microtask_guide` },
      { label: `MDN: The event loop`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Event_loop` },
      { label: `Node.js: The Node.js event loop and process.nextTick`, url: `https://nodejs.org/en/learn/asynchronous-work/event-loop-timers-and-nexttick` },
      { label: `ECMAScript specification: Jobs and job queues`, url: `https://tc39.es/ecma262/` }
    ],
    related: [
      { label: `Promise basics`, path: `/javascript/v1/promises/promise` },
      { label: `Promise API`, path: `/javascript/v1/promises/promise-API` },
      { label: `Async/await`, path: `/javascript/v1/promises/async-await` },
      { label: `Error handling with promises`, path: `/javascript/v1/promises/error-handling-with` }
    ],
    metaTitle: `JavaScript Microtasks and Event Loop Order | Learnbyte`,
    metaDescription: `Understand JavaScript microtasks vs macrotasks: promise vs setTimeout order, queueMicrotask, starvation, unhandled rejections and output-order puzzles solved.`,
    keywords: [`javascript microtasks`, `microtask queue`, `event loop`, `queueMicrotask`, `promise vs settimeout`, `process.nextTick`, `macrotask`],
    level: 'advanced',
    readTime: 17
  },
  'async-await': {
    title: `JavaScript Async/Await Explained: Async Functions, Errors and Parallel Awaits`,
    subtitle: `Write asynchronous code that reads top to bottom, and learn exactly what the engine does at every await.`,
    introduction: [
      `Promise chains fix callback nesting, but they still make you think in handlers: this then receives that value, that catch recovers from this error. Once a function has branches, loops and early returns, a chain of then calls gets awkward fast. JavaScript async/await is syntax that lets you write the same logic as ordinary statements, with try/catch, loops and return, while the engine still does everything with promises underneath.`,
      `The syntax is small, two keywords, and that is exactly why it is easy to misuse. People await things one after another that could run together, put await inside forEach and watch the code finish before the work does, or lose errors because of a missing await in front of a return. Each of those mistakes has a clear cause, and this lesson explains them.`,
      `We start with what an async function really returns, then what await does, then error handling, parallel versus sequential execution, the loop traps, async methods in classes, and top-level await in modules.`
    ],
    sections: [
      {
        heading: `1. Async functions always return a promise`,
        paragraphs: [
          `Put the async keyword in front of a function and its behavior changes in one important way: it always returns a promise, whatever the body does. A return value becomes the fulfillment value of that promise. A thrown error becomes its rejection. The caller never sees an exception thrown synchronously from the call itself.`,
          `If the function returns a promise, the result is flattened. The outer promise follows the inner one, so you do not get a promise of a promise. That is the same assimilation rule that then handlers follow.`,
          `The body of an async function runs synchronously from the top until it reaches the first await. Only after that does it hand control back to its caller. Beginners often assume the whole function is deferred, and it is not.`
        ],
        analogy: `An async function is like ordering from a restaurant. You always get a receipt immediately (the promise), whether the kitchen later cooks your meal (fulfills) or announces that they are out of ingredients (rejects). The receipt never throws a pan at you at the counter.`,
        code: `async function getGreeting(name) {
  return 'Hello, ' + name;
}

const result = getGreeting('Tara');
console.log(result instanceof Promise);
result.then((text) => console.log(text));
console.log(typeof getGreeting, getGreeting.constructor.name);`,
        output: `true
function AsyncFunction
Hello, Tara`,
        note: `The greeting arrives last even though the function returned it instantly. The value always travels through a promise.`,
        mistakes: [
          `Forgetting that the result is a promise and printing it. You see "Promise { <pending> }" instead of data, because the await is missing.`,
          `Marking a function async when it contains no await and does not need a promise. It works, but it adds an allocation and misleads readers.`
        ],
        subsections: [
          {
            heading: `1.1 Returned values and thrown errors`,
            paragraphs: [
              `Inside an async function, return x means "fulfill with x" and throw e means "reject with e". This holds for both direct throws and errors from called functions that bubble up. Consequently you can write a function with ordinary guard clauses and trust the result to arrive as a settled promise.`,
              `One side effect: a synchronous exception never escapes the call. Code like try { withdraw(...) } catch {} around a call to an async function catches nothing, because the throw is converted to a rejection. You must await or use catch.`
            ],
            analogy: `A bank teller who always gives you a slip of paper. The slip either says "approved, balance X" or "declined, reason Y". She never throws the form at you.`,
            code: `async function withdraw(balance, amount) {
  if (amount > balance) throw new Error('Insufficient balance');
  return balance - amount;
}

const ok = withdraw(100, 30);
const bad = withdraw(100, 500);

ok.then((value) => console.log('fulfilled with', value));
bad.catch((error) => console.log('rejected with', error.message));
console.log('no exception thrown synchronously');`,
            output: `no exception thrown synchronously
fulfilled with 70
rejected with Insufficient balance`,
            note: `If you want a synchronous throw for bad arguments, use a non-async function that returns a promise. That is rare and usually not worth it.`
          },
          {
            heading: `1.2 Every function form can be async`,
            paragraphs: [
              `The async keyword works on function declarations, function expressions, arrow functions, object methods and class methods. In each case the rules are identical. Arrow functions are common in callbacks, and methods are common in classes and services.`,
              `Note that async must come before the function keyword or the method name, and for arrows it goes before the parameter list: async (x) => x * 2.`
            ],
            analogy: `A rubber stamp that says "DELIVERY BY PROMISE". You can stamp it on a letter, a parcel, or a postcard. The stamp changes how the item is delivered, not what it is.`,
            code: `const shop = {
  async price(sku) {
    return sku.length * 10;
  }
};
const double = async (x) => x * 2;
const describe = async function () {
  return 'expression';
};
class Reader {
  async read() {
    return 'class method';
  }
}

(async () => {
  console.log(await shop.price('abc'), await double(4), await describe(), await new Reader().read());
})();`,
            output: `30 8 expression class method`,
            note: `The last form, an async arrow wrapped in parentheses and called immediately, is the classic way to use await in a script that is not a module.`
          }
        ]
      },
      {
        heading: `2. What await actually does`,
        paragraphs: [
          `await takes a value, usually a promise, and pauses the async function until that promise settles. When it fulfills, the await expression produces the value and the function continues. When it rejects, the await expression throws the rejection reason at that point, which is why try/catch works.`,
          `The pause does not block the thread. The engine saves the function's state, returns control to the caller, and goes back to the event loop. When the promise settles, a microtask resumes the function. In effect, the rest of the function body after the await behaves like a then handler.`,
          `You may await any value. Non-promises are wrapped in an already resolved promise, so await 5 produces 5, still after one microtask tick. Thenables are adopted by calling their then method. Because the function pauses at every await, everything after the call to an async function in the caller continues first.`
        ],
        analogy: `Sitting in a waiting room with a pager. You leave your seat and read a magazine, and the clinic keeps running. When the pager buzzes, you walk in exactly where your appointment left off. The waiting room did not stop; only you waited.`,
        code: `const wait = (ms, value) => new Promise((resolve) => setTimeout(resolve, ms, value));

async function checkSeat() {
  console.log('looking up seat...');
  const seat = await wait(10, '12C');
  console.log('found seat', seat);
  return seat;
}

console.log('before call');
checkSeat();
console.log('after call, the function is paused at await');`,
        output: `before call
looking up seat...
after call, the function is paused at await
found seat 12C`,
        note: `Think of the code before the first await as synchronous and everything after it as a callback.`,
        mistakes: [
          `Using await in a function that is not async. The result is "SyntaxError: await is only valid in async functions and the top level bodies of modules".`,
          `Forgetting await on a promise and then using it as if it were its value. A condition like if (isAvailable(seat)) is always true when isAvailable returns a promise.`
        ],
        subsections: [
          {
            heading: `2.1 Awaiting plain values and thenables`,
            paragraphs: [
              `Awaiting a non-promise is legal and gives you the same value back, after a microtask. That is handy when a function sometimes returns a value and sometimes a promise, because await handles both.`,
              `Awaiting an object with a then method follows the thenable protocol: the engine calls then with resolve and reject functions. This is how older promise libraries interoperate.`
            ],
            analogy: `A cashier who accepts cash and cards alike. Whatever you hand over, she turns it into a payment and gives you a receipt.`,
            code: `async function demo() {
  const plain = await 5;
  const fromPromise = await Promise.resolve('six');
  const fromThenable = await {
    then(resolve) {
      resolve('thenable');
    }
  };
  console.log(plain, fromPromise, fromThenable);
}
demo();`,
            output: `5 six thenable`,
            note: `Awaiting a plain value still yields to other microtasks. It is not a free no-op.`
          },
          {
            heading: `2.2 await belongs directly inside an async function`,
            paragraphs: [
              `await only works in the body of the async function itself, not in a nested regular function. A callback passed to map or forEach is its own function, so await inside it needs that callback to be async too.`,
              `The error is a SyntaxError, which means the whole file fails to load, not only the line. You discover it at startup, not at runtime.`
            ],
            analogy: `A "no phones" rule applies to one room, not the whole building. Stepping into the corridor, which is a different function, does not give you the room's permission.`,
            code: `try {
  new Function('const ids = [1, 2]; function load() { return ids.map((id) => { return await Promise.resolve(id); }); }');
} catch (error) {
  console.log(error.name + ': ' + error.message);
}

// Right way: make the inner callback async
const ids = [1, 2];
Promise.all(ids.map(async (id) => await Promise.resolve(id * 10))).then((values) => console.log(values.join(',')));`,
            output: `SyntaxError: await is only valid in async functions and the top level bodies of modules
10,20`,
            note: `Mapping with an async callback returns an array of promises. You still have to await the array with Promise.all.`
          }
        ]
      },
      {
        heading: `3. Error handling with try, catch and finally`,
        paragraphs: [
          `Because await rethrows rejections, you handle async errors with the same try/catch/finally you already know. The catch block runs for errors thrown synchronously inside the try block and for rejections of awaited promises. finally runs afterwards in both cases, which makes it the right place for cleanup such as closing a connection or hiding a spinner.`,
          `Keep the try block small and focused. Wrapping the whole function in one giant try means you cannot tell which step failed. Equally, resist catching an error just to log it and carry on, if the caller needs to know.`,
          `If you do not catch, the rejection propagates to the promise the async function returns. Someone further up must handle it, or Node reports an unhandled rejection.`
        ],
        analogy: `A safety net under a trapeze act. The net (catch) is rigged around specific moves, and the stage crew (finally) tidies the equipment whether the act went well or not.`,
        code: `async function loadInvoice(id) {
  if (id < 0) throw new RangeError('invoice id must be positive');
  return { id, total: 99 };
}

async function show(id) {
  try {
    const invoice = await loadInvoice(id);
    console.log('total', invoice.total);
  } catch (error) {
    console.log(error.name + ':', error.message);
  } finally {
    console.log('done', id);
  }
}

show(1).then(() => show(-1));`,
        output: `total 99
done 1
RangeError: invoice id must be positive
done -1`,
        note: `A return inside try still triggers finally, and a throw inside finally replaces any earlier outcome. Keep finally boring.`,
        mistakes: [
          `Catching everything and swallowing it with an empty catch block. The program continues in a broken state, and nobody knows why.`,
          `Putting await outside the try. The rejection then escapes as an unhandled rejection and the catch block never runs.`
        ],
        subsections: [
          {
            heading: `3.1 Catching specific errors and rethrowing the rest`,
            paragraphs: [
              `A catch block receives whatever was thrown. If you only know how to deal with one kind of failure, check its type and rethrow everything else. That keeps unexpected bugs visible instead of masking them behind a friendly fallback.`,
              `Custom error classes make the check readable. instanceof is simple and works across async boundaries.`
            ],
            analogy: `A hospital receptionist who handles missing paperwork herself but calls a doctor for anything that looks like a real emergency.`,
            code: `class NotFoundError extends Error {}

async function findProduct(sku) {
  if (sku === 'sku-0') throw new NotFoundError('no such product');
  if (sku === 'sku-x') throw new Error('database offline');
  return 'Lamp';
}

async function productName(sku) {
  try {
    return await findProduct(sku);
  } catch (error) {
    if (error instanceof NotFoundError) return 'Unknown product';
    throw error;
  }
}

async function main() {
  console.log(await productName('sku-1'));
  console.log(await productName('sku-0'));
  await productName('sku-x').catch((error) => console.log('escalated:', error.message));
}
main();`,
            output: `Lamp
Unknown product
escalated: database offline`,
            note: `The rethrow with a bare throw error keeps the original error and stack. Do not wrap it in a new Error unless you add information.`
          },
          {
            heading: `3.2 return versus return await inside try`,
            paragraphs: [
              `A subtle trap: inside a try block, return somePromise() hands the promise to the caller and leaves the try before it settles. If that promise later rejects, your catch block never sees it. You need return await somePromise() to keep the failure inside the try.`,
              `Outside try/catch, return and return await behave almost the same, and some teams prefer to omit the await for brevity. Inside try, the await is the part that makes your catch work.`
            ],
            analogy: `Handing a parcel to a courier at the door of your office means whatever goes wrong on the road is no longer your office's problem. Walking it to the destination yourself keeps the responsibility.`,
            code: `const failLater = () => new Promise((_, reject) => setTimeout(reject, 5, new Error('gateway down')));

async function withoutAwait() {
  try {
    return failLater(); // wrong way: the catch below never runs
  } catch (error) {
    return 'handled inside';
  }
}

async function withAwait() {
  try {
    return await failLater(); // right way
  } catch (error) {
    return 'handled inside';
  }
}

withoutAwait().catch((error) => console.log('escaped the catch:', error.message));
withAwait().then((value) => console.log('withAwait:', value));`,
            output: `escaped the catch: gateway down
withAwait: handled inside`,
            note: `Linters have a rule for this (return-await). Turn it on in async code that has try/catch.`
          }
        ]
      },
      {
        heading: `4. Sequential versus parallel awaits`,
        paragraphs: [
          `Each await pauses the function until its promise settles. Two awaits written one after the other therefore run one after the other, and the total time is the sum. That is right when the second call needs the result of the first, and wasteful when it does not.`,
          `To overlap independent work, start all the operations first and then wait for them. Promise.all is the simplest tool. Alternatively, create the promises in variables up front and await them later. The key is that the operation starts when the promise is created, not when you await it.`,
          `When you do have dependencies, you can still parallelize the independent parts: start the unrelated job early, do the dependent steps, and await the early job at the end.`
        ],
        analogy: `Boiling pasta and making sauce. You could finish the pasta, then start the sauce. Or you start both and let the pot and the pan work at the same time. If the sauce needs the pasta water, you wait for that one step.`,
        code: `const wait = (ms, value) => new Promise((resolve) => setTimeout(resolve, ms, value));
const roundTo50 = (ms) => Math.round(ms / 50) * 50;

async function sequential() {
  const start = Date.now();
  await wait(50, 'menu');
  await wait(50, 'prices');
  return roundTo50(Date.now() - start);
}

async function parallel() {
  const start = Date.now();
  await Promise.all([wait(50, 'menu'), wait(50, 'prices')]);
  return roundTo50(Date.now() - start);
}

async function main() {
  console.log('sequential: about', await sequential(), 'ms');
  console.log('parallel: about', await parallel(), 'ms');
}
main();`,
        output: `sequential: about 100 ms
parallel: about 50 ms`,
        note: `Timings are rounded to the nearest 50 ms here so the output is stable. Real measurements vary by a few milliseconds.`,
        mistakes: [
          `Using await in a loop for independent requests and wondering why a page that should take 200 ms takes two seconds.`,
          `Parallelizing steps that depend on each other. The second one would start with undefined data.`
        ],
        subsections: [
          {
            heading: `4.1 Start early, await late`,
            paragraphs: [
              `If one job is independent and the others form a dependent chain, start the independent one first and keep its promise in a variable. Await it only when you need the value. The chain and the independent job then overlap.`,
              `This pattern keeps your code linear and readable while still getting parallelism, without wrapping everything in Promise.all.`
            ],
            analogy: `Putting laundry in the machine before you go shopping. You come home to clean clothes without having waited for the cycle.`,
            code: `const wait = (ms, value) => new Promise((resolve) => setTimeout(resolve, ms, value));
const getSettings = () => wait(30, { theme: 'dark' });
const getUser = () => wait(10, { id: 7, name: 'Ria' });
const getOrders = (userId) => wait(10, [userId * 100 + 1, userId * 100 + 2]);

async function loadPage() {
  const settingsPromise = getSettings(); // started now, awaited later
  const user = await getUser();
  const orders = await getOrders(user.id);
  const settings = await settingsPromise;
  console.log(user.name, orders.length, settings.theme);
}
loadPage();`,
            output: `Ria 2 dark`,
            note: `Total time is roughly 30 ms, the length of the slowest path, not 50 ms.`
          },
          {
            heading: `4.2 The early-start trap: a rejection nobody is watching`,
            paragraphs: [
              `Starting promises early has a catch. If an early promise rejects while you are still awaiting something else, nothing has attached a handler to it yet, and Node reports an unhandled rejection even though you plan to await it a moment later.`,
              `Promise.all attaches handlers to all inputs immediately, which avoids the problem. When in doubt about failures, prefer Promise.all or Promise.allSettled to a handwritten start-early pattern.`
            ],
            analogy: `A smoke alarm that goes off in a room you have not entered yet. Someone should have been assigned to watch it from the start.`,
            code: `const process = require('node:process');
process.on('unhandledRejection', (reason) => console.log('node reported unhandled:', reason.message));

const wait = (ms, value) => new Promise((resolve) => setTimeout(resolve, ms, value));

async function main() {
  const slow = wait(30, 'slow job ok');
  const failing = new Promise((_, reject) => setTimeout(reject, 10, new Error('failing job')));
  try {
    console.log(await slow);
    console.log(await failing); // wrong way: rejected 20 ms before we looked
  } catch (error) {
    console.log('caught:', error.message);
  }
}
main();`,
            output: `node reported unhandled: failing job
slow job ok
caught: failing job`,
            note: `Node also prints a PromiseRejectionHandledWarning when the late await finally attaches its handler. The fix is const [a, b] = await Promise.all([slow, failing]): one await, handlers attached at once.`
          }
        ]
      },
      {
        heading: `5. Loops and the forEach trap`,
        paragraphs: [
          `Array.prototype.forEach does not know about promises. It calls your callback for each element and ignores what the callback returns. If the callback is async, forEach starts every call, gets back a pile of promises it throws away, and returns undefined. The line after forEach runs while all those callbacks are still paused at their first await.`,
          `This is one of the most common async bugs: a function that "finishes" before its work does, then errors or logs appear later with no connection to the code that caused them.`,
          `Use for...of when you want sequential processing with await. Use map with Promise.all when you want parallel processing. Both give you a real handle on completion.`
        ],
        analogy: `A manager who tells each employee to start a task and walks out of the office announcing "everything is done" before anyone has finished. forEach is that manager.`,
        code: `const wait = (ms, value) => new Promise((resolve) => setTimeout(resolve, ms, value));

async function main() {
  const orders = [3, 1, 2];
  // wrong way: forEach does not wait for the async callbacks
  orders.forEach(async (orderNumber) => {
    await wait(orderNumber * 10);
    console.log('processed order', orderNumber);
  });
  console.log('all orders processed');
}
main();`,
        output: `all orders processed
processed order 1
processed order 2
processed order 3`,
        note: `The message claims success before a single order is processed, and the orders finish in the order of their delays, not their list positions.`,
        mistakes: [
          `Using forEach, map or filter with an async callback and expecting the surrounding code to wait for it.`,
          `Using Array.prototype.filter(async (x) => ...). The callback returns a promise, which is truthy, so every element passes.`
        ],
        subsections: [
          {
            heading: `5.1 for...of for sequential work`,
            paragraphs: [
              `for...of with await inside is a true loop in the same function, so the function genuinely pauses at each iteration. The items are processed in list order, one at a time, and the code after the loop runs only when the last one is done.`,
              `Choose this when order matters, when each step depends on the last, or when you need to avoid overloading a service with parallel calls.`
            ],
            analogy: `A single cashier lane. Each customer is served in turn, and the shop only closes the till after the last customer has paid.`,
            code: `const wait = (ms, value) => new Promise((resolve) => setTimeout(resolve, ms, value));

async function shipAll(orders) {
  for (const orderNumber of orders) {
    await wait(orderNumber * 5);
    console.log('shipped order', orderNumber);
  }
  console.log('all orders shipped');
}
shipAll([3, 1, 2]);`,
            output: `shipped order 3
shipped order 1
shipped order 2
all orders shipped`,
            note: `A classic for loop and while loop work the same way. Only the callback-based array methods have the problem.`
          },
          {
            heading: `5.2 map with Promise.all, and the filter trap`,
            paragraphs: [
              `For parallel work, map each item to a promise and await the array with Promise.all. The results come back in input order, regardless of which promise finished first.`,
              `Filtering with an async predicate needs two steps. First map to booleans with Promise.all, then use the booleans to filter the original array. Passing the async function straight to filter keeps everything, because a promise object is always truthy.`
            ],
            analogy: `Asking several experts for an opinion at the same time, collecting all answers in a folder in the order you asked, and only then deciding whom to keep.`,
            code: `const wait = (ms, value) => new Promise((resolve) => setTimeout(resolve, ms, value));
const isInStock = async (sku) => {
  await wait(5);
  return sku !== 'sku-b';
};

async function main() {
  const skus = ['sku-a', 'sku-b', 'sku-c'];

  const wrong = skus.filter(async (sku) => await isInStock(sku));
  console.log('wrong way keeps:', wrong.join(', '));

  const flags = await Promise.all(skus.map(isInStock));
  const right = skus.filter((_, index) => flags[index]);
  console.log('right way keeps:', right.join(', '));
}
main();`,
            output: `wrong way keeps: sku-a, sku-b, sku-c
right way keeps: sku-a, sku-c`,
            note: `For big lists, wrap the map step in a concurrency limit so you do not open thousands of requests at once.`
          }
        ]
      },
      {
        heading: `6. Async methods in classes`,
        paragraphs: [
          `Class methods can be async just like any function, and they use this the normal way. A service class with async methods is one of the most common shapes of real async code: a repository that talks to a database, an API client, a payment gateway wrapper.`,
          `Private fields and methods work with async methods too. An async method can call other async methods and await them, so you can build small steps and compose them.`,
          `Two class-specific traps exist. Callbacks that use a regular function lose this. And constructors cannot be async, so work that needs awaiting before an object is usable has to happen somewhere else.`
        ],
        analogy: `A library desk with several staff services: check availability, reserve, renew. Each service takes time, so each one hands you a ticket. The desk itself, the class, stays in place.`,
        code: `const wait = (ms, value) => new Promise((resolve) => setTimeout(resolve, ms, value));

class Library {
  #books = new Map([['b1', 'Dune'], ['b2', 'Emma']]);

  async find(id) {
    await wait(5);
    const title = this.#books.get(id);
    if (!title) throw new Error('no book ' + id);
    return title;
  }

  async findMany(ids) {
    return Promise.all(ids.map((id) => this.find(id)));
  }
}

new Library().findMany(['b1', 'b2']).then((titles) => console.log(titles.join(' & ')));`,
        output: `Dune & Emma`,
        note: `An arrow function inside the method keeps this pointing at the instance. A regular function does not.`,
        mistakes: [
          `Writing async constructor() and expecting it to work. It is a SyntaxError: "Class constructor may not be an async method".`,
          `Forgetting to await a call to this.someAsyncMethod() inside another method, so the caller continues with a pending promise.`
        ],
        subsections: [
          {
            heading: `6.1 Keeping this inside callbacks`,
            paragraphs: [
              `Inside an async method, the callbacks you pass to map, filter or setTimeout are separate functions. If you write them with the function keyword, this inside is undefined in strict mode, which classes use automatically.`,
              `The symptom is a rejection with "TypeError: Cannot read properties of undefined (reading 'find')", which shows up far from the callback that caused it. Use arrow functions for callbacks inside methods.`
            ],
            analogy: `A courier carrying a badge for the building. A new courier sent in as a substitute (a regular function) arrives without a badge unless someone hands one over.`,
            code: `const wait = (ms, value) => new Promise((resolve) => setTimeout(resolve, ms, value));

class Pricing {
  taxRate = 0.2;
  async priceOf(net) {
    await wait(1);
    return net * (1 + this.taxRate);
  }
  async wrong(list) {
    return Promise.all(list.map(async function (net) {
      return this.priceOf(net);
    }));
  }
  async right(list) {
    return Promise.all(list.map((net) => this.priceOf(net)));
  }
}

const pricing = new Pricing();
pricing.wrong([10]).catch((error) => console.log('wrong way:', error.constructor.name));
pricing.right([10, 20]).then((prices) => console.log('right way:', prices.join(', ')));`,
            output: `wrong way: TypeError
right way: 12, 24`,
            note: `The order of the two lines can vary slightly with timer resolution. Do not rely on it in tests.`
          },
          {
            heading: `6.2 Async construction with a static factory`,
            paragraphs: [
              `A constructor has to return the new instance, so it cannot wait for anything. If an object needs data from a database or file before it can be used, load the data first and hand it to the constructor. A static async method, often named create, does that.`,
              `Make the constructor hard to call directly if you want to force the factory, for example by documenting it or by using a private token. For most code, a clear naming convention is enough.`
            ],
            analogy: `A restaurant that cannot open its doors until deliveries have arrived. The opening routine, the factory, takes care of deliveries first and only then unlocks the door.`,
            code: `const wait = (ms, value) => new Promise((resolve) => setTimeout(resolve, ms, value));

class ThemeStore {
  constructor(entries) {
    this.entries = entries;
  }
  static async create() {
    const entries = await wait(5, { primary: 'teal', mode: 'dark' });
    return new ThemeStore(entries);
  }
  get(key) {
    return this.entries[key];
  }
}

async function main() {
  const store = await ThemeStore.create();
  console.log(store.get('primary'), store.get('mode'));
}
main();`,
            output: `teal dark`,
            note: `Any code that holds a ThemeStore knows it is ready. You never deal with a half-initialized object.`
          }
        ]
      },
      {
        heading: `7. Top-level await in ES modules`,
        paragraphs: [
          `In an ES module, you may write await at the top level of the file, outside any function. The module is treated as if its body were an async function, and any other module that imports it waits until the awaiting module has finished loading. It is available in Node 14.8 and later for .mjs files or projects with "type": "module", and in all modern browsers for module scripts.`,
          `It does not work in CommonJS files or classic scripts. There you get "SyntaxError: await is only valid in async functions and the top level bodies of modules", and the usual workaround is an immediately-invoked async function.`,
          `Because importers wait, top-level await is best for startup tasks that every consumer needs, such as loading configuration. Slow awaits at the top of a widely imported module delay your whole application.`
        ],
        analogy: `A restaurant that does not open for the day until the oven has heated. Everyone who wants to eat has to wait for that one step, so it had better be a necessary one.`,
        code: `import { setTimeout as delay } from 'node:timers/promises';

const startedAt = Date.now();
const message = await delay(10, 'configuration loaded');
console.log(message);
console.log('took at least 10 ms:', Date.now() - startedAt >= 9);`,
        output: `configuration loaded
took at least 10 ms: true`,
        note: `Save this as a file ending in .mjs and run it with node. The same code in a .js CommonJS file fails to parse.`,
        mistakes: [
          `Using top-level await in a CommonJS file or in a script tag without type="module".`,
          `Awaiting a slow network call at the top of a shared utility module. Every importer is delayed until it finishes.`
        ],
        subsections: [
          {
            heading: `7.1 Loading modules in parallel with dynamic import`,
            paragraphs: [
              `Dynamic import() returns a promise, so top-level await pairs well with it. When you need several optional modules, start the imports together with Promise.all so they load in parallel instead of one after another.`,
              `This is also how you load a module conditionally, for example a platform-specific implementation chosen at startup.`
            ],
            analogy: `Ordering several parts for a repair at once instead of waiting for each parcel before ordering the next.`,
            code: `import { basename } from 'node:path';

const [os, util] = await Promise.all([import('node:os'), import('node:util')]);
console.log(typeof os.platform(), typeof util.promisify, basename('/tmp/report.csv'));`,
            output: `string function report.csv`,
            note: `A failed import rejects the promise, and at top level that stops the module from loading. Catch it when the dependency is optional.`
          },
          {
            heading: `7.2 Fallbacks at startup`,
            paragraphs: [
              `Startup code is the natural home for top-level await: read a settings file, parse it, and fall back to defaults when something is missing. Using then(...).catch(...) or try/catch at the top level keeps the failure from taking down the whole module graph.`,
              `Keep the fallback explicit and log it, so a missing file in production is noticed rather than silently replaced with defaults.`
            ],
            analogy: `A traveller who checks the weather at breakfast and packs an umbrella as the default if the forecast app does not respond.`,
            code: `import { readFile } from 'node:fs/promises';

const settings = await readFile(new URL('./missing-settings.json', import.meta.url), 'utf8')
  .then((text) => JSON.parse(text))
  .catch(() => ({ theme: 'light', source: 'defaults' }));

console.log(settings.theme, settings.source);`,
            output: `light defaults`,
            note: `import.meta.url is the module's own location, which makes paths relative to the file instead of the working directory.`
          }
        ]
      }
    ],
    challenge: `The function below is supposed to ship orders one at a time and only then print "all shipped". It prints too early. Fix it, then write a second version that ships all orders in parallel and returns an array of shipping labels in the same order as the input. Orders are numbers, and a number's delay is number times 5 ms.`,
    solution: `const wait = (ms, value) => new Promise((resolve) => setTimeout(resolve, ms, value));

// Broken: orders.forEach(async (n) => { await wait(n * 5); console.log('shipped', n); }); console.log('all shipped');

async function shipSequentially(orders) {
  for (const n of orders) {
    await wait(n * 5);
    console.log('shipped', n);
  }
  console.log('all shipped');
}

async function shipInParallel(orders) {
  return Promise.all(orders.map(async (n) => {
    await wait(n * 5);
    return 'label-' + n;
  }));
}

async function main() {
  await shipSequentially([3, 1, 2]);
  console.log((await shipInParallel([3, 1, 2])).join(' '));
}
main();`,
    miniProject: {
      title: `Ticket desk with async methods and mixed concurrency`,
      description: [
        `A cinema ticket desk is a class with async methods and private state. Checking seat status runs in parallel with Promise.all. Booking requests are handled one at a time with for...of and try/catch, so a failed booking is reported but does not stop the next one.`,
        `This ties together async methods, await, try/catch, return await, parallel versus sequential execution and finally on the promise.`
      ],
      code: `const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

class TicketDesk {
  #seats = new Map([['A1', 'free'], ['A2', 'taken'], ['A3', 'free']]);

  async status(seat) {
    await wait(5);
    if (!this.#seats.has(seat)) throw new RangeError('No seat ' + seat);
    return this.#seats.get(seat);
  }

  async book(seat, name) {
    const state = await this.status(seat);
    if (state === 'taken') throw new Error(seat + ' is already taken');
    await wait(5);
    this.#seats.set(seat, 'taken');
    return name + ' booked ' + seat;
  }

  async bookMany(requests) {
    const lines = [];
    for (const [seat, name] of requests) {
      try {
        lines.push(await this.book(seat, name));
      } catch (error) {
        lines.push('failed: ' + error.message);
      }
    }
    return lines;
  }
}

async function main() {
  const desk = new TicketDesk();
  const states = await Promise.all(['A1', 'A2', 'A3'].map((seat) => desk.status(seat)));
  console.log(states.join(','));
  const results = await desk.bookMany([['A1', 'Ira'], ['A2', 'Joe'], ['A9', 'Kai'], ['A1', 'Lee']]);
  results.forEach((line) => console.log(line));
}
main().finally(() => console.log('desk closed'));`,
      output: `free,taken,free
Ira booked A1
failed: A2 is already taken
failed: No seat A9
failed: A1 is already taken
desk closed`
    },
    commonMistakes: [
      `Forgetting await, then using the pending promise as if it were the value, so conditions are always truthy and logs show "Promise { <pending> }".`,
      `Awaiting independent operations one after another instead of starting them together or using Promise.all.`,
      `Using forEach, map or filter with an async callback and expecting the code after the call to wait for it.`,
      `Writing return promise instead of return await promise inside a try block, so the catch never sees the failure.`,
      `Using await in a nested non-async callback, which is a SyntaxError.`,
      `Starting promises early without handlers and then awaiting something else first, causing unhandled rejection reports.`,
      `Trying to make a constructor async, or forgetting to await inside methods that call other async methods.`,
      `Using top-level await in CommonJS files and wrapping a catch-less call so errors vanish.`
    ],
    bestPractices: [
      `Treat every async function as returning a promise. Always await it, return it, or attach a catch.`,
      `Write sequential awaits only when each step needs the previous result. Otherwise start the work together and use Promise.all.`,
      `Keep try blocks small, catch only what you can handle, and rethrow the rest.`,
      `Use return await inside try/catch, and enable a lint rule for it.`,
      `Use for...of for ordered work and map with Promise.all for parallel work. Add a concurrency limit for large lists.`,
      `Use arrow functions for callbacks inside async methods so this stays correct.`,
      `Use static async factories rather than doing async work in constructors.`,
      `Keep top-level await to fast, necessary startup tasks, and use ES modules to enable it.`
    ],
    prerequisites: [
      `You should understand promises, then chains and catch, and how a promise settles.`,
      `You should know basic try/catch/finally and how errors propagate through function calls.`,
      `Class syntax, arrow functions and array methods like map and filter are used throughout.`
    ],
    summary: [
      `An async function always returns a promise: return fulfills it, throw rejects it, and a returned promise is flattened.`,
      `await pauses only the current async function. The rest of the function resumes as a microtask when the awaited promise settles.`,
      `Rejections become exceptions at the await point, so try/catch/finally works for async code.`,
      `Inside try, use return await so that failures from the returned promise are caught there.`,
      `Sequential awaits add up. Start independent work together and await the results, usually with Promise.all.`,
      `forEach, map and filter ignore the promises their async callbacks return. Use for...of for sequence or map plus Promise.all for parallelism.`,
      `Constructors cannot be async. Use a static async factory. Use arrow functions for callbacks inside async methods.`,
      `Top-level await works in ES modules and makes importers wait, so keep it to quick startup work.`
    ],
    reviewQuestions: [
      {
        question: `What does an async function return, and what happens when it throws?`,
        answer: `It returns a promise. A returned value fulfills the promise and a thrown error rejects it. A returned promise is flattened, so the outer promise follows it. The caller never sees a synchronous exception.`
      },
      {
        question: `Why does this log "done" before the items are processed, and how do you fix it?`,
        answer: `forEach ignores the promises returned by its async callback, so the function continues immediately. Replace it with for...of and await for sequence, or await Promise.all(items.map(...)) for parallel processing.`,
        code: `const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
async function run(items) {
  for (const item of items) {
    await wait(5);
    console.log('item', item);
  }
  console.log('done');
}
run([1, 2]);`
      },
      {
        question: `What is the difference between return promise and return await promise inside a try block?`,
        answer: `Without await, the function returns the promise and leaves the try before it settles, so a later rejection bypasses the catch. With await, the function waits inside the try, so the catch runs.`
      },
      {
        question: `How does await work under the hood?`,
        answer: `await wraps the value in a promise, subscribes to it, and suspends the async function, returning control to the caller. When the promise settles, a microtask resumes the function with the value or throws the reason. It is conceptually the same as the rest of the function being a then handler.`
      },
      {
        question: `Why can't a constructor be async, and what do you use instead?`,
        answer: `A constructor must return the new instance synchronously, but an async function returns a promise. Use a static async factory method that does the asynchronous work and then calls the constructor with the results.`
      }
    ],
    faq: [
      {
        question: `Does await block the JavaScript thread?`,
        answer: `No. It pauses only the async function it is in. The engine runs other code, timers and events while the promise is pending, then resumes the function through a microtask.`
      },
      {
        question: `How do I run multiple awaits in parallel?`,
        answer: `Start the operations without awaiting them and pass the promises to Promise.all, or store the promises in variables first and await them later.`,
        code: `const wait = (ms, value) => new Promise((resolve) => setTimeout(resolve, ms, value));
(async () => {
  const [a, b] = await Promise.all([wait(10, 'one'), wait(10, 'two')]);
  console.log(a, b);
})();`
      },
      {
        question: `Can I use await inside forEach?`,
        answer: `You can write an async callback, but forEach will not wait for it. Use a for...of loop for sequential work or Promise.all with map for parallel work.`
      },
      {
        question: `How do I use top-level await in Node?`,
        answer: `Use an ES module: name the file with .mjs or set "type": "module" in package.json, then write await outside any function. In CommonJS you need to wrap the code in an async function.`
      }
    ],
    furtherReading: [
      { label: `MDN: async function`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/async_function` },
      { label: `MDN: await`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/await` },
      { label: `MDN: Using promises`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Using_promises` },
      { label: `ECMAScript specification: async function definitions`, url: `https://tc39.es/ecma262/` }
    ],
    related: [
      { label: `Promise API`, path: `/javascript/v1/promises/promise-API` },
      { label: `Microtasks`, path: `/javascript/v1/promises/microtasks` },
      { label: `Error handling with promises`, path: `/javascript/v1/promises/error-handling-with` },
      { label: `Async iteration`, path: `/javascript/v1/advanced-iteration/async-iteration` }
    ],
    metaTitle: `JavaScript Async/Await Explained | Learnbyte`,
    metaDescription: `Master JavaScript async/await: how async functions return promises, error handling with try/catch, parallel awaits, the forEach trap and top-level await.`,
    keywords: [`javascript async await`, `async function`, `await keyword`, `try catch async`, `top-level await`, `async await foreach`, `parallel await`],
    level: 'intermediate',
    readTime: 20
  },
};
