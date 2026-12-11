import { JavaScriptLesson } from '../fundamentals-lesson/fundamentals-lesson.interface';

export const fundamentalsCLessons: Record<string, JavaScriptLesson> = {
  loops: {
    title: `JavaScript Loops: while, do...while and for Explained`,
    subtitle: `Repeat work on purpose: pick the right loop, steer it with break, continue and labels, and stop it from running forever.`,
    introduction: [
      `Sooner or later every program has to do the same thing many times: add up a basket of prices, retry a failed upload, check every seat in a cinema. Copy-pasting the same line ten times is not an option when the count is not known until the program runs. That is the problem JavaScript loops solve. A loop runs a block of code again and again while some condition holds.`,
      `This lesson covers the loops you will write most often: while, do...while and the classic for loop. You will also learn break, continue and labels, get a first look at for...of and for...in, and learn how to recognise the handful of mistakes that produce infinite loops or skipped items. We keep the focus on how a loop actually executes, because once you can trace one by hand, bugs stop feeling mysterious.`,
      `Every example here runs as written in Node 20, so paste them into a file and change the numbers. Breaking a loop on purpose is the fastest way to learn what it does.`
    ],
    sections: [
      {
        heading: `1. The while loop`,
        paragraphs: [
          `A while loop has two parts: a condition in parentheses and a body in braces. Before every pass JavaScript evaluates the condition. If it is truthy, the body runs and the condition is checked again. If it is falsy, the loop ends and execution continues after the closing brace. That is the whole mechanism.`,
          `Because the check happens first, a while loop can run zero times. If the condition is already false when you arrive, the body is skipped entirely. This is exactly what you want when the work might not be needed, like draining a queue that could be empty.`,
          `The one rule you must keep in your head: something inside the body (or something that happens while it runs) has to move the condition toward false. If nothing changes, the loop never ends and your tab or process hangs.`
        ],
        analogy: `Think of a parking attendant at a lot entrance. Before letting each car in, they look at the counter: are there free spaces left? If yes, wave the car through. If no, put up the full sign. They never let a car in first and check afterwards.`,
        code: `const capacity = 4;
let parked = 0;

while (parked < capacity) {
  parked += 1;
  console.log("Car " + parked + " parked");
}

console.log("Lot full: " + parked + "/" + capacity);`,
        output: `Car 1 parked
Car 2 parked
Car 3 parked
Car 4 parked
Lot full: 4/4`,
        note: `The condition is evaluated before the first pass, so a while loop whose condition starts false never runs its body at all.`,
        mistakes: [
          `Forgetting the update. Remove the line parked += 1 and the loop prints "Car 0 parked" forever until you kill the process. Node does not warn you.`,
          `Using a single equals sign in the condition, such as while (parked = capacity). That assigns instead of comparing, so the condition is the assigned value and the loop either never runs or never stops.`,
          `Changing a different variable than the one the condition reads. The loop looks busy but makes no progress toward its own exit.`
        ],
        subsections: [
          {
            heading: `1.1 Counting until a limit`,
            paragraphs: [
              `The simplest use is a counter with a known ceiling. You declare the counter before the loop, test it in the condition and change it inside the body. It is the same shape as the parking example, but with a calculation in the body.`,
              `Notice that the counter lives outside the loop, so you can still read its final value afterwards. That is handy, and it is also the reason many people prefer a for loop when the counter should not leak out.`
            ],
            analogy: `A library desk clerk stamps due dates on returned books until the trolley is empty. They know how many books are on it, and each stamp brings them one book closer to done.`,
            code: `const trolley = ["Dune", "Emma", "Beloved"];
let stamped = 0;

while (stamped < trolley.length) {
  console.log("Stamped: " + trolley[stamped]);
  stamped += 1;
}
console.log("Total stamped: " + stamped);`,
            output: `Stamped: Dune
Stamped: Emma
Stamped: Beloved
Total stamped: 3`,
            note: `Use less-than against length, not less-than-or-equal. The last valid index is length minus one.`
          },
          {
            heading: `1.2 Looping on changing state instead of a count`,
            paragraphs: [
              `Often you do not know how many passes you need. You only know that you should keep going while some state says so: while tickets remain in a queue, while a retry budget is not spent, while a number is still too large. The body changes that state.`,
              `The progress question to ask: after one pass, what is measurably closer to the end? Here the queue gets shorter every time. If you cannot answer that for a loop you are writing, stop and rethink it.`
            ],
            analogy: `A support desk keeps taking the next ticket from the pile until the pile is empty. Nobody counted the tickets first. The pile itself says when to stop.`,
            code: `const tickets = ["reset password", "refund", "login error"];
const resolved = [];

while (tickets.length > 0) {
  const next = tickets.shift();
  resolved.push(next.toUpperCase());
}

console.log(resolved);
console.log("Left in queue: " + tickets.length);`,
            output: `[ 'RESET PASSWORD', 'REFUND', 'LOGIN ERROR' ]
Left in queue: 0`,
            note: `A truthy check like while (tickets.length) works too, but the explicit > 0 makes the intent obvious to the next reader.`
          },
          {
            heading: `1.3 Halving until small enough`,
            paragraphs: [
              `Some loops shrink a value by a factor instead of by one. Halving, doubling and digit-stripping all fit. These loops finish quickly because the value drops fast, which is why they show up in searching and size calculations.`,
              `You need a guard if the value could be zero or negative from the start, otherwise a loop that doubles a zero never grows. Always ask what happens at the awkward input.`
            ],
            analogy: `You have a rope too long to carry. You cut it in half, check whether it fits in your bag, and cut again if not. After a few cuts it fits.`,
            code: `let ropeLength = 100;
let cuts = 0;

while (ropeLength > 12) {
  ropeLength = ropeLength / 2;
  cuts += 1;
}

console.log("Cuts: " + cuts + ", final length: " + ropeLength);`,
            output: `Cuts: 4, final length: 6.25`,
            note: `Dividing a float and comparing it with > is fine. Comparing it to an exact value with === is where floating point bites.`
          }
        ]
      },
      {
        heading: `2. The do...while loop`,
        paragraphs: [
          `do...while flips the order: the body runs first, then the condition is checked. If the condition is truthy the body runs again. That guarantees the body executes at least once, no matter what the condition says.`,
          `The syntax has a quirk people forget: a semicolon after the closing parenthesis of the condition. Automatic semicolon insertion usually rescues you, but write it anyway.`,
          `Reach for do...while when you must act before you can know whether to repeat: ask for input, make a first request, draw a first random number. If the first pass is optional, use while instead.`
        ],
        analogy: `A cashier counts the till at the end of every shift. Even on a day with zero sales they still have to open the drawer and count once. The decision to count again only comes after the first count.`,
        code: `let remainingFuel = 0;
let laps = 0;

do {
  laps += 1;
  console.log("Lap " + laps + " started");
} while (remainingFuel > 0);

console.log("Laps completed: " + laps);`,
        output: `Lap 1 started
Laps completed: 1`,
        note: `The body above ran once even though remainingFuel was 0. A plain while loop would have printed nothing.`,
        mistakes: [
          `Using do...while when zero passes is a valid outcome. You end up processing an empty list as if it had one item, and the code throws "TypeError: Cannot read properties of undefined".`,
          `Declaring a let variable inside the do block and then trying to read it in the while condition. The block scope has closed by then and you get "ReferenceError: attempts is not defined". Declare it above the loop.`
        ],
        subsections: [
          {
            heading: `2.1 Try, then decide whether to try again`,
            paragraphs: [
              `Retry logic is a natural fit: you always attempt once, and only a failure sends you around again. The condition checks the result of the attempt that just happened, which only exists after the body ran. A plain while would force you to invent a fake starting value.`,
              `Put a cap on the number of attempts too. A retry loop with no cap is an infinite loop waiting for a bad network day.`
            ],
            analogy: `You try your front door key. If the door does not open you try once more, maybe up to three times. You would never decide whether to try before touching the lock.`,
            code: `const outcomes = [false, false, true];
let attempt = 0;
let connected;

do {
  connected = outcomes[attempt];
  attempt += 1;
  console.log("Attempt " + attempt + ": " + (connected ? "ok" : "failed"));
} while (!connected && attempt < 3);`,
            output: `Attempt 1: failed
Attempt 2: failed
Attempt 3: ok`,
            note: `The cap (attempt < 3) is what saves you if the service never recovers.`
          },
          {
            heading: `2.2 while versus do...while on the same input`,
            paragraphs: [
              `The difference only shows up when the condition is false on arrival. Seeing both loops run on identical data makes it permanent in your memory. On any input where the condition starts true, the two behave the same.`,
              `If a code review ever asks whether a loop might need to skip entirely, this is the question to answer: can the first check legitimately fail?`
            ],
            analogy: `A restaurant that checks for free tables before seating you is a while loop. A food truck that hands you a menu before it knows whether it has any food left is a do...while.`,
            code: `let a = 10;
let whileRuns = 0;
while (a < 5) {
  whileRuns += 1;
  a += 1;
}

let b = 10;
let doRuns = 0;
do {
  doRuns += 1;
  b += 1;
} while (b < 5);

console.log("while ran: " + whileRuns + ", do...while ran: " + doRuns);`,
            output: `while ran: 0, do...while ran: 1`,
            note: `Same start value, same condition, different count. The only change is where the check sits.`
          },
          {
            heading: `2.3 Digit work with do...while`,
            paragraphs: [
              `Counting the digits of a number is a classic case where zero still has one digit. A while loop would report zero digits for the number 0, which is wrong. do...while gets it right with no special case.`,
              `Here Math.trunc drops the fraction after dividing by ten, which strips the last digit each pass.`
            ],
            analogy: `Reading a price tag out loud: even a free item says "0", one symbol. You always read at least one digit before asking whether more remain.`,
            code: `function countDigits(value) {
  let remaining = Math.abs(value);
  let digits = 0;
  do {
    digits += 1;
    remaining = Math.trunc(remaining / 10);
  } while (remaining > 0);
  return digits;
}

console.log(countDigits(0), countDigits(7), countDigits(-4096));`,
            output: `1 1 4`,
            note: `A while version needs a separate if (value === 0) branch. This one does not.`
          }
        ]
      },
      {
        heading: `3. The for loop`,
        paragraphs: [
          `The for loop packs three pieces into one header: initialisation, condition, and final expression, separated by semicolons. Initialisation runs once before anything else. The condition is checked before every pass. The final expression runs after every pass, then the condition is checked again.`,
          `Written out as a while loop, for (let i = 0; i < 3; i++) is: declare i, then while (i < 3) { body; i++ }. The for form just puts the bookkeeping where you can see all of it in one line. That is why it is the default when you know how many passes you want or you need an index.`,
          `Internally, a let declared in the for header gets a fresh copy for every iteration. We look at why that matters in subsection 3.3. For now treat it as the loop owning its own counter that disappears afterward.`
        ],
        analogy: `Reading page numbers in a book: you start at page 1, keep going while you are not past the last page, and turn to the next page after each. Start, stop rule and step all live on one line of instructions.`,
        diagram: `for (let i = 0; i < 3; i++) { body }

   init (once)
      |
      v
   i < 3 ? --no--> exit loop
      | yes
      v
    body
      |
      v
    i++ ----------> back to the condition check`,
        code: `const marks = [72, 85, 64, 91];
let total = 0;

for (let i = 0; i < marks.length; i++) {
  total += marks[i];
}

console.log("Total: " + total);
console.log("Average: " + total / marks.length);`,
        output: `Total: 312
Average: 78`,
        note: `The final expression is not special. i += 2, i *= 2 or even calling a function all work there.`,
        mistakes: [
          `Off-by-one with <=. Writing i <= marks.length reads marks[4], which is undefined, so total becomes NaN. No error is thrown, which makes it nasty to spot.`,
          `Using var in the header, which leaks the counter out of the loop and shares one binding across iterations. Use let.`,
          `Putting a semicolon right after the header, for (...); { ... }. The loop body becomes an empty statement and your real block runs once afterwards.`
        ],
        subsections: [
          {
            heading: `3.1 Taking the header apart`,
            paragraphs: [
              `Each of the three parts is optional. You can declare the counter above the loop and leave the first slot empty, drop the update and do it in the body, or leave all three empty. for (;;) is a loop that runs until something inside breaks out of it.`,
              `You can also run two counters in one header with commas. That is tidy for two-ended work like comparing the first and last characters of a word. Just do not cram so much in that nobody can read the line.`
            ],
            analogy: `Setting up a tennis rally: where each player starts, when the rally is over, and how the score moves are three separate rules. You can state any of them elsewhere, but the match is easier to follow when they sit together.`,
            code: `const word = "level";
let isPalindrome = true;

for (let left = 0, right = word.length - 1; left < right; left++, right--) {
  if (word[left] !== word[right]) {
    isPalindrome = false;
  }
}

console.log(word + " palindrome? " + isPalindrome);`,
            output: `level palindrome? true`,
            note: `The loop ends when the two pointers meet, so it only does about half the length in passes.`
          },
          {
            heading: `3.2 Counting down and stepping by more than one`,
            paragraphs: [
              `You are not stuck with counting up by one. Counting down is the right call when you remove items by index, because deleting an item shifts everything after it, but leaves the earlier indexes alone. Stepping by two, five or any fixed amount works the same way.`,
              `When counting down to zero inclusive, the condition is i >= 0. Using i > 0 skips the first element, a very common slip.`
            ],
            analogy: `A rocket countdown goes 5, 4, 3, 2, 1, 0. A person climbing every second stair takes steps of two. Same idea: you choose where to start, where to stop and how big each step is.`,
            code: `const waitlist = ["Ana", "Ben", "Chen", "Dee", "Eli"];

for (let i = waitlist.length - 1; i >= 0; i--) {
  if (waitlist[i].length > 3) {
    waitlist.splice(i, 1);
  }
}
console.log(waitlist);

for (let seat = 10; seat <= 50; seat += 20) {
  console.log("Row starts at seat " + seat);
}`,
            output: `[ 'Ana', 'Ben', 'Dee', 'Eli' ]
Row starts at seat 10
Row starts at seat 30
Row starts at seat 50`,
            note: `Counting backwards while splicing is the safe way to delete items mid-loop. Forwards, you skip the element that slides into the removed slot.`
          },
          {
            heading: `3.3 Why let in the header matters for callbacks`,
            paragraphs: [
              `Here is the advanced detail. With let, each iteration gets its own binding of the counter, copied forward from the previous one. A function created inside the body remembers the binding of its own pass. With var there is only one binding for the whole loop, so every function sees the final value.`,
              `This used to be the standard interview trap with setTimeout inside a loop. Today it is mostly a reason to never write var in a for header.`
            ],
            analogy: `Giving every student on a trip their own camera versus passing one camera around. At the end, one shared camera only shows the last photo it took, while individual cameras each keep their own.`,
            code: `const usingVar = [];
for (var v = 0; v < 3; v++) {
  usingVar.push(() => v);
}

const usingLet = [];
for (let l = 0; l < 3; l++) {
  usingLet.push(() => l);
}

console.log(usingVar.map(fn => fn()));
console.log(usingLet.map(fn => fn()));`,
            output: `[ 3, 3, 3 ]
[ 0, 1, 2 ]`,
            note: `Per-iteration bindings make let slightly more work for the engine in theory, but modern engines optimise it away when no closure captures the variable.`
          }
        ]
      },
      {
        heading: `4. break, continue and labels`,
        paragraphs: [
          `Sometimes the loop condition is not the best place to say when to stop. break leaves the nearest enclosing loop immediately, and execution resumes after it. continue skips the rest of the current pass and jumps to the next one. In a for loop, continue still runs the final expression, so the counter moves on.`,
          `Both are fine in moderation. A single early break after finding what you were looking for reads clearly. A loop body with four different continue statements reads like a maze, and usually wants an if, a filter, or a helper function.`,
          `Labels let a break or continue target an outer loop. You put a name and a colon before the loop, then write break name. They are legal, rare and useful in exactly one situation: leaving several nested loops at once.`
        ],
        analogy: `Scanning a pile of CVs for the first candidate who knows SQL: you stop reading the moment you find one (break). If a CV is missing a name, you put it aside and pick up the next (continue).`,
        code: `const invoices = [120, 0, 340, -15, 80];
let firstLarge = null;

for (const amount of invoices) {
  if (amount <= 0) continue;
  if (amount > 300) {
    firstLarge = amount;
    break;
  }
}

console.log("First large invoice: " + firstLarge);`,
        output: `First large invoice: 340`,
        note: `break and continue only work inside loops (break also inside switch). Using them elsewhere throws "SyntaxError: Illegal break statement".`,
        mistakes: [
          `Calling break inside forEach or map callbacks. They are functions, not loops, so you get "SyntaxError: Illegal break statement". Use a for...of loop, or some()/find().`,
          `Putting continue in a while loop before the update line. The update is skipped, the condition never changes and the loop hangs.`,
          `Expecting break to leave all nested loops. It only leaves the innermost one.`
        ],
        subsections: [
          {
            heading: `4.1 break as an early exit`,
            paragraphs: [
              `The textbook use is searching. Once you have the answer, every later pass is wasted work. break stops there. On a list of a million items where the match sits near the front, that is the difference between instant and noticeable.`,
              `After the loop you usually need to know whether you found something, so initialise the result to a sentinel such as null or -1 before the loop.`
            ],
            analogy: `You are looking for your car keys. The moment you spot them on the shelf, you stop searching the other rooms.`,
            code: `const shelf = ["tape", "stapler", "keys", "mug", "lamp"];
let foundAt = -1;

for (let i = 0; i < shelf.length; i++) {
  console.log("Checking " + shelf[i]);
  if (shelf[i] === "keys") {
    foundAt = i;
    break;
  }
}
console.log("foundAt = " + foundAt);`,
            output: `Checking tape
Checking stapler
Checking keys
foundAt = 2`,
            note: `For a plain search, shelf.indexOf("keys") or shelf.find() says the same thing in one line. Write the loop when you need more logic per item.`
          },
          {
            heading: `4.2 continue to skip one pass`,
            paragraphs: [
              `continue is for the pass that should be ignored without ending the loop: a blank line in a file, a cancelled order, a negative reading. It keeps the main path of the body unindented, since the bad cases are filtered out at the top.`,
              `In a for loop the final expression still runs, so the index advances. In a while or do...while you must make sure your own update line is not skipped.`
            ],
            analogy: `A teacher marking attendance skips over students marked as on leave and moves straight to the next name. They do not stop the roll call.`,
            code: `const readings = [21.5, null, 22.1, -999, 20.8];
let sum = 0;
let counted = 0;

for (const value of readings) {
  if (value === null || value === -999) continue;
  sum += value;
  counted += 1;
}

console.log("Average: " + (sum / counted).toFixed(2));`,
            output: `Average: 21.47`,
            note: `-999 is a classic sensor "no data" marker. Skipping it keeps it out of the average.`
          },
          {
            heading: `4.3 Labels for leaving nested loops`,
            paragraphs: [
              `A label is an identifier followed by a colon placed in front of a loop. break label exits that specific loop, however deep you are. continue label jumps to the next pass of the labelled loop.`,
              `Labels are not goto. They can only point at an enclosing statement, never jump around freely. Still, many teams prefer extracting the nested loops into a function and using return, which reads more naturally.`
            ],
            analogy: `You are searching a hotel for a lost jacket, floor by floor and room by room. Once you find it, you do not finish the rest of that floor, you leave the building altogether.`,
            code: `const seats = [
  ["free", "taken", "free"],
  ["taken", "taken", "free"],
  ["taken", "taken", "taken"]
];
let found = null;

search: for (let row = 0; row < seats.length; row++) {
  for (let col = 0; col < seats[row].length; col++) {
    if (seats[row][col] === "free") {
      found = "row " + row + ", seat " + col;
      break search;
    }
  }
}
console.log("First free: " + found);`,
            output: `First free: row 0, seat 0`,
            note: `Without the label, break would only leave the inner loop and the row loop would carry on to overwrite found later.`
          }
        ]
      },
      {
        heading: `5. for...of and for...in: a first look`,
        paragraphs: [
          `Index counters are easy to get wrong, so JavaScript offers loops that hand you the items directly. for...of walks any iterable (arrays, strings, Sets, Maps) and gives you each value. for...in walks the enumerable string keys of an object, including keys inherited through the prototype chain.`,
          `Most of the time you want for...of for sequences and Object.entries() plus for...of for objects. for...in on arrays is a trap: the keys are strings, the order is not something to depend on for odd cases, and inherited or extra properties can show up.`,
          `We keep this brief here because iteration protocols and prototypes deserve their own lessons. What matters now is knowing which one to type for which job.`
        ],
        analogy: `for...of is like being handed each item from a conveyor belt one at a time. for...in is like reading the labels on the drawers of a filing cabinet and not the files inside.`,
        code: `const basket = ["apple", "bread", "milk"];

for (const item of basket) {
  console.log("Item: " + item);
}

for (const [position, item] of basket.entries()) {
  console.log(position + " -> " + item);
}`,
        output: `Item: apple
Item: bread
Item: milk
0 -> apple
1 -> bread
2 -> milk`,
        note: `Use const for the loop variable when you do not reassign it. Each pass creates a fresh binding, so const is legal.`,
        mistakes: [
          `Using for...of on a plain object. You get "TypeError: product is not iterable". Use Object.entries(product), Object.keys(product) or Object.values(product).`,
          `Using for...in on an array and assuming the index is a number. It is the string "0", so index + 1 gives "01" and not 1.`
        ],
        subsections: [
          {
            heading: `5.1 for...of over strings, Sets and Maps`,
            paragraphs: [
              `Anything that implements the iterable protocol works. A string yields its characters (by code point, so emoji stay in one piece). A Set yields its values in insertion order. A Map yields [key, value] pairs, which destructuring unpacks neatly.`,
              `This is the main reason to prefer for...of over an index loop: the same syntax works across all of them, and you can swap the data structure without rewriting the loop.`
            ],
            analogy: `A single TV remote that works on every television in the house. You press the same button, and each device does its own version of "next channel".`,
            code: `const roles = new Map([["ana", "admin"], ["ben", "editor"]]);
for (const [user, role] of roles) {
  console.log(user + " is " + role);
}

const tags = new Set(["css", "js", "css"]);
for (const tag of tags) console.log("tag: " + tag);

for (const ch of "hi!") console.log(ch);`,
            output: `ana is admin
ben is editor
tag: css
tag: js
h
i
!`,
            note: `The duplicate "css" disappeared because Set stores each value once. That happened before the loop, not inside it.`
          },
          {
            heading: `5.2 for...in and what it really visits`,
            paragraphs: [
              `for...in gives you property names as strings. On a plain object it is okay for a quick look. The detail that bites: it also includes enumerable properties inherited from prototypes, so extending a prototype can silently add keys to your loop.`,
              `For anything real, Object.keys, Object.values or Object.entries only look at the object's own properties, which is almost always what you meant.`
            ],
            analogy: `Asking a family tree for "everyone with the surname Rao" and getting not just your siblings but a cousin from a branch you did not expect. Inherited members get counted too.`,
            code: `const base = { currency: "USD" };
const wallet = Object.create(base);
wallet.balance = 250;

for (const key in wallet) {
  console.log("for...in sees: " + key);
}
console.log("Own keys: " + Object.keys(wallet));`,
            output: `for...in sees: balance
for...in sees: currency
Own keys: balance`,
            note: `Add Object.hasOwn(wallet, key) inside a for...in if you must use it and need only own keys.`
          },
          {
            heading: `5.3 Choosing the right loop`,
            paragraphs: [
              `A short decision list helps. You need the item values of an array or other iterable: for...of. You need the position as well: for...of with entries(), or a classic for loop. You are working through an object: Object.entries with for...of. You do not know the count in advance: while. You must run once first: do...while.`,
              `A classic for loop remains the right tool for stepping by custom amounts, walking backwards or running two pointers. None of these loops is better in general. Each fits a shape.`
            ],
            analogy: `A toolbox has a screwdriver, a hammer and pliers. You can bang a nail in with pliers, but you will wish you had picked up the hammer.`,
            code: `const stock = { pens: 12, ink: 0, paper: 40 };
const lowItems = [];

for (const [name, count] of Object.entries(stock)) {
  if (count < 5) lowItems.push(name);
}

console.log("Reorder: " + lowItems.join(", "));`,
            output: `Reorder: ink`,
            note: `If the loop only builds a new array from an old one, filter() or map() express it more directly.`
          }
        ]
      },
      {
        heading: `6. Infinite loops, hidden traps and the cost of repetition`,
        paragraphs: [
          `An infinite loop is one whose condition never becomes false. In the browser it freezes the tab. In Node it pins a CPU core until you press Ctrl+C. The cause is nearly always the same: the thing the condition reads is never changed, or is changed in a way that skips the exit value.`,
          `Three situations produce most of them: a forgotten or misplaced update, a floating-point counter compared with a strict equality, and a collection that grows while you walk it. All three are easy to prevent if you decide, before writing the loop, how it will end.`,
          `Cost matters too. A loop over n items does about n units of work. A loop nested inside another over the same n does about n times n. For a few hundred items you will not notice. For a hundred thousand, you will.`
        ],
        analogy: `A hamster wheel with no door: the hamster keeps running because nothing in the setup ever lets it off. Putting in a door (a reliable exit condition) or a timer (a safety counter) is the fix.`,
        code: `// Wrong way: 0.1 steps may never land exactly on 1
let steps = 0;
for (let x = 0; x !== 1; x += 0.1) {
  steps += 1;
  if (steps >= 12) {
    console.log("Giving up. x = " + x);
    break;
  }
}

// Right way: compare with <, or count whole steps
for (let i = 0; i < 10; i++) {
  // x would be i / 10
}
console.log("Done");`,
        output: `Giving up. x = 1.0999999999999999
Done`,
        note: `Adding 0.1 ten times gives 0.9999999999999999, so x !== 1 is still true and the loop steps right past 1.`,
        mistakes: [
          `Strict equality as an exit test on a fractional counter. Prefer < or <=, or count in whole numbers and divide.`,
          `Pushing to an array you are looping over with for...of. The iterator keeps finding new elements and never finishes, and eventually Node reports "FATAL ERROR: Reached heap limit Allocation failed".`,
          `Writing while (true) without any reachable break, return or throw.`
        ],
        subsections: [
          {
            heading: `6.1 A safety counter for loops you cannot fully trust`,
            paragraphs: [
              `When the loop depends on outside data, such as a response that says whether there is another page, add a hard ceiling. Real code often does for a hundred pages and then fails loudly. A runaway loop on a server is far worse than a thrown error.`,
              `Think of it as a seatbelt. You hope it never matters, and on the day it does matter, you are glad it was there.`
            ],
            analogy: `A phone charger with an automatic cut-off. If the battery gauge breaks and never reports full, the cut-off still stops the charge after a few hours.`,
            code: `const MAX_PAGES = 5;
let page = 1;
let hasMore = true;

while (hasMore) {
  console.log("Fetching page " + page);
  hasMore = true; // pretend the server never says "done"
  if (page >= MAX_PAGES) {
    console.log("Page limit reached, stopping");
    break;
  }
  page += 1;
}`,
            output: `Fetching page 1
Fetching page 2
Fetching page 3
Fetching page 4
Fetching page 5
Page limit reached, stopping`,
            note: `A loud failure with a clear message beats a silent hang every time.`
          },
          {
            heading: `6.2 Changing a list while you loop over it`,
            paragraphs: [
              `Removing items from an array while walking it forwards by index makes the next element slide into the slot you just visited, and the loop moves past it. Adding items while iterating with for...of can extend the walk forever.`,
              `The safe habits: iterate backwards when deleting by index, or build a new array with filter. When you want to queue extra work during a walk, use a while loop on an explicit queue.`
            ],
            analogy: `Removing books from a shelf while reading the spines left to right. Each time you pull one out the next book shifts into the gap, and you walk right past it.`,
            code: `// Wrong way
const orders = ["ok", "cancelled", "cancelled", "ok"];
for (let i = 0; i < orders.length; i++) {
  if (orders[i] === "cancelled") orders.splice(i, 1);
}
console.log("Wrong:", orders);

// Right way
const orders2 = ["ok", "cancelled", "cancelled", "ok"];
const kept = orders2.filter(status => status !== "cancelled");
console.log("Right:", kept);`,
            output: `Wrong: [ 'ok', 'cancelled', 'ok' ]
Right: [ 'ok', 'ok' ]`,
            note: `The second "cancelled" was skipped because it moved into index 1 after the first one was removed and i had already moved to 2.`
          },
          {
            heading: `6.3 Nested loops and how the work grows`,
            paragraphs: [
              `A loop inside a loop multiplies the passes. Comparing every pair in a list of 1,000 items takes about half a million checks. At 100,000 items that becomes five billion, and your program crawls.`,
              `Often a Set or Map removes the inner loop completely: look up membership in constant time instead of scanning. You will meet this idea again in the data structures lessons, but it is worth feeling it early.`
            ],
            analogy: `Checking every guest against every other guest at a party to find who knows whom takes ages. Handing everyone a name tag and asking them to point out their friends is much faster.`,
            code: `const left = [3, 7, 9, 12];
const right = [7, 12, 15, 3];
let comparisons = 0;
const shared = [];

for (const a of left) {
  for (const b of right) {
    comparisons += 1;
    if (a === b) shared.push(a);
  }
}
console.log("Shared:", shared, "after", comparisons, "comparisons");

const lookup = new Set(right);
console.log("With a Set:", left.filter(n => lookup.has(n)));`,
            output: `Shared: [ 3, 7, 12 ] after 16 comparisons
With a Set: [ 3, 7, 12 ]`,
            note: `For four items it does not matter. The habit matters when the lists grow.`
          }
        ]
      }
    ],
    challenge: `Write a function nextFreeSlot(slots) that takes an array of booleans (true means taken) and returns the index of the first free slot, or -1 when every slot is taken. Then write a second function takenCount(slots) that counts taken slots using continue to skip free ones. Do not use indexOf, find or filter.`,
    solution: `function nextFreeSlot(slots) {
  for (let i = 0; i < slots.length; i++) {
    if (!slots[i]) return i;
  }
  return -1;
}

function takenCount(slots) {
  let count = 0;
  for (const slot of slots) {
    if (!slot) continue;
    count += 1;
  }
  return count;
}

const lot = [true, true, false, true];
console.log(nextFreeSlot(lot), takenCount(lot));
console.log(nextFreeSlot([true, true]), takenCount([]));`,
    miniProject: {
      title: `Cinema seat booking simulator`,
      description: [
        `Build a small simulator that books a party of friends into a cinema hall represented as a grid. Use a labelled loop to find the first row with enough consecutive free seats, a while loop to take that many people from a waiting queue, and a do...while loop to retry with a smaller party if the first request cannot be satisfied.`,
        `The goal is to exercise every loop form from the lesson in one small program: while for the queue, do...while for the retry, for for the grid scan, continue to skip broken seats and break with a label to stop the search.`
      ],
      code: `const hall = [
  ["x", ".", ".", ".", "x"],
  [".", ".", "b", ".", "."],
  ["x", "x", ".", ".", "."]
]; // x = taken, b = broken, . = free

function findBlock(size) {
  let result = null;
  search: for (let row = 0; row < hall.length; row++) {
    let run = 0;
    for (let col = 0; col < hall[row].length; col++) {
      if (hall[row][col] !== ".") { run = 0; continue; }
      run += 1;
      if (run === size) {
        result = { row, start: col - size + 1 };
        break search;
      }
    }
  }
  return result;
}

const queue = ["Asha", "Ravi", "Mei", "Tomas"];
let partySize = queue.length;
let block;
do {
  block = findBlock(partySize);
  if (!block) partySize -= 1;
} while (!block && partySize > 0);

const booked = [];
while (booked.length < partySize && queue.length > 0) {
  booked.push(queue.shift());
}
console.log("Party size booked:", partySize);
console.log("Seats:", block && "row " + block.row + " from seat " + block.start);
console.log("Booked:", booked.join(", "), "| waiting:", queue.length);`,
      output: `Party size booked: 3
Seats: row 0 from seat 1
Booked: Asha, Ravi, Mei | waiting: 1`
    },
    commonMistakes: [
      `Using <= instead of < against array length, so the last pass reads undefined and calculations turn into NaN.`,
      `Forgetting to update the variable the while condition reads, which creates an infinite loop with no warning.`,
      `Adding or removing items from an array while iterating it forwards, so elements are skipped or the loop never ends.`,
      `Using var in a loop header and then creating functions inside the loop, which all share one final value.`,
      `Using for...in to walk an array. The keys are strings and inherited enumerable properties can appear.`,
      `Calling break or continue inside a forEach callback, which is a syntax error because a callback is a function and not a loop.`,
      `Comparing a floating-point counter to an exact number with === or !== as the exit test.`
    ],
    bestPractices: [
      `Decide how the loop ends before you write its body: name the variable that changes and the value that stops it.`,
      `Prefer for...of when you only need the values and a classic for loop when you need the index, a custom step or a reverse walk.`,
      `Declare loop counters with let inside the header so they stay out of the surrounding scope.`,
      `Add a hard iteration cap to any loop that depends on external data such as network pages or user input.`,
      `Keep break and continue to one or two per loop. If you need more, extract a function or use a filter.`,
      `Delete by walking backwards or build a new array with filter instead of changing the array under your feet.`,
      `Reach for a Set or Map when an inner loop only exists to check membership.`
    ],
    prerequisites: [
      `You should be comfortable with variables declared by let and const and with the basic comparison operators.`,
      `You should know how conditions and if statements decide which branch runs, since every loop condition is the same idea.`,
      `A basic feel for arrays and their length property helps, because most examples loop over a list.`
    ],
    summary: [
      `while checks first and may run zero times. do...while runs the body first and always runs at least once.`,
      `The for header is initialisation, condition and final expression. Initialisation runs once, the other two run on every pass.`,
      `let in a for header creates a new binding per iteration, so closures capture the value from their own pass.`,
      `break leaves the nearest loop, continue skips to the next pass, and a label lets either one target an outer loop.`,
      `for...of walks values of iterables, and for...in walks enumerable keys including inherited ones. Use Object.entries for own properties.`,
      `Infinite loops usually come from a missing update, an exact comparison on a float, or growing the collection you are walking.`,
      `Nested loops multiply work. Replace the inner scan with a Set or Map lookup when it only tests membership.`
    ],
    reviewQuestions: [
      {
        question: `What is the difference between while and do...while?`,
        answer: `while evaluates its condition before each pass, so the body may never run. do...while runs the body first and checks the condition afterwards, so the body always runs at least once. They behave identically whenever the condition is true on arrival.`,
        code: `let n = 0;
while (n > 0) { console.log("while"); }
do { console.log("do-while"); } while (n > 0);`
      },
      {
        question: `Why does a for loop with var and setTimeout often print the same number several times, and why does let fix it?`,
        answer: `var is function scoped, so the whole loop shares a single binding and every callback sees its final value. let in a for header creates a fresh binding for each iteration, so each callback keeps the value from its own pass.`
      },
      {
        question: `How do you exit two nested loops at once?`,
        answer: `Label the outer loop and use break label, or move the loops into a function and return. A plain break only leaves the innermost loop.`,
        code: `outer: for (const a of [1, 2]) {
  for (const b of [1, 2]) {
    if (a + b === 3) break outer;
    console.log(a, b);
  }
}`
      },
      {
        question: `Why is for...in a poor choice for arrays?`,
        answer: `It iterates enumerable property names as strings, includes inherited enumerable properties, and its intent is unclear. for...of, a classic for loop or array methods give you the values directly and predictably.`
      }
    ],
    faq: [
      {
        question: `How do I stop an infinite loop in JavaScript?`,
        answer: `In a terminal running Node press Ctrl+C. In a browser tab close it or use the browser task manager. To prevent it, make sure the condition depends on something the body changes, and add an iteration cap when the loop depends on outside data.`
      },
      {
        question: `Which loop is fastest in JavaScript?`,
        answer: `For ordinary data the differences between for, while and for...of are small and modern engines optimise all of them well. Pick the loop that expresses the task most clearly, and only measure if profiling shows a real hotspot.`
      },
      {
        question: `Can I use break inside forEach?`,
        answer: `No. forEach calls a function for each element, and break is only legal inside a loop statement. Use for...of with break, or some() and find(), which stop early.`,
        code: `const found = [4, 8, 15].some(n => {
  console.log("checking", n);
  return n > 5;
});`
      },
      {
        question: `What does a label do in JavaScript?`,
        answer: `A label names a statement, usually a loop, so break or continue can target it from inside a nested loop. It is not a goto and cannot jump to arbitrary places.`
      }
    ],
    furtherReading: [
      { label: `MDN: Loops and iteration guide`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Loops_and_iteration` },
      { label: `MDN: for statement reference`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/for` },
      { label: `MDN: break statement`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/break` },
      { label: `ECMAScript specification: iteration statements`, url: `https://tc39.es/ecma262/` }
    ],
    related: [
      { label: `Conditional branching: if and ?`, path: `/javascript/v1/fundamentals/conditional-branching` },
      { label: `The switch statement`, path: `/javascript/v1/fundamentals/switch` },
      { label: `Functions`, path: `/javascript/v1/fundamentals/functions` },
      { label: `Iterables`, path: `/javascript/v1/primitives-data-types/iterables` }
    ],
    metaTitle: `JavaScript Loops: while, do...while, for | Learnbyte`,
    metaDescription: `Learn JavaScript loops: while, do...while and for, plus break, continue, labels and how to avoid infinite loops, with runnable examples and clear output.`,
    keywords: [`javascript loops`, `while loop`, `do while loop`, `for loop javascript`, `break and continue`, `labeled statements`, `infinite loop`],
    level: 'beginner',
    readTime: 17
  },
  switch: {
    title: `JavaScript switch Statement: Cases, break and default`,
    subtitle: `Choose between many exact values cleanly, and understand strict matching, fall-through, grouped cases and block scope inside cases.`,
    introduction: [
      `Imagine a function that receives a command like "start", "pause" or "reset" and has to do something different for each one. You could write five else-if branches that all repeat the same comparison. The JavaScript switch statement exists for exactly this: one value on the left, a list of exact options on the right. Written well, it reads like a menu.`,
      `Written carelessly, switch is also home to some of the oldest bugs in the language. Cases fall into each other when you forget a break. Values that look equal do not match because the comparison is strict. Two cases declaring the same let variable refuse to compile. This lesson walks through each of these, shows the exact error messages, and ends with the situations where you should not use a switch at all.`,
      `All snippets run in Node 20. Where a snippet would be a syntax error, we compile it inside a try block so you can read the message instead of crashing the file.`
    ],
    sections: [
      {
        heading: `1. How switch picks a branch`,
        paragraphs: [
          `The syntax is switch (expression) { case value: ... default: ... }. JavaScript evaluates the expression once, then compares the result against each case label from top to bottom. The first label that matches is where execution begins. If nothing matches, it jumps to default, or does nothing if there is no default.`,
          `The comparison is strict equality, the same rule as the triple-equals operator. No type conversion happens. The string "5" and the number 5 are different cases. That one fact explains a surprising number of "my switch does nothing" questions.`,
          `Internally you can think of switch as a chain of === checks that then jumps to a position inside the block. Execution does not stop at the next case label. It keeps running statements downward until something ends it: break, return, throw, continue (inside a loop) or the closing brace. That is the part newcomers do not expect.`
        ],
        analogy: `A railway sorting yard has one incoming train and several tracks marked with destination names. The signaller reads the destination once, finds the matching track and sends the train down it. A train with a destination that is not listed goes to the siding at the end.`,
        code: `function describeOrder(status) {
  switch (status) {
    case "placed":
      return "We have your order";
    case "shipped":
      return "On its way";
    case "delivered":
      return "Enjoy!";
    default:
      return "Status unknown";
  }
}

console.log(describeOrder("shipped"));
console.log(describeOrder("lost"));`,
        output: `On its way
Status unknown`,
        note: `The expression is evaluated exactly once. If it has side effects, they happen once, not once per case.`,
        mistakes: [
          `Writing case status === "placed": instead of case "placed":. The case value becomes a boolean, which never strictly equals your string, so no branch matches.`,
          `Putting a comma-separated list after case, such as case "a", "b":. That is a SyntaxError in JavaScript. Stack case labels on separate lines instead.`,
          `Assuming order matters only for default. Case labels are tested top to bottom, so duplicates resolve to the first one.`
        ],
        subsections: [
          {
            heading: `1.1 Reading the anatomy`,
            paragraphs: [
              `A switch has a head (the expression), a body in braces, any number of case labels, and at most one default label. Each case is followed by a colon, not braces, which is why a case does not create its own scope. We come back to that in section 4.`,
              `The statements after a label run as one long list. The labels are just entry points into that list. Once you see a switch as a single list with several doors in, fall-through stops being surprising.`
            ],
            analogy: `A hotel corridor with room doors numbered along one hallway. You walk in through the door matching your key, but there is no wall between rooms, so unless you stop, you keep walking into the next room.`,
            code: `const level = 2;

switch (level) {
  case 1:
    console.log("beginner");
    break;
  case 2:
    console.log("intermediate");
    break;
  case 3:
    console.log("advanced");
    break;
}
console.log("after the switch");`,
            output: `intermediate
after the switch`,
            note: `A switch with no default and no matching case silently does nothing. That is sometimes right and sometimes a hidden bug.`
          },
          {
            heading: `1.2 Strict comparison and why "2" does not match 2`,
            paragraphs: [
              `Form fields, query strings and JSON from certain sources hand you strings even when the value looks numeric. If your cases are numbers, the strings will not match and you will fall straight into default.`,
              `Convert at the boundary: Number(input) before the switch, or write cases as strings if that is what you actually receive. Do not try to guess with loose comparisons.`
            ],
            analogy: `A locker that opens with the number 7 does not open for the word "seven" even though a human knows they mean the same thing. The lock only accepts the exact form it was built for.`,
            code: `function floorName(floor) {
  switch (floor) {
    case 0: return "lobby";
    case 1: return "cafe";
    default: return "unknown floor";
  }
}

console.log(floorName(1));
console.log(floorName("1"));
console.log(floorName(Number("1")));`,
            output: `cafe
unknown floor
cafe`,
            note: `NaN never matches any case, not even case NaN, because NaN is not strictly equal to anything, itself included.`
          },
          {
            heading: `1.3 Case values do not have to be literals`,
            paragraphs: [
              `Case labels are expressions, evaluated when the switch reaches them. You can use constants, enum-like objects or even function calls. In practice, named constants make a switch much easier to read than magic numbers or repeated strings.`,
              `Avoid expensive or side-effecting expressions in case labels. They run in order until a match is found, so what happens depends on how far down the list the match is.`
            ],
            analogy: `A bank teller reads a numbered priority card. A card colour is easier to remember than a code, so the bank prints "GOLD" on the card and the teller matches it to a lane by name.`,
            code: `const Role = { ADMIN: "admin", EDITOR: "editor", VIEWER: "viewer" };

function canDelete(role) {
  switch (role) {
    case Role.ADMIN:
      return true;
    case Role.EDITOR:
    case Role.VIEWER:
      return false;
    default:
      return false;
  }
}

console.log(canDelete(Role.ADMIN), canDelete("editor"), canDelete("guest"));`,
            output: `true false false`,
            note: `Misspell a constant name and you get a ReferenceError or undefined at runtime. Misspell a string literal and you get a silently dead branch. Constants fail louder.`
          }
        ]
      },
      {
        heading: `2. break and the fall-through behaviour`,
        paragraphs: [
          `When a case matches, JavaScript runs from that label to the end of the switch unless it is told to leave. break leaves the switch. return leaves the enclosing function. throw leaves with an exception. If a case has none of these, execution slides into the next case body without checking its label at all.`,
          `That is called fall-through. It is by design inherited from C, and about half of the time it is a bug. The other half it is a tidy way to share code between related cases. The skill is being deliberate: if you fall through on purpose, say so in a comment.`,
          `A useful habit is to end every case with break or return, and to treat a case that does not as suspicious during code review. Many linters have a no-fallthrough rule that flags it automatically.`
        ],
        analogy: `A row of dominoes: tapping the first one knocks over everything after it unless you stand a book in the way. The break statement is the book.`,
        code: `function packingSteps(item) {
  const steps = [];
  switch (item) {
    case "glass":
      steps.push("wrap in paper");
    case "fragile":
      steps.push("add bubble wrap");
    case "standard":
      steps.push("seal the box");
  }
  return steps;
}

console.log(packingSteps("glass"));
console.log(packingSteps("standard"));`,
        output: `[ 'wrap in paper', 'add bubble wrap', 'seal the box' ]
[ 'seal the box' ]`,
        note: `This one is intentional fall-through: glass needs everything fragile needs, and fragile needs everything standard needs. Without a comment, readers will assume it is a mistake.`,
        mistakes: [
          `Forgetting break in the middle case of a menu, so the user who picked "pause" also triggers "stop". The output has an extra line and nothing crashes.`,
          `Adding a break after return. It is unreachable code and a hint that the author was not sure what return does.`,
          `Using break inside an if inside a case and expecting it to leave only the if. It leaves the whole switch.`
        ],
        subsections: [
          {
            heading: `2.1 The accidental fall-through bug`,
            paragraphs: [
              `The classic accident is adding a new case at the end and forgetting to put a break on the previous last case, which used to be harmless because there was nothing after it. Now it falls into your new branch.`,
              `It is also the reason people fear switch. The fix is mechanical: every branch ends explicitly.`
            ],
            analogy: `A bus conductor announces each stop and then tells the driver to continue. If the announcement for stop 2 also includes the speech for stop 3 by mistake, passengers get off in the wrong place.`,
            code: `// Wrong way
function reactionWrong(command) {
  const log = [];
  switch (command) {
    case "pause":
      log.push("paused");
    case "stop":
      log.push("stopped");
      break;
  }
  return log;
}

// Right way
function reactionRight(command) {
  const log = [];
  switch (command) {
    case "pause":
      log.push("paused");
      break;
    case "stop":
      log.push("stopped");
      break;
  }
  return log;
}

console.log(reactionWrong("pause"));
console.log(reactionRight("pause"));`,
            output: `[ 'paused', 'stopped' ]
[ 'paused' ]`,
            note: `No error, no warning. Only the wrong output tells you something is off.`
          },
          {
            heading: `2.2 Grouping cases that share behaviour`,
            paragraphs: [
              `Stacking empty case labels is the one kind of fall-through nobody objects to. Several labels point at the same statements, which is how you say "any of these values do this". The empty cases have no statements of their own to fall through.`,
              `This replaces a long condition like month === 4 || month === 6 || month === 9 || month === 11. Each value gets its own line, which makes it easy to add or remove one.`
            ],
            analogy: `A post office with one window for "parcels, registered mail and money orders". Different slips, same counter.`,
            code: `function daysInMonth(month, isLeapYear) {
  switch (month) {
    case 4:
    case 6:
    case 9:
    case 11:
      return 30;
    case 2:
      return isLeapYear ? 29 : 28;
    default:
      return 31;
  }
}

console.log(daysInMonth(6, false), daysInMonth(2, true), daysInMonth(12, false));`,
            output: `30 29 31`,
            note: `Here default handles the seven 31-day months. That is compact, but it also swallows invalid months like 13. Decide whether that is acceptable.`
          },
          {
            heading: `2.3 return instead of break inside functions`,
            paragraphs: [
              `When a switch sits inside a function whose job is to produce a value, return from every case. The function ends there, so you do not need a break and you cannot fall through by accident.`,
              `This also removes the need for a temporary variable that every case assigns. The function becomes a simple table: input on the left, result on the right.`
            ],
            analogy: `A vending machine does not hold the can inside for later. It drops it in the tray the moment you press the button, and the transaction is over.`,
            code: `function shippingFee(zone, weightKg) {
  switch (zone) {
    case "local":
      return weightKg <= 1 ? 3 : 5;
    case "national":
      return 8 + weightKg * 1.5;
    case "international":
      return 25 + weightKg * 4;
    default:
      return null;
  }
}

console.log(shippingFee("local", 0.5));
console.log(shippingFee("national", 2));
console.log(shippingFee("moon", 1));`,
            output: `3
11
null`,
            note: `With every case returning, a missing default means the function returns undefined for unknown input. Add a default so callers always get a defined result.`
          }
        ]
      },
      {
        heading: `3. The default clause`,
        paragraphs: [
          `default runs when no case label matched. It is optional and only one is allowed per switch. Whether to include one depends on what an unexpected value means in your program. For user input, a polite fallback is natural. For a value that your own code controls, an unknown value means a bug, and throwing an error finds it early.`,
          `default can sit anywhere in the list, not only at the end. JavaScript tests all the case labels first and only then jumps to default, so its position does not change which branch is chosen. Its position does matter for fall-through, because execution continues in source order from wherever it starts.`,
          `Put default last. It is what every reader expects, and it avoids the odd case where a case falls into a default higher up the file.`
        ],
        analogy: `The "other enquiries" desk at an airport. It does not take priority over anyone, and it only gets you if no specific desk fits.`,
        code: `function printerStatus(code) {
  switch (code) {
    case 0: return "idle";
    case 1: return "printing";
    case 2: return "out of paper";
    default: return "unknown code " + code;
  }
}

console.log(printerStatus(2));
console.log(printerStatus(99));`,
        output: `out of paper
unknown code 99`,
        note: `Including the offending value in the message turns a vague failure into something you can search for in logs.`,
        mistakes: [
          `Using default to catch every invalid value without logging anything. Bugs disappear into it. Log or throw something identifiable.`,
          `Writing two default labels in the same switch. That is a SyntaxError: "More than one default clause in switch statement".`
        ],
        subsections: [
          {
            heading: `3.1 A friendly fallback`,
            paragraphs: [
              `When the value comes from a human, such as a menu choice, an unknown value is normal and not an error. A fallback message is the right response and the program carries on.`,
              `Keep the fallback specific: tell the user what the valid options are, not just that something went wrong.`
            ],
            analogy: `A waiter who hears an order for something that is not on the menu says "we do not have that, but we do have soup or salad", and does not storm off.`,
            code: `function menuAction(key) {
  switch (key.toLowerCase()) {
    case "n": return "new file";
    case "o": return "open file";
    case "q": return "quit";
    default: return "Unknown key '" + key + "'. Try n, o or q.";
  }
}

console.log(menuAction("O"));
console.log(menuAction("z"));`,
            output: `open file
Unknown key 'z'. Try n, o or q.`,
            note: `Normalising with toLowerCase before the switch keeps the case list short.`
          },
          {
            heading: `3.2 Throwing on impossible values`,
            paragraphs: [
              `If the set of values is closed and controlled by your own code, a value outside it is a bug. Throwing in default converts a silent wrong answer into a loud, early, traceable error.`,
              `This is especially valuable after you add a new status somewhere and forget one of the switches that depends on it.`
            ],
            analogy: `A smoke alarm. You hope it never goes off, but you really want it when something unexpected happens, and not a note on the fridge three days later.`,
            code: `function tierDiscount(tier) {
  switch (tier) {
    case "bronze": return 0;
    case "silver": return 5;
    case "gold": return 10;
    default:
      throw new Error("Unhandled tier: " + tier);
  }
}

try {
  console.log(tierDiscount("gold"));
  console.log(tierDiscount("platinum"));
} catch (err) {
  console.log(err.message);
}`,
            output: `10
Unhandled tier: platinum`,
            note: `In TypeScript you can make the compiler enforce this with a never check in the default branch.`
          },
          {
            heading: `3.3 default in the middle`,
            paragraphs: [
              `Because case labels are all tested before default is used, you can legally write default anywhere. Execution then proceeds from that spot in source order, so a default placed in the middle without a break falls into the case beneath it.`,
              `This is almost never a good idea. The example shows what happens so you can recognise it when you meet it in someone else's code.`
            ],
            analogy: `A set of numbered fire doors with the emergency exit sign in the middle of the corridor. It works, but people looking for it at the end will walk straight past.`,
            code: `function odd(value) {
  const seen = [];
  switch (value) {
    case 1:
      seen.push("one");
      break;
    default:
      seen.push("default");
    case 2:
      seen.push("two");
  }
  return seen;
}

console.log(odd(1));
console.log(odd(2));
console.log(odd(7));`,
            output: `[ 'one' ]
[ 'two' ]
[ 'default', 'two' ]`,
            note: `For 7, nothing matched, so it entered at default and fell through into case 2. Put default last and end it with break.`
          }
        ]
      },
      {
        heading: `4. Block scope inside cases`,
        paragraphs: [
          `Here is a gotcha that surprises even people who have used switch for years. The braces of a switch create one block. The case labels inside do not create blocks. Everything declared with let, const or class directly under a case belongs to that single shared block.`,
          `Two consequences follow. First, declaring the same name with let or const under two different cases is a SyntaxError, because it is the same scope: "Identifier 'x' has already been declared". Second, a declaration under one case is still in the temporal dead zone when a different case runs, so reading it throws a ReferenceError.`,
          `The fix is simple and worth making a habit: wrap the body of any case that declares a variable in its own braces. Each pair of braces is a block, and each block has its own scope.`
        ],
        analogy: `Open-plan office with desks in rows. A nameplate on one desk is visible across the whole floor, so two people cannot both be "Sam". Putting up partition walls, one per desk, lets each have their own Sam.`,
        code: `function describe(kind) {
  switch (kind) {
    case "circle": {
      const label = "round";
      return label;
    }
    case "square": {
      const label = "angular";
      return label;
    }
    default:
      return "unknown";
  }
}

console.log(describe("circle"), describe("square"));`,
        output: `round angular`,
        note: `Braces after the colon are the standard fix, and they cost nothing at runtime.`,
        mistakes: [
          `Declaring const total in two cases without braces. The file fails to load at all with "SyntaxError: Identifier 'total' has already been declared".`,
          `Using let in one case and reading it in another. You get "ReferenceError: Cannot access 'discount' before initialization".`
        ],
        subsections: [
          {
            heading: `4.1 The redeclaration error`,
            paragraphs: [
              `Because every case shares one block, two lets with the same name collide. This is a syntax error, caught before any code runs, so the whole file fails. The snippet compiles the code inside new Function so you can see the message safely.`,
              `The same applies to const and class. Only var and function declarations escape this, with their own, different problems.`
            ],
            analogy: `Two people each trying to register the same username in a single shared chat room. The second one is turned away immediately, before saying a word.`,
            code: `const source = \`
  switch (kind) {
    case "a":
      let label = "first";
      break;
    case "b":
      let label = "second";
      break;
  }
\`;

try {
  new Function("kind", source);
} catch (err) {
  console.log(err.name + ": " + err.message);
}`,
            output: `SyntaxError: Identifier 'label' has already been declared`,
            note: `The error shows up when the file is parsed, not when the switch is reached, so tests that never hit the case still fail.`
          },
          {
            heading: `4.2 The temporal dead zone across cases`,
            paragraphs: [
              `Even if you use different names, a let in case "a" exists in the shared scope from the start of the block, but it is uninitialised until execution passes through that line. Jump straight to case "b" and read the variable, and you hit the dead zone.`,
              `This is the runtime sibling of the syntax error above. It appears only for the specific path that skips the declaration.`
            ],
            analogy: `A gift tag already printed with your name on a present that has not been wrapped yet. The tag exists, but you cannot take the gift until it has been prepared.`,
            code: `function cartNote(action) {
  switch (action) {
    case "discount":
      let rate = 0.1;
      return "rate " + rate;
    case "check":
      return "rate is " + rate;
  }
}

try {
  console.log(cartNote("discount"));
  console.log(cartNote("check"));
} catch (err) {
  console.log(err.name + ": " + err.message);
}`,
            output: `rate 0.1
ReferenceError: Cannot access 'rate' before initialization`,
            note: `Wrapping each case in braces would turn the second read into a clearer "rate is not defined" error, which at least points to the real problem.`
          },
          {
            heading: `4.3 Extracting case bodies into functions`,
            paragraphs: [
              `When a case needs more than a few lines or a few variables, move that body into a named function. The switch then reads as a table of names, and block scope problems vanish because each function has its own scope.`,
              `This also makes each behaviour testable by itself, without needing to construct the right switch input.`
            ],
            analogy: `A receptionist who reads your request and hands it to the right department, instead of trying to do the plumbing, accounting and legal work at the front desk.`,
            code: `function applyRefund(order) {
  const fee = order.total > 100 ? 0 : 5;
  return order.total - fee;
}

function applyExchange(order) {
  const note = "exchange for " + order.item;
  return note;
}

function handleReturn(type, order) {
  switch (type) {
    case "refund": return applyRefund(order);
    case "exchange": return applyExchange(order);
    default: return "not supported";
  }
}

const order = { item: "kettle", total: 60 };
console.log(handleReturn("refund", order));
console.log(handleReturn("exchange", order));`,
            output: `55
exchange for kettle`,
            note: `Each helper can declare its own fee or note without clashing with anything.`
          }
        ]
      },
      {
        heading: `5. switch (true), lookup tables and when not to use switch`,
        paragraphs: [
          `Because case labels are expressions, you can write switch (true) and put conditions in the labels. The first label whose condition strictly equals true wins. It lets you express ranges in a switch layout. Some teams like it, many find it confusing. An if...else if chain says the same thing more plainly.`,
          `If every case simply maps one key to one value, you do not need control flow at all. A plain object or a Map is shorter, data driven and easy to extend. A map of functions replaces a switch that dispatches behaviour.`,
          `Use switch when you branch on one value against a handful of exact options and some cases do more than return a value. Use if...else for ranges and combined conditions. Use a lookup for pure key to value mapping. Engines may compile dense integer switches into a jump table, but do not pick switch for speed. Pick it for clarity.`
        ],
        analogy: `You can use a Swiss army knife to open a letter, but you reach for the letter opener when you open mail every day. Each tool fits a shape of job.`,
        code: `function gradeFor(score) {
  switch (true) {
    case score >= 90: return "A";
    case score >= 75: return "B";
    case score >= 60: return "C";
    default: return "F";
  }
}

console.log(gradeFor(93), gradeFor(76), gradeFor(41));`,
        output: `A B F`,
        note: `Order matters. If you put score >= 60 first, a score of 93 would be graded C.`,
        mistakes: [
          `Switching on a truthy non-boolean with case score > 90, such as switch (score). Cases become true or false and never equal the score, so nothing matches. You must switch on true.`,
          `Using switch where a lookup object would do, then repeating return in a dozen cases.`
        ],
        subsections: [
          {
            heading: `5.1 Ranges: switch (true) versus if...else`,
            paragraphs: [
              `Here is the same ranges problem written as if...else. For most readers the chain is shorter and clearer. switch (true) is a style choice, not a feature. The important rule is that you must watch the order and every label must evaluate to an actual boolean, since the match is strict.`,
              `If a label returns a truthy non-boolean, such as a number or string, it will not equal true and the case is skipped.`
            ],
            analogy: `Sorting letters into slots for "under 100 grams", "under 500 grams" and "heavier". You check the lightest slot first and send each letter to the first one that fits.`,
            code: `function postage(grams) {
  if (grams < 100) return 1.2;
  else if (grams < 500) return 2.5;
  else return 6;
}

function postageSwitch(grams) {
  switch (true) {
    case grams < 100: return 1.2;
    case grams < 500: return 2.5;
    default: return 6;
  }
}

console.log(postage(80), postageSwitch(80));
console.log(postage(300), postageSwitch(300));
console.log(postage(900), postageSwitch(900));`,
            output: `1.2 1.2
2.5 2.5
6 6`,
            note: `Same behaviour, so choose the version your team finds easier to read.`
          },
          {
            heading: `5.2 A lookup object instead of a switch`,
            paragraphs: [
              `When each case does nothing but return a constant, put the pairs in an object. It is easier to scan and to extend, and you can export it for other modules to use.`,
              `Check keys with Object.hasOwn before trusting user-supplied names. Otherwise an input like "constructor" or "toString" finds inherited properties on a plain object.`
            ],
            analogy: `A phone's contact list. Nobody writes a program that says "if the name is Mum, dial this number". You look it up in the list.`,
            code: `const currencySymbol = {
  usd: "$",
  eur: "€",
  inr: "₹"
};

function symbolFor(code) {
  const key = code.toLowerCase();
  return Object.hasOwn(currencySymbol, key) ? currencySymbol[key] : "?";
}

console.log(symbolFor("EUR"), symbolFor("inr"), symbolFor("toString"));`,
            output: `€ ₹ ?`,
            note: `Without Object.hasOwn, symbolFor("toString") would return a function.`
          },
          {
            heading: `5.3 A map of handlers`,
            paragraphs: [
              `A lookup that stores functions replaces a switch that runs code. A new command is one new entry, and the dispatcher never changes. A Map is a good fit when keys are not strings or when you want insertion order and no prototype surprises.`,
              `This is where switch tends to grow out of control in big programs. If the switch keeps gaining cases every sprint, switch to a table.`
            ],
            analogy: `A restaurant kitchen with a card for each dish listing who cooks it. A new dish is a new card, and the head chef does not need to relearn the entire floor plan.`,
            code: `const handlers = new Map([
  ["add", (a, b) => a + b],
  ["sub", (a, b) => a - b],
  ["mul", (a, b) => a * b]
]);

function calculate(op, a, b) {
  const run = handlers.get(op);
  if (!run) throw new Error("Unknown operation: " + op);
  return run(a, b);
}

console.log(calculate("mul", 6, 7));
try { calculate("pow", 2, 3); } catch (e) { console.log(e.message); }`,
            output: `42
Unknown operation: pow`,
            note: `You lose fall-through, which is nearly always what you wanted anyway.`
          }
        ]
      }
    ],
    challenge: `Write a function seatPrice(category, hour) for a cinema. Use a switch on category: "standard" costs 8, "premium" and "recliner" share the price 12, "vip" costs 20, and anything else throws an Error naming the category. If the hour is before 12, take 2 off the price. Wrap case bodies in braces if you declare variables.`,
    solution: `function seatPrice(category, hour) {
  let price;
  switch (category) {
    case "standard":
      price = 8;
      break;
    case "premium":
    case "recliner":
      price = 12;
      break;
    case "vip":
      price = 20;
      break;
    default:
      throw new Error("Unknown category: " + category);
  }
  return hour < 12 ? price - 2 : price;
}

console.log(seatPrice("standard", 19));
console.log(seatPrice("recliner", 10));
try { seatPrice("balcony", 18); } catch (e) { console.log(e.message); }`,
    miniProject: {
      title: `Metro fare calculator`,
      description: [
        `Build a fare calculator for a small metro system. The fare depends on the zone, with some zones sharing a rate, and on the passenger type. A closed set of passenger types is handled by a switch that throws on unknown values, and a switch (true) block adds a late-night surcharge for certain hours.`,
        `The mini-project combines strict matching, grouped cases, default throwing, braces around cases that declare variables and a lookup for the display names.`
      ],
      code: `const zoneNames = { 1: "City", 2: "Suburb", 3: "Airport" };

function baseFare(zone) {
  switch (zone) {
    case 1:
    case 2:
      return 2.5;
    case 3:
      return 6;
    default:
      throw new Error("Unknown zone: " + zone);
  }
}

function passengerFactor(type) {
  switch (type) {
    case "adult":
      return 1;
    case "student": {
      const discount = 0.5;
      return 1 - discount;
    }
    case "senior": {
      const discount = 0.6;
      return 1 - discount;
    }
    default:
      throw new Error("Unknown passenger type: " + type);
  }
}

function surcharge(hour) {
  switch (true) {
    case hour >= 23 || hour < 5: return 1.5;
    case hour >= 17 && hour < 19: return 0.5;
    default: return 0;
  }
}

function fare(zone, type, hour) {
  const total = baseFare(zone) * passengerFactor(type) + surcharge(hour);
  return zoneNames[zone] + ": " + total.toFixed(2);
}

console.log(fare(1, "adult", 8));
console.log(fare(3, "student", 18));
console.log(fare(2, "senior", 23));
try { fare(9, "adult", 8); } catch (e) { console.log(e.message); }`,
      output: `City: 2.50
Airport: 3.50
Suburb: 2.50
Unknown zone: 9`
    },
    commonMistakes: [
      `Forgetting break so one case falls into the next and runs extra statements, with no error to warn you.`,
      `Expecting loose matching. A string "1" never matches case 1 because the comparison is strict equality.`,
      `Declaring let or const with the same name in two cases without braces, which fails with "Identifier has already been declared".`,
      `Reading a let declared under a different case and hitting the temporal dead zone.`,
      `Leaving out default in a function that must always return a value, so unknown input yields undefined.`,
      `Writing case conditions like case x > 5 inside a plain switch (x). The label is a boolean and never equals x.`,
      `Using switch for long key-to-value mappings that would be clearer in an object or Map.`,
      `Trying to list several values after one case with commas, which is a syntax error.`
    ],
    bestPractices: [
      `End every case with break, return or throw, and add a comment when you fall through on purpose.`,
      `Put braces around any case body that declares a variable.`,
      `Normalise input types before the switch, for example Number(value) or value.toLowerCase().`,
      `Place default last, and either log, return a safe fallback or throw, depending on whether the input can be controlled.`,
      `Use named constants for case values that appear in more than one place.`,
      `Move large case bodies into named functions so the switch only chooses.`,
      `Prefer if...else for ranges and a lookup object or Map for plain key-to-value or key-to-function mappings.`
    ],
    prerequisites: [
      `You should know how if and else branches work and how to compare values with strict equality.`,
      `You should be comfortable with functions that take parameters and return values, since most switches live inside one.`,
      `Knowing the difference between let, const and block scope will make section 4 easier.`
    ],
    summary: [
      `switch evaluates its expression once and compares it with each case label using strict equality, so "1" and 1 are different.`,
      `Execution starts at the matching label and continues downward until break, return, throw or the end of the block.`,
      `Stacking empty case labels is the clean way to share behaviour. Anything else that falls through deserves a comment.`,
      `default runs when no label matches. It can sit anywhere, but put it last, and decide whether it falls back or throws.`,
      `All cases share one block scope. Wrap case bodies that declare variables in their own braces.`,
      `switch (true) works for ranges but is a matter of taste, and order of labels matters.`,
      `Plain mappings are shorter as objects or Maps, and growing switches of behaviour often become handler tables.`
    ],
    reviewQuestions: [
      {
        question: `What kind of comparison does switch use?`,
        answer: `Strict equality, the same as ===. No type conversion happens, so the number 5 and the string "5" are different, and NaN never matches anything.`,
        code: `switch ("5") {
  case 5: console.log("number five"); break;
  case "5": console.log("string five"); break;
}`
      },
      {
        question: `What is fall-through and when is it useful?`,
        answer: `If a matching case does not end with break, return or throw, execution continues into the next case body without testing its label. It is useful for grouping labels that share code, or for cumulative steps, and a bug when forgotten.`
      },
      {
        question: `Why can two cases not both declare const result?`,
        answer: `The whole switch body is one block and case labels do not create new scopes, so both declarations land in the same scope. Wrapping each case body in braces gives each its own scope.`,
        code: `const kind = "a";
switch (kind) {
  case "a": { const result = 1; break; }
  case "b": { const result = 2; break; }
}`
      },
      {
        question: `How would you replace a long switch that returns a constant per key?`,
        answer: `Use an object or a Map as a lookup table. Guard against inherited keys with Object.hasOwn on plain objects. If the values are functions, the table doubles as a dispatcher.`
      }
    ],
    faq: [
      {
        question: `Can I use switch with strings in JavaScript?`,
        answer: `Yes. Strings are compared with strict equality, so case labels must match exactly, including capitalisation. Normalise with toLowerCase or trim first if the input is user-typed.`
      },
      {
        question: `Is switch faster than if else in JavaScript?`,
        answer: `Not reliably. Engines may optimise either form. For a handful of branches there is no difference you will notice, so choose the one that reads best.`
      },
      {
        question: `Do I need a default case in every switch?`,
        answer: `Not required, but it is a good habit. Without one, an unexpected value passes through silently. Add a default that returns a fallback or throws, depending on how controlled the input is.`
      },
      {
        question: `Can a switch case contain a range like 1 to 10?`,
        answer: `Not directly. Use switch (true) with comparison labels, or if...else if, which is usually clearer for ranges.`,
        code: `const n = 7;
switch (true) {
  case n >= 1 && n <= 10:
    console.log("in range");
    break;
}`
      }
    ],
    furtherReading: [
      { label: `MDN: switch statement reference`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/switch` },
      { label: `MDN: Control flow and error handling guide`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Control_flow_and_error_handling` },
      { label: `MDN: Strict equality operator`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Strict_equality` },
      { label: `ECMAScript specification: the switch statement`, url: `https://tc39.es/ecma262/` }
    ],
    related: [
      { label: `Conditional branching: if and ?`, path: `/javascript/v1/fundamentals/conditional-branching` },
      { label: `Comparisons`, path: `/javascript/v1/fundamentals/comparisons` },
      { label: `Loops: while and for`, path: `/javascript/v1/fundamentals/loops` },
      { label: `Functions`, path: `/javascript/v1/fundamentals/functions` }
    ],
    metaTitle: `JavaScript switch Statement Explained | Learnbyte`,
    metaDescription: `Understand the JavaScript switch statement: strict comparison, break and fall-through, grouped cases, default and block scope, with runnable examples.`,
    keywords: [`javascript switch statement`, `switch case break`, `switch fall through`, `switch default`, `switch true`, `strict equality`],
    level: 'beginner',
    readTime: 17
  },
  functions: {
    title: `JavaScript Functions: Parameters, Return Values and Pure Functions`,
    subtitle: `Write functions that take clear inputs, hand back clear results, and do not surprise the code that calls them.`,
    introduction: [
      `Any program longer than a screenful needs a way to give a piece of work a name, so you can run it again without retyping it. JavaScript functions are that tool. A function takes some inputs, does something with them, and optionally hands back a result. Everything else in the language, from callbacks to classes to Angular services, is built on top of that small idea.`,
      `This lesson covers JavaScript functions from the ground up: declaring and calling them, parameters and default values, what return really does, hoisting, how naming affects readability, and the difference between a function that only calculates and one that changes things around it. The last topic, side effects and pure functions, is the one that separates tidy code from code you are afraid to touch.`,
      `You will see real error messages along the way, because most function bugs show up as the same handful of messages. Every snippet runs in Node 20.`
    ],
    sections: [
      {
        heading: `1. Declaring and calling a function`,
        paragraphs: [
          `A function declaration starts with the function keyword, then a name, a list of parameters in parentheses and a body in braces. Writing it does not run anything. It only registers the name. The body executes each time you call the function by putting parentheses after its name.`,
          `When you call a function, JavaScript creates a fresh execution context: a new scope holding the parameters and any variables declared inside, plus a link to the scope where the function was defined. When the body finishes or hits return, that scope is discarded unless something still refers to it (that is how closures work, covered in their own lesson).`,
          `The difference between the name and the call matters. addTax is the function itself, a value you can pass around. addTax(100) is the result of running it. Mixing these up is one of the most common beginner bugs.`
        ],
        analogy: `A recipe card in a kitchen drawer. Writing the card does not cook anything. Every time someone follows the card with fresh ingredients, a new dish is made, and the card is unchanged.`,
        code: `function calculateTotal(unitPrice, quantity) {
  return unitPrice * quantity;
}

const lineOne = calculateTotal(12, 3);
const lineTwo = calculateTotal(4.5, 2);
console.log(lineOne, lineTwo, lineOne + lineTwo);`,
        output: `36 9 45`,
        note: `Calling a function with fewer arguments than parameters does not throw. The missing ones are undefined.`,
        mistakes: [
          `Forgetting the parentheses. console.log(calculateTotal) prints [Function: calculateTotal] instead of a number.`,
          `Calling a name that does not exist or is spelled differently, which gives "ReferenceError: calculatTotal is not defined".`,
          `Calling something that is not a function, such as a number, which gives "TypeError: total is not a function".`
        ],
        subsections: [
          {
            heading: `1.1 Anatomy of a declaration`,
            paragraphs: [
              `The pieces are the keyword, the name, the parameter list, and the body. Parameters are variable names that exist only inside the function. Arguments are the actual values you pass when calling.`,
              `Keep the vocabulary straight. People mix the two terms all the time and it does not matter in conversation, but it helps when reading error messages and documentation.`
            ],
            analogy: `A form with blank boxes labelled "name" and "age" is the parameter list. A filled-in form with "Priya" and "34" is the set of arguments.`,
            code: `function formatBookLine(title, author, year) {
  return title + " by " + author + " (" + year + ")";
}

console.log(formatBookLine("Kindred", "Octavia Butler", 1979));`,
            output: `Kindred by Octavia Butler (1979)`,
            note: `Arguments are matched to parameters by position, not by name.`
          },
          {
            heading: `1.2 Referencing a function versus calling it`,
            paragraphs: [
              `Without parentheses you get the function object. With parentheses you run it. This difference is why you pass a function to setTimeout or addEventListener without parentheses: you want the system to call it later, not call it now and hand over the result.`,
              `A good sanity check: if you see undefined where you expected behaviour, check whether you called a function that returns nothing, and if you see a function printed, check for missing parentheses.`
            ],
            analogy: `Giving someone your phone number is not the same as phoning them. The number is a way to reach you later. Dialling it is the call.`,
            code: `function sayHello() {
  return "hello";
}

console.log(typeof sayHello);
console.log(typeof sayHello());
console.log(sayHello.name);`,
            output: `function
string
sayHello`,
            note: `Functions are objects. They have properties such as name and length.`
          },
          {
            heading: `1.3 Nested helper functions`,
            paragraphs: [
              `You can declare a function inside another function. The inner one is visible only inside the outer body, which keeps helpers private. It can read the outer function's variables, which is useful but also easy to overdo.`,
              `Use nested helpers when the helper only makes sense inside one function. If another part of the program could use it, move it out and give it its own name at module level.`
            ],
            analogy: `A chef's private prep trick, like how they keep chopped herbs ready, is part of one dish's method. It is not on the restaurant menu.`,
            code: `function packParcel(items) {
  function weightOf(item) {
    return item.kg * item.count;
  }

  let total = 0;
  for (const item of items) total += weightOf(item);
  return total;
}

console.log(packParcel([{ kg: 0.5, count: 4 }, { kg: 2, count: 1 }]));`,
            output: `4`,
            note: `weightOf is not visible outside packParcel. Calling it there gives a ReferenceError.`
          }
        ]
      },
      {
        heading: `2. Parameters, arguments and default values`,
        paragraphs: [
          `JavaScript does not check how many arguments you pass. Extra arguments are ignored (but still reachable through rest parameters). Missing ones become undefined. There are no types on parameters, so a function must defend itself if it needs a particular shape of input.`,
          `Default parameters, written as name = value in the parameter list, apply only when the argument is undefined: either omitted, or passed explicitly as undefined. They do not apply to null, 0, false or an empty string. That is usually what you want, because 0 is a legitimate quantity.`,
          `Defaults are evaluated when the function is called, not when it is defined, and they can refer to earlier parameters. So each call gets its own fresh default, which matters for objects and arrays: a default of [] creates a new array every time, unlike the old trick of mutating a shared one.`
        ],
        analogy: `A coffee order where "no milk preference" means the barista uses the standard milk. If you say "no milk", that is an explicit answer and they do not substitute the default.`,
        code: `function greetMember(name = "guest", greeting = "Welcome") {
  return greeting + ", " + name + "!";
}

console.log(greetMember());
console.log(greetMember("Lena"));
console.log(greetMember(undefined, "Hi"));
console.log(greetMember(null));`,
        output: `Welcome, guest!
Welcome, Lena!
Hi, guest!
Welcome, null!`,
        note: `null counts as a real value. If null should also mean "use the default", write that rule yourself with ??.`,
        mistakes: [
          `Using value || default for numbers. A deliberate 0 is replaced by the default. Use a default parameter or ??.`,
          `Putting a defaulted parameter before a required one and then trying to skip it. You must pass undefined explicitly to get the default.`,
          `Relying on the legacy arguments object in arrow functions, which do not have one and throw "ReferenceError: arguments is not defined" at module level.`
        ],
        subsections: [
          {
            heading: `2.1 Missing and extra arguments`,
            paragraphs: [
              `No error is raised when the counts do not match. Missing parameters are undefined, so any arithmetic on them gives NaN. Extra arguments are quietly dropped.`,
              `That leniency is convenient and dangerous. When a function needs two numbers, check that you really got them, and throw a clear error if not.`
            ],
            analogy: `A shop till that accepts any number of coins you put on the counter. If you hand over too few, it just ends up short. If you hand over extra ones it ignores them.`,
            code: `function rectangleArea(width, height) {
  return width * height;
}

console.log(rectangleArea(4, 5));
console.log(rectangleArea(4));
console.log(rectangleArea(4, 5, 99));
console.log(rectangleArea.length);`,
            output: `20
NaN
20
2`,
            note: `function.length is the number of parameters before the first default or rest parameter.`
          },
          {
            heading: `2.2 Defaults that depend on earlier parameters`,
            paragraphs: [
              `A default can be any expression, including one that uses parameters on its left. This keeps related values consistent without extra lines in the body.`,
              `The default is evaluated on each call, so a function call or a new object in the default really does run fresh every time.`
            ],
            analogy: `A hotel booking form where the check-out date defaults to the day after check-in. Change the check-in and the default follows.`,
            code: `function bookRoom(guest, nights = 1, deposit = nights * 20) {
  return guest + ": " + nights + " night(s), deposit " + deposit;
}

console.log(bookRoom("Omar"));
console.log(bookRoom("Omar", 3));
console.log(bookRoom("Omar", 3, 0));`,
            output: `Omar: 1 night(s), deposit 20
Omar: 3 night(s), deposit 60
Omar: 3 night(s), deposit 0`,
            note: `Passing 0 as the deposit kept 0, because defaults only replace undefined.`
          },
          {
            heading: `2.3 Rest parameters for any number of arguments`,
            paragraphs: [
              `A final parameter written with three dots collects all remaining arguments into a real array. Unlike the old arguments object, it is a true array with map, filter and reduce, and it works in arrow functions.`,
              `Use it for functions that naturally take a list, like a sum or a logger. For a fixed set of related options, pass an object instead.`
            ],
            analogy: `A cashier's bag for "everything else": the named items go in their own slots, and every other item lands in the general bag.`,
            code: `function sumCart(discountPercent, ...prices) {
  const subtotal = prices.reduce((sum, price) => sum + price, 0);
  return subtotal * (1 - discountPercent / 100);
}

console.log(sumCart(10, 20, 30, 50));
console.log(sumCart(0));`,
            output: `90
0`,
            note: `With no extra arguments, the rest array is empty and reduce with an initial value returns 0 safely.`
          }
        ]
      },
      {
        heading: `3. Returning values`,
        paragraphs: [
          `return stops the function at once and sends a value to the caller. Any statements after it in the same path never run. If a function finishes without hitting a return, or hits a bare return, the result is undefined.`,
          `That is a bigger deal than it sounds. console.log shows a value to a human, while return gives it to the program. A function that only logs its answer cannot be used inside another expression. Beginners often log inside a function and then wonder why the variable that stores the call is undefined.`,
          `One more trap is automatic semicolon insertion. If a return is followed by a line break and then the value, JavaScript inserts a semicolon after return, and the function returns undefined. Start the value on the same line as return.`
        ],
        analogy: `A bakery order. A baker who shows you the cake through the window but does not hand it over has not given you anything you can carry home.`,
        code: `function priceWithTax(price) {
  const total = price * 1.2;
  console.log("computed " + total);
}

function priceWithTaxReturn(price) {
  return price * 1.2;
}

const a = priceWithTax(50);
const b = priceWithTaxReturn(50);
console.log(a, b);`,
        output: `computed 60
undefined 60`,
        note: `A function can have several return statements, but it only ever executes one per call.`,
        mistakes: [
          `Putting the returned expression on the next line. return followed by a newline returns undefined, and the expression below is never run.`,
          `Logging instead of returning and then using the result, which gives "TypeError: Cannot read properties of undefined".`,
          `Returning different types on different paths, such as a number on success and a string on failure, which forces every caller to guess.`
        ],
        subsections: [
          {
            heading: `3.1 When a function returns undefined`,
            paragraphs: [
              `Falling off the end of a function body returns undefined. So does return; with no value. This is how the language signals "no result", and it is not an error.`,
              `Functions that exist for their effect, such as saving a file, often return nothing. That is fine, as long as nobody tries to use the result.`
            ],
            analogy: `Dropping a letter in a postbox. You get nothing back in your hand, and nothing is expected.`,
            code: `function noteVisit(log, visitor) {
  log.push(visitor);
}

const visits = [];
const result = noteVisit(visits, "Zoe");
console.log(result, visits);`,
            output: `undefined [ 'Zoe' ]`,
            note: `If a function should compute something, make sure every path ends in a return.`
          },
          {
            heading: `3.2 Early returns and guard clauses`,
            paragraphs: [
              `Instead of nesting the main logic inside several ifs, check for bad input at the top and return immediately. The rest of the function can then assume the input is fine. This keeps indentation shallow and the happy path easy to read.`,
              `Decide what the early return gives back: a sentinel value, null, or an object that carries the reason. Whatever you choose, be consistent.`
            ],
            analogy: `A security desk at a building entrance. If you do not have a pass, you are turned back at the door. Once inside, nobody keeps asking again on every floor.`,
            code: `function ticketPrice(age, isMember) {
  if (!Number.isFinite(age) || age < 0) return null;
  if (age < 5) return 0;
  if (isMember) return 6;
  return age >= 65 ? 7 : 10;
}

console.log(ticketPrice(3, false));
console.log(ticketPrice(30, true));
console.log(ticketPrice(70, false));
console.log(ticketPrice(-2, false));`,
            output: `0
6
7
null`,
            note: `Each return ends the function, so there is no need for else after them.`
          },
          {
            heading: `3.3 Returning several values`,
            paragraphs: [
              `A function returns one value. To hand back more than one piece of information, return an object or an array. An object with named fields is usually clearer, because callers can destructure it by name and the order does not matter.`,
              `For results that can fail, a shape such as { ok, value, error } tells the caller everything in one place.`
            ],
            analogy: `A receipt lists items, tax and total on a single slip, rather than giving you three separate pieces of paper.`,
            code: `function summarizeMarks(marks) {
  const total = marks.reduce((sum, m) => sum + m, 0);
  return {
    total,
    average: total / marks.length,
    highest: Math.max(...marks)
  };
}

const { average, highest } = summarizeMarks([62, 88, 75]);
console.log(average.toFixed(1), highest);`,
            output: `75.0 88`,
            note: `Destructuring in the call site means you only pull out the fields you need.`
          }
        ]
      },
      {
        heading: `4. Hoisting and scope`,
        paragraphs: [
          `Function declarations are hoisted: before any code in a scope runs, the engine registers all declarations in that scope, including their bodies. That is why you can call a declared function above the line where it is written.`,
          `Function expressions, such as const calculate = function () { ... }, behave like any other variable assignment. A const binding exists from the start of its block but is uninitialised until its line runs. Calling it earlier throws "ReferenceError: Cannot access 'calculate' before initialization". With var, the variable is hoisted as undefined, so the error becomes "TypeError: calculate is not a function".`,
          `Variables declared inside a function are local to it. A function can read variables from the scopes around where it was written, but outer code cannot reach inside. If a local name matches an outer one, the local shadows the outer within the function.`
        ],
        analogy: `A cookbook where the table of contents lists every recipe on page one. You can flip straight to any recipe, even one printed at the back. A sticky note saying "I will write that recipe later" is different: you cannot use it until it has been written.`,
        code: `console.log(announce("opening"));

function announce(event) {
  return "Event: " + event;
}

try {
  console.log(late());
} catch (err) {
  console.log(err.name + ": " + err.message);
}
const late = function () {
  return "too soon";
};`,
        output: `Event: opening
ReferenceError: Cannot access 'late' before initialization`,
        note: `Pick a style and stick to it. Many teams declare functions at the bottom of a file because declarations hoist.`,
        mistakes: [
          `Assuming a function expression assigned to const can be called above its definition. It cannot.`,
          `Reusing a global name inside a function by accident, such as assigning total without declaring it, which creates a global in sloppy mode. In strict mode and modules it throws "ReferenceError: total is not defined".`
        ],
        subsections: [
          {
            heading: `4.1 Declarations versus expressions`,
            paragraphs: [
              `A declaration is a statement with a mandatory name. A function expression is a value that appears where an expression is expected, such as on the right side of an assignment. They look similar but they hoist differently.`,
              `Arrow functions are expressions too, so they behave like the const case. You will meet them in their own lesson.`
            ],
            analogy: `A permanent road sign (declaration) is up before you set out. A sign someone hangs around their neck (expression) only exists once they have put it on.`,
            code: `console.log(typeof square);
console.log(typeof cube);

function square(n) { return n * n; }
var cube = function (n) { return n * n * n; };

console.log(typeof cube);`,
            output: `function
undefined
function`,
            note: `var cube was hoisted as undefined, which is why typeof cube prints undefined at first.`
          },
          {
            heading: `4.2 Local variables and shadowing`,
            paragraphs: [
              `Every call has its own set of locals, so two calls never see each other's variables. If a local has the same name as an outer variable, the local hides it for the duration of the function. The outer one is untouched.`,
              `Shadowing is legal, but it makes code harder to read. Use different names when you can.`
            ],
            analogy: `Two students both named Sam in different classrooms. In each room, "Sam" means the one in that room.`,
            code: `const discount = 0.2;

function priceAfterSale(price) {
  const discount = 0.5;
  return price * (1 - discount);
}

console.log(priceAfterSale(100));
console.log(discount);`,
            output: `50
0.2`,
            note: `A linter rule like no-shadow can catch accidental hiding.`
          },
          {
            heading: `4.3 Reading outer variables: useful and risky`,
            paragraphs: [
              `A function can read an outer variable at the moment it runs, not when it was defined. If the outer variable changes between calls, the same function gives different answers for the same arguments.`,
              `That hidden dependency is the reason experienced developers prefer passing values in as parameters. The function's signature then tells the whole story.`
            ],
            analogy: `A recipe that says "use the usual amount of sugar". The result depends on whoever changed the usual amount last week.`,
            code: `let taxRate = 0.1;

function addTax(price) {
  return price * (1 + taxRate);
}

console.log(addTax(100));
taxRate = 0.25;
console.log(addTax(100));`,
            output: `110.00000000000001
125`,
            note: `The 110.00000000000001 is ordinary floating point. Round money for display, or work in whole cents.`
          }
        ]
      },
      {
        heading: `5. Side effects and pure functions`,
        paragraphs: [
          `A pure function has two properties: the same inputs always produce the same output, and it changes nothing outside itself. Anything else it does, such as writing to a variable outside, logging, changing an argument, reading the clock or making a request, is a side effect.`,
          `Side effects are not bad. Programs exist to have effects. The point is to keep them visible and in few places. Pure functions are trivial to test, safe to call repeatedly and easy to move around.`,
          `A rule of thumb: put the decisions and calculations in small pure functions, then call them from a thin layer that talks to the screen, the disk or the network. When a bug appears, you know the calculation layer cannot be the one quietly changing your data.`
        ],
        analogy: `A pocket calculator is pure: type the same sum, get the same answer, nothing else changes. A cashier who also updates the stock list while ringing you up has side effects, which are necessary but should be done deliberately.`,
        code: `function addItem(cart, item) {
  return [...cart, item];
}

const cart = ["notebook"];
const next = addItem(cart, "pen");
console.log(cart);
console.log(next);`,
        output: `[ 'notebook' ]
[ 'notebook', 'pen' ]`,
        note: `Returning a new array leaves the caller's original intact, so the caller can decide what to keep.`,
        mistakes: [
          `Changing an object or array passed as an argument. Objects are passed by reference, so the caller sees the change, even though nothing in the call hinted at it.`,
          `Reading Date.now() or Math.random() inside a calculation and then wondering why tests are flaky.`,
          `Mixing printing and calculating in one function, which makes the result impossible to reuse.`
        ],
        subsections: [
          {
            heading: `5.1 Spotting a pure function`,
            paragraphs: [
              `Ask two questions. Does the result depend only on the arguments? Does the call change anything outside the function? If the answers are yes and no, it is pure.`,
              `A function that reads an outer variable is not pure, even if it never writes to it, because the output depends on something other than its inputs.`
            ],
            analogy: `A vending machine that always gives the same drink for the same code is predictable. One that sometimes runs out of stock depends on hidden state.`,
            code: `let visits = 0;

function impure(value) {
  visits += 1;
  return value * 2;
}

function pure(value) {
  return value * 2;
}

console.log(impure(4), impure(4), visits);
console.log(pure(4), pure(4));`,
            output: `8 8 2
8 8`,
            note: `impure returned the same result but changed visits, so it has a side effect.`
          },
          {
            heading: `5.2 Mutating arguments by accident`,
            paragraphs: [
              `Primitives are copied into parameters, so reassigning them inside the function cannot affect the caller. Objects and arrays are passed as references to the same object, so changing their properties or contents is visible outside.`,
              `Sort is a well-known example: arr.sort() reorders the original array. Copy first, or use toSorted in recent Node versions.`
            ],
            analogy: `Lending a friend your house keys versus a photocopy of a photo of your house. If they repaint the walls with the keys, you come home to a different house.`,
            code: `// Wrong way
function sortedWrong(scores) {
  return scores.sort((a, b) => b - a);
}

// Right way
function sortedRight(scores) {
  return [...scores].sort((a, b) => b - a);
}

const original = [60, 90, 75];
console.log(sortedRight(original), original);
console.log(sortedWrong(original), original);`,
            output: `[ 90, 75, 60 ] [ 60, 90, 75 ]
[ 90, 75, 60 ] [ 90, 75, 60 ]`,
            note: `Spreading makes a shallow copy. Nested objects inside are still shared.`
          },
          {
            heading: `5.3 Calculation inside, effects at the edge`,
            paragraphs: [
              `Split work into a pure core and an impure shell. The core takes data and returns data. The shell reads input, calls the core and writes output. You can test the core with plain values and no setup.`,
              `This pays off when requirements change. You swap the shell from console to a web page without touching the calculation.`
            ],
            analogy: `A kitchen where one person cooks and another carries plates. Changing the dining room layout does not change how the soup is made.`,
            code: `function buildReceipt(items, taxRate) {
  const subtotal = items.reduce((sum, i) => sum + i.price * i.qty, 0);
  const tax = Math.round(subtotal * taxRate * 100) / 100;
  return { subtotal, tax, total: subtotal + tax };
}

function printReceipt(receipt) {
  console.log("Subtotal: " + receipt.subtotal.toFixed(2));
  console.log("Tax:      " + receipt.tax.toFixed(2));
  console.log("Total:    " + receipt.total.toFixed(2));
}

printReceipt(buildReceipt([{ price: 9.99, qty: 2 }, { price: 4, qty: 1 }], 0.08));`,
            output: `Subtotal: 23.98
Tax:      1.92
Total:    25.90`,
            note: `buildReceipt can be tested without capturing console output.`
          }
        ]
      },
      {
        heading: `6. Naming and designing functions`,
        paragraphs: [
          `A function name is documentation that cannot go out of date, as long as the function does what the name says. Start with a verb: calculateTotal, loadProfile, isExpired. Questions that return booleans read well with is, has or can. Avoid empty words like handle, process or doStuff.`,
          `A function should do one job, and you should be able to describe it in one sentence without the word "and". If the description includes "and", you probably have two functions. Short functions are also easier to name accurately.`,
          `Because functions are values, you can pass them to other functions. This lets a caller supply behaviour, as with array methods and event handlers. Keep those callbacks small, and give them names when they grow, so stack traces tell you which one failed.`
        ],
        analogy: `Labels on kitchen drawers. A drawer called "stuff" is useless. One labelled "baking tins" saves you opening five others.`,
        code: `function isOverdue(dueDate, today) {
  return today > dueDate;
}

function daysLate(dueDate, today) {
  const msPerDay = 24 * 60 * 60 * 1000;
  return Math.max(0, Math.floor((today - dueDate) / msPerDay));
}

const due = new Date("2025-03-01");
const today = new Date("2025-03-06");
console.log(isOverdue(due, today), daysLate(due, today));`,
        output: `true 5`,
        note: `Passing today in as an argument keeps these functions pure and testable.`,
        mistakes: [
          `Vague names like data, process or handle that force readers to open the body to learn what happens.`,
          `Boolean-returning functions named like actions, such as check(user), where the reader cannot tell whether true means good or bad.`,
          `Functions with many parameters in a fixed order. At four or more, switch to a single options object.`
        ],
        subsections: [
          {
            heading: `6.1 Verbs for actions, questions for booleans`,
            paragraphs: [
              `Names that start with get, calculate, format, parse or save tell the reader the nature of the work. Predicates should read like a yes-or-no question.`,
              `Consistency inside a project matters more than which word you choose. If one module uses fetch and another uses load for the same idea, readers stop trusting names.`
            ],
            analogy: `Road signs use the same shapes everywhere. You do not have to read a triangle sign to know it is a warning.`,
            code: `function hasStock(item) {
  return item.count > 0;
}

function formatStock(item) {
  return item.name + ": " + item.count + " left";
}

const kettle = { name: "kettle", count: 3 };
console.log(hasStock(kettle), formatStock(kettle));`,
            output: `true kettle: 3 left`,
            note: `A name like checkStock hides whether it returns, throws or logs.`
          },
          {
            heading: `6.2 Options objects for many parameters`,
            paragraphs: [
              `A call such as createUser("Ana", true, false, 3) is unreadable. Replace long positional lists with one object whose property names appear at the call site, and give it defaults through destructuring.`,
              `Destructuring a default of an empty object makes the whole argument optional too.`
            ],
            analogy: `A restaurant order form with labelled tick boxes is easier than reciting a string of yes and no answers in a fixed order.`,
            code: `function createAccount({ owner, currency = "USD", overdraft = false } = {}) {
  return owner + " holds " + currency + (overdraft ? " with overdraft" : "");
}

console.log(createAccount({ owner: "Ines" }));
console.log(createAccount({ owner: "Kofi", currency: "GHS", overdraft: true }));`,
            output: `Ines holds USD
Kofi holds GHS with overdraft`,
            note: `Adding a new option later does not break existing calls.`
          },
          {
            heading: `6.3 Passing a function as an argument`,
            paragraphs: [
              `A function can take another function and call it. The outer function controls when and how often it runs, while the caller decides what it does. That is the foundation of array methods, event handlers and timers.`,
              `Pass the function itself, without parentheses. Passing the call runs it right away and hands over its result instead.`
            ],
            analogy: `Leaving a note with a plumber: "when you finish, call this number". They decide when the job is done, and you decide who gets the call.`,
            code: `function repeatTask(times, task) {
  for (let i = 1; i <= times; i++) task(i);
}

function logRound(round) {
  console.log("Round " + round);
}

repeatTask(3, logRound);
repeatTask(2, n => console.log("Double: " + n * 2));`,
            output: `Round 1
Round 2
Round 3
Double: 2
Double: 4`,
            note: `repeatTask(3, logRound()) would call logRound immediately and then fail with "TypeError: task is not a function".`
          }
        ]
      }
    ],
    challenge: `Write a pure function applyCoupon(cart, code) where cart is an array of { name, price, qty } and code is "SAVE10" (10 percent off the subtotal) or "FREESHIP" (no change to the price). Return { subtotal, discount, total } without modifying the cart. Unknown codes should throw an Error mentioning the code. Use a default of 0 for discount when no code is given.`,
    solution: `function applyCoupon(cart, code) {
  const subtotal = cart.reduce((sum, i) => sum + i.price * i.qty, 0);
  let discount = 0;
  if (code === "SAVE10") {
    discount = subtotal * 0.1;
  } else if (code !== undefined && code !== "FREESHIP") {
    throw new Error("Unknown coupon: " + code);
  }
  return { subtotal, discount, total: subtotal - discount };
}

const cart = [{ name: "lamp", price: 30, qty: 2 }];
console.log(applyCoupon(cart, "SAVE10"));
console.log(applyCoupon(cart));
try { applyCoupon(cart, "FREE"); } catch (e) { console.log(e.message); }`,
    miniProject: {
      title: `Library fines calculator`,
      description: [
        `Build a small fines calculator for a library. Each loan has a due date and a return date. One pure function calculates days late, another computes the fine with an options object that has defaults, a rest parameter totals several fines, and a thin print function handles output.`,
        `The mini-project uses declarations, default and rest parameters, early returns, pure calculation and passing a function as an argument.`
      ],
      code: `function daysLate(due, returned) {
  const ms = new Date(returned) - new Date(due);
  return Math.max(0, Math.floor(ms / 86400000));
}

function fineFor(loan, { ratePerDay = 0.25, maxFine = 5 } = {}) {
  const late = daysLate(loan.due, loan.returned);
  if (late === 0) return 0;
  return Math.min(late * ratePerDay, maxFine);
}

function totalFines(...fines) {
  return fines.reduce((sum, f) => sum + f, 0);
}

function report(loans, calc) {
  for (const loan of loans) {
    console.log(loan.title + ": " + calc(loan).toFixed(2));
  }
}

const loans = [
  { title: "Dune", due: "2025-02-01", returned: "2025-02-05" },
  { title: "Emma", due: "2025-02-01", returned: "2025-01-30" },
  { title: "Ulysses", due: "2025-01-01", returned: "2025-03-01" }
];
report(loans, loan => fineFor(loan));
console.log("Total: " + totalFines(...loans.map(l => fineFor(l))).toFixed(2));`,
      output: `Dune: 1.00
Emma: 0.00
Ulysses: 5.00
Total: 6.00`
    },
    commonMistakes: [
      `Forgetting return and then using the call result, which is undefined.`,
      `Writing return on one line and the value on the next, so automatic semicolon insertion returns undefined.`,
      `Calling a function expression before its const or let line has run, which throws a ReferenceError.`,
      `Passing the call instead of the function, such as setTimeout(run(), 1000), which runs immediately.`,
      `Using value || default and replacing legitimate 0, false or empty strings.`,
      `Mutating objects and arrays received as arguments, so callers see changes they did not ask for.`,
      `Depending on outer variables, the clock or randomness inside a calculation, which makes results unpredictable and tests flaky.`,
      `Using vague names like process or handle, and long positional parameter lists that are impossible to read at the call site.`
    ],
    bestPractices: [
      `Give each function one job and a name that starts with a verb, or is, has or can for booleans.`,
      `Prefer default parameters over || inside the body, and use an options object once you pass four or more arguments.`,
      `Validate input at the top with guard clauses and return or throw early.`,
      `Return a new value instead of changing arguments, and copy arrays before sorting or reversing.`,
      `Pass dependencies such as the current date or a tax rate in as parameters instead of reading globals.`,
      `Keep calculations pure and push logging, storage and network calls to a thin outer layer.`,
      `Return the same kind of value on every path, or use a structured result such as { ok, value, error }.`
    ],
    prerequisites: [
      `You should know variables, data types and operators well enough to read small expressions without help.`,
      `You should be able to write an if statement and a simple loop, since most functions contain both.`,
      `Knowing the difference between let, const and block scope will help with the hoisting topic.`
    ],
    summary: [
      `A declaration only registers behaviour. Parentheses are what run it, and a bare name is just the function value.`,
      `Parameters are the names in the definition, arguments are the values supplied. Missing arguments become undefined and extras are ignored.`,
      `Default parameters replace only undefined, are evaluated per call and can use earlier parameters.`,
      `return gives a value to the caller. No return means undefined, and a line break after return is a classic bug.`,
      `Declarations hoist with their body, but function expressions assigned to const or let cannot be called earlier.`,
      `Locals belong to one call, and shadowing hides outer names without changing them.`,
      `Pure functions depend only on their arguments and change nothing outside, which makes them easy to test and reuse.`,
      `Objects passed in are shared with the caller, so copy before you mutate.`
    ],
    reviewQuestions: [
      {
        question: `What is the difference between a parameter and an argument?`,
        answer: `A parameter is a named variable in the function definition. An argument is the actual value passed in a call. JavaScript matches them by position, and does not check that the counts agree.`
      },
      {
        question: `When does a default parameter apply?`,
        answer: `Only when the argument is undefined, whether omitted or passed explicitly. null, 0, false and the empty string are real values and are kept.`,
        code: `function f(x = 5) { return x; }
console.log(f(), f(undefined), f(null), f(0));`
      },
      {
        question: `Why does calling a function declaration before its definition work but a const function expression does not?`,
        answer: `Declarations are hoisted with their bodies when the scope is created. A const binding is hoisted but uninitialised until its line executes, so reading it earlier throws a ReferenceError from the temporal dead zone.`
      },
      {
        question: `What makes a function pure, and why does it matter?`,
        answer: `Its output depends only on its arguments, and it causes no observable change outside itself. That makes it predictable, trivially testable and safe to call any number of times or in any order.`,
        code: `const pure = (a, b) => a + b;
let total = 0;
const impure = n => (total += n);`
      }
    ],
    faq: [
      {
        question: `Why does my JavaScript function return undefined?`,
        answer: `Usually because there is no return on that path, you logged the value instead of returning it, or you put the returned value on a new line after return. Check every path ends with return value on the same line.`,
        code: `function a() {
  return
  42;
}
console.log(a());`
      },
      {
        question: `Can a JavaScript function return more than one value?`,
        answer: `A function returns one value, but that value can be an array or object holding several. Objects with named fields are easier to read and destructure.`
      },
      {
        question: `What is the difference between a function declaration and a function expression?`,
        answer: `A declaration is a statement with a name that is hoisted with its body. An expression is a value, often assigned to a variable, and follows that variable's hoisting rules.`
      },
      {
        question: `How many parameters should a function have?`,
        answer: `There is no hard limit, but three or fewer is comfortable. Beyond that, pass an options object with named properties so call sites stay readable.`
      }
    ],
    furtherReading: [
      { label: `MDN: Functions guide`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Functions` },
      { label: `MDN: Default parameters`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Functions/Default_parameters` },
      { label: `MDN: Rest parameters`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Functions/rest_parameters` },
      { label: `MDN: Hoisting`, url: `https://developer.mozilla.org/en-US/docs/Glossary/Hoisting` },
      { label: `ECMAScript specification: function definitions`, url: `https://tc39.es/ecma262/` }
    ],
    related: [
      { label: `Function expressions`, path: `/javascript/v1/fundamentals/expressions` },
      { label: `Arrow functions, the basics`, path: `/javascript/v1/fundamentals/arrow-functions` },
      { label: `Variable scope and closures`, path: `/javascript/v1/advanced-working/variable-scope` },
      { label: `Loops: while and for`, path: `/javascript/v1/fundamentals/loops` }
    ],
    metaTitle: `JavaScript Functions: Parameters, Return, Pure | Learnbyte`,
    metaDescription: `Learn JavaScript functions: declarations, parameters, default values, return, hoisting, naming and pure functions with runnable examples and real errors.`,
    keywords: [`javascript functions`, `function parameters`, `default parameters`, `return statement`, `function hoisting`, `pure functions`, `side effects`],
    level: 'beginner',
    readTime: 17
  }
};
