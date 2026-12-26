import { JavaScriptLesson } from '../fundamentals-lesson/fundamentals-lesson.interface';

export const fundamentalsALessons: Record<string, JavaScriptLesson> = {
  dataTypes: {
    title: `JavaScript Data Types: Primitives, Objects and typeof Explained`,
    subtitle: `Every value in JavaScript has a type, and knowing which one you are holding explains most of the strange bugs beginners hit.`,
    metaTitle: `JavaScript Data Types Explained | Learnbyte`,
    metaDescription: `Learn JavaScript data types: the seven primitives, objects, typeof quirks, NaN, BigInt, null vs undefined and reference vs value, with runnable examples.`,
    keywords: [`javascript data types`, `typeof operator`, `primitive types`, `null vs undefined`, `bigint`, `nan`, `reference vs value`],
    level: `beginner`,
    readTime: 15,
    introduction: [
      `You write \`total = price + quantity\` and get \`"123"\` instead of \`15\`. You check whether a variable is an object and an array walks right through the check. You compare two identical-looking wallets and JavaScript insists they are different. All of these bugs come from the same place: you did not know what type of value you were actually holding.`,
      `JavaScript data types are the categories every value falls into. There are seven primitive types (number, string, boolean, undefined, null, bigint, symbol) and one structured type, object, which covers arrays, functions, dates and everything else you can build. The language never asks you to declare a type, so the engine decides at runtime, and you have to learn to read what it decided.`,
      `This lesson goes from the plain list of types to the parts that actually bite: floating point arithmetic, NaN, the number limit that BigInt exists to fix, null versus undefined, and the difference between copying a value and sharing a reference. We finish with a reliable way to ask "what is this?", because typeof alone will lie to you in two famous cases.`
    ],
    prerequisites: [
      `You should be comfortable declaring variables with let and const and printing with console.log. If that is shaky, read the variables lesson first.`,
      `You do not need any prior knowledge of objects or functions. We touch both briefly, and later lessons cover them properly.`
    ],
    sections: [
      {
        heading: `1. The eight types and the typeof operator`,
        paragraphs: [
          `Think of a type as the answer to "what can I do with this value?". You can multiply numbers, you can search inside strings, you can ask a boolean whether it is true. JavaScript has eight types. Seven are primitives: number, string, boolean, undefined, null, bigint and symbol. The eighth is object. Primitives hold a single, simple value that cannot be changed in place. Objects hold collections of properties and are what you build real programs from.`,
          `The word "dynamic" matters here. In a language like Java you declare that a variable is an int, and the compiler refuses anything else. In JavaScript the variable is just a name. The value carries the type, and the same name can point at a string now and a number a line later. That freedom is convenient for small scripts and a source of bugs in large ones, which is part of why TypeScript exists.`,
          `Internally the engine tags every value with its type. Small integers are stored in a compact form so arithmetic stays fast, and engines like V8 go to great lengths to keep a variable holding the same kind of value so they can optimise the code. You will rarely see this, but it is why a function that is passed numbers one day and strings the next can run slower than one that always sees the same type.`,
          `To ask for the type you use the typeof operator. It returns a lowercase string such as "number" or "string". It works with or without parentheses, because it is an operator, not a function.`
        ],
        analogy: `Picture a luggage tag system at an airport. The tag does not say anything about the suitcase it hangs from today. It says what is currently inside: clothes, fragile items, documents. You can take the tag off and put on a different one when the contents change. Types in JavaScript behave like the tag on the value, never like a label glued to the variable name.`,
        code: `const examples = [42, 'Ada', true, undefined, null, 10n, Symbol('id'), { city: 'Pune' }];
for (const value of examples) {
  console.log(typeof value);
}`,
        output: `Eight lines print: number, string, boolean, undefined, object, bigint, symbol, object. The fifth line is the famous mistake: null reports "object".`,
        note: `typeof null returning "object" is a bug from the very first JavaScript engine in 1995. It was never fixed because too much existing code depends on it.`,
        mistakes: [
          `Assuming typeof null === "null". It is "object", so always test null explicitly with value === null.`,
          `Using typeof to detect arrays. An array reports "object" too. Use Array.isArray(value).`,
          `Writing typeof(x) === "Number" with a capital N. The returned strings are all lowercase, so the comparison is silently false.`
        ],
        subsections: [
          {
            heading: `1.1 Dynamic typing in action`,
            paragraphs: [
              `A variable declared with let can be reassigned to a value of a different type. Nothing complains. The engine just updates which tag the value has. const stops reassignment, but it does not fix the type of the contents of an object.`,
              `The practical risk shows up when input arrives from outside your code, such as a form field or a query string. A value you expect to be a number can arrive as a string, and the language will happily carry on.`
            ],
            analogy: `A cinema seat number written on a sticky note. Today the note says "A12", tomorrow somebody crosses it out and writes 12. The sticky note never objected, it simply holds whatever the last person wrote.`,
            code: `let seatLabel = 'A12';
console.log(typeof seatLabel);

seatLabel = 12;
console.log(typeof seatLabel);

seatLabel = [12];
console.log(typeof seatLabel);`,
            output: `string, then number, then object. The same variable name held three different types in a row without any error.`,
            note: `Dynamic typing is not the same as weak typing. JavaScript does convert types automatically in many places, and that is the next lesson's topic.`
          },
          {
            heading: `1.2 typeof is an operator with a few surprises`,
            paragraphs: [
              `Because typeof is an operator, it applies to the expression that follows. typeof 3 + 4 is "number4", because typeof binds tighter than plus. When in doubt, wrap the operand in parentheses.`,
              `There is one friendly exception to normal error behaviour. Reading a variable that was never declared throws a ReferenceError, but typeof on an undeclared name quietly returns "undefined". Older feature checks relied on that. Functions get their own answer, "function", even though they are technically objects.`
            ],
            analogy: `Asking a receptionist what kind of visitor is at the door. If nobody is there, a careful receptionist says "nobody" instead of panicking. typeof on an unknown name behaves like that polite receptionist.`,
            code: `console.log(typeof (3 + 4));
console.log(typeof typeof 3);
console.log(typeof neverDeclared);

function ticketPrice() {}
console.log(typeof ticketPrice);
console.log(typeof 3 + 4);`,
            output: `number, string, undefined, function, and finally number4. The last line is typeof 3 evaluated first, giving the string "number", then 4 appended to it.`,
            note: `Reach for typeof on an undeclared name only when you really need to feature-test an environment, for example typeof window. Never use it to hide typos.`
          }
        ]
      },
      {
        heading: `2. Numbers, NaN and Infinity`,
        paragraphs: [
          `JavaScript has one number type for both integers and decimals. Under the hood every number is a 64-bit double-precision floating point value, the same format used by C's double. That gives you about 15 to 17 significant decimal digits, a huge range, and a few special values: Infinity, -Infinity and NaN.`,
          `Floating point cannot represent most decimal fractions exactly, because it works in binary. A value like 0.1 is stored as the closest binary fraction, slightly off. Add two of those and the tiny errors show up. This is not a JavaScript quirk. Python, Java and C behave identically. It matters most in money calculations, where you should either work in whole cents or round carefully before showing a result.`,
          `Integer literals can be written in decimal, hex (0xFF), octal (0o17), binary (0b1010), or with underscores for readability (1_000_000). Scientific notation such as 1.5e3 is also fine.`
        ],
        analogy: `Measuring a room with a ruler marked only in sixteenths of an inch. A length of exactly one tenth of an inch has no mark, so you write down the nearest one. Do that for several measurements, add them up, and the total drifts slightly from what you expected.`,
        code: `const itemsInCart = 3;
const unitPrice = 19.99;
console.log(itemsInCart * unitPrice);
console.log(0.1 + 0.2);
console.log(0.1 + 0.2 === 0.3);
console.log(Math.abs(0.1 + 0.2 - 0.3) < Number.EPSILON);
console.log(1_000_000 + 0xFF);`,
        output: `59.97, 0.30000000000000004, false, true, 1000255. The third line is the classic surprise. The fourth fixes it by comparing with a tolerance.`,
        note: `For prices, store integers (cents) and convert only for display. Then 1999 * 3 is exactly 5997.`,
        mistakes: [
          `Comparing the result of decimal arithmetic with ===. Use a tolerance such as Number.EPSILON for tiny values, or round to a fixed number of places first.`,
          `Believing toFixed returns a number. It returns a string, so (0.1 + 0.2).toFixed(2) is "0.30" and adding 1 to it gives "0.301".`
        ],
        subsections: [
          {
            heading: `2.1 Infinity and NaN`,
            paragraphs: [
              `Dividing by zero does not throw in JavaScript. It gives Infinity for a positive numerator and -Infinity for a negative one. When an arithmetic operation has no meaningful answer, such as multiplying a word by two, you get NaN, short for "Not a Number".`,
              `NaN is the only value in the language that is not equal to itself. That sounds like a joke, but it is how the floating point standard defines it. You detect it with Number.isNaN, which only returns true for the real NaN. The older global isNaN first converts its argument to a number, so isNaN("abc") is true, which is rarely what you meant.`
            ],
            analogy: `A calculator that shows "Error" when you divide by zero. NaN is that error display, but it travels through the rest of your calculation: any further arithmetic with it stays NaN, so one bad input spoils the whole total.`,
            code: `const totalMarks = 480;
console.log(totalMarks / 0);
console.log(-totalMarks / 0);
console.log('abc' * 2);
console.log(NaN === NaN);
console.log(Number.isNaN(NaN), Number.isNaN('abc'));
console.log(isNaN('abc'));`,
            output: `Infinity, -Infinity, NaN, false, then true false, and last true. The last line shows why the global isNaN is misleading: the text "abc" is not NaN, but it converts to one.`,
            note: `If a total on screen shows NaN, trace backwards to the first input that was undefined or non-numeric. NaN spreads, it does not announce where it started.`
          },
          {
            heading: `2.2 Safe integers and BigInt`,
            paragraphs: [
              `Because numbers are doubles, whole numbers are only exact up to 2^53 - 1, exposed as Number.MAX_SAFE_INTEGER, which is 9007199254740991. Beyond that, neighbouring integers collapse into the same stored value. IDs from databases such as Twitter-style snowflake IDs regularly exceed this limit and arrive corrupted if you parse them as numbers.`,
              `BigInt is the separate type built for this. You write a literal with a trailing n, and it has no upper limit besides memory. The cost is that BigInt and number do not mix in arithmetic. Adding them throws a TypeError, because the engine refuses to guess which precision you want.`
            ],
            analogy: `A car odometer with six digits. Once it has gone past 999,999 it rolls over and you can no longer read the true distance. BigInt is an odometer that simply grows another digit whenever it needs to.`,
            code: `console.log(Number.MAX_SAFE_INTEGER);
console.log(Number.MAX_SAFE_INTEGER + 1 === Number.MAX_SAFE_INTEGER + 2);

const accountId = 9007199254740993n;
console.log(accountId + 2n);
console.log(typeof accountId);

try {
  console.log(accountId + 1);
} catch (error) {
  console.log(error.message);
}`,
            output: `9007199254740991, true, 9007199254740995n, bigint, and finally the error text: Cannot mix BigInt and other types, use explicit conversions.`,
            note: `JSON.stringify throws on a BigInt. Send large IDs as strings in JSON and convert with BigInt(text) when you need arithmetic.`
          }
        ]
      },
      {
        heading: `3. Strings and booleans`,
        paragraphs: [
          `A string is a sequence of characters, written in single quotes, double quotes or backticks. Single and double quotes behave the same, so pick one style and stick with it. Backticks create a template literal, which can span several lines and embed any expression inside a dollar-brace placeholder. Most modern code uses template literals whenever a value is being inserted into text.`,
          `Strings in JavaScript are stored as sequences of UTF-16 code units. For ordinary English text, one character is one unit, so the length property matches what you see. Emoji and many scripts use two units, so a single emoji can report a length of 2. Keep this in mind when you truncate text for display.`,
          `A boolean has exactly two values, true and false. They come from comparisons such as price > 100, and they drive every if statement. The language also lets any value act as a boolean in a condition, which we cover in the second subsection.`
        ],
        analogy: `A string is like a printed ribbon of letters on a label maker. You can read any position, copy a piece, or print a new ribbon, but you cannot swap one letter on a ribbon that is already printed. A boolean is a light switch: it can only be on or off.`,
        code: `const customer = 'Priya';
const concatenated = 'Welcome back, ' + customer + '!';
const template = \`Welcome back, \${customer}! You have \${2 + 3} new messages.\`;
console.log(concatenated);
console.log(template);
console.log(template.length);
console.log('😀'.length);`,
        output: `Welcome back, Priya!, then Welcome back, Priya! You have 5 new messages., then 45, then 2. The emoji counts as two UTF-16 units.`,
        note: `Keep quotes consistent inside a string. A single-quoted string that contains an apostrophe needs either escaping with a backslash or a different outer quote.`,
        mistakes: [
          `Writing 'It's ready' and getting SyntaxError: Unexpected identifier. Use double quotes or escape the apostrophe.`,
          `Assuming length counts visible characters. For emoji and combined accents it counts UTF-16 units, so use Array.from(text).length when you need code points.`
        ],
        subsections: [
          {
            heading: `3.1 Strings are immutable`,
            paragraphs: [
              `You can read a single character with brackets or the at method, but you cannot overwrite it. Every string method such as toUpperCase or slice returns a brand new string and leaves the original untouched. In strict mode (modules, classes) an assignment like code[0] = 'b' throws a TypeError. In sloppy mode it fails silently, which is worse.`,
              `Immutability is also why building a huge string by adding pieces in a loop used to be a performance worry. Modern engines optimise repeated concatenation with internal rope structures, so ordinary loops are fine, but collecting pieces in an array and calling join is still the cleanest option for large outputs.`
            ],
            analogy: `A printed train ticket. If the destination is wrong, nobody scribbles over it. The counter prints you a fresh ticket and the old one stays as it was.`,
            code: `const roomCode = 'cat';
const shouted = roomCode.toUpperCase();
console.log(roomCode, shouted);
console.log(roomCode[0], roomCode.at(-1));

// Wrong way: expecting in-place change (fails or throws in strict mode)
// roomCode[0] = 'b';

// Right way: build a new string
const renamed = 'b' + roomCode.slice(1);
console.log(renamed);`,
            output: `cat CAT, then c t, then bat. The original roomCode is still cat.`,
            note: `Forgetting to use the return value is the real-world version of this mistake: text.trim() on its own line does nothing useful.`
          },
          {
            heading: `3.2 Booleans, truthy and falsy`,
            paragraphs: [
              `In a condition, JavaScript converts the value to a boolean. Exactly eight values become false: false, 0, -0, 0n, the empty string, null, undefined and NaN. These are the falsy values. Everything else is truthy, including surprising ones such as the string "0", a space, an empty array and an empty object.`,
              `Boolean(value) or the double negation !!value performs the same conversion on demand. Truthy checks are handy for "does this string have anything in it?", but they cause bugs when 0 or an empty string is a legitimate value, such as a quantity of zero.`
            ],
            analogy: `A bouncer who only turns away a short, fixed list of people and lets everybody else in. The empty-handed visitors get stopped, but anyone carrying even a useless item, like an empty box, walks through.`,
            code: `const samples = {
  zero: 0,
  emptyString: '',
  space: ' ',
  emptyArray: [],
  emptyObject: {},
  nullValue: null,
  notANumber: NaN,
  zeroText: '0'
};
for (const [name, value] of Object.entries(samples)) {
  console.log(name, Boolean(value));
}`,
            output: `zero false, emptyString false, space true, emptyArray true, emptyObject true, nullValue false, notANumber false, zeroText true. Each pair prints on its own line.`,
            note: `If 0 is a valid value, test it explicitly: if (quantity === undefined) rather than if (!quantity).`
          }
        ]
      },
      {
        heading: `4. null, undefined and Symbol`,
        paragraphs: [
          `Two types exist to represent "nothing", and the difference confuses everyone at first. undefined means a value was never assigned. A declared variable without a value, a missing object property, a function parameter nobody passed and a function with no return statement all give undefined. null is something a human writes on purpose to say "there is deliberately no value here".`,
          `In practice, treat undefined as "the system did not find anything" and null as "the programmer says empty". APIs often use null for a field that exists but has no data, such as a user with no middle name.`,
          `Symbol is the odd one out. A symbol is a unique, unforgeable identifier. Two symbols created with the same description are never equal. They are mainly used as property keys that cannot clash with strings, and the language itself uses well-known symbols such as Symbol.iterator. Day to day you will mostly meet null and undefined, and only occasionally symbols.`
        ],
        analogy: `A form with a field left blank is undefined: nobody filled it in. A form where somebody wrote "N/A" in the field is null: somebody looked at the question and answered that there is no answer.`,
        code: `let couponCode;
console.log(couponCode);

const profile = { name: 'Ravi', middleName: null };
console.log(profile.middleName, profile.nickname);
console.log(null == undefined, null === undefined);
console.log(typeof null, typeof undefined);`,
        output: `undefined, then null undefined, then true false, then object undefined.`,
        note: `The loose comparison null == undefined is true, and it is the only loose comparison with null that is true. That makes value == null a compact check for both at once.`,
        mistakes: [
          `Reading a property of null or undefined and getting TypeError: Cannot read properties of undefined (reading 'name'). Check the value first or use optional chaining.`,
          `Assigning undefined to a variable to mean "clear". Use null for that, so that a real missing value stays distinguishable.`
        ],
        subsections: [
          {
            heading: `4.1 Telling absent from empty`,
            paragraphs: [
              `Separate the three situations when you write checks: nothing passed (undefined), explicitly empty (null) and a real value that happens to look falsy (0). Use strict equality for each. That is more typing than a general truthy check, but it keeps zero stock and missing stock from looking identical.`,
              `A nice habit is to give function parameters a default value, so missing input becomes a decision you made once at the top of the function rather than an undefined that leaks through everything.`
            ],
            analogy: `A warehouse sheet. A blank cell next to a product means nobody counted it. A cell with a dash means the product is not stocked. A cell with 0 means somebody counted and the shelf is empty. All three are different facts.`,
            code: `function describeStock(count) {
  if (count === undefined) return 'not tracked';
  if (count === null) return 'unknown';
  return count + ' left';
}
console.log(describeStock());
console.log(describeStock(null));
console.log(describeStock(0));
console.log(describeStock(7));`,
            output: `not tracked, unknown, 0 left, 7 left, each on its own line.`,
            note: `Notice that 0 left prints correctly. A shortcut such as if (!count) would have labelled zero as "not tracked".`
          },
          {
            heading: `4.2 Symbols as hidden keys`,
            paragraphs: [
              `You create a symbol by calling Symbol with an optional description. The description is only a label for debugging. Because every call returns a new unique value, a symbol key can never collide with a string key that another library or teammate adds to the same object.`,
              `Symbol-keyed properties are skipped by Object.keys, JSON.stringify and for...in. They are not private, since Object.getOwnPropertySymbols reveals them, but they stay out of the way of ordinary iteration and serialisation.`
            ],
            analogy: `A library adds a hidden barcode sticker to every book for its own scanners. Readers browsing the shelves never see it and cannot accidentally match it with a title or author.`,
            code: `const internalId = Symbol('internal');
const book = { title: 'Dune', [internalId]: 'B-001' };
console.log(Object.keys(book));
console.log(book[internalId]);
console.log(Symbol('x') === Symbol('x'));
console.log(internalId.toString());
console.log(JSON.stringify(book));`,
            output: `[ 'title' ], then B-001, then false, then Symbol(internal), and last {"title":"Dune"}. The symbol key is invisible to keys and JSON.`,
            note: `Implicit conversion of a symbol to a string throws TypeError: Cannot convert a Symbol value to a string. Call toString or read description explicitly.`
          }
        ]
      },
      {
        heading: `5. Objects, references and reliable type checks`,
        paragraphs: [
          `Objects are the only non-primitive type. Arrays, functions, dates, maps and plain key-value objects are all objects. The key difference from primitives is how they are stored and compared. A primitive variable holds the value itself. An object variable holds a reference, a pointer to a spot in memory where the object lives.`,
          `Copy a primitive and you get an independent value. Copy an object variable and you get a second pointer to the same object, so a change through one name is visible through the other. Two objects with identical contents are still two different objects, so === returns false for them. Equality on objects checks identity, not content.`,
          `This also explains why a shallow copy, made with spread or Object.assign, copies only the top-level properties. Nested objects inside are still shared. When you need a fully independent copy, structuredClone creates a deep one. Finally, because typeof gives "object" for arrays, null and dates alike, you need a few explicit checks to identify what you really have.`
        ],
        analogy: `A shared online document. If you send a colleague the link, you both open the same file, and their edit appears on your screen. Two separate files that happen to contain the same text are different documents, even though they look the same.`,
        code: `const walletA = { owner: 'Meena', balance: 500 };
const walletB = walletA;
walletB.balance = 350;
console.log(walletA.balance);
console.log(walletA === walletB);
console.log({ balance: 350 } === { balance: 350 });`,
        output: `350, true, false. Changing walletB changed walletA, because both names point at one object. The two literal objects on the last line are separate.`,
        note: `const stops you re-pointing the variable, not mutating the object it points to. const wallet = {} still lets you set wallet.balance.`,
        mistakes: [
          `Comparing objects or arrays with === or == to check their contents. Compare the fields you care about, or serialise with JSON.stringify for simple cases.`,
          `Thinking a spread copy is deep. { ...cart } still shares cart.items with the original.`
        ],
        subsections: [
          {
            heading: `5.1 Primitive copy, shallow copy, deep copy`,
            paragraphs: [
              `Three levels of copying are worth keeping straight. A primitive assignment makes a true independent copy. A shallow copy of an object duplicates the outer container only. A deep copy duplicates everything, including nested objects and arrays.`,
              `structuredClone is built into modern browsers and Node 17 and later. It handles nested objects, arrays, dates, maps and sets, but throws on functions. For JSON-shaped data it is a good default.`
            ],
            analogy: `Photocopying a folder of documents. A shallow copy gives you a new folder, but each page inside is the same original paper. A deep copy photocopies every page too.`,
            code: `let stockBefore = 10;
let stockAfter = stockBefore;
stockAfter += 5;
console.log(stockBefore, stockAfter);

const original = { items: ['pen'] };
const shallow = { ...original };
shallow.items.push('ink');
console.log(original.items);

const deep = structuredClone(original);
deep.items.push('cap');
console.log(original.items, deep.items);`,
            output: `10 15, then [ 'pen', 'ink' ] (the shallow copy leaked into the original), then [ 'pen', 'ink' ] [ 'pen', 'ink', 'cap' ].`,
            note: `A shallow copy is perfectly fine when the object has only primitive values. Reach for structuredClone only when nesting is involved.`
          },
          {
            heading: `5.2 Asking what a value really is`,
            paragraphs: [
              `typeof is a good first filter, but it needs help for the two special cases. Test null with strict equality, test arrays with Array.isArray, and fall back on typeof for everything else. For built-in objects such as dates, Object.prototype.toString.call(value) returns a string like [object Date] that identifies the internal class.`,
              `Wrapping this in a small helper function keeps the checks in one place. If your project uses TypeScript, type guards do the same job at compile time and you rarely need runtime checks inside your own code. They remain essential at the boundaries, where data arrives from APIs and forms.`
            ],
            analogy: `Airport security uses several different scanners because no single one catches everything. The metal detector is fast but vague, so a second check handles the cases it cannot tell apart.`,
            code: `function kindOf(value) {
  if (value === null) return 'null';
  if (Array.isArray(value)) return 'array';
  return typeof value;
}
console.log(kindOf(null), kindOf([1]), kindOf({}), kindOf(new Date()), kindOf(() => 1));
console.log(Object.prototype.toString.call(new Date()));
console.log(Object.prototype.toString.call(null));`,
            output: `null array object object function, then [object Date], then [object Null]. The helper still calls a Date "object", the toString trick separates it.`,
            note: `Wrapper objects such as new Number(5) are typeof "object". Avoid creating them. Writing the primitive 5 is almost always what you want.`
          }
        ]
      }
    ],
    challenge: `Write a function countTypes(values) that takes an array and returns an object whose keys are type names and values are counts. Treat null as "null" and arrays as "array". Test it with [1, 'a', null, [], {}, undefined, 2n, true, 'b'].`,
    solution: `function countTypes(values) {
  const counts = {};
  for (const value of values) {
    let kind = typeof value;
    if (value === null) kind = 'null';
    else if (Array.isArray(value)) kind = 'array';
    counts[kind] = (counts[kind] ?? 0) + 1;
  }
  return counts;
}

console.log(countTypes([1, 'a', null, [], {}, undefined, 2n, true, 'b']));
// number: 1, string: 2, null: 1, array: 1, object: 1, undefined: 1, bigint: 1, boolean: 1`,
    miniProject: {
      title: `Order row inspector`,
      description: [
        `An online shop imports order rows from a spreadsheet. Some quantities arrive as text and some gift flags are missing. Write a small inspector that prints the type of every field in every row and then keeps only the rows whose quantity is a real number and whose price is a finite number.`,
        `This uses typeof, null and array checks, NaN-safe number tests and the idea that object fields can hold any type.`
      ],
      code: `const rows = [
  { sku: 'BK-1', qty: 2, price: 12.5, gift: false },
  { sku: 'BK-2', qty: '3', price: 8, gift: null },
  { sku: 'BK-3', qty: undefined, price: 9.99, gift: true }
];

function kindOf(value) {
  if (value === null) return 'null';
  if (Array.isArray(value)) return 'array';
  return typeof value;
}

for (const row of rows) {
  const report = Object.entries(row).map(([key, value]) => key + ':' + kindOf(value));
  console.log(report.join(' '));
}

const valid = rows.filter(row => typeof row.qty === 'number' && Number.isFinite(row.price));
console.log(valid.length, valid[0].sku);`,
      output: `sku:string qty:number price:number gift:boolean
sku:string qty:string price:number gift:null
sku:string qty:undefined price:number gift:boolean
1 BK-1`
    },
    commonMistakes: [
      `Trusting typeof for null and arrays. Both report "object", so check null and Array.isArray first.`,
      `Comparing floating point results with ===. Round, use integers for money, or compare within a tolerance.`,
      `Using the global isNaN, which converts its argument first. Prefer Number.isNaN.`,
      `Mixing BigInt and number in one expression and hitting a TypeError.`,
      `Treating 0, an empty string or false as "missing" with a truthy check when they are valid values.`,
      `Expecting a copied object to be independent. Spread and Object.assign copy only one level.`,
      `Calling a string method and ignoring the return value, forgetting that strings never change in place.`
    ],
    bestPractices: [
      `Check types at the edges of your program, where data comes from forms, URLs and APIs, and trust them inside.`,
      `Use === and !== by default, so no hidden conversion changes your answer.`,
      `Represent money as integer cents, and format only at display time.`,
      `Send large numeric IDs as strings and convert to BigInt only when arithmetic is needed.`,
      `Use null for deliberate emptiness and let undefined mean "not provided".`,
      `Prefer const, and treat objects shared between functions as read-only unless mutation is the point.`,
      `Use structuredClone when you need a deep copy of JSON-shaped data.`
    ],
    summary: [
      `JavaScript has seven primitive types and one object type, and values carry the type, not variables.`,
      `typeof returns a lowercase string, and misreports null as "object". Arrays need Array.isArray.`,
      `Numbers are 64-bit floats, so 0.1 + 0.2 is not 0.3, and integers lose precision above 2^53 - 1.`,
      `NaN is not equal to itself. Detect it with Number.isNaN.`,
      `BigInt handles huge integers but refuses to mix with numbers.`,
      `Strings are immutable. Methods return new strings.`,
      `Eight values are falsy: false, 0, -0, 0n, empty string, null, undefined, NaN.`,
      `Objects are compared and copied by reference, so a shallow copy still shares nested data.`
    ],
    reviewQuestions: [
      {
        question: `Why does typeof null return "object"?`,
        answer: `It is a legacy bug from the first version of JavaScript, where values were tagged with a type code and null shared the tag with objects. Fixing it would break existing sites, so it stayed. Test null with value === null.`
      },
      {
        question: `What is the difference between null and undefined?`,
        answer: `undefined means no value has been assigned, for example a missing property or an unpassed argument. null is an intentional "no value" that a programmer assigns. null == undefined is true, but null === undefined is false.`,
        code: `console.log(null == undefined, null === undefined);`
      },
      {
        question: `Why is 0.1 + 0.2 not equal to 0.3 and how do you deal with it?`,
        answer: `Numbers are binary floating point values, and 0.1 and 0.2 cannot be stored exactly, so their sum is 0.30000000000000004. Work with integers (cents), round before comparing, or compare within a small tolerance.`,
        code: `console.log(0.1 + 0.2);
console.log(Math.abs(0.1 + 0.2 - 0.3) < Number.EPSILON);`
      },
      {
        question: `How do you check whether a value is an array?`,
        answer: `Use Array.isArray(value). typeof returns "object" for arrays, and instanceof can fail across frames or realms.`
      },
      {
        question: `Are objects copied by value or by reference?`,
        answer: `By reference. Assigning an object to another variable shares the same object. Use spread for a shallow copy and structuredClone for a deep one.`
      }
    ],
    faq: [
      {
        question: `How many data types does JavaScript have?`,
        answer: `Eight: number, string, boolean, undefined, null, bigint, symbol and object. The first seven are primitives. Functions and arrays are objects.`
      },
      {
        question: `Is JavaScript a typed language?`,
        answer: `Yes, but dynamically. Values have types at runtime, and variables can hold any type. TypeScript adds optional static checking on top.`
      },
      {
        question: `Why does my number show NaN?`,
        answer: `Some operation received something that could not become a number, such as undefined or text. NaN then spreads through later arithmetic. Check the original inputs with Number.isNaN.`,
        code: `console.log(undefined + 1);
console.log(Number('12px'));`
      },
      {
        question: `What is the largest number JavaScript can store exactly?`,
        answer: `Number.MAX_SAFE_INTEGER, which is 9007199254740991. Beyond that, use BigInt.`
      }
    ],
    furtherReading: [
      { label: `MDN: JavaScript data types and data structures`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Data_structures` },
      { label: `MDN: typeof operator`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/typeof` },
      { label: `MDN: BigInt`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/BigInt` },
      { label: `ECMAScript specification: ECMAScript language types`, url: `https://tc39.es/ecma262/` }
    ],
    related: [
      { label: `Type conversions`, path: `/javascript/v1/fundamentals/type-conversions` },
      { label: `Basic operators`, path: `/javascript/v1/fundamentals/basic-operators` },
      { label: `Numbers`, path: `/javascript/v1/primitives-data-types/numbers` },
      { label: `Object references and copying`, path: `/javascript/v1/objects/object-references` }
    ]
  },
  interaction: {
    title: `JavaScript alert, prompt and confirm: Browser Dialogs Explained`,
    subtitle: `Three built-in popups let a script talk to the user. They are quick to write, easy to misuse, and they only exist in a browser.`,
    metaTitle: `JavaScript alert, prompt, confirm Guide | Learnbyte`,
    metaDescription: `Learn how JavaScript alert, prompt and confirm work, why they block the page, how to test them without a browser, and what to use instead in real apps.`,
    keywords: [`javascript alert`, `javascript prompt`, `javascript confirm`, `browser dialogs`, `user input javascript`, `window.prompt returns null`],
    level: `beginner`,
    readTime: 14,
    introduction: [
      `Every first program eventually wants to say something to the user or ask them a question. The oldest way to do that in a browser is a trio of built-in functions: alert shows a message, prompt asks for text and confirm asks a yes or no question. If you have ever seen a grey box pop up in the middle of a page with an OK button, you have met JavaScript alert.`,
      `They are the fastest way to experiment with input, and that is exactly why courses start with them. But they come with sharp edges that nobody mentions early enough. They exist only in browsers, so pasting that code into Node throws a ReferenceError. They freeze the whole page while they are open. And they cannot be styled, translated into your design, or tested in the usual way.`,
      `This lesson teaches the exact behaviour of alert, prompt and confirm, including what each one returns when the user cancels. Then it shows you how to write the same logic so it runs in the console with simulated answers, which is how you will test dialog code in real projects, and finishes with the modern replacements you should reach for in anything beyond a practice page.`
    ],
    prerequisites: [
      `You should know how to declare variables, call functions and use if statements. Basic knowledge of strings and the idea of truthy and falsy values helps.`,
      `You do not need to know the DOM. Everything here runs in the browser console, and the examples are written so they also run in Node with simulated input.`
    ],
    sections: [
      {
        heading: `1. alert: showing a message`,
        paragraphs: [
          `alert(message) displays a small modal window with your text and an OK button. Modal means the user must deal with it before they can do anything else on the page. It returns undefined, so there is nothing to capture. It is purely one-way communication: the script talks, the user acknowledges.`,
          `Alert is not part of the JavaScript language itself. It belongs to the browser's window object, one of the web platform APIs, which is why the specification of the language never mentions it. Node, Deno-less scripts and workers do not have it. In Node, calling alert gives ReferenceError: alert is not defined. That is why every example in this lesson first checks typeof alert before using it.`,
          `Under the hood, the browser pauses your script's execution, hands control to its own interface and waits. Your code resumes on the next line only after the dialog closes. We will see in the last section why this matters for everything else running on the page.`
        ],
        analogy: `A shop assistant tapping you on the shoulder to say your parking ticket is about to expire. You cannot continue browsing until you nod, and the assistant gets nothing back from you except the nod.`,
        code: `const hasDialogs = typeof alert === 'function';
console.log('Browser dialogs available:', hasDialogs);

if (hasDialogs) {
  alert('Your library card expires in 3 days.');
} else {
  console.log('[simulated alert] Your library card expires in 3 days.');
}`,
        output: `In Node it prints "Browser dialogs available: false" and then "[simulated alert] Your library card expires in 3 days." In a browser console you get a real popup instead of the second line.`,
        note: `Do not ship alert in production code for anything but a quick debug. Users hate it, and browsers may suppress it.`,
        mistakes: [
          `Running alert in Node and getting ReferenceError: alert is not defined. It is a browser API, not part of the language.`,
          `Expecting alert to return the user's click. It always returns undefined.`
        ],
        subsections: [
          {
            heading: `1.1 The page stops while the dialog is open`,
            paragraphs: [
              `JavaScript in a browser tab runs on a single thread that also handles clicks, rendering and timers. While alert is waiting for the user, that thread is occupied. Timers scheduled to fire in the meantime are queued and run after the dialog closes. Animations freeze. A video may keep playing, since it is decoded elsewhere, but your script is deaf.`,
              `You cannot safely show real blocking dialogs in the console of Node, but you can imitate the effect with a busy loop that holds the thread for a moment. The snippet below does that so you can see the order of events.`
            ],
            analogy: `A single cashier who puts down the scanner to answer a phone call. The queue of customers waits, even though the customers have nothing to do with the call.`,
            code: `setTimeout(() => console.log('timer fired'), 0);

const start = Date.now();
while (Date.now() - start < 200) {
  // stand-in for a dialog the user has not closed yet
}
console.log('after the "dialog"');`,
            output: `First "after the "dialog"" is printed, then "timer fired". The timer was ready immediately but could not run until the blocked code finished.`,
            note: `A busy loop is only for demonstration. Never write one in real code, because it freezes the page just as a dialog does.`
          },
          {
            heading: `1.2 What alert does to its argument`,
            paragraphs: [
              `The argument is converted to a string. Numbers and booleans become their text. null becomes "null". An array becomes its items joined by commas. An object becomes "[object Object]", which is rarely what you wanted, so build the text yourself or use JSON.stringify.`,
              `The text is plain. HTML tags are shown literally. To get several lines, put a newline character in the string, written as backslash n. The dialog's size and position are chosen by the browser and you cannot change them.`
            ],
            analogy: `A label printer that prints whatever it is given, but only plain letters. Give it a complex form and it prints the form's name tag, not the form.`,
            code: `const receipt = ['Order 4471 confirmed', 'Total: 1250', 'Delivery: Friday'].join('\\n');
console.log(receipt);

// Wrong way: what alert(cart) would display
const cart = { items: 3 };
console.log(String(cart), String([1, 2, 3]), String(null));

// Right way: format the text yourself
console.log('Cart has ' + cart.items + ' items');`,
            output: `Three receipt lines print first. Then "[object Object] 1,2,3 null", then "Cart has 3 items".`,
            note: `If you need to inspect an object while debugging, console.log(object) is far better than alert(object).`
          }
        ]
      },
      {
        heading: `2. prompt: asking for text`,
        paragraphs: [
          `prompt(question, defaultValue) shows a dialog with a text field, an OK button and a Cancel button. The second argument is optional and pre-fills the field. Many beginners skip it, and then older browsers displayed the word "undefined" in the box, so a good habit is to pass an empty string when you do not want a default.`,
          `The return value is the interesting part. If the user types something and clicks OK, you get that text as a string. If they click OK with an empty box, you get an empty string. If they click Cancel or press Escape, you get null. These are three different outcomes and your code has to handle all of them.`,
          `Whatever the user types is always a string, even when it looks like a number. Typing 5 gives you "5". Adding 1 to it gives "51". You convert it yourself with Number, as covered in the next lesson on conversions.`
        ],
        analogy: `A clerk at a reception desk who asks for your name and writes down whatever you say. If you stay silent, they leave the line blank. If you walk away mid-question, they write nothing at all, which is a different situation from a blank line.`,
        code: `const ask = typeof prompt === 'function'
  ? prompt
  : (question, fallback) => {
      console.log('[simulated prompt] ' + question);
      return fallback ?? null;
    };

// In a browser the second argument pre-fills the box.
// Here it plays the role of the answer typed by the user.
const visitorName = ask('Visitor name for the guest register?', 'Anita');
console.log(visitorName);`,
        output: `In Node: "[simulated prompt] Visitor name for the guest register?" followed by "Anita". In a browser you would see a real input box instead.`,
        note: `The second argument of the real prompt is a default shown in the field. Our simulation reuses it as the typed answer so the example works offline.`,
        mistakes: [
          `Calling a string method on the result without checking for null. prompt('Name?').trim() throws TypeError: Cannot read properties of null (reading 'trim') when the user cancels.`,
          `Treating the result as a number. Doing prompt('Qty?') + 1 gives "21" if the user typed 2.`
        ],
        subsections: [
          {
            heading: `2.1 Three outcomes: text, empty, cancelled`,
            paragraphs: [
              `Write the null check first, because every other check assumes you have a string. Then decide what an empty or whitespace-only answer means for your program. Trimming before comparing is nearly always correct for names and codes.`,
              `Separating "cancelled" from "typed nothing" matters when the two should behave differently. Cancel usually means stop the flow, while an empty answer usually means ask again.`
            ],
            analogy: `A hotel check-in clerk handles three guests: the one who gives a name, the one who stays silent at the desk, and the one who turns around and leaves. Each needs a different response.`,
            code: `function greet(answer) {
  if (answer === null) return 'Guest cancelled';
  if (answer.trim() === '') return 'Guest typed nothing';
  return 'Welcome, ' + answer.trim();
}

console.log(greet(null));
console.log(greet('   '));
console.log(greet('  Anita '));`,
            output: `Guest cancelled, then Guest typed nothing, then Welcome, Anita. Each result is on its own line.`,
            note: `Do the null check before trim. The order of the checks is the whole point.`
          },
          {
            heading: `2.2 Turning the typed string into a number`,
            paragraphs: [
              `Number("") is 0, which is a trap: an empty box would quietly become a quantity of zero. Number("abc") is NaN. Number("2.5") is 2.5 even though you may need a whole number. A reliable approach is to reject empty text first, convert, and then validate the result with Number.isInteger or Number.isFinite.`,
              `Parsing helpers such as parseInt are more forgiving, since parseInt("12px") is 12, but that leniency hides bad input. For form-like input, strict conversion plus validation is easier to reason about.`
            ],
            analogy: `A ticket office that asks "how many seats?" but accepts the answer on a scrap of paper. The clerk reads the scrap, checks it is a whole number above zero, and only then prints tickets.`,
            code: `// Wrong way: strings concatenate
console.log('3' + 2, Number('3') + 2);

function parseQuantity(answer) {
  if (answer === null) return null;
  if (answer.trim() === '') return NaN;
  const quantity = Number(answer);
  if (!Number.isInteger(quantity) || quantity < 1) return NaN;
  return quantity;
}

console.log(parseQuantity('3'), parseQuantity('2.5'), parseQuantity(''), parseQuantity(null), parseQuantity('abc'));`,
            output: `First line: "32 5". Second line: "3 NaN NaN null NaN".`,
            note: `Returning NaN for invalid input is a convention you can check with Number.isNaN, but a clearer API often returns an object such as { ok: false, reason }.`
          }
        ]
      },
      {
        heading: `3. confirm: asking yes or no`,
        paragraphs: [
          `confirm(question) shows a dialog with the question, an OK button and a Cancel button. It returns true for OK and false for Cancel or Escape. Unlike prompt it never returns null, so a plain if statement is enough.`,
          `The classic use is guarding an action that cannot be undone: deleting a record, discarding a draft, leaving a page with unsaved changes. The user gets one last chance to back out. That guard should live right before the dangerous action, not at the start of a long function where the user has forgotten the context.`,
          `Keep the question short and specific. "Are you sure?" says nothing. "Delete invoice INV-204? This cannot be undone." tells the user what is at stake, and it is the text they will read in the second they have to decide.`
        ],
        analogy: `The final "Do you want to shred these papers?" question at an office shredder that has a safety cover. A deliberate extra step before something that cannot be reversed.`,
        code: `const askYesNo = typeof confirm === 'function'
  ? confirm
  : question => {
      console.log('[simulated confirm] ' + question);
      return true; // pretend the user pressed OK
    };

if (askYesNo('Delete the draft invoice INV-204?')) {
  console.log('Invoice deleted');
} else {
  console.log('Invoice kept');
}`,
        output: `In Node: "[simulated confirm] Delete the draft invoice INV-204?" then "Invoice deleted". In a browser the branch depends on which button the user presses.`,
        note: `Escape counts as Cancel. If the dialog closes any way other than OK, you get false.`,
        mistakes: [
          `Asking a vague question such as "Are you sure?" so users click OK without reading.`,
          `Using confirm for information the user cannot act on. If there is no choice, a dialog of this kind adds friction without value.`
        ],
        subsections: [
          {
            heading: `3.1 Guarding a destructive action`,
            paragraphs: [
              `Passing the confirm function in as a parameter, instead of calling the global one, makes the guard testable. In the browser you pass window.confirm. In a test you pass a function that returns whatever answer you want to simulate.`,
              `The function returns a plain description of what happened, so the caller can decide how to report it. Mixing the confirmation and the deletion in one tidy function keeps the dangerous step behind the check.`
            ],
            analogy: `A library desk that stamps "returned" on a book only after the borrower signs the slip. The signing step and the stamping step are linked in one procedure, so nobody can skip the signature.`,
            code: `function deleteInvoice(id, confirmFn) {
  const approved = confirmFn('Delete invoice ' + id + '? This cannot be undone.');
  if (!approved) return 'kept ' + id;
  return 'deleted ' + id;
}

console.log(deleteInvoice('INV-204', () => false));
console.log(deleteInvoice('INV-205', () => true));`,
            output: `kept INV-204, then deleted INV-205.`,
            note: `Passing dependencies as arguments is a small habit with big payoff. We use it throughout the lesson.`
          },
          {
            heading: `3.2 Do not turn prompt into a yes/no box`,
            paragraphs: [
              `Sometimes people use prompt('Delete? (yes/no)') because they want the user to type. The trap is that any non-empty string is truthy, including "no". A check like if (answer) then runs for "no", "nope" and "cancel me".`,
              `If you must read yes or no text, normalise it first with trim and toLowerCase, then compare with strict equality against the exact word. In nearly every case confirm is simpler and less error-prone.`
            ],
            analogy: `A cashier who asks "do you want a bag?" and treats any sound from the customer as a yes, including a grumbled "no thanks". The reply was not empty, so the bag got packed.`,
            code: `const typedAnswer = 'no';

// Wrong way: "no" is a non-empty string, so it is truthy
if (typedAnswer) {
  console.log('Wrong way: this runs even for "no"');
}

// Right way: compare the normalised text
if (typedAnswer.trim().toLowerCase() === 'yes') {
  console.log('Right way: delete');
} else {
  console.log('Right way: skipped');
}`,
            output: `Two lines: "Wrong way: this runs even for "no"" and "Right way: skipped".`,
            note: `Truthiness checks on text answers are one of the oldest beginner bugs in this area.`
          }
        ]
      },
      {
        heading: `4. Running dialog logic outside the browser`,
        paragraphs: [
          `Because alert, prompt and confirm exist only in browsers, code that calls them directly cannot be run in Node and is awkward to test. The fix is a small idea called dependency injection: write your logic against an object named ui with alert, prompt and confirm methods, and pass in the real dialogs in the browser or fake ones everywhere else.`,
          `Your logic does not know or care which implementation it got. In the browser the object forwards to window.alert and friends. In a test it returns scripted answers and records what was shown. In a terminal app it can use the readline module. One piece of business logic, three environments.`,
          `This is how teams keep their form flows testable. You can run a hundred scenarios of cancel, empty input and bad numbers in milliseconds, without clicking a single dialog.`
        ],
        analogy: `A driving examiner who tests you in a simulator before the road test. The skills are the same, but nobody gets hurt if you miss a turn, and the examiner can replay the awkward cases as often as needed.`,
        code: `function createDialogs(replies) {
  return {
    alert: message => console.log('ALERT:', message),
    confirm: message => {
      console.log('CONFIRM:', message);
      return replies.shift() === 'ok';
    },
    prompt: message => {
      console.log('PROMPT:', message);
      const reply = replies.shift();
      return reply === undefined ? null : reply;
    }
  };
}

const dialogs = createDialogs(['Anita', 'ok']);
const name = dialogs.prompt('Name?');
if (dialogs.confirm('Register ' + name + '?')) {
  dialogs.alert(name + ' registered');
}`,
        output: `PROMPT: Name?, then CONFIRM: Register Anita?, then ALERT: Anita registered.`,
        note: `replies.shift() takes answers off the front of the array in order, like a person answering questions in sequence.`,
        mistakes: [
          `Calling window.alert directly inside business logic. It makes the function impossible to run in Node or in automated tests.`,
          `Forgetting to make the fake prompt return null on a cancelled flow, so tests never exercise the cancel path.`
        ],
        subsections: [
          {
            heading: `4.1 Scripted answers for repeatable tests`,
            paragraphs: [
              `A scripted UI takes an array of answers and returns them one by one, while recording alerts in a log. You can then run the same function with a happy path, a cancel and an empty answer, and compare the results.`,
              `Notice that the registration function below returns a value instead of printing. Returning results rather than writing straight to the screen is what makes it testable.`
            ],
            analogy: `A rehearsal with an actor reading the user's lines from a script. The play is identical every time, so any difference in the outcome has to come from the code.`,
            code: `function registerGuest(ui) {
  const name = ui.prompt('Guest name?');
  if (name === null || name.trim() === '') {
    ui.alert('Registration cancelled');
    return null;
  }
  if (!ui.confirm('Register ' + name.trim() + '?')) return null;
  return name.trim();
}

const log = [];
const scripted = answers => ({
  prompt: () => answers.shift(),
  confirm: () => answers.shift(),
  alert: message => log.push(message)
});

console.log(registerGuest(scripted(['  Ravi ', true])));
console.log(registerGuest(scripted([null])));
console.log(log);`,
            output: `Ravi, then null, then [ 'Registration cancelled' ].`,
            note: `Test the cancel path first. It is the one most often forgotten.`
          },
          {
            heading: `4.2 A real terminal prompt with readline`,
            paragraphs: [
              `If you want a true interactive prompt in Node, the readline module is the tool. Its promise-based interface gives you rl.question, which prints the question and resolves with the typed line. It is asynchronous, unlike browser prompt, which blocks.`,
              `For a runnable example without a keyboard we feed the interface from a prepared stream. In a real script you would pass process.stdin and process.stdout instead.`
            ],
            analogy: `A queue ticket machine that lets other customers be served while you walk to the counter, as opposed to the clerk who freezes the whole shop until you answer.`,
            code: `import { createInterface } from 'node:readline/promises';
import { Readable } from 'node:stream';

const rl = createInterface({
  input: Readable.from(['Anita\\n']),
  output: process.stdout,
  terminal: false
});

const answer = await rl.question('Your name? ');
console.log('Hello, ' + answer);
rl.close();`,
            output: `Prints "Your name? Hello, Anita". The question and the greeting share a line because the prompt text has no trailing newline.`,
            note: `For a real terminal tool, replace the Readable.from(...) line with process.stdin and the interface waits for the user to type.`
          }
        ]
      },
      {
        heading: `5. Limits of built-in dialogs and what to use instead`,
        paragraphs: [
          `Built-in dialogs are fine for a teaching page, a quick debug or a throwaway script. In a real product they have several problems. They block the thread, so nothing else on the page can respond. They are unstyled and look different in every browser, which clashes with your design. They cannot show anything but plain text. They are hard to translate and hard to make accessible in a custom way.`,
          `Browsers also push back against abuse. After a page opens several dialogs in a row, Chrome and Firefox offer a checkbox that reads something like "Prevent this page from creating additional dialogs", and once the user ticks it, later calls to alert, prompt and confirm simply return immediately. Dialogs launched from a background tab or a cross-origin iframe can be ignored altogether.`,
          `The modern replacement for a modal is the HTML dialog element, opened with its showModal method. It is non-blocking, stylable with CSS, focus-trapped by the browser, and closes with the Escape key. For short messages, an inline notification or toast is usually kinder than a modal. For input, an ordinary form field beats prompt every time.`
        ],
        analogy: `Compare a loudspeaker announcement that stops everyone in a shop with a polite sign on the counter. The announcement gets attention, but you only use it when the message really cannot wait.`,
        code: `if (typeof document !== 'undefined') {
  const dialog = document.createElement('dialog');
  dialog.textContent = 'Saved your changes.';
  document.body.append(dialog);
  dialog.showModal();
} else {
  console.log('No DOM here: dialog.showModal() is browser-only');
}`,
        output: `In Node: "No DOM here: dialog.showModal() is browser-only". In a browser a styled, non-blocking modal appears and the page scripts keep running.`,
        note: `A real dialog also needs a close button. Add dialog.close() inside a button, or a form with method set to dialog.`,
        mistakes: [
          `Building a validation flow on repeated alerts. After a few, browsers may suppress them, and the user is left with a form that silently does nothing.`,
          `Relying on prompt for passwords. The typed text is shown in plain view, and the dialog cannot mask it.`
        ],
        subsections: [
          {
            heading: `5.1 A non-blocking confirm built on a promise`,
            paragraphs: [
              `You can keep the shape of confirm but make it asynchronous by returning a promise. The page remains alive while the user decides. The calling code uses await, so it reads almost like the synchronous version.`,
              `The simulated version below resolves after a short delay to represent the time the user takes. Notice that a timer scheduled during that wait still fires, which was impossible with a native dialog.`
            ],
            analogy: `A restaurant where the waiter takes your order and goes to serve other tables while you decide, then comes back. The restaurant keeps working while you make up your mind.`,
            code: `function askAsync(question, answer) {
  console.log('Asking:', question);
  return new Promise(resolve => setTimeout(() => resolve(answer), 50));
}

async function main() {
  setTimeout(() => console.log('timer still runs'), 10);
  const ok = await askAsync('Proceed with checkout?', true);
  console.log('answer:', ok);
}
main();`,
            output: `Asking: Proceed with checkout?, then timer still runs, then answer: true.`,
            note: `In a real app the promise resolves from a click handler on your own dialog buttons, not from a timer.`
          },
          {
            heading: `5.2 A safe wrapper for shared code`,
            paragraphs: [
              `If code that might run in several environments has to ask for confirmation, wrap the global in a helper that checks for its existence and picks a default. For destructive actions the safe default is false, meaning "do not proceed" when no one can answer.`,
              `This pattern also lets you swap the implementation later. When the team decides to replace native dialogs with custom modals, one wrapper changes and the rest of the program stays as it was.`
            ],
            analogy: `A building with a night-time rule: if the manager cannot be reached to approve something risky, the answer is automatically no.`,
            code: `function safeConfirm(message, fallback = false) {
  if (typeof globalThis.confirm !== 'function') return fallback;
  return globalThis.confirm(message);
}

console.log(safeConfirm('Leave page?'));
console.log(safeConfirm('Leave page?', true));`,
            output: `In Node: false, then true. In a browser the real dialog appears and the result is the user's choice.`,
            note: `globalThis refers to the global object in every environment: window in browsers, global in Node.`
          }
        ]
      }
    ],
    challenge: `Write askNumber(ui, question, min, max) that uses ui.prompt to ask for a whole number between min and max. It should retry up to 3 times, calling ui.alert with a message after each bad answer, and return null if the user cancels or the attempts run out. Test it with a scripted ui.`,
    solution: `function askNumber(ui, question, min, max) {
  for (let attempt = 1; attempt <= 3; attempt++) {
    const answer = ui.prompt(question);
    if (answer === null) return null;
    const value = Number(answer);
    if (answer.trim() !== '' && Number.isInteger(value) && value >= min && value <= max) {
      return value;
    }
    ui.alert('Enter a whole number from ' + min + ' to ' + max);
  }
  return null;
}

const alerts = [];
const makeUi = answers => ({ prompt: () => answers.shift(), alert: m => alerts.push(m) });
console.log(askNumber(makeUi(['x', '', '4']), 'Seats?', 1, 6));
console.log(askNumber(makeUi(['9', '0', '7']), 'Seats?', 1, 6));
console.log(alerts.length);
// 4
// null
// 5`,
    miniProject: {
      title: `Cafe order desk`,
      description: [
        `A small cafe wants a counter script that takes a drink, a quantity and a final confirmation. The logic should work with real dialogs in a browser and with a scripted UI in tests.`,
        `This pulls together prompt handling with null checks, string to number conversion, confirm as a guard, and dependency injection so the flow runs in the console.`
      ],
      code: `const menu = { latte: 180, mocha: 220 };

function takeOrder(ui) {
  const drink = ui.prompt('Which drink? (latte/mocha)');
  if (drink === null) return ui.alert('Order cancelled');
  const price = menu[drink.trim().toLowerCase()];
  if (price === undefined) return ui.alert('We do not serve "' + drink + '"');
  const qty = Number(ui.prompt('How many?'));
  if (!Number.isInteger(qty) || qty < 1) return ui.alert('Quantity must be a whole number from 1');
  const total = price * qty;
  if (ui.confirm('Total is ' + total + '. Place order?')) {
    ui.alert('Order placed: ' + qty + ' x ' + drink.trim());
  } else {
    ui.alert('Order discarded');
  }
}

function scripted(answers) {
  return {
    prompt: q => { console.log('? ' + q); return answers.shift(); },
    confirm: q => { console.log('? ' + q); return answers.shift(); },
    alert: m => console.log('! ' + m)
  };
}

takeOrder(scripted([' Mocha ', '2', true]));
takeOrder(scripted(['tea']));
takeOrder(scripted(['latte', 'two']));`,
      output: `? Which drink? (latte/mocha)
? How many?
? Total is 440. Place order?
! Order placed: 2 x Mocha
? Which drink? (latte/mocha)
! We do not serve "tea"
? Which drink? (latte/mocha)
? How many?
! Quantity must be a whole number from 1`
    },
    commonMistakes: [
      `Using alert, prompt or confirm in Node and hitting ReferenceError: alert is not defined.`,
      `Forgetting that Cancel returns null from prompt and false from confirm, then calling string methods on null.`,
      `Treating prompt input as a number. It is always a string until you convert it.`,
      `Checking a typed yes or no answer with a bare if (answer), which is true for "no".`,
      `Chaining many alerts for validation messages, which freezes the page each time and may be suppressed by the browser.`,
      `Writing business logic that calls the global dialogs directly, making it impossible to unit test.`,
      `Asking vague confirm questions, so users click OK out of habit.`,
      `Expecting setTimeout callbacks to fire while a dialog is open. They wait.`
    ],
    bestPractices: [
      `Treat the three dialogs as teaching and debugging tools. For real interfaces, use form fields, inline messages and the dialog element.`,
      `Always handle the null result of prompt before doing anything else with it.`,
      `Trim and validate typed input, then convert it explicitly with Number.`,
      `Pass your dialog functions into logic as an object so the same code can be tested without a browser.`,
      `Write confirm messages that name the thing being affected and the consequence.`,
      `Keep a safe default for headless environments: when nobody can answer, do not proceed with a destructive action.`,
      `Return values from your flow functions instead of only printing, so tests can check them.`
    ],
    summary: [
      `alert, prompt and confirm belong to the browser window, not to the JavaScript language, and do not exist in Node.`,
      `All three block the page until the user responds, which stops timers, rendering and event handlers.`,
      `alert returns undefined. confirm returns true or false. prompt returns a string or null.`,
      `Text from prompt is always a string, and an empty answer is not the same thing as a cancelled one.`,
      `Any non-empty string is truthy, so never use a bare truthiness check on a typed yes or no.`,
      `Injecting a ui object with the three methods lets the same logic run in a browser, in Node and in tests.`,
      `Browsers can suppress repeated dialogs, so they are unreliable for anything that matters.`,
      `The dialog element and plain form fields are the modern replacements.`
    ],
    reviewQuestions: [
      {
        question: `What do alert, prompt and confirm return?`,
        answer: `alert returns undefined. confirm returns true for OK and false for Cancel. prompt returns the typed string on OK, including an empty string, and null on Cancel.`
      },
      {
        question: `Why does calling alert in Node throw an error?`,
        answer: `alert is a Web API attached to the browser's window object, not part of the ECMAScript language. Node has no window, so the name is not defined.`,
        code: `console.log(typeof alert);`
      },
      {
        question: `Why can a prompt-based quantity field produce wrong totals?`,
        answer: `prompt returns a string, so the plus operator concatenates instead of adding. Convert with Number and validate before using it.`,
        code: `console.log('2' + 1, Number('2') + 1);`
      },
      {
        question: `Why are native dialogs discouraged in production apps?`,
        answer: `They block the main thread, cannot be styled or localised properly, can be suppressed by browsers and are hard to test. The dialog element, a custom modal or inline messages avoid these problems.`
      }
    ],
    faq: [
      {
        question: `Why does prompt return null in JavaScript?`,
        answer: `null means the user pressed Cancel or Escape. If they pressed OK with an empty box, you get an empty string instead, so check for null first.`
      },
      {
        question: `How do I use alert in Node.js?`,
        answer: `You cannot. It is a browser feature. In Node, use console.log for messages and the readline module for questions, or a library for richer prompts.`
      },
      {
        question: `Can I style a JavaScript alert box?`,
        answer: `No. The browser draws it, and CSS cannot reach it. Use the HTML dialog element or build your own modal if you need styling.`
      },
      {
        question: `Why does my page stop when alert is open?`,
        answer: `The script runs on the same thread that handles rendering and events, and alert waits for the user on that thread. Everything else is paused until it closes.`
      }
    ],
    furtherReading: [
      { label: `MDN: Window.alert()`, url: `https://developer.mozilla.org/en-US/docs/Web/API/Window/alert` },
      { label: `MDN: Window.prompt()`, url: `https://developer.mozilla.org/en-US/docs/Web/API/Window/prompt` },
      { label: `MDN: Window.confirm()`, url: `https://developer.mozilla.org/en-US/docs/Web/API/Window/confirm` },
      { label: `MDN: The dialog element`, url: `https://developer.mozilla.org/en-US/docs/Web/HTML/Element/dialog` },
      { label: `Node.js: readline`, url: `https://nodejs.org/api/readline.html` }
    ],
    related: [
      { label: `Type conversions`, path: `/javascript/v1/fundamentals/type-conversions` },
      { label: `Conditional branching`, path: `/javascript/v1/fundamentals/conditional-branching` },
      { label: `Data types`, path: `/javascript/v1/fundamentals/data-types` },
      { label: `Functions`, path: `/javascript/v1/fundamentals/functions` }
    ]
  },
  typeConversions: {
    title: `JavaScript Type Conversion: String, Number and Boolean Coercion`,
    subtitle: `JavaScript quietly converts values from one type to another all the time. Learn the exact rules so the results stop surprising you.`,
    metaTitle: `JavaScript Type Conversion and Coercion | Learnbyte`,
    metaDescription: `JavaScript type conversion explained: string, number and boolean rules, implicit coercion with plus and ==, parseInt vs Number, and valueOf/toString.`,
    keywords: [`javascript type conversion`, `type coercion`, `number vs parseint`, `implicit conversion`, `truthy falsy`, `symbol.toprimitive`, `string to number javascript`],
    level: `beginner`,
    readTime: 16,
    introduction: [
      `Somebody types 3 into a quantity box, your code adds 2, and the page shows 32. Somebody else leaves a field empty and the total quietly becomes 0 instead of an error. Nothing crashed, nothing warned you, and the numbers on screen are wrong. This is JavaScript type conversion at work, and it is behind a large share of real-world data bugs.`,
      `Type conversion means turning a value of one type into another, such as the string "42" into the number 42. It happens in two ways. Explicit conversion is when you ask for it with String(), Number() or Boolean(). Implicit conversion, also called coercion, is when an operator or a condition does it for you without being asked. The second kind is the one that bites.`,
      `Here you will learn the three target types one at a time, with the exact rules for every input value. Then you will see which operators trigger implicit conversion and why plus behaves differently from minus. Finally you will look at how objects become primitives, which explains oddities like [] + {} and gives you a way to control conversion for your own objects.`
    ],
    prerequisites: [
      `You should know the primitive data types in JavaScript and the difference between a string and a number. The data types lesson in this module covers that.`,
      `You should be able to read a simple function and a ternary expression. We use console.log everywhere, so the examples run in Node or in a browser console.`
    ],
    sections: [
      {
        heading: `1. Converting to a string`,
        paragraphs: [
          `String conversion is the easiest of the three. Call String(value) and you get the text form of nearly anything. Numbers become their digits, booleans become "true" or "false", null becomes "null", undefined becomes "undefined", and a bigint loses its trailing n. The same conversion happens implicitly when you put a value inside a template literal or add it to a string.`,
          `Internally the language runs an operation called ToString on the value. For primitives the result is fixed by the rules above. For objects the engine first converts the object to a primitive (section 5 covers how), and then converts that primitive to text. Symbols are the one exception: String(Symbol('id')) works and gives "Symbol(id)", but implicit conversion with a plus sign throws a TypeError, because the language considers it a probable mistake.`,
          `String conversion never fails for primitives other than symbols, which makes it the safest of the three. The hazards are about what text you get, not whether you get any.`
        ],
        analogy: `Reading a number out loud. A cashier turns 250 into the words "two fifty" without caring whether it came from a price tag or a phone display. The spoken version is always available, but it loses the ability to be added up on a calculator.`,
        code: `const values = [250, true, null, undefined, 12n, -0];
for (const value of values) {
  console.log(String(value));
}`,
        output: `Six lines: 250, true, null, undefined, 12, 0. The negative zero prints as 0, and the bigint has no n.`,
        note: `Concatenating with an empty string (value + '') also converts to a string, but String(value) states your intention clearly.`,
        mistakes: [
          `Forgetting that String(null) is "null" and String(undefined) is "undefined". Showing these on a page is a classic bug when data is missing.`,
          `Adding a symbol to a string and getting TypeError: Cannot convert a Symbol value to a string.`
        ],
        subsections: [
          {
            heading: `1.1 String() versus toString()`,
            paragraphs: [
              `Most values have a toString method, and numbers accept a radix argument, which is handy for binary or hexadecimal output. The difference from String() is what happens with null and undefined. Calling a method on them throws, while String() handles them.`,
              `So String(value) is the right choice when the value might be missing, and value.toString() is fine when you know it exists and need the radix option.`
            ],
            analogy: `Two ways to ask a stranger their name. Asking directly (toString) fails if nobody is there. Asking the front desk (String) always gets an answer, even if it is "nobody".`,
            code: `const stock = 40;
console.log(stock.toString(), (255).toString(16), (5).toString(2));

const missing = null;
try {
  missing.toString();
} catch (error) {
  console.log(error.message);
}
console.log(String(missing));`,
            output: `First line: 40 ff 101. Then the error text: Cannot read properties of null (reading 'toString'). Last line: null.`,
            note: `Number literals need parentheses or a double dot before a method: (255).toString(16). Writing 255.toString(16) is a syntax error.`
          },
          {
            heading: `1.2 Arrays and objects as text`,
            paragraphs: [
              `Arrays turn into their items joined with commas, and each item is converted too. An empty array becomes an empty string, and an array containing a single null also becomes an empty string. Nested arrays flatten into the same comma list. A plain object becomes "[object Object]", which is useless for display.`,
              `When you need a real text form of structured data, use JSON.stringify. It writes keys and values in a format you can parse back later, which the default conversion cannot do.`
            ],
            analogy: `Describing a cart over the phone. Saying the items one after another works for a short list, but "a bag" tells the listener nothing about what is in the bag.`,
            code: `const marks = [78, 91, 64];
console.log(String(marks), marks + '');
console.log(String({ name: 'Asha' }));
console.log(JSON.stringify({ name: 'Asha', marks }));
console.log(JSON.stringify([String([]), String([null]), String([[1, 2], [3]])]));`,
            output: `78,91,64 78,91,64, then [object Object], then {"name":"Asha","marks":[78,91,64]}, then ["","","1,2,3"].`,
            note: `A page that prints [object Object] means an object reached a place where a string was expected. Find that place and format the fields you want.`
          }
        ]
      },
      {
        heading: `2. Converting to a number`,
        paragraphs: [
          `Numeric conversion is where the most surprises live, because it is the one you use on input. The function is Number(value), and the unary plus (+value) does the same thing in fewer characters. Both run the internal ToNumber operation, and the rules are worth knowing by heart.`,
          `For strings, the engine trims whitespace from both ends. If what remains is empty, the result is 0. If it is a valid numeric literal, you get that number, so "3.14", "-5", "1e3" and "0x1F" all work. Anything else gives NaN. For other types: true is 1, false is 0, null is 0, undefined is NaN, and an array or object is first converted to a primitive and then to a number.`,
          `The detail that causes trouble: empty or blank input becomes 0, not an error, and null becomes 0 while undefined becomes NaN. A form that sends an empty field is easy to mistake for a zero.`
        ],
        analogy: `A meter reader who is told to write a number for every house. If the dial is blank they write zero, if the dial is covered with a sheet they write "unreadable". The blank dial and the real zero look the same on the report, and that is the problem.`,
        code: `const inputs = ['42', '  7  ', '', '3.14', '12px', 'abc', true, false, null, undefined, [], [5], {}];
for (const input of inputs) {
  console.log(JSON.stringify(input) + ' -> ' + Number(input));
}`,
        output: `"42" -> 42, "  7  " -> 7, "" -> 0, "3.14" -> 3.14, "12px" -> NaN, "abc" -> NaN, true -> 1, false -> 0, null -> 0, undefined -> NaN, [] -> 0, [5] -> 5, {} -> NaN. Each on its own line.`,
        note: `Number("") being 0 is the single most common source of silent wrong totals. Check for blank input before converting.`,
        mistakes: [
          `Using Number on user text without checking for an empty string, so a blank field becomes a valid 0.`,
          `Comparing the result with NaN using ===. NaN is never equal to anything, even itself. Use Number.isNaN.`,
          `Assuming Number(null) and Number(undefined) behave the same. They give 0 and NaN.`
        ],
        subsections: [
          {
            heading: `2.1 The unary plus and arithmetic operators`,
            paragraphs: [
              `A plus sign in front of a single operand converts it to a number without changing its value. It is short and fast, and you will see it in a lot of existing code. Beginners find +value less readable than Number(value), so teams often prefer the function.`,
              `All arithmetic operators except binary plus convert both operands to numbers. So "12" - 1 is 11, "6" * "7" is 42 and "20" / "4" is 5. Only plus has a second meaning, which is the next section's subject.`
            ],
            analogy: `A cashier who only reads the digits off a tag. They ignore the quotation marks around it and work with the number inside.`,
            code: `const rawQty = '12';
console.log(+rawQty + 1, rawQty + 1, rawQty - 1, rawQty * '2');
console.log(+null, +undefined, +true, +'');`,
            output: `First line: 13 121 11 24. Second line: 0 NaN 1 0.`,
            note: `+rawQty + 1 reads as (+rawQty) + 1. The leading plus binds to the variable only.`
          },
          {
            heading: `2.2 parseInt and parseFloat`,
            paragraphs: [
              `Number() is strict: the whole string must be numeric. parseInt and parseFloat are lenient: they read from the left as long as characters fit and stop at the first one that does not. So parseInt("12px") is 12 while Number("12px") is NaN. That leniency is useful for values such as CSS lengths and a trap when you wanted to reject bad input.`,
              `parseInt takes an optional second argument, the radix, between 2 and 36. Always pass it for anything that is not obviously decimal. Also remember that parseInt first converts its argument to a string, so a very small number like 0.0000005 becomes the text "5e-7" and yields 5.`
            ],
            analogy: `Two proofreaders. The strict one rejects the whole page if a single typo appears. The lenient one reads until they hit trouble and reports what they managed to read so far.`,
            code: `console.log(parseInt('12px'), Number('12px'));
console.log(parseFloat('3.5kg'), parseFloat('.5'));
console.log(parseInt('0x1F'), parseInt('1F', 16), parseInt('101', 2));
console.log(parseInt('abc'), parseInt(''), parseInt('  42  '));
console.log(parseInt(0.0000005), parseInt('08'));`,
            output: `Five lines: "12 NaN", "3.5 0.5", "31 31 5", "NaN NaN 42", "5 8".`,
            note: `Never use parseInt to truncate a decimal. Math.trunc(x) says what you mean and has no string detour.`
          }
        ]
      },
      {
        heading: `3. Converting to a boolean`,
        paragraphs: [
          `Boolean conversion is the simplest set of rules, because there is a short list of values that give false and everything else gives true. The falsy values are false, 0, -0, 0n, the empty string, null, undefined and NaN. That is all of them. Every other value is truthy.`,
          `The engine applies this conversion every time you use a value in a condition: if, while, the ternary operator, the logical NOT, and the operands of && and ||. You rarely write Boolean(...) yourself, but the conversion is running constantly.`,
          `The surprise for newcomers is what is truthy. The string "0" is truthy. The string "false" is truthy. A string with only a space is truthy. An empty array and an empty object are truthy. The language looks at the type and the exact falsy list, not at what a human would call "empty".`
        ],
        analogy: `A door with a guest list that names only eight forbidden visitors. Anyone not on that short list walks in, including people who look empty-handed or suspicious.`,
        code: `const flags = [0, 1, -1, '', 'false', null, undefined, NaN, [], {}];
console.log(flags.map(Boolean));`,
        output: `[ false, true, true, false, true, false, false, false, true, true ]. The string "false" and the empty array and object all come out true.`,
        note: `If you want "does this array have items?", check array.length. If you want "is this object empty?", check Object.keys(object).length.`,
        mistakes: [
          `Treating the string "false" or "0" from a form or query string as false. Both are truthy. Compare against the exact text.`,
          `Testing if (quantity) when 0 is a valid quantity. Zero is falsy, so valid input gets rejected.`
        ],
        subsections: [
          {
            heading: `3.1 Double NOT and filter(Boolean)`,
            paragraphs: [
              `The double exclamation mark !!value converts to a boolean in two steps: the first ! converts and flips, the second flips back. It is a common idiom, though Boolean(value) says the same thing in words.`,
              `Passing Boolean itself as a callback to filter is a neat way to drop all falsy entries from an array. Be careful: it removes zeros and empty strings too, so only use it when those are really junk.`
            ],
            analogy: `A bouncer who works through a line of people and sends away anyone matching the forbidden list. The rest stay in the line in their original order.`,
            code: `const tags = ['sale', '', 'new', null, 'clearance', undefined, 0];
console.log(tags.filter(Boolean));
console.log(!!'text', !!0, !'');`,
            output: `[ 'sale', 'new', 'clearance' ], then true false true.`,
            note: `If 0 is a meaningful entry, filter with an explicit rule such as item != null instead of Boolean.`
          },
          {
            heading: `3.2 Wrapper objects and "0"`,
            paragraphs: [
              `new Boolean(false) creates an object, and every object is truthy, including this one. That is why you should avoid the new keyword with Boolean, Number and String. Calling them as plain functions returns primitives, which is what you want. Calling them with new returns an object wrapper, which compares and behaves differently.`,
              `The same family of confusion applies to the text "0". Boolean("0") is true because the string is not empty, while Number("0") is 0, which is falsy. Decide which meaning you want and convert in the right order.`
            ],
            analogy: `A sealed box containing a card that says "no". Because the box itself exists, anyone checking "is there something here?" says yes, even though the card inside says no.`,
            code: `const real = false;
const boxed = new Boolean(false);
console.log(typeof real, typeof boxed);
if (boxed) {
  console.log('boxed false is truthy');
}
console.log(Boolean(boxed), boxed.valueOf());
console.log(Boolean('0'), Boolean(' '), Number('0') ? 'yes' : 'no');`,
            output: `Four lines: "boolean object", "boxed false is truthy", "true false" and "true true no".`,
            note: `Linters flag new Boolean, new Number and new String for good reason. You almost never need them.`
          }
        ]
      },
      {
        heading: `4. Implicit conversion in operators and comparisons`,
        paragraphs: [
          `Implicit conversion means the engine converts operands for you based on the operator. The rules are consistent once you know them. Arithmetic operators except plus convert both sides to numbers. Plus checks first: if either side is a string (after objects are turned into primitives), it concatenates, otherwise it adds numbers. Comparison operators have their own rules: two strings compare character by character, anything else compares as numbers.`,
          `The equality operators split in two. Strict equality (===) never converts and requires the same type. Loose equality (==) converts according to a long table, so 0 == '' and '1' == 1 are true. The table has surprises such as null == undefined being true while null == 0 is false.`,
          `This is not randomness. The language has a small set of rules applied uniformly, and the confusing results come from combining those rules in code nobody should write. The practical advice is simple: convert explicitly at the boundary, then use === inside.`
        ],
        analogy: `A multilingual shop assistant who tries to be helpful. Hand them a price tag written as text and a quantity, and they quietly translate one into the other's format. Usually fine, occasionally the translation is not what you meant.`,
        code: `console.log(1 + '2');
console.log('9' - 4);
console.log('6' * '7');
console.log(true + 1);
console.log([] + {});
console.log(null + 1, undefined + 1);`,
        output: `Six lines: 12, 5, 42, 2, [object Object], and then "1 NaN".`,
        note: `Of all the operators, plus is the only one that can produce a string. Subtraction, multiplication and division always produce numbers.`,
        mistakes: [
          `Using plus on a value that came from an input field. '3' + 2 is '32'. Convert first.`,
          `Using == because "it works". It works until the data changes, and then 0 == '' and similar cases cause hard-to-trace bugs.`
        ],
        subsections: [
          {
            heading: `4.1 The two faces of plus`,
            paragraphs: [
              `Plus evaluates left to right. Once a string appears, everything after it is concatenated. So 1 + 2 + '3' is '33' (the first two add up to 3, then join), while '1' + 2 + 3 is '123' (the string appears first, so both numbers are appended as text).`,
              `Precedence matters too: multiplication binds tighter than plus, so 'Total: ' + 5 * 2 is "Total: 10". When a price and a quantity come from text, convert both before the sum.`
            ],
            analogy: `Stringing beads. As soon as a letter bead goes on the thread, every bead after it is treated as a letter, even if it carries a digit.`,
            code: `const price = 20;
const qty = '3';
console.log(price + qty);
console.log(price + Number(qty));
console.log(1 + 2 + '3', '1' + 2 + 3);
console.log('Total: ' + 5 * 2);`,
            output: `Four lines: 203, 23, "33 123", and "Total: 10".`,
            note: `A template literal converts every value to a string, so use it for messages, never for arithmetic.`
          },
          {
            heading: `4.2 Comparison and loose equality surprises`,
            paragraphs: [
              `When both sides of a comparison are strings, they are compared alphabetically by character code, so '10' > '9' is false, because the character 1 comes before 9. When one side is a number, the other becomes a number, so '10' > 9 is true. Sorting numbers stored as text with the default sort has the same issue.`,
              `Loose equality has a few well-known oddities. null == undefined is true, but neither is loosely equal to anything else. null >= 0 is true while null == 0 is false, because the relational operators convert null to 0 and the equality operator does not. [] == ![] is true through a chain of conversions that no one should write on purpose.`
            ],
            analogy: `Alphabetising invoice numbers on shelves. "10" sits before "9" because the shelf sorts by first character. Treat the labels as quantities instead and 10 is naturally greater than 9.`,
            code: `console.log('10' > '9', '10' > 9, 10 > '9');
console.log(0 == '', 0 == '0', '' == '0');
console.log(null == 0, null >= 0, null > 0);
console.log(NaN == NaN, undefined == null);
console.log(false == '0', false == [], [] == ![]);`,
            output: `Five lines: "false true true", "true true false", "false true false", "false true", "true true true".`,
            note: `A rule you can rely on: use === and !==, and write value == null only when you want to catch both null and undefined.`
          }
        ]
      },
      {
        heading: `5. How objects become primitives`,
        paragraphs: [
          `When an object meets an operator that needs a primitive, the engine runs an internal step called ToPrimitive. It passes a hint: "string" when the context wants text (String(), template literals, property keys), "number" when it wants a number (minus, multiplication, relational operators), or "default" when the operator is not sure (plus, ==).`,
          `The default procedure is straightforward. For hint "string", try toString() first and then valueOf(). For "number" and "default", try valueOf() first and then toString(). The first call that returns a primitive wins. A plain object's valueOf returns the object itself, which is not a primitive, so the engine falls back to toString, which gives "[object Object]". That is why {} + 1 produces text.`,
          `You can take control in two ways. Define toString and valueOf on your own objects, or define a method under the well-known symbol Symbol.toPrimitive, which receives the hint and overrides both. Built-in dates use this: a Date treats the default hint as "string", which is why date + 1 gives text while date - 0 gives a timestamp.`
        ],
        analogy: `A foreign visitor at the customs desk who is asked for a short ID. If there is a passport (valueOf) they show that, but if the officer wants a name for the form (string), they write it out from the card (toString). Different questions get different forms of the same person.`,
        code: `const invoice = {
  id: 'INV-9',
  amount: 1500,
  toString() { return 'Invoice ' + this.id; },
  valueOf() { return this.amount; }
};
console.log(String(invoice));
console.log(invoice + 1);
console.log(invoice * 2);
console.log('' + invoice);
console.log(invoice > 1000);`,
        output: `Five lines: Invoice INV-9, 1501, 3000, 1500, true. Plus and the empty-string concatenation use the default hint, so valueOf wins.`,
        note: `Defining both methods so they disagree, as this invoice does, is a teaching device. In real code make toString and valueOf agree or define only one.`,
        mistakes: [
          `Writing a toString that returns an object. It must return a primitive, otherwise the engine throws TypeError: Cannot convert object to primitive value.`,
          `Forgetting that valueOf is called for + and comparisons, so a numeric valueOf can make text concatenation print numbers.`
        ],
        subsections: [
          {
            heading: `5.1 When only toString exists`,
            paragraphs: [
              `The most common situation is one custom toString and no valueOf. The default valueOf returns the object itself, which fails the "is it a primitive?" check, so the engine moves on to toString. Printing, joining and concatenation all use your text.`,
              `This is why overriding toString on a class makes it display nicely inside strings and in Array.join. An object with neither method still prints as [object Object].`
            ],
            analogy: `A shop sign. The sign is not the shop, but whenever somebody needs a name for it, they read what is written on the sign.`,
            code: `const book = {
  title: 'Dune',
  toString() { return this.title; }
};
console.log('Reading ' + book);
console.log(book + '!');
console.log([book, book].join(' / '));

const plain = {};
console.log(plain + '', plain.valueOf() === plain);`,
            output: `Four lines: "Reading Dune", "Dune!", "Dune / Dune", and "[object Object] true".`,
            note: `console.log(book) in Node prints the object's structure, not the toString result. Conversion only runs when a string is needed.`
          },
          {
            heading: `5.2 Symbol.toPrimitive and the hint`,
            paragraphs: [
              `A method stored under Symbol.toPrimitive receives the hint as its only argument and must return a primitive. When present, it is used instead of toString and valueOf, so you can return a different value for each context in one place.`,
              `Printing the hint while experimenting is the quickest way to learn which operators use which hint. You will notice that template literals and String() use "string", math operators and comparisons use "number", and plus uses "default".`
            ],
            analogy: `A receptionist who answers the same caller differently depending on the question: text for a name tag, a number for a ticket count. One person, one method, several answers chosen by context.`,
            code: `const wallet = {
  balance: 250,
  [Symbol.toPrimitive](hint) {
    console.log('hint:', hint);
    return hint === 'string' ? 'Wallet(' + this.balance + ')' : this.balance;
  }
};
console.log(String(wallet));
console.log(wallet + 50);
console.log(wallet * 2);
console.log(wallet > 100);`,
            output: `Eight lines in pairs: "hint: string" then Wallet(250); "hint: default" then 300; "hint: number" then 500; "hint: number" then true.`,
            note: `Dates are the built-in example. new Date(0) + 1 concatenates text, while new Date(0) - 0 is the number 0 of milliseconds.`
          }
        ]
      }
    ],
    challenge: `Write toInt(value) that returns an integer when the value is a string holding a whole number (surrounding spaces allowed), and null for everything else, including empty text, decimals, text such as "12px" and non-string values. Test with ' 42 ', '4.5', '12px', '' and 7.`,
    solution: `function toInt(value) {
  if (typeof value !== 'string' || value.trim() === '') return null;
  const number = Number(value);
  return Number.isInteger(number) ? number : null;
}

console.log(toInt(' 42 '), toInt('4.5'), toInt('12px'), toInt(''), toInt(7));
// 42 null null null null`,
    miniProject: {
      title: `Signup form normaliser`,
      description: [
        `A signup form posts every field as text. The server needs a trimmed name, a numeric age, a real boolean for the newsletter checkbox, a budget typed with thousands separators, and null for an empty optional score.`,
        `The code below pulls together explicit string, number and boolean conversion, a guard for blank input, and a check that the result is the right type.`
      ],
      code: `const raw = { name: '  Kavya ', age: '29', newsletter: 'on', budget: '1,250', score: '' };

function toNumber(text) {
  const cleaned = String(text).replace(/,/g, '').trim();
  return cleaned === '' ? null : Number(cleaned);
}

const clean = {
  name: raw.name.trim(),
  age: toNumber(raw.age),
  newsletter: raw.newsletter === 'on',
  budget: toNumber(raw.budget),
  score: toNumber(raw.score)
};

console.log(clean);
console.log(typeof clean.age, clean.age + 1, Number.isNaN(toNumber('abc')));
console.log(JSON.stringify(clean));`,
      output: `{ name: 'Kavya', age: 29, newsletter: true, budget: 1250, score: null }
number 30 true
{"name":"Kavya","age":29,"newsletter":true,"budget":1250,"score":null}`
    },
    commonMistakes: [
      `Adding numbers that arrived as strings and getting concatenation, such as '3' + 2 giving '32'.`,
      `Passing a blank or whitespace-only string to Number and getting 0 instead of an error.`,
      `Treating the text "false" or "0" as a falsy value. Both are truthy strings.`,
      `Using parseInt on strict input, so 12px or 1.5.2 slips through as a valid number.`,
      `Using parseInt without a radix on values that might not be decimal.`,
      `Relying on == and tripping over 0 == '', null >= 0 or [] == ![].`,
      `Letting an object reach a string context and shipping [object Object] to the screen.`,
      `Calling new Boolean(false) and expecting a false value. The wrapper object is truthy.`
    ],
    bestPractices: [
      `Convert explicitly at the edge of your code, where data enters, and keep types stable after that.`,
      `Use Number() for strict conversion and parseFloat or parseInt only when partial reading is intended.`,
      `Check for empty or blank text before converting to a number.`,
      `Validate the result with Number.isNaN, Number.isFinite or Number.isInteger.`,
      `Use === and !== by default, and write == null only when you mean null or undefined.`,
      `Use JSON.stringify to turn structured data into text for logs and requests.`,
      `Avoid new String, new Number and new Boolean. The plain function calls are what you want.`,
      `If you define toString or valueOf on an object, make them agree with each other.`
    ],
    summary: [
      `Three target types exist for conversion: string, number and boolean. Each has fixed rules.`,
      `String() works on everything except that implicit conversion of a symbol throws.`,
      `Number() trims whitespace, turns empty text and null into 0, and gives NaN for non-numeric text and undefined.`,
      `parseInt and parseFloat read as far as they can, Number reads all or nothing.`,
      `Only eight values are falsy: false, 0, -0, 0n, empty string, null, undefined, NaN.`,
      `Plus concatenates as soon as either operand is a string. Every other arithmetic operator converts to numbers.`,
      `Comparing two strings is alphabetical, so '10' < '9'. Comparing a string with a number converts to numbers.`,
      `Objects become primitives through hint-based rules: string, number or default, using Symbol.toPrimitive, toString and valueOf.`
    ],
    reviewQuestions: [
      {
        question: `What is the difference between Number('12px') and parseInt('12px')?`,
        answer: `Number requires the entire string to be numeric, so it returns NaN. parseInt reads digits from the left and stops at the first invalid character, so it returns 12.`,
        code: `console.log(Number('12px'), parseInt('12px'));`
      },
      {
        question: `Why does '3' + 2 give '32' but '3' - 2 give 1?`,
        answer: `Plus concatenates if either operand is a string. Minus has no string meaning, so it converts both operands to numbers.`,
        code: `console.log('3' + 2, '3' - 2);`
      },
      {
        question: `List the falsy values in JavaScript.`,
        answer: `false, 0, -0, 0n, the empty string, null, undefined and NaN. Everything else is truthy, including "0", "false", [] and {}.`
      },
      {
        question: `What does Number(null) return and how does it differ from Number(undefined)?`,
        answer: `Number(null) is 0 and Number(undefined) is NaN. This asymmetry is part of the specification.`,
        code: `console.log(Number(null), Number(undefined));`
      },
      {
        question: `How does JavaScript convert an object to a primitive?`,
        answer: `It calls Symbol.toPrimitive if present. Otherwise, for hint string it tries toString then valueOf, and for number or default it tries valueOf then toString. The first primitive returned is used. If none returns a primitive, a TypeError is thrown.`
      }
    ],
    faq: [
      {
        question: `How do I convert a string to a number in JavaScript?`,
        answer: `Use Number(text) for strict conversion, or parseInt and parseFloat to read a leading number. Check blank input first, because Number('') is 0.`,
        code: `console.log(Number('42'), parseFloat('3.5kg'));`
      },
      {
        question: `Why is NaN returned when I convert text?`,
        answer: `The text is not a valid numeric literal. Examples are letters, text with units such as 12px, or undefined. Check the input or use a lenient parser if partial values are acceptable.`
      },
      {
        question: `What is the difference between == and === in JavaScript?`,
        answer: `=== compares without conversion and needs the same type. == converts types first using a fixed table, which creates surprises such as 0 == ''. Prefer ===.`,
        code: `console.log(0 == '', 0 === '');`
      },
      {
        question: `How do I convert a value to a boolean?`,
        answer: `Use Boolean(value) or !!value. Only eight falsy values give false. All others, including the string "false", give true.`
      }
    ],
    furtherReading: [
      { label: `MDN: Type coercion`, url: `https://developer.mozilla.org/en-US/docs/Glossary/Type_coercion` },
      { label: `MDN: Number()`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number` },
      { label: `MDN: parseInt()`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/parseInt` },
      { label: `MDN: Symbol.toPrimitive`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Symbol/toPrimitive` },
      { label: `ECMAScript: Type conversion`, url: `https://tc39.es/ecma262/` }
    ],
    related: [
      { label: `Data types`, path: `/javascript/v1/fundamentals/data-types` },
      { label: `Basic operators`, path: `/javascript/v1/fundamentals/basic-operators` },
      { label: `Comparisons`, path: `/javascript/v1/fundamentals/comparisons` },
      { label: `Object to primitive conversion`, path: `/javascript/v1/objects/primitive-conversion` }
    ]
  },
  operators: {
    title: `JavaScript Operators: Arithmetic, Precedence and Assignment`,
    subtitle: `Plus, minus and percent look simple, but the order they run in and the way they convert values decide whether your totals are right.`,
    metaTitle: `JavaScript Operators and Precedence Explained | Learnbyte`,
    metaDescription: `JavaScript operators explained: arithmetic, remainder, exponent, unary plus, increment, precedence, assignment shortcuts and the comma operator, with examples.`,
    keywords: [`javascript operators`, `operator precedence`, `remainder operator`, `increment decrement`, `exponentiation operator`, `assignment operators`, `comma operator`],
    level: `beginner`,
    readTime: 16,
    introduction: [
      `Every calculation in a program goes through an operator: a total price, a countdown, a page number, a time left on a parking ticket. JavaScript operators are the symbols and short words that take values and produce a new one. You already use plus and minus, but the details decide whether your results are right. Why does 80 + 90 + 70 / 3 give 193 and not 80? Why does a counter jump by two? What does the percent sign actually compute for negative numbers?`,
      `This lesson builds from the plain arithmetic operators to the ones that trip people up in real code: remainder, exponent, the unary plus, increment and decrement in their prefix and postfix forms, the rules of precedence and associativity, the family of modify-in-place assignment operators and, last, the rarely seen but occasionally useful comma operator.`,
      `You will also see how operators interact with the type conversions from the previous lesson, because plus has two meanings and the others have only one. By the end you should be able to read any expression and say, step by step, what the engine will evaluate first.`
    ],
    prerequisites: [
      `You should know the basic data types, especially numbers and strings, and how to declare variables with let and const. The data types lesson covers both.`,
      `It helps to have seen the type conversions lesson, because several examples here depend on how a string becomes a number.`
    ],
    sections: [
      {
        heading: `1. Arithmetic operators`,
        paragraphs: [
          `Start with vocabulary, because it saves confusion later. An operand is a value an operator works on. A unary operator has one operand (-x), and a binary operator has two (a + b). There is even a ternary operator with three, which belongs to the conditionals lesson. In 5 * 2, the star is the operator, and 5 and 2 are the operands.`,
          `The arithmetic set is addition (+), subtraction (-), multiplication (*), division (/), remainder (%) and exponentiation (**). With numbers they do what you expect, using 64-bit floating point internally. Division is real division, not integer division: 7 / 2 is 3.5. Dividing by zero does not throw. You get Infinity, -Infinity or, for 0 / 0, NaN.`,
          `Only plus has a second job. If either operand is a string, plus joins text. Every other arithmetic operator converts its operands to numbers first, so '7' - 3 is 4 while '7' + 3 is '73'. When a calculation gives a strange result, look for a string hiding among the operands.`
        ],
        analogy: `A kitchen scale and a measuring jug. Each tool does one measurement, and only a few of them accept more than one kind of ingredient. Plus is the one tool that also works as a label-maker if you hand it a word.`,
        code: `const itemsInCart = 7;
const unitPrice = 12.5;
console.log(itemsInCart + 3, itemsInCart - 10, itemsInCart * unitPrice, itemsInCart / 2);
console.log(10 / 3, 10 / 0, -10 / 0, 0 / 0);
console.log('7' + 3, '7' - 3);`,
        output: `Three lines: "10 -3 87.5 3.5", then "3.3333333333333335 Infinity -Infinity NaN", then "73 4".`,
        note: `JavaScript has no integer division operator. Use Math.floor(a / b) for positive numbers or Math.trunc(a / b) when negatives are possible.`,
        mistakes: [
          `Assuming 7 / 2 is 3 as in some other languages. It is 3.5.`,
          `Adding values from an input field without converting them first, so 7 + 3 becomes "73".`,
          `Expecting an error from division by zero. JavaScript returns Infinity and keeps going.`
        ],
        subsections: [
          {
            heading: `1.1 The remainder operator`,
            paragraphs: [
              `The percent sign gives what is left after dividing. 17 % 5 is 2 because five fits into 17 three times with 2 left over. It is the tool for clock arithmetic, odd and even tests, every-nth-item logic and wrapping around a fixed range.`,
              `Know two details. The result takes the sign of the left operand, so -17 % 5 is -2, and -7 % 2 is -1. That is why an odd check should be n % 2 !== 0 and not n % 2 === 1. And it works on decimals: 5.5 % 2 is 1.5. For a true mathematical modulo that stays positive, add the divisor and take the remainder again.`
            ],
            analogy: `Cutting 17 chocolates into bags of 5. You fill three bags and two chocolates stay on the table. The two on the table are the remainder.`,
            code: `const totalMinutes = 135;
console.log(Math.floor(totalMinutes / 60) + 'h ' + (totalMinutes % 60) + 'm');
console.log(17 % 5, -17 % 5, 17 % -5, 5.5 % 2);

const isOdd = n => n % 2 !== 0;
console.log(isOdd(7), isOdd(-7), -7 % 2);

const mod = (n, m) => ((n % m) + m) % m;
console.log(mod(-1, 7));`,
            output: `Four lines: "2h 15m", then "2 -2 2 1.5", then "true true -1", then 6 (the day before day 0 in a 7-day week).`,
            note: `n % 2 === 1 fails for negative odd numbers because the result is -1. Compare with !== 0.`
          },
          {
            heading: `1.2 Exponentiation`,
            paragraphs: [
              `The double star raises the left operand to the power of the right: 2 ** 10 is 1024. It accepts fractions (9 ** 0.5 is 3, a square root) and negative exponents (2 ** -1 is 0.5). It replaced Math.pow in everyday code and is the natural operator for compound growth.`,
              `Two syntax details are worth remembering. It is right-associative, so 2 ** 3 ** 2 means 2 ** (3 ** 2), which is 512. And a unary minus directly before the base is a SyntaxError (-2 ** 2), because the language refuses to guess whether you meant (-2) ** 2 or -(2 ** 2). You have to put parentheses to show your intent.`
            ],
            analogy: `Savings that grow a fixed percentage every year. Each year multiplies the previous total again, which is exactly what repeated exponent steps do.`,
            code: `console.log(2 ** 10, 9 ** 0.5, 2 ** -1);
console.log(2 ** 3 ** 2, (2 ** 3) ** 2);

const principal = 1000;
const rate = 0.05;
const years = 3;
console.log((principal * (1 + rate) ** years).toFixed(2));

console.log((-2) ** 2, -(2 ** 2));`,
            output: `Four lines: "1024 3 0.5", then "512 64", then 1157.63, then "4 -4".`,
            note: `Writing -2 ** 2 without parentheses gives SyntaxError: Unary operator used immediately before exponentiation expression.`
          }
        ]
      },
      {
        heading: `2. Unary operators, increment and decrement`,
        paragraphs: [
          `Unary operators work on a single operand. Unary minus flips the sign of a number. Unary plus converts its operand to a number and leaves the value alone, which makes +'42' a short way to parse text. Both are evaluated before any binary operator in the same expression, so -x ** 2 style surprises are mostly about this high priority.`,
          `The increment operator ++ adds one and the decrement operator -- subtracts one. Each can go before the variable (prefix) or after it (postfix). Both change the variable, so the operand must be something you can assign to: tickets++ is fine, 5++ is a SyntaxError. They are shorthand for tickets = tickets + 1, with one difference in what the whole expression evaluates to, which is the first subsection.`,
          `Internally, ++ and -- first convert their operand to a number, then add or subtract one. So incrementing the string '5' gives the number 6, and incrementing a non-numeric string gives NaN.`
        ],
        analogy: `A turnstile counter at the stadium gate. Each person pushing through adds one. The clicker does one thing and one thing only, and you read the new count off the display afterward.`,
        code: `let tickets = 5;
tickets++;
console.log(tickets);

tickets--;
tickets--;
console.log(tickets);

const delta = -tickets;
console.log(delta, -(-tickets));`,
        output: `Three lines: 6, then 4, then "-4 4".`,
        note: `Increment and decrement work on variables and properties, not on plain values. Writing (a + b)++ is a SyntaxError: Invalid left-hand side expression in postfix operation.`,
        mistakes: [
          `Trying to increment a constant, which throws TypeError: Assignment to constant variable.`,
          `Using ++ in the middle of larger expressions where the reader cannot tell which value is used.`
        ],
        subsections: [
          {
            heading: `2.1 Prefix and postfix`,
            paragraphs: [
              `Both forms add one to the variable. The difference is the value of the expression itself. Postfix (n++) returns the old value and then updates the variable. Prefix (++n) updates first and returns the new value. In a statement of its own the difference is invisible, which is why for loops use either form interchangeably.`,
              `The difference appears when you use the result. Handing out ticket numbers is a classic use of postfix: you give out the current number and move the counter. Combining several increments of one variable in a single expression is where readers get lost, so keep each increment on its own line.`
            ],
            analogy: `A deli counter with numbered tickets. Postfix is the clerk giving you ticket 10 and then flipping the dispenser to 11. Prefix is flipping the dispenser first and handing you 11.`,
            code: `let queueNumber = 10;
const served = queueNumber++;
console.log(served, queueNumber);

const next = ++queueNumber;
console.log(next, queueNumber);

let counter = 1;
console.log(counter++ + ++counter);`,
            output: `Three lines: "10 11", then "12 12", then 4. In the last line counter++ returns 1 and makes counter 2, then ++counter makes it 3, and 1 + 3 is 4.`,
            note: `If you catch yourself reasoning about the order of two increments in one expression, split it into separate statements.`
          },
          {
            heading: `2.2 Unary plus, unary minus and conversion`,
            paragraphs: [
              `Unary plus runs the same conversion as Number(). That gives 0 for an empty string, NaN for letters, 1 for true and a timestamp for a Date. Unary minus does the conversion and negates, which is why -null gives -0, a distinct zero that console.log prints with its sign.`,
              `Combining this with increment explains odd results: incrementing the text '5' gives the number 6, because ++ converts first, but incrementing the text 'a' gives NaN. If a value arrives as text, convert it deliberately before counting with it.`
            ],
            analogy: `A cash register that reads whatever is on the label and rings up a number. If the label is blank it rings up zero, and if it is gibberish it flashes an error.`,
            code: `console.log(+'42', +'', +'abc', +true, +[], +new Date(0));
console.log(-'5', -true, -null);

let rawCount = '5';
rawCount++;
console.log(rawCount, typeof rawCount);

let text = 'a';
text++;
console.log(text);`,
            output: `Four lines: "42 0 NaN 1 0 0", then "-5 -1 -0", then "6 number", then NaN.`,
            note: `The two zeros, 0 and -0, are equal under === but Object.is(0, -0) is false. It rarely matters, but it explains the odd output.`
          }
        ]
      },
      {
        heading: `3. Precedence and associativity`,
        paragraphs: [
          `When an expression has several operators, precedence decides which one runs first, and associativity breaks ties between operators of equal rank. You learned precedence in school: multiplication and division before addition and subtraction. JavaScript extends the idea to every operator in the language, which is why 2 + 3 * 4 is 14 and not 20.`,
          `The levels you need most, from highest to lowest, are: grouping parentheses, unary operators and increment, exponent, multiplication, division and remainder, addition and subtraction, comparison operators, equality, logical AND, logical OR, nullish coalescing, the ternary, assignment and finally comma. You do not need to memorise the whole table. You need to know the arithmetic part and remember that logical and assignment operators sit lower than the arithmetic ones.`,
          `Associativity says which side wins on a tie. Most binary operators are left-associative, so 10 - 4 - 3 is (10 - 4) - 3. Assignment and exponent are right-associative, so a = b = 0 assigns from the right. When a reader would need to stop and think about the order, add parentheses. They cost nothing at runtime.`
        ],
        analogy: `Traffic at a crossing with a priority sign. The signs decide who goes first, and for cars arriving at the same time with the same priority, the rule "give way to the right" decides. Parentheses are a traffic officer who overrides all of it.`,
        code: `console.log(2 + 3 * 4);
console.log((2 + 3) * 4);
console.log(10 - 4 - 3);
console.log(2 ** 3 ** 2);
console.log(20 / 5 * 2);
console.log(1 + 2 + '3' + 4 * 5);`,
        output: `Six lines: 14, 20, 3, 512, 8, and 3320. In the last one 1 + 2 is 3, joining '3' gives '33', and then 4 * 5 = 20 is appended as text.`,
        note: `Division and multiplication share a level, so 20 / 5 * 2 runs left to right and is 8, not 2.`,
        mistakes: [
          `Writing an average as a + b + c / 3. Only c is divided. Group the sum in parentheses.`,
          `Memorising the whole precedence table instead of adding parentheses where the meaning is not obvious.`
        ],
        subsections: [
          {
            heading: `3.1 Precedence in everyday formulas`,
            paragraphs: [
              `Most precedence bugs are not exotic. They are an average without parentheses, a comparison hidden inside an arithmetic line, or typeof used before a plus. typeof is a unary operator, so it runs before the plus, which turns typeof maths + 1 into the string "number" joined with 1.`,
              `Comparison binds looser than arithmetic, so 170 > 150 is computed after the sum. Logical operators sit below comparison. These defaults usually do what you wanted, and that is the reason programmers rarely think about them until one fails.`
            ],
            analogy: `A grading sheet where the teacher adds all marks and only then divides by the number of subjects. If you divide just the last mark before adding, the final grade is nonsense.`,
            code: `const maths = 80;
const physics = 90;
const chemistry = 70;

console.log(maths + physics + chemistry / 3);
console.log((maths + physics + chemistry) / 3);

const grade = maths > 75 && physics > 75 ? 'distinction' : 'pass';
console.log(grade);
console.log(maths + physics > 150);
console.log(typeof maths + 1);`,
            output: `Five lines: 193.33333333333334, then 80, then distinction, then true, then number1.`,
            note: `When a formula has more than two kinds of operator, wrapping each logical group in parentheses is the readable choice.`
          },
          {
            heading: `3.2 Associativity: left versus right`,
            paragraphs: [
              `Left-associative operators group from the left. Subtraction is the usual place this matters: 100 - 30 - 20 is 50, while 100 - (30 - 20) is 90. Right-associative operators group from the right. Assignment is the main one: stockA = stockB = 5 first sets stockB, and the result of that assignment is 5, which is then assigned to stockA.`,
              `Exponent is also right-associative, which matches mathematical convention: 2 ** 2 ** 3 is 2 ** 8 = 256. A statement like x = x++ + 1 trips people up because the increment happens first, then the assignment overwrites it. The variable ends up with 2 for an initial 1, not 3.`
            ],
            analogy: `Reading a sentence of nested boxes. Opening the outermost first or the innermost first gives different results, and associativity is the agreed rule on which end to start from.`,
            code: `let stockA;
let stockB;
let stockC;
stockA = stockB = stockC = 5;
console.log(stockA, stockB, stockC);

console.log(100 - 30 - 20, 100 - (30 - 20));
console.log(2 ** 2 ** 3, (2 ** 2) ** 3);

let x = 1;
x = x++ + 1;
console.log(x);`,
            output: `Four lines: "5 5 5", then "50 90", then "256 64", then 2.`,
            note: `Chained assignment is fine for plain values. With let a = b = 0 inside a function, b becomes an accidental global, or a ReferenceError in strict mode.`
          }
        ]
      },
      {
        heading: `4. Assignment and modify-in-place operators`,
        paragraphs: [
          `The single equals sign is an operator too, not just syntax. It evaluates its right side, stores the result in the left side and returns that same value. That return value is why chained assignment (a = b = 0) works, and why you can write an assignment inside a while condition.`,
          `Because updating a variable from its own value is so common, JavaScript has compound assignment operators: +=, -=, *=, /=, %= and **=. The line balance += 250 means balance = balance + 250, with the left side evaluated only once, which matters when the left side is something like items[index++].`,
          `Modern JavaScript adds three logical assignment operators: ||=, &&= and ??=. They assign only when a condition on the current value holds, and they short-circuit, meaning the right side is not even evaluated otherwise. They are a compact way to fill in defaults and update values conditionally.`
        ],
        analogy: `Editing a bank passbook line. Instead of writing the whole new balance each time, you note "add 250" or "subtract 100", and the passbook applies the change to the current balance.`,
        code: `let balance = 1000;
balance += 250;
balance -= 100;
balance *= 2;
console.log(balance);

balance /= 10;
balance %= 50;
balance **= 2;
console.log(balance);`,
        output: `Two lines: 2300, then 900. After the first four lines the balance is 2300. Dividing by 10 gives 230, remainder with 50 gives 30, and squaring gives 900.`,
        note: `balance += '50' on a numeric variable gives the string '115050'. Compound plus still has plus's text behaviour.`,
        mistakes: [
          `Writing balance =+ 100 by mistake. It parses as balance = +100 and overwrites the balance with 100.`,
          `Using compound assignment on a const variable, which throws TypeError: Assignment to constant variable.`
        ],
        subsections: [
          {
            heading: `4.1 Assignment is an expression`,
            paragraphs: [
              `Since an assignment returns the assigned value, it can sit inside a larger expression. The old idiom is a loop that reads and tests in one line: while ((chunk = next()) !== done). Always wrap the assignment in parentheses when you use it this way, so the reader knows you did not mean a comparison.`,
              `Use this sparingly. It is concise, but an assignment hidden in a condition is easy to misread as a typo, and many style guides flag it. A plain loop with the assignment on its own line is often clearer.`
            ],
            analogy: `A cashier who says the total out loud while ringing it up. The act of recording the total also produces a number the customer hears and can use right away.`,
            code: `let low;
let high;
low = high = 0;
console.log(low, high);

const replies = ['no', 'no', 'yes'];
let attempts = 0;
let lastReply;
while ((lastReply = replies[attempts++]) !== 'yes') {
  // keep asking
}
console.log(lastReply, attempts);

const settings = {};
const theme = (settings.theme = 'dark');
console.log(theme, settings);`,
            output: `Three lines: "0 0", then "yes 3", then "dark { theme: 'dark' }".`,
            note: `A condition like if (x = 5) assigns instead of comparing and is always truthy. Linters report it. Use === to compare.`
          },
          {
            heading: `4.2 Logical assignment: ||=, &&= and ??=`,
            paragraphs: [
              `x ||= y assigns y only if x is falsy. x &&= y assigns only if x is truthy. x ??= y assigns only if x is null or undefined. The last one is usually the right choice for defaults, because it leaves legitimate falsy values such as 0 and the empty string alone.`,
              `The difference is easiest to see with a volume setting of 0. Using ||= replaces the muted state with 50, which is a bug, while ??= keeps the 0. They require relatively recent runtimes, so check your browser targets, though Node 15 and later support them.`
            ],
            analogy: `Filling in a blank form. ||= fills any field that looks empty, including a deliberate zero. ??= fills only fields left completely blank, respecting an answer of zero.`,
            code: `const user = { name: 'Isha', nickname: '', visits: 0, plan: null };
user.nickname ||= 'guest';
user.visits ||= 1;
user.plan ??= 'free';
user.name &&= user.name.toUpperCase();
console.log(user);

const prefs = { volume: 0 };
prefs.volume ||= 50;
console.log(prefs.volume);
prefs.volume = 0;
prefs.volume ??= 50;
console.log(prefs.volume);`,
            output: `Three lines: "{ name: 'ISHA', nickname: 'guest', visits: 1, plan: 'free' }", then 50, then 0.`,
            note: `Wrong way: prefs.volume ||= 50 overrides a user who deliberately set volume to 0. Right way: ??=.`
          }
        ]
      },
      {
        heading: `5. The comma operator`,
        paragraphs: [
          `The comma operator evaluates each of its operands from left to right and returns the value of the last one. It has the lowest precedence of all, which is why you almost always need parentheses around it. In (1 + 2, 3 + 4), both sums are computed, the first result is thrown away, and the expression is 7.`,
          `You will rarely write it on purpose. The place it legitimately appears is in the update clause of a for loop, where you want to change two variables at once. It also shows up in minified code, where tools use it to squeeze several steps into one expression. Seeing it in ordinary application code is usually a sign someone wanted a semicolon.`,
          `Do not confuse the operator with the many other places that use a comma as punctuation: separating function arguments, array items, object properties and variable names in a declaration. Those are part of the syntax of each construct, not the comma operator, and they do not discard values.`
        ],
        analogy: `Doing two chores on one trip. You post a letter and then buy milk, but when somebody asks "what did you bring back?" the only answer is the milk. The letter's result is lost, because you said only the last thing counts.`,
        code: `const step = (1 + 2, 3 + 4);
console.log(step);

let a = 1;
let b = 2;
console.log((a++, b++, a + b));
console.log(a, b);`,
        output: `Three lines: 7, then 5, then "2 3". Both increments ran, and only a + b was returned.`,
        note: `Without parentheses, const step = 1 + 2, 3 + 4 fails with SyntaxError: Unexpected number, because the parser expects a new variable name after the comma.`,
        mistakes: [
          `Using the comma operator where a semicolon belongs, which hides the evaluation order from readers.`,
          `Forgetting the parentheses and having the comma parsed as a declaration separator.`
        ],
        subsections: [
          {
            heading: `5.1 Two counters in a for loop`,
            paragraphs: [
              `The one clean everyday use is a loop that moves two indices toward each other. The initialiser declares two variables with a comma in the let declaration, and the update clause uses the comma operator to change both. This is the pattern for palindromes, reversing and two-pointer algorithms.`,
              `A loop with two moving indices avoids a nested loop or an index calculation like length - 1 - i, and the condition makes the stopping rule visible in one line.`
            ],
            analogy: `Two people walking toward each other from opposite ends of a hallway. They take a step at the same moment, and they stop when they meet.`,
            code: `for (let left = 0, right = 4; left < right; left++, right--) {
  console.log(left, right);
}`,
            output: `Two lines: "0 4" and "1 3". The loop stops when left reaches 2 and right reaches 2.`,
            note: `The comma in let left = 0, right = 4 is a declaration list. The comma in left++, right-- is the operator.`
          },
          {
            heading: `5.2 Comma as punctuation versus operator`,
            paragraphs: [
              `Ordinary punctuation commas do not discard anything: Math.max(1, 5, 3) uses all three arguments and [1, 2, 3] keeps three items. Wrap values in parentheses and the comma becomes an operator, throwing away all but the last: (5, 10) is 10.`,
              `A typical accident is passing arguments with an extra pair of parentheses, as in Math.max((1, 5)), where the argument is just 5. A linter rule such as no-sequences exists to catch these. The operator is also handy in a throwaway debugging expression that logs and then returns a value.`
            ],
            analogy: `A shopping list versus a chain of instructions. A shopping list keeps every item. A chain of instructions only reports the result of the last step.`,
            code: `let width = 3;
let height = 4;
const picked = (width, height);
console.log(picked);

console.log(Math.max(1, 5, 3), Math.max((1, 5)));

const value = (console.log('log first'), 'value second');
console.log(value);`,
            output: `Four lines: 4, then "5 5", then "log first", then "value second".`,
            note: `Parentheses around a list of comma-separated values turn punctuation into the operator, and everything except the last item is discarded.`
          }
        ]
      }
    ],
    challenge: `Write formatDuration(totalSeconds) that returns a string in hh:mm:ss form using only division, remainder and padStart. Test with 3725, 59 and 86399.`,
    solution: `function formatDuration(totalSeconds) {
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return [hours, minutes, seconds].map(n => String(n).padStart(2, '0')).join(':');
}

console.log(formatDuration(3725), formatDuration(59), formatDuration(86399));
// 01:02:05 00:00:59 23:59:59`,
    miniProject: {
      title: `Parking fee calculator`,
      description: [
        `A car park charges 20 per hour for the first two hours and 35 per hour after that, with a partial hour billed as a full hour. Members get ten percent off. Tickets are numbered from a running counter.`,
        `The code uses subtraction, division, remainder, plain arithmetic with precedence, compound assignment, postfix increment and a logical assignment for a default option.`
      ],
      code: `const entry = 9 * 60 + 25;
const exit = 14 * 60 + 5;
const stay = exit - entry;
const hoursBilled = Math.ceil(stay / 60);

let fee = 0;
fee += Math.min(hoursBilled, 2) * 20;
fee += Math.max(hoursBilled - 2, 0) * 35;
console.log(Math.floor(stay / 60) + 'h ' + (stay % 60) + 'm', 'billed', hoursBilled);

let ticketNo = 100;
const issued = ticketNo++;
const memberDiscount = 0.1;
fee -= fee * memberDiscount;

const options = { receipt: undefined };
options.receipt ??= true;

console.log('Ticket', issued, 'next', ticketNo);
console.log('Fee', fee, options);`,
      output: `4h 40m billed 5
Ticket 100 next 101
Fee 130.5 { receipt: true }`
    },
    commonMistakes: [
      `Adding text and numbers without converting, so a total becomes a longer string.`,
      `Writing an average as a + b + c / 3 and dividing only the last term.`,
      `Using n % 2 === 1 to test for odd numbers and missing negative ones.`,
      `Expecting integer division from the slash. JavaScript gives decimals.`,
      `Writing -2 ** 2 and meeting a SyntaxError, or assuming it means (-2) ** 2.`,
      `Mixing prefix and postfix increments in one expression and losing track of the value used.`,
      `Using ||= for defaults when 0 or an empty string is a valid value, instead of ??=.`,
      `Typing =+ instead of += and silently overwriting the variable.`
    ],
    bestPractices: [
      `Convert text to numbers explicitly before doing arithmetic.`,
      `Add parentheses whenever an expression mixes more than two kinds of operator.`,
      `Keep increments and decrements as standalone statements.`,
      `Use the remainder operator with !== 0 for parity checks, and add the divisor for a positive modulo.`,
      `Prefer ??= for defaults and ||= only when every falsy value should be replaced.`,
      `Work in whole units, for example cents or minutes, to avoid floating point noise in totals.`,
      `Do not put assignments inside conditions unless the style of the project requires it, and wrap them in parentheses if so.`,
      `Reserve the comma operator for loop update clauses.`
    ],
    summary: [
      `Operators take operands. Unary ones take one, binary two. Only plus doubles as text concatenation.`,
      `Division always gives a decimal result. Dividing by zero gives Infinity or NaN, not an error.`,
      `The remainder keeps the sign of the left operand, so use !== 0 for odd tests.`,
      `Exponent is right-associative, and a unary minus before the base needs parentheses.`,
      `Prefix ++ returns the new value, postfix ++ returns the old one, and both convert their operand to a number.`,
      `Precedence puts multiplication before addition and puts comparison and logic after arithmetic. Parentheses override it.`,
      `Compound assignment updates a variable in place. Logical assignment does so conditionally and short-circuits.`,
      `The comma operator returns its last operand and has the lowest precedence of all.`
    ],
    reviewQuestions: [
      {
        question: `What does -7 % 2 return and why?`,
        answer: `It returns -1. The result of the remainder operator takes the sign of the left operand. To test for odd numbers use n % 2 !== 0.`,
        code: `console.log(-7 % 2);`
      },
      {
        question: `What is the difference between i++ and ++i?`,
        answer: `Both increase i by one. i++ evaluates to the old value, and ++i evaluates to the new one. On their own the difference does not show.`,
        code: `let i = 5;
console.log(i++, i);
console.log(++i, i);`
      },
      {
        question: `Why does 2 + 3 * 4 give 14?`,
        answer: `Multiplication has higher precedence than addition, so it runs first: 3 * 4 is 12, plus 2 gives 14. Parentheses change the order.`
      },
      {
        question: `What is the difference between ||= and ??=?`,
        answer: `||= assigns when the current value is falsy, including 0, empty string and false. ??= assigns only when it is null or undefined, so it preserves valid falsy values.`,
        code: `let count = 0;
count ||= 10;
let total = 0;
total ??= 10;
console.log(count, total);`
      },
      {
        question: `What does the comma operator do?`,
        answer: `It evaluates its operands left to right and returns the last one. It has the lowest precedence, so it normally needs parentheses. The common legitimate use is in a for loop update clause.`
      }
    ],
    faq: [
      {
        question: `What does the percent sign do in JavaScript?`,
        answer: `It is the remainder operator. 10 % 3 is 1. It is used for odd and even checks, wrapping indexes and splitting minutes into hours.`,
        code: `console.log(10 % 3);`
      },
      {
        question: `How do I do integer division in JavaScript?`,
        answer: `There is no dedicated operator. Divide and then use Math.floor for positive numbers or Math.trunc to cut toward zero.`,
        code: `console.log(Math.trunc(-7 / 2), Math.floor(-7 / 2));`
      },
      {
        question: `What is operator precedence in JavaScript?`,
        answer: `It is the rule that decides which operator in an expression runs first. Multiplication runs before addition, comparison before logic, and assignment near the end. Parentheses override it.`
      },
      {
        question: `Why does 0.1 + 0.2 not equal 0.3?`,
        answer: `Numbers are binary floating point, and neither value is stored exactly. The sum is 0.30000000000000004. Work in whole units or compare with a tolerance.`
      }
    ],
    furtherReading: [
      { label: `MDN: Expressions and operators`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Expressions_and_operators` },
      { label: `MDN: Operator precedence`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Operator_precedence` },
      { label: `MDN: Remainder operator`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Remainder` },
      { label: `MDN: Logical nullish assignment`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Nullish_coalescing_assignment` },
      { label: `ECMAScript specification: Operators`, url: `https://tc39.es/ecma262/` }
    ],
    related: [
      { label: `Type conversions`, path: `/javascript/v1/fundamentals/type-conversions` },
      { label: `Comparisons`, path: `/javascript/v1/fundamentals/comparisons` },
      { label: `Logical operators`, path: `/javascript/v1/fundamentals/logical-operators` },
      { label: `Nullish coalescing`, path: `/javascript/v1/fundamentals/nullish` }
    ]
  },
};
