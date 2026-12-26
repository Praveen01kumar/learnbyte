import { JavaScriptLesson } from '../fundamentals-lesson/fundamentals-lesson.interface';

export const codeQualityALessons: Record<string, JavaScriptLesson> = {
  debugging: {
    title: `JavaScript Debugging: Chrome DevTools, Breakpoints and the Node Inspector`,
    subtitle: `Stop guessing with console.log and start watching the program run, one paused line at a time.`,
    introduction: [
      `JavaScript debugging is the skill of finding out why code does something other than what you expected, using evidence instead of hunches. Most beginners debug by sprinkling console.log lines everywhere, rerunning, and squinting at a wall of output. That works for small scripts. It falls apart the day the bug lives in a click handler three files away, or only shows up after the third request finishes.`,
      `The browser and Node both ship with a real debugger. You can freeze a program on any line, look at every variable that is alive at that moment, walk the chain of function calls that led there, and step forward one statement at a time. Once you have done that a few times, you stop editing code to find out what it does and start asking the running program directly.`,
      `This lesson builds the habit in layers. You will start with reproducing and reading errors, move through the console methods that are better than a plain log, then spend most of the time in the Sources panel with breakpoints, the call stack and watch expressions. After that come the Network panel, source maps for minified or compiled code, and the Node inspector for server-side scripts. Steps that only work in a browser are labelled as browser steps; everything else runs in Node as written.`
    ],
    sections: [
      {
        heading: `1. Reproduce the Bug Before You Touch the Code`,
        paragraphs: [
          `A bug you cannot trigger on demand is a bug you cannot fix with confidence. Before opening any tool, write down the exact steps: which page, which input, which order of clicks, what you expected and what actually happened. If a user reports "the total is wrong sometimes", your first job is to turn "sometimes" into a recipe.`,
          `Next, shrink the recipe. Remove every step that does not change the result. Strip the page down, replace the real network call with a hard-coded value, delete unrelated features. Each removal either keeps the bug alive (so that thing was irrelevant) or kills it (so you just learned where to look). This is plain elimination and it is faster than reading the whole code base.`,
          `Under the hood, nothing mysterious is happening: the engine runs your code deterministically given the same inputs. When a bug looks random, something you did not list as an input is varying, such as the current time, the order in which two requests resolve, a value in storage from yesterday, or a browser extension. Finding that hidden input is usually the whole fix.`
        ],
        analogy: `A mechanic does not start replacing parts when you say "the car makes a noise." They ask when it happens, at what speed, with the air conditioning on or off. Only after they can make the noise happen in the garage do they open the bonnet.`,
        code: `// Symptom reported: "checkout total shows 405 instead of 45".
// Step 1: write the failing case as plain data, no page, no network.
const subtotal = 40;
const shippingFromForm = "5";      // form inputs always give strings

function checkoutTotal(subtotal, shipping) {
  return subtotal + shipping;      // Wrong way: + concatenates when one side is a string
}

console.log(checkoutTotal(subtotal, shippingFromForm));
console.log(typeof checkoutTotal(subtotal, shippingFromForm));

// Step 2: the fix, now that the cause is visible.
function checkoutTotalFixed(subtotal, shipping) {
  return subtotal + Number(shipping);   // Right way: convert at the boundary
}
console.log(checkoutTotalFixed(subtotal, shippingFromForm));`,
        output: `405
string
45`,
        note: `Write the smallest failing case as a runnable snippet. If you later add it as a test, you already have it.`,
        mistakes: [
          `Changing code before the bug is reproducible. You will "fix" something, the symptom disappears for an unrelated reason, and it returns next week.`,
          `Changing three things at once. When the bug vanishes you will not know which change mattered, and you may have added two new bugs.`,
          `Testing only with your own data. A bug that needs an empty cart or a name with an apostrophe will never show up on the happy path.`
        ],
        subsections: [
          {
            heading: `1.1 Shrinking the failing case`,
            paragraphs: [
              `Start from the failing scenario and delete things until the bug stops, then put back the last thing you deleted. What is left is your minimal reproduction. It tends to be ten lines, and the cause is often visible just from writing it.`,
              `A good reduction replaces everything external with literal values: the API response becomes an object, the DOM element becomes a string, the timer becomes a direct call. If the bug survives, the external pieces were innocent.`
            ],
            analogy: `You lose your keys somewhere in the house. Searching every room at random is slow. Retracing only the path from the front door to the sofa is quick, because you cut away the rooms you never entered.`,
            code: `// Original: a function that formats a library fine for overdue books.
// Reduced: just the arithmetic that fails.
const daysLate = 3;
const finePerDay = 0.1;
console.log(daysLate * finePerDay);
console.log((daysLate * finePerDay).toFixed(2));
console.log(Math.round(daysLate * finePerDay * 100) / 100);`,
            output: `0.30000000000000004
0.30
0.3`,
            note: `Once the reduction is this small, the real question changes from "why is my app broken" to "how does floating point work", which is much easier to search for.`
          },
          {
            heading: `1.2 Reading the error message and the stack trace`,
            paragraphs: [
              `The error name tells you the category (TypeError, ReferenceError, RangeError). The message tells you what went wrong. The stack trace lists the functions that were running when it happened, newest first. Read the first line of the message, then find the first stack frame that is your code, not a library.`,
              `A very common message is "Cannot read properties of undefined (reading 'seats')". It means the thing to the left of the dot was undefined. The property name in the message is the one you tried to read, so look for who was supposed to supply the object.`
            ],
            analogy: `A courier note that says "package returned: no such apartment on floor 3" is useful because it names the exact step that failed. The stack trace is the list of hands the package passed through on its way there.`,
            code: `function readSeat(map, row) { return map[row].seats; }
function bookSeat(map, row) { return readSeat(map, row); }

try {
  bookSeat({ A: { seats: 3 } }, "B");   // there is no row B
} catch (err) {
  console.log(err.name + ": " + err.message);
  const frames = err.stack.split("\\n").slice(1, 3)
    .map(line => line.trim().split(" ")[1]);
  console.log(frames);
}`,
            output: `TypeError: Cannot read properties of undefined (reading 'seats')
[ 'readSeat', 'bookSeat' ]`,
            note: `The top frame is where it blew up, not necessarily where the mistake is. Here the mistake is in the caller that passed row "B".`
          }
        ]
      },
      {
        heading: `2. Console Methods That Beat a Plain console.log`,
        paragraphs: [
          `console.log is fine, but the console object has a whole toolbox. console.error and console.warn mark output by severity and show up in filters. console.table lays arrays of objects out as a grid. console.group indents related lines. console.assert prints only when a condition is false. console.count and console.time measure how often and how long.`,
          `A habit worth building is to log an object literal instead of a bare value: console.log({ orderTotal }) prints the name along with the value. When you log three numbers in a row without labels, you will forget which one is which in about ten seconds.`,
          `Internally, console methods write to stdout (log, info, debug) or stderr (error, warn, trace) in Node, which matters when you redirect output to a file. In the browser they feed the Console panel, where every entry can be filtered by level. One more thing that bites people: in the browser, an object you log stays live, so expanding it later shows its current contents, not what it held when it was logged. Node prints a snapshot.`
        ],
        analogy: `A plain console.log is like shouting "found it!" in a warehouse. The other console methods are labels, shelf lists and a stopwatch. They let the person reading the results tell which shout meant what.`,
        code: `const orderTotal = 118.5;
const discount = 0.1;
const finalPrice = orderTotal * (1 - discount);

console.log(orderTotal, discount, finalPrice);            // Wrong way: unlabeled
console.log({ orderTotal, discount, finalPrice });        // Right way: labeled
console.error("this goes to stderr, not stdout");`,
        output: `118.5 0.1 106.65
{ orderTotal: 118.5, discount: 0.1, finalPrice: 106.65 }
this goes to stderr, not stdout`,
        note: `Remove the debugging logs before you commit. A linter rule such as no-console catches the ones you forget.`,
        mistakes: [
          `Logging a mutable object and reading it later in the browser. The panel shows the latest values. Log a copy, for example console.log(structuredClone(cart)), when the timing matters.`,
          `Logging secrets such as tokens and passwords. Console output ends up in screenshots, CI logs and error trackers.`,
          `Using string concatenation to log objects. "cart: " + cart prints cart: [object Object] and tells you nothing.`
        ],
        subsections: [
          {
            heading: `2.1 console.table and console.group for structured output`,
            paragraphs: [
              `When you have an array of similar objects, console.table prints one row per item and one column per property, which beats scrolling through nested braces. Pass a second argument with an array of column names to show only the fields you care about.`,
              `console.group and console.groupEnd indent everything between them. Use them to keep the logs of one request, or one loop iteration, visually together.`
            ],
            analogy: `Think of the library return desk. A pile of loose slips is hard to read. The same data on a printed sheet with columns for title, member and due date answers questions at a glance.`,
            code: `const loans = [
  { title: "Dune", member: "asha", daysLate: 0 },
  { title: "Emma", member: "ravi", daysLate: 4 },
  { title: "Ulysses", member: "asha", daysLate: 9 }
];

console.table(loans, ["title", "daysLate"]);

console.group("Late loans");
for (const loan of loans) {
  if (loan.daysLate > 0) console.log(loan.title + " is " + loan.daysLate + " days late");
}
console.groupEnd();`,
            output: `A grid with columns (index), title and daysLate for the three loans, then:
Late loans
  Emma is 4 days late
  Ulysses is 9 days late`,
            note: `The exact table borders differ between Node versions and the browser, the content is the same.`
          },
          {
            heading: `2.2 console.assert, console.count and console.time`,
            paragraphs: [
              `console.assert(condition, message) prints only when the condition is false, so you can leave a check in a hot loop without flooding the output. Note that it does not stop the program in Node or the browser; it just prints an Assertion failed line.`,
              `console.count(label) prints how many times that label has been reached. It answers "is this function called once or fifty times?" in one line. console.time and console.timeEnd measure elapsed time between two points, but the number is only a rough hint, not a benchmark.`
            ],
            analogy: `A turnstile counter at a stadium gate does not describe each person. It simply tells you how many came through, which is often the only thing you needed to know.`,
            code: `function addToCart(cart, item) {
  console.count("addToCart");
  console.assert(item.qty > 0, "qty must be positive, got " + item.qty);
  cart.push(item);
}

const cart = [];
addToCart(cart, { sku: "pen", qty: 2 });
addToCart(cart, { sku: "ink", qty: 0 });
addToCart(cart, { sku: "pad", qty: 1 });`,
            output: `addToCart: 1
addToCart: 2
Assertion failed: qty must be positive, got 0
addToCart: 3`,
            note: `console.assert writes to stderr, so it can appear out of order relative to console.count if you capture the streams separately.`
          },
          {
            heading: `2.3 Browser-only helpers: $0, copy() and monitorEvents`,
            paragraphs: [
              `The Chrome console has helpers that do not exist in Node. After you select an element in the Elements panel, $0 refers to it. copy(value) puts any value on the clipboard as text or JSON. monitorEvents($0, "click") logs every click on that element, which is a quick way to discover whether an event fires at all.`,
              `Browser step: open DevTools with F12, select a button in the Elements panel, switch to the Console, type monitorEvents($0, "click"), click the button and watch the events appear. Run unmonitorEvents($0) to stop.`
            ],
            analogy: `It is like putting a doorbell sensor on one door of the house instead of reviewing camera footage of every room.`,
            code: `// Browser console only. These helpers are not part of JavaScript itself.
// 1. Select <button id="pay"> in the Elements panel.
// 2. Then in the Console:
console.log($0.id);                 // prints "pay"
copy(JSON.stringify({ ok: true })); // clipboard now holds {"ok":true}
monitorEvents($0, "click");         // logs a MouseEvent per click`,
            output: `pay, then one click MouseEvent line for each click on the button`,
            note: `These helpers only exist in the DevTools console. If you put them in your source file, you will get ReferenceError: $0 is not defined.`
          }
        ]
      },
      {
        heading: `3. Breakpoints and Stepping in the Sources Panel`,
        paragraphs: [
          `A breakpoint tells the engine to pause before it runs a specific line. While paused you can read every variable, run code in the console against the paused scope, and then move forward manually. This replaces the edit, save, reload, read-log cycle with a single pause where you can ask as many questions as you like.`,
          `Browser steps: open DevTools, go to the Sources panel, find your file in the left tree (or press Ctrl+P and type its name), and click a line number in the gutter. A blue marker appears. Reload or trigger the action; the page freezes on that line and the line is highlighted. The right-hand sidebar shows Scope, Call Stack and Watch.`,
          `The stepping controls are Resume (F8), Step over (F10) which runs the current line and stops at the next one in the same function, Step into (F11) which enters the function being called, and Step out (Shift+F11) which finishes the current function and stops in the caller. Internally, pausing works because the engine checks for a marked location before executing a statement, and while paused the JavaScript thread is stopped, so timers and clicks queue up until you resume.`
        ],
        analogy: `Watching a cooking video on pause. You can look at what is in the pan right now, recall what went in, and only press play when you are ready for the next step.`,
        code: `function cartTotal(items, taxRate) {
  let subtotal = 0;
  for (const item of items) {
    subtotal += item.price * item.qty;   // put a breakpoint here
  }
  const tax = subtotal * taxRate;
  return subtotal + tax;
}

const items = [
  { name: "tea", price: 4.5, qty: 2 },
  { name: "mug", price: 9, qty: 1 }
];
console.log(cartTotal(items, 0.2));`,
        output: `21.6`,
        note: `Pausing freezes the page, including animations and network callbacks. A timeout can fire the instant you resume, and servers may time out a request you held open too long.`,
        diagram: `  line 4 (breakpoint)
     |
     +-- Step over (F10) --> next line, same function
     +-- Step into (F11) --> first line of a called function
     +-- Step out (Shift+F11) --> back in the caller
     +-- Resume (F8) --> run until next breakpoint`,
        mistakes: [
          `Setting the breakpoint on a line that never runs, such as a closing brace or a comment. The marker may jump to the next valid line or silently never hit.`,
          `Debugging minified code and wondering why variable names are a, b and c. Turn on source maps, covered later in this lesson.`,
          `Leaving breakpoints enabled and wondering why the page is frozen the next day. The Breakpoints list in the sidebar shows all of them, and you can untick or delete them there.`
        ],
        subsections: [
          {
            heading: `3.1 Step over, step into and step out`,
            paragraphs: [
              `The three stepping buttons answer different questions. Use Step over when you trust the function being called on the current line and only want its result. Use Step into when you suspect that function. Use Step out when you wandered into a helper and want to get back to the caller without walking every line.`,
              `A common rhythm is: Step over repeatedly until a line produces a surprising value, then go back, run again and Step into that exact call.`
            ],
            analogy: `Reading a recipe that says "make the sauce (see page 40)". Step over means you trust that the sauce works. Step into means you flip to page 40 and follow it.`,
            code: `function applyCoupon(price, code) {
  if (code === "SAVE10") return price * 0.9;
  return price;
}

function checkout(price, code) {
  const discounted = applyCoupon(price, code);  // step into here
  return Math.round(discounted * 100) / 100;
}

console.log(checkout(49.99, "SAVE10"));`,
            output: `44.99`,
            note: `Step into on a native function such as Math.round does nothing useful; the debugger treats it as one step.`
          },
          {
            heading: `3.2 Conditional breakpoints and logpoints`,
            paragraphs: [
              `A normal breakpoint inside a loop stops every iteration, which is useless when the bug happens on iteration 4,712. A conditional breakpoint carries a JavaScript expression and only pauses when it evaluates to true.`,
              `Browser steps: right-click the line number, choose Add conditional breakpoint, type an expression such as order.total < 0 and press Enter. A logpoint is next to it in the menu: it prints an expression to the console and never pauses, which is console.log without editing the file. Both are stored by the browser, not your source, so you do not risk committing them.`
            ],
            analogy: `A security guard told to "stop everyone" would block the whole building. A guard told "stop anyone carrying a box without a badge" lets the crowd through and catches the one that matters.`,
            code: `const orders = Array.from({ length: 2000 }, (_, i) => ({
  id: i + 1,
  total: i === 1337 ? -5 : 20 + (i % 7)
}));

let revenue = 0;
for (const order of orders) {
  // Conditional breakpoint expression (browser): order.total < 0
  // Same idea in code, which is a no-op outside a debugger:
  if (order.total < 0) debugger;
  revenue += order.total;
}
console.log(revenue);
console.log(orders.find(o => o.total < 0));`,
            output: `45970
{ id: 1338, total: -5 }`,
            note: `Conditions run on every pass through the line. A heavy expression in a hot loop can make the page crawl.`
          },
          {
            heading: `3.3 The debugger statement and event and exception breakpoints`,
            paragraphs: [
              `The debugger statement is a breakpoint written in code. If DevTools is open, execution pauses there. If not, it does nothing. It is handy when the code is generated, or when you cannot find the file in the Sources tree. You must delete it before shipping.`,
              `Browser steps for the other kinds: in the Sources sidebar, the Event Listener Breakpoints section lets you pause on any click or keypress without knowing which handler runs. The XHR/fetch Breakpoints section pauses when a request URL contains some text. The Pause on exceptions button stops at the moment an error is thrown, even if something catches it. In the Elements panel you can right-click a node and break on subtree changes, attribute changes or removal, which finds the script that keeps overwriting your element.`
            ],
            analogy: `A debugger statement is like leaving a sticky note on the stove saying "check me here." A pause-on-exception is a smoke alarm: you do not have to know where to look first.`,
            code: `function parseQuantity(text) {
  const qty = Number(text);
  if (Number.isNaN(qty)) {
    debugger;   // Pauses here only when DevTools or an inspector is attached
    throw new RangeError("Quantity is not a number: " + text);
  }
  return qty;
}

console.log(parseQuantity("12"));
try { parseQuantity("twelve"); } catch (err) { console.log(err.message); }`,
            output: `12
Quantity is not a number: twelve`,
            note: `A committed debugger statement will freeze the page for any user who happens to have DevTools open. Lint rules such as no-debugger catch it.`
          }
        ]
      },
      {
        heading: `4. The Call Stack, Scope Pane and Watch Expressions`,
        paragraphs: [
          `When the program is paused, the Call Stack panel lists every function that is currently running, with the one you are in at the top. Click a lower entry and the editor and Scope pane switch to that caller, so you can see what arguments it passed. This answers "how did we get here?" without guessing.`,
          `The Scope pane groups visible variables: Local, Closure, Script and Global. Closure entries are the variables a function captured from outside, which is how you finally see what a closure really holds. The Watch pane lets you pin expressions such as cart.items.length or total > limit. They re-evaluate at every pause, so you can step forward and see how the number changes.`,
          `The stack is a literal structure in the engine: each call pushes a frame holding its arguments, local variables and the position to return to, and returning pops it. Infinite recursion fills it until you get RangeError: Maximum call stack size exceeded. Async code complicates this, because after an await the original synchronous stack is gone. Chrome stitches an async call stack back together for you, and Node prints "at async functionName" frames in traces.`
        ],
        analogy: `A stack of plates in a cafeteria: the one on top is what you are using now, and each one beneath is a task you will return to after you finish the one above.`,
        code: `function whoCalledMe() {
  const lines = new Error().stack.split("\\n").slice(2);
  return lines.map(line => line.trim().split(" ")[1]).slice(0, 3);
}

function chargeCard() { return whoCalledMe(); }
function placeOrder() { return chargeCard(); }
function onCheckoutClick() { return placeOrder(); }

console.log(onCheckoutClick());`,
        output: `[ 'chargeCard', 'placeOrder', 'onCheckoutClick' ]`,
        note: `Do not parse stack strings in production logic. The format is not part of the language standard and differs between engines.`,
        mistakes: [
          `Looking only at the top frame. Often the first frame is a library and the real cause is the third frame down, which is your code.`,
          `Forgetting that Watch expressions run code. A watch like list.pop() changes your data every time you pause.`,
          `Expecting a full stack after a plain callback. A function called from setTimeout starts with a fresh stack, so look for the scheduling frame DevTools shows beneath it.`
        ],
        subsections: [
          {
            heading: `4.1 Reading async stack traces`,
            paragraphs: [
              `After await, the function resumes from a microtask, not from its original caller. Modern engines remember the chain of awaiting functions and show them as async frames, so you can still see that onSubmit called saveOrder called chargeCard.`,
              `That only works along await chains. If you pass a callback to setTimeout, the stack at the callback starts fresh. In DevTools, the Call Stack pane shows a separator labelled with the API that scheduled it, for example setTimeout, so you can jump to the code that scheduled it.`
            ],
            analogy: `A relay race where each runner hands a note to the next. The note records who gave it, so even though the first runner went home, you can still read the chain.`,
            code: `async function chargeCard(amount) {
  await new Promise(resolve => setTimeout(resolve, 5));
  if (amount > 100) throw new Error("Card limit exceeded");
  return "charged " + amount;
}

async function placeOrder(amount) {
  return await chargeCard(amount);
}

placeOrder(250).catch(err => {
  const frames = err.stack.split("\\n").slice(1, 3)
    .map(l => l.trim().replace(/ [(].*$/, ""));
  console.log(err.message);
  console.log(frames);
});`,
            output: `Card limit exceeded
[ 'at chargeCard', 'at async placeOrder' ]`,
            note: `Notice "async placeOrder". Write return await when you want the caller to appear in traces; a bare return of a promise can drop that frame.`
          },
          {
            heading: `4.2 Scope inspection and watch expressions`,
            paragraphs: [
              `Scope shows values; Watch shows conclusions. Rather than expanding cart, then items, then the third item, add a Watch for cart.items[2].price * cart.items[2].qty. It stays there across pauses and gets recomputed each time.`,
              `Browser steps: pause on any line, click the plus in the Watch pane, type an expression, press Enter. If the expression throws, the pane shows the error text instead of crashing the page, which makes it a safe place to test ideas. You can also hover over a variable in the editor while paused to see its value.`
            ],
            analogy: `On a flight map you can read raw coordinates, or you can pin "minutes until landing". The watch is the second thing: a number you care about, kept up to date.`,
            code: `function makeWallet(balance) {
  const history = [];
  return function spend(amount) {
    // While paused here, the Closure scope shows: balance, history
    // Watch expression to add:  balance - amount
    if (amount > balance) return false;
    balance -= amount;
    history.push(amount);
    return history.length;
  };
}

const spend = makeWallet(50);
console.log(spend(20), spend(20), spend(20));`,
            output: `1 2 false`,
            note: `You can type an assignment in the console while paused, for example balance = 500, to test a fix without editing the file.`
          }
        ]
      },
      {
        heading: `5. The Network Panel and Source Maps`,
        paragraphs: [
          `Many bugs are not in your calculation at all. The request went to the wrong URL, returned a 404, sent the wrong body, or came back with a shape you did not expect. The Network panel records every request while DevTools is open. Reload with it open, click a row, and look at the Headers tab (URL, method, status, request headers), Payload (what you sent), Preview and Response (what came back), and Timing.`,
          `Useful toggles: Preserve log keeps entries across page navigations, Disable cache stops stale files from fooling you, and the throttling dropdown simulates slow connections. Right-clicking a request offers Copy as fetch or Copy as cURL, which lets you replay it outside the page. The Initiator column tells you which script line made the call, linking network to code.`,
          `Source maps solve a different problem. Production code is minified or compiled from TypeScript, so what runs is not what you wrote. A source map is a JSON file that maps positions in the generated file back to your original files. The generated file ends with a comment line pointing to it, and DevTools downloads the map and shows your original source in the Sources panel, with breakpoints that work on the original lines.`
        ],
        analogy: `The Network panel is the post office's tracking page: where each parcel went and what came back. A source map is the translation key that lets you read a letter written in a code, using the original language.`,
        code: `async function loadMember(id) {
  const response = await fetch("https://api.example.test/members/" + id);
  if (!response.ok) {
    // Wrong way would be calling response.json() on an error body unnoticed
    throw new Error("Request failed: " + response.status + " " + response.url);
  }
  return response.json();
}

loadMember(42).catch(err => console.log(err.message));
// Browser step: open Network, filter "Fetch/XHR", click the members/42 row,
// read Status and the Response tab.`,
        output: `A failed lookup prints something like: Request failed: 404 https://api.example.test/members/42`,
        note: `fetch only rejects on network failure. A 404 or 500 still resolves, so check response.ok yourself.`,
        mistakes: [
          `Debugging a request you never sent. Check the Network panel first: if the row is missing, the bug is before the call, not in the server.`,
          `Trusting a cached file. If your change does not seem to apply, tick Disable cache or do a hard reload.`,
          `Deploying a source map publicly for sensitive code. Anyone can read it. Many teams upload maps to an error tracker instead of serving them.`
        ],
        subsections: [
          {
            heading: `5.1 Inspecting a request and its response`,
            paragraphs: [
              `Read the request in the order a server would. Method and URL first: is it GET when it should be POST? Then query string and headers. Then the body. For responses, status code first: 2xx worked, 4xx means your request was wrong, 5xx means the server failed.`,
              `The Preview tab shows parsed JSON in a tree, and Response shows the raw text. If Preview is empty but Response has text, the body is not valid JSON, so response.json() will throw an Unexpected token error.`
            ],
            analogy: `Opening a returned parcel: you check the label before looking at the contents. A wrong address explains everything without examining the item.`,
            code: `// What a JSON parse failure looks like when a proxy returns an HTML error page.
const rawBody = "<html>Bad gateway</html>";

try {
  JSON.parse(rawBody);
} catch (err) {
  console.log(err.name);
  console.log(err.message);
}`,
            output: `SyntaxError
Unexpected token '<', "<html>Bad "... is not valid JSON`,
            note: `An error starting with Unexpected token < almost always means you parsed an HTML error page as JSON.`
          },
          {
            heading: `5.2 Turning on source maps for compiled code`,
            paragraphs: [
              `For TypeScript, set "sourceMap": true in tsconfig.json. Most bundlers have a devtool or sourcemap option. The build writes app.js.map next to app.js, and appends a line //# sourceMappingURL=app.js.map to app.js. Open the Sources panel and your original .ts files appear under a webpack:// or similar folder.`,
              `A map is a JSON object with fields such as version, file, sources and mappings. The mappings string is a compact encoding of which generated column corresponds to which original line and column. You never edit it by hand. For Node scripts that were compiled, run node --enable-source-maps dist/app.js and stack traces will show original file names and lines.`
            ],
            analogy: `A map legend: the dots on the map mean nothing until the legend tells you that one dot is a library and another is a hospital.`,
            code: `/*
tsconfig.json (excerpt)
  "compilerOptions": { "sourceMap": true, "outDir": "dist" }

Shell:
  npx tsc
  node --enable-source-maps dist/app.js

Last line of dist/app.js after the build:
  //\# sourceMappingURL=app.js.map
*/
const sourceMapKeys = ["version", "file", "sources", "names", "mappings"];
console.log(sourceMapKeys.join(", "));`,
            output: `version, file, sources, names, mappings`,
            note: `If breakpoints land on the wrong line, the map is stale. Rebuild and hard reload.`
          }
        ]
      },
      {
        heading: `6. Debugging Node.js with the Inspector`,
        paragraphs: [
          `Node uses the same engine as Chrome, so the same debugging protocol works. Start your script with node --inspect-brk app.js. The inspector listens on 127.0.0.1:9229 and the brk part pauses on the first line so you can set breakpoints before anything runs. Open chrome://inspect in Chrome, click "inspect" under Remote Target, and you get the Sources, Console and Memory tools you already know, connected to a server process.`,
          `If you prefer an editor, VS Code has a JavaScript Debug Terminal: any node command you run in it attaches automatically, and you click in the gutter to set breakpoints. There is also a built-in command line debugger, started with node inspect app.js, which accepts short commands such as n for next, s for step in, o for out, c for continue, and repl to evaluate expressions.`,
          `Security matters here. The inspector can run arbitrary code in your process. Never bind it to 0.0.0.0 or expose port 9229 on a server; if you must debug a remote machine, tunnel over SSH. And never leave --inspect in production start scripts.`
        ],
        analogy: `A restaurant kitchen has a pass window where a chef can stop an order, check the plate and send it on. The inspector is that window for a running server: you can stop, inspect and release, but you should not leave it open to the street.`,
        code: `// order-report.js
const orders = [
  { id: 1, total: 30 },
  { id: 2, total: 45 },
  { id: 3, total: 12 }
];

function dailyRevenue(list) {
  let sum = 0;
  for (const order of list) {
    sum += order.total;      // set a breakpoint here from DevTools
  }
  return sum;
}

console.log("Revenue:", dailyRevenue(orders));
// Run:  node --inspect-brk order-report.js
// Then open chrome://inspect and click "inspect".`,
        output: `Revenue: 87`,
        note: `The default port is 9229. If it is busy, pass --inspect-brk=9230 to use another.`,
        mistakes: [
          `Starting with --inspect instead of --inspect-brk and wondering why the breakpoint never hits. A short script finishes before you attach.`,
          `Exposing the inspector with --inspect=0.0.0.0:9229. Anyone who can reach that port can run code as your process.`,
          `Forgetting that nodemon or similar tools restart the process and drop the debugger connection. Use their inspect flags or the editor integration.`
        ],
        subsections: [
          {
            heading: `6.1 Attaching Chrome DevTools to a Node process`,
            paragraphs: [
              `Run the script with --inspect-brk. Node prints a line like "Debugger listening on ws://127.0.0.1:9229/..." and then waits. In Chrome, open chrome://inspect, find your script under Remote Target and click inspect. A DevTools window opens paused on line one. Press F8 to resume to your first breakpoint.`,
              `You can also add a debugger statement to the code and use plain --inspect; the program pauses there when an inspector is attached.`
            ],
            analogy: `Plugging a diagnostics cable into a car. The car runs the same either way, but now a screen shows the engine data.`,
            code: `const seats = new Map([["A1", "free"], ["A2", "taken"], ["A3", "free"]]);

function firstFreeSeat() {
  for (const [id, state] of seats) {
    debugger;   // paused here only when an inspector is attached
    if (state === "free") return id;
  }
  return null;
}

console.log(firstFreeSeat());
// node --inspect-brk seats.js`,
            output: `A1`,
            note: `Without an inspector attached, node ignores the debugger statement and just prints A1.`
          },
          {
            heading: `6.2 The command line debugger and VS Code`,
            paragraphs: [
              `node inspect app.js opens a prompt where you type n to step to the next line, s to step into a call, o to step out, c to continue, and repl to evaluate expressions. You can add watch("sum") to see a value at each stop. It is plain, but it works over SSH on a machine with no browser.`,
              `In VS Code, open the integrated terminal's dropdown and choose JavaScript Debug Terminal, then run node app.js there. Breakpoints in the editor gutter work, and conditional breakpoints and logpoints are in the right-click menu just as in the browser.`
            ],
            analogy: `Choosing between a map on your phone and a paper road atlas. Both get you there, one is just available when the signal is not.`,
            code: `function averageMark(marks) {
  let total = 0;
  for (const mark of marks) total += mark;
  return total / marks.length;
}

console.log(averageMark([70, 82, 91]));
console.log(averageMark([]));
// node inspect marks.js
//   debug> n          step over
//   debug> repl       then type: marks.length`,
            output: `81
NaN`,
            note: `The second call returns NaN (0 / 0), which is the kind of bug you spot immediately once you see marks.length is 0 in the repl.`
          }
        ]
      },
      {
        heading: `7. Hard Bugs: Bisecting, Timing and Intermittent Failures`,
        paragraphs: [
          `Some bugs resist the steps above. The failure only happens in production, or one run in ten, or only when the debugger is not attached. For these, think in terms of narrowing the search space with experiments rather than reading code harder.`,
          `Bisecting is the strongest technique. If the bug did not exist last week, git bisect runs a binary search through the commits: you mark one commit good, one bad, and git checks out the midpoint for you to test. For a hundred commits it takes about seven rounds. You can also bisect within code, by commenting out half of a pipeline and seeing which half still fails.`,
          `Timing bugs come from the event loop. Two requests finish in a different order than you assumed, a promise resolves before an element exists, or a state update is read before it lands. A debugger can hide these because pausing changes timing, so for them logs with timestamps or sequence numbers are the better tool.`
        ],
        analogy: `Finding which bulb has failed on a string of lights: test the middle, then the half that is dark. You never need to check every bulb.`,
        code: `// Pipeline with a bug somewhere. Bisect by checking the data after each step.
const readings = [18, 21, "22", 19, null, 24];

const step1 = readings.filter(value => value !== null);
console.log(step1.length, step1.every(v => typeof v === "number"));

const step2 = step1.map(Number);
console.log(step2.every(v => typeof v === "number"));

const average = step2.reduce((a, b) => a + b, 0) / step2.length;
console.log(average);`,
        output: `5 false
true
20.8`,
        note: `A bug that disappears when you add a log or attach the debugger is nearly always timing related. Log with performance.now() or a counter instead of pausing.`,
        mistakes: [
          `Assuming the code you read is the code that runs. Cached bundles, stale builds and a different environment variable all produce "impossible" behaviour. Verify the running version first.`,
          `Reading the code for an hour instead of running an experiment for five minutes. Add an assertion or log that proves or disproves one specific theory.`,
          `Fixing the symptom. If you only clamp the negative total to zero, the real cause remains and shows up elsewhere.`
        ],
        subsections: [
          {
            heading: `7.1 Bisecting history with git bisect`,
            paragraphs: [
              `Run git bisect start, then git bisect bad for the broken commit (usually HEAD) and git bisect good followed by an older working hash. Git checks out the middle. You test, then tell it good or bad, and it halves the range again. When it finishes it names the first bad commit, and git bisect reset takes you back.`,
              `This works best when you have a quick pass or fail check, which is a good reason to write a failing test first. git bisect run npm test can even automate the whole loop.`
            ],
            analogy: `Guessing a number between 1 and 100 with "higher or lower" hints. You land on the answer in about seven tries instead of a hundred.`,
            code: `// How many bisect rounds does a range of commits need?
function bisectRounds(commitCount) {
  return Math.ceil(Math.log2(commitCount));
}
console.log(bisectRounds(100));
console.log(bisectRounds(1000));
console.log(bisectRounds(5000));`,
            output: `7
10
13`,
            note: `Bisecting assumes the bug is deterministic. For an intermittent bug, run the check several times per step before calling a commit good.`
          },
          {
            heading: `7.2 Race conditions and out-of-order results`,
            paragraphs: [
              `A classic timing bug is a search box that fires a request on every keystroke. The reply for "ca" arrives after the reply for "cat", so the screen shows results for the wrong text. Nothing is wrong in any single function; the order of completion is the bug.`,
              `The fix is to remember which request is the latest and ignore older answers, or to cancel earlier requests with AbortController. To see the problem, log a sequence number when each request starts and when it finishes.`
            ],
            analogy: `Two letters posted a day apart can arrive in the wrong order if the first one takes the slow route. If your reader assumes the arrival order equals the sending order, they will misread the story.`,
            code: `let latestRequest = 0;

function search(text, delayMs) {
  const requestId = ++latestRequest;
  return new Promise(resolve => setTimeout(() => {
    if (requestId !== latestRequest) {
      console.log("ignored stale result for", text);
    } else {
      console.log("showing results for", text);
    }
    resolve();
  }, delayMs));
}

search("ca", 30);
search("cat", 10);`,
            output: `showing results for cat
ignored stale result for ca`,
            note: `Without the requestId check, "ca" would finish last and overwrite the correct results.`
          }
        ]
      }
    ],
    challenge: `The function below should return the average mark of passing students (mark of 40 or more), but marks that arrive as strings from a form break it. Use a guarded debugger line and a labelled console.log to find the cause, then fix it. Write down the smallest failing input first.`,
    solution: `function averagePassing(marks) {
  const passing = marks.filter(mark => Number(mark) >= 40);
  if (passing.length === 0) return 0;
  let total = 0;
  for (const mark of passing) total += Number(mark);   // marks can be strings from a form
  return total / passing.length;
}

console.log(averagePassing([55, "70", 12, 40]));
console.log(averagePassing([10, 20]));`,
    miniProject: {
      title: `Debug a Cart Total Bug End to End`,
      description: [
        `A shop reports that the order summary sometimes shows an absurd total. You will reproduce it, shrink it, add labelled logging, locate the cause with a guarded debugger line, and verify the fix with a final check.`,
        `Run it in Node. To practise the breakpoint part, run it with node --inspect-brk and set a conditional breakpoint on the guarded line.`
      ],
      code: `const cart = [
  { sku: "notebook", price: 3.5, qty: "2" },
  { sku: "pen", price: 1.2, qty: 5 },
  { sku: "stapler", price: 8, qty: "1" }
];

function summaryBuggy(items) {
  let total = "";
  for (const item of items) {
    if (typeof item.qty !== "number") debugger;   // pauses only under an inspector
    total += item.price * item.qty;
  }
  return total;
}

function summaryFixed(items) {
  return items.reduce((sum, item) => sum + item.price * Number(item.qty), 0);
}

console.log({ buggy: summaryBuggy(cart) });
console.log({ fixed: summaryFixed(cart) });
console.table(cart.map(i => ({ sku: i.sku, qtyType: typeof i.qty })));`,
      output: `{ buggy: '768' }
{ fixed: 21 }
(a table listing each sku with qtyType: string, number, string)`
    },
    commonMistakes: [
      `Debugging with random edits instead of forming one theory and testing it with one experiment.`,
      `Never reproducing the bug first, so you cannot tell whether your fix worked.`,
      `Reading only the last line of an error message and ignoring the stack frames that point at your file.`,
      `Leaving debugger statements, console.log calls or open breakpoints in code that gets committed.`,
      `Assuming fetch rejects on HTTP 404 or 500, so error handling never runs.`,
      `Exposing the Node inspector port on a network interface.`,
      `Using the debugger on a timing bug and concluding the bug is gone because pausing changed the order of events.`
    ],
    bestPractices: [
      `Write down the exact steps and the expected and actual results before opening DevTools.`,
      `Shrink the failing case until it has no unrelated parts, then keep it as an automated test.`,
      `Log labelled objects ({ total, tax }), not bare values, and clean them up afterwards.`,
      `Prefer a conditional breakpoint or logpoint over editing source to add a log inside a loop.`,
      `Turn on Pause on exceptions when an error is thrown and swallowed far from its cause.`,
      `Use source maps in development, and decide deliberately whether to ship them to production.`,
      `Use node --inspect-brk for short scripts so the debugger is attached before they finish.`,
      `Change one thing at a time and re-run your reproduction after every change.`
    ],
    prerequisites: [
      `You should be comfortable writing functions, loops and objects in JavaScript.`,
      `Knowing what a promise and async/await do helps with the async stack and race condition parts.`,
      `You need Chrome or another Chromium browser for the browser steps, and Node 20 or newer for the command line examples.`
    ],
    summary: [
      `Reproduce first, then shrink the failing case. The cause is often visible in the shrunk version.`,
      `Read the error name, message and first stack frame in your own code before changing anything.`,
      `Labelled console output, console.table, group, assert and count make logs readable.`,
      `Breakpoints pause the program so you can inspect scope, the call stack and watch expressions at one moment.`,
      `Conditional breakpoints, logpoints and exception pauses find a single bad iteration or a swallowed error.`,
      `The Network panel shows what was really sent and returned; source maps let you debug compiled code as written.`,
      `node --inspect-brk connects Chrome DevTools to a Node process, but must never be exposed to the network.`,
      `Intermittent bugs call for bisecting and sequence-numbered logs, because pausing changes timing.`
    ],
    reviewQuestions: [
      {
        question: `What is the difference between Step over, Step into and Step out?`,
        answer: `Step over runs the current line (including any function it calls) and pauses at the next line in the same function. Step into pauses on the first line of the function being called. Step out runs the rest of the current function and pauses in its caller.`
      },
      {
        question: `How do you pause only on the one iteration of a loop that has bad data?`,
        answer: `Use a conditional breakpoint with an expression such as order.total < 0, or a guarded debugger statement written as if (order.total < 0) debugger. The engine pauses only when the condition is true.`,
        code: `for (const order of [{ total: 5 }, { total: -1 }]) {
  if (order.total < 0) debugger;
}`
      },
      {
        question: `Why can a bug disappear when you attach a debugger?`,
        answer: `Pausing and stepping change the timing of asynchronous work. If the bug depends on which of two operations finishes first, the order you create while stepping differs from the real one. Use timestamped or numbered logs for those cases.`
      },
      {
        question: `What is a source map and when do you need one?`,
        answer: `A source map is a JSON file that maps positions in generated code (minified or compiled) back to the original source. You need it when you want breakpoints and stack traces to refer to your TypeScript or unminified files rather than to the build output.`
      },
      {
        question: `How do you debug a Node script in Chrome DevTools?`,
        answer: `Start it with node --inspect-brk script.js, open chrome://inspect, and click inspect on the target. DevTools attaches to the Node process and pauses on the first line.`
      }
    ],
    faq: [
      {
        question: `Why does my breakpoint never hit?`,
        answer: `The line may never run, the file open in DevTools may be an old cached copy, or the script finished before you attached. Reload with Disable cache ticked, check that the code path really runs, and use --inspect-brk for Node scripts.`
      },
      {
        question: `Is console.log or the debugger better?`,
        answer: `Use console.log for a quick look at a value or to trace order in async code. Use the debugger when you need to explore many variables, follow the call stack or test ideas in the console while paused. Experienced developers use both.`
      },
      {
        question: `How do I see the original TypeScript when debugging in the browser?`,
        answer: `Enable source maps in your compiler or bundler. DevTools reads the sourceMappingURL comment and shows the original files in the Sources panel.`,
        code: `// tsconfig.json: { "compilerOptions": { "sourceMap": true } }
console.log("sourceMap: true makes .js.map files next to your build output");`
      },
      {
        question: `Can I debug a running production server?`,
        answer: `Technically yes with the inspector, but it is risky: pausing blocks all requests and the port gives full code execution. Prefer logs, metrics and reproducing the issue in staging. If you must, tunnel to localhost over SSH and keep the session short.`
      }
    ],
    furtherReading: [
      { label: `Chrome DevTools: JavaScript debugging`, url: `https://developer.chrome.com/docs/devtools/javascript` },
      { label: `Chrome DevTools: Network panel reference`, url: `https://developer.chrome.com/docs/devtools/network` },
      { label: `Node.js: Debugging guide`, url: `https://nodejs.org/en/learn/getting-started/debugging` },
      { label: `Node.js: Debugger API`, url: `https://nodejs.org/api/debugger.html` },
      { label: `MDN: console API`, url: `https://developer.mozilla.org/en-US/docs/Web/API/console` }
    ],
    related: [
      { label: `Writing Useful Comments`, path: `/javascript/v1/code-quality/comments` },
      { label: `Automated Testing with Mocha`, path: `/javascript/v1/code-quality/automated` },
      { label: `Error Handling with try...catch`, path: `/javascript/v1/error-handling/try-catch` }
    ],
    metaTitle: `JavaScript Debugging with DevTools and Node | Learnbyte`,
    metaDescription: `Learn JavaScript debugging step by step: console methods, breakpoints, the call stack, the Network panel, source maps and the Node inspector, with examples.`,
    keywords: [`javascript debugging`, `chrome devtools`, `breakpoints`, `console methods`, `node inspector`, `source maps`, `debugger statement`],
    level: `intermediate`,
    readTime: 18
  },
  comments: {
    title: `JavaScript Comments: JSDoc, Why-Not-What and TODO Etiquette`,
    subtitle: `Write the notes that code cannot write for itself, and delete the ones that only repeat it.`,
    introduction: [
      `JavaScript comments are text the engine ignores and people depend on. Used well, they carry the reasons behind a decision, the constraint that forced an ugly workaround, or the contract of a function that other people call. Used badly, they repeat the code line by line, drift out of date, and teach readers to ignore comments altogether.`,
      `Most teams have both kinds. You open a file and find "// increment i" next to i++, then three screens later a lonely line explaining that the payment provider silently drops requests over 4 KB. The second comment is worth a hundred of the first, and you only find it if the file is not drowning in noise.`,
      `This lesson covers the comment syntax and its small traps, then the judgement that matters more: when a comment is worth writing, when a better name replaces it, how JSDoc gives editors and type checkers something to work with, how to leave TODO notes your teammates will not hate, and what to do with comments that talk to tools instead of people. Every example is a small program you can run in Node.`
    ],
    sections: [
      {
        heading: `1. Comment Syntax and What the Engine Does With It`,
        paragraphs: [
          `JavaScript has two comment forms. A line comment starts with // and runs to the end of the line. A block comment starts with /* and runs until the first */, and it can span many lines or sit in the middle of an expression. A third style, /** ... */, is not a separate syntax. To the engine it is an ordinary block comment; tools such as editors and documentation generators treat the extra star as a signal that the text is documentation.`,
          `The parser discards comments while tokenising, so they have no runtime cost and are not part of the evaluated code. A comment counts as whitespace for the purpose of separating tokens, which is why 20 /* note */ + 5 works. The exceptions are comments with a special meaning to some tool, such as a shebang line at the top of a file or a source map pointer. Those are covered in section 5.`,
          `Because a comment is only text, nothing checks it. The compiler will happily run a program whose comment says the opposite of what the code does. That single fact explains most comment problems you will meet.`
        ],
        analogy: `A comment is a sticky note on a machine. The machine runs exactly as built whether the note is right, wrong or missing, so the note is only as good as the person who last checked it.`,
        code: `const loanDays = 14; // trailing comment: the loan period in days

/* A block comment can
   span several lines. */
const lateFeePerDay = 0.25 /* inline, rarely useful */ + 0;

/**
 * Documentation comment: editors show this when you hover over dueDay.
 */
function dueDay(startDay) {
  return startDay + loanDays;
}

console.log(dueDay(3), lateFeePerDay);`,
        output: `17 0.25`,
        note: `Block comments do not nest. The first */ ends the comment, whatever came before it.`,
        mistakes: [
          `Writing a block comment that contains another block comment. The first closing marker ends it and the rest becomes code, usually followed by SyntaxError: Unexpected token '*'.`,
          `Putting a comment between return and its value on separate lines, then being surprised when automatic semicolon insertion returns undefined.`,
          `Treating a comment as documentation that is guaranteed to match the code. Nothing enforces it.`
        ],
        subsections: [
          {
            heading: `1.1 The block comment trap with regular expressions`,
            paragraphs: [
              `A regular expression such as /ab*/ contains the two characters */ in a row. If you wrap that line in a block comment to disable it, the comment ends in the middle of the regex and the leftover text is a syntax error. This bites people the first time they comment out a chunk of code while testing.`,
              `The safe habit is to disable code with line comments, one per line. Most editors toggle them with a keyboard shortcut and never run into the problem.`
            ],
            analogy: `It is like using a closing quotation mark in the middle of a quoted sentence. The reader assumes the quote is over and the rest of your sentence ends up outside it.`,
            code: `const pattern = /ab*/;     // regex ends with the characters star and slash

// Wrong way (do not do this): wrapping the line above in /* ... */
//   /* const pattern = /ab*/; */   -> the comment ends at "*/" inside the regex
// Right way: disable code with // on each line.
// const pattern = /ab*/;

console.log(pattern.test("abbb"), pattern.source);`,
            output: `true ab*`,
            note: `If you must write a block comment around code, check for */ inside strings and regexes first.`
          },
          {
            heading: `1.2 Comment rot: the note that lies`,
            paragraphs: [
              `Comment rot is what happens when code changes and the comment next to it does not. A comment that says "10% discount" above code applying 15% is worse than no comment, because a reader trusts it and builds a wrong picture.`,
              `The best defence is to write fewer comments that describe what the code does, since those are the ones that go stale fastest. Comments about why something exists change far less often than the code itself.`
            ],
            analogy: `An old road sign pointing to a town that is now closed. People follow it with confidence, because a sign looks official.`,
            code: `// Returns the price after a 10% member discount.   <-- stale comment
function memberPrice(price) {
  return price * 0.85;    // the code now gives 15% off
}

console.log(memberPrice(100));

// Right way: remove the comment and let the name carry the rule.
const MEMBER_DISCOUNT = 0.15;
const memberPriceClear = price => price * (1 - MEMBER_DISCOUNT);
console.log(memberPriceClear(100));`,
            output: `85
85`,
            note: `When you edit a function, read the comment above it before you save. It takes two seconds.`
          }
        ]
      },
      {
        heading: `2. Explain Why, Not What`,
        paragraphs: [
          `Code already says what it does; that is its job. A reader who knows JavaScript can see that a loop adds numbers. What they cannot see is why you chose 14 as the limit, why you called the slower function, or why there is a strange extra check. Those answers live in your head, in a chat thread or in a bug report, and they vanish when you move on.`,
          `A useful test: if deleting the comment would leave a careful reader unsure about a decision, keep it. If deleting it changes nothing, it was noise. Before writing a comment that explains confusing code, try renaming a variable or extracting a function first. A good name removes the need for a note. What remains afterwards, the constraints, trade-offs, links to tickets and warnings, is what comments are for.`,
          `There is a middle ground worth knowing. Some comments describe the shape of an algorithm for readers who are not going to follow every line, such as a short paragraph before a tricky loop: "two pointers move inward from both ends." That is a map, not a restatement, and it is fine.`
        ],
        analogy: `A recipe that says "stir for two minutes" is telling you what. A note that says "stir slowly or the sauce splits" is telling you why. You can see the stirring yourself; you cannot see the splitting until it is too late.`,
        code: `const age = 17;

// Wrong way: the comment repeats the condition
// check if age is at least 18
if (age >= 18) console.log("adult");

// Right way: the name carries the rule, no comment needed
const MINIMUM_ADULT_AGE = 18;
const isAdult = age >= MINIMUM_ADULT_AGE;
console.log(isAdult);`,
        output: `false`,
        note: `A comment that starts with "this function" or "here we" is a hint that the code needs a better name, not a note.`,
        mistakes: [
          `Narrating every line. It doubles the reading time and the comments rot at the pace of the code.`,
          `Explaining a confusing function with a long comment instead of simplifying it. Fix the code first.`,
          `Writing comments that apologise ("sorry, hacky") without saying what the constraint is or how to improve it.`
        ],
        subsections: [
          {
            heading: `2.1 Rename or extract before you comment`,
            paragraphs: [
              `If a block of code needs a comment saying what it does, you can often give that block a name by moving it into a function. The function name becomes the comment, and it cannot go stale in the same way because it is used by the code.`,
              `Do this when the block has a clear single purpose. If it does not, the comment may be hiding a function that does too much.`
            ],
            analogy: `A filing cabinet with a label on each drawer is easier than one big drawer with a note that says "tax stuff is in the middle somewhere".`,
            code: `const basket = [{ price: 12, qty: 2 }, { price: 5, qty: 1 }];

// Before: a comment explains a block
// compute subtotal, then add 18% GST
let total = 0;
for (const line of basket) total += line.price * line.qty;
total = total * 1.18;
console.log(total.toFixed(2));

// After: the names explain it
const subtotal = lines => lines.reduce((sum, l) => sum + l.price * l.qty, 0);
const withGst = amount => amount * 1.18;
console.log(withGst(subtotal(basket)).toFixed(2));`,
            output: `34.22
34.22`,
            note: `Extracting a one-line function is fine when it gives a concept a name. It is not fine when it only renames an operator.`
          },
          {
            heading: `2.2 Comments for constraints, workarounds and business rules`,
            paragraphs: [
              `Some knowledge cannot be expressed in code at all: the third-party API that rejects amounts with more than two decimals, the legal rule that a refund window is 30 days, the browser bug a workaround exists for. Write these down next to the code, with enough detail that someone can tell when the comment stops being true.`,
              `Good form: state the rule, say where it comes from (ticket, spec, link), and say when it can be removed. "Remove when we drop support for X" gives a future reader permission to delete the workaround.`
            ],
            analogy: `A warning on an old electrical panel: "Circuit 4 trips if the dryer and oven run together." It does not describe the wiring, it prevents a mistake.`,
            code: `// The card gateway in this project rejects amounts with more than two decimals,
// so round to cents before sending. Ticket PAY-212. Remove if the gateway
// starts accepting fractional cents.
function toGatewayAmount(price, quantity) {
  return Math.round(price * quantity * 100) / 100;
}

console.log(toGatewayAmount(19.99, 3));
console.log(19.99 * 3);`,
            output: `59.97
59.97`,
            note: `Plain floating point arithmetic can give values such as 59.97000000000001 for other prices and quantities, which is what the rounding protects against.`
          }
        ]
      },
      {
        heading: `3. JSDoc: Documenting Functions So Tools Can Read Them`,
        paragraphs: [
          `JSDoc is a convention for structured comments that begin with /** and use tags such as @param, @returns and @throws. It is not part of the language. It is read by editors, which show the description and parameter types when you hover over a call or type its arguments, and by documentation generators and type checkers.`,
          `The syntax is a description followed by tags. A tag line looks like @param {type} name - description. Types go in curly braces and use TypeScript-compatible forms: string, number[], {id: string, active: boolean}, Promise<string>. Optional parameters are written [name] or with a default [name=value]. The tag after the dash is plain text for the reader.`,
          `Under the hood, a tool parses the comment immediately above a declaration and attaches it to that symbol. If the comment sits one line away from the function, or has a plain /* instead of /**, the tool may ignore it silently. That is the most common reason "my JSDoc does not show up".`
        ],
        analogy: `A product label on a box: what is inside, how many, what not to do with it. You read the label at the shelf, without opening the box and studying the contents.`,
        code: `/**
 * Finds the first member whose card is still valid.
 * Does not modify the list.
 *
 * @param {{ id: string, expired: boolean }[]} members
 * @returns {{ id: string, expired: boolean } | null} the match, or null if none
 */
function firstValidMember(members) {
  return members.find(member => !member.expired) ?? null;
}

console.log(firstValidMember([{ id: "m1", expired: true }, { id: "m2", expired: false }]));
console.log(firstValidMember([]));`,
        output: `{ id: 'm2', expired: false }
null`,
        note: `Describe behaviour a caller could get wrong: mutation, null results, thrown errors. Skip the parts the types already show.`,
        mistakes: [
          `Writing @param tags with names that no longer match the real parameters. Tools may warn, but many do not.`,
          `Copying the function name into the description ("firstValidMember finds the first valid member"). Say something the name does not.`,
          `Documenting a type in JSDoc that the code does not honour, such as claiming a number when strings can arrive from a form.`
        ],
        subsections: [
          {
            heading: `3.1 @param, @returns and @typedef`,
            paragraphs: [
              `Use @param for each argument and @returns for the result. When the same object shape appears in several places, declare it once with @typedef and reuse the name, instead of repeating the inline shape.`,
              `Optional parameters go in square brackets, and a default goes after an equals sign: [quantity=1]. The default in the comment does not set the default; you still write it in the code.`
            ],
            analogy: `Like a form with named boxes. You state once what a "booking" contains, then every other form just says "booking".`,
            code: `/**
 * @typedef {Object} Booking
 * @property {string} guest
 * @property {number} nights
 */

/**
 * @param {Booking} booking
 * @param {number} [ratePerNight=80]
 * @returns {number}
 */
function bookingCost(booking, ratePerNight = 80) {
  return booking.nights * ratePerNight;
}

console.log(bookingCost({ guest: "Nina", nights: 3 }));
console.log(bookingCost({ guest: "Nina", nights: 3 }, 100));`,
            output: `240
300`,
            note: `The square-bracket default is for documentation. The real default is the = 80 in the parameter list.`
          },
          {
            heading: `3.2 Type checking plain JavaScript with ts-check`,
            paragraphs: [
              `If you add the line // @ts-check at the top of a JavaScript file, an editor with TypeScript support will check your JSDoc types and underline mismatches, without converting anything to TypeScript. You can also run tsc with the checkJs option over a whole project.`,
              `It only catches what the JSDoc says. Wrong or missing annotations give wrong or missing errors. Still, it turns comments from "hopefully right" into "checked", which kills much of the rot problem.`
            ],
            analogy: `A spell-checker for your notes. It does not know whether the content is smart, but it flags the sentences that contradict each other.`,
            code: `// @ts-check

/**
 * @param {number} balance
 * @param {number} amount
 * @returns {number}
 */
function withdraw(balance, amount) {
  return balance - amount;
}

console.log(withdraw(100, 30));
// withdraw("100", 30);  // an editor with ts-check underlines this string argument
//                       // (Argument of type 'string' is not assignable to type 'number')`,
            output: `70`,
            note: `The code still runs if you pass a string. ts-check only reports; it does not enforce at runtime.`
          },
          {
            heading: `3.3 @throws, @example and @deprecated`,
            paragraphs: [
              `Three tags earn their place often. @throws says which errors a caller must be ready for. @example shows a short usage, which readers copy. @deprecated warns that a function will go away and ideally names the replacement; editors draw a strikethrough through calls to it.`,
              `Do not stack up tags just because they exist. Every tag is something that has to stay true.`
            ],
            analogy: `The leaflet inside a medicine box: a warning, an example dose and a note that an older brand has been withdrawn.`,
            code: `/**
 * Reserves seats in a row.
 * @param {number} requested
 * @param {number} available
 * @returns {number} seats left
 * @throws {RangeError} when requested is more than available
 * @example
 * reserve(2, 5) // 3
 */
function reserve(requested, available) {
  if (requested > available) throw new RangeError("Only " + available + " seats left");
  return available - requested;
}

/** @deprecated use reserve() instead */
function oldReserve(r, a) { return a - r; }

console.log(reserve(2, 5));
try { reserve(9, 5); } catch (err) { console.log(err.name + ": " + err.message); }`,
            output: `3
RangeError: Only 5 seats left`,
            note: `@deprecated does nothing at runtime. If callers must stop using something, also log a warning or remove it on a schedule.`
          }
        ]
      },
      {
        heading: `4. TODO, FIXME and Other Markers Without the Mess`,
        paragraphs: [
          `A TODO comment is a promise to come back. Written carelessly it is a lie, because most of them are never revisited. Left for years, they pile up until nobody reads any of them. Written with a little discipline they work as a lightweight to-do list that sits exactly where the work needs to happen.`,
          `The common markers are TODO (planned improvement), FIXME (known to be broken or fragile), HACK (works, but for a questionable reason) and NOTE. They are only conventions; editors highlight them and many tools collect them into a list. What matters is that each one answers three questions: what is to be done, who owns it, and where is the longer discussion.`,
          `Internally there is nothing special about them. To the engine they are plain comments. The "magic" is in tools: editor extensions, linters with a no-warning-comments rule, and your own scripts that search for them.`
        ],
        analogy: `A note stuck on a fridge that says "buy milk" is a plan. One that says "buy something" with no name or date, left for three months, is clutter. Add who is going and by when and it becomes something people can act on.`,
        code: `function applyCoupon(total, code) {
  // TODO(asha, SHOP-142): move coupon rules to the server before launch.
  // Until then the list is hard-coded here.
  const coupons = { SAVE10: 0.10, SAVE20: 0.20 };
  const rate = coupons[code] ?? 0;
  return total * (1 - rate);
}

console.log(applyCoupon(200, "SAVE10"));
console.log(applyCoupon(200, "NOPE"));`,
        output: `180
200`,
        note: `If you are not willing to put your name or a ticket number on the TODO, ask whether it should exist at all.`,
        mistakes: [
          `Anonymous TODOs with no ticket. Nobody owns them, so nobody does them.`,
          `Using FIXME for something that is not actually broken. Then real FIXMEs get lost.`,
          `Using TODO as a way to avoid finishing the work in a pull request, when the missing part is needed for correctness.`
        ],
        subsections: [
          {
            heading: `4.1 Writing a TODO someone can act on`,
            paragraphs: [
              `A good TODO states the action, the reason it is not done now, and the owner or ticket. "Handle expired cards, blocked by the payments API v2" is better than "fix this".`,
              `Include a condition when it is time-bound: "Remove after the 2.0 release." A condition tells a future reader whether the note is still relevant.`
            ],
            analogy: `The difference between "call someone about the leak" and "call the plumber, Mr Rao, about the kitchen tap, before Friday".`,
            code: `// Wrong way
// TODO: fix this later

// Right way
// TODO(ravi, LIB-77): reject renewals when the book has a reservation.
// Needs the reservations endpoint from the API team; remove the temporary
// "always allow" branch below once it ships.
function canRenew(book) {
  return true;
}

console.log(canRenew({ title: "Dune" }));`,
            output: `true`,
            note: `A tracker ticket is better than prose because it can be closed, searched and linked to the code review.`
          },
          {
            heading: `4.2 Finding and auditing your markers`,
            paragraphs: [
              `Because markers are plain text, a tiny script can list them. Teams often run something like this in CI to print the count, or to fail when a marker has no ticket. ESLint also has a no-warning-comments rule you can configure for the same purpose.`,
              `The pattern below looks for TODO or FIXME and an optional owner in brackets. It is a rough tool: it will also match those words inside strings, so use it for reports, not for strict enforcement.`
            ],
            analogy: `A caretaker who walks the building once a week and writes down every sticky note, so the notes do not outlive the people who left them.`,
            code: `const source = [
  "function a() {}",
  "// TODO(asha, SHOP-142): move coupons to server",
  "const x = 1; // FIXME handle negative values",
  "// TODO(ravi, LIB-77): reject renewals when reserved"
].join("\\n");

const markers = [...source.matchAll(/(TODO|FIXME)(?:[(]([^)]*)[)])?:?\\s*(.*)/g)]
  .map(m => ({ kind: m[1], owner: m[2] ?? "NONE", text: m[3] }));

console.log(markers.length);
console.log(markers.filter(m => m.owner === "NONE").map(m => m.text));`,
            output: `3
[ 'handle negative values' ]`,
            note: `Print the unowned ones first. They are the cheapest to fix and the most likely to be forgotten.`
          }
        ]
      },
      {
        heading: `5. Comments That Talk to Tools`,
        paragraphs: [
          `Some comments are not for people at all. A linter reads // eslint-disable-next-line to skip one rule on one line. The TypeScript compiler reads // @ts-expect-error. Node reads a shebang line (#!/usr/bin/env node) at the top of a script. Minifiers keep license banners that start with /*! . Browsers read //# sourceMappingURL=... to find a source map.`,
          `They are comments in the grammar, but they have real effects, so treat them as code. Changing or deleting one can change behaviour, and they deserve the same review as a conditional. They also need a human explanation next to them. A bare disable comment tells the reader that someone silenced a warning but not why.`,
          `Because they look like ordinary comments, they are easy to leave behind. An eslint-disable for a rule that no longer applies keeps hiding future mistakes. A tool such as ESLint can report unused disable directives so you can clean them up.`
        ],
        analogy: `The small print on a parcel label: "fragile", "this way up". It is addressed to the courier, not to the person who opens the box, but it changes how the parcel is handled.`,
        code: `#!/usr/bin/env node
/*! stock-report v1.2 | MIT License | kept by minifiers */

// eslint-disable-next-line no-console -- CLI tool, printing is the interface
console.log("stock report ready");`,
        output: `stock report ready`,
        note: `A shebang is only valid as the very first line of the file. Put a blank line or a comment above it and you get SyntaxError: Invalid or unexpected token.`,
        mistakes: [
          `Disabling a lint rule for a whole file to silence one warning. Disable the single line and say why.`,
          `Using @ts-ignore where @ts-expect-error would do. The second one complains when the error disappears, so stale suppressions get noticed.`,
          `Deleting a //# sourceMappingURL line while cleaning up comments, then losing readable stack traces in production.`
        ],
        subsections: [
          {
            heading: `5.1 Lint and type-check directives with a reason`,
            paragraphs: [
              `Prefer the narrowest scope: eslint-disable-next-line over eslint-disable for a block or file. ESLint lets you add a description after two dashes, which is the best place to explain why the rule does not apply.`,
              `For TypeScript, @ts-expect-error marks a line where an error is deliberately expected, for example in a test that checks the wrong argument type. If someone fixes the underlying issue, the compiler tells you the directive is no longer needed.`
            ],
            analogy: `A building inspector's waiver: "this door is allowed to be narrow because of the historic wall." A waiver with no reason is an invitation to ignore the rule everywhere.`,
            code: `const rawQty = "3";

// eslint-disable-next-line eqeqeq -- the form gives a string, loose compare is intended
if (rawQty == 3) {
  console.log("quantity matches");
}

// Wrong way: // eslint-disable        (silences every rule below)
// Right way: one rule, one line, one reason, as above.`,
            output: `quantity matches`,
            note: `Many teams make the description mandatory with a lint rule, so nobody can add a silent disable.`
          },
          {
            heading: `5.2 Shebangs, banners and source map pointers`,
            paragraphs: [
              `A shebang tells a Unix shell which program should run the file. Node accepts it and ignores the line when parsing. A banner comment with a leading exclamation mark (/*! ... */) is kept by most minifiers, which is how license text survives a build. The sourceMappingURL comment is added by build tools at the very end of the output file.`,
              `You rarely write these by hand, but you should recognise them so you do not delete them as clutter during a tidy-up.`
            ],
            analogy: `The sender's address printed on the envelope by the post office machine. You did not write it, and removing it means the reply has nowhere to go.`,
            code: `const toolComments = [
  { text: "#!/usr/bin/env node",             purpose: "choose the interpreter" },
  { text: "/*! MIT License */",              purpose: "preserved by minifiers" },
  { text: "//\# sourceMappingURL=app.js.map", purpose: "link to the source map" }
];

for (const c of toolComments) console.log(c.text + "  ->  " + c.purpose);`,
            output: `#!/usr/bin/env node  ->  choose the interpreter
/*! MIT License */  ->  preserved by minifiers
//\# sourceMappingURL=app.js.map  ->  link to the source map`,
            note: `Generated files are rewritten on every build, so never hand-edit comments in them.`
          }
        ]
      },
      {
        heading: `6. Deleting Noise and Reviewing Comments`,
        paragraphs: [
          `Cleaning comments is as important as writing them. The usual offenders are commented-out code, banners of dashes and stars that label obvious sections, change-log comments ("fixed by Sam, 2019") and dead explanations of removed features. All of them add reading cost and none of them is reliable.`,
          `Version control already remembers everything. If you delete code that might be needed again, git has it. Searching with git log -S "functionName" finds the commit where something was added or removed. Commented-out code is a way of not trusting that, and it makes every reader wonder whether the code is important.`,
          `In code review, comments deserve a look just like code does. Ask: does it still match what the code does? Does it explain why? Could a better name replace it? Is it addressed to a person or a tool? A short checklist at review time keeps the comment quality from slowly sliding.`
        ],
        analogy: `A kitchen shelf full of old jars with half-faded labels. You cannot tell which are safe to use, so you stop trusting any of them. Throwing out the old ones is what makes the remaining labels worth reading.`,
        code: `function shippingCost(weightKg) {
  // ------------------------------
  // SHIPPING CALCULATION SECTION
  // ------------------------------
  // old version:
  // return weightKg * 2.5;
  // updated by Sam 2019: added base fee
  return 4 + weightKg * 2;
}

// Cleaner: the old version lives in git history, the rule has a name.
const BASE_FEE = 4;
const RATE_PER_KG = 2;
const shippingCostClean = weightKg => BASE_FEE + weightKg * RATE_PER_KG;

console.log(shippingCost(3), shippingCostClean(3));`,
        output: `10 10`,
        note: `Deleting a comment is a change like any other. Do it in a commit by itself if you want reviewers to see it clearly.`,
        mistakes: [
          `Leaving commented-out code "just in case". It rots, and nobody dares to delete it.`,
          `Adding author and date to comments. Version control already tracks both, and more reliably.`,
          `Section banners in every file. If a file needs banners to be navigable, split the file.`
        ],
        subsections: [
          {
            heading: `6.1 Commented-out code and what git remembers`,
            paragraphs: [
              `When you want to try a change, make it, commit it on a branch, and delete freely. If you need the old code back, use git log -S or git show to find it. The history is a better archive than a comment, because it is searchable and tied to the reason it was removed.`,
              `The one acceptable exception is a short example inside documentation, which is a snippet meant to be read, not code that used to run.`
            ],
            analogy: `A photo album versus keeping every old piece of clothing in the wardrobe. You can look up what you used to wear without tripping over it every morning.`,
            code: `const prices = [19.99, 5, 42.5];

// Wrong way: leftovers
// const total = prices.reduce((a, b) => a + b);
// console.log("debug total", total);

// Right way: only the code that runs
const total = prices.reduce((sum, p) => sum + p, 0);
console.log(total);`,
            output: `67.49`,
            note: `Searching your history later: git log -S "reduce((a, b)" shows when that line disappeared.`
          },
          {
            heading: `6.2 File headers and decision notes worth keeping`,
            paragraphs: [
              `A short comment at the top of a module, saying what the file is responsible for and what it deliberately does not do, helps newcomers orient themselves. Two or three lines are plenty. If you find yourself writing a page, put it in a README or a design note and link to it.`,
              `Decision comments are another keeper: "We use polling every 30 seconds because the vendor webhooks are not reliable. See DOC-9." They stop someone from replacing the polling with a cleaner-looking design that breaks in production.`
            ],
            analogy: `The sign above a shop door tells you what kind of shop it is. You do not need a list of everything inside, just enough to know whether to go in.`,
            code: `/**
 * inventory-sync.js
 * Keeps local stock counts in step with the warehouse system.
 * Polls every 30 seconds instead of using webhooks: the warehouse
 * vendor drops about 1 in 20 webhook calls (see DOC-9).
 * Does not handle pricing; see pricing.js.
 */
const POLL_INTERVAL_MS = 30_000;

console.log("poll every", POLL_INTERVAL_MS / 1000, "seconds");`,
            output: `poll every 30 seconds`,
            note: `Link to a ticket or a doc. A decision with no source is hard to challenge or to retire.`
          }
        ]
      }
    ],
    challenge: `Take the snippet below and rewrite it: delete comments that only repeat the code, give the magic number a name, add a JSDoc block that states the return value and the thrown error, and turn the vague TODO into one with an owner and a ticket. The behaviour must stay exactly the same.`,
    solution: `const MAX_ITEMS_PER_ORDER = 20;

/**
 * Checks an order size and returns how many items remain allowed.
 * @param {number} itemCount
 * @returns {number} remaining capacity
 * @throws {RangeError} when itemCount is above the per-order limit
 */
function remainingCapacity(itemCount) {
  // TODO(asha, SHOP-310): read the limit from account settings; some shops get 50.
  if (itemCount > MAX_ITEMS_PER_ORDER) {
    throw new RangeError("Limit is " + MAX_ITEMS_PER_ORDER + " items");
  }
  return MAX_ITEMS_PER_ORDER - itemCount;
}

console.log(remainingCapacity(8));
try { remainingCapacity(25); } catch (e) { console.log(e.message); }`,
    miniProject: {
      title: `Comment Drift Detector`,
      description: [
        `Build a small audit script that reads source text, extracts JSDoc @param names, compares them with the real function parameters, and counts TODO markers that lack an owner. It shows how comments can be checked by tools instead of trusted.`,
        `It uses only strings and regular expressions, so it runs as written in Node.`
      ],
      code: `const source = [
  "/**",
  " * @param {number} price",
  " * @param {number} rate",
  " */",
  "function tax(price, percent) { return price * percent / 100; }",
  "// TODO: handle zero rates",
  "// TODO(asha, SHOP-9): round to cents"
].join("\\n");

const documented = [...source.matchAll(/@param\\s+[{][^}]+[}]\\s+(\\w+)/g)].map(m => m[1]);
const actual = source.match(/function\\s+\\w+[(]([^)]*)[)]/)[1].split(",").map(s => s.trim());
const drift = documented.filter(name => !actual.includes(name));

const todos = [...source.matchAll(/TODO([(][^)]*[)])?/g)];
const unowned = todos.filter(m => !m[1]).length;

console.log({ documented, actual, drift });
console.log("TODOs:", todos.length, "without owner:", unowned);`,
      output: `An object with documented: [ 'price', 'rate' ], actual: [ 'price', 'percent' ] and drift: [ 'rate' ], then:
TODOs: 2 without owner: 1`
    },
    commonMistakes: [
      `Writing comments that restate the code, so readers learn to skip comments entirely.`,
      `Letting comments drift out of date after a code change because nobody rereads them.`,
      `Using a comment to excuse unclear code instead of renaming or splitting it.`,
      `Leaving commented-out code in files instead of trusting version control.`,
      `Adding TODO notes with no owner, ticket or condition for removal.`,
      `Silencing lint or type errors with broad disable comments and no explanation.`,
      `Documenting types in JSDoc that the code does not actually honour.`,
      `Deleting tool comments such as shebang, license banners or source map pointers as clutter.`
    ],
    bestPractices: [
      `Prefer a good name or a small function to a comment that explains confusing code.`,
      `Write comments about reasons, constraints, trade-offs and contracts, with a link to the source of the decision.`,
      `Use JSDoc on public functions and shared helpers, and run ts-check or checkJs so the types are verified.`,
      `Give every TODO an owner or ticket, and remove it when the work is done.`,
      `Scope lint and type suppressions to one line and add a reason after the directive.`,
      `Delete commented-out code and let git history keep it.`,
      `Reread the comment whenever you change the code beneath it.`,
      `Keep file header comments short and link out to longer design notes.`
    ],
    prerequisites: [
      `You should know how to write functions and variables in JavaScript.`,
      `Basic familiarity with a code editor and git helps for the sections on history and review.`,
      `Section 3 mentions TypeScript checking, but you do not need to know TypeScript to follow it.`
    ],
    summary: [
      `Comments are ignored by the engine, so nothing checks that they are true. That is why they rot.`,
      `Explain why a decision was made, not what the code visibly does.`,
      `A clear name or extracted function often replaces a comment completely.`,
      `JSDoc gives editors and type checkers structured information: @param, @returns, @throws, @typedef.`,
      `A TODO needs an owner, a reason and a ticket to be worth keeping.`,
      `Directive comments (eslint-disable, ts-expect-error, shebang, source map pointer) change tool behaviour; treat them as code and explain them.`,
      `Delete commented-out code, banners and change-log comments; version control remembers.`,
      `Review comments in pull requests with the same care as code.`
    ],
    reviewQuestions: [
      {
        question: `When is a comment better than a clearer name?`,
        answer: `When the information cannot be expressed in code: the reason for a decision, an external constraint such as a vendor bug, a link to a ticket, or the contract (side effects, thrown errors) of a public function. Names cover what and how; comments cover why.`
      },
      {
        question: `What is JSDoc, and does it affect how code runs?`,
        answer: `JSDoc is a convention for structured /** ... */ comments with tags such as @param and @returns. It has no runtime effect because the engine treats it as a comment. Editors and tools such as the TypeScript checker read it to give hints and detect type mismatches.`
      },
      {
        question: `Why does wrapping a line with a regex in a block comment sometimes break?`,
        answer: `A regex like /ab*/ contains the characters */, which close the block comment early, so the rest of the text is parsed as code. Use line comments to disable code.`,
        code: `// const re = /ab*/;
console.log("safe");`
      },
      {
        question: `What makes a TODO comment useful?`,
        answer: `It states the action, the reason it is deferred, and an owner or ticket reference, and ideally a condition for removing it. That lets someone search, assign and close it instead of ignoring it.`
      },
      {
        question: `How do @ts-expect-error and @ts-ignore differ?`,
        answer: `Both suppress a type error on the next line. @ts-expect-error reports a new error if the line no longer has one, so stale suppressions are detected. @ts-ignore stays silent forever.`
      }
    ],
    faq: [
      {
        question: `How many comments should a JavaScript file have?`,
        answer: `There is no target number. Aim for every non-obvious decision to be explained and nothing else. Files with no comments can be fine if names and structure are clear; files with a comment on every line are usually hiding poor naming.`
      },
      {
        question: `What is the difference between // and /* */ in JavaScript?`,
        answer: `// comments out the rest of one line. /* */ comments out everything between the markers, including line breaks, and cannot be nested. Prefer // for code you disable and /** */ for documentation.`,
        code: `// one line
/* several
   lines */
console.log("only this runs");`
      },
      {
        question: `Should I write JSDoc for every function?`,
        answer: `Document exported functions, shared utilities and anything with a surprising contract. Small private helpers with clear names and parameters usually do not need it. If you use ts-check, annotate enough for the checker to be useful.`
      },
      {
        question: `Is it okay to leave TODO comments in production code?`,
        answer: `Yes, if each one has an owner or ticket and describes something that can safely wait. TODOs that mark missing correctness or security work should be fixed before release.`
      }
    ],
    furtherReading: [
      { label: `MDN: Comments in JavaScript grammar`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Lexical_grammar#comments` },
      { label: `JSDoc reference: block tags`, url: `https://jsdoc.app/` },
      { label: `TypeScript: JSDoc reference for type checking JavaScript`, url: `https://www.typescriptlang.org/docs/handbook/jsdoc-supported-types.html` },
      { label: `ESLint: disabling rules with comments`, url: `https://eslint.org/docs/latest/use/configure/rules#disabling-rules` }
    ],
    related: [
      { label: `JavaScript Coding Style`, path: `/javascript/v1/code-quality/coding-style` },
      { label: `Debugging JavaScript in the Browser`, path: `/javascript/v1/code-quality/debugging` },
      { label: `Ninja Code: Cleverness That Gets in the Way`, path: `/javascript/v1/code-quality/ninja-code` }
    ],
    metaTitle: `JavaScript Comments, JSDoc and TODO Rules | Learnbyte`,
    metaDescription: `Learn how to write JavaScript comments that help: why over what, JSDoc tags, ts-check, TODO etiquette and tool directives, with runnable examples.`,
    keywords: [`javascript comments`, `jsdoc`, `code comments best practices`, `todo comments`, `ts-check`, `eslint-disable`, `clean code`],
    level: `beginner`,
    readTime: 15
  },
  automated: {
    title: `Automated Testing in JavaScript with Mocha and Chai`,
    subtitle: `Turn the checks you run by hand into a command that tells you, in seconds, whether anything broke.`,
    introduction: [
      `Automated testing in JavaScript means writing small programs that call your code with known inputs and check the results, so a machine can repeat the checking every time you change something. Without it, "does the app still work?" is answered by clicking around for ten minutes and hoping you remembered every case. With it, you run one command and get a list of what passes and what does not.`,
      `Mocha is one of the oldest and most widely used test runners for Node. It finds your test files, runs the describe and it blocks you wrote, handles setup and cleanup hooks, waits for async code, and prints a report. It deliberately does not include an assertion library, so you pair it with something like Chai or Node's own assert module. That split is why Mocha stays small, and also why beginners find the first setup slightly more work than in all-in-one tools.`,
      `This lesson walks from an empty folder to a tested module: installing Mocha and Chai, structuring tests, writing assertions, using hooks to keep tests independent, testing async code, and practising the test-driven loop. It also looks honestly at Jest, Vitest and the test runner built into Node, because Mocha is not always the right pick for a new project. The tests are real; each was run before being included.`
    ],
    sections: [
      {
        heading: `1. What an Automated Test Is and Getting Mocha Running`,
        paragraphs: [
          `A test is a function that sets up some input, runs the code under test, and compares the result against what you expect. If the comparison fails, the function throws an error. That is all the machinery there is. A test runner is a program that finds many such functions, runs each in isolation, catches the thrown errors and reports which ones failed.`,
          `Mocha organises tests into suites. describe("name", fn) groups related tests. it("does something", fn) defines one test. If the function passed to it finishes without throwing, the test passes. If it throws, usually because an assertion failed, the test fails and Mocha shows the error message with a stack trace. Mocha reads your files first to register all the blocks, then runs them in order, one at a time, so a slow test delays everything after it.`,
          `To install, you need a package.json, then npm install --save-dev mocha chai. At the time of writing, the current majors are Mocha 12, which requires Node 20.19 or newer (or 22.12+), and Chai 6, which is published as an ES module only. The easiest way to live with that is to set "type": "module" in package.json and write your tests with import statements. Always run npm ls mocha chai after installing to see what you actually got, since versions move.`
        ],
        analogy: `A test is like a taster who tries the same dish every day and tells you if the flavour has changed. You can cook without one, but you only find out something went wrong when a customer complains.`,
        code: `// test/lateFine.test.js
import { expect } from 'chai';

function lateFine(daysLate, perDay = 0.5) {
  return daysLate <= 0 ? 0 : daysLate * perDay;
}

describe('lateFine', function () {
  it('is zero when the book is returned on time', function () {
    expect(lateFine(0)).to.equal(0);
  });

  it('charges the daily rate for each late day', function () {
    expect(lateFine(4)).to.equal(2);
  });
});

// Run with:  npx mocha`,
        output: `  lateFine
    ✔ is zero when the book is returned on time
    ✔ charges the daily rate for each late day

  2 passing (2ms)`,
        note: `The timing in parentheses will differ on your machine. If Mocha prints "Error: No test files found", check that your files are in a test folder and end in .js, .cjs or .mjs.`,
        mistakes: [
          `Forgetting "type": "module" while using import in tests. Node reports SyntaxError: Cannot use import statement outside a module.`,
          `Installing Mocha globally and getting a different version in CI. Install it as a dev dependency and run it with npx or an npm script.`,
          `Writing a test that never fails. If you cannot picture the change in the code that would make it red, the test proves nothing.`
        ],
        subsections: [
          {
            heading: `1.1 Setting up a project and the first run`,
            paragraphs: [
              `Start from an empty folder, run npm init -y, then npm install --save-dev mocha chai. Add "type": "module" to package.json and a "test": "mocha" script. Make a test folder and put one file in it. Mocha looks in ./test by default for .js, .cjs and .mjs files, and does not search subfolders unless you pass --recursive.`,
              `You can prove the setup works with Node's built-in assert module and no Chai at all, which is a good way to separate "is Mocha installed" from "do I understand Chai".`
            ],
            analogy: `Before cooking, you check that the stove lights. A first test that only asserts true equals true is the stove check for your tooling.`,
            code: `// Shell steps (comment form, run in a terminal):
//   mkdir shop-tests && cd shop-tests
//   npm init -y
//   npm install --save-dev mocha chai
//   (then add "type": "module" and "test": "mocha" to package.json)
//   mkdir test

// test/setup-check.test.js
import assert from 'node:assert/strict';

describe('tooling', function () {
  it('can run a test', function () {
    assert.equal(1 + 1, 2);
  });
});`,
            output: `  tooling
    ✔ can run a test

  1 passing (1ms)`,
            note: `npm test runs the "test" script, and "mocha" in that script resolves to the locally installed binary. No npx needed inside a script.`
          },
          {
            heading: `1.2 Runners, assertion libraries and honest alternatives`,
            paragraphs: [
              `Mocha is a runner. Chai is an assertion library. Sinon, which is not used here, provides spies and fakes. Mocha leaves each choice to you. Jest bundles all of it: runner, assertions, mocking, snapshots and coverage in one package, and it is the default in many React projects. Vitest has a Jest-like API but runs on Vite, so it is quick and handles TypeScript and ES modules with little configuration. And since Node 18, node:test ships inside Node itself, with describe, it, hooks and a --test command, so for plain Node projects you can test with zero dependencies.`,
              `None of these is "the best". If you are starting a new TypeScript front-end on Vite, Vitest is usually the least friction. If you want zero dependencies, use node:test. If the project already has Mocha tests, which many Node back ends do, keep using it; the concepts in this lesson carry over almost unchanged because the describe/it/hooks vocabulary is shared.`
            ],
            analogy: `Choosing between a toolbox you assemble yourself and a ready-made kit. The kit gets you started sooner; the toolbox lets you pick exactly the screwdriver you like.`,
            code: `// The same test with Node's built-in runner. No install needed.
// File: test/lateFine.node-test.js   Run with:  node --test
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

function lateFine(daysLate, perDay = 0.5) {
  return daysLate <= 0 ? 0 : daysLate * perDay;
}

describe('lateFine', () => {
  it('charges the daily rate for each late day', () => {
    assert.equal(lateFine(4), 2);
  });
});`,
            output: `The report lists the suite and the test with a tick, then a summary such as: tests 1, pass 1, fail 0. The exact layout depends on your Node version.`,
            note: `Imports from node:test are explicit. In Mocha, describe and it are globals unless you import them from "mocha".`
          }
        ]
      },
      {
        heading: `2. Structuring Tests: describe, it and Naming`,
        paragraphs: [
          `Tests are documentation that happens to be executable. The name you give each test is what you will read when it breaks at 2 a.m. A name such as "works" tells you nothing. A name such as "removes the item when quantity drops to zero" tells you the intent, even before you look at the code.`,
          `Nest describe blocks to mirror what you are testing: the outer one for the unit (a function or a class), inner ones for a method or a situation. Mocha joins the names with indentation in the report. Each it should check one behaviour, so that a failure points at one problem. Several expect calls in one test are fine when they all describe the same behaviour.`,
          `Internally, Mocha builds a tree of suites and tests as it loads your files, and then walks that tree. Code inside describe runs immediately at load time, but code inside it runs later, during the run. This trips people up: anything you compute directly inside describe, outside a hook or test, happens once, before any test starts.`
        ],
        analogy: `A restaurant inspection form: sections for kitchen, storage and service, each with specific checkable items. A form with a single line saying "everything is fine" would not help anyone.`,
        code: `import { expect } from 'chai';

class Cart {
  #lines = [];
  add(sku, qty = 1) { this.#lines.push({ sku, qty }); }
  get count() { return this.#lines.reduce((n, l) => n + l.qty, 0); }
  remove(sku) { this.#lines = this.#lines.filter(l => l.sku !== sku); }
}

describe('Cart', function () {
  describe('add', function () {
    it('counts every unit added', function () {
      const cart = new Cart();
      cart.add('pen', 2);
      cart.add('ink');
      expect(cart.count).to.equal(3);
    });
  });

  describe('remove', function () {
    it('drops all units of the sku', function () {
      const cart = new Cart();
      cart.add('pen', 2);
      cart.remove('pen');
      expect(cart.count).to.equal(0);
    });
  });
});`,
        output: `  Cart
    add
      ✔ counts every unit added
    remove
      ✔ drops all units of the sku

  2 passing (2ms)`,
        note: `If you read the report aloud as sentences, "Cart add counts every unit added" should make sense. That is a good naming test.`,
        mistakes: [
          `Vague names such as "test 1" or "works". The failure report becomes useless.`,
          `Doing real work inside describe instead of inside a hook or test. It runs at load time and any thrown error there breaks the whole file.`,
          `Testing several unrelated behaviours in one it. When it fails you do not know which part is wrong.`
        ],
        subsections: [
          {
            heading: `2.1 Reading a failing test`,
            paragraphs: [
              `Learn to read failures calmly. Mocha prints the number failing, the full test path, the error message, and a stack trace with the line in your test. With Chai the message says what was compared: "expected 4 to equal 5". Read the first line, look at the line number of your test file, and ask whether the code or the expectation is wrong.`,
              `Do this deliberately early on. Break a test on purpose, see what the report looks like, then fix it. When you see a real failure later it will not be unfamiliar.`
            ],
            analogy: `Learning the dashboard warning lights in a calm car park, not on a motorway.`,
            code: `import { expect } from 'chai';

function discountedPrice(price, percent) {
  return price - price * percent / 100;
}

describe('discountedPrice', function () {
  it('takes 25 percent off 80', function () {
    expect(discountedPrice(80, 25)).to.equal(50);   // intentionally wrong: should be 60
  });
});`,
            output: `  discountedPrice
    1) takes 25 percent off 80

  0 passing (3ms)
  1 failing

  1) discountedPrice
       takes 25 percent off 80:

      AssertionError: expected 60 to equal 50
      + expected - actual

      -60
      +50`,
            note: `Mocha lists the "actual" value first. In this message the code returned 60, the test expected 50, and the test is the one that is wrong.`
          },
          {
            heading: `2.2 Folder layout and package.json scripts`,
            paragraphs: [
              `Two common layouts work. Keep all tests in a top-level test folder that mirrors src, so test/cart.test.js tests src/cart.js. Or put each test beside its module, as src/cart.test.js, and tell Mocha where to look with a spec glob. The first suits small projects; the second keeps related files together in larger ones.`,
              `Add scripts for the ways you run tests: "test" for a single run, "test:watch" to rerun on changes, and "test:ci" for the stricter run used in pipelines, with --forbid-only so a forgotten it.only fails the build.`
            ],
            analogy: `A sports kit bag for each team versus one big shed. Small clubs manage with the shed; big clubs give each team its own bag.`,
            code: `/* package.json (excerpt)
{
  "type": "module",
  "scripts": {
    "test": "mocha",
    "test:watch": "mocha --watch",
    "test:ci": "mocha --forbid-only --reporter dot"
  },
  "devDependencies": {
    "chai": "^6.3.0",
    "mocha": "^12.0.3"
  }
}

Layout:
  src/cart.js
  test/cart.test.js
  .mocharc.json    { "recursive": true }
*/
console.log("run: npm test");`,
            output: `run: npm test`,
            note: `Version ranges are the ones current at the time of writing. Use npm ls to see what is really installed, and keep them updated.`
          },
          {
            heading: `2.3 Focusing with only and skip, and filtering with grep`,
            paragraphs: [
              `While you work on one problem, it.only runs just that test (describe.only works for a suite), and it.skip marks a test as pending without deleting it. Pending tests show in the report as a dash so they cannot be forgotten silently.`,
              `From the command line, mocha --grep "remove" runs only tests whose full title matches. This needs no edits to your files, so it is safer than only. Keep only out of commits; the --forbid-only flag will catch it.`
            ],
            analogy: `Highlighting one question on an exam sheet to answer first, without crossing out the others.`,
            code: `import { expect } from 'chai';

describe('seat booking', function () {
  it('books a free seat', function () {
    expect(['A1', 'A2'].includes('A1')).to.equal(true);
  });

  it.skip('refunds a cancelled seat', function () {
    // pending until the refund API exists
  });
});

// Run only matching tests without editing the file:
//   npx mocha --grep "books"`,
            output: `  seat booking
    ✔ books a free seat
    - refunds a cancelled seat

  1 passing (2ms)
  1 pending`,
            note: `A committed it.only silently turns off the rest of the file. Use --forbid-only in CI to make that a failure.`
          }
        ]
      },
      {
        heading: `3. Assertions with Chai`,
        paragraphs: [
          `An assertion is a statement that must be true. When it is not, it throws an AssertionError with a message. Chai offers three styles: expect, should and assert. expect is the most popular, because it reads like a sentence and does not touch Object.prototype the way should does. A typical call is expect(actual).to.equal(expected), and the words to, be, have, deep and not are chainable fillers that make the line readable.`,
          `The comparison you pick matters. equal uses strict equality (===), so two separate objects with the same content are not equal. deep.equal compares structure, which is what you want for arrays and objects. Floating point numbers should never be compared exactly; use closeTo with a tolerance. And when code is expected to throw, you must pass a function to expect rather than calling it yourself, otherwise the error escapes before Chai can look at it.`,
          `Node also ships assert, which has the same job with a different style (assert.equal, assert.deepEqual, assert.throws). Importing it from node:assert/strict makes all comparisons strict. Plenty of teams use only node:assert with Mocha and skip Chai entirely, which is a perfectly good choice.`
        ],
        analogy: `A customs officer checking a bag: the checks are specific. Is the item present, is it the right size, is the label exactly what was declared? A vague "looks fine" is not a check.`,
        code: `import { expect } from 'chai';

const result = { student: 'Meera', marks: [72, 88, 91], passed: true };

describe('report card', function () {
  it('describes the student result', function () {
    expect(result.student).to.equal('Meera');
    expect(result.marks).to.have.lengthOf(3);
    expect(result.marks).to.include(88);
    expect(result).to.deep.include({ passed: true });
    expect(result.marks).to.not.include(10);
  });
});`,
        output: `  report card
    ✔ describes the student result

  1 passing (3ms)`,
        note: `When the first expect in a test fails, the later ones never run. If you want several independent checks, use separate tests.`,
        mistakes: [
          `Comparing objects with equal. expect({a: 1}).to.equal({a: 1}) fails with AssertionError: expected { a: 1 } to equal { a: 1 } because they are two different objects.`,
          `Leaving an assertion half written, such as expect(total) with no .to.equal(...) after it. Nothing is checked and the test passes.`,
          `Calling the throwing function inside expect: expect(fn()).to.throw(). The error is thrown before expect runs. Pass the function itself, or wrap in an arrow.`
        ],
        subsections: [
          {
            heading: `3.1 equal versus deep.equal`,
            paragraphs: [
              `equal asks "is this the same value or the same object in memory". For numbers and strings that is what you want. For objects and arrays it checks identity, so a freshly built result never equals an expected literal. deep.equal walks both structures and compares every key and element.`,
              `Rule of thumb: primitives get equal, structures get deep.equal. When a function returns an array of objects, deep.equal on the whole thing gives you a clear diff when something differs.`
            ],
            analogy: `Two identical keys cut from the same pattern. They are not the same physical key (equal fails), but they open the same lock (deep equal passes).`,
            code: `import { expect } from 'chai';

function groupByGenre(books) {
  const groups = {};
  for (const b of books) (groups[b.genre] ??= []).push(b.title);
  return groups;
}

describe('groupByGenre', function () {
  it('collects titles under each genre', function () {
    const result = groupByGenre([
      { title: 'Dune', genre: 'scifi' },
      { title: 'Emma', genre: 'classic' },
      { title: 'Solaris', genre: 'scifi' }
    ]);
    expect(result).to.deep.equal({ scifi: ['Dune', 'Solaris'], classic: ['Emma'] });
    // Wrong way: expect(result).to.equal({ ... }) compares identity and always fails
  });
});`,
            output: `  groupByGenre
    ✔ collects titles under each genre

  1 passing (3ms)`,
            note: `Key order does not matter for deep equality of objects, but array order does.`
          },
          {
            heading: `3.2 Numbers: closeTo and floating point`,
            paragraphs: [
              `0.1 + 0.2 is 0.30000000000000004 in JavaScript, and a test that expects 0.3 exactly will fail. Use closeTo(expected, delta) so the test accepts values within a small tolerance. Pick a delta that matches the precision that matters, such as 0.005 for money shown in cents.`,
              `For currency, a better answer is to store whole cents as integers, so equal works. Tests then confirm that you really do avoid fractions.`
            ],
            analogy: `A tailor measuring to the nearest millimetre, not to the nearest atom. Asking for an exact match to infinite precision means no jacket ever fits.`,
            code: `import { expect } from 'chai';

const addPrices = (a, b) => a + b;

describe('addPrices', function () {
  it('is close to the decimal sum', function () {
    expect(addPrices(0.1, 0.2)).to.be.closeTo(0.3, 0.0001);
  });

  it('is exact when working in cents', function () {
    expect(addPrices(10, 20)).to.equal(30);
  });
});`,
            output: `  addPrices
    ✔ is close to the decimal sum
    ✔ is exact when working in cents

  2 passing (2ms)`,
            note: `If you wrote expect(addPrices(0.1, 0.2)).to.equal(0.3) here, the failure message would show 0.30000000000000004, which is a nice way to teach the lesson.`
          },
          {
            heading: `3.3 Testing that code throws the right error`,
            paragraphs: [
              `A well-behaved function says no clearly. Test that too. Wrap the call in an arrow function and pass it to expect, then use .to.throw with the error type and, optionally, part of the message. Checking the type keeps the test stable if the wording changes slightly.`,
              `Test error cases for every public function: invalid input, empty collections, values out of range. These are where real bugs live, and where beginners typically test nothing.`
            ],
            analogy: `A smoke alarm test button. You do not wait for a fire to find out whether it works; you press the button and listen.`,
            code: `import { expect } from 'chai';

function seatsLeft(capacity, booked) {
  if (booked > capacity) throw new RangeError('booked exceeds capacity');
  return capacity - booked;
}

describe('seatsLeft', function () {
  it('returns the remaining seats', function () {
    expect(seatsLeft(50, 42)).to.equal(8);
  });

  it('throws a RangeError when overbooked', function () {
    expect(() => seatsLeft(50, 51)).to.throw(RangeError, 'exceeds capacity');
  });
});`,
            output: `  seatsLeft
    ✔ returns the remaining seats
    ✔ throws a RangeError when overbooked

  2 passing (2ms)`,
            note: `Wrong: expect(seatsLeft(50, 51)).to.throw(). That calls the function first and the error ends the test as an uncaught failure.`
          }
        ]
      },
      {
        heading: `4. Hooks: Setup, Cleanup and Independent Tests`,
        paragraphs: [
          `Hooks are functions Mocha runs around your tests. before runs once before all tests in a suite, after runs once after them, beforeEach runs before every test and afterEach after every test. Use them for setup that would otherwise be copied into every test, and for cleanup such as closing a database connection or deleting a temp file.`,
          `The most important rule of testing is that tests must not depend on each other. If test two only passes because test one ran first and left something behind, you have a time bomb: change the order, run one test alone, or run them in parallel, and things break in confusing ways. beforeEach is the tool that gives each test a fresh start.`,
          `Hooks run in a predictable order. For nested suites, outer beforeEach hooks run before inner ones, and afterEach hooks run in the reverse order. Hook failures are reported as failures of the hook itself, and Mocha skips the tests that depended on it, which is why a broken before can make a whole suite vanish from the summary.`
        ],
        analogy: `A hotel room is cleaned and reset between guests, whatever the previous guest did. beforeEach is the housekeeping step, and nobody inherits another guest's mess.`,
        code: `import { describe, it, before, after, beforeEach, afterEach } from 'mocha';

describe('hook order', function () {
  before(() => console.log('  before: once, first'));
  after(() => console.log('  after: once, last'));
  beforeEach(() => console.log('    beforeEach'));
  afterEach(() => console.log('    afterEach'));

  it('first test', () => console.log('      test one'));
  it('second test', () => console.log('      test two'));
});
// No assertion library is needed to see the order. Mocha also exports these names for import.`,
        output: `  hook order
  before: once, first
    beforeEach
      test one
    ✔ first test
    afterEach
    beforeEach
      test two
    ✔ second test
    afterEach
  after: once, last

  2 passing (3ms)`,
        note: `Console output from inside tests appears between Mocha's lines. Remove such logging once you understand the order.`,
        mistakes: [
          `Sharing one mutable object across tests with a variable at the top of describe. State leaks from one test into the next.`,
          `Putting cleanup inside the test body after the assertions. If an assertion fails, the cleanup never runs. Use afterEach.`,
          `Using an arrow function for a hook and then calling this.timeout(). Arrow functions have no Mocha context; use a regular function.`
        ],
        subsections: [
          {
            heading: `4.1 beforeEach for a fresh object every time`,
            paragraphs: [
              `Create the thing under test in beforeEach, assign it to a let variable declared in the describe scope, and every test starts from a clean copy. The wrong way is creating one instance at load time and letting tests mutate it.`,
              `If the setup is slow, such as starting a server, use before instead and reset only the parts that change between tests. That is a trade-off between speed and isolation.`
            ],
            analogy: `A fresh sheet of paper for each sketch. If you keep drawing on one sheet, the third drawing is full of lines from the first two.`,
            code: `import { expect } from 'chai';

class Wallet {
  balance = 0;
  deposit(n) { this.balance += n; }
}

describe('Wallet', function () {
  let wallet;
  beforeEach(function () {
    wallet = new Wallet();     // Right way: new object for every test
  });

  it('starts empty', function () {
    expect(wallet.balance).to.equal(0);
  });

  it('adds a deposit', function () {
    wallet.deposit(50);
    expect(wallet.balance).to.equal(50);
  });
});`,
            output: `  Wallet
    ✔ starts empty
    ✔ adds a deposit

  2 passing (2ms)`,
            note: `If you had created the wallet once at the top, "starts empty" would pass or fail depending on whether it ran before the deposit test.`
          },
          {
            heading: `4.2 after and afterEach for cleanup`,
            paragraphs: [
              `Anything a test opens, it must close: temp files, timers, server sockets, database connections. If a Mocha run finishes the tests but the process hangs afterwards, a leftover open handle is the usual reason. Put cleanup in after or afterEach so it runs even if a test fails.`,
              `You can also clear global state you changed, such as an environment variable or a fake clock, so later suites see the real thing.`
            ],
            analogy: `Cleaning up the workshop at the end of the day, even if the project went badly. Tomorrow's job should not start with yesterday's offcuts on the bench.`,
            code: `import { expect } from 'chai';

describe('discount config', function () {
  let original;
  beforeEach(function () {
    original = process.env.DISCOUNT_RATE;
    process.env.DISCOUNT_RATE = '0.2';
  });

  afterEach(function () {
    if (original === undefined) delete process.env.DISCOUNT_RATE;
    else process.env.DISCOUNT_RATE = original;
  });

  it('reads the rate from the environment', function () {
    expect(Number(process.env.DISCOUNT_RATE)).to.equal(0.2);
  });
});`,
            output: `  discount config
    ✔ reads the rate from the environment

  1 passing (2ms)`,
            note: `Assigning undefined to process.env.X stores the string "undefined". That is why the cleanup uses delete.`
          }
        ]
      },
      {
        heading: `5. Testing Asynchronous Code`,
        paragraphs: [
          `Most real code waits for something: a database, a file, a network call. Mocha supports three ways to deal with that. Return a promise from the test, use an async function, or accept a done callback. The async function form is the cleanest and the one you should reach for. Mocha waits for the promise, and a rejection fails the test.`,
          `The danger is a test that does not wait. If you start a promise but neither return nor await it, the test function finishes immediately, Mocha reports a pass, and the assertion inside the then callback runs later, after the result is already recorded. The test passes even if the code is broken. This is the single most common way for a test suite to lie.`,
          `Mocha also enforces a time limit, two seconds by default. If the promise never settles, you get "Error: Timeout of 2000ms exceeded. For async tests and hooks, ensure "done()" is called; if returning a Promise, ensure it resolves." Use this.timeout(ms) inside a regular function to change the limit for one test, or configure it globally.`
        ],
        analogy: `Ordering a coffee and walking out before it is ready, then reporting "service was perfect". Awaiting is standing at the counter until the cup is in your hand.`,
        code: `import { expect } from 'chai';

const wait = ms => new Promise(resolve => setTimeout(resolve, ms));

async function fetchSeatMap(show) {
  await wait(10);                              // stands in for a network call
  return show === 'sold-out' ? { free: 0 } : { free: 12 };
}

describe('fetchSeatMap', function () {
  it('resolves with the free seat count', async function () {
    const map = await fetchSeatMap('matinee');
    expect(map.free).to.equal(12);
  });

  it('reports zero for a sold out show', async function () {
    const map = await fetchSeatMap('sold-out');
    expect(map.free).to.equal(0);
  });
});`,
        output: `  fetchSeatMap
    ✔ resolves with the free seat count
    ✔ reports zero for a sold out show

  2 passing (28ms)`,
        note: `Real network calls make tests slow and flaky. Test your logic against a fake or a local stub; keep a few integration tests for the real thing.`,
        mistakes: [
          `Not returning or awaiting the promise. The test passes before the assertion runs.`,
          `Mixing done with an async function. Mocha rejects it with: Resolution method is overspecified. Specify a callback or return a Promise; not both.`,
          `Relying on real timers with long waits. A 3-second timeout in your code makes every test run 3 seconds.`
        ],
        subsections: [
          {
            heading: `5.1 Testing rejected promises`,
            paragraphs: [
              `You also need to prove that failures fail properly. node:assert has assert.rejects, which takes a promise (or a function that returns one) and a description of the expected error, and it throws if the promise resolves instead. Chai needs a plugin for this, and a plain try/catch with a clear failing branch works too.`,
              `Whichever you use, make sure the test fails when the promise unexpectedly succeeds. A try/catch without a failure in the try branch passes silently when nothing throws.`
            ],
            analogy: `Testing a fire door by actually trying to open it without the key, and confirming it stays shut.`,
            code: `import assert from 'node:assert/strict';

async function loadReceipt(id) {
  if (!Number.isInteger(id) || id <= 0) throw new RangeError('invalid receipt id');
  return { id, total: 42 };
}

describe('loadReceipt', function () {
  it('resolves for a valid id', async function () {
    const receipt = await loadReceipt(7);
    assert.equal(receipt.total, 42);
  });

  it('rejects with a RangeError for a bad id', async function () {
    await assert.rejects(loadReceipt(-1), { name: 'RangeError', message: 'invalid receipt id' });
  });
});`,
            output: `  loadReceipt
    ✔ resolves for a valid id
    ✔ rejects with a RangeError for a bad id

  2 passing (2ms)`,
            note: `Notice await before assert.rejects. Without it the assertion runs after the test has finished.`
          },
          {
            heading: `5.2 Timeouts, this.timeout and the done callback`,
            paragraphs: [
              `A slow but valid operation, such as a large file parse, may exceed two seconds. Raise the limit for that test with this.timeout(5000), which needs a regular function because arrow functions do not have Mocha's this. Do not raise it globally to hide a hang.`,
              `The done callback is the older style: the test finishes when you call done(), or fails if you call done(error). You will meet it in older code and in event-based APIs. Prefer async functions for new tests, but know that a forgotten done() produces the same timeout message you saw above.`
            ],
            analogy: `A kitchen timer. Each dish has an expected cooking time, and a timer that is ten times too long means you never notice the burnt toast.`,
            code: `import { expect } from 'chai';
import { EventEmitter } from 'node:events';

describe('slow and event-based work', function () {
  it('allows extra time for a slow step', async function () {
    this.timeout(500);                       // regular function, so this works
    await new Promise(resolve => setTimeout(resolve, 120));
    expect(true).to.equal(true);
  });

  it('finishes when the event fires (done style)', function (done) {
    const bus = new EventEmitter();
    bus.on('paid', amount => {
      expect(amount).to.equal(99);
      done();                                // test ends here
    });
    setTimeout(() => bus.emit('paid', 99), 10);
  });
});`,
            output: `  slow and event-based work
    ✔ allows extra time for a slow step (122ms)
    ✔ finishes when the event fires (done style)

  2 passing (135ms)`,
            note: `If the assertion inside a done-style callback throws, it can be swallowed by the emitter. Wrap in try/catch and call done(err) when that matters.`
          }
        ]
      },
      {
        heading: `6. Test-Driven Development and Choosing What to Test`,
        paragraphs: [
          `Test-driven development is a loop of three small steps. Red: write a test for behaviour that does not exist yet and watch it fail. Green: write the least code that makes it pass. Refactor: tidy the code while the tests stay green. Then repeat with the next small behaviour. The point is not purity; it is the short feedback. You always know whether the last change broke something, because the last change is tiny.`,
          `Watching the test fail first matters. A test that has never been red might be checking nothing. When it fails for the reason you expected, you have proof that the test can detect the missing behaviour.`,
          `Deciding what to test is a skill. Cover the normal case, the boundaries (zero, one, the maximum, just over the maximum), empty input and invalid input. Skip testing the language or libraries themselves; you are testing your decisions. Coverage tools such as c8 report which lines ran during tests. That is useful for finding untested code, but a line being executed does not mean it was checked, so treat the percentage as a map, not a grade.`
        ],
        analogy: `Building a bookshelf by marking the pencil lines first and only then cutting. Each cut is checked against a mark you already made, so a mistake shows immediately instead of at the final assembly.`,
        code: `import { expect } from 'chai';

// Step 1 (red): the tests were written first, before parkingFee existed.
// Step 2 (green): this is the least code that makes them pass.
function parkingFee(minutes) {
  if (minutes < 0) throw new RangeError('minutes cannot be negative');
  if (minutes <= 15) return 0;                    // grace period
  const hours = Math.ceil(minutes / 60);
  return hours * 3;                               // 3 per started hour
}

describe('parkingFee', function () {
  it('is free during the 15 minute grace period', function () {
    expect(parkingFee(15)).to.equal(0);
  });
  it('charges one hour just after the grace period', function () {
    expect(parkingFee(16)).to.equal(3);
  });
  it('charges every started hour', function () {
    expect(parkingFee(61)).to.equal(6);
  });
  it('rejects negative durations', function () {
    expect(() => parkingFee(-1)).to.throw(RangeError);
  });
});`,
        output: `  parkingFee
    ✔ is free during the 15 minute grace period
    ✔ charges one hour just after the grace period
    ✔ charges every started hour
    ✔ rejects negative durations

  4 passing (3ms)`,
        note: `Tests for 15 and 16 minutes sit on both sides of the boundary. Off-by-one mistakes live exactly there.`,
        mistakes: [
          `Writing the tests after the code and copying the code's behaviour into them. They then check that the code does what it does, not what it should do.`,
          `Testing private details such as internal variables, so that harmless refactors break tests. Test behaviour through the public interface.`,
          `Chasing 100 percent coverage with assertion-free tests. The number goes up and the protection does not.`
        ],
        subsections: [
          {
            heading: `6.1 The red, green, refactor loop in practice`,
            paragraphs: [
              `Take a feature in the smallest possible steps. First test: "returns an empty string for no words." Write only that, see it fail with a clear message, write the stub that passes, commit. Second test: one word. Third: two words. Each step is a minute or two.`,
              `The refactor step is where you may rename, extract or simplify, with the tests as a safety net. If a refactor turns a test red, you changed behaviour; undo and think again.`
            ],
            analogy: `Learning a piece on the piano one bar at a time, playing it correctly each time before adding the next bar.`,
            code: `import { expect } from 'chai';

// Red: this test fails first, with "initials is not a function" or a wrong value.
// Green: the first version returned an empty string.
// Next red: two names. Then the refactor below, with all tests still green.
function initials(fullName) {
  return fullName
    .split(' ')
    .filter(Boolean)
    .map(part => part[0].toUpperCase())
    .join('');
}

describe('initials', function () {
  it('returns an empty string for blank input', function () {
    expect(initials('')).to.equal('');
  });
  it('returns one letter for one name', function () {
    expect(initials('meera')).to.equal('M');
  });
  it('returns letters for each name', function () {
    expect(initials('meera  nair')).to.equal('MN');
  });
});`,
            output: `  initials
    ✔ returns an empty string for blank input
    ✔ returns one letter for one name
    ✔ returns letters for each name

  3 passing (2ms)`,
            note: `The double space in the last test is deliberate. It is an edge case the first simple version would have handled wrongly.`
          },
          {
            heading: `6.2 Boundaries and table-driven tests`,
            paragraphs: [
              `When many inputs share the same shape, define them as a table of cases and generate one it per row with a loop. The test names carry the data, so a failure tells you exactly which row broke. This keeps boundary testing short and encourages adding more rows.`,
              `Because describe code runs at load time, generating it blocks in a loop works naturally in Mocha. Keep the table next to the test so readers can see all the cases together.`
            ],
            analogy: `A spreadsheet of test inputs and expected results, checked row by row, instead of retyping the same sentence thirty times.`,
            code: `import { expect } from 'chai';

function ticketPrice(age) {
  if (age < 5) return 0;
  if (age < 18) return 8;
  if (age < 65) return 15;
  return 10;
}

const cases = [
  { age: 4, price: 0 },  { age: 5, price: 8 },
  { age: 17, price: 8 }, { age: 18, price: 15 },
  { age: 64, price: 15 }, { age: 65, price: 10 }
];

describe('ticketPrice', function () {
  for (const { age, price } of cases) {
    it('charges ' + price + ' at age ' + age, function () {
      expect(ticketPrice(age)).to.equal(price);
    });
  }
});`,
            output: `  ticketPrice
    ✔ charges 0 at age 4
    ✔ charges 8 at age 5
    ✔ charges 8 at age 17
    ✔ charges 15 at age 18
    ✔ charges 15 at age 64
    ✔ charges 10 at age 65

  6 passing (3ms)`,
            note: `Check each side of every boundary: 4 and 5, 17 and 18, 64 and 65.`
          },
          {
            heading: `6.3 Coverage and what it does not tell you`,
            paragraphs: [
              `Install c8 with npm install --save-dev c8 and run npx c8 mocha. It uses V8's own coverage data, so it works with ES modules and needs no code transformation. The report lists, per file, the percentage of statements, branches, functions and lines that ran.`,
              `Read the uncovered lines column. A branch you never tested, such as the error path, is a prompt to write a test. But a covered line is not a verified line: a test that calls a function and asserts nothing still turns the line green.`
            ],
            analogy: `A map of the rooms you have walked through in a house. Rooms you never entered are worth a look, but having walked through a room does not mean you inspected the wiring.`,
            code: `/* Shell:
     npm install --save-dev c8
     npx c8 mocha

   Typical report excerpt:
   File          | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s
   parking.js    |   83.33 |       75 |     100 |   83.33 | 5
*/
// Wrong way: executes the line, checks nothing
//   it('runs', () => { parkingFee(30); });
// Right way: executes it and asserts the result
//   it('charges 3 for 30 minutes', () => expect(parkingFee(30)).to.equal(3));
console.log("coverage shows what ran, not what was verified");`,
            output: `coverage shows what ran, not what was verified`,
            note: `Setting a coverage threshold in CI is fine as a floor. Do not use it as a goal that developers game.`
          }
        ]
      }
    ],
    challenge: `Write Mocha tests, using Chai or node:assert, for a function clamp(value, min, max) that returns min when value is below, max when above, and the value itself otherwise, and throws RangeError when min is greater than max. Include one test on each boundary. Write the tests first and watch them fail before you write the function.`,
    solution: `import { expect } from 'chai';

function clamp(value, min, max) {
  if (min > max) throw new RangeError('min cannot exceed max');
  return Math.min(Math.max(value, min), max);
}

describe('clamp', function () {
  it('returns min when value is below the range', function () {
    expect(clamp(-5, 0, 10)).to.equal(0);
  });
  it('returns max when value is above the range', function () {
    expect(clamp(15, 0, 10)).to.equal(10);
  });
  it('keeps values on the boundary', function () {
    expect(clamp(0, 0, 10)).to.equal(0);
    expect(clamp(10, 0, 10)).to.equal(10);
  });
  it('returns the value inside the range', function () {
    expect(clamp(7, 0, 10)).to.equal(7);
  });
  it('rejects an inverted range', function () {
    expect(() => clamp(1, 10, 0)).to.throw(RangeError);
  });
});`,
    miniProject: {
      title: `Tested Gradebook Module`,
      description: [
        `Build a small gradebook and test it completely: a fresh instance per test using beforeEach, normal and error cases, a table-driven grade boundary check, and an async save step. It combines hooks, assertions, async and boundary testing in one file.`,
        `Put it in test/gradebook.test.js after installing mocha and chai, then run npm test.`
      ],
      code: `import { expect } from 'chai';

class Gradebook {
  #marks = new Map();
  record(student, mark) {
    if (mark < 0 || mark > 100) throw new RangeError('mark must be 0-100');
    this.#marks.set(student, mark);
  }
  average() {
    const all = [...this.#marks.values()];
    return all.length ? all.reduce((a, b) => a + b, 0) / all.length : 0;
  }
  async save() {
    await new Promise(resolve => setTimeout(resolve, 5));
    return this.#marks.size;
  }
}
const grade = m => (m >= 90 ? 'A' : m >= 75 ? 'B' : m >= 50 ? 'C' : 'F');

describe('Gradebook', function () {
  let book;
  beforeEach(() => { book = new Gradebook(); });

  it('averages recorded marks', () => {
    book.record('Asha', 80); book.record('Ravi', 60);
    expect(book.average()).to.equal(70);
  });
  it('returns 0 for an empty book', () => expect(book.average()).to.equal(0));
  it('rejects marks above 100', () => {
    expect(() => book.record('Asha', 101)).to.throw(RangeError, '0-100');
  });
  it('saves and reports the count', async () => {
    book.record('Asha', 80);
    expect(await book.save()).to.equal(1);
  });
  for (const [mark, letter] of [[90, 'A'], [89, 'B'], [75, 'B'], [74, 'C'], [50, 'C'], [49, 'F']]) {
    it('grades ' + mark + ' as ' + letter, () => expect(grade(mark)).to.equal(letter));
  }
});`,
      output: `  Gradebook
    ✔ averages recorded marks
    ✔ returns 0 for an empty book
    ✔ rejects marks above 100
    ✔ saves and reports the count
    ✔ grades 90 as A
    ✔ grades 89 as B
    ✔ grades 75 as B
    ✔ grades 74 as C
    ✔ grades 50 as C
    ✔ grades 49 as F

  10 passing (12ms)`
    },
    commonMistakes: [
      `Tests that depend on each other or on execution order instead of building their own state in beforeEach.`,
      `Forgetting to return or await a promise, so the test passes before the assertion runs.`,
      `Comparing objects or arrays with equal instead of deep.equal.`,
      `Calling the throwing function directly inside expect instead of passing a function.`,
      `Comparing floating point numbers for exact equality.`,
      `Leaving it.only in a committed file so most of the suite silently does not run.`,
      `Using arrow functions where this.timeout or other Mocha context is needed.`,
      `Testing implementation details so that every refactor breaks tests.`
    ],
    bestPractices: [
      `Name tests as sentences describing behaviour, and keep one behaviour per test.`,
      `Create fresh state in beforeEach and release resources in afterEach or after.`,
      `Use async functions for asynchronous tests and always await what you assert on.`,
      `Test the boundaries, the empty case and the error case for every public function.`,
      `Run the tests in CI with --forbid-only so a forgotten it.only fails the build.`,
      `Check which Mocha and Chai versions you installed with npm ls, and note that Chai 6 is ESM only.`,
      `Watch a new test fail before you make it pass, so you know it can detect a problem.`,
      `Keep tests fast; stub slow or unreliable collaborators and keep a few real integration tests.`
    ],
    prerequisites: [
      `You should be comfortable writing functions, classes and modules in JavaScript, including import and export.`,
      `You need Node 20.19 or newer and npm installed, because current Mocha requires it.`,
      `Knowing how promises and async/await work helps a lot in section 5.`
    ],
    summary: [
      `A test calls your code with known input and throws if the result is wrong; a runner finds, runs and reports many of them.`,
      `Mocha provides describe, it and hooks; it leaves assertions to Chai or node:assert.`,
      `Use equal for primitives, deep.equal for structures, closeTo for floats and a function wrapper for throws.`,
      `beforeEach gives every test a fresh start; afterEach and after clean up resources.`,
      `Async tests must return or await the promise, otherwise they pass without checking anything.`,
      `Test boundaries, empty input and error paths; table-driven tests keep this short.`,
      `TDD's red, green, refactor loop gives fast feedback, and watching a test fail first proves it can fail.`,
      `Coverage shows which code ran, not which behaviour was verified. Jest, Vitest and node:test are valid alternatives with the same vocabulary.`
    ],
    reviewQuestions: [
      {
        question: `What is the difference between Mocha and Chai?`,
        answer: `Mocha is the test runner: it discovers test files, runs describe and it blocks, handles hooks and timeouts and prints results. Chai is an assertion library: it provides the expect, assert and should functions that throw when a condition is false. Mocha works with any assertion library, including Node's built-in assert.`
      },
      {
        question: `Why can an async test pass even though the code is broken?`,
        answer: `If the test starts a promise but does not return or await it, the test function ends immediately and Mocha records a pass. The assertion inside then runs later and its failure is not attached to the test. Make the test an async function and await the promise.`,
        code: `// Wrong way: passes even if the value is wrong
// it('loads', () => { loadValue().then(v => expect(v).to.equal(1)); });
// Right way:
// it('loads', async () => { expect(await loadValue()).to.equal(1); });`
      },
      {
        question: `What is the difference between before and beforeEach?`,
        answer: `before runs once before all tests in its suite; beforeEach runs before every test. Use beforeEach to get a fresh object for each test, and before for expensive one-time setup such as starting a server.`
      },
      {
        question: `How do you test that a function throws?`,
        answer: `Pass a function that calls it, not the result of calling it: expect(() => fn(bad)).to.throw(RangeError). Calling fn(bad) directly would throw before Chai can inspect it.`
      },
      {
        question: `How would you choose between Mocha, Jest, Vitest and node:test?`,
        answer: `Mocha suits Node back ends where you want to choose your own assertions and mocks. Jest is a full kit common in React projects. Vitest is a good fit for Vite and TypeScript front ends with a Jest-compatible API. node:test needs no dependencies and is a good default for small Node libraries. The describe/it concepts transfer between them.`
      }
    ],
    faq: [
      {
        question: `How do I run only one test file in Mocha?`,
        answer: `Pass the path: npx mocha test/cart.test.js. To run tests by name use --grep, for example npx mocha --grep "remove".`,
        code: `// npx mocha test/cart.test.js
// npx mocha --grep "remove"
console.log("pass a file path or --grep");`
      },
      {
        question: `Why do I get "Cannot use import statement outside a module" in my Mocha tests?`,
        answer: `Node is treating your test files as CommonJS. Add "type": "module" to package.json, or rename the files to .mjs, or switch to require. Remember that Chai 6 itself is ESM only.`
      },
      {
        question: `Is Mocha still worth learning?`,
        answer: `Yes. A large number of existing Node projects use it, and the structure of describe, it and hooks is shared by Jest, Vitest and node:test. If you pick any of them up you will find the same ideas.`
      },
      {
        question: `What does "Timeout of 2000ms exceeded" mean?`,
        answer: `An async test or hook did not finish within Mocha's time limit. Usually a promise never settled, you forgot to call done(), or the operation is simply slow. Fix the cause first; raise the limit with this.timeout only for genuinely slow work.`
      }
    ],
    furtherReading: [
      { label: `Mocha documentation`, url: `https://mochajs.org/` },
      { label: `Chai documentation`, url: `https://www.chaijs.com/` },
      { label: `Node.js: assert module`, url: `https://nodejs.org/api/assert.html` },
      { label: `Node.js: test runner`, url: `https://nodejs.org/api/test.html` },
      { label: `MDN: Testing and quality guide`, url: `https://developer.mozilla.org/en-US/docs/Learn/Tools_and_testing` }
    ],
    related: [
      { label: `Debugging JavaScript in the Browser`, path: `/javascript/v1/code-quality/debugging` },
      { label: `Writing Useful Comments`, path: `/javascript/v1/code-quality/comments` },
      { label: `JavaScript Coding Style`, path: `/javascript/v1/code-quality/coding-style` },
      { label: `Async and Await`, path: `/javascript/v1/promises/async-await` }
    ],
    metaTitle: `JavaScript Automated Testing with Mocha and Chai | Learnbyte`,
    metaDescription: `Learn JavaScript automated testing with Mocha and Chai: setup, describe and it, assertions, hooks, async tests, TDD, and how Jest, Vitest and node:test compare.`,
    keywords: [`automated testing javascript`, `mocha`, `chai`, `unit testing`, `tdd`, `mocha hooks`, `async tests`, `node test runner`],
    level: `intermediate`,
    readTime: 22
  },
};
