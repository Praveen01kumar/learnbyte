import { JavaScriptLesson } from '../fundamentals-lesson/fundamentals-lesson.interface';

export const fundamentalsDLessons: Record<string, JavaScriptLesson> = {
  expressions: {
    title: `JavaScript Function Expressions vs Declarations: Hoisting, Callbacks and IIFE`,
    subtitle: `Understand why the same function can be a statement in one place and a value in another, and what that changes at runtime.`,
    introduction: [
      `Open any real JavaScript codebase and you will find functions written in at least three different ways. Some start with the function keyword at the beginning of a line, some are assigned to a const, some are passed straight into another call, and a few are wrapped in parentheses and called on the spot. A beginner sees four spellings and assumes they are interchangeable. They are not, and the difference shows up as a ReferenceError at 2 a.m. when a refactor moves one line above another.`,
      `This lesson is about JavaScript function expressions versus declarations: what the parser does with each, why one of them can be called before it appears in the file and the other cannot, and what it means for a function to be a plain value that you can store, pass around and return. Once that clicks, callbacks stop being mysterious, and the strange parenthesised function that people call an IIFE becomes a small, practical tool.`,
      `We keep the arrow syntax out of the way on purpose. It has its own lesson, and the ideas here are easier to see with the long spelling.`
    ],
    sections: [
      {
        heading: `1. Function declarations and function expressions`,
        paragraphs: [
          `A function declaration is a statement. It starts with the word function, has a mandatory name, and tells the engine "this name exists in the current scope and it is this function". A function expression is, as the name says, an expression: it sits wherever a value could sit, such as on the right side of an equals sign, and it produces a function object that you then do something with.`,
          `The parser decides which one it is from position alone. If the word function is the first thing in a statement, you get a declaration. If it shows up anywhere else, such as after an equals sign, inside parentheses or as an argument, you get an expression. The body can be identical; what changes is when the binding comes to life and whether the name is required.`,
          `Under the hood both create the same kind of object, with the same internal [[Call]] behaviour and the same prototype chain. The only difference you can observe is how the surrounding scope treats the name. Remember that and most of the confusion in this area goes away.`
        ],
        analogy: `Think of a library with a printed staff directory. A declaration is like a name printed in the directory before the library opens: anyone can look it up at any time of the day. An expression is like a staff member who writes their name on the whiteboard only once they arrive at their desk. Before they arrive, the whiteboard has no entry.`,
        code: `// declaration: a statement with a required name
function lateFee(daysLate) {
  return daysLate * 0.25;
}

// expression: produces a function value that we store in a const
const renewalFee = function (daysLate) {
  return daysLate * 0.1;
};

console.log(lateFee(4));
console.log(renewalFee(4));
console.log(typeof lateFee, typeof renewalFee);`,
        output: `The three lines printed are: 1, then 0.4, then "function function". Both bindings hold callable function objects; only the way they were introduced differs.`,
        note: `A declaration does not need a semicolon after its closing brace. An expression assigned to a variable is a statement ending, so it does. Formatters add the semicolon for you; just know why it is there.`,
        mistakes: [
          `Writing "function () {}" at the start of a statement and getting "SyntaxError: Function statements require a function name". Without a name the parser expects a declaration and finds nothing to declare.`,
          `Assuming the function keyword always creates a hoisted function. Only declarations are hoisted that way; expressions behave like whatever variable holds them.`
        ],
        subsections: [
          {
            heading: `1.1 Anonymous and named function expressions`,
            paragraphs: [
              `A function expression may leave out the name, in which case it is anonymous, or carry one. When you assign an anonymous function expression to a variable, modern engines infer the function's name property from the variable, so debugging output still reads well. When you do give the expression its own name, that name is visible only inside the function body. It is not added to the outer scope.`,
              `That inner-only name is handy for recursion. The function can call itself by its own label even if the outer variable is later reassigned to something else, which a plain reference to the outer variable could not guarantee.`
            ],
            analogy: `A name tag at a conference works only in the room where you wear it. Inside the room, everybody can call you by it. Outside, the tag means nothing and nobody can look you up with it.`,
            code: `const anon = function (n) { return n * 2; };
const named = function doubleIt(n) { return n * 2; };

console.log(anon.name, named.name);

try {
  console.log(doubleIt(2));
} catch (error) {
  console.log(error.message);
}

const factorial = function fact(n) {
  return n <= 1 ? 1 : n * fact(n - 1);
};
console.log(factorial(5));`,
            output: `First line: "anon doubleIt". The call to doubleIt from outside fails with the message "doubleIt is not defined", because the name exists only inside its own body. The last line prints 120.`,
            note: `A named expression is one of the few places where giving a function a name helps both stack traces and recursion without leaking a new identifier into the surrounding scope.`
          },
          {
            heading: `1.2 How the parser tells the two apart`,
            paragraphs: [
              `Because position decides everything, you can flip a declaration into an expression just by putting something in front of it. Wrapping in parentheses is the classic trick: the opening parenthesis means the parser is now looking for an expression, so the function keyword that follows can no longer start a declaration.`,
              `This matters most in one situation, which we will meet again in the IIFE section: you want to call a function right where you define it. A declaration cannot be followed by a call, but an expression can.`
            ],
            analogy: `Imagine a form with two boxes: "Register a new name" and "Enter a value". Writing the same words in the first box creates a registry entry. Writing them in the second box just hands over a value that nobody has recorded anywhere.`,
            code: `try {
  eval("function () {}");
} catch (error) {
  console.log(error.name + ": " + error.message);
}

const fn = eval("(function () { return 'ok'; })");
console.log(fn());`,
            output: `The first attempt prints "SyntaxError: Function statements require a function name". The parenthesised version is an expression, so it evaluates to a function and the second line prints "ok".`,
            note: `eval is used here only to show the parser's decision on a string. You will not need it in real code.`
          }
        ]
      },
      {
        heading: `2. Hoisting: why declarations work early and expressions do not`,
        paragraphs: [
          `Before running a scope, the engine scans it and creates the bindings for everything declared there. For a function declaration, that scan does more than reserve a name: it also creates the function object and attaches it. So by the time the first line runs, the function is ready to be called.`,
          `A function expression is different because the function object is created only when execution reaches that line. What gets hoisted is the variable that will hold it. With const and let that variable exists but sits in the temporal dead zone until the assignment runs; with var it exists and is already set to undefined.`,
          `This is the practical meaning of hoisting for functions: declarations can be called above their definition, expressions cannot. If your file only ever calls things after they are defined you will never notice. Move a call upward, or reorder a module while tidying, and the difference appears immediately.`
        ],
        analogy: `A restaurant menu printed on the wall lets you order any dish from the moment the doors open. A chef who is still out buying ingredients cannot cook anything yet, even though their station has been reserved with their name on it.`,
        code: `console.log(checkoutTotal(3, 12));

function checkoutTotal(quantity, unitPrice) {
  return quantity * unitPrice;
}

try {
  console.log(applyCoupon(100));
} catch (error) {
  console.log(error.name + ": " + error.message);
}

const applyCoupon = function (total) {
  return total - 10;
};`,
        output: `The first call prints 36 even though the declaration is below it. The second prints "ReferenceError: Cannot access 'applyCoupon' before initialization" because the const is still in its temporal dead zone.`,
        diagram: `scope creation              execution
-------------              ---------
function checkoutTotal  ->  ready to call
const applyCoupon       ->  uninitialised until its line runs`,
        mistakes: [
          `Calling a const function expression above its definition and getting "ReferenceError: Cannot access 'x' before initialization".`,
          `Believing that moving everything to function declarations "fixes" ordering. It fixes ordering for functions, but any const they use at module level must still be initialised before the function actually runs.`
        ],
        subsections: [
          {
            heading: `2.1 The var variant: undefined instead of a ReferenceError`,
            paragraphs: [
              `With var the error message is different, and that surprises people. The variable is hoisted and filled with undefined, so reading it is legal. Calling it is not, because undefined is not a function.`,
              `You still see this in older scripts and in code that was transpiled down from newer syntax. Recognising "x is not a function" as a hoisting symptom saves a lot of staring at a perfectly spelled name.`
            ],
            analogy: `The whiteboard from earlier has a row for the late chef, but the row is blank. Asking for the chef's dish means pointing at an empty row, which is a different complaint than asking about a row that does not exist at all.`,
            code: `try {
  console.log(typeof legacyTax);
  legacyTax(50);
} catch (error) {
  console.log(error.name + ": " + error.message);
}

var legacyTax = function (amount) {
  return amount * 0.2;
};

console.log(legacyTax(50));`,
            output: `Prints "undefined", then "TypeError: legacyTax is not a function", and finally 10 once the assignment has run.`,
            note: `TypeError means the name exists but holds the wrong kind of value. ReferenceError means the name was not usable at all yet. The two messages tell you exactly which hoisting rule bit you.`
          },
          {
            heading: `2.2 Duplicate declarations: the last one wins`,
            paragraphs: [
              `Because declarations are processed when the scope is created, declaring the same function name twice does not raise an error in sloppy-mode scripts. The second definition silently replaces the first, and both calls, wherever they sit in the file, see the second one.`,
              `This is an ugly trap when two files are concatenated, or when you paste a helper at the bottom of a long script without noticing a same-named helper at the top. A linter rule for redeclared names catches it before it ships.`
            ],
            analogy: `Two people print a staff badge with the same job title, and the badge printer keeps only the last one it received. Everyone who comes to the desk afterwards, even someone who arrived before the second badge was printed, finds that last one.`,
            code: `const source = [
  "function label() { return 'first'; }",
  "function label() { return 'second'; }",
  "return label();"
].join("\\n");

console.log(new Function(source)());`,
            output: `Prints "second". Both declarations are processed when the function scope is created, and only the later one survived. The snippet builds the source as a string because a module would reject the duplicate outright.`,
            note: `With const the same mistake is loud: "SyntaxError: Identifier 'label' has already been declared". That is one more reason to prefer const for function values.`
          },
          {
            heading: `2.3 Declarations inside blocks`,
            paragraphs: [
              `Declaring a function inside an if block or a loop is where engines and history disagree. In strict mode the function is scoped to the block, like a let. In sloppy mode, browsers added legacy rules that also expose a var-like name in the enclosing function, and the details depend on whether the block has run.`,
              `The safe rule is simple: do not declare functions inside blocks. If you need a function chosen by a condition, assign a function expression to a variable declared outside the block.`
            ],
            analogy: `A notice pinned inside a meeting room is for the people in that room. In some old buildings, a copy also leaked out into the corridor depending on who walked in, which makes it very hard to know who has seen what.`,
            code: `function demo() {
  "use strict";
  if (true) {
    function inner() {
      return "in block";
    }
    console.log(inner());
  }
  console.log(typeof inner);
}

demo();`,
            output: `Prints "in block", then "undefined", because in strict mode the name never escapes the block. In a sloppy script the second line would print "function".`,
            note: `ES modules and classes are always strict, so modern code gets the block behaviour by default.`
          }
        ]
      },
      {
        heading: `3. Functions as first-class values`,
        paragraphs: [
          `"First-class" means functions are treated like any other value. You can put one in a variable, store it in an array or an object, pass it as an argument, return it from another function and attach properties to it. The language does not give numbers or strings any ability that it denies to functions.`,
          `That is exactly why a function expression exists in the first place. If functions are values, the language needs a way to write one inline, the same way it lets you write 42 or "hello". A declaration cannot do that, because a declaration is a statement and statements do not produce values.`,
          `Internally a function is an object with a callable slot. Because it is an object, it has a name, a length equal to the number of declared parameters, and it can hold whatever extra properties you assign. Two variables pointing to the same function share one object, just like two variables pointing to the same array.`
        ],
        analogy: `A pricing rule on a shop's price list can be written on a card. You can put cards in a drawer, hand one to a cashier, or swap the card in a slot. The card is the thing; the cashier does not care which one they were given as long as it says how to compute the price.`,
        code: `const pricingRules = {
  student: function (price) { return price * 0.8; },
  member: function (price) { return price * 0.9; },
  guest: function (price) { return price; }
};

function checkout(price, customerKind) {
  const rule = pricingRules[customerKind] ?? pricingRules.guest;
  return rule(price);
}

console.log(checkout(50, "student"), checkout(50, "member"), checkout(50, "visitor"));`,
        output: `Prints "40 45 50". An unknown customer kind falls back to the guest rule, and the checkout function never needs an if chain.`,
        mistakes: [
          `Writing pricingRules.student without parentheses and expecting a number. You get the function itself, which prints as [Function: student] or the full source in some consoles.`,
          `Adding a new customer kind to the object but forgetting the fallback, so "pricingRules[kind] is not a function" appears the first time somebody passes an unexpected string.`
        ],
        subsections: [
          {
            heading: `3.1 Functions stored in arrays`,
            paragraphs: [
              `An array of functions is a to-do list of operations. Looping over it and feeding each result into the next function is how many small text and data pipelines are assembled without any framework.`,
              `The order of the array is the order of execution, so reordering steps is a data change instead of a code rewrite. That is also the idea behind middleware chains in server frameworks.`
            ],
            analogy: `A conveyor belt at a print shop: one station trims, the next resizes, the next stamps. You can add or remove a station without redesigning the whole shop.`,
            code: `const steps = [
  function (text) { return text.trim(); },
  function (text) { return text.toLowerCase(); },
  function (text) { return text.replaceAll(" ", "-"); }
];

let slug = "  Intro To Closures ";
for (const step of steps) {
  slug = step(slug);
}
console.log(slug);`,
            output: `Prints "intro-to-closures". Each step received the result of the previous one.`,
            note: `If a step forgets to return its result, the next step receives undefined and you get "Cannot read properties of undefined (reading 'toLowerCase')".`
          },
          {
            heading: `3.2 Returning functions from functions`,
            paragraphs: [
              `A function that builds and returns another function is called a factory. The returned function keeps access to the variables that existed where it was created, even after the factory has finished. That memory is what people call a closure, covered in depth elsewhere; here you only need to see that a function value can carry private state with it.`,
              `Each call to the factory creates a fresh function and fresh private variables, so two counters made from the same factory do not interfere.`
            ],
            analogy: `A ticket machine hands you a numbered ticket and remembers the last number it issued. Two machines at different entrances each remember their own sequence.`,
            code: `const makeTicketCounter = function (prefix) {
  let issued = 0;
  return function () {
    issued += 1;
    return prefix + "-" + String(issued).padStart(3, "0");
  };
};

const nextA = makeTicketCounter("A");
console.log(nextA(), nextA(), makeTicketCounter("B")());`,
            output: `Prints "A-001 A-002 B-001". The B counter starts from zero because it has its own issued variable.`,
            note: `Nothing outside the returned function can read or reset issued. That is the whole point of keeping it in the factory.`
          },
          {
            heading: `3.3 Properties and metadata on functions`,
            paragraphs: [
              `Since a function is an object, you can hang properties on it. This is occasionally useful for a call counter, a cache or a default option. It is also how some libraries expose a callable that has extra helpers attached.`,
              `Two built-in properties are worth knowing: name, which usually mirrors the identifier, and length, the count of parameters before the first default or rest parameter.`
            ],
            analogy: `A fire extinguisher has a tag stapled to it with the last inspection date. The tag is not part of how the extinguisher works, but it travels with it.`,
            code: `const lookupBook = function (isbn) {
  lookupBook.calls += 1;
  return "Book#" + isbn;
};
lookupBook.calls = 0;

lookupBook("111");
lookupBook("222");
console.log(lookupBook.calls, lookupBook.length, lookupBook.name);`,
            output: `Prints "2 1 lookupBook": two recorded calls, one declared parameter, and a name inferred from the const.`,
            note: `Counters stored on a function are shared by every caller. If that is not what you want, use a closure instead.`
          }
        ]
      },
      {
        heading: `4. Callbacks: handing a function to someone else to call`,
        paragraphs: [
          `A callback is just a function you pass to other code so that the other code can call it at the right moment. Nothing in the language marks it as special; the word describes a role. The caller says "run this when you have something for me", and the receiver decides when, how often and with which arguments.`,
          `Callbacks come in two flavours. A synchronous callback runs before the receiving function returns, like the function you give to forEach. An asynchronous callback is stored and called later, after a timer fires or after a file has been read. The code in both cases is the same shape. What differs is whether the rest of your program has moved on in the meantime.`,
          `Because the receiver is the one calling your function, you do not control how it is called. That has consequences for the arguments you receive and for this, and we will meet both below.`
        ],
        analogy: `You leave your phone number at a repair shop and say "call me when it is done". You are not standing at the counter waiting. The shop decides when to dial; all you did was supply the number.`,
        code: `function forEachReading(readings, onReading) {
  for (let i = 0; i < readings.length; i++) {
    onReading(readings[i], i);
  }
}

const temperatures = [18.5, 21, 24.25];
forEachReading(temperatures, function (value, index) {
  console.log("station " + (index + 1) + ": " + value + "C");
});`,
        output: `Prints three lines: "station 1: 18.5C", "station 2: 21C" and "station 3: 24.25C".`,
        mistakes: [
          `Calling the function instead of passing it: forEachReading(data, report()) hands over the return value of report, usually undefined, and fails later with "onReading is not a function".`,
          `Doing work after an asynchronous call and expecting the callback to have already run. The line after setTimeout runs first.`
        ],
        subsections: [
          {
            heading: `4.1 Pass the function, do not call it`,
            paragraphs: [
              `Parentheses after a name mean "run it now". Leaving them off means "here is the function". This is the single most common slip when people start with callbacks, and it is easy to miss because the call may even succeed, producing a value that is then used as if it were a function.`,
              `A second trap is a callback that accepts more parameters than you expected. The receiver passes whatever it likes, and a function with optional parameters will happily take the extras.`
            ],
            analogy: `Giving someone the recipe card versus giving them the finished cake. If they were going to bake it themselves later, the cake is useless to them.`,
            code: `function runLater(task) {
  return typeof task;
}
function sendReport() {
  return "sent";
}

console.log(runLater(sendReport()));
console.log(runLater(sendReport));

// the extra-arguments trap
console.log(["10", "10", "10"].map(parseInt));
console.log(["10", "10", "10"].map(function (text) { return parseInt(text, 10); }));`,
            output: `The first line prints "string" (the call result was passed), the second prints "function". The map with parseInt prints [ 10, NaN, 2 ] because map also passes the index as the radix; the wrapped version prints [ 10, 10, 10 ].`,
            note: `When passing a built-in that has optional parameters, wrap it in your own function so you decide exactly which arguments it receives.`
          },
          {
            heading: `4.2 Asynchronous callbacks and the error-first convention`,
            paragraphs: [
              `When the work happens later, the callback cannot return a result to the original caller, because that caller has already moved on. Instead the result is delivered as an argument. Node popularised a convention: the first argument is an error or null, the remaining arguments hold the data.`,
              `You will see this pattern throughout older Node APIs. Newer code prefers promises, but you still need to read the callback style, and the ordering lesson stays the same: the code after the call runs before the callback.`
            ],
            analogy: `You post a letter and write your return address on the envelope. The reply, if it comes, arrives later at that address, and meanwhile you carry on with your day.`,
            code: `function loadMember(id, done) {
  setTimeout(function () {
    if (id <= 0) {
      done(new Error("invalid member id " + id));
      return;
    }
    done(null, { id: id, name: "member-" + id });
  }, 10);
}

loadMember(7, function (err, member) {
  console.log(err ? err.message : member.name);
});
loadMember(0, function (err, member) {
  console.log(err ? err.message : member.name);
});
console.log("requests sent");`,
            output: `Prints "requests sent" first, then "member-7", then "invalid member id 0". The synchronous log wins because the timers fire later.`,
            note: `Always return after calling done with an error. Without the return the success branch would also run and call the callback twice.`
          },
          {
            heading: `4.3 Callbacks and the lost this`,
            paragraphs: [
              `When you pull a method off an object and pass it as a callback, the object does not travel with it. The receiver calls it as a plain function, so this is undefined in strict code and the global object in sloppy code. Reading a property from that gives you undefined values or a TypeError.`,
              `There are three ordinary fixes: wrap the call in another function, use bind to fix the receiver, or define the method with an arrow where the lexical this is what you want. The first two work with the function syntax we are studying here.`
            ],
            analogy: `A bank teller hands you a counter slip with a procedure on it. If you take the slip to another desk, the procedure is the same, but the account it refers to stays at the original desk.`,
            code: `"use strict";
const wallet = {
  owner: "Mira",
  balance: 40,
  describe: function () {
    return this.owner + " has " + this.balance;
  }
};

function run(callback) {
  return callback();
}

try {
  console.log(run(wallet.describe));
} catch (error) {
  console.log(error.name + ": " + error.message);
}
console.log(run(function () { return wallet.describe(); }));
console.log(run(wallet.describe.bind(wallet)));`,
            output: `The first attempt prints "TypeError: Cannot read properties of undefined (reading 'owner')". The wrapper and the bound version both print "Mira has 40".`,
            note: `In a sloppy script the first call would not throw. It would print "undefined has undefined", which is harder to notice.`
          }
        ]
      },
      {
        heading: `5. IIFE: define it and run it immediately`,
        paragraphs: [
          `An immediately invoked function expression is a function expression that is called as soon as it is created. The shape is a function wrapped in parentheses, followed by a call: (function () { ... })(). The wrapping parentheses force the parser to treat the function as an expression, and the trailing pair of parentheses calls it.`,
          `People used it for two reasons. First, to create a private scope when var was the only declaration keyword, so that helper variables did not leak into the global script. Second, to compute a value that needs a few temporary steps and expose only the result. It is also the standard way to use await at the top level of a script that is not a module.`,
          `Today, block scope and ES modules take over most of the old privacy job. The pattern still earns its place for one-off initialisation and for async startup code.`
        ],
        analogy: `A cook who preps a sauce in a small side kitchen and brings only the finished sauce out to the main line. The chopped onions and dirty pans stay behind that door.`,
        code: `const cartSummary = (function () {
  const taxRate = 0.2;
  const items = [100, 50, 50];
  const subtotal = items.reduce(function (sum, price) {
    return sum + price;
  }, 0);
  return { subtotal: subtotal, total: subtotal * (1 + taxRate) };
})();

console.log(cartSummary);
console.log(typeof taxRate);`,
        output: `Prints { subtotal: 200, total: 240 } and then "undefined". The tax rate and items array stayed inside the function.`,
        mistakes: [
          `Omitting the wrapping parentheses and getting "SyntaxError: Function statements require a function name", because the parser sees a declaration.`,
          `Starting a line with an opening parenthesis after a statement that has no semicolon. The previous line and the IIFE get glued together into one call.`
        ],
        subsections: [
          {
            heading: `5.1 Private state with a module-style IIFE`,
            paragraphs: [
              `If the IIFE returns an object of functions, those functions form the public interface and anything else declared inside stays private. Before ES modules this was the default way to build a small library in a script tag.`,
              `Each IIFE runs once, so the private variables exist exactly once. That makes it a simple singleton: one parking lot, one counter, one configuration holder.`
            ],
            analogy: `A parking lot attendant knows how many free spaces remain. Drivers can ask to enter or leave, but they cannot walk into the booth and change the number on the clipboard.`,
            code: `const parkingLot = (function () {
  let freeSpaces = 2;
  return {
    enter: function () {
      if (freeSpaces === 0) return "full";
      freeSpaces -= 1;
      return "welcome, " + freeSpaces + " left";
    },
    leave: function () {
      freeSpaces += 1;
      return "goodbye, " + freeSpaces + " free";
    }
  };
})();

console.log(parkingLot.enter());
console.log(parkingLot.enter());
console.log(parkingLot.enter());
console.log(parkingLot.leave());
console.log(parkingLot.freeSpaces);`,
            output: `Prints "welcome, 1 left", "welcome, 0 left", "full", "goodbye, 1 free" and finally "undefined", since freeSpaces is not exposed on the returned object.`,
            note: `Private here means unreachable by name. It is not a security feature; anyone with debugger access can still inspect it.`
          },
          {
            heading: `5.2 Async IIFE for top-level await in scripts`,
            paragraphs: [
              `In a classic script you cannot write await outside a function. Wrapping the startup code in an async function and calling it at once gives you the same effect. The function returns a promise, so a failure inside it becomes an unhandled rejection unless you catch it.`,
              `Inside an ES module you can use top-level await directly and the wrapper is not needed. Inside a CommonJS file, which many Node tools still use, the wrapper is still the usual answer.`
            ],
            analogy: `A shop owner who cannot leave the counter hires a runner for one errand. The runner goes, waits in the queue, and comes back with the item, while the owner keeps serving customers.`,
            code: `(async function () {
  const wait = function (ms) {
    return new Promise(function (resolve) {
      setTimeout(resolve, ms);
    });
  };
  await wait(5);
  console.log("recipe loaded");
})();

console.log("started");`,
            output: `Prints "started" first and "recipe loaded" a few milliseconds later, because the await pauses only the async function.`,
            note: `Attach a catch handler or wrap the body in try/catch. An error inside an async IIFE otherwise ends up as an unhandled rejection warning.`
          },
          {
            heading: `5.3 The missing semicolon trap`,
            paragraphs: [
              `Automatic semicolon insertion does not fire when the next line starts with an opening parenthesis, because that could validly continue the previous expression. So if the line above an IIFE has no semicolon, the engine reads the two as one expression and tries to call the earlier value with your function as its argument.`,
              `The fix is boring and reliable: end statements with semicolons, or use a formatter that inserts them. Some style guides start the IIFE line with a semicolon as a defensive habit.`
            ],
            analogy: `Two sentences written without a full stop between them read as one long, confusing sentence. The reader does not guess where you meant to stop.`,
            code: `const source = 'const start = function () { return "start"; }\\n(function () { console.log("iife"); })();';

try {
  eval(source);
} catch (error) {
  console.log(error.name + ": " + error.message);
}`,
            output: `Prints "TypeError: (intermediate value)(...) is not a function". The first function was called with the IIFE as its argument, returned the string "start", and then the engine tried to call that string.`,
            note: `This is why a formatter or linter running on save is worth more than remembering every ASI rule.`
          }
        ]
      },
      {
        heading: `6. Choosing between the forms in real code`,
        paragraphs: [
          `After the mechanics, the question is what to write on a Monday morning. A reasonable default is this: use declarations for named, top-level behaviour that reads like a table of contents, and use expressions when the function is a value, meaning it is chosen at runtime, passed in, stored in a table, or created by another function.`,
          `Hoisting is not a reason to prefer either form. Relying on a call that appears above its declaration works, but it asks the reader to scroll. Many teams define helpers first and call them after, so that the file reads in the order it runs.`,
          `Naming matters more than the form. An anonymous expression in a long chain makes a stack trace read "anonymous" at three levels. Giving the function a name, or letting a variable name it, costs nothing and makes production logs readable.`
        ],
        analogy: `A kitchen has fixed stations that are always there, like the grill, and ingredients that change depending on the day's menu. You build the stations once and hand out the changing items on cards.`,
        code: `const formatPrice = typeof Intl !== "undefined"
  ? function (amount) {
      return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD"
      }).format(amount);
    }
  : function (amount) {
      return "$" + amount.toFixed(2);
    };

console.log(formatPrice(1234.5));`,
        output: `Prints "$1,234.50". The branch is picked once at startup, and the rest of the code just calls formatPrice.`,
        mistakes: [
          `Using expressions everywhere and then calling a helper in the first line of the file, which gives "Cannot access 'helper' before initialization".`,
          `Using one form everywhere out of habit and ending up with anonymous callbacks that make stack traces hard to read.`
        ],
        subsections: [
          {
            heading: `6.1 How engines name function expressions`,
            paragraphs: [
              `The engine infers a name from the syntax around the function: the variable it is assigned to, the property key in an object literal, or an explicit name after the function keyword. An expression in an array, or one passed directly as an argument, gets no name at all.`,
              `That inferred name shows up in stack traces and in tools like the browser profiler. It is a small thing that makes a large difference when you are reading a production error report.`
            ],
            analogy: `Name tags at a party: people who wrote their name get called by it, and everybody else is "the person in the grey jacket".`,
            code: `const handlers = {
  save: function () {},
  remove: function removeEntry() {}
};
const archive = function () {};
const list = [function () {}];

console.log(handlers.save.name, handlers.remove.name);
console.log(archive.name);
console.log(JSON.stringify(list[0].name));`,
            output: `Prints "save removeEntry", then "archive", and finally "" (an empty string, shown as two quotes) for the function inside the array.`,
            note: `An explicit name on an expression wins over the inferred name, which is useful when the property key is not a good label.`
          },
          {
            heading: `6.2 Higher-order functions that wrap other functions`,
            paragraphs: [
              `A function that takes a function and returns a new function is a higher-order function. Logging, timing, retry and caching wrappers all follow the same shape: accept the original, return a replacement that adds behaviour around the call, and forward the arguments.`,
              `This only works because functions are values. You can write the wrapper once and apply it to any function without touching the function itself.`
            ],
            analogy: `A gift-wrap counter takes whatever item you bring, adds paper and a ribbon, and hands back a package. The counter does not need to know what is inside.`,
            code: `const withLogging = function (fn) {
  return function (...args) {
    const result = fn(...args);
    console.log(fn.name + "(" + args.join(", ") + ") -> " + result);
    return result;
  };
};

function addFine(base, extra) {
  return base + extra;
}

const loggedAddFine = withLogging(addFine);
loggedAddFine(2, 3);`,
            output: `Prints "addFine(2, 3) -> 5". The wrapper used the original function's name for the log message.`,
            note: `A wrapper that forgets to return the result silently turns the function into one that always returns undefined.`
          }
        ]
      }
    ],
    challenge: `Write a function makeLateFeeCalculator(ratePerDay, graceDays) that returns a function. The returned function takes the number of days a book is late and returns the fee, charging nothing inside the grace period. Create one calculator for students and one for staff, and show that they do not share state.`,
    solution: `function makeLateFeeCalculator(ratePerDay, graceDays) {
  return function (daysLate) {
    const billable = Math.max(0, daysLate - graceDays);
    return billable * ratePerDay;
  };
}

const studentFee = makeLateFeeCalculator(0.25, 3);
const staffFee = makeLateFeeCalculator(0.1, 0);

console.log(studentFee(2), studentFee(10));
console.log(staffFee(10));`,
    miniProject: {
      title: `Library desk with pluggable fine policies`,
      description: [
        `Build a small library desk module. It keeps its loan records private inside an IIFE, stores fine policies as functions in a lookup table, picks a policy by member kind with a safe fallback, and wraps the fine calculation in a logging decorator.`,
        `The project uses declarations for stable internal helpers, expressions for the values that change by member kind, a callback to report overdue loans, and an IIFE to keep the state private.`
      ],
      code: `"use strict";
const libraryDesk = (function () {
  const loans = new Map();
  const finePolicies = {
    standard: function (days) { return days * 0.25; },
    student: function (days) { return Math.max(0, days - 3) * 0.25; }
  };

  function checkOut(title, member) {
    loans.set(title, member);
    return title + " -> " + member;
  }

  function fine(kind, days) {
    const policy = finePolicies[kind] ?? finePolicies.standard;
    return policy(days);
  }

  function eachLoan(callback) {
    for (const [title, member] of loans) callback(title, member);
  }

  return { checkOut: checkOut, fine: fine, eachLoan: eachLoan };
})();

console.log(libraryDesk.checkOut("Dune", "ana"));
console.log(libraryDesk.checkOut("Emma", "ben"));
libraryDesk.eachLoan(function (title, member) {
  console.log(member + " has " + title);
});
console.log(libraryDesk.fine("student", 5), libraryDesk.fine("guest", 5));`,
      output: `Prints "Dune -> ana", "Emma -> ben", "ana has Dune", "ben has Emma", and finally "0.5 1.25". The student fine ignores three grace days, and the unknown kind guest falls back to the standard policy.`
    },
    commonMistakes: [
      `Calling a const function expression before the line that defines it, which raises "Cannot access 'name' before initialization".`,
      `Passing a call result instead of the function itself, for example setTimeout(run(), 100), so run executes immediately and the timer receives undefined.`,
      `Forgetting that a method pulled out of its object loses this when it is passed as a callback.`,
      `Starting an IIFE on a line after a statement without a semicolon, so the two are parsed as one expression.`,
      `Declaring functions inside if blocks and relying on sloppy-mode behaviour that differs between scripts and modules.`,
      `Giving the same function name twice in one scope and not noticing that the later declaration replaces the earlier one.`,
      `Passing built-ins like parseInt straight into map and getting NaN because of the extra index argument.`
    ],
    bestPractices: [
      `Prefer const for function expressions so accidental reassignment and duplicate names are errors, not silent overwrites.`,
      `Order definitions before their use even when hoisting would allow otherwise; a file that reads top to bottom is easier to follow.`,
      `Give callbacks a name when they are longer than a line or two, because names show up in stack traces.`,
      `Wrap methods in a function or use bind when passing them as callbacks, and verify the receiver in a quick test.`,
      `Use an async wrapper for startup code in scripts and prefer modules where top-level await is available.`,
      `Keep factory-created private state small and obvious; if the state grows, switch to a class.`,
      `Run a linter with rules for redeclared names, unused expressions and no-use-before-define so these mistakes are caught on save.`
    ],
    prerequisites: [
      `You should know how to declare variables with let and const and understand the basic data types.`,
      `You should be comfortable calling a function with arguments and using its return value.`,
      `A passing familiarity with objects and arrays helps, since the examples store functions inside them.`
    ],
    summary: [
      `A declaration is a named statement; an expression is a value, and the parser decides which one you wrote from the position of the function keyword.`,
      `Declarations are fully hoisted, so they can be called above their definition; expressions follow the rules of the variable that holds them.`,
      `ReferenceError about initialisation points at const or let; "is not a function" on a var variable points at a hoisted undefined.`,
      `Functions are first-class values: they can be stored, passed, returned, and given properties.`,
      `A callback is a function handed to code that will call it later; pass the function, not the result of calling it.`,
      `Methods passed as callbacks lose their receiver unless you wrap them or bind them.`,
      `An IIFE creates a private scope for one-off setup, and an async IIFE gives scripts a place to use await.`,
      `Name your functions, either directly or through the variable that holds them, so errors in production are readable.`
    ],
    reviewQuestions: [
      {
        question: `Why can you call a function declaration before it appears in the file but not a const function expression?`,
        answer: `When the scope is created, the engine creates and attaches function declarations immediately, so they are ready before any line runs. A const function expression only creates the function when its line executes, and until then the binding sits in the temporal dead zone, so reading it throws a ReferenceError.`
      },
      {
        question: `What is printed by the snippet, and why?`,
        answer: `It prints "undefined" and then throws a TypeError. The var variable is hoisted and set to undefined, so reading it is fine, but calling undefined as a function is not allowed.`,
        code: `console.log(typeof helper);
helper();
var helper = function () { return 1; };`
      },
      {
        question: `What is an IIFE and why does it need the extra parentheses?`,
        answer: `It is a function expression that runs immediately. Without the surrounding parentheses, a line that starts with the function keyword is parsed as a declaration, which requires a name and cannot be called in place. The parentheses switch the parser into expression mode.`
      },
      {
        question: `What does first-class function mean in practice?`,
        answer: `A function can be assigned to a variable, stored in a data structure, passed as an argument, returned from another function and carry properties. It is treated like any other value, which is what makes callbacks and higher-order functions possible.`
      },
      {
        question: `Why does passing wallet.describe as a callback lose the owner?`,
        answer: `The method is just a function value. When the receiver calls it, nothing is on the left of the call, so this is undefined in strict code. Wrapping in another function or using bind sets the receiver explicitly.`
      }
    ],
    faq: [
      {
        question: `What is the difference between a function declaration and a function expression in JavaScript?`,
        answer: `A declaration is a statement that begins with the function keyword and requires a name; it is hoisted with its body. An expression is a function written where a value is expected, such as after an equals sign, and it exists only after execution reaches it.`
      },
      {
        question: `Are function expressions hoisted?`,
        answer: `The variable that holds the expression is hoisted, but the function object is created only when the assignment runs. With var the variable starts as undefined, and with let or const it is in the temporal dead zone.`
      },
      {
        question: `Do I still need IIFEs in modern JavaScript?`,
        answer: `Less often. Block scope and ES modules cover most privacy needs. IIFEs remain useful for one-off computed values and for async startup code in scripts that are not modules.`,
        code: `const settings = (() => {
  const raw = "dark,compact";
  const [theme, density] = raw.split(",");
  return { theme, density };
})();
console.log(settings);`
      },
      {
        question: `What is a callback function?`,
        answer: `A callback is any function you pass to another function so that it can be called later. It can be called immediately, as with array methods, or after an event, timer or network response.`
      }
    ],
    metaTitle: `JS Function Expressions vs Declarations | Learnbyte`,
    metaDescription: `Learn JavaScript function expressions vs declarations with real examples: hoisting rules, callbacks, first-class functions, IIFE patterns and common traps.`,
    keywords: [`javascript function expressions`, `function declaration vs expression`, `javascript hoisting`, `javascript callbacks`, `iife javascript`, `first-class functions`],
    level: `beginner`,
    readTime: 14,
    furtherReading: [
      { label: `MDN: function expressions`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/function` },
      { label: `MDN: function declarations`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/function` },
      { label: `MDN: hoisting`, url: `https://developer.mozilla.org/en-US/docs/Glossary/Hoisting` },
      { label: `MDN: IIFE`, url: `https://developer.mozilla.org/en-US/docs/Glossary/IIFE` },
      { label: `ECMAScript specification`, url: `https://tc39.es/ecma262/` }
    ],
    related: [
      { label: `Functions`, path: `/javascript/v1/fundamentals/functions` },
      { label: `Arrow functions: the basics`, path: `/javascript/v1/fundamentals/arrow-functions` },
      { label: `Variable scope and closures`, path: `/javascript/v1/advanced-working/variable-scope` },
      { label: `Callbacks`, path: `/javascript/v1/promises/callbacks` }
    ]
  },
  arrowFunctions: {
    title: `JavaScript Arrow Functions: Syntax, Implicit Return and When to Use Them`,
    subtitle: `Learn the short function syntax, the return rules that trip people up, and the few limits worth knowing before you use it everywhere.`,
    introduction: [
      `Arrow functions are the first thing most people notice when they read modern JavaScript. The little => shows up in nearly every array callback, promise chain and event handler. If you have only seen the long function keyword, the syntax looks like a puzzle: where did the braces go, where is return, why are there sometimes parentheses around the whole body?`,
      `This lesson teaches JavaScript arrow functions from the ground up: how to write them with zero, one or many parameters, how implicit return really works, what changes when you add braces, and how to keep multi-line arrows readable. We finish with the handful of things an arrow cannot do, so you recognise them before they cost you an afternoon.`,
      `The deeper story, how an arrow gets its this value and why that matters for classes and event handlers, has its own lesson in the advanced section. Here we only mark the borders and point you there.`
    ],
    sections: [
      {
        heading: `1. From function to arrow: the basic syntax`,
        paragraphs: [
          `An arrow function is a function expression written with a shorter notation. You list the parameters, then the arrow token, then the body. Everything else, calling it, passing it around, storing it in a const, works exactly as it does for any other function value.`,
          `The easiest way to learn the syntax is to take an ordinary function expression and remove things. Drop the function keyword, add => between the parameter list and the body, and if the body is a single expression, drop the braces and the return keyword too. What remains is the arrow form.`,
          `Internally an arrow is still a function object that can be called. The engine marks it as a different kind of function: it has no own this binding, no arguments object and no ability to act as a constructor. For now it is enough to know that the notation is shorter and the object is slightly more limited.`
        ],
        analogy: `Think of a shortcut on a recipe card. The full version says "take two eggs, crack them, whisk, return the mixture". The shortcut just says "two eggs, whisked". When the instruction is one step, the long wording adds nothing.`,
        code: `const lineTotalLong = function (price, quantity) {
  return price * quantity;
};
const lineTotal = (price, quantity) => price * quantity;

console.log(lineTotalLong(4.5, 2), lineTotal(4.5, 2));`,
        output: `Prints "9 9". Both functions compute the same result; the arrow just says it with less ceremony.`,
        note: `An arrow function is always an expression. There is no arrow declaration, so it is never hoisted the way a function statement is.`,
        mistakes: [
          `Writing the arrow on the wrong side of the parameters, as in "=> (a, b)", which fails with "SyntaxError: Unexpected token '=>'".`,
          `Putting a line break between the parameter list and the arrow. That is not allowed and gives a SyntaxError; keep => on the same line as the closing parenthesis.`
        ],
        subsections: [
          {
            heading: `1.1 One parameter: parentheses are optional`,
            paragraphs: [
              `When an arrow has exactly one plain parameter, you may leave out the parentheses around it. That is why you see so many callbacks like title => title.trim(). The shorter form is only an option, not a rule, and many teams keep the parentheses for consistency.`,
              `The moment the parameter has a default value, a destructuring pattern or a rest marker, the parentheses become mandatory, because without them the parser cannot tell where the list ends.`
            ],
            analogy: `A single guest at a reception desk can just say their name. A group of guests needs to hand over a list so nobody gets lost.`,
            code: `const trimTitle = title => title.trim();
const shout = (text) => text.toUpperCase() + "!";

console.log(trimTitle("  Dune  "), shout("open"));`,
            output: `Prints "Dune OPEN!". The trimmed title and the shouted word came from two arrows, one with parentheses and one without.`,
            note: `Pick one style, with or without parentheses on single parameters, and let a formatter enforce it so diffs stay quiet.`
          },
          {
            heading: `1.2 Zero or several parameters, defaults and destructuring`,
            paragraphs: [
              `With no parameters you must write an empty pair of parentheses. With two or more, you write a comma-separated list inside parentheses, just as for any function. Default values and destructuring behave exactly as they do elsewhere.`,
              `Destructuring in the parameter list is especially nice for arrows, because it documents which fields of an object the function really uses.`
            ],
            analogy: `A form with no fields still has a submit button, so you need the empty box to show that nothing is expected. A longer form lists every field, and some fields come pre-filled.`,
            code: `const now = () => "08:30";
const greet = (name = "guest", { vip = false } = {}) =>
  (vip ? "Welcome back, " : "Hello, ") + name;

console.log(now());
console.log(greet());
console.log(greet("Ira", { vip: true }));`,
            output: `Prints "08:30", then "Hello, guest", then "Welcome back, Ira". The second parameter has its own default object, so calling greet() with no arguments works.`,
            note: `Without the "= {}" after the destructured parameter, calling greet() would throw "Cannot destructure property 'vip' of 'undefined'".`
          },
          {
            heading: `1.3 Rest parameters for a variable number of arguments`,
            paragraphs: [
              `Arrows have no arguments object, so when you need a flexible number of inputs you use a rest parameter. It collects the remaining arguments into a real array that you can map, filter and reduce.`,
              `Compared with the old arguments object, a rest parameter is clearer in the signature and is an actual array rather than an array-like.`
            ],
            analogy: `A cashier who accepts any number of items on the belt, rather than only exactly three, needs a tray to collect them all.`,
            code: `const average = (...marks) =>
  marks.length === 0
    ? 0
    : marks.reduce((sum, mark) => sum + mark, 0) / marks.length;

console.log(average(70, 85, 100), average());`,
            output: `Prints "85 0". The call with no marks falls into the empty branch instead of dividing by zero.`,
            note: `Dividing by an empty length gives NaN, not an error. Guard the empty case explicitly, as above.`
          }
        ]
      },
      {
        heading: `2. Implicit return versus a block body`,
        paragraphs: [
          `The body of an arrow comes in two shapes. If it is a single expression with no braces, the arrow evaluates that expression and returns the result automatically. That is the implicit return. If the body is wrapped in braces, it is an ordinary function block, and nothing is returned unless you write a return statement.`,
          `Most arrow bugs come from mixing these up. Adding braces to "make room" for a second line quietly turns the function into one that returns undefined. The braces change the meaning of the body, not just its look.`,
          `The parser handles the two shapes differently from the very first token after the arrow. If it sees an opening brace, it parses a block. Anything else, it parses a single expression. That rule also explains the object-literal problem we cover below.`
        ],
        analogy: `A vending machine either hands you the item the moment you press the button, or, if there is a clerk behind a window, they only give you something if they explicitly pass it through. Braces are the clerk: they need an instruction to hand anything over.`,
        code: `const priceWithTax = amount => amount * 1.2;
const priceWithTaxBlock = amount => {
  amount * 1.2; // computed, then thrown away
};

console.log(priceWithTax(100), priceWithTaxBlock(100));`,
        output: `Prints "120 undefined". The block version computed a value but never returned it.`,
        diagram: `amount => amount * 1.2        expression body   -> returns result
amount => { amount * 1.2 }    block body        -> returns undefined
amount => { return amount * 1.2 }  block + return -> returns result`,
        mistakes: [
          `Wrapping an arrow body in braces and forgetting return, so every call gives undefined and the next line fails with "Cannot read properties of undefined".`,
          `Using a statement such as if or a loop after the arrow without braces. Statements are not expressions and give "SyntaxError: Unexpected token 'if'".`
        ],
        subsections: [
          {
            heading: `2.1 Returning an object literal`,
            paragraphs: [
              `A pair of braces after the arrow is read as a block, never as an object. So an arrow that tries to return an object literal directly ends up with a block containing a label and an expression, which is valid JavaScript but returns undefined.`,
              `The fix is to wrap the object in parentheses. The parentheses tell the parser it is looking at an expression, and an object literal is a perfectly good expression.`
            ],
            analogy: `If a letter starts with "Dear", the reader knows it is a letter. A bare list in curly brackets could be a letter or a shopping list; the parentheses are the envelope that says which.`,
            code: `const broken = id => { id: id };
const fixed = id => ({ id: id, active: true });

console.log(broken(7), fixed(7));`,
            output: `Prints "undefined { id: 7, active: true }". The broken version parsed "id: id" as a labelled statement inside a block.`,
            note: `Linters flag unused labels, which is often how this bug is discovered.`
          },
          {
            heading: `2.2 Multi-line expression bodies`,
            paragraphs: [
              `An implicit return can span several lines as long as it is still one expression. Chained ternaries, long boolean conditions and method chains all qualify. Indenting such an expression so each branch has its own line keeps it readable.`,
              `If the expression keeps growing, that is a signal to switch to a block body with named intermediate values. Readability beats brevity.`
            ],
            analogy: `A grading table on the wall reads top to bottom: if the score reaches this, grade A, otherwise look at the next row. It is one rule, written across several lines.`,
            code: `const gradeOf = score =>
  score >= 90 ? "A" :
  score >= 75 ? "B" :
  score >= 50 ? "C" : "F";

console.log([95, 80, 55, 20].map(gradeOf));`,
            output: `Prints [ 'A', 'B', 'C', 'F' ]. Each score matched the first row whose threshold it met.`,
            note: `Keep the order of the ternary branches strict, highest threshold first, or the early rows swallow everything.`
          },
          {
            heading: `2.3 The forgotten return inside map`,
            paragraphs: [
              `Array methods like map use the return value of the callback to build the new array. If your arrow has braces and no return, map happily produces an array full of undefined. There is no error, which makes this one of the quietest bugs in everyday code.`,
              `When you see an array of undefined where you expected data, check the callback for a missing return before anything else.`
            ],
            analogy: `A mail sorter who reads each letter but never puts any into the outgoing bag will hand you an empty bag and a straight face.`,
            code: `const names = ["ana", "ben"];

// Wrong way: braces, no return
console.log(names.map(name => { name.toUpperCase(); }));

// Right way: either drop the braces or add return
console.log(names.map(name => { return name.toUpperCase(); }));`,
            output: `The wrong version prints [ undefined, undefined ]; the right one prints [ 'ANA', 'BEN' ].`,
            note: `forEach ignores return values, so a missing return only hurts methods that use them: map, filter, sort, reduce, find and friends.`
          }
        ]
      },
      {
        heading: `3. Arrows as callbacks`,
        paragraphs: [
          `The most common home for an arrow is as a callback: a short function passed to map, filter, sort, reduce, forEach, a promise, or an event listener. This is where the shorter notation pays off most, because the function is tiny and used once.`,
          `Reading a chain of arrows works best from the inside out: each arrow is a little rule about one element. filter says which to keep, map says how to transform, sort says how two compare, reduce says how to combine.`,
          `Performance wise, an arrow callback costs the same as a regular function callback. The engine creates a function object each time the surrounding code runs, which is negligible unless it sits in an extremely hot loop, and even then the cost is usually in the work done, not in creating the function.`
        ],
        analogy: `A librarian at a returns desk follows small rules: "keep books that are damaged on this shelf", "stamp every book". Each rule is a single instruction applied to every item that passes by.`,
        code: `const marks = [
  { student: "Asha", score: 82 },
  { student: "Bilal", score: 47 },
  { student: "Chen", score: 91 },
  { student: "Dara", score: 64 }
];

const passed = marks
  .filter(entry => entry.score >= 50)
  .map(entry => entry.student);

console.log(passed);`,
        output: `Prints [ 'Asha', 'Chen', 'Dara' ]. Bilal was filtered out before the names were extracted.`,
        mistakes: [
          `Chaining many arrows in one line until nobody can tell where one callback ends and the next begins. Break the chain over lines, one step per line.`,
          `Mutating the original array inside a callback, for example calling sort directly on shared data, and then wondering why another part of the page changed.`
        ],
        subsections: [
          {
            heading: `3.1 Sorting with a comparator arrow`,
            paragraphs: [
              `sort takes a comparator that receives two items and returns a negative number, zero or a positive number. An arrow like (a, b) => a.kg - b.kg is the standard way to sort numbers ascending. Subtracting in the other order sorts descending.`,
              `Remember that sort changes the array in place. Copy first with the spread syntax when the original order still matters.`
            ],
            analogy: `A postal worker weighs two parcels at a time and puts the lighter one first. Repeating that comparison enough times puts the whole pile in order.`,
            code: `const parcels = [
  { id: "p1", kg: 2.5 },
  { id: "p2", kg: 0.4 },
  { id: "p3", kg: 1.2 }
];

const lightFirst = [...parcels]
  .sort((a, b) => a.kg - b.kg)
  .map(parcel => parcel.id);

console.log(lightFirst, parcels[0].id);`,
            output: `Prints "[ 'p2', 'p3', 'p1' ] p1". The original array was copied before sorting, so parcels[0] is still p1.`,
            note: `Never write a comparator as a => a > b. It returns a boolean, and engines treat true and false as 1 and 0, so the order comes out wrong or unstable.`
          },
          {
            heading: `3.2 reduce with an object accumulator`,
            paragraphs: [
              `reduce folds an array into one value, and that value can be an object. The arrow receives the running result and the current item, and returns the new running result. Returning an object literal means you need the parentheses from the earlier section.`,
              `Spreading the accumulator on every step is easy to read but creates a new object each time. For large inputs, mutate one accumulator object inside a block body instead.`
            ],
            analogy: `A cashier keeps one running tally sheet per city. Each new order slip is added to the right line, and by the end of the day the sheet holds the totals.`,
            code: `const orders = [
  { city: "Pune", total: 30 },
  { city: "Goa", total: 20 },
  { city: "Pune", total: 15 }
];

const byCity = orders.reduce(
  (totals, order) => ({
    ...totals,
    [order.city]: (totals[order.city] ?? 0) + order.total
  }),
  {}
);

console.log(byCity);`,
            output: `Prints { Pune: 45, Goa: 20 }. The two Pune orders were combined into one entry.`,
            note: `Always pass an initial value to reduce. On an empty array without one, reduce throws "Reduce of empty array with no initial value".`
          },
          {
            heading: `3.3 Arrows in timers and event-style callbacks`,
            paragraphs: [
              `Timers and event listeners take a function and run it later. An arrow keeps these calls compact, and because it closes over the variables around it, it can use the loop index or the current item without extra plumbing.`,
              `Inside a for...of or forEach, each iteration has its own binding, so every arrow sees its own item. That is the safe, modern behaviour.`
            ],
            analogy: `Setting several alarms on a phone, each labelled with its own chore. Each alarm remembers its label and rings in its own time.`,
            code: `const tasks = ["water plants", "email", "stretch"];

tasks.forEach((task, index) => {
  setTimeout(() => console.log((index + 1) + ". " + task), index * 5);
});`,
            output: `Prints "1. water plants", then "2. email", then "3. stretch", about five milliseconds apart.`,
            note: `With the old var-based for loop all three arrows would share one variable and print the same value. let in the loop head fixes that.`
          }
        ]
      },
      {
        heading: `4. Writing multi-line arrows that stay readable`,
        paragraphs: [
          `Arrows are not only for one-liners. When the logic needs a few steps, use a block body, give the intermediate results names and finish with an explicit return. This looks almost like a regular function, and that is fine. The shorter syntax is a tool, not a rule.`,
          `A useful test: if you have to read the arrow twice to understand it, give it a name. Assign it to a const so it appears in stack traces, or extract it into a separate function and pass the name to map or filter.`,
          `Guard clauses, early returns for invalid input, work in arrows exactly as they do elsewhere. They keep the main path of the function unindented and easy to follow.`
        ],
        analogy: `A packing checklist at a warehouse is clearer with each step on its own line than squeezed into one sentence, even though a single sentence would technically hold the same information.`,
        code: `const summarizeOrder = order => {
  const subtotal = order.items.reduce(
    (sum, item) => sum + item.price * item.qty,
    0
  );
  const shipping = subtotal >= 50 ? 0 : 4.99;
  return { subtotal, shipping, total: +(subtotal + shipping).toFixed(2) };
};

console.log(summarizeOrder({
  items: [{ price: 12.5, qty: 2 }, { price: 8, qty: 1 }]
}));`,
        output: `Prints { subtotal: 33, shipping: 4.99, total: 37.99 }. The subtotal is below 50, so shipping is charged.`,
        mistakes: [
          `Cramming validation, calculation and formatting into one expression, so a bug anywhere makes the whole line fail without a clue which part.`,
          `Using toFixed and forgetting it returns a string. The unary plus in the example converts it back to a number.`
        ],
        subsections: [
          {
            heading: `4.1 Guard clauses and early returns`,
            paragraphs: [
              `Check the bad inputs first and return a safe value immediately. The rest of the body can then assume the input is valid. In an arrow this requires a block body, since an early return is a statement.`,
              `Return the same kind of value from every branch. An arrow that returns a number in one path and undefined in another makes callers guess.`
            ],
            analogy: `A bouncer checks tickets at the door. People without a ticket never reach the inside, so the staff there do not need to re-check.`,
            code: `const parseQuantity = text => {
  if (typeof text !== "string") return 0;
  const value = Number.parseInt(text, 10);
  return Number.isNaN(value) || value < 0 ? 0 : value;
};

console.log(parseQuantity("3"), parseQuantity("-2"), parseQuantity("abc"), parseQuantity(5));`,
            output: `Prints "3 0 0 0". Negative text, non-numeric text and a non-string all fall back to zero.`,
            note: `Number.parseInt("3.9", 10) gives 3, not 4. If you need rounding, convert with Number first and round explicitly.`
          },
          {
            heading: `4.2 Extract a busy callback into a named arrow`,
            paragraphs: [
              `When a filter or map callback has more than one condition, pull it out and give it a descriptive name. The call site then reads like a sentence, and the rule can be tested alone.`,
              `The name is also what appears in stack traces and profilers, which beats a wall of anonymous functions.`
            ],
            analogy: `A club says "loyal members get a discount". The rule for "loyal" is written once on a board, not repeated at every till.`,
            code: `const members = [
  { name: "Lena", active: true, years: 4 },
  { name: "Omar", active: false, years: 9 },
  { name: "Pia", active: true, years: 1 }
];

const isLoyal = member => member.active && member.years >= 3;

console.log(members.filter(isLoyal).map(member => member.name));
console.log(isLoyal.name);`,
            output: `Prints [ 'Lena' ] and then "isLoyal". The function's name was inferred from the const it was assigned to.`,
            note: `An arrow passed straight into a call has an empty name. Only arrows assigned to a variable or property get a useful one.`
          },
          {
            heading: `4.3 Arrows that return arrows`,
            paragraphs: [
              `Writing one arrow after another, percent => price => ..., creates a function that returns a function. The inner arrow remembers the outer parameter. This is handy for building specialised helpers from a general one.`,
              `Use it sparingly. Two levels are readable; four levels are puzzle material, and a named factory function is kinder to the next person.`
            ],
            analogy: `A coupon stamp: you set the discount rate once at the start of the sale, and then every price handed to the stamp gets the same rate applied.`,
            code: `const discountBy = percent => price => price * (1 - percent / 100);

const tenOff = discountBy(10);
console.log(tenOff(80), discountBy(25)(80));`,
            output: `Prints "72 60". The tenOff helper remembered 10 percent, and the inline call used 25 percent.`,
            note: `Floating point can leak into currency maths. Round at the end of the calculation, not at every step.`
          }
        ]
      },
      {
        heading: `5. What arrows cannot do: a short map of the limits`,
        paragraphs: [
          `Arrows are not just shorter; they are deliberately simpler objects. They do not get their own this. They do not have an arguments object. They cannot be used with new, and they have no prototype property. Each of these is a design choice that suits callbacks and hurts constructors and methods.`,
          `The one that matters most day to day is this. A regular function gets this from how it is called. An arrow ignores that and uses the this of the place where it was written. That is wonderful inside a method that uses a callback, and a trap when you write an object method as an arrow.`,
          `We will not go through the full rules here. The advanced lesson on arrow functions revisited covers lexical this, call and bind on arrows, and class fields. Treat this section as a warning label that tells you when to read that lesson.`
        ],
        analogy: `A paper cup is perfect for a quick drink and useless for soup you need to reheat. It is not a worse cup; it is built for a narrower job.`,
        code: `"use strict";
const shelf = {
  label: "Fiction",
  books: ["Dune", "Emma"],
  tagWithArrow() {
    return this.books.map(book => this.label + ": " + book);
  },
  tagWithFunction() {
    return this.books.map(function (book) {
      return this.label + ": " + book;
    });
  }
};

console.log(shelf.tagWithArrow());
try {
  shelf.tagWithFunction();
} catch (error) {
  console.log(error.name + ": " + error.message);
}`,
        output: `The arrow version prints [ 'Fiction: Dune', 'Fiction: Emma' ]. The function version throws "TypeError: Cannot read properties of undefined (reading 'label')", because the inner regular function lost the shelf as its receiver.`,
        mistakes: [
          `Writing an object method as an arrow and reading this.something inside it. this is the outer value, so you get undefined or a TypeError instead of the object's property.`,
          `Using new on an arrow and getting "TypeError: X is not a constructor".`
        ],
        subsections: [
          {
            heading: `5.1 Arrows as object methods`,
            paragraphs: [
              `If you assign an arrow to a property, its this does not point at the object. It points at whatever this was where the object literal was written. For a method that needs the object, write it with method shorthand instead.`,
              `Arrows are fine as properties when they do not use this at all, for example a small pure helper stored in a lookup table.`
            ],
            analogy: `A staff badge issued at head office says "head office" even when you carry it into a branch. It does not change to the branch you are standing in.`,
            code: `"use strict";
function makeBadge() {
  const badge = {
    owner: "Rui",
    viaArrow: () => (this === undefined ? "outer this, not the badge" : "something else"),
    viaMethod() {
      return this.owner;
    }
  };
  return badge;
}

const badge = makeBadge();
console.log(badge.viaArrow());
console.log(badge.viaMethod());`,
            output: `Prints "outer this, not the badge" and then "Rui". The arrow looked at the this of makeBadge, which is undefined in a plain strict call.`,
            note: `For the full picture of how this is chosen, read the advanced arrow functions lesson linked at the end.`
          },
          {
            heading: `5.2 No arguments object: use rest`,
            paragraphs: [
              `Regular functions get a special array-like object called arguments. Arrows do not, and referring to arguments inside one either reaches an outer function's arguments or throws a ReferenceError, depending on where you are.`,
              `Skip the question and use a rest parameter. It works in both kinds of function and gives you a real array.`
            ],
            analogy: `A tray you set out on purpose is more reliable than hoping a leftover tray from the previous shift is still on the counter.`,
            code: `"use strict";
function oldCount() {
  return arguments.length;
}
const newCount = (...values) => values.length;

console.log(oldCount(1, 2, 3), newCount(1, 2, 3));`,
            output: `Prints "3 3". Both counted three arguments, the arrow through a rest parameter.`,
            note: `Rest parameters must come last in the list, and you can have only one.`
          },
          {
            heading: `5.3 Arrows are not constructors`,
            paragraphs: [
              `Calling an arrow with new fails. The function has no internal construct behaviour and no prototype property to give new objects. If you need instances, use a class or a regular function.`,
              `This rarely surprises people who read the error, but it appears when someone converts every function to an arrow by search-and-replace.`
            ],
            analogy: `A stamp pad can print the same mark again and again, but it cannot manufacture a brand-new stamp. That needs a different machine.`,
            code: `const Ticket = id => ({ id });

try {
  new Ticket(1);
} catch (error) {
  console.log(error.name + ": " + error.message);
}
console.log(Ticket.prototype);`,
            output: `Prints "TypeError: Ticket is not a constructor" and then "undefined", since an arrow has no prototype property.`,
            note: `Factory functions that return plain objects, like Ticket here, are fine when called without new. Just name them with a lowercase verb to avoid confusion, such as createTicket.`
          }
        ]
      },
      {
        heading: `6. Choosing between arrows and regular functions`,
        paragraphs: [
          `A practical rule works for most teams. Use an arrow for short callbacks and for small helpers stored in const. Use a function declaration for top-level named behaviour and for anything that needs its own this, such as methods or constructors.`,
          `One difference to keep in mind is hoisting. A function declaration is available before its line. An arrow is a value assigned to a variable, so with const it exists only after its line has run.`,
          `Do not choose by character count. Choose the form that makes the call site, the this behaviour and the return rule obvious to the next reader.`
        ],
        analogy: `A toolbox has both a pocket knife and a proper screwdriver set. The pocket knife is quick for small jobs, but you would not build a shelf with it.`,
        code: `try {
  console.log(applyDiscount(100));
} catch (error) {
  console.log(error.name + ": " + error.message);
}

const applyDiscount = amount => amount - 5;
console.log(applyDiscount(100));`,
        output: `The first call prints "ReferenceError: Cannot access 'applyDiscount' before initialization", and the second call prints 95.`,
        mistakes: [
          `Replacing every function declaration with an arrow and then calling one above its definition.`,
          `Choosing arrows for event handlers on classes without understanding which this the handler will see.`
        ],
        subsections: [
          {
            heading: `6.1 Declarations for named, top-level behaviour`,
            paragraphs: [
              `A declaration reads like a heading: the name sits at the start of the line, and you can scan a file for them. They also appear by name in stack traces without any inference.`,
              `Mixing the two is perfectly fine. Declare the named helper once, and use arrows for the tiny callbacks that call it.`
            ],
            analogy: `A building has named rooms with signs on the doors, and temporary notes passed between people in the hall. Both are useful, in different places.`,
            code: `function formatSeat(row, number) {
  return row + String(number).padStart(2, "0");
}

const seats = [["A", 1], ["B", 12]].map(([row, number]) => formatSeat(row, number));
console.log(seats);`,
            output: `Prints [ 'A01', 'B12' ]. The arrow only destructured the pair; the named function did the formatting.`,
            note: `Destructuring in the arrow's parameter list is a clean way to unpack tuples like [row, number].`
          },
          {
            heading: `6.2 Arrows in promise chains`,
            paragraphs: [
              `Promise chains are a natural fit. Each then step is a tiny transformation, and the arrow shape makes the data flow easy to follow from top to bottom.`,
              `If a step grows past a few lines, name it. A chain of named steps reads like an outline of the work.`
            ],
            analogy: `An assembly line where each worker does one small thing and passes the part on. Short instructions fit on a sticky note.`,
            code: `const fetchStub = id => Promise.resolve({ id, title: "Post " + id });

fetchStub(3)
  .then(post => post.title)
  .then(title => console.log(title.toUpperCase()));`,
            output: `Prints "POST 3" after the promise resolves, one microtask after the synchronous code finishes.`,
            note: `Return the value from each then callback. A block-body arrow without return passes undefined to the next step.`
          },
          {
            heading: `6.3 Readable pipelines with named arrows`,
            paragraphs: [
              `Instead of one long chain of inline arrows, you can name each rule and then list them in order. The final pipeline line reads almost like English, and each rule can be changed or tested on its own.`,
              `The trade-off is a few more lines. It is worth it when the rules have business meaning, like paid, priced and most expensive first.`
            ],
            analogy: `A recipe lists "wash, chop, fry" as short named steps. Each step has its own paragraph elsewhere if you need to look up the detail.`,
            code: `const bookings = [
  { seat: "A1", paid: true, nights: 3 },
  { seat: "B2", paid: false, nights: 5 },
  { seat: "C3", paid: true, nights: 1 }
];

const isPaid = booking => booking.paid;
const withCost = booking => ({ ...booking, cost: booking.nights * 40 });
const byCostDesc = (a, b) => b.cost - a.cost;

const invoice = bookings.filter(isPaid).map(withCost).sort(byCostDesc);
console.log(invoice.map(booking => booking.seat + ":" + booking.cost));`,
            output: `Prints [ 'A1:120', 'C3:40' ]. The unpaid booking was dropped, then costs were added and sorted from highest to lowest.`,
            note: `Names for small rules double as documentation. Resist the urge to write a comment that says the same thing.`
          }
        ]
      }
    ],
    challenge: `Write an arrow function makeTax(rate) that returns another arrow taking a price and returning the price plus tax, rounded to two decimals. Then use it with map on an array of prices, and write the map callback in two forms: once with an implicit return and once with a block body and explicit return.`,
    solution: `const makeTax = rate => price => +(price * (1 + rate)).toFixed(2);

const withTax = makeTax(0.18);
const prices = [10, 24.5, 99.99];

console.log(prices.map(price => withTax(price)));
console.log(prices.map(price => {
  return withTax(price);
}));`,
    miniProject: {
      title: `Student marks report`,
      description: [
        `Build a small report from raw marks. You will use a rest-parameter arrow to compute averages, a ternary arrow to assign grades, a block-body arrow with destructured parameters to build report rows, sort with a comparator, and an arrow that returns an arrow to apply a bonus.`,
        `Notice how each rule has a name, and how the final lines read as a short script.`
      ],
      code: `const students = [
  { name: "Asha", marks: [82, 90, 76] },
  { name: "Bilal", marks: [45, 52, 38] },
  { name: "Chen", marks: [91, 88, 95] }
];

const average = (...values) => values.reduce((sum, value) => sum + value, 0) / values.length;
const gradeFor = score => (score >= 85 ? "A" : score >= 60 ? "B" : "C");

const toRow = ({ name, marks }) => {
  const mean = average(...marks);
  return { name, mean: +mean.toFixed(1), grade: gradeFor(mean) };
};

const report = students.map(toRow).sort((a, b) => b.mean - a.mean);
report.forEach(({ name, mean, grade }) => {
  console.log(name.padEnd(6) + mean + " " + grade);
});

const curve = bonus => score => Math.min(100, score + bonus);
console.log(report.map(row => curve(5)(row.mean)));`,
      output: `Prints three rows sorted by average, "Chen  91.3 A", "Asha  82.7 B" and "Bilal 45 C", followed by the curved averages [ 96.3, 87.7, 50 ].`
    },
    commonMistakes: [
      `Adding braces to an arrow body and forgetting return, so map and filter silently produce undefined or empty results.`,
      `Returning an object literal without wrapping it in parentheses, which makes the braces a block and returns undefined.`,
      `Using an arrow as an object method and expecting this to be the object.`,
      `Using the arguments object inside an arrow instead of a rest parameter.`,
      `Calling an arrow with new and getting "is not a constructor".`,
      `Calling a const arrow before its definition and getting a ReferenceError about initialisation.`,
      `Writing a sort comparator that returns a boolean rather than a number.`,
      `Squeezing too much logic into one expression so that debugging becomes guesswork.`
    ],
    bestPractices: [
      `Use arrows for short callbacks and small helpers; use declarations or methods for named behaviour and for anything that needs its own this.`,
      `Assign arrows to const so they get a name that appears in stack traces.`,
      `Switch to a block body and named intermediate values when an expression stops fitting comfortably on a line or two.`,
      `Wrap returned object literals in parentheses every time, and let a formatter keep the style consistent.`,
      `Prefer rest parameters over arguments, in every function.`,
      `Extract multi-condition callbacks into named functions so the call site reads like a sentence.`,
      `Copy arrays with the spread syntax before sorting if the original order matters.`,
      `Read the advanced arrow functions lesson before using arrows inside classes or event handlers that rely on this.`
    ],
    prerequisites: [
      `You should be comfortable declaring variables with const and let and calling functions with arguments.`,
      `You should have seen regular function expressions, since the arrow is introduced as a shorter version of them.`,
      `Basic array methods such as map and filter make the examples easier to follow, though each is explained as it is used.`
    ],
    summary: [
      `An arrow function is a function expression with the shape parameters, arrow, body.`,
      `One parameter can skip parentheses; zero, several, default, rest and destructured parameters need them.`,
      `A body without braces returns its expression automatically; a body with braces needs an explicit return.`,
      `Wrap an object literal in parentheses when returning it from an expression body.`,
      `A callback with braces and no return gives undefined, which makes map produce arrays of undefined.`,
      `Arrows are not hoisted like declarations, have no arguments object, and cannot be called with new.`,
      `An arrow takes this from where it was written, which suits callbacks and is wrong for object methods.`,
      `Name your arrows by assigning them to const, and extract anything long into a named helper.`
    ],
    reviewQuestions: [
      {
        question: `What does the following code print and why?`,
        answer: `It prints [ undefined, undefined, undefined ]. The arrow uses braces, so it is a block body, and nothing is returned. Remove the braces or add return to fix it.`,
        code: `const doubled = [1, 2, 3].map(n => { n * 2; });
console.log(doubled);`
      },
      {
        question: `How do you return an object literal from an arrow with an expression body?`,
        answer: `Wrap the literal in parentheses: id => ({ id }). Without them the braces are parsed as a function block and the arrow returns undefined.`
      },
      {
        question: `Why should an object method not usually be an arrow function?`,
        answer: `An arrow does not get its own this; it uses the this of the surrounding scope. Inside an object literal that is not the object, so this.property reads from the wrong place. Method shorthand gives the method the object as its receiver when it is called with dot notation.`
      },
      {
        question: `Why does new on an arrow function throw?`,
        answer: `Arrows have no internal construct behaviour and no prototype property. The engine therefore reports that the function is not a constructor. Use a class or a regular function when you need instances.`
      },
      {
        question: `Are arrow functions faster than regular functions?`,
        answer: `No meaningful difference exists for ordinary use. Both create a function object and both are called the same way. Choose by semantics, not speed.`
      }
    ],
    faq: [
      {
        question: `What is an arrow function in JavaScript?`,
        answer: `It is a shorter way to write a function expression using the => token. It can return a single expression implicitly, and it takes this from the surrounding code instead of from the way it is called.`
      },
      {
        question: `When should I not use an arrow function?`,
        answer: `Avoid it for object methods that need this, for constructors, for functions that need the arguments object, and for named top-level functions you want to call before their definition.`
      },
      {
        question: `Do arrow functions need curly braces?`,
        answer: `Only when the body has more than one statement or you want an explicit return. A single expression needs no braces, and then it is returned automatically.`,
        code: `const square = n => n * n;
const verbose = n => {
  const result = n * n;
  return result;
};
console.log(square(4), verbose(4));`
      },
      {
        question: `Why does my arrow function return undefined?`,
        answer: `The most common cause is a block body without a return statement. The second most common is an object literal that was parsed as a block because it was not wrapped in parentheses.`
      }
    ],
    metaTitle: `JavaScript Arrow Functions Explained | Learnbyte`,
    metaDescription: `Learn JavaScript arrow functions step by step: syntax, implicit return, single parameters, multi-line bodies, common traps and when to pick a regular function.`,
    keywords: [`javascript arrow functions`, `arrow function syntax`, `implicit return javascript`, `arrow vs regular function`, `es6 arrow functions`, `javascript callbacks`],
    level: `beginner`,
    readTime: 15,
    furtherReading: [
      { label: `MDN: arrow function expressions`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Functions/Arrow_functions` },
      { label: `MDN: rest parameters`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Functions/rest_parameters` },
      { label: `MDN: Array.prototype.map`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/map` },
      { label: `ECMAScript specification: arrow function definitions`, url: `https://tc39.es/ecma262/` }
    ],
    related: [
      { label: `Arrow functions revisited (this, call, bind)`, path: `/javascript/v1/advanced-working/arrow-revisited` },
      { label: `Function expressions`, path: `/javascript/v1/fundamentals/expressions` },
      { label: `Functions`, path: `/javascript/v1/fundamentals/functions` },
      { label: `Object methods and this`, path: `/javascript/v1/objects/object-methods` }
    ]
  },
  specialValues: {
    title: `JavaScript Essentials Recap: Syntax, Types, Operators, Loops and Functions`,
    subtitle: `A second look at the fundamentals, aimed at the traps that survive the first read.`,
    introduction: [
      `By the time you finish the fundamentals chapter, you have met a lot of rules: how statements end, which keyword declares a variable, what typeof says about null, why "5" + 2 is not 7, when a loop stops, how a function returns. Most of those rules are easy on the day you learn them and easy to forget by the following week.`,
      `This JavaScript essentials recap goes back over each area with new examples, and spends its time on what actually goes wrong in practice. It is not a fast tour; every section has a real piece of behaviour you can run and a trap that has cost someone real debugging time.`,
      `Treat it as a checkup. If a section feels obvious, run the code and confirm the output matches your prediction. If it surprises you, go back to the full lesson linked at the end of the section topic and read it properly.`
    ],
    sections: [
      {
        heading: `1. Syntax rules and strict mode`,
        paragraphs: [
          `JavaScript is case-sensitive, reads a script from top to bottom, and splits it into statements. Semicolons end statements, but the language will insert them for you in many places. That helpful behaviour, automatic semicolon insertion, is also the source of the most famous syntax trap in the language.`,
          `Strict mode is an opt-in switch that turns a set of silent mistakes into real errors. You turn it on with the directive "use strict" at the top of a script or a function. ES modules and class bodies are strict automatically, so in modern projects you often get it without asking.`,
          `Internally, the engine tokenises the source, parses it into a syntax tree and only then runs it. A syntax error is therefore reported before any line of the script executes. A runtime error, such as reading a missing variable, appears only when that line is reached.`
        ],
        analogy: `Think of a sports match. The syntax rules are the rules of the game, and strict mode is the referee who stops enforcing "play on" and blows the whistle at every foul instead of letting small ones slide.`,
        code: `function getCartWrong() {
  return
  { items: 2 };
}

function getCartRight() {
  return {
    items: 2
  };
}

console.log(getCartWrong());
console.log(getCartRight());`,
        output: `Prints "undefined" and then { items: 2 }. A line break right after return makes the engine insert a semicolon, so the object on the next line is never reached.`,
        note: `Always begin the value on the same line as return, and let a formatter do the rest.`,
        mistakes: [
          `Breaking the line after return, throw or break, which ends the statement early.`,
          `Mixing up capitalisation, such as writing username when the variable is userName, and seeing "ReferenceError: username is not defined".`
        ],
        subsections: [
          {
            heading: `1.1 Names are case-sensitive and must be declared`,
            paragraphs: [
              `userName, UserName and username are three different identifiers. Misspelling one does not create a new variable in a normal script; reading it throws a ReferenceError. That is a good thing: the error points at the exact line.`,
              `Pick a naming style and keep it. Camel case for variables and functions, Pascal case for classes, and upper case with underscores for true constants is a convention most teams already share.`
            ],
            analogy: `A contact list that has both "Maria" and "maria" is two different people to the phone. Call the wrong one and the wrong person picks up, or nobody does.`,
            code: `const userName = "Kiran";

try {
  console.log(username);
} catch (error) {
  console.log(error.name + ": " + error.message);
}
console.log(userName);`,
            output: `Prints "ReferenceError: username is not defined" and then "Kiran".`,
            note: `typeof on an undeclared name returns "undefined" instead of throwing, which is occasionally used for feature checks.`
          },
          {
            heading: `1.2 What strict mode actually changes`,
            paragraphs: [
              `Without strict mode, assigning to a name that was never declared creates a global variable. That is how a typo turns into shared state that leaks across the whole program. In strict mode the same assignment throws a ReferenceError.`,
              `Strict mode also forbids duplicate parameter names, makes a function's this undefined when it is called plainly, and rejects a few legacy features. All of this exists to turn quiet bugs into loud ones.`
            ],
            analogy: `A shop that lets you walk out without paying is easy to use, until the stock count stops adding up. A shop with a security gate catches the mistake right at the door.`,
            code: `const sloppy = new Function("tally = 10; return typeof tally;");
const strict = new Function('"use strict"; tally2 = 10;');

console.log(sloppy(), typeof tally);

try {
  strict();
} catch (error) {
  console.log(error.name + ": " + error.message);
}`,
            output: `Prints "number number", because the sloppy function created a global called tally, then "ReferenceError: tally2 is not defined" from the strict one.`,
            note: `new Function is used here only so the demo stays in sloppy mode regardless of how the file is loaded. Real code should simply start with the directive or use modules.`
          },
          {
            heading: `1.3 Statements that start with a bracket`,
            paragraphs: [
              `The semicolon rule that bites people after return has a twin: a line that begins with a square bracket or an opening parenthesis is treated as a continuation of the previous line. The engine does not insert a semicolon because the combined text is valid.`,
              `If your style skips semicolons, you must start such lines with one. If your style uses them, the problem never appears. Either way, a linter should be running.`
            ],
            analogy: `A sentence without a full stop followed by a bracketed aside reads as one run-on sentence, and the reader cannot tell where the first idea ended.`,
            code: `const source = "const prices = [5, 10]\\n[0, 1].forEach(i => console.log(i))";

try {
  eval(source);
} catch (error) {
  console.log(error.name);
}`,
            output: `Prints "TypeError". The engine read [5, 10][0, 1].forEach(...), indexed the array with the comma expression result 1, got the number 10 and tried to call forEach on it.`,
            note: `Writing semicolons costs one character per statement. Debugging this costs much more.`
          }
        ]
      },
      {
        heading: `2. Variables and scope`,
        paragraphs: [
          `Three keywords declare variables. const creates a binding that cannot be reassigned, let creates one that can, and var is the older form with function scope. Use const by default, let when the value must change, and avoid var in new code.`,
          `Scope decides where a name can be read. let and const live in the nearest block, delimited by braces. var lives in the nearest function, ignoring blocks. Both let and const exist from the start of their scope, but reading them before the declaration line runs throws, an interval called the temporal dead zone.`,
          `A const binding holds a fixed reference, not a frozen value. A const array can still be pushed to, and a const object can still have its properties changed. What const forbids is pointing the name somewhere else.`
        ],
        analogy: `A const is a label glued to a box. You cannot move the label to another box, but you can open the box and rearrange what is inside.`,
        code: `const taxRate = 0.2;

try {
  taxRate = 0.3;
} catch (error) {
  console.log(error.name + ": " + error.message);
}

const cart = [];
cart.push("pen");
console.log(cart);`,
        output: `Prints "TypeError: Assignment to constant variable." and then [ 'pen' ]. Reassigning the binding failed, mutating the array did not.`,
        mistakes: [
          `Believing const makes an object immutable. Use Object.freeze when you need to block changes, and remember it is shallow.`,
          `Declaring a variable with var inside a block and expecting it to disappear after the closing brace.`
        ],
        subsections: [
          {
            heading: `2.1 Loop variables and closures`,
            paragraphs: [
              `A for loop with var has one variable for the whole function. Callbacks created inside the loop all share it, and by the time they run, the loop has finished. With let, each iteration gets its own copy, so each callback remembers its own value.`,
              `This classic trap is why var fell out of favour. It also explains why code written with let in loop heads rarely shows the problem today.`
            ],
            analogy: `One whiteboard shared by three people shows only the last thing written on it. Three separate notebooks keep three separate answers.`,
            code: `const withVar = [];
for (var i = 0; i < 3; i++) {
  withVar.push(() => i);
}

const withLet = [];
for (let j = 0; j < 3; j++) {
  withLet.push(() => j);
}

console.log(withVar.map(fn => fn()), withLet.map(fn => fn()));`,
            output: `Prints "[ 3, 3, 3 ] [ 0, 1, 2 ]". The var callbacks all read the same shared variable after the loop ended.`,
            note: `If you ever see setTimeout inside a classic loop printing the same number, check whether the loop uses var.`
          },
          {
            heading: `2.2 The temporal dead zone and shadowing`,
            paragraphs: [
              `A let or const declaration is hoisted to the top of its block, but it is uninitialised until the line runs. Reading it earlier throws, even if a same-named variable exists in an outer scope. The inner declaration shadows the outer one for the whole block.`,
              `This surprises people who expect the outer value to be used until the inner declaration appears. It is not; the inner name has already taken over.`
            ],
            analogy: `A reserved seat with a name card on it is not available to anyone else, even though the person who reserved it has not arrived yet.`,
            code: `let level = "global";

function show() {
  try {
    console.log(level);
  } catch (error) {
    console.log(error.name + ": " + error.message);
  }
  let level = "local";
  return level;
}

console.log(show(), level);`,
            output: `Prints "ReferenceError: Cannot access 'level' before initialization" and then "local global".`,
            note: `Shadowing is legal but confusing. Many linters warn about it; choose a different name for the inner variable.`
          },
          {
            heading: `2.3 var ignores blocks`,
            paragraphs: [
              `A var declared inside an if block or a loop is visible throughout the whole function. A let declared at the same place is not visible outside the braces. The difference is the entire reason block-scoped declarations were added.`,
              `Reading a var before its assignment gives undefined rather than throwing, which can hide ordering mistakes. let and const are stricter and catch them.`
            ],
            analogy: `A notice posted inside a meeting room is for that room. A var is a notice taped to the front door of the whole building.`,
            code: `function check() {
  if (true) {
    var leaked = "visible";
    let hidden = "block";
  }
  return [typeof leaked, typeof hidden];
}

console.log(check());`,
            output: `Prints [ 'string', 'undefined' ]. The var survived the block; the let did not.`,
            note: `Switching a codebase from var to let and const often exposes small bugs that were hidden by leaking scope.`
          }
        ]
      },
      {
        heading: `3. Data types and conversions`,
        paragraphs: [
          `JavaScript has seven primitive types: number, string, boolean, undefined, null, bigint and symbol. Everything else, arrays, functions, dates and plain objects, is an object. Primitives are immutable and compared by value; objects are compared by reference.`,
          `The typeof operator returns a short string naming the type. It is reliable for primitives, apart from one historical bug: typeof null is "object". Arrays also report "object", so use Array.isArray when you need to tell them apart.`,
          `Conversions happen explicitly when you call Number, String or Boolean, and implicitly when an operator needs a different type. The implicit rules are consistent but not always intuitive, and they apply every time you use a loose comparison or the plus operator on mixed types.`
        ],
        analogy: `Money can be a coin, a note or a card payment. A vending machine accepts only certain forms, and silently converts others when it can, which is convenient until it converts something you did not intend.`,
        code: `const kinds = [
  typeof 42, typeof "x", typeof true, typeof undefined, typeof null,
  typeof {}, typeof [], typeof (() => {}), typeof 10n, typeof Symbol("id")
];

console.log(kinds.join(" "));`,
        output: `Prints "number string boolean undefined object object object function bigint symbol". The null and array results are the ones to remember.`,
        mistakes: [
          `Using typeof to check for null or arrays and getting "object" for both.`,
          `Trusting parseInt or Number on user input without checking for NaN afterwards.`
        ],
        subsections: [
          {
            heading: `3.1 Converting to a number`,
            paragraphs: [
              `Number() applies a fixed table. Whitespace-only and empty strings become 0, strings with any non-numeric characters become NaN, null becomes 0, undefined becomes NaN, and a one-element array of a numeric string converts through its string form.`,
              `The mismatch between null giving 0 and undefined giving NaN is a classic source of subtle data bugs, for example in form handling where an empty field becomes zero.`
            ],
            analogy: `A cashier counts an empty envelope as zero dollars, but an envelope that was never handed over is not counted at all.`,
            code: `console.log(
  Number("42"),
  Number(""),
  Number("4px"),
  Number(null),
  Number(undefined),
  Number(true),
  Number([5])
);`,
            output: `Prints "42 0 NaN 0 NaN 1 5". Note that the empty string and null both turned into zero.`,
            note: `For user input, check for an empty string before converting, otherwise a blank field looks like a valid zero.`
          },
          {
            heading: `3.2 The plus operator and strings`,
            paragraphs: [
              `Plus is both addition and concatenation. If either operand is a string, the result is a string, and the other operand is converted. The other arithmetic operators always convert to numbers, so "5" - 2 gives 3.`,
              `Evaluation goes left to right. In 1 + 2 + "3" the first plus sees two numbers and adds them; the second sees a number and a string and concatenates.`
            ],
            analogy: `A form that says "add these two things" can mean either arithmetic or gluing words together, depending on whether one of the things is writing.`,
            code: `console.log("5" + 2, "5" - 2, "5" * "2", 1 + 2 + "3", "1" + 2 + 3);`,
            output: `Prints "52 3 10 33 123". The position of the string in the expression decides when concatenation starts.`,
            note: `Template literals or an explicit Number() call remove any doubt in code that handles input values.`
          },
          {
            heading: `3.3 Truthy and falsy values`,
            paragraphs: [
              `Conditions convert values to booleans. Exactly eight values are falsy: false, 0, -0, 0n, the empty string, null, undefined and NaN. Everything else is truthy, including the string "0", the string " ", empty arrays and empty objects.`,
              `This matters in code such as if (items) when items might be an empty array. The condition is true even though there are no items; check the length instead.`
            ],
            analogy: `A bouncer waves in anyone holding any ticket at all, even a blank one. Only people with no ticket, or a clearly invalid one, are stopped.`,
            code: `const values = [0, "", "0", [], {}, null, NaN, " "];
console.log(values.map(value => Boolean(value)));`,
            output: `Prints eight booleans in order: false, false, true, true, true, false, false, true (Node wraps them across several lines). The string "0" and the empty array are both truthy.`,
            note: `Check lengths and specific values rather than relying on truthiness for arrays and numbers where zero is a valid answer.`
          }
        ]
      },
      {
        heading: `4. Operators and comparisons`,
        paragraphs: [
          `Operators combine values. Arithmetic covers addition, subtraction, multiplication, division, remainder and exponent. Comparison produces booleans, logical operators combine them, and assignment operators store results. Precedence decides the order, and parentheses make it explicit when you are unsure.`,
          `The most important distinction is between strict equality, ===, and loose equality, ==. Strict equality never converts types. Loose equality applies a long set of coercion rules that produce results such as null == undefined being true while null == 0 is false.`,
          `For day-to-day code, use === and !==, and reserve == null for the deliberate case where you want to check for both null and undefined at once.`
        ],
        analogy: `Strict equality is a security check that compares photo and name exactly. Loose equality is a friendly clerk who says "close enough" and sometimes lets the wrong person through.`,
        code: `console.log(0 == "", null == undefined, null == 0, "1" == 1, NaN == NaN, [] == false);
console.log(0 === "", null === undefined, Object.is(NaN, NaN));`,
        output: `The first line prints "true true false true false true". The second prints "false false true". NaN is the only value not equal to itself, and Object.is tells you it is the same as itself.`,
        mistakes: [
          `Using == and being surprised that [] == false is true.`,
          `Comparing with NaN using === and never getting a match. Use Number.isNaN.`
        ],
        subsections: [
          {
            heading: `4.1 Default values: || versus ??`,
            paragraphs: [
              `The or operator falls back whenever the left side is falsy, which includes legitimate values like 0 and the empty string. The nullish operator falls back only for null and undefined. For settings where zero or empty is a valid choice, ?? is the correct tool.`,
              `Using || for defaults is a very common source of bugs: a user who sets the volume to zero hears sound at the default level.`
            ],
            analogy: `A form that replaces any empty box with "unknown" is different from one that replaces only boxes that were never filled in. A zero in the box is an answer.`,
            code: `const settings = { volume: 0, title: "", theme: null };

console.log(
  settings.volume || 50,
  settings.volume ?? 50,
  settings.title || "Untitled",
  settings.theme ?? "light"
);`,
            output: `Prints "50 0 Untitled light". Only the nullish operator kept the legitimate zero.`,
            note: `Mixing ?? with || or && in one expression requires parentheses; otherwise it is a SyntaxError.`
          },
          {
            heading: `4.2 Numbers, floating point and increment`,
            paragraphs: [
              `Numbers are 64-bit floating-point values. Some decimal fractions cannot be stored exactly, so 0.1 + 0.2 is slightly more than 0.3. Format for display, and compare with a tolerance. For money, count in the smallest unit, such as cents.`,
              `The remainder operator keeps the sign of the left operand, so -7 % 3 is -1. The postfix increment returns the old value and the prefix form returns the new one, a difference that matters when you use the result.`
            ],
            analogy: `Measuring with a ruler that only has millimetre marks: some lengths fall between marks, and the nearest mark is used instead.`,
            code: `console.log(0.1 + 0.2, (0.1 + 0.2).toFixed(2), Math.round(1.005 * 100) / 100, 7 % 3, -7 % 3, 2 ** 10);

let n = 5;
const a = n++;
const b = ++n;
console.log(a, b, n);`,
            output: `The first line prints "0.30000000000000004 0.30 1 1 -1 1024". The second prints "5 7 7": a took the old value, then n became 7 before b took the new one.`,
            note: `toFixed returns a string and rounds the stored binary value, which is why 1.005 rounds down above.`
          },
          {
            heading: `4.3 Short-circuiting and optional chaining`,
            paragraphs: [
              `Logical operators stop as soon as the result is known. false && something never evaluates something, and true || something never does either. The nullish operator evaluates its right side only when the left is null or undefined. Optional chaining applies the same idea to property access.`,
              `This is useful for safe access to nested data, and for running expensive functions only when needed. It is also a trap when the right side has side effects that you expected to always run.`
            ],
            analogy: `A courier checks whether anyone is home before bothering to read the delivery instructions. If the door is already answered, the rest of the paperwork is skipped.`,
            code: `const member = { profile: { address: null } };

console.log(
  member.profile?.address?.city,
  member.nothing?.city,
  member.profile.address?.city ?? "no city"
);

let calls = 0;
const bump = () => ++calls;
false && bump();
true || bump();
null ?? bump();
console.log(calls);`,
            output: `Prints "undefined undefined no city" and then 1. Only the nullish line ran bump.`,
            note: `Optional chaining returns undefined when it stops, not an error, so you often pair it with ?? to supply a default.`
          }
        ]
      },
      {
        heading: `5. Control flow and loops`,
        paragraphs: [
          `Programs choose with if, else and switch, and repeat with for, while, do...while, for...of and for...in. Each repeats a block until a condition fails or an iterable runs out, and break and continue let you leave the loop or skip to the next round.`,
          `A classic for loop has three parts: setup, condition, step. A while loop has only a condition. A do...while runs the block at least once before checking. for...of walks the values of an iterable such as an array or string, while for...in walks the enumerable property names of an object.`,
          `Choose the loop that matches the shape of the problem: a known count calls for for, an unknown count for while, and a collection for for...of.`
        ],
        analogy: `A cashier scanning items one by one until the belt is empty is a loop that ends when the collection runs out. Waiting for the kettle to boil is a loop that ends when a condition becomes true.`,
        code: `const prices = [12, 30, 7, 45];
let total = 0;

for (let i = 0; i < prices.length; i++) {
  if (prices[i] < 10) continue;
  total += prices[i];
}

console.log(total);`,
        output: `Prints 87. The price 7 was skipped by continue.`,
        mistakes: [
          `An off-by-one error, such as i <= prices.length, which reads one position past the end and gives undefined.`,
          `A while loop whose condition never changes, which freezes the program until you stop it.`
        ],
        subsections: [
          {
            heading: `5.1 for...of versus for...in`,
            paragraphs: [
              `for...of gives you the elements. for...in gives you the keys as strings, including any extra properties added to the array and any inherited enumerable ones. For arrays, for...in is almost never what you want.`,
              `Use for...in on plain objects when you need to walk their keys, though Object.keys or Object.entries with for...of is usually cleaner and safer.`
            ],
            analogy: `Reading a shelf book by book is for...of. Reading the labels on the shelf positions, including any stray sticky notes someone added, is for...in.`,
            code: `const rack = ["red", "blue"];
rack.label = "colours";

for (const key in rack) {
  console.log("in", key);
}
for (const value of rack) {
  console.log("of", value);
}`,
            output: `Prints "in 0", "in 1", "in label", "of red" and "of blue". The extra label property appears only in the for...in loop.`,
            note: `The keys from for...in are strings, so "1" + 1 gives "11", not 2.`
          },
          {
            heading: `5.2 while loops and termination`,
            paragraphs: [
              `A while loop is the right tool when you do not know how many rounds you need. The key is to make sure something inside the body moves the condition towards false. Otherwise the loop runs forever.`,
              `Counting rounds in a separate variable, as in the example, gives you a number to report and a place to add a safety limit.`
            ],
            analogy: `Saving money until the balance reaches a target: you do not know the number of months ahead of time, but each month moves you closer.`,
            code: `let balance = 100;
let months = 0;

while (balance < 130) {
  balance *= 1.1;
  months++;
}

console.log(months, balance.toFixed(2));`,
            output: `Prints "3 133.10". The balance went 110, 121, then 133.1 on the third month.`,
            note: `Add a maximum count to loops that depend on external input, so a bad value cannot hang the program.`
          },
          {
            heading: `5.3 switch and fall-through`,
            paragraphs: [
              `A switch compares one value against several case labels using strict equality. Once a case matches, execution continues through the following cases until a break or the end, even if their labels do not match. That is called fall-through, and it is often a bug.`,
              `Grouping labels with no code between them is the intended use of fall-through. Anything else deserves a comment.`
            ],
            analogy: `A railway sorting yard where a wagon rolls on past the following sidings until someone closes a gate. Without the gate, it just keeps going.`,
            code: `const messages = [];

switch (2) {
  case 1: messages.push("one");
  case 2: messages.push("two");
  case 3: messages.push("three"); break;
  default: messages.push("other");
}

switch ("2") {
  case 2: messages.push("number two"); break;
  default: messages.push("no strict match");
}

console.log(messages);`,
            output: `Prints [ 'two', 'three', 'no strict match' ]. The first switch fell through from 2 into 3. The second used strict equality, so the string "2" did not match the number 2.`,
            note: `Forgetting break is the most common switch bug; many style guides require a comment on any intentional fall-through.`
          }
        ]
      },
      {
        heading: `6. Functions in review`,
        paragraphs: [
          `A function packages code under a name so you can call it with different inputs. Parameters receive the values, a return statement sends a result back, and a function without return gives back undefined. Default values and rest parameters cover optional and variable-length arguments.`,
          `Arguments are passed by value, but when the value is an object it is a reference to that object. The function can change the object's contents, but reassigning its own parameter does not affect the caller. This is sometimes called pass by sharing.`,
          `Functions can also remember the variables around them, which is what a closure is. That is how a function can keep a private running total between calls.`
        ],
        analogy: `A function is like a recipe card with blanks for ingredients. Hand over different ingredients and you get a different dish; the card itself stays the same.`,
        code: `function addToCart(cart, item, quantity = 1, ...tags) {
  cart.push({ item, quantity, tags });
  return cart.length;
}

const cart = [];
addToCart(cart, "mug");
addToCart(cart, "tea", 3, "gift", "sale");

console.log(JSON.stringify(cart));`,
        output: `Prints {"item":"mug","quantity":1,"tags":[]} and {"item":"tea","quantity":3,"tags":["gift","sale"]} inside a single JSON array. The first call used the default quantity, the second collected extra tags with the rest parameter.`,
        mistakes: [
          `Placing a rest parameter anywhere but last, which is a SyntaxError.`,
          `Assuming a default value applies to null. It applies only to undefined.`
        ],
        subsections: [
          {
            heading: `6.1 Passing objects: shared references`,
            paragraphs: [
              `When you pass an object, the function receives a copy of the reference. Changing a property changes the original object, because both references point to it. Assigning a new object to the parameter only changes the local name.`,
              `Primitives behave differently: the function gets a copy of the value, so changes inside never reach the caller.`
            ],
            analogy: `Giving someone a copy of your house key lets them rearrange the furniture. Giving them a different key for another house changes nothing about yours.`,
            code: `function renameBook(book) {
  book.title = "Renamed";
  book = { title: "Other" };
}
function bump(n) {
  n += 1;
  return n;
}

const mine = { title: "Original" };
renameBook(mine);

let count = 1;
bump(count);
console.log(mine.title, count);`,
            output: `Prints "Renamed 1". The property change reached the caller's object, the reassignment and the number change did not.`,
            note: `If you need to avoid changing the caller's object, copy it first with the spread syntax or structuredClone.`
          },
          {
            heading: `6.2 Return values and undefined`,
            paragraphs: [
              `A function that only does work, such as logging, returns undefined. Using that result as if it were data leads to confusing downstream errors. Be explicit about which functions return values and which are commands.`,
              `Return early from invalid cases, and make sure every path either returns a value of the same kind or none at all.`
            ],
            analogy: `A post office clerk who stamps a letter does not hand you a receipt unless the rules say so. Waiting for a receipt that was never part of the job is a mistake on your side.`,
            code: `function logOnly(value) {
  console.log("saw " + value);
}

const result = logOnly(1);
console.log(result);`,
            output: `Prints "saw 1" and then "undefined".`,
            note: `Functions that mix returning a value on one path and nothing on another are a common source of undefined in the output.`
          },
          {
            heading: `6.3 Closures remembering state`,
            paragraphs: [
              `A function created inside another function can read and update the outer function's variables even after the outer function has returned. Each call to the outer function creates a fresh set of variables, so different closures do not interfere.`,
              `This is the simplest way to hold private state without a class. The variable cannot be reached from outside except through the returned function.`
            ],
            analogy: `A prepaid card remembers its balance between visits. Two cards have two separate balances.`,
            code: `function makeBudget(limit) {
  let spent = 0;
  return amount => {
    if (spent + amount > limit) {
      return "over by " + (spent + amount - limit);
    }
    spent += amount;
    return "left " + (limit - spent);
  };
}

const trip = makeBudget(100);
console.log(trip(60), trip(30), trip(25));`,
            output: `Prints "left 40 left 10 over by 15". The rejected purchase did not change the remaining balance.`,
            note: `Closures keep their variables alive, so a closure that holds a large array can keep memory in use longer than you expect.`
          }
        ]
      }
    ],
    challenge: `Write a function describeInput(value) that returns one of the strings "number", "empty", "text", "list", "nothing" or "other". Use typeof, Array.isArray and a strict check for null and undefined. Make sure that 0 is reported as "number", that "" is "empty", and that an empty array is "list". Then test it with seven different inputs.`,
    solution: `function describeInput(value) {
  if (value === null || value === undefined) return "nothing";
  if (typeof value === "number") return "number";
  if (typeof value === "string") return value === "" ? "empty" : "text";
  if (Array.isArray(value)) return "list";
  return "other";
}

const samples = [0, "", "hi", [], null, undefined, {}];
console.log(samples.map(describeInput));`,
    miniProject: {
      title: `Order line validator`,
      description: [
        `Take a few raw order lines in the shape name:quantity:price, validate each one, total the accepted lines and choose a shipping charge. The script uses conversions, strict checks, loops with continue, a switch, destructuring and a small function.`,
        `Each rejected line is kept so the user can see what was dropped.`
      ],
      code: `"use strict";
const rawLines = ["pen:3:1.5", "book:1:12", "bad:x:5", "ink:2:", "lamp:1:20"];

function parseLine(line) {
  const [name, quantityText, priceText] = line.split(":");
  const quantity = Number(quantityText);
  const price = Number(priceText);
  if (!Number.isInteger(quantity) || quantity < 1) return null;
  if (priceText === "" || Number.isNaN(price)) return null;
  return { name, quantity, price };
}

const items = [];
const rejected = [];
for (const line of rawLines) {
  const item = parseLine(line);
  if (item === null) {
    rejected.push(line);
    continue;
  }
  items.push(item);
}

let subtotal = 0;
for (const { quantity, price } of items) subtotal += quantity * price;

function shippingFor(total) {
  switch (true) {
    case total >= 50: return 0;
    case total >= 20: return 3;
    default: return 5;
  }
}

const shipping = shippingFor(subtotal);
console.log("accepted:", items.map(item => item.name).join(","));
console.log("rejected:", rejected);
console.log("subtotal:", subtotal, "shipping:", shipping, "total:", (subtotal + shipping).toFixed(2));`,
      output: `Prints "accepted: pen,book,lamp", then "rejected: [ 'bad:x:5', 'ink:2:' ]", then "subtotal: 36.5 shipping: 3 total: 39.50".`
    },
    commonMistakes: [
      `Putting the value of a return statement on the next line, so the function returns undefined.`,
      `Starting a statement with a bracket or parenthesis after a line without a semicolon.`,
      `Assuming const freezes objects and arrays instead of only the binding.`,
      `Using var in loops with callbacks and getting the final value everywhere.`,
      `Relying on typeof for null and arrays, which both report "object".`,
      `Using || for defaults when zero or an empty string is a valid value.`,
      `Forgetting break in a switch and falling into the next case.`,
      `Iterating an array with for...in and getting string keys plus any extra properties.`
    ],
    bestPractices: [
      `Start modules and scripts in strict mode, either through the directive or through ES modules.`,
      `Default to const, use let when you need to reassign, and avoid var in new code.`,
      `Use === and !== everywhere, and explain any intentional use of == null in a comment.`,
      `Prefer ?? for defaults when zero, false or an empty string are meaningful values.`,
      `Convert input explicitly with Number or String and validate the result for NaN.`,
      `Use for...of for arrays and Object.entries for objects, and keep classic for loops for index-based work.`,
      `End every case in a switch with break or return, and comment any deliberate fall-through.`,
      `Keep functions focused, return the same kind of value on every path, and copy objects before changing them if the caller does not expect it.`
    ],
    prerequisites: [
      `You should have read the earlier fundamentals lessons on variables, data types, operators, conditionals, loops and functions, since this lesson revisits each one.`,
      `You should be able to run small snippets in Node or the browser console and read the printed output.`
    ],
    summary: [
      `A line break after return ends the statement; start the value on the same line.`,
      `Strict mode turns accidental globals and similar mistakes into errors; modules enable it automatically.`,
      `const protects the binding, not the contents of an object.`,
      `let creates one variable per loop iteration, var creates one for the whole function.`,
      `typeof null is "object", and typeof of an array is "object", so check them separately.`,
      `The plus operator concatenates as soon as one operand is a string; the other arithmetic operators convert to numbers.`,
      `Use ?? to keep valid falsy values and === to avoid coercion surprises.`,
      `Objects passed to functions are shared references; primitives are copied.`
    ],
    reviewQuestions: [
      {
        question: `What does this print and why?`,
        answer: `It prints "undefined". Automatic semicolon insertion adds a semicolon after return, so the function returns before reaching the object on the next line.`,
        code: `function build() {
  return
  { ready: true };
}
console.log(build());`
      },
      {
        question: `Why does a loop with var and a callback print the same number three times, while a loop with let does not?`,
        answer: `var has function scope, so every callback shares the same variable, and by the time they run it holds its final value. let creates a new binding for each iteration, so each callback keeps its own copy.`
      },
      {
        question: `What is the difference between == and ===?`,
        answer: `=== compares values without converting types. == converts operands according to coercion rules before comparing, which makes results like 0 == "" and [] == false true. Prefer ===.`
      },
      {
        question: `When should you use ?? instead of ||?`,
        answer: `Use ?? when only null and undefined should trigger the default. || replaces every falsy value, including 0, an empty string and false, which are often valid data.`
      },
      {
        question: `What is the output, and which values are mutated?`,
        answer: `It prints "Renamed 1". The object's property is changed because the function received a reference to it; the number is a copy, and the reassignment of the parameter does not affect the caller.`,
        code: `function update(book, count) {
  book.title = "Renamed";
  count += 1;
}
const mine = { title: "Original" };
let count = 1;
update(mine, count);
console.log(mine.title, count);`
      }
    ],
    faq: [
      {
        question: `What are the most important JavaScript basics to remember?`,
        answer: `Use const and let, compare with ===, convert input explicitly, keep strict mode on, know the falsy values, and remember that objects are passed as shared references.`
      },
      {
        question: `Is JavaScript strict mode still needed?`,
        answer: `It is still useful for scripts. ES modules and classes are already strict, so many modern projects get it automatically, but a plain script needs the "use strict" directive.`
      },
      {
        question: `Why does typeof null return object?`,
        answer: `It is a bug from the first version of the language that was kept for compatibility. Check for null with a strict comparison, value === null.`,
        code: `const selected = null;
console.log(typeof selected, selected === null);`
      },
      {
        question: `Should I use for...in or for...of for arrays?`,
        answer: `Use for...of. for...in iterates property names as strings and can include extra properties, which is rarely what you want for an array.`
      }
    ],
    metaTitle: `JavaScript Essentials Recap and Common Traps | Learnbyte`,
    metaDescription: `A JavaScript essentials recap with new examples: syntax and strict mode, variables, types, conversions, operators, loops and functions, plus the traps to avoid.`,
    keywords: [`javascript essentials`, `javascript basics recap`, `javascript strict mode`, `javascript type conversion`, `javascript loops`, `javascript common mistakes`],
    level: `beginner`,
    readTime: 17,
    furtherReading: [
      { label: `MDN: JavaScript guide`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide` },
      { label: `MDN: strict mode`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Strict_mode` },
      { label: `MDN: JavaScript data types and data structures`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Data_structures` },
      { label: `MDN: equality comparisons and sameness`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Equality_comparisons_and_sameness` },
      { label: `ECMAScript specification`, url: `https://tc39.es/ecma262/` }
    ],
    related: [
      { label: `Variables`, path: `/javascript/v1/fundamentals/variables` },
      { label: `Type conversions`, path: `/javascript/v1/fundamentals/type-conversions` },
      { label: `Loops`, path: `/javascript/v1/fundamentals/loops` },
      { label: `Functions`, path: `/javascript/v1/fundamentals/functions` }
    ]
  }
};
