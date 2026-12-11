import { JavaScriptLesson } from '../fundamentals-lesson/fundamentals-lesson.interface';

export const variablesLessons: Record<string, JavaScriptLesson> = {
  variables: {
    title: `JavaScript Variables: var, let, const, Scope, Hoisting and the Temporal Dead Zone`,
    subtitle: `Learn how names get attached to values, where those names are visible, and why the same line can work with var and blow up with let.`,
    introduction: [
      `Every program you write is mostly names pointing at values. A shopping total, a logged-in user, a counter inside a loop: each one is a variable, and the way you declare it decides where it can be seen, whether it can change, and what happens if you touch it too early. Most "weird JavaScript" stories you hear at work, such as a value that is undefined for no obvious reason or a loop that prints the same number five times, come back to a misunderstanding about variables.`,
      `This lesson starts with the basics of declaring, initializing and updating a variable in JavaScript, then moves through naming rules, the three declaration keywords, scope, hoisting, the temporal dead zone, strict mode, shadowing, const and immutability, closures, and finally eval. Every snippet was run with Node.js, and the error messages quoted are the ones the engine really prints.`,
      `One thing to settle early: a lot of older tutorials say that let and const are "not hoisted". That is wrong, and we will show you the experiment that proves it. Getting this right now saves you from a confused afternoon later.`
    ],
    sections: [
      {
        heading: `1. Declaring, initializing and assigning a variable`,
        paragraphs: [
          `A variable is a name that is bound to a value inside some scope. Three separate things can happen to that name. Declaring creates it. Initializing gives it its first value. Assigning changes the value later. In the very common line "let cupsSold = 0;" the first two happen together, and you can split them apart whenever you need to.`,
          `JavaScript gives you three keywords for declaring: var, let and const. var is the original, from 1995. let and const arrived in ES2015 (ES6) to fix the rough edges of var. Internally, when the engine starts running a scope it builds an environment record, which you can picture as a table of name to value. Each declaration adds a row. Reading a variable is a lookup in that table, then in the table of the surrounding scope, and so on outward.`,
          `Pick the keyword on purpose. We will compare them properly later in the lesson; for now the one-line rule is to start with const and switch to let only when you really need to reassign.`
        ],
        analogy: `Think of a pantry shelf. Declaring a variable is sticking a blank label on a jar. Initializing is putting the first spoonful of rice in it. Assigning is emptying the jar and refilling it with lentils. A const jar is glued to the shelf: you can still stir what is inside it, but you cannot swap the jar for another one.`,
        code: `var cupsSold = 0;
let dailyTarget = 120;
const shopName = "Corner Brew";

console.log(shopName, cupsSold, dailyTarget);`,
        output: `Corner Brew 0 120 on one line. Three variables, three keywords, each initialized at the moment of declaration.`,
        note: `Many tutorials treat "declaration" and "initialization" as the same thing. They are different steps, and the gap between them is where the hoisting and temporal dead zone rules later in this lesson live.`,
        mistakes: [
          `Declaring a variable and then using it for something else halfway down the function. One name should hold one idea.`,
          `Forgetting that a declaration alone (let total;) gives you undefined, not zero. Arithmetic on it silently produces NaN.`
        ],
        subsections: [
          {
            heading: `1.1 Declaring with var, let and const`,
            paragraphs: [
              `The syntax is the keyword followed by the name. var is the oldest and has function scope, which means a var declared anywhere inside a function is visible in the whole function. let is block scoped: it lives only inside the nearest pair of curly braces. const is block scoped too, with the extra rule that the name cannot be pointed at a different value after initialization. Note the careful wording: the binding is fixed, the value may not be.`,
              `The declaration itself is a statement and it does not produce a value. Typing "let x;" at a prompt shows undefined only because the prompt reports the result of the statement, not because x was given a value on your behalf. (x does end up undefined, for a different reason covered in the section on undefined.)`
            ],
            analogy: `Booking a table at a restaurant: var is "any table in the whole restaurant", let is "a table in this room only", and const is "this exact table, and you cannot be moved to another one".`,
            code: `var ticketsLeft = 40;
let seatsFree = 12;
const venueName = "Riverside Hall";

console.log(ticketsLeft, seatsFree, venueName);
console.log(typeof ticketsLeft, typeof seatsFree, typeof venueName);`,
            output: `The first line is 40 12 Riverside Hall. The second is "number number string". The keyword never decides the type; the value does.`,
            note: `Since var and let can both be reassigned, the real difference shows up in scope and in how they treat early access, not in what you can do after the first line.`
          },
          {
            heading: `1.2 Initializing with different kinds of values`,
            paragraphs: [
              `The initial value can be anything: a number, a string, a boolean, an array, an object, a function, null, undefined, or the result of a whole expression. The right-hand side of the equals sign is evaluated first, and only then is the result stored. That is why you can write "const total = 10 + 20;" and the variable holds 30, not the formula.`,
              `Two initial values deserve a special word. null means "I decided there is nothing here", and you write it yourself. undefined means "nothing has been put here yet", and it is what the engine uses when you declare without initializing. You can assign undefined explicitly, but doing so mostly muddies the water.`
            ],
            analogy: `A new student record: you can fill in the name and age right away, mark the address field "none" because you know there is none (null), or leave it blank because nobody has asked yet (undefined).`,
            code: `var isOpen = true;
let drinks = ["tea", "mocha", "latte"];
const manager = { name: "Rina", years: 6 };

var parcelNote = null;
let couponCode = undefined;
var weeklyTotal = 140 + 230 + 95;

console.log(isOpen, drinks.length, manager.name);
console.log(parcelNote, couponCode, weeklyTotal);`,
            output: `true 3 Rina, then null undefined 465. The expression 140 + 230 + 95 was evaluated before storage, so the variable holds the total and not the expression.`,
            note: `Prefer null when you mean "deliberately empty". An undefined that you did not expect is usually a bug report waiting to be filed.`
          },
          {
            heading: `1.3 Declaring first, assigning later`,
            paragraphs: [
              `Sometimes the value is not known when the variable is declared, for example when it depends on an if branch. var and let allow a bare declaration followed by a later assignment. const does not: it must be initialized in the same statement, otherwise the parser stops with "SyntaxError: Missing initializer in const declaration".`,
              `You can also declare several variables in one statement by separating them with commas. This is a declaration list, not a magical multi-assignment. It is legal but easy to misread, so most style guides prefer one variable per line.`
            ],
            analogy: `Reserving a seat in a cinema before the ticket is printed. The seat exists and is yours, but nobody has yet written which film you will watch there.`,
            code: `let discountLabel;
const memberYears = 3;

if (memberYears >= 2) {
  discountLabel = "loyal member";
} else {
  discountLabel = "standard";
}
console.log(discountLabel);

var width = 30, height = 40, depth = 50;
console.log(width * height * depth);

try {
  eval("const pending;");
} catch (error) {
  console.log(error.name + ": " + error.message);
}`,
            output: `The first line is "loyal member". The second is 60000. The third is "SyntaxError: Missing initializer in const declaration".`,
            note: `A bare "let name;" is the same as "let name = undefined;". The engine initializes it for you at that line.`
          },
          {
            heading: `1.4 Assignment is an expression`,
            paragraphs: [
              `The equals sign is an operator. Unlike a declaration, an assignment produces a value, namely the value that was assigned. That is why "console.log(total = 5)" prints 5, and it is also why you can chain assignments such as a = b = 0, which works right to left.`,
              `Chaining is where a classic trap hides. In "let width = height = 10;" only width is declared. height is a plain assignment to a name that was never declared, so in sloppy mode JavaScript quietly creates a global variable for it. We come back to this in the section on automatic globals.`
            ],
            analogy: `When a cashier says "that will be 12 dollars" while handing you the receipt, the same sentence both records the sale and tells you the amount. An assignment hands back the value it just stored.`,
            code: `let first, second;
first = second = 7;
console.log(first, second);

console.log(first = 99);

function makeBox() {
  let width = height = 10;   // only width is declared
  return width;
}
makeBox();
console.log(typeof height);`,
            output: `7 7, then 99, then "number". The last line proves height leaked out of makeBox as a global, even though the author never meant it to.`,
            note: `Linters flag this pattern with no-multi-assign. Turn that rule on and you will never ship the leak.`
          }
        ]
      },
      {
        heading: `2. Updating variables and the values they hold`,
        paragraphs: [
          `Once a var or let variable exists you can point it at a new value as often as you like. A plain assignment replaces the old value outright. Compound operators such as += and increment operators such as ++ read the current value, compute a new one and store it back in one step. Destructuring pulls several values out of an array or object and assigns them to several names at once.`,
          `JavaScript is dynamically typed. The variable does not carry a type; the value does. That is why the same let can hold a number now and a string a minute later without complaint. It is flexible and it is also the reason typos in type survive until runtime.`,
          `Do not confuse changing the variable with changing the thing it points to. If a variable holds an object, you can update the object's properties without ever reassigning the variable. That distinction returns in the const section.`
        ],
        analogy: `A whiteboard on the office wall with the label "Open tickets". Erasing the number and writing a new one is assignment. Adding one tally mark is incrementing. The board itself never moves.`,
        code: `let openTickets = 8;
openTickets = 11;
openTickets += 2;
openTickets *= 2;
openTickets--;

console.log(openTickets);`,
        output: `The value goes 8, 11, 13, 26, 25, so the program prints 25.`,
        mistakes: [
          `Using += with strings and numbers mixed together. "5" + 3 is "53", while "5" - 3 is 2.`,
          `Updating a loop counter inside the loop body as well as in the loop header, so the loop skips values.`
        ],
        subsections: [
          {
            heading: `2.1 Reassigning and updating with arithmetic`,
            paragraphs: [
              `Reassignment uses the same equals sign as initialization, but no keyword in front. If you put the keyword back you are declaring again, which is a different (and sometimes illegal) action covered later.`,
              `The shorthand forms +=, -=, *=, /= and %= save you from repeating the variable name. "x += 3" means "x = x + 3", except that x is evaluated only once, which matters when x is an expression like items[index++].`
            ],
            analogy: `A fuel gauge in a delivery van. You do not rewrite the dial from scratch each time; you add what the pump delivered or subtract what the trip used.`,
            code: `let fuelLiters = 20;
fuelLiters = fuelLiters + 15;
console.log(fuelLiters);

fuelLiters -= 8;
console.log(fuelLiters);

let reading = 100;
reading /= 4;
reading %= 7;
console.log(reading);`,
            output: `35, then 27, then 4. The last pair is 100 divided by 4 giving 25, then 25 modulo 7 giving 4.`,
            note: `const variables refuse every one of these operators. "const x = 1; x += 1;" throws "TypeError: Assignment to constant variable."`
          },
          {
            heading: `2.2 Increment and decrement`,
            paragraphs: [
              `The ++ and -- operators add or subtract one. They come in two flavours. Written after the variable (postfix), they return the old value and then update. Written before (prefix), they update first and return the new value. On a line by themselves there is no visible difference; inside a larger expression there is.`,
              `Many teams ban ++ in anything other than a loop header for exactly this reason. Writing "count += 1" on its own line is hard to misread.`
            ],
            analogy: `A turnstile at a stadium. Postfix is like the clerk saying "you are number 41" and then pressing the clicker. Prefix is pressing the clicker first and then reading out the new count.`,
            code: `let visitors = 40;
const ticketA = visitors++;   // returns 40, then visitors becomes 41
const ticketB = ++visitors;   // visitors becomes 42, then returns 42

console.log(ticketA, ticketB, visitors);

let lives = 3;
lives--;
console.log(lives);`,
            output: `40 42 42, then 2. ticketA captured the value before the update; ticketB captured it after.`,
            note: `Incrementing a string variable converts it to a number first: let s = "5"; s++ gives 6, not "51".`
          },
          {
            heading: `2.3 Destructuring assignment`,
            paragraphs: [
              `Destructuring is a shortcut for pulling values out of arrays or objects into variables in a single statement. Array destructuring goes by position. Object destructuring goes by property name, and you can rename with a colon or provide defaults with an equals sign.`,
              `It works with all three declaration keywords, and it also works as plain assignment to existing variables. In that second form the object pattern has to be wrapped in parentheses, otherwise the opening brace is read as a block.`
            ],
            analogy: `Unpacking a grocery bag onto the counter: the eggs go in one spot, the milk in another. You are placing each item by where it was packed (array) or by what it is called (object).`,
            code: `var [lat, lng] = [12.97, 77.59];
const { city, country = "India" } = { city: "Bengaluru" };
let { temp: celsius } = { temp: 29 };

console.log(lat, lng);
console.log(city, country, celsius);

let a = 1, b = 2;
[a, b] = [b, a];          // swap without a temp variable
({ a } = { a: 10 });      // plain assignment needs parentheses
console.log(a, b);`,
            output: `12.97 77.59, then Bengaluru India 29, then 10 1. The swap put 2 into a and 1 into b, and the parenthesised assignment then set a to 10.`,
            note: `Destructuring with const still creates const bindings. You cannot reassign celsius if you declared it with const.`
          },
          {
            heading: `2.4 Updating what a variable points at without reassigning it`,
            paragraphs: [
              `A variable holding an object or an array stores a reference. Writing to a property or an index changes the object that the reference leads to. The variable itself is untouched, which is why this works even for const.`,
              `Two variables can hold the same reference. Mutate through one and the other sees the change. It is a common source of "who changed my data?" bugs.`
            ],
            analogy: `A shared Google-style spreadsheet link. Two teammates have the same link in their notes. When one edits a cell, the other sees it. Neither of them changed the link.`,
            code: `const profile = { name: "Ishaan", age: 30 };
const sameProfile = profile;

profile.age = 31;
console.log(sameProfile.age);

const scores = [70, 82, 91];
scores[0] = 75;
scores.push(88);
console.log(scores);

let marks = [1, 2, 3];
marks = [9, 9, 9];   // rebinding: a whole new array
console.log(marks);`,
            output: `31, then [75, 82, 91, 88], then [9, 9, 9]. The alias saw the age change because both names point at one object.`,
            note: `To copy instead of share, use the spread syntax: const copy = { ...profile }. That copies one level, not nested objects.`
          },
          {
            heading: `2.5 What a variable can hold, and dynamic typing`,
            paragraphs: [
              `Variables can hold numbers (integers and decimals are the same type), strings, booleans, arrays, objects, functions, null, undefined, symbols and BigInts. Arrays and functions are objects under the hood, which is why typeof reports "object" for an array. Use Array.isArray when you need to tell them apart.`,
              `Because types belong to values, a variable can change type on reassignment. That freedom is convenient in tiny scripts and risky in large ones, which is part of why TypeScript exists. It is also why checking inputs at the edges of your code is worth the trouble.`
            ],
            analogy: `A glove compartment can hold a map, a flashlight or a snack. The compartment does not care. It is you, a few minutes later, who needs to remember what you put in there.`,
            code: `let slot = 10;
console.log(typeof slot);

slot = "ten";
console.log(typeof slot);

slot = true;
console.log(typeof slot);

slot = [1, 2];
console.log(typeof slot, Array.isArray(slot));

slot = { id: 7 };
console.log(typeof slot);

slot = null;
console.log(typeof slot);`,
            output: `Six lines: number, string, boolean, then "object true" for the array, object for the literal, and object for null. That last one is a historical bug in the language that was never fixed.`,
            note: `typeof null being "object" bites people who check "typeof value === 'object'" without also excluding null.`
          }
        ]
      },
      {
        heading: `3. Naming variables: identifiers, rules and conventions`,
        paragraphs: [
          `The name of a variable is called an identifier. The engine is strict about what counts as a valid one and relaxed about what a good one looks like, so the second part is on you.`,
          `The rules are short. A name must begin with a letter, an underscore or a dollar sign. After the first character it may also contain digits. It is case sensitive, so total and Total are different variables. It cannot be a reserved word such as if, class, let or function. Unicode letters are allowed, which means names like café or π are legal. Spaces and hyphens are never allowed, because the parser reads a hyphen as the minus operator.`,
          `Conventions are about humans. Use camelCase for ordinary variables and functions, PascalCase for classes, and UPPER_SNAKE_CASE for true constants such as configuration values. Choose names that say what the value means, not what type it is.`
        ],
        analogy: `Street names. A city can legally call a street "Street 5" or "Old Mill Lane". Both are valid, but only one helps a delivery driver at night.`,
        code: `let firstName = "Asha";
let _internalCount = 0;
let $total = 100;
let item2 = "pen";
let π = 3.14159;
let café = 4;
let MAX_SIZE = 1024;
let Total = 1, total = 2;

console.log(firstName, _internalCount, $total, item2);
console.log(π, café, MAX_SIZE, Total, total);`,
        output: `Asha 0 100 pen on the first line and 3.14159 4 1024 1 2 on the second. Total and total are two separate variables because names are case sensitive.`,
        note: `Non-English identifiers are legal, but a team that mixes scripts will end up with names nobody can type on every keyboard. Agree on one language for names in a shared codebase.`,
        mistakes: [
          `Starting a name with a digit, such as 2ndPlace. The parser reads 2 as a number and then fails on the letters.`,
          `Using a reserved word like class or default as a variable name, usually when naming a field from a form.`,
          `Naming things data, info, temp and result everywhere, so nobody can tell which one a bug is about.`
        ],
        subsections: [
          {
            heading: `3.1 What the engine accepts, and what it rejects`,
            paragraphs: [
              `The valid starts are the letters, the underscore and the dollar sign. The dollar sign is popular in older libraries (jQuery's $), and a leading underscore is a loose convention for "internal, please do not touch".`,
              `When you break a rule the error appears before any code runs, because the parser reads the whole file first. That means one bad name stops the entire script, not just the line it sits on.`
            ],
            analogy: `A form that rejects a username with a space in it before you even reach the next page. The check happens at the door, not halfway through the building.`,
            code: `const badNames = [
  "let 123variable;",
  "let my variable;",
  "let my-variable;",
  "let var;",
  "let function;",
  "let class = 1;"
];

for (const source of badNames) {
  try {
    eval(source);
  } catch (error) {
    console.log(source, "=>", error.name + ": " + error.message);
  }
}`,
            output: `Six SyntaxErrors, one per line. Node 20 prints "Invalid or unexpected token" for the leading digit, "Unexpected identifier 'variable'" for the space, "Unexpected token '-'" for the hyphen, and "Unexpected token 'var'", "Unexpected token 'function'" and "Unexpected token 'class'" for the reserved words. The wording differs between browsers, but the category is always SyntaxError.`,
            note: `The messages are not a stable API. Match on the error type, not on exact text, if you ever have to handle one.`
          },
          {
            heading: `3.2 Conventions that make code readable`,
            paragraphs: [
              `Use descriptive names: invoiceTotal beats t, and isEmailVerified beats flag. Pick camelCase or snake_case and stay with it; the JavaScript ecosystem leans heavily on camelCase. Reserve UPPER_CASE for values that are constant for the whole program, and keep it out of every const that merely holds a function or a one-time computed value.`,
              `Replace "magic numbers" with named constants. When you see 0.18 in the middle of a calculation, you have to guess what it is. A name makes the intent obvious and gives you one place to change when the tax rate moves.`
            ],
            analogy: `A recipe that says "add 2 of the white stuff" versus one that says "add 2 teaspoons of baking soda". Both are technically instructions; only one survives being handed to someone else.`,
            code: `const GST_RATE = 0.18;
const API_URL = "https://api.example.com";
let numberOfStudents = 25;       // camelCase
let max_attempts_allowed = 3;    // snake_case: legal, less common in JS

const subtotal = 1200;
const totalPrice = subtotal * (1 + GST_RATE);

console.log(totalPrice);
console.log(API_URL, numberOfStudents, max_attempts_allowed);`,
            output: `1416, then the URL, 25 and 3 on the second line. Changing GST_RATE in one place would update every calculation that uses it.`,
            note: `UPPER_CASE says "this is a configuration constant". Writing const USER = getUser() misuses it, because the value is only fixed for one execution of that scope.`
          }
        ]
      },
      {
        heading: `4. A first look at var, let and const`,
        paragraphs: [
          `Before we get into scope and hoisting in depth, it helps to see each keyword on its own. All three create a binding, but they differ in where the binding is visible, whether it may be recreated, and whether it can be reassigned.`,
          `var is function scoped, can be redeclared, can be reassigned, and when declared at the top level of a classic script it becomes a property of the global object. let is block scoped, cannot be redeclared in the same scope, and can be reassigned. const is block scoped, cannot be redeclared, and cannot be reassigned, and it must be initialized when it is declared.`,
          `Under the hood, the interesting difference is which kind of environment holds the binding. var bindings live in the function's variable environment. let and const bindings live in a lexical environment that is created for each block, and loops even create a fresh one per iteration. That one design choice explains most of the behaviour in the rest of this lesson.`
        ],
        analogy: `Three kinds of notebook. A var notebook is a ring binder that stays on your desk for the whole workday, whatever room you walk in and out of. A let notebook is a sticky pad you keep in one meeting room and throw away when you leave. A const notebook is a sticky pad too, with the page glued so you cannot tear it off and swap in a new one.`,
        code: `function summarize() {
  var visibleEverywhere = "var";
  if (true) {
    let onlyInsideIf = "let";
    const alsoOnlyInsideIf = "const";
    var leaksOut = "var inside if";
  }
  console.log(visibleEverywhere, leaksOut);
  console.log(typeof onlyInsideIf, typeof alsoOnlyInsideIf);
}
summarize();`,
        output: `The first line is "var var inside if". The second is "undefined undefined", because the let and const names do not exist outside the if block and typeof is allowed to look up a missing name without throwing.`,
        mistakes: [
          `Expecting a var declared inside an if or for block to disappear when the block ends. It does not.`,
          `Using let at the top of a file for a value that never changes, so a later accidental assignment goes unnoticed.`
        ],
        subsections: [
          {
            heading: `4.1 Working with var`,
            paragraphs: [
              `var has been in JavaScript from the start. It ignores block boundaries, so a var declared inside an if, for or while is still visible in the rest of the function. A var declared outside any function belongs to the global scope.`,
              `You can see why it causes trouble in long functions: a name that looks local to a loop is actually shared with everything below it. Modern code avoids var, but you must read it, because millions of lines of existing code use it.`
            ],
            analogy: `A hotel with no interior doors. A guest who writes something on the wall of the "dining area" finds the same text staring at them in the bedroom.`,
            code: `function firstLetter(text) {
  if (text.length > 0) {
    var letter = text[0];
  }
  return letter;
}

console.log(firstLetter("kiwi"));
console.log(firstLetter(""));

var greeting = "hello from the top level";
function sayIt() {
  console.log(greeting);
}
sayIt();`,
            output: `"k", then undefined, then the greeting. The second call shows that letter exists even though the if branch never ran; it was just never given a value.`,
            note: `Because var ignores blocks, "if (cond) { var x = 1; }" and "var x; if (cond) { x = 1; }" mean the same thing.`
          },
          {
            heading: `4.2 Working with let`,
            paragraphs: [
              `let confines a variable to the closest block: an if body, a loop body, a bare pair of braces, a function body, a switch case block. Outside the braces the name simply does not exist, and asking for it throws a ReferenceError.`,
              `let also changes how for loops behave. A loop declared with let gets a fresh binding on every iteration, so closures created inside the loop remember their own copy. With var, all of them share one variable and see its final value. This is the famous "all my timeouts print 5" bug.`
            ],
            analogy: `Each iteration of the loop is a new rented locker with your number written on it. A var loop reuses one locker for every day, so when you open it on Friday, the Monday note is gone.`,
            code: `const withVar = [];
for (var i = 0; i < 3; i++) {
  withVar.push(() => i);
}
console.log(withVar.map(fn => fn()));

const withLet = [];
for (let j = 0; j < 3; j++) {
  withLet.push(() => j);
}
console.log(withLet.map(fn => fn()));

function demo() {
  if (true) {
    let secret = 10;
  }
  try {
    console.log(secret);
  } catch (error) {
    console.log(error.name + ": " + error.message);
  }
}
demo();`,
            output: `[3, 3, 3] for the var loop, [0, 1, 2] for the let loop, and "ReferenceError: secret is not defined" from the last call.`,
            note: `The old pattern of wrapping the loop body in an IIFE to capture i is no longer needed. Declare the loop variable with let.`
          },
          {
            heading: `4.3 Working with const`,
            paragraphs: [
              `const works like let for scope, with two extra rules. It must be initialized where it is declared, and the name cannot be rebound afterwards. The engine enforces the second rule at runtime with "TypeError: Assignment to constant variable." and the first at parse time with a SyntaxError.`,
              `What const does not do is freeze the value. A const array can still have items pushed to it, and a const object can still gain and lose properties. The word "constant" describes the binding. We look at how to freeze the contents in the const and immutability section.`
            ],
            analogy: `A name plate screwed onto a drawer. You cannot move the plate to a different drawer, but you can put whatever you like inside the one it is on.`,
            code: `const PI_APPROX = 3.14;
try {
  PI_APPROX = 3.14159;
} catch (error) {
  console.log(error.name + ": " + error.message);
}

const roster = ["Dev", "Mira"];
roster.push("Omar");
console.log(roster);

function demo() {
  if (true) {
    const inside = 10;
  }
  try {
    console.log(inside);
  } catch (error) {
    console.log(error.message);
  }
}
demo();`,
            output: `"TypeError: Assignment to constant variable.", then [ 'Dev', 'Mira', 'Omar' ], then "inside is not defined".`,
            note: `Choose const as your default. A reader who sees const knows, at a glance, that the name will not be reassigned later in the scope.`
          }
        ]
      },
      {
        heading: `5. Redeclaring a variable`,
        paragraphs: [
          `Redeclaring means using a declaration keyword for a name that already exists in the same scope. What happens depends on the keyword. Two var declarations of the same name are fine and refer to one variable. A let or const that clashes with any earlier declaration of the same name in the same scope is a SyntaxError: "Identifier 'x' has already been declared".`,
          `Because it is a SyntaxError, the check happens while the script is being parsed, before any line has run. If a file has a clash at line 400, nothing at line 1 will print. That is different from a ReferenceError or TypeError, which happen at runtime when execution reaches the bad line.`,
          `The rule is per scope, not per file. An inner function or block can declare its own variable with the same name without any error, because it is a different binding in a different environment.`
        ],
        analogy: `A seating chart for a classroom. Two students with the same name can sit in different rooms, but the teacher cannot write the same name twice on the same chart and pretend it refers to two separate seats.`,
        code: `var student = "Ana";
var student = "Bela";      // allowed, same variable
console.log(student);

try {
  eval("console.log('this line never runs'); let grade = 5; let grade = 9;");
} catch (error) {
  console.log(error.name + ": " + error.message);
}`,
        output: `"Bela", then "SyntaxError: Identifier 'grade' has already been declared". The text 'this line never runs' is not printed, which proves the error is raised at parse time, before the first statement of that code executes.`,
        mistakes: [
          `Copy-pasting a block of code into the same function and getting a redeclaration SyntaxError for a let or const name.`,
          `Relying on var redeclaration being silent, then losing a value because two parts of a long function used the same name.`
        ],
        subsections: [
          {
            heading: `5.1 var silently allows it`,
            paragraphs: [
              `Redeclaring with var does not create a second variable and does not reset it. The second "var name" is ignored; only the initializer, if there is one, runs as an assignment. A redeclaration without an initializer does not even clear the value.`,
              `This is why large old functions are dangerous: two unrelated loops that both say "var i" share one counter, and a nested call can corrupt the outer loop.`
            ],
            analogy: `Writing a second name label for the same jar. The jar is still the same jar, and anything you put in with the new label lands in the same rice.`,
            code: `var orderId = 101;
var orderId;               // no initializer: value kept
console.log(orderId);

var orderId = 102;         // acts as a plain assignment
console.log(orderId);

function totals() {
  for (var i = 0; i < 2; i++) {
    for (var i = 0; i < 2; i++) { }   // same i
  }
  return i;
}
console.log(totals());`,
            output: `101, then 102, then 3. The nested loop reused the one i, so after the inner loop finished the counter was already at 2, the outer increment pushed it to 3, and the outer loop ran only once instead of twice.`,
            note: `ESLint's no-redeclare rule catches this. It is on in the recommended config.`
          },
          {
            heading: `5.2 let and const refuse, and the whole script fails`,
            paragraphs: [
              `Redeclaring with let or const fails with "SyntaxError: Identifier 'name' has already been declared". The engine does not tell you which declaration is the offender; it reports the second one. In a browser the error shows as "Uncaught SyntaxError", and none of the script runs.`,
              `The clash is detected even if the two declarations use different keywords. Mixing var with let for the same name in the same scope is just as illegal. The old advice that different keywords allow redeclaration is not true.`
            ],
            analogy: `The post office refuses to open a second box under a name that already holds one, whatever colour form you fill in.`,
            code: `const attempts = [
  "let a = 1; let a = 2;",
  "const b = 1; const b = 2;",
  "var c = 1; let c = 2;",
  "let d = 1; var d = 2;",
  "function f(e) { let e = 1; }"
];

for (const source of attempts) {
  try {
    new Function(source);
    console.log("ok:", source);
  } catch (error) {
    console.log(error.name + ": " + error.message);
  }
}`,
            output: `Five SyntaxError lines, each reading "Identifier 'a' has already been declared" with the letter changed to b, c, d and e. The last one is a parameter clash: a function parameter and a let inside the body cannot share a name.`,
            note: `new Function(source) only parses the code here, which is a safe way to demonstrate syntax errors without running anything.`
          },
          {
            heading: `5.3 Same name in different scopes is fine`,
            paragraphs: [
              `Scopes nest, and each one has its own table of names. Declaring "a" in a function and also at the top level creates two variables. Inside the function, the inner one wins. Outside, the outer one is untouched.`,
              `This is legitimate, and sometimes useful, but it is also how shadowing bugs begin. The shadowing section looks at it in detail.`
            ],
            analogy: `Two different apartments can each have a "kitchen" in them. Saying "go to the kitchen" means different things depending on which building you are standing in.`,
            code: `var score = 5;

function changeLocally() {
  var score = 10;
  console.log(score);
}

changeLocally();
console.log(score);`,
            output: `10, then 5. The function's score is a separate variable; the global one was never touched.`,
            note: `Forgetting the var inside the function would turn the assignment into a write to the outer variable. One keyword changes the meaning completely.`
          }
        ]
      },
      {
        heading: `6. undefined, null and undeclared names`,
        paragraphs: [
          `JavaScript has two different kinds of "nothing" for variables, and a third situation that is not a value at all. undefined is the value of a variable that exists but has not been given anything. null is a value you assign on purpose to say "empty". An undeclared name is neither: it does not exist in any scope, and reading it throws "ReferenceError: name is not defined".`,
          `The engine produces undefined in several places beyond bare declarations: a function that finishes without a return statement, a missing function argument, an object property that was never set, an array index that is out of range. Most of them are not errors. They are the language's way of saying "no value here".`,
          `The one distinction worth memorising: reading a declared variable that is undefined is harmless, and reading an undeclared variable is a crash. The typeof operator is the single exception, because "typeof neverDeclared" returns the string "undefined" instead of throwing.`
        ],
        analogy: `Think of a mailbox at your door. A mailbox with nothing in it is undefined: the box exists, it is just empty. A note saying "intentionally left blank" is null. Asking the postman for the mailbox of a house that was never built is an undeclared name, and the postman will tell you there is no such address.`,
        code: `let pendingParcel;
console.log(pendingParcel);

try {
  console.log(neverBuilt);
} catch (error) {
  console.log(error.name + ": " + error.message);
}

console.log(typeof neverBuilt);`,
        output: `undefined, then "ReferenceError: neverBuilt is not defined", then the string "undefined". Declared-but-empty prints a value; undeclared throws; typeof tolerates both.`,
        note: `The old wording "an undeclared variable returns undefined" is a common mix-up. It returns nothing; it throws.`,
        mistakes: [
          `Using the loose equality check x == null to mean "is it undefined?" without realising it also matches null. That is sometimes useful, but know that you are doing it.`,
          `Comparing with the string "undefined" by mistake, for example if (value === "undefined").`
        ],
        subsections: [
          {
            heading: `6.1 Where undefined comes from`,
            paragraphs: [
              `Besides a variable that was declared but never assigned, undefined arrives from functions without return, from return with no value, from reading a property or index that does not exist, and from parameters that the caller did not supply.`,
              `None of these throw. That quiet behaviour is convenient, but it means a typo in a property name will not complain either. You just get undefined, then a TypeError a few lines later when you try to use it.`
            ],
            analogy: `Asking a shop assistant for a size that the shop does not stock. They do not shout; they shrug and come back empty-handed.`,
            code: `function logMessage() {
  // no return
}
console.log(logMessage());

function returnsNothing() {
  return;
}
console.log(returnsNothing());

const customer = { name: "Lena", age: 28 };
console.log(customer.email);

function greet(name, title) {
  return title;
}
console.log(greet("Lena"));
console.log([10, 20][5]);`,
            output: `Five lines, all reading undefined: the function without return, the bare return, the missing email property, the missing title argument, and the out-of-range array index.`,
            note: `Optional chaining (customer.address?.city) lets you walk through possibly-missing values without throwing.`
          },
          {
            heading: `6.2 Checking for undefined and null safely`,
            paragraphs: [
              `To test for undefined, compare with === undefined, or use typeof when the variable may not even be declared. To test for "either undefined or null", x == null does it in one go, and x ?? fallback supplies a default only in those two cases.`,
              `Avoid || for defaults when the value could legitimately be 0, an empty string or false. "0 || 10" gives 10, which is almost never what you want for a quantity.`
            ],
            analogy: `A bouncer with a list: "name not on the list" is a clean check, but "name on the list with an empty seat number" is a separate case you must handle.`,
            code: `let z;
if (z === undefined) {
  console.log("z is undefined");
} else {
  console.log("z is defined");
}

let basketCount = 0;
console.log(basketCount || 10);
console.log(basketCount ?? 10);

let nothing = null;
console.log(nothing == undefined, nothing === undefined);
console.log(typeof maybeMissing === "undefined");`,
            output: `"z is undefined", then 10 and 0 (the || version replaced a real zero, the ?? version kept it), then "true false", then true for the typeof check on an undeclared name.`,
            note: `Prefer ?? over || when you want to keep zero, empty string and false as valid values.`
          },
          {
            heading: `6.3 The mailbox picture in code`,
            paragraphs: [
              `The three situations from the mailbox analogy map directly onto three lines of code. An empty mailbox is a declared variable with no value. A mailbox with a note in it is a variable explicitly set to null. A house that does not exist is a name that was never declared.`,
              `Keeping the three apart in your head makes debugging far quicker. "undefined" is a value you can inspect; "is not defined" is a missing name, and the fix is to find the declaration, not to initialize anything.`
            ],
            analogy: `You are waiting for a package. Checking an empty mailbox (undefined). A neighbour tells you "no package is coming, I already sent it back" (null). Someone gives you a delivery address that is not on any map (undeclared).`,
            code: `let mailbox;                 // exists, empty
let returnedToSender = null; // exists, deliberately empty

console.log(mailbox, returnedToSender);

function checkNeighbour() {
  try {
    return ghostHouse;
  } catch (error) {
    return error.message;
  }
}
console.log(checkNeighbour());`,
            output: `"undefined null", then "ghostHouse is not defined". The first line is two values; the second is an error caught and turned into text.`,
            note: `JSON has no undefined. JSON.stringify drops object properties whose value is undefined, but keeps those whose value is null.`
          }
        ]
      },
      {
        heading: `7. Scope: where a name can be seen`,
        paragraphs: [
          `Scope is the region of code in which a given name refers to a given variable. JavaScript uses lexical scope, also called static scope: the visible names are decided by where the code is written, not by who calls it. When you read a variable, the engine looks in the current scope first. If it is not there, it looks in the enclosing scope, then the next one out, until it reaches the global scope. If nothing matches, you get a ReferenceError. That chain of lookups is called the scope chain.`,
          `There are several kinds of scope, and the old shorthand of "global and local" hides the useful detail. The global scope is the outermost one. A function creates a function scope. A pair of braces with let, const or class inside creates a block scope. Modules add their own module scope, and the Node.js module wrapper does the same for CommonJS files. "Local" is just a casual word for anything that is not global.`,
          `Scope is determined when the code is parsed, and the actual environment records are created each time a scope is entered at runtime. Calling a function twice creates two separate sets of local variables.`
        ],
        analogy: `A company building. The lobby notice board is visible to everyone who walks in (global). Each department has its own whiteboard, readable only inside that department (function). A meeting room has a flipchart that is thrown away when the meeting ends (block). If you need a fact that is not on the flipchart, you ask the department, then the lobby.`,
        code: `const company = "Northwind";            // global

function department() {
  const team = "Billing";               // function scope
  {
    const meeting = "Monday sync";      // block scope
    console.log(company, team, meeting);
  }
  console.log(typeof meeting);
}

department();
console.log(typeof team);`,
        output: `The first line is "Northwind Billing Monday sync", because the block can see its own names plus the function's and the global one. After that "undefined" is printed twice: once for meeting outside its block, once for team outside its function.`,
        mistakes: [
          `Assuming that a name is visible because it was declared "earlier in the file". What matters is the enclosing scope, not the line number.`,
          `Writing a helper that quietly reads a global instead of taking a parameter, which makes it hard to test and easy to break.`
        ],
        subsections: [
          {
            heading: `7.1 Global scope`,
            paragraphs: [
              `Names declared at the top level of a classic script are in the global scope and can be read from anywhere: inside functions, blocks and other scripts loaded on the same page. In a browser, var and function declarations at the top level also become properties of the window object. let and const do not, even though they are still global in reach.`,
              `Global state is easy to read and hard to reason about. Any code can change it, and tests that depend on it become order-sensitive. Keep globals to a minimum, and in modern projects prefer ES modules, which give every file its own scope.`
            ],
            analogy: `The village notice board on the main square. Everyone can read it and anyone can scribble on it, which is both its use and its problem.`,
            code: `let siteName = "Learnbyte";

function printBanner() {
  console.log("Welcome to " + siteName);
}

printBanner();
siteName = "Learnbyte Academy";
printBanner();`,
            output: `"Welcome to Learnbyte", then "Welcome to Learnbyte Academy". The function reads the variable when it runs, not when it was defined, so it sees the new value.`,
            note: `In Node.js a CommonJS file has module scope, so a top-level var in your file is not truly global. That is another reason examples may behave differently in a browser script and in a terminal.`
          },
          {
            heading: `7.2 Function scope and local variables`,
            paragraphs: [
              `Anything declared inside a function, with any of the three keywords, is invisible outside it. Parameters count as local variables too. Each call gets a fresh set, so two simultaneous calls of the same function do not interfere.`,
              `This is the original encapsulation tool in JavaScript. Before modules existed, wrapping code in a function was the only way to keep names private.`
            ],
            analogy: `Each customer service call gets its own notepad. When the call ends, the notepad goes in the bin, and the next caller starts with a blank one.`,
            code: `function cartLine(price, quantity) {
  const lineTotal = price * quantity;
  var note = "includes tax";
  return lineTotal;
}

console.log(cartLine(150, 3));

try {
  console.log(lineTotal);
} catch (error) {
  console.log(error.name + ": " + error.message);
}

try {
  console.log(note);
} catch (error) {
  console.log(error.message);
}`,
            output: `450, then "ReferenceError: lineTotal is not defined", then "note is not defined". Both the const and the var stayed inside the function.`,
            note: `Arguments and locals live and die with the call, unless a closure captures them. Closures get their own section later.`
          },
          {
            heading: `7.3 Block scope`,
            paragraphs: [
              `A block is any code wrapped in curly braces: the body of an if, for, while, try, catch, switch case, or a bare pair of braces. let, const and class declarations inside a block belong to that block alone. var and function declarations in sloppy mode behave differently, as the table later shows.`,
              `Block scope lets you keep a temporary variable close to where it is used, which reduces the chance of two parts of a function using the same name by accident.`
            ],
            analogy: `A scrap of paper for rough work during an exam. You use it inside one question and cross it out; the next question starts clean.`,
            code: `{
  let blockVariable = "I live only inside these braces";
  console.log(blockVariable);
}

try {
  console.log(blockVariable);
} catch (error) {
  console.log(error.name + ": " + error.message);
}

for (let step = 1; step <= 2; step++) {
  const label = "step " + step;
  console.log(label);
}
console.log(typeof step, typeof label);`,
            output: `"I live only inside these braces", then "ReferenceError: blockVariable is not defined", then "step 1" and "step 2", and finally "undefined undefined" because both step and label ended with the loop.`,
            note: `Braces on their own, with no if or for in front, are a perfectly legal block. They are handy for fencing off a few temporary names.`
          },
          {
            heading: `7.4 Lexical scope: position decides, not the caller`,
            paragraphs: [
              `Lexical scoping means a function looks for its variables in the scope where it was written, not in the scope where it is called. You can pass the function to another file or call it from the middle of unrelated code, and its free variables still resolve to the same places.`,
              `This is what makes JavaScript code predictable. When you read a function, everything it can see is in the text surrounding it. You do not have to trace the call stack to know what a name means.`
            ],
            analogy: `A company's policy handbook belongs to the company that printed it. Wherever an employee opens it, on a train or at a client's office, the rules it quotes are still the printing company's rules.`,
            code: `const currency = "INR";

function formatPrice(amount) {
  return currency + " " + amount;
}

function runInsideOtherShop() {
  const currency = "USD";     // this does NOT affect formatPrice
  return formatPrice(25);
}

console.log(runInsideOtherShop());`,
            output: `"INR 25". Even though formatPrice is called from a function that has its own currency, it was written next to the global one, so that is the one it reads.`,
            note: `Languages with dynamic scope would print "USD 25" here. JavaScript does not, apart from the this keyword, which is decided at call time.`
          },
          {
            heading: `7.5 Nested scopes and the scope chain`,
            paragraphs: [
              `Functions can contain functions, and blocks can contain blocks. An inner scope can read and write the variables of every scope that encloses it. The reverse is not true: the outside cannot see the inside.`,
              `Lookup walks outward one step at a time and stops at the first match. This is also why shadowing works: the nearest declaration is found first and the outer one never gets looked at.`
            ],
            analogy: `Russian nesting dolls. The smallest doll can see everything about the dolls around it, but the biggest doll knows nothing about what is hidden inside.`,
            code: `function outerFunction() {
  let outerVariable = "Outer";

  function innerFunction() {
    let innerVariable = "Inner";
    console.log(outerVariable);   // found one level up
    console.log(innerVariable);   // found in own scope
  }

  innerFunction();
  console.log(typeof innerVariable);
}

outerFunction();`,
            output: `"Outer", then "Inner", then "undefined". The outer function cannot see the inner variable, but the inner function can see the outer one.`,
            note: `Each call to outerFunction builds a brand new chain, so two calls never share outerVariable.`
          },
          {
            heading: `7.6 Keeping scope small`,
            paragraphs: [
              `The best scope for a variable is the smallest one in which it is needed. A constant used by a single function belongs inside that function. A loop counter belongs in the loop header. A helper used only during setup belongs in an IIFE or a block.`,
              `An IIFE (immediately invoked function expression) is a function that runs the moment it is defined. It was the standard way to create a private scope before modules. Today a plain block with let and const does the same for many cases, and modules handle the rest.`
            ],
            analogy: `A tool you only use to assemble the shelves should go back in the toolbox when the job is done, not stay on the living room floor.`,
            code: `function circleArea(radius) {
  const PI = 3.14159;                 // visible only here
  return PI * radius * radius;
}
console.log(circleArea(10));

(function () {
  let setupToken = "temporary";
  console.log("setup done with", setupToken);
})();

{
  const scratch = 42;
  console.log(scratch);
}
console.log(typeof setupToken, typeof scratch);`,
            output: `314.159, then "setup done with temporary", then 42, then "undefined undefined". Neither the IIFE's variable nor the block's constant leaked out.`,
            note: `A variable that is created per call and never captured is cheap. Do not avoid local variables for performance; engines handle them very well.`
          }
        ]
      },
      {
        heading: `8. Hoisting and the temporal dead zone`,
        paragraphs: [
          `Before a scope runs a single line, the engine walks through it and creates a binding for every declaration it finds. This preparation step is what people call hoisting. The popular explanation says declarations are "moved to the top". Nothing is physically moved, and the picture misleads in one important way: it suggests that all declarations behave alike. They do not.`,
          `What actually happens depends on the kind of declaration. A var binding is created and immediately initialized to undefined, so reading it early gives undefined. A function declaration is created and initialized with the whole function object, so you can call it early. A let, const or class binding is created too, but it is left uninitialized. Touching it before the declaration line has been evaluated throws "ReferenceError: Cannot access 'name' before initialization". The stretch of time between entering the scope and reaching that line is the temporal dead zone, or TDZ.`,
          `So the often-repeated sentence "let and const are not hoisted" is wrong. They are hoisted; they just are not usable until initialized. The proof is in subsection 8.3, where an inner let hides an outer variable even before its own line runs.`
        ],
        analogy: `An airline reserves your seat the moment you book (the binding exists), but you cannot sit in it until you board. A var seat is handed out already marked "empty"; a let seat is roped off with a sign saying "not yet released".`,
        code: `console.log(stockCount);          // var: exists, value not set yet
var stockCount = 5;
console.log(stockCount);

console.log(describe());          // function declaration: ready from the start
function describe() {
  return "declarations arrive fully formed";
}

try {
  console.log(shelfLabel);        // let: exists, but in the dead zone
} catch (error) {
  console.log(error.name + ": " + error.message);
}
let shelfLabel = "Aisle 4";`,
        output: `undefined, then 5, then "declarations arrive fully formed", then "ReferenceError: Cannot access 'shelfLabel' before initialization". Three different declarations, three different early-access behaviours.`,
        note: `The error message for a TDZ access says "Cannot access", while a truly missing name says "is not defined". The two messages tell you whether the name exists in this scope at all.`,
        mistakes: [
          `Writing "let and const are not hoisted" in a code review or an interview. The accurate statement is that they are hoisted but uninitialized until their declaration runs.`,
          `Relying on var hoisting as a feature, by using a variable before its declaration "because it works".`
        ],
        subsections: [
          {
            heading: `8.1 var hoisting: the binding exists, the value does not`,
            paragraphs: [
              `With var, the declaration part is processed when the scope is created, and the assignment part stays exactly where you wrote it. A line like "var total = 5;" is really two steps at two different times: creating total (undefined) up front, and assigning 5 when execution reaches that line.`,
              `This is why reading a var early gives undefined instead of an error. The practical lesson is to declare variables before using them anyway. Tools such as ESLint flag no-use-before-define for this reason.`
            ],
            analogy: `A parking lot with numbered bays painted in advance. The bay exists the moment the lot opens, but the car only arrives when its owner reaches that point of the day.`,
            code: `function report() {
  console.log(total);   // undefined, not an error
  var total = 5;
  console.log(total);
}
report();

// what the engine effectively sees:
function reportExpanded() {
  var total;            // created and set to undefined up front
  console.log(total);
  total = 5;            // the assignment stays in place
  console.log(total);
}
reportExpanded();`,
            output: `undefined, 5, undefined, 5. Both functions behave identically, which is the point of the second version.`,
            note: `A var in a function is hoisted to the top of that function, not to the top of the file. A var at the top level is hoisted to the top of the script.`
          },
          {
            heading: `8.2 Function declarations versus function expressions`,
            paragraphs: [
              `A function declaration is created with its body during the preparation step, so it can be called from anywhere in its scope, even on the line before it is written. A function expression stored in a variable follows the rules of that variable: with var, the name exists but holds undefined, so calling it fails with "TypeError: later is not a function". With let or const you get the TDZ ReferenceError instead.`,
              `Many people place helper declarations at the bottom of a file and the main flow at the top, relying on hoisting. That works and is a legitimate style. Just do it knowingly, and only for declarations, never for expressions.`
            ],
            analogy: `The restaurant menu printed on the wall is readable from the moment the doors open. A chef who has not yet arrived cannot cook anything, even though their station has been reserved.`,
            code: `console.log(welcome());
function welcome() {
  return "Hello, world!";
}

try {
  later();
} catch (error) {
  console.log(error.name + ": " + error.message);
}
var later = function () {
  return "too late";
};

try {
  soon();
} catch (error) {
  console.log(error.name + ": " + error.message);
}
const soon = () => "too soon";`,
            output: `"Hello, world!", then "TypeError: later is not a function", then "ReferenceError: Cannot access 'soon' before initialization". The var version is undefined when called; the const version is still in the dead zone.`,
            note: `Read "is not a function" as "this name exists but holds something else, probably undefined". Read "Cannot access ... before initialization" as "you are above the let or const line".`
          },
          {
            heading: `8.3 let and const: hoisted, but in the dead zone`,
            paragraphs: [
              `Entering a scope creates all its let and const bindings in an uninitialized state. Any read or write before the declaration line is evaluated throws. Once the line runs, the binding is initialized (to undefined for a bare "let x;") and works normally.`,
              `You can prove that the binding is hoisted with a small experiment. If let were not hoisted, an early read inside a function would find the outer variable of the same name. Instead it throws, because the inner binding already exists and shadows the outer one for the whole block.`
            ],
            analogy: `A bank safety deposit box assigned to you on Monday, but the key is only issued on Wednesday. On Tuesday the box is yours, and nobody else can use it either, yet you cannot open it.`,
            code: `try {
  console.log(myVariable);
} catch (error) {
  console.log(error.name + ": " + error.message);
}
let myVariable = 10;

let level = "outer";
function check() {
  try {
    console.log(level);          // would print "outer" if let were not hoisted
  } catch (error) {
    console.log(error.name + ": " + error.message);
  }
  let level = "inner";
}
check();`,
            output: `"ReferenceError: Cannot access 'myVariable' before initialization", then "ReferenceError: Cannot access 'level' before initialization". The second experiment is the proof of hoisting: the outer "outer" value was hidden.`,
            note: `The same dead-zone rule applies to const and to class declarations. A class cannot be used above its definition.`
          },
          {
            heading: `8.4 typeof does not rescue you in the dead zone`,
            paragraphs: [
              `typeof has a reputation for being "always safe", and it is safe for names that were never declared: typeof neverDeclared is the string "undefined". But a name that sits in its TDZ is declared, so typeof throws like any other access.`,
              `Some older guides recommend using typeof to guard let variables. That advice stops working the moment you convert a var to a let.`
            ],
            analogy: `Asking the receptionist "is there a Mr Rao here?" gets a polite "no" for someone who never booked. For someone who booked but has not arrived, the receptionist cannot say; the booking is on the list and the answer is "not yet".`,
            code: `console.log(typeof neverDeclared);

try {
  console.log(typeof insideDeadZone);
} catch (error) {
  console.log(error.name + ": " + error.message);
}
let insideDeadZone = 1;`,
            output: `The first line is "undefined". The second is "ReferenceError: Cannot access 'insideDeadZone' before initialization".`,
            note: `The claim in some tutorials that typeof is safe inside the TDZ is incorrect for let and const.`
          },
          {
            heading: `8.5 The dead zone is about time, not position`,
            paragraphs: [
              `It is called temporal because what matters is when the access happens, not where it sits in the file. A function can legally mention a const that is declared further down the page, as long as the function is only called after that const has been initialized.`,
              `The same idea explains one more place where the TDZ shows up: default parameter values are evaluated left to right, and a parameter can read earlier parameters but not later ones.`,
              `The dead zone is a feature. It turns "I used a variable before I set it" from a silent undefined into a loud error at the exact line, which is much cheaper to debug.`
            ],
            analogy: `A fire drill instruction on the wall refers to the assembly point on the other side of the building. It is fine to put the sign anywhere; it only matters that nobody follows it before the assembly point has been marked on the ground.`,
            code: `function showRate() {
  return rate;                  // textually above the declaration
}

try {
  showRate();                   // called too early
} catch (error) {
  console.log(error.name + ": " + error.message);
}

const rate = 0.2;
console.log(showRate());        // called after: fine

function sum(a, b = a + 1) { return a + b; }
console.log(sum(5));

function broken(a = b, b = 1) { return [a, b]; }
try {
  broken();
} catch (error) {
  console.log(error.name + ": " + error.message);
}`,
            output: `"ReferenceError: Cannot access 'rate' before initialization", then 0.2, then 11, then "ReferenceError: Cannot access 'b' before initialization". Position in the file did not matter; the order of execution did.`,
            note: `A good habit that sidesteps all of this: declare each variable as close as possible to its first use, and initialize it right there.`
          }
        ]
      },
      {
        heading: `9. Automatic globals, strict mode and the global object`,
        paragraphs: [
          `If you assign to a name that was never declared, what happens depends on the mode. In sloppy mode (the default for classic scripts) the engine creates a new property on the global object, and from then on that name behaves like a global variable. In strict mode the same line throws "ReferenceError: name is not defined". Note what triggers the behaviour: it is the assignment to an undeclared identifier, wherever it appears. It has nothing to do with being outside of a function; the typical case is in fact inside one.`,
          `That leaky behaviour dates back to the first version of the language, when beginners were not supposed to need declarations. It survives for compatibility. Strict mode, added in ES5, switches off a set of these footguns. You enable it with the directive "use strict" as the first statement of a script or function. ES modules and class bodies are always strict, so most modern code is already protected.`,
          `The global object is where all of this lands. It is window in browsers, global in old Node, and globalThis everywhere in modern engines. Top-level var and function declarations in a classic script become its properties; top-level let, const and class do not.`
        ],
        analogy: `A restaurant where a waiter who cannot find a table for a guest simply sets up a new table in the middle of the dining room. It solves the guest's problem and blocks the walkway for everyone else. Strict mode is the manager who says "no table unless it is on the floor plan".`,
        code: `function recordScore() {
  latestScore = 42;           // no keyword: assignment to an undeclared name
}

recordScore();
console.log(latestScore);
console.log(Object.hasOwn(globalThis, "latestScore"));
console.log(delete globalThis.latestScore);
console.log(typeof latestScore);`,
        output: `42, then true, then true (the property could be deleted, which a var-created global cannot), then "undefined" because the name is gone again.`,
        note: `Run this in a classic script or in a browser console. Inside an ES module or a file with "use strict" at the top, the first call throws instead.`,
        mistakes: [
          `Forgetting let or const on the first assignment to a variable inside a function, then discovering that two functions are silently sharing one global.`,
          `Typing a variable name slightly wrong on an assignment. In sloppy mode it creates a brand new global with the typo name and the original stays unchanged.`
        ],
        subsections: [
          {
            heading: `9.1 How accidental globals happen and what they cost`,
            paragraphs: [
              `The risks are the same ones you would expect from any shared state. Unintended side effects: a function changes something another function reads. Namespace pollution: scripts and libraries on the same page can overwrite each other's names. Debugging pain: you cannot tell from a read of the code where the variable was introduced.`,
              `The cure is boring and effective. Always declare with var, let or const (preferably let or const), turn on strict mode, and let a linter's no-undef and no-implicit-globals rules double-check.`
            ],
            analogy: `Leaving your coffee mug in the shared office kitchen. One day you will find it, another day someone else's mug has your name on it, and nobody remembers who bought the original.`,
            code: `function badTotals() {
  sum = 0;                         // accidental global
  [1, 2, 3].forEach(n => { sum += n; });
  return sum;
}

function goodTotals() {
  let sum = 0;                     // local, explicit
  [1, 2, 3].forEach(n => { sum += n; });
  return sum;
}

console.log(goodTotals(), typeof sum);
console.log(badTotals(), typeof sum);`,
            output: `"6 undefined", then "6 number". Before badTotals runs there is no global sum, and goodTotals leaves nothing behind. After badTotals the name sum exists globally.`,
            note: `Declaring the variable, for example "var bar = 10;" or better "let bar = 10;" inside the function, keeps it local.`
          },
          {
            heading: `9.2 Turning on strict mode`,
            paragraphs: [
              `Place the string "use strict" as the very first statement of a script to make the whole script strict, or as the first statement in a function to make only that function strict. Strictness is inherited by nested functions. A directive that is not the first statement is just an ordinary string expression and does nothing.`,
              `Beyond catching accidental globals, strict mode turns silent failures into errors: writing to a read-only property, deleting an undeletable one, and duplicate parameter names all throw. It also changes this inside plain function calls from the global object to undefined.`
            ],
            analogy: `A spell-checker switched from "silently ignore unknown words" to "underline them in red". The text is the same; the feedback is much better.`,
            code: `"use strict";

function recordScore() {
  try {
    latestScore = 42;
  } catch (error) {
    console.log(error.name + ": " + error.message);
  }
}
recordScore();

function plainCall() {
  return this;
}
console.log(plainCall());`,
            output: `"ReferenceError: latestScore is not defined", then undefined. With the directive in place, the assignment that used to create a global now fails loudly, and this in a plain call is undefined instead of the global object.`,
            note: `Many bundlers and transpilers add "use strict" for you. If you are not sure, run a quick "undeclared = 1" inside a try block and see what happens.`
          },
          {
            heading: `9.3 Modules and classes are always strict`,
            paragraphs: [
              `Code in an ECMAScript module, a file loaded with import or a script tag with type="module", is strict automatically. So is everything inside a class body. You never need to write the directive there, and writing it does no harm.`,
              `This is one of the quieter reasons to move to modules. A whole file gets the safer rules without any ceremony.`
            ],
            analogy: `Moving into a new building where the safety rules are built into the doors. You do not have to remember to switch them on.`,
            code: `// save as strict-demo.mjs
function saveDraft() {
  try {
    draftId = 10;                  // no "use strict" needed in a module
  } catch (error) {
    console.log(error.name + ": " + error.message);
  }
}
saveDraft();

class Printer {
  print() {
    try { jobCount = 1; } catch (error) { console.log("class body:", error.name); }
  }
}
new Printer().print();
export { saveDraft };`,
            output: `"ReferenceError: draftId is not defined", then "class body: ReferenceError".`,
            note: `A file that uses import or export in Node needs the .mjs extension, or "type": "module" in package.json, to be treated as a module.`
          },
          {
            heading: `9.4 var, let and the global object`,
            paragraphs: [
              `At the top level of a classic script, var and function declarations create properties on the global object. let, const and class create global bindings too, in a separate declarative record, but not properties. You can reach a let from any script on the page by name, yet looking it up as a property of window or globalThis will not find it.`,
              `Strict mode does not change this. A common claim says that var in strict mode no longer becomes a property of the global object; that is not true. Strict mode changes what happens on undeclared assignment, not how top-level var works.`
            ],
            analogy: `A building directory board lists only some tenants (var and functions). Other tenants (let and const) have offices in the same building and can use the lifts, but their names are not on the board.`,
            code: `var tipJar = 5;
let cashBox = 7;
function openTill() {}

console.log(globalThis.tipJar, globalThis.cashBox, typeof globalThis.openTill);
console.log(Object.hasOwn(globalThis, "tipJar"), Object.hasOwn(globalThis, "cashBox"));
console.log(cashBox);`,
            output: `"5 undefined function", then "true false", then 7. cashBox is reachable by name but is not a property of globalThis.`,
            note: `Inside a Node.js file (module scope) top-level var is not global at all, so you will see undefined for globalThis.tipJar there. Try it in a browser console or with the vm module to reproduce the output above.`
          },
          {
            heading: `9.5 You cannot switch strict mode off, and where it applies`,
            paragraphs: [
              `There is no "use sloppy". Once a function is strict, everything nested inside it is strict, including every block and inner function. You cannot opt out from a block, which is a mistake that appears in some older material. The only direction available is the other one: you can make a smaller piece of an otherwise sloppy script strict.`,
              `Also remember the rule about position. A directive after another statement does nothing, and the code silently stays sloppy.`
            ],
            analogy: `A school with "no phones" posted at the main gate. You can add a stricter rule for one classroom, but no classroom can announce that phones are allowed again.`,
            code: `function strictFunction() {
  "use strict";
  {
    try { leakedInBlock = 1; } catch (error) { console.log("inside block:", error.name); }
  }
}
strictFunction();

function sloppyFunction() {
  leakedSloppy = 2;
  return leakedSloppy;
}
console.log(sloppyFunction());

function notReallyStrict() {
  var first = 1;
  "use strict";                    // too late: ordinary string expression
  lateLeak = first;
  return lateLeak;
}
console.log(notReallyStrict());`,
            output: `"inside block: ReferenceError", then 2, then 1. The block inside the strict function stayed strict; the misplaced directive did nothing, so lateLeak was created as a global.`,
            note: `If you want strictness everywhere, put the directive at the top of each script, or better, move to modules where it is automatic.`
          }
        ]
      },
      {
        heading: `10. Shadowing`,
        paragraphs: [
          `Shadowing happens when a variable in an inner scope has the same name as one in an outer scope. Inside the inner scope, the name refers to the inner variable. The outer one is still alive, still holds its value, and is untouched. It is just hidden, the way a tall person standing in front of a short one blocks the view.`,
          `The scope chain makes this automatic. A lookup stops at the first match on its way outward, so the nearest declaration always wins. Nothing special is needed in the language; shadowing is a side effect of lexical scope.`,
          `It is legal and sometimes natural, for example a function parameter called user that hides a module-level user. It also causes the sort of bug that makes people read a function three times. Be deliberate about it.`
        ],
        analogy: `Two people in the same building called Sam. In the finance department, "Sam" means the accountant. In the warehouse, "Sam" means the forklift driver. Same word, different person depending on where you say it.`,
        code: `let theme = "light";            // outer

function applyDarkMode() {
  let theme = "dark";           // shadows the outer theme inside this function
  console.log(theme);
}

applyDarkMode();
console.log(theme);`,
        output: `"dark", then "light". Changing theme inside the function never touched the outer variable.`,
        mistakes: [
          `Meaning to update an outer variable but writing let in front of the assignment, which creates a new local one instead.`,
          `Shadowing a variable you still need a few lines later in the same function.`
        ],
        subsections: [
          {
            heading: `10.1 Function shadowing`,
            paragraphs: [
              `A variable declared inside a function hides any variable of the same name outside it for the duration of the call. A function parameter is the same thing: it is a local variable with the argument as its initial value, so it shadows an outer name too.`,
              `This is sometimes what you want. A small helper that takes price as a parameter should not be affected by a global price used elsewhere.`
            ],
            analogy: `A hotel guest writes a note on the room's own pad. The note stays in that room; the pad at the front desk is a different pad.`,
            code: `let price = 100;

function withParameter(price) {   // parameter shadows the outer price
  price = price * 2;
  return price;
}

console.log(withParameter(30));
console.log(price);`,
            output: `60, then 100. The parameter was a local copy; the outer price was never read or changed.`,
            note: `Reassigning a parameter changes the local binding only. For objects, mutating through the parameter does change the shared object.`
          },
          {
            heading: `10.2 Block shadowing and loops`,
            paragraphs: [
              `The same thing works with blocks. A let or const in an inner pair of braces hides one in the surrounding scope for just those lines. A for loop that declares its own variable can hide a variable of the same name that you meant to update.`,
              `The trap in loops is subtle. Declaring "let count" in the loop header means the code after the loop still reads the outer count, which never changed.`
            ],
            analogy: `A highlighter on a printed page: for the lines inside the marked area the colour changes, and outside it the page looks the same as before.`,
            code: `let count = 5;

function increaseCount() {
  for (let count = 0; count < 3; count++) {   // new variable, hides outer count
    console.log(count);
  }
  console.log(count);                        // the outer one again
}
increaseCount();

let shift = "day";
{
  let shift = "night";
  console.log(shift);
}
console.log(shift);`,
            output: `0, 1, 2, then 5 from the function. After that, "night" from inside the block and "day" from outside. The author of increaseCount probably expected the loop to update the outer count; it did not.`,
            note: `Many linters have a no-shadow rule. Turning it on for a codebase that uses let and const everywhere is worth the one-time cleanup.`
          },
          {
            heading: `10.3 Shadowing and the dead zone together`,
            paragraphs: [
              `Combine shadowing with the temporal dead zone and you get a classic puzzle. "let total = total + price;" inside a function looks like it reads the outer total. It does not: the new let total exists for the whole function body, and its initializer reads that new, uninitialized total.`,
              `The fix is a different name for the new variable, or no new variable at all if you meant to update the outer one.`
            ],
            analogy: `You open a new account in your own name at the bank and, in the same breath, try to deposit "the balance of your account" into it. There is nothing to read yet; the new account has no balance.`,
            code: `let total = 100;

function broken(price) {
  try {
    let total = total + price;
    return total;
  } catch (error) {
    return error.name + ": " + error.message;
  }
}
console.log(broken(20));

function fixed(price) {
  const newTotal = total + price;
  return newTotal;
}
console.log(fixed(20));

function calculateArea(length, width) {
  const area = length * width;   // a different name from any outer variable
  return area;
}
console.log(calculateArea(4, 5));`,
            output: `"ReferenceError: Cannot access 'total' before initialization", then 120, then 20.`,
            note: `A var version of the broken function would not throw; it would quietly compute undefined + 20, which is NaN. The let version fails earlier and louder.`
          },
          {
            heading: `10.4 When shadowing is not allowed`,
            paragraphs: [
              `There is one case where an inner declaration is rejected. You cannot put a var inside a block when a let or const of the same name exists in an enclosing scope of the same function, because var is hoisted through the block and collides with the outer let. That is a SyntaxError: "Identifier 'x' has already been declared".`,
              `The opposite order is fine, and so is a let in an inner block when the outer one is also a let. The rule exists because var does not respect block boundaries.`
            ],
            analogy: `A sign that says "No parking" on a whole street still applies if you try to sneak a car through a side gate. The side gate does not create a new street.`,
            code: `const cases = [
  "function a() { let x = 1; { var x = 2; } }",
  "function b() { let x = 1; { let x = 2; } }",
  "function c() { var x = 1; { let x = 2; } }",
  "function d(x) { var x = 5; return x; }"
];

for (const source of cases) {
  try {
    new Function(source);
    console.log("allowed: ", source);
  } catch (error) {
    console.log("rejected:", source, "->", error.message);
  }
}`,
            output: `Case a is rejected with "Identifier 'x' has already been declared". Cases b, c and d are allowed. The var in d just re-declares the parameter.`,
            note: `Use new Function only to test syntax in a throwaway script like this. Never feed it user input.`
          }
        ]
      },
      {
        heading: `11. const, immutability and loops`,
        paragraphs: [
          `The word const makes people expect a frozen value. It is not. const makes the binding permanent: the name will always refer to the same value, or, for an object, to the same object. Whether the contents of that object can change is a separate question, answered by the object, not by the keyword.`,
          `For primitives (numbers, strings, booleans, null, undefined, symbols, bigints) there is no difference to worry about, because a primitive value cannot be mutated at all. The only way to change what a const number holds is to reassign it, which const forbids. For objects and arrays, const gives you a stable reference and leaves the insides open.`,
          `If you actually need an unchangeable object, you reach for Object.freeze, or for a library of persistent data structures. Be aware that freeze is shallow, which is where most surprises come from. Loops need a similar bit of care: const works perfectly in for...of and for...in, but not in the classic three-part for loop.`
        ],
        analogy: `A museum exhibit with a label fixed to a glass case. The label cannot be moved to a different case (const). Visitors can still be asked to rearrange the items inside the case unless the case is locked (freeze), and even then only the shelf you locked, not any smaller boxes sitting on it.`,
        code: `const MAX_SEATS = 50;

try {
  MAX_SEATS = 60;
} catch (error) {
  console.log(error.name + ": " + error.message);
}

const waitlist = ["Priya", "Tom"];
waitlist.push("Zoe");
console.log(waitlist, MAX_SEATS);`,
        output: `"TypeError: Assignment to constant variable.", then [ 'Priya', 'Tom', 'Zoe' ] 50. The binding is locked; the array's contents are not.`,
        note: `Treat const as documentation for the reader plus a safety net. It communicates "this name will not point somewhere else" and nothing more.`,
        mistakes: [
          `Believing that const protects secrets such as API keys. It protects the name, not the string, and a key in client-side code is visible to everyone anyway.`,
          `Using const in a classic for loop header and getting "Assignment to constant variable" on the first increment.`
        ],
        subsections: [
          {
            heading: `11.1 Binding immutability versus value immutability`,
            paragraphs: [
              `Think of two separate questions. Can the variable be pointed at something else? const says no. Can the thing it points to change? That depends. A string cannot. An array can, through push, pop, splice, sort and index assignment. An object can, through property assignment and delete.`,
              `Many bugs come from forgetting that const arrays are mutated by methods like sort and reverse. If you want a sorted copy, make the copy first.`
            ],
            analogy: `A cheque book with a name printed on the cover. You cannot swap the cover for another person's, but you can tear out pages as much as you like.`,
            code: `const itemCount = 12;               // primitive: nothing to mutate
const cart = { items: ["pen"], coupon: null };
const prices = [30, 10, 20];

cart.items.push("notebook");
cart.coupon = "WELCOME10";
const sortedCopy = [...prices].sort((a, b) => a - b);

console.log(cart);
console.log(prices, sortedCopy);

try {
  cart = {};
} catch (error) {
  console.log(error.message);
}`,
            output: `{ items: [ 'pen', 'notebook' ], coupon: 'WELCOME10' }, then [ 30, 10, 20 ] [ 10, 20, 30 ], then "Assignment to constant variable." The original prices array stayed unsorted because we sorted a copy.`,
            note: `The newer toSorted and toReversed methods return copies directly, if your runtime has them.`
          },
          {
            heading: `11.2 Freezing, and why freeze is shallow`,
            paragraphs: [
              `Object.freeze makes an object's own properties read-only and stops new ones from being added. In sloppy mode a write to a frozen object is silently ignored; in strict mode it throws "TypeError: Cannot assign to read only property". Either way the value does not change.`,
              `Freeze only goes one level deep. A frozen object that contains another object leaves the inner one fully mutable. For a configuration you really want locked, walk the tree and freeze every nested object.`
            ],
            analogy: `Locking a filing cabinet but not the folders inside. Nobody can add or remove folders, but anyone with the cabinet open can still scribble on a page inside a folder, if the folder itself was never locked.`,
            code: `const settings = Object.freeze({ theme: "dark", limits: { retries: 3 } });

settings.theme = "light";          // silently ignored in sloppy mode
settings.limits.retries = 9;       // allowed: nested object is not frozen
console.log(settings.theme, settings.limits.retries);
console.log(Object.isFrozen(settings), Object.isFrozen(settings.limits));

function deepFreeze(target) {
  Object.values(target).forEach(value => {
    if (typeof value === "object" && value !== null) deepFreeze(value);
  });
  return Object.freeze(target);
}

const lockedSettings = deepFreeze({ theme: "dark", limits: { retries: 3 } });
(function () {
  "use strict";
  try {
    lockedSettings.limits.retries = 1;
  } catch (error) {
    console.log(error.name + ": " + error.message);
  }
})();`,
            output: `"dark 9", then "true false", then "TypeError: Cannot assign to read only property 'retries' of object '#<Object>'". The shallow freeze let the nested retries change to 9; the deep freeze stopped it.`,
            note: `Freezing has a small cost and is mainly for configuration and constants. Avoid freezing large data structures in hot paths.`
          },
          {
            heading: `11.3 Persistent data with an immutable library`,
            paragraphs: [
              `A library such as Immutable.js gives you lists, maps and sets that never change in place. Every operation returns a new collection and shares unchanged parts with the old one, so copies stay cheap. This matters for state management where you want to detect change by comparing references.`,
              `This is an optional extra, not something every project needs. For many applications a convention of "never mutate, always copy with spread" combined with const is enough.`
            ],
            analogy: `A version-controlled document. Each save creates a new version and the old one stays exactly as it was, so you can always go back and compare.`,
            code: `// run "npm install immutable" first
const { List } = require("immutable");

const baseList = List([1, 2, 3]);
const longerList = baseList.push(4);

console.log(baseList.size, longerList.size);
console.log(longerList.toJS());`,
            output: `"3 4", then [ 1, 2, 3, 4 ]. The original list still has three items; push returned a new list.`,
            note: `Adding a dependency is a team decision. Plain frozen objects and spread copies cover many cases without one.`
          },
          {
            heading: `11.4 const in for...of and for...in loops`,
            paragraphs: [
              `A for...of loop creates a fresh binding for every iteration and initializes it with the next item. Since nothing reassigns that binding, const is a perfect fit and the preferred form. The same holds for for...in over object keys.`,
              `One related warning concerns changing the array you are iterating over. for...of re-checks the array's length on every step, so pushing items inside the loop makes it chase its own tail forever.`
            ],
            analogy: `A conveyor belt at a sushi bar. Each plate arrives on its own and you do not rewrite its label; if the chef keeps adding new plates as you eat, you will never finish.`,
            code: `const colours = ["red", "green", "blue"];
for (const colour of colours) {
  console.log(colour);
}

const stock = { apples: 4, pears: 0 };
for (const fruit in stock) {
  console.log(fruit, stock[fruit]);
}

const queue = [1, 2, 3];
let guard = 0;
for (const item of queue) {
  if (guard++ >= 5) break;           // without this guard the loop never ends
  queue.push(item * 2);
}
console.log(queue.length);`,
            output: `red, green, blue, then "apples 4" and "pears 0", then 8. The guard stopped the loop after five extra pushes, so the array grew from 3 to 8 items.`,
            note: `If you need to add work while processing, use a queue with an explicit while loop and shift, so that the termination condition is visible in your code.`
          },
          {
            heading: `11.5 The classic for loop needs let`,
            paragraphs: [
              `A three-part for loop updates its counter with i++, which is an assignment. Declare the counter with const and the first increment throws "TypeError: Assignment to constant variable.". Some older text says this is a syntax error; it is a runtime TypeError that happens after the first pass of the body.`,
              `Use let for counters, and note that a let declared in the loop header lives only inside the loop. After the loop, asking for it gives a ReferenceError, or "undefined" through typeof.`
            ],
            analogy: `A tally clicker that has been welded in place: you press it once and the mechanism jams.`,
            code: `try {
  for (const i = 0; i < 3; i++) {
    console.log("pass", i);
  }
} catch (error) {
  console.log(error.name + ": " + error.message);
}

const limit = 3;
for (let i = 0; i < limit; i++) {
  console.log("row", i);
}

try {
  console.log(i);
} catch (error) {
  console.log(error.name + ": " + error.message);
}`,
            output: `"pass 0", then "TypeError: Assignment to constant variable.", then "row 0", "row 1", "row 2", then "ReferenceError: i is not defined".`,
            note: `Choose const for the loop limit and let for the counter. Each does what its keyword promises.`
          }
        ]
      },
      {
        heading: `12. The life of a variable`,
        paragraphs: [
          `Every variable goes through a small set of stages. The scope is entered and the binding is created. For var and functions the binding is initialized immediately; for let and const it stays in the dead zone until the declaration line runs. The variable is then assigned and read as many times as the code needs. Finally the scope ends and the variable becomes unreachable, at which point the garbage collector can reclaim the memory.`,
          `JavaScript manages memory for you. You do not free variables yourself. What the collector looks at is reachability: if nothing in the running program can still reach a value through any variable, it is eligible for collection. A function's local variables usually become unreachable when the function returns, unless something inside still points at them. That is exactly what a closure does.`,
          `So the practical rule is that a variable lives as long as something can still reach it, not simply as long as its scope is on the call stack.`
        ],
        analogy: `A library loan. You borrow a book (creation), put your name in it (initialization), mark pages (assignment), read it (use), and finally it goes back to the shelf or is recycled when nobody holds a reference to it.`,
        code: `function trackParcel() {
  let status;                       // declared, initialized to undefined
  console.log(status);

  status = "packed";                // assignment
  console.log(status);

  status = status + " and shipped"; // use + assignment
  console.log(status.toUpperCase());
}                                   // end of scope: status becomes unreachable

trackParcel();`,
        output: `undefined, then "packed", then "PACKED AND SHIPPED". After the function returns, nothing can reach status any more.`,
        note: `Declaration, initialization, assignment, scope, usage and end of life are a teaching model. The engine's real steps vary, but the visible behaviour matches.`,
        mistakes: [
          `Holding on to large objects in long-lived variables, such as a module-level array that grows with every request.`,
          `Assuming that setting a variable to null "frees memory" in all cases. It only removes that one reference; other references may keep the object alive.`
        ],
        subsections: [
          {
            heading: `12.1 From declaration to use`,
            paragraphs: [
              `In a statement like "let finalMark = 90;" the parts are separate in time. The scope is entered, where finalMark is created in the dead zone. The declaration line runs and initializes it. Later lines assign it new values or read it.`,
              `Seeing the stages as separate also clarifies the error messages. Reading before initialization gives "Cannot access". Writing to a const after initialization gives "Assignment to constant variable". Reading a name that never existed gives "is not defined".`
            ],
            analogy: `An exam seat: allocated when the paper is printed, claimed when you sit down, used while you write, and vacated when you hand in the script.`,
            code: `function gradeReport() {
  // scope entered: finalMark exists but cannot be touched yet
  let finalMark = 90;               // initialization
  console.log(finalMark);           // use (read)
  finalMark = 95;                   // assignment
  console.log(finalMark);
  return finalMark >= 91 ? "distinction" : "pass";
}

console.log(gradeReport());`,
            output: `90, then 95, then "distinction".`,
            note: `A const skips the "assignment" stage entirely, which is exactly what makes it easier to reason about.`
          },
          {
            heading: `12.2 When the scope ends but the variable lives on`,
            paragraphs: [
              `Locals normally disappear with the function call. But if an inner function that you return, store or pass elsewhere still refers to a local variable, that variable stays reachable and alive. Each call to the outer function creates its own independent copy.`,
              `Here the "end of life" is not when the outer function returns, but when the last function that can see the variable is itself collected.`
            ],
            analogy: `A tenant who moved out of a flat but left a spare key with a friend. The flat is not truly empty until the friend gives the key back.`,
            code: `function makeStepCounter() {
  let steps = 0;
  return function () {
    steps += 1;
    return steps;
  };
}

const morningWalk = makeStepCounter();
const eveningWalk = makeStepCounter();

console.log(morningWalk(), morningWalk(), morningWalk());
console.log(eveningWalk());`,
            output: `"1 2 3" on the first line and 1 on the second. Each counter has its own steps variable, which survived after makeStepCounter returned.`,
            note: `This is the foundation of closures, covered a little later in the lesson.`
          },
          {
            heading: `12.3 Garbage collection and memory leaks`,
            paragraphs: [
              `Garbage collection removes unreachable values on its own schedule. You cannot force it in normal code, and you do not need to. What you need to do is avoid keeping references you no longer use. Typical leak sources are module-level caches that never evict, event listeners that are never removed, timers that capture big objects, and closures that hold on to data they no longer need.`,
              `A bounded cache is the usual cure: keep at most a fixed number of entries, and discard the oldest when the limit is reached.`
            ],
            analogy: `A desk drawer where every receipt goes in and none ever come out. It works fine until the drawer will not close.`,
            code: `const leakyCache = [];

function handleRequest(id) {
  const payload = new Array(1000).fill(id);
  leakyCache.push(payload);        // the global array keeps every payload alive
  return payload.length;
}

for (let id = 0; id < 5; id++) handleRequest(id);
console.log(leakyCache.length);

const boundedCache = new Map();
function handleBounded(id) {
  boundedCache.set(id, new Array(1000).fill(id));
  if (boundedCache.size > 3) {
    const oldestKey = boundedCache.keys().next().value;
    boundedCache.delete(oldestKey);  // drop the reference so it can be collected
  }
}
for (let id = 0; id < 10; id++) handleBounded(id);
console.log(boundedCache.size);`,
            output: `5 for the leaky version, which keeps growing with every request, then 3 for the bounded version, which never holds more than three entries.`,
            note: `A heap snapshot in Chrome DevTools or node --inspect shows which variables keep objects alive. Look for "retainers".`
          }
        ]
      },
      {
        heading: `13. Closures, free variables, static versus dynamic, and eval`,
        paragraphs: [
          `This section ties the scope ideas together. A closure is a function together with the variables it can see from where it was written. Free and bound variables describe the same thing from the function's point of view. The static versus dynamic distinction explains why JavaScript scope behaves predictably while some other parts, like this, do not. And eval is the feature that tries to bend all of those rules.`,
          `The common thread is lexical scope. The set of variables a function can see is fixed by the source text. At runtime the engine keeps a link from each function to the environment in which it was created, and follows that link on every lookup. That link is what we call the closure.`,
          `Everything in this section builds on the earlier ones. If scope chains or the dead zone still feel shaky, reread sections 7 and 8 before you carry on.`
        ],
        analogy: `A traveller carrying a sealed envelope from home. Wherever they go in the world, the envelope still contains the instructions written at home, and no one in the new city can swap its contents.`,
        code: `function makeGreeter(greeting) {
  return function (name) {
    return greeting + ", " + name + "!";
  };
}

const sayHello = makeGreeter("Hello");
const sayNamaste = makeGreeter("Namaste");

console.log(sayHello("Nadia"));
console.log(sayNamaste("Nadia"));`,
        output: `"Hello, Nadia!" then "Namaste, Nadia!". Each returned function carries its own greeting from the call that created it.`,
        note: `Closures are not a special syntax. Every function in JavaScript is a closure over the scope where it was created.`,
        mistakes: [
          `Creating functions in a loop with var and expecting each one to remember a different counter value.`,
          `Capturing a large object in a long-lived callback and wondering why memory never drops.`
        ],
        subsections: [
          {
            heading: `13.1 Static and dynamic: what is decided when`,
            paragraphs: [
              `Static means decided from the source text before the program runs. Dynamic means decided while it runs. The scope of a variable is static: you can work out which declaration a name refers to just by reading the code around it. Which function a call ends up invoking, which value a variable holds, and what this points to, are dynamic.`,
              `Do not mix up "dynamic" with "dynamic scoping", a different, rare design in which a function's free variables are looked up in the caller's environment. JavaScript does not do that for variables. The one thing that behaves in that spirit is this, which is chosen by how a function is called.`
            ],
            analogy: `A train timetable is static: the stations on the line are fixed in print. Which train actually arrives at 9:05, and how many passengers are on it, is dynamic.`,
            code: `var globalVar = 10;

function myFunction() {
  var localVar = 20;
  console.log(globalVar);   // resolved by position in the source: static
  console.log(localVar);
}
myFunction();

function greet(name) {
  console.log("Hello, " + name + "!");
}
function sayHelloTo(person, handler) {
  handler(person);          // which function runs is decided at call time: dynamic
}
sayHelloTo("John", greet);

const northClinic = { name: "North", whoAmI() { return this.name; } };
const southClinic = { name: "South", whoAmI: northClinic.whoAmI };
console.log(northClinic.whoAmI(), southClinic.whoAmI());`,
            output: `10, 20, "Hello, John!", then "North South". The same function returned two different names because this was decided by the object on the left of the dot at call time.`,
            note: `Static things can be checked by tools without running the code. That is why linters can tell you about unused or undeclared variables.`
          },
          {
            heading: `13.2 What a closure is`,
            paragraphs: [
              `A closure is the combination of a function and the lexical environment where it was defined. When you return an inner function, it brings that environment along, including variables of the outer function that has already finished. Reading and updating those variables from the inner function works as usual.`,
              `Closures give you private state without classes: variables that cannot be reached from outside, only through the functions you hand out. They also power callbacks and event handlers, which run later but still see the values around them.`
            ],
            analogy: `A bank teller window with a slot. You can pass in a form and get a balance back, but you cannot reach in and touch the money. The window is the closure; the vault is the captured variable.`,
            code: `function outerFunction() {
  let outerVariable = "I am from the outer function";

  function innerFunction() {
    console.log(outerVariable);
  }

  return innerFunction;
}

const closure = outerFunction();
closure();

function makeWallet(opening) {
  let balance = opening;
  return {
    deposit(amount) { balance += amount; return balance; },
    current() { return balance; }
  };
}

const wallet = makeWallet(100);
wallet.deposit(50);
console.log(wallet.current());
console.log(typeof balance);`,
            output: `"I am from the outer function", then 150, then "undefined". The wallet's balance exists and can be read only through its methods; there is no variable called balance in the outside world.`,
            note: `"A function plus its lexical environment" is the whole definition. The environment is the part people forget when they try to picture it.`
          },
          {
            heading: `13.3 What closures are good for`,
            paragraphs: [
              `Four uses cover most of what you will meet. Encapsulation: hide state behind a small set of functions. Callbacks and handlers: functions that run later but still remember their surroundings. Memoization: keep a cache of earlier results beside the function that computes them. The module pattern: return an object of public functions that share private variables.`,
              `They also have a cost. Anything a closure captures stays alive as long as the closure does, so avoid capturing huge objects in handlers that you register and forget.`
            ],
            analogy: `A food truck that carries its own pantry. Customers only ever see the serving window, but each truck remembers which ingredients it already prepared.`,
            code: `function makeMemoSquare() {
  const seen = new Map();
  return function (n) {
    if (!seen.has(n)) {
      console.log("computing", n);
      seen.set(n, n * n);
    }
    return seen.get(n);
  };
}

const square = makeMemoSquare();
console.log(square(9), square(9));

const cartModule = (function () {
  const items = [];                       // private
  return {
    add(name) { items.push(name); },
    count() { return items.length; }
  };
})();

cartModule.add("tea");
cartModule.add("sugar");
console.log(cartModule.count(), cartModule.items);`,
            output: `"computing 9" once, then "81 81" on the next line, then "2 undefined". The second call to square(9) read from the cache, and items is not reachable from outside the module.`,
            note: `Modern code often uses ES modules for the module pattern, since each file already has private scope.`
          },
          {
            heading: `13.4 Bound versus free variables`,
            paragraphs: [
              `In a function, a variable is bound when the function itself introduces it, as a parameter or as a local declaration. It is free when the function uses the name but something outside introduced it. These terms come from the lambda calculus, where the expression λx. x + 1 has x bound and λx. y + x has y free.`,
              `Whether a variable is free depends on which function you are looking at. In "x => y => x + y", the inner arrow has y bound and x free, while the outer arrow has x bound. A closure is precisely a function whose free variables have been resolved against its surrounding environment.`
            ],
            analogy: `In a form letter that says "Dear ___, today is ___", the blank for the name is filled by the recipient's details (bound to the letter), while "today" is taken from the world outside the letter (free).`,
            code: `const addOne = x => x + 1;            // x is bound, nothing is free

const y = 10;
const addY = x => y + x;              // x bound, y free (found in the global scope)

function makeAdder(y) {
  return x => y + x;                  // x bound here; y free here, bound by makeAdder
}

console.log(addOne(2), addY(2), makeAdder(5)(2));`,
            output: `"3 12 7". addY found y in the surrounding scope; the arrow returned by makeAdder found its own y in the call to makeAdder.`,
            note: `Even console in "console.log" is a free variable in your function. The engine resolves it by looking outward until it reaches the global scope.`
          },
          {
            heading: `13.5 eval and the scope it can see`,
            paragraphs: [
              `eval takes a string and runs it as code. A direct call, written as eval(text), runs in the calling scope, so the string can read and even create local variables. An indirect call, such as (0, eval)(text), runs in the global scope. In strict mode, eval gets its own variable scope, so declarations inside it do not leak out.`,
              `These abilities are exactly why eval is awkward. The engine cannot tell in advance which variables a direct eval might touch, so it has to give up some optimisations for the whole function that contains one.`
            ],
            analogy: `Handing a stranger a note and saying "do whatever it says, in my office, with my keys". The result depends entirely on what is written on the note.`,
            code: `const expression = "2 + 3";
console.log(eval(expression));

const code = 'console.log("Hello, world!")';
eval(code.replace("world", "JavaScript"));

function demoScope() {
  const secret = "local";
  return [eval("typeof secret"), (0, eval)("typeof secret")];
}
console.log(demoScope());

const functionName = "myFunction";
const functionBody = 'console.log("This is a dynamically created function")';
eval(\`function \${functionName}() { \${functionBody} }\`);
myFunction();`,
            output: `5, then "Hello, JavaScript!", then [ 'string', 'undefined' ] (the direct eval saw the local, the indirect one did not), then "This is a dynamically created function".`,
            note: `In strict mode or in a module, the function created by that last eval would not become visible to the surrounding code.`
          },
          {
            heading: `13.6 Why you should usually not use eval`,
            paragraphs: [
              `The reasons are practical. Security: any text that reaches eval runs with the full power of your page or process, so user-supplied text becomes a code-injection hole. Performance: code inside eval is parsed at runtime and defeats optimisations. Debugging: stack traces point into a string, and static tools cannot analyse it. Many sites also forbid it entirely through a Content Security Policy.`,
              `Real needs usually have a better answer. For data, use JSON.parse. For a calculator, parse the expression yourself or use a small expression library. For choosing a function by name, look it up in an object. For code you really must build at runtime, the Function constructor is somewhat safer than eval because it only sees the global scope, though it is still dangerous with untrusted input.`
            ],
            analogy: `A bank that executes any instruction written on a deposit slip. It is convenient until someone writes "transfer everything to me".`,
            code: `const operations = {
  "+": (a, b) => a + b,
  "-": (a, b) => a - b,
  "*": (a, b) => a * b,
  "/": (a, b) => a / b
};

function calculate(text) {
  const match = /^\\s*(-?\\d+(?:\\.\\d+)?)\\s*([+\\-*/])\\s*(-?\\d+(?:\\.\\d+)?)\\s*$/.exec(text);
  if (!match) throw new Error("Not a simple expression: " + text);
  const [, left, symbol, right] = match;
  return operations[symbol](Number(left), Number(right));
}

console.log(calculate("2 + 3"), calculate("12 / 4"));

try {
  calculate("process.exit()");
} catch (error) {
  console.log(error.message);
}

const addNumbers = new Function("a", "b", "return a + b");
console.log(addNumbers(2, 3));`,
            output: `"5 3", then "Not a simple expression: process.exit()", then 5. The hand-written parser accepts only a number, an operator and a number; anything else is rejected instead of executed.`,
            note: `Calculator apps, configuration loaders and plugin systems are the usual places people reach for eval. All three have safer designs.`
          }
        ]
      },
      {
        heading: `14. Choosing between var, let and const, and everyday habits`,
        paragraphs: [
          `After all the details, the working rules are short. Use const by default. Use let when you know the variable must be reassigned, such as a counter or an accumulator. Do not write new var, but keep reading it: you will meet it in older libraries, in code pasted from old answers, and in some build output.`,
          `The reasoning is about the reader. When every const means "this name is never rebound", the lets stand out as the few places where something changes, and those are exactly the lines you check first when a value is wrong. Block scope keeps names close to where they are used, and the dead zone catches use-before-set at the exact line.`,
          `Beyond the keyword, a handful of habits make variables easier to live with: clear names, small scopes, declaring near first use, and replacing cryptic expressions with named intermediate values.`
        ],
        analogy: `A kitchen with labelled containers. Most things go in sealed jars (const). A few go in open bowls you stir all the time (let). The old unlabelled cardboard box (var) is still around in the cupboard, and you should be able to recognise it, but you do not put new ingredients in it.`,
        code: `console.table([
  { feature: "Scope",                       var: "function",     let: "block",          const: "block" },
  { feature: "Redeclare in same scope",     var: "allowed",      let: "SyntaxError",    const: "SyntaxError" },
  { feature: "Reassign",                    var: "yes",          let: "yes",            const: "no" },
  { feature: "Must initialize",             var: "no",           let: "no",             const: "yes" },
  { feature: "Before its line runs",        var: "undefined",    let: "ReferenceError", const: "ReferenceError" },
  { feature: "Global object property",      var: "yes (script)", let: "no",             const: "no" },
  { feature: "Fresh binding per iteration", var: "no",           let: "yes",            const: "yes (for-of, for-in)" }
]);`,
        output: `A seven-row table prints in the console with the columns feature, var, let and const. It is a compact summary of everything in sections 4 to 11 and replaces the long old comparison tables.`,
        note: `Some old comparison tables mark "not hoisted" for let and const and imply that strict mode changes where var lands. Both claims are incorrect, as the sections above showed.`,
        mistakes: [
          `Using var inside a for loop and capturing the counter in callbacks.`,
          `Declaring everything with let "just in case". If a value is never reassigned, const documents that fact for free.`
        ],
        subsections: [
          {
            heading: `14.1 A side-by-side comparison`,
            paragraphs: [
              `The table above is the whole story in one place. A few rows deserve a sentence each. "Before its line runs" shows why var hides bugs and let reveals them. "Global object property" matters in browsers when two scripts share a page. "Fresh binding per iteration" is why closures in loops work with let and not with var.`,
              `You will also see old advice that suggests var for things such as "dynamic scoping", thread safety or "variables that must be hoisted". None of those hold. JavaScript has no dynamic variable scoping, runs your code on one thread per realm, and hoisting is never a reason to choose a keyword.`
            ],
            analogy: `A spec sheet for three phone models. You rarely read every line; you compare the two or three rows that matter for how you actually use it.`,
            code: `function demo() {
  var a = 1;
  let b = 2;
  const c = 3;
  b += 1;                       // allowed
  return [a, b, c];
}
console.log(demo());

try {
  const d = 4;
  d += 1;
} catch (error) {
  console.log(error.message);
}`,
            output: `[ 1, 3, 3 ], then "Assignment to constant variable."`,
            note: `ESLint rules prefer-const and no-var enforce these defaults automatically and can fix most violations for you.`
          },
          {
            heading: `14.2 Functions inside blocks`,
            paragraphs: [
              `A function declaration inside an if or a loop body behaves differently from let and const. In strict mode and in modules the function is block scoped, like a let. In sloppy mode, for web compatibility, it also leaves a var-style name in the enclosing function once the block has run. The keyword rules from the table do not apply to function declarations in blocks.`,
              `Practical advice: do not rely on either behaviour. If a function should be available outside the block, declare it outside, or assign a function expression to a variable you declared in the wider scope.`
            ],
            analogy: `A pop-up stall inside a market hall. Whether the stall's sign is visible from the street depends on the market's own bylaws, so if you want customers to find it, put it on the main aisle instead.`,
            code: `{
  function sloppyHelper() { return "available"; }
}
console.log(typeof sloppyHelper);

(function () {
  "use strict";
  {
    function strictHelper() { return "block only"; }
  }
  console.log(typeof strictHelper);
})();`,
            output: `"function" for the sloppy script, then "undefined" for the strict one. The same declaration, two different outcomes.`,
            note: `Module code is strict, so there you always get the second behaviour.`
          },
          {
            heading: `14.3 Choosing by situation`,
            paragraphs: [
              `Start from const. Change to let only when something is reassigned: counters, running totals, state variables updated in branches. Keep var only when you must run in an ancient engine with no transpiler, or when editing a legacy file where mixed styles would confuse readers.`,
              `const arrays and objects are a normal choice for data you mutate in place, as long as you never rebind the name. If you want to stop the mutation as well, freeze or copy as in section 11.`
            ],
            analogy: `Packing for a trip: most items go into locked suitcases that you do not repack mid-journey (const). The few things you use daily and change often, like a water bottle, stay in an open pocket (let).`,
            code: `const prices = [120, 80, 45];
let grandTotal = 0;

for (const price of prices) {
  grandTotal += price;            // only the accumulator needs to change
}

const taxRate = 0.05;
const payable = grandTotal * (1 + taxRate);

console.log(grandTotal, payable);`,
            output: `"245 257.25". grandTotal is a let because it changes; everything else is const.`,
            note: `Money in floating point is a topic for another lesson. In production, store amounts in the smallest currency unit as integers.`
          },
          {
            heading: `14.4 Habits that make variables readable`,
            paragraphs: [
              `Name things for their meaning. Replace magic numbers with named constants. Keep the scope as small as you can. Declare variables where you first need them rather than in a block at the top of the function, since the top-of-function style came from the var era and invites unused or stale values.`,
              `Use destructuring to pick out the fields you need. Use template literals for strings that contain values. Give a name to a complex condition so that the if statement reads like a sentence. Delete variables whose only job is to carry a value one line down. And remember that variables are cheap: do not reuse one name for different purposes to "save memory", because the engine does not care and the next reader will.`
            ],
            analogy: `A tidy workshop: the tools you use for one job hang within reach of that bench, labelled, and the ones you do not need are put away.`,
            code: `const user = { name: "Ravi", loggedIn: true, active: true, verified: false };

const { name, loggedIn } = user;
console.log(\`Hello, \${name}! Logged in: \${loggedIn}\`);

const canCheckout = user.loggedIn && user.active && user.verified;
console.log(canCheckout);

function calculateTotal(price, quantity) {
  return price * quantity;          // no intermediate variable needed
}
console.log(calculateTotal(30, 4));

const API_URL = "https://api.example.com";
let isLoggedIn = false;
console.log(API_URL, isLoggedIn);`,
            output: `"Hello, Ravi! Logged in: true", then false, then 120, then "https://api.example.com false".`,
            note: `Document surprising variables with a short comment that says why, not what. A comment that repeats the code is noise.`
          },
          {
            heading: `14.5 Refactoring variables safely`,
            paragraphs: [
              `Changing variable names and structure is one of the safest refactors if you have tests. Make the behaviour check first, then rename or regroup, and run the check again. Grouping related variables into an object is a good step when a function starts passing several of them around together.`,
              `Where you spot repeated code, pull it into a function and let parameters replace the repeated variables.`
            ],
            analogy: `Tidying a toolbox: first photograph how it looks (the test), then rearrange, then check that every tool is still there.`,
            code: `function calculateArea(length, width) {
  return length * width;
}

// before: loose variables
let result = calculateArea(5, 10);

// after: grouped and named
const rectangle = { length: 5, width: 10 };
const area = calculateArea(rectangle.length, rectangle.width);

console.log(result === area, area);

function calculatePrice(quantity, price) {
  return quantity * price;
}
console.log(calculatePrice(3, 19.5));`,
            output: `"true 50", then 58.5. The refactor kept the answer identical, which is how you know it was safe.`,
            note: `Write the quick check before changing the code, not after. A one-line console.log comparison is a good start; a unit test is better.`
          }
        ]
      }
    ],
    challenge: `Write a small "visit counter" for a museum. Create a function makeVisitCounter(limit) that keeps the number of visitors in a private variable, offers enter() that increments it until the limit and then refuses with a message, and exposes only a read-only count() method. Create two counters with different limits and show they do not share state. Then add a demonstration of the classic loop bug: build an array of functions in a var loop and in a let loop, and log what each returns. Finally, use try and catch to show what happens if you read a const before its declaration and if you assign to it afterwards.`,
    solution: `function makeVisitCounter(limit) {
  let visitors = 0;
  return {
    enter() {
      if (visitors >= limit) return "Full: " + limit + " visitors already inside";
      visitors += 1;
      return "Welcome, visitor " + visitors;
    },
    count() {
      return visitors;
    }
  };
}

const galleryA = makeVisitCounter(2);
const galleryB = makeVisitCounter(5);

console.log(galleryA.enter());
console.log(galleryA.enter());
console.log(galleryA.enter());
console.log(galleryB.enter());
console.log(galleryA.count(), galleryB.count());

const withVar = [];
for (var i = 0; i < 3; i++) withVar.push(() => i);
const withLet = [];
for (let j = 0; j < 3; j++) withLet.push(() => j);
console.log(withVar.map(fn => fn()), withLet.map(fn => fn()));

try {
  console.log(ticketPrice);
} catch (error) {
  console.log(error.name + ": " + error.message);
}
const ticketPrice = 12;
try {
  ticketPrice = 15;
} catch (error) {
  console.log(error.name + ": " + error.message);
}`,
    summary: [
      `Declaring creates a name, initializing gives its first value, and assigning changes it later. const must be initialized in the declaration.`,
      `Names may start with a letter, underscore or dollar sign, are case sensitive, may contain Unicode letters and digits after the first character, and cannot be reserved words.`,
      `var is function scoped, redeclarable and becomes a global object property at the top of a classic script. let and const are block scoped, and redeclaring them in one scope is a parse-time SyntaxError.`,
      `Declared-but-unset gives undefined, an undeclared name throws ReferenceError, and typeof on an undeclared name returns "undefined".`,
      `Scope is lexical: where code is written decides what it can see. Lookups walk outward through the scope chain, and the nearest declaration wins, which is also how shadowing works.`,
      `Hoisting means bindings are created before the code runs. var starts as undefined, function declarations are ready to call, and let, const and class are hoisted but sit in the temporal dead zone until their line executes.`,
      `Assigning to an undeclared name creates a global in sloppy mode and throws in strict mode, modules and class bodies. Strict mode cannot be switched off once on.`,
      `const protects the binding, not the contents. Object.freeze is shallow, and a classic for loop counter must be let.`,
      `A variable lives as long as something can reach it. Closures keep outer variables alive, and forgotten references are how memory leaks happen.`,
      `Free variables come from the surrounding scope, bound variables come from the function itself, and eval blurs these rules at a high price in safety and speed.`
    ],
    reviewQuestions: [
      {
        question: `Are let and const hoisted? Prove it with a short snippet.`,
        answer: `Yes. Their bindings are created when the scope is entered but stay uninitialized until the declaration runs. The snippet shows it: the inner let hides the outer one for the entire function body, so the early read throws a ReferenceError instead of printing "outer".`,
        code: `let value = "outer";
function read() {
  try {
    return value;
  } catch (error) {
    return error.message;
  }
  let value = "inner";
}
console.log(read());`
      },
      {
        question: `What does this print, and why?`,
        answer: `It prints "3 3 3" for the var loop. A var is function scoped, so all three arrow functions share one i, and by the time they run the loop has finished with i equal to 3. Changing var to let gives 0 1 2 because each iteration gets a fresh binding.`,
        code: `const fns = [];
for (var i = 0; i < 3; i++) {
  fns.push(() => i);
}
console.log(fns.map(f => f()).join(" "));`
      },
      {
        question: `Why does "const list = []; list.push(1);" work but "list = [];" does not?`,
        answer: `const fixes the binding, not the object. push changes the array that list already points to. Assigning a new array would rebind list, which const forbids with a TypeError.`
      },
      {
        question: `What is the difference between ReferenceError "x is not defined" and "Cannot access 'x' before initialization"?`,
        answer: `The first means the name does not exist in any scope on the chain. The second means the name does exist in this scope as a let, const or class, but you touched it before its declaration line ran.`
      },
      {
        question: `A teammate says "use strict" will stop var from creating global properties. Are they right?`,
        answer: `No. Strict mode makes assignment to undeclared names throw, among other things, but a top-level var in a classic script still becomes a property of the global object. Only let, const, class and module scope avoid that.`
      },
      {
        question: `Why is a redeclaration a SyntaxError rather than a ReferenceError, and what does that mean for the rest of the file?`,
        answer: `The engine detects duplicate lexical declarations while parsing, before any code runs. The whole script is rejected, so no statement in that script executes, not even the ones above the duplicate.`
      }
    ],
    metaTitle: `JavaScript Variables: var, let, const Explained | Learnbyte`,
    metaDescription: `Learn JavaScript variables from scratch: var vs let vs const, scope, hoisting, the temporal dead zone, strict mode, shadowing, closures and naming rules.`,
    keywords: [`javascript variables`, `var let const`, `javascript scope`, `javascript hoisting`, `temporal dead zone`, `javascript closures`, `strict mode`, `variable shadowing`],
    level: `beginner`,
    readTime: 48,
    prerequisites: [
      `You can open a browser console or run a file with Node.js and print a value with console.log.`,
      `You know what a number, a string and a boolean are. A first look at the data types lesson helps but is not required.`,
      `Later sections use functions and callbacks. If those are new to you, skim the functions lesson first and come back to sections 7 to 13.`
    ],
    commonMistakes: [
      `Saying that let and const are not hoisted. They are hoisted and sit in the temporal dead zone until their declaration runs.`,
      `Leaving off the keyword on the first assignment in a function and creating an accidental global in sloppy mode.`,
      `Writing "let a = b = 0;" and assuming b is declared. It is a global (or an error in strict mode).`,
      `Expecting a var inside an if or for block to stay inside it.`,
      `Capturing a var loop counter in callbacks and getting the same final value from every one.`,
      `Believing const makes an object immutable, or that Object.freeze also freezes nested objects.`,
      `Using const in a classic for loop header and getting "Assignment to constant variable" on the first increment.`,
      `Redeclaring a let or const name while pasting code, and wondering why nothing in the file runs.`,
      `Assuming typeof is always safe. It throws for a let or const inside the dead zone.`,
      `Shadowing an outer variable with "let total = total + x" and meeting the dead zone instead of the outer value.`
    ],
    bestPractices: [
      `Default to const, switch to let only when the variable must be reassigned, and avoid var in new code.`,
      `Turn on strict mode through modules, a directive at the top of scripts, or your build tool.`,
      `Declare each variable close to where it is first used and initialize it on the same line.`,
      `Give variables meaningful names and replace magic numbers with named constants, using UPPER_CASE for true program-wide constants.`,
      `Keep scopes small: use blocks, functions or modules instead of sharing globals.`,
      `Avoid shadowing on purpose and enable no-shadow, no-var, prefer-const, no-undef and no-redeclare in your linter.`,
      `Copy arrays and objects before changing them when others hold the same reference.`,
      `Never pass user-supplied text to eval or the Function constructor, and look for a safer alternative first.`,
      `Release references in long-lived structures such as caches and listeners to avoid slow leaks.`
    ],
    miniProject: {
      title: `Cafe shift tracker`,
      description: [
        `Build a small tracker for one cafe shift. It keeps the running totals private in a closure, uses const for configuration and let only for values that change, shows block scope in the reporting step, and catches the mistakes the lesson covered: writing to a const, and touching a variable before its declaration.`,
        `The code below is a single file. Run it with Node.js and compare your output with the expected result.`
      ],
      code: `"use strict";

const MENU = Object.freeze({ espresso: 90, latte: 140, muffin: 80 });
const SHIFT_TARGET = 500;

function createShift(staffName) {
  let sales = 0;
  let orders = 0;

  function sell(item, quantity = 1) {
    const unitPrice = MENU[item];
    if (unitPrice === undefined) {
      return "Unknown item: " + item;
    }
    const lineTotal = unitPrice * quantity;
    sales += lineTotal;
    orders += 1;
    return item + " x" + quantity + " = " + lineTotal;
  }

  function report() {
    const average = orders === 0 ? 0 : Math.round(sales / orders);
    {
      const status = sales >= SHIFT_TARGET ? "target met" : "keep going";
      return staffName + ": " + sales + " in " + orders + " orders (avg " + average + "), " + status;
    }
  }

  return { sell, report };
}

const morning = createShift("Meera");
const evening = createShift("Kabir");

console.log(morning.sell("latte", 2));
console.log(morning.sell("muffin"));
console.log(morning.sell("tea"));
console.log(evening.sell("espresso", 6));
console.log(morning.report());
console.log(evening.report());

try {
  MENU.latte = 1;
} catch (error) {
  console.log(error.name);
}

try {
  SHIFT_TARGET = 1;
} catch (error) {
  console.log(error.message);
}

try {
  console.log(lateBinding);
} catch (error) {
  console.log(error.message);
}
let lateBinding = "initialized";`,
      output: `The program prints: "latte x2 = 280", "muffin x1 = 80", "Unknown item: tea", "espresso x6 = 540", "Meera: 360 in 2 orders (avg 180), keep going", "Kabir: 540 in 1 orders (avg 540), target met", then "TypeError" for the frozen menu write in strict mode, "Assignment to constant variable." for the target, and "Cannot access 'lateBinding' before initialization". The two shifts keep separate totals because each createShift call has its own sales and orders variables.`
    },
    faq: [
      {
        question: `What is the difference between var, let and const in JavaScript?`,
        answer: `var is function scoped, can be redeclared and starts as undefined before its line. let and const are block scoped, cannot be redeclared in the same scope and are in the temporal dead zone before their line. const additionally cannot be reassigned and must be initialized when declared.`
      },
      {
        question: `Are let and const hoisted?`,
        answer: `Yes. Their bindings are created when the scope is entered, but they stay uninitialized until the declaration executes. Accessing them early throws a ReferenceError. That is the temporal dead zone.`
      },
      {
        question: `Why can I change a const object?`,
        answer: `const keeps the variable pointed at the same object. It does not freeze the object. Use Object.freeze, deep freezing or an immutable library if the contents must not change.`,
        code: `const config = { retries: 3 };
config.retries = 5;
console.log(config.retries);`
      },
      {
        question: `Should I still use var?`,
        answer: `Not in new code. Use const by default and let when you need to reassign. Learn var so that you can read older code, but let and const give you smaller scopes and clearer errors.`
      },
      {
        question: `What happens if I assign to a variable without declaring it?`,
        answer: `In sloppy mode, JavaScript creates a property on the global object, so the name acts like a global variable. In strict mode, in modules and in class bodies, it throws a ReferenceError.`
      },
      {
        question: `What is variable shadowing?`,
        answer: `Shadowing is declaring a variable in an inner scope with the same name as one in an outer scope. Inside the inner scope the name refers to the inner variable, and the outer one is hidden but unchanged.`
      }
    ],
    furtherReading: [
      { label: `MDN: var`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/var` },
      { label: `MDN: let`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/let` },
      { label: `MDN: const`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/const` },
      { label: `MDN: Grammar and types (variables, scope, hoisting)`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Grammar_and_types` },
      { label: `MDN: Closures`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Closures` },
      { label: `MDN: Strict mode`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Strict_mode` },
      { label: `MDN: eval()`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/eval` },
      { label: `ECMAScript specification: declarations and the variable statement`, url: `https://tc39.es/ecma262/#sec-declarations-and-the-variable-statement` }
    ],
    related: [
      { label: `Data types`, path: `/javascript/v1/fundamentals/data-types` },
      { label: `Basic operators`, path: `/javascript/v1/fundamentals/basic-operators` },
      { label: `Function expressions`, path: `/javascript/v1/fundamentals/expressions` },
      { label: `Variable scope and closures`, path: `/javascript/v1/advanced-working/variable-scope` },
      { label: `Global object`, path: `/javascript/v1/advanced-working/global-object` },
      { label: `The old var`, path: `/javascript/v1/advanced-working/the-old` }
    ]
  }
};
