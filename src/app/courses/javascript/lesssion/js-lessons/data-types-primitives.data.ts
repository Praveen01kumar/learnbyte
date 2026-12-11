import { JavaScriptLesson } from '../fundamentals-lesson/fundamentals-lesson.interface';

export const dataTypesPrimitivesLessons: Record<string, JavaScriptLesson> = {
  'primitives-data-types': {
    title: 'JavaScript Data Types: Numbers, Strings, Arrays, Collections, Dates and JSON',
    subtitle: 'A map of the built-in building blocks you will use in every program, and the order in which to learn them.',
    introduction: [
      'JavaScript data types are the raw material of every program you will write. A price on a checkout page, a username in a login form, a list of unread messages, a booking date, the JSON that comes back from a server: each one is a value of some type, and each type comes with its own tools and its own traps.',
      'The earlier fundamentals lessons showed you the seven primitive types and the difference between a value and a reference. This module goes one level deeper. Instead of asking what a number or a string is, it asks what you can actually do with them, where they surprise people, and how to pick the right container when one value is not enough.',
      'Think of this page as the table of contents with opinions. Read it once, skim the roadmap, then work through the lessons in order. Each one stands alone, but they build on each other more than you might expect.'
    ],
    sections: [
      {
        heading: '1. What this module covers',
        paragraphs: [
          'The module moves in three layers. First come the single values: numbers and strings, plus the surprising fact that primitives can have methods at all. Second come the containers: arrays, iterables, Map, Set, and their weak cousins. Third come the data-shaping tools you reach for when real information arrives: destructuring, Object.keys and friends, dates, and JSON.',
          'None of these topics is exotic. You will use most of them within the first hour of any real project. What separates a junior from a confident developer is knowing the edge cases: why 0.1 + 0.2 is not 0.3, why a string with an emoji has the wrong length, why sorting an array of numbers gives 1, 10, 2, why a Date in one timezone prints a different day in another.',
          'The code below is a tiny preview of how these pieces meet in one small program. Do not worry about understanding every call yet. Every method in it gets its own lesson.'
        ],
        analogy: 'Picture a kitchen. Numbers and strings are single ingredients, flour and salt. Arrays and Maps are the shelves and jars that hold many ingredients. Dates are the clock on the wall, and JSON is the labelled box you pack the finished meal into before shipping it to a customer.',
        code: 'const order = {\n  customer: "Meera",\n  items: [4.5, 12.25, 3.1],\n  placedAt: new Date(Date.UTC(2025, 2, 14, 9, 30))\n};\n\nconst total = order.items.reduce((sum, price) => sum + price, 0);\nconst label = order.customer.toUpperCase().padEnd(8, ".");\nconsole.log(label, total.toFixed(2));\nconsole.log(JSON.stringify({ customer: order.customer, total }));\nconsole.log(order.placedAt.toISOString());',
        output: 'It prints MEERA... 19.85, then {"customer":"Meera","total":19.85}, then 2025-03-14T09:30:00.000Z. Number, string, array, Date and JSON all appeared in nine lines.'
      },
      {
        heading: '2. The roadmap, lesson by lesson',
        paragraphs: [
          'The lessons run in a deliberate order. Methods of primitives comes first because it explains something that otherwise feels like magic: how a plain string can call toUpperCase when it is not an object. Numbers follows, since floating point arithmetic is the first real trap everyone hits, and Strings after it, because text handling is where Unicode and comparison bugs live.',
          'Arrays and Array methods come next. You will spend more time with these two lessons than any others, so they get the most room. Iterables bridges the gap between arrays and the other containers by explaining what for...of actually asks an object to do. Map and Set and WeakMap and WeakSet then show the collections that arrays and plain objects cannot replace.',
          'Object.keys, values and entries sits where objects meet arrays and collections. Destructuring gives you the compact syntax for pulling values out of both. Date and time is its own challenge, partly because the Date object is old and partly because time itself is awkward. JSON methods closes the module, because JSON is where all these types leave your program and come back in.'
        ],
        analogy: 'Treat the order like learning to cook. You learn to handle one ingredient first, then to store and organise them, then to plan the timing, and finally to package the result for someone else.',
        code: 'const roadmap = [\n  "Methods of primitives",\n  "Numbers",\n  "Strings",\n  "Arrays",\n  "Array methods",\n  "Iterables",\n  "Map and Set",\n  "WeakMap and WeakSet",\n  "Object.keys, values, entries",\n  "Destructuring",\n  "Date and time",\n  "JSON methods"\n];\nroadmap.forEach((title, index) => console.log(index + 1 + ". " + title));',
        output: 'It prints the twelve lesson titles numbered 1 to 12, one per line, starting with Methods of primitives and ending with JSON methods.'
      },
      {
        heading: '3. Why this module matters in real projects',
        paragraphs: [
          'Almost every bug report that starts with "the data looks wrong" ends in this module. A total that shows 19.849999999999998, a name that appears cut in half, a list that was sorted in place and broke another component, a date that is one day off for users in Sydney. All of these are data type behaviour, not logic mistakes.',
          'These topics also reappear in interviews. Questions like why 0.1 + 0.2 differs from 0.3, how to remove duplicates from an array, what the difference between a Map and an object is, or how to deep clone a structure are standard, because they check whether you understand what the language is doing underneath.',
          'Finally, they are the foundation for the frameworks you will pick up next. Angular templates, Express request bodies and database rows are all arrays of objects holding strings, numbers and dates. If you handle those confidently, framework code stops feeling mysterious.'
        ],
        analogy: 'A mechanic who understands how an engine works can diagnose a rattle by sound. A developer who understands data types can diagnose a wrong total by looking at the digits.',
        code: 'const subtotal = 0.1 + 0.2;\nconsole.log(subtotal);\nconsole.log(subtotal === 0.3);\nconsole.log(Math.abs(subtotal - 0.3) < Number.EPSILON);',
        output: 'It prints 0.30000000000000004, then false, then true. The last line compares with a tolerance, which is how you compare floating point results safely.',
        note: 'Almost every language that uses IEEE 754 doubles behaves identically here. This is not a JavaScript bug, but JavaScript is where many people first see it.'
      }
    ],
    challenge: 'Without running it first, predict what each of the four lines below prints, then run the code and compare. Write one sentence explaining any line that surprised you.',
    solution: 'console.log(typeof "42");        // string\nconsole.log(Number("42") + 1);   // 43\nconsole.log("42" + 1);           // 421\nconsole.log([..."aab"].length, new Set("aab").size); // 3 2\n// Lines two and three differ because plus joins text when either side is a string.',
    summary: [
      'Data types fall into single values and containers; this module covers both, then data shaping.',
      'Methods of primitives explains how plain strings and numbers can have methods without being objects.',
      'Numbers and Strings hold the two biggest sources of quiet bugs: floating point and Unicode.',
      'Pick a container by the question you ask most: by position (array), by membership (Set), by key (Map).',
      'Dates and JSON are where data crosses boundaries and loses or changes type.',
      'Print the type next to the value whenever a result looks slightly off.'
    ],
    reviewQuestions: [
      {
        question: 'Why does adding a number to a string from a form field give a surprising result?',
        answer: 'Form inputs always deliver strings. The plus operator concatenates when either operand is a string, so "3" + 5 becomes "35". Convert with Number() or parseInt first.',
        code: 'console.log("3" + 5);         // "35"\nconsole.log(Number("3") + 5); // 8'
      },
      {
        question: 'When would you choose a Set over an array?',
        answer: 'When uniqueness and fast membership checks matter more than position. Set.has is generally faster than scanning an array with includes for large collections, and a Set never holds duplicates.'
      },
      {
        question: 'Name two types whose values cannot survive a JSON round trip unchanged.',
        answer: 'Date becomes an ISO string, and undefined, functions and symbols are dropped from objects. Map and Set become empty objects unless converted manually. NaN and Infinity become null.',
        code: 'console.log(JSON.stringify({ a: NaN, b: undefined, c: () => 1 }));\n// {"a":null}'
      }
    ],
    metaTitle: 'JavaScript Data Types Overview | Learnbyte',
    metaDescription: 'Map of JavaScript data types: numbers, strings, arrays, Map and Set, destructuring, dates and JSON, with a lesson roadmap and real-world reasons to learn them.',
    keywords: ['javascript data types', 'javascript numbers and strings', 'javascript arrays', 'javascript map and set', 'javascript dates', 'javascript json'],
    level: 'beginner',
    readTime: 6,
    faq: [
      {
        question: 'How many data types does JavaScript have?',
        answer: 'Seven primitive types (string, number, bigint, boolean, undefined, symbol, null) plus object. Arrays, functions, dates, Maps and Sets are all objects.'
      },
      {
        question: 'Should I learn arrays or strings first?',
        answer: 'Strings and numbers first. Almost everything you do with arrays assumes you can already handle the single values stored inside them.'
      },
      {
        question: 'Is JavaScript statically or dynamically typed?',
        answer: 'Dynamically typed: the type belongs to the value, not the variable. TypeScript adds static checks on top, but the runtime behaviour described in this module stays the same.'
      }
    ],
    furtherReading: [
      { label: 'MDN: JavaScript data types and data structures', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Data_structures' },
      { label: 'MDN: Standard built-in objects', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects' },
      { label: 'ECMAScript specification: ECMAScript data types and values', url: 'https://tc39.es/ecma262/' }
    ],
    related: [
      { label: 'Methods of primitives', path: '/javascript/v1/primitives-data-types/primitives' },
      { label: 'Numbers', path: '/javascript/v1/primitives-data-types/numbers' },
      { label: 'Strings', path: '/javascript/v1/primitives-data-types/strings' },
      { label: 'Arrays', path: '/javascript/v1/primitives-data-types/arrays' }
    ]
  },
  'primitives': {
    title: 'Methods of Primitives in JavaScript: Wrapper Objects and Autoboxing',
    subtitle: 'How a plain string or number can call methods even though it is not an object, and why you should never build the object version yourself.',
    introduction: [
      'The methods of primitives in JavaScript look like a contradiction. You were told that strings and numbers are primitive values, not objects, and in the next breath you write "abc".toUpperCase() and it just works. If primitives have no properties, where does that method come from?',
      'The answer is a small piece of engine machinery called autoboxing. It explains why you can call methods on a string literal, why assigning a property to a string does nothing, why new String("x") is a trap, and why calling a method on null blows up with a TypeError. Once you see it, a whole group of odd-looking behaviours becomes predictable.',
      'This is the first lesson of the Data types module, and it is deliberately short on syntax. It is about the mental model that the Numbers and Strings lessons rely on.'
    ],
    sections: [
      {
        heading: '1. Primitives that behave like objects',
        paragraphs: [
          'A primitive is a value that is not an object and has no methods of its own. Strings, numbers, booleans, symbols and bigints are primitives. Even so, you can write name.length, price.toFixed(2) or flag.toString() and get an answer. From the outside it feels as if every primitive were secretly an object.',
          'It is not. The language lets you use dot notation on a primitive as a convenience, and borrows the methods from a matching built-in object type: String for strings, Number for numbers, Boolean for booleans, Symbol for symbols, BigInt for bigints. The primitive stays a primitive the whole time. Only the method lookup is borrowed.',
          'Syntax is simply value.method(args). You do not write any special code to trigger the borrowing. That is the whole point of the design: you get the convenience of methods without paying for a full object every time you create a string.'
        ],
        analogy: 'Think of a library desk with a shared stamp. Every book can be stamped, but the stamp lives on the desk, not inside each book. When you hand a book over, the librarian stamps it and gives it straight back.',
        code: 'const member = "ananya iyer";\nconst shout = member.toUpperCase();\nconsole.log(shout);\nconsole.log(member.length, member[0]);\nconsole.log(typeof member, typeof shout);',
        output: 'It prints ANANYA IYER, then 11 a, then string string. The original string is unchanged and both values are still primitives.',
        note: 'Strings are immutable. toUpperCase never changes member; it returns a brand new string.',
        mistakes: [
          'Calling a string method and ignoring the return value, such as member.toUpperCase(); on its own line. The original is untouched and the result is thrown away.',
          'Expecting number methods to change the number. price.toFixed(2) returns a string and leaves price as it was.'
        ],
        subsections: [
          {
            heading: '1.1 Methods on strings',
            paragraphs: [
              'Most of what you do with text goes through String.prototype: searching with includes and startsWith, cutting with slice, cleaning with trim, replacing with replaceAll. All of them are called directly on the string value.',
              'Because strings are immutable, you chain them. Each call returns a fresh string that the next call receives. That is why you will often see three or four methods in a row.'
            ],
            analogy: 'A label printer at a warehouse: you feed in a sticker, a new sticker with the corrected text comes out, and the original is never edited.',
            code: 'const isbn = "978-0-13-235088-4";\nconsole.log(isbn.replaceAll("-", ""));\nconsole.log(isbn.startsWith("978"), isbn.includes("235"));\nconsole.log(isbn.at(-1));',
            output: 'It prints 9780132350884, then true true, then 4. at(-1) counts from the end of the string.',
            note: 'A string method that returns a boolean or a number is also fine to use in an if condition without any wrapper.'
          },
          {
            heading: '1.2 Methods on numbers and booleans',
            paragraphs: [
              'Numbers have fewer methods, and the ones you will use most are toFixed, toString and toPrecision. Booleans have almost nothing beyond toString and valueOf. They exist mainly so the machinery is consistent.',
              'There is one syntax trap. A number literal followed by a dot is read as the start of a decimal, so 12.toString() is a SyntaxError. Wrap the literal in parentheses or use two dots.'
            ],
            analogy: 'A pocket calculator can display your result in decimal or hexadecimal, but the number itself did not change. Only the presentation did.',
            code: 'const fee = 7.5;\nconsole.log(fee.toFixed(2));\nconsole.log((255).toString(16));\nconsole.log((10).toString(2));\nconsole.log(true.toString());\n// Wrong way: 12.toString()  -> SyntaxError: Invalid or unexpected token',
            output: 'It prints 7.50, ff, 1010 and true. toFixed returns a string, not a number.',
            note: 'If you ever see 5..toString(), the first dot belongs to the number and the second starts the method call.'
          }
        ]
      },
      {
        heading: '2. How autoboxing works internally',
        paragraphs: [
          'When the engine sees a property access or method call on a primitive, it follows three conceptual steps. It creates a temporary wrapper object of the matching type, such as a String object holding your text. It looks up the property or runs the method on that wrapper. Then it throws the wrapper away. What you get back is whatever the method returned, usually another primitive.',
          'That is the whole trick, and it is called autoboxing. The word boxing comes from the idea of putting a primitive in a box that has methods, then unwrapping it again. The specification describes this with an abstract operation called ToObject, though you will never call it by name.',
          'Real engines are far smarter than the description suggests. V8, for example, does not allocate a real wrapper for every call to toUpperCase. It optimises away the box when it can prove nobody will observe it. The model is for your reasoning, not a description of memory.'
        ],
        analogy: 'Like a cashier who slips your single coin into a tray to count it, hands you the receipt, and puts the tray back under the counter. You never see the tray, and it is never yours.',
        diagram: 'token.toUpperCase()\n\n  "abc"  ->  [ String { "abc" } ]  ->  find toUpperCase on String.prototype\n                                          |\n                                          v\n  "ABC"  <-  box discarded  <-  method runs, returns primitive "ABC"',
        code: 'const token = "abc";\n// Conceptually what happens for token.toUpperCase():\nconst temp = new String(token);\nconst result = temp.toUpperCase();\nconsole.log(result, typeof result, typeof temp);\nconsole.log(Object.getPrototypeOf(token) === String.prototype);',
        output: 'It prints ABC string object, then true. The result of the method is a primitive string, while the manual wrapper is an object.',
        note: 'Writing new String yourself is only for illustration here. In real code you never need to.',
        mistakes: [
          'Believing that a string literal is an object because it has methods. typeof "abc" is "string", and that is accurate.',
          'Assuming the temporary wrapper lives on. It is gone before the next statement runs, which is why extra properties you set on it disappear.'
        ],
        subsections: [
          {
            heading: '2.1 The wrapper is temporary, so stored properties vanish',
            paragraphs: [
              'Because the wrapper is discarded straight after the access, assigning a new property to a primitive has no lasting effect. In sloppy mode the assignment is silently ignored. In strict mode, which includes every ES module and every class body, the engine throws a TypeError instead.',
              'This is a good example of strict mode being kind to you. A silently ignored assignment is exactly the type of bug that wastes an afternoon.'
            ],
            analogy: 'Writing a note on the tray the cashier used: it goes in the bin together with the tray, and the coin in your hand never saw it.',
            code: 'const cardNumber = "4111";\ncardNumber.verified = true;\nconsole.log(cardNumber.verified);\n\nfunction strictAttempt() {\n  "use strict";\n  try {\n    cardNumber.verified = true;\n  } catch (error) {\n    console.log(error.name + ": " + error.message);\n  }\n}\nstrictAttempt();',
            output: 'The first line prints undefined. The strict version prints TypeError: Cannot create property \'verified\' on string \'4111\'.',
            note: 'If you need to attach data to a value, put the string inside a real object: { number: "4111", verified: true }.'
          },
          {
            heading: '2.2 What this is inside a method on a primitive',
            paragraphs: [
              'Methods that are borrowed from String.prototype run with this set to the value you called them on. In strict mode functions, this is the primitive itself. In sloppy mode functions, the engine boxes it, so this is a String object instead.',
              'You only notice this when you extend the built-in prototypes, which is rarely a good idea in production code. It is still a handy experiment because it lets you see the boxed object for yourself.'
            ],
            analogy: 'The same book handed over the desk looks like a plain book to a careful librarian, but a hurried one hands it back inside a plastic sleeve. The strict function is the careful librarian.',
            code: 'function sloppyKind() { return typeof this; }\nfunction strictKind() { "use strict"; return typeof this; }\n\nString.prototype.sloppyKind = sloppyKind;\nString.prototype.strictKind = strictKind;\n\nconsole.log("hello".sloppyKind());\nconsole.log("hello".strictKind());',
            output: 'It prints object for the sloppy function and string for the strict one. That is autoboxing, observed directly.',
            note: 'Do not add methods to String.prototype in shared code. Another library may add the same name and one of you will lose.'
          }
        ]
      },
      {
        heading: '3. new String, new Number and new Boolean: the object trap',
        paragraphs: [
          'The wrapper constructors can be called with new, and they will give you a real, long-lived wrapper object. This almost never helps. A String object is an object, so typeof says "object", strict equality compares by reference, and in conditions it is always truthy.',
          'The same constructors are perfectly fine without new. Called as plain functions, String(value), Number(value) and Boolean(value) perform type conversion and return primitives. That form is common and useful. The one with new is the one to avoid.',
          'There is a historical reason both exist. Early JavaScript wanted a way to create wrapper objects explicitly, and the feature stuck around for compatibility. Modern style guides, and most linters, flag the new form.'
        ],
        analogy: 'Compare handing the librarian a loose coin with handing over a coin sealed in a plastic case. The sealed one looks the same on the outside but will not match any slot built for loose coins.',
        code: 'const primitive = "book";\nconst boxed = new String("book");\nconsole.log(typeof primitive, typeof boxed);\nconsole.log(primitive === boxed, primitive == boxed);\nconsole.log(boxed === new String("book"));\nconsole.log(boxed.valueOf() === primitive);',
        output: 'It prints string object, then false true, then false, then true. Loose equality unwraps the object, strict equality refuses to.',
        note: 'Rule of thumb: String(x) is fine, new String(x) is a bug waiting for a deadline.',
        mistakes: [
          'Using new Boolean(false) in an if. The object is truthy, so the branch runs.',
          'Comparing a boxed value with === and wondering why a switch statement never matches.',
          'Storing boxed strings as object keys or Map keys and failing to find them later, since each boxed value is a distinct object.'
        ],
        subsections: [
          {
            heading: '3.1 Calling the constructors as conversion functions',
            paragraphs: [
              'String, Number and Boolean without new are the plain, readable way to convert. They return primitives and follow the specification conversion rules exactly. Number("12px") gives NaN, Number("") gives 0, and Boolean("0") gives true because it is a non-empty string.',
              'Be explicit with these in code that reads user input. A deliberate Number(input) tells the next reader that conversion happens here on purpose.'
            ],
            analogy: 'Converting currency at a bureau gives you banknotes, not a certificate that says "this is worth 20 euros". The conversion functions give you real values.',
            code: 'console.log(String(404), typeof String(404));\nconsole.log(Number("12.5"), Number("12px"), Number(""));\nconsole.log(Boolean(""), Boolean("0"), Boolean(0));',
            output: 'It prints 404 string, then 12.5 NaN 0, then false true false.',
            note: 'Number("") is 0, not NaN. Empty input fields that pass through Number silently become zero.'
          },
          {
            heading: '3.2 The truthy Boolean object',
            paragraphs: [
              'Every object is truthy, no matter what it wraps. A Boolean object that holds false is therefore truthy, which defeats its entire purpose. This is the classic demonstration of why wrapper objects are dangerous.',
              'The fix is not to use new Boolean at all. If you already have one, call valueOf to get the primitive back.'
            ],
            analogy: 'A sealed envelope labelled "no" is still an envelope. If the rule is "open the door when an envelope arrives", the door opens.',
            code: 'const maintenanceMode = new Boolean(false);\nif (maintenanceMode) {\n  console.log("runs anyway");\n}\nconsole.log(Boolean(false), maintenanceMode.valueOf());',
            output: 'It prints runs anyway, then false false. The envelope is truthy; what is inside it is not.',
            note: 'You can unwrap any boxed primitive with valueOf().'
          }
        ]
      },
      {
        heading: '4. null and undefined have no methods',
        paragraphs: [
          'Two primitives are left out of the autoboxing scheme entirely: null and undefined. There is no Null or Undefined wrapper type to borrow from, so any attempt to read a property from them throws a TypeError. This is the single most common runtime error in JavaScript.',
          'The error message names the property you tried to read, which helps. In Node 20 you will see Cannot read properties of undefined (reading \'toUpperCase\'). Older Node versions and some browsers use different wording, such as Cannot read property \'toUpperCase\' of undefined, but the cause is the same.',
          'The real fix is rarely a try/catch. It is working out why the value is missing, then deciding whether to supply a default, skip the call, or report an error to the caller.'
        ],
        analogy: 'Asking an empty chair for its name. There is nobody there to answer, so the question itself is the problem.',
        code: 'function describe(value) {\n  try {\n    return value.toUpperCase();\n  } catch (error) {\n    return error.message;\n  }\n}\nconsole.log(describe("ok"));\nconsole.log(describe(undefined));\nconsole.log(describe(null));',
        output: 'It prints OK, then Cannot read properties of undefined (reading \'toUpperCase\'), then Cannot read properties of null (reading \'toUpperCase\').',
        note: 'Reading a property of null or undefined throws. Reading a missing property of a real value, like "abc".missing, just gives undefined.',
        mistakes: [
          'Wrapping everything in try/catch instead of finding why a value is missing.',
          'Using || to supply defaults when 0 or an empty string are valid values. Prefer ?? so only null and undefined trigger the fallback.'
        ],
        subsections: [
          {
            heading: '4.1 Guarding with optional chaining',
            paragraphs: [
              'The optional chaining operator ?. stops the whole expression and returns undefined when the left side is null or undefined. It works for property reads, method calls and indexing.',
              'It is a good fit when absence is expected, such as an optional nickname field. It is a poor fit when absence signals a bug, because it hides the problem instead of surfacing it.'
            ],
            analogy: 'A courier who is told to deliver to an address, finds no house, and leaves a note instead of crashing the van.',
            code: 'const profile = { name: "Rohan", nickname: undefined };\nconsole.log(profile.nickname?.trim());\nconsole.log(profile.alias?.trim());\nconsole.log(profile.name?.trim().length);',
            output: 'It prints undefined, undefined and 5. Neither the missing property nor the undefined value caused an error.',
            note: 'Optional chaining only guards the part immediately before ?. If something later in the chain can also be undefined, add another ?.'
          },
          {
            heading: '4.2 Supplying defaults with nullish coalescing',
            paragraphs: [
              'The ?? operator returns its right side only when the left side is null or undefined. It differs from || because it leaves valid falsy values alone: 0, an empty string and false all pass through.',
              'Combined with ?. it gives you a compact way to say "use this if present, otherwise that". It is common in code that reads from APIs and configuration.'
            ],
            analogy: 'A shop that only substitutes the default shelf label when the label is truly missing, not when someone deliberately left it blank.',
            code: 'const books = [{ title: "Tide Tables" }, { title: "" }];\nconst first = books.find((book) => book.title === "Tide Tables");\nconst missing = books.find((book) => book.title === "Atlas");\nconsole.log(first?.title ?? "not found");\nconsole.log(missing?.title ?? "not found");\nconsole.log(books[1].title ?? "untitled", books[1].title || "untitled");',
            output: 'It prints Tide Tables, then not found, then one line that starts with the empty string kept by ?? and ends with untitled, the default chosen by ||.',
            note: 'console.log prints an empty string as nothing at all, which is why the last line looks like it starts with a space.'
          }
        ]
      },
      {
        heading: '5. Symbols, BigInts and what lives under the hood',
        paragraphs: [
          'Strings, numbers and booleans are not alone. Symbol and BigInt primitives also have wrapper types, and so they get methods and properties through the same boxing mechanism. A symbol has a description property and a toString method. A bigint has toString and toLocaleString.',
          'You can look at the wrappers directly through the global functions Object(value) and, for reading the internal type tag, Object.prototype.toString.call(value). That second one is a classic trick for reliable type detection and appears in older code and libraries.',
          'On performance: do not worry about the boxing itself. Modern engines optimise it away on hot paths. The thing to watch is creating wrapper objects by hand, since those are real allocations that also break strict equality.'
        ],
        analogy: 'Every item in a shop has a different kind of barcode sleeve, but the scanner at the till (the engine) knows how to read all of them.',
        code: 'const ticketId = Symbol("ticket");\nconsole.log(ticketId.description, ticketId.toString());\nconst bigNumber = 2n ** 70n;\nconsole.log(bigNumber.toString());\nconsole.log(bigNumber.toLocaleString("en-US"));',
        output: 'It prints ticket Symbol(ticket), then 1180591620717411303424, then 1,180,591,620,717,411,303,424.',
        note: 'Symbols cannot be implicitly converted to strings. "id: " + ticketId throws TypeError: Cannot convert a Symbol value to a string.',
        mistakes: [
          'Mixing bigint and number in arithmetic: 2n + 1 throws TypeError: Cannot mix BigInt and other types, use explicit conversions.',
          'Using Object.prototype.toString for everything. It is a diagnostic tool, not a replacement for typeof and Array.isArray in everyday code.'
        ],
        subsections: [
          {
            heading: '5.1 Symbol and the no-implicit-conversion rule',
            paragraphs: [
              'Symbols are unique identifiers. Two symbols made from the same description are still different. They exist so libraries can add hidden keys to objects without ever clashing with a key you chose.',
              'The engine refuses to turn a symbol into a string implicitly, because a silent conversion would throw away exactly the uniqueness symbols are for. You must ask for the description or call toString on purpose.'
            ],
            analogy: 'Two cloakroom tokens that both say "42" in the same handwriting are still different tokens, and the attendant will not accept one for the other.',
            code: 'const first = Symbol("seat");\nconst second = Symbol("seat");\nconsole.log(first === second);\ntry {\n  console.log("id: " + first);\n} catch (error) {\n  console.log(error.message);\n}\nconsole.log("id: " + first.description);',
            output: 'It prints false, then Cannot convert a Symbol value to a string, then id: seat.',
            note: 'Use .description when you need the label, and keep the symbol itself for lookups.'
          },
          {
            heading: '5.2 Peeking at wrappers with Object()',
            paragraphs: [
              'Calling Object(value) on a primitive returns the matching wrapper object. It is the explicit equivalent of what autoboxing does behind the scenes. It is useful for demos and for understanding library internals, not for application code.',
              'Object.prototype.toString.call reads the hidden type tag and returns strings like [object Number] or [object Null]. It can tell a null apart from an object, which typeof cannot.'
            ],
            analogy: 'Opening the cashier tray after hours to see what the counting system looks like when nobody is watching.',
            code: 'const boxed = Object(42);\nconsole.log(typeof boxed, boxed instanceof Number, boxed + 1);\nconsole.log(Object.prototype.toString.call(42));\nconsole.log(Object.prototype.toString.call(null));\nconsole.log(Object.prototype.toString.call([]));',
            output: 'It prints object true 43, then [object Number], then [object Null], then [object Array]. The boxed number still adds like a number because valueOf is called automatically.',
            note: 'For null checks, value === null is clearer than anything involving toString.'
          }
        ]
      }
    ],
    challenge: 'Write a function safeLength(value) that returns the length of a string and 0 when the value is null or undefined. Do not use try/catch or if statements. Test it with "abc", null, undefined and the number 42.',
    solution: 'const safeLength = (value) => value?.length ?? 0;\n\nconsole.log(safeLength("abc"));     // 3\nconsole.log(safeLength(null));      // 0\nconsole.log(safeLength(undefined)); // 0\nconsole.log(safeLength(42));        // 0 (numbers have no length)',
    miniProject: {
      title: 'Library desk: tidy member names and prove the type',
      description: [
        'A library desk receives member names typed by hand. Some have extra spaces, some are in the wrong case, and one record is missing entirely.',
        'Write a formatter that cleans a name using string methods on primitives, copes with null input, and then shows why new String is the wrong way to store the result.'
      ],
      code: 'const members = [" meera nair ", "DEV   patel", null, "li wei"];\n\nfunction formatMember(raw) {\n  const name = raw?.trim().replace(/\\s+/g, " ");\n  if (!name) return "(unknown member)";\n  return name\n    .split(" ")\n    .map((part) => part[0].toUpperCase() + part.slice(1).toLowerCase())\n    .join(" ");\n}\n\nmembers.forEach((entry) => console.log(formatMember(entry)));\n\nconst clean = formatMember(members[0]);\nconst boxed = new String(clean);\nconsole.log(clean === boxed, clean === boxed.valueOf());\nconsole.log(typeof clean, typeof boxed);',
      output: 'It prints Meera Nair, Dev Patel, (unknown member), Li Wei on four lines, then false true, then string object. The boxed copy fails strict equality until it is unwrapped.'
    },
    summary: [
      'Primitives have no methods or properties; the engine borrows them from the matching wrapper type on every call.',
      'Autoboxing creates a temporary wrapper, runs the method and discards the wrapper, which is why a property you assign to a string disappears.',
      'Strict mode turns that silent loss into a TypeError, which is one more reason to use modules and classes.',
      'String(x), Number(x) and Boolean(x) without new are plain conversions. With new they create objects you almost never want.',
      'null and undefined have no wrapper, so any property access throws. Use ?. and ?? to handle expected absence.',
      'Symbols refuse implicit string conversion and bigints refuse implicit mixing with numbers; both are deliberate safety rules.',
      'typeof, Array.isArray and === null are the everyday checks; Object.prototype.toString is a diagnostic extra.'
    ],
    reviewQuestions: [
      {
        question: 'Why can you call "abc".toUpperCase() if strings are primitives?',
        answer: 'The engine temporarily wraps the primitive in a String object, looks up the method on String.prototype, runs it, and discards the wrapper. The original value remains a primitive the whole time.',
        code: 'console.log(typeof "abc");              // string\nconsole.log("abc".toUpperCase());       // ABC'
      },
      {
        question: 'What is the difference between String(5) and new String(5)?',
        answer: 'String(5) is a conversion that returns the primitive "5". new String(5) creates a wrapper object, so typeof is "object", === comparison with a primitive is false, and in a condition it is always truthy.',
        code: 'console.log(typeof String(5), typeof new String(5));\n// string object'
      },
      {
        question: 'Why does assigning a property to a string do nothing?',
        answer: 'The property is set on a temporary wrapper that is thrown away immediately. In sloppy mode the assignment is silently ignored; in strict mode it throws a TypeError.'
      },
      {
        question: 'Which primitives cannot be autoboxed, and what happens if you access a property on them?',
        answer: 'null and undefined. Accessing any property throws a TypeError such as Cannot read properties of undefined (reading \'name\').'
      }
    ],
    commonMistakes: [
      'Using new String, new Number or new Boolean to create values. The result is an object that breaks ===, typeof and truthiness checks.',
      'Assigning custom properties to strings or numbers and expecting them to stick.',
      'Ignoring the return value of a string method, since strings are immutable and the original never changes.',
      'Writing 5.toString() instead of (5).toString() or 5..toString().',
      'Using || for defaults when 0, false or an empty string are legitimate values.',
      'Calling methods on a value that can be null or undefined without checking where it came from.',
      'Mixing bigint and number in one expression and getting a TypeError.',
      'Extending String.prototype in shared code and colliding with other libraries.'
    ],
    bestPractices: [
      'Use primitives for plain values and call methods on them directly; never box them by hand.',
      'Use String(), Number() and Boolean() without new when you want an explicit conversion.',
      'Run your code in strict mode (modules, classes, or a "use strict" directive) so wrapper-property mistakes become visible errors.',
      'Use optional chaining for fields that are legitimately optional and let required fields fail loudly.',
      'Prefer ?? over || when 0, false or "" are meaningful values.',
      'Do not modify built-in prototypes in application code.',
      'Use typeof, Array.isArray and === null for checks. Reserve Object.prototype.toString for rare diagnostic cases.'
    ],
    prerequisites: [
      'You should know the seven primitive types and the difference between a primitive and an object from the Data types fundamentals lesson.',
      'You should be comfortable calling functions and reading console.log output.',
      'Basic familiarity with strict mode helps but is not required; the lesson explains what you need.'
    ],
    metaTitle: 'Methods of Primitives in JavaScript | Learnbyte',
    metaDescription: 'Learn methods of primitives in JavaScript: how autoboxing wrappers let strings call methods, why new String is a trap, and how null and undefined fail.',
    keywords: ['javascript primitives', 'methods of primitives', 'javascript autoboxing', 'javascript wrapper objects', 'new String javascript', 'javascript null undefined error'],
    level: 'beginner',
    readTime: 17,
    faq: [
      {
        question: 'Are strings objects in JavaScript?',
        answer: 'No. A string literal is a primitive. JavaScript wraps it in a temporary String object when you call a method or read a property, then discards the wrapper.'
      },
      {
        question: 'Should I ever use new String() or new Number()?',
        answer: 'Practically never. They create objects that fail strict equality and behave as truthy even when wrapping an empty string, zero or false. Use String(), Number() and Boolean() without new if you need conversion.',
        code: 'console.log(new String("a") === "a"); // false\nconsole.log(String("a") === "a");     // true'
      },
      {
        question: 'Why do I get "Cannot read properties of undefined" in JavaScript?',
        answer: 'You tried to access a property or method on a value that is undefined (or null). Find where the value should have been set, then fix the source or guard with ?. and ??.'
      },
      {
        question: 'Does autoboxing hurt performance?',
        answer: 'Not in practice. Modern engines avoid allocating the wrapper in most cases. Creating wrappers by hand with new String is the real cost, and it also introduces bugs.'
      }
    ],
    furtherReading: [
      { label: 'MDN: String', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String' },
      { label: 'MDN: Optional chaining (?.)', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Optional_chaining' },
      { label: 'MDN: Nullish coalescing operator (??)', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Nullish_coalescing' },
      { label: 'ECMAScript specification', url: 'https://tc39.es/ecma262/' }
    ],
    related: [
      { label: 'Data types overview', path: '/javascript/v1/primitives-data-types' },
      { label: 'Numbers', path: '/javascript/v1/primitives-data-types/numbers' },
      { label: 'Strings', path: '/javascript/v1/primitives-data-types/strings' },
      { label: 'Variables', path: '/javascript/v1/fundamentals/variables' }
    ]
  },
  'numbers': {
    title: 'JavaScript Numbers: Floating Point, Rounding, NaN, BigInt and Formatting',
    subtitle: 'Why 0.1 + 0.2 is not 0.3, how to round and parse safely, and what to reach for when a plain number is not enough.',
    introduction: [
      'JavaScript numbers look simple until a shopping cart total comes out as 44.800000000000004 or a user ID loses its last digit. Both problems have the same root: every ordinary number in the language is a 64-bit floating point value, and that format has rules most beginners never hear about.',
      'This lesson walks through JavaScript numbers from the literals you type to the bits the engine stores. You will see why decimal fractions are approximate, how to round and compare them without surprises, how to turn user text into numbers with parseInt, parseFloat and Number, and when to switch to BigInt or Intl.NumberFormat.',
      'Everything here is aimed at code you will actually write: prices, quantities, scores, measurements and IDs. By the end you should be able to predict what a numeric expression prints before you run it.'
    ],
    sections: [
      {
        heading: '1. One number type for everything',
        paragraphs: [
          'JavaScript has a single numeric type for ordinary values. Whole numbers, decimals, negative numbers and huge numbers are all Number. There is no separate int or float. typeof 1 and typeof 1.5 both return "number", and 1 === 1.0 is true because they are the same value written two ways.',
          'You can write numbers in several forms. Decimal is the default. Prefix 0x for hexadecimal, 0b for binary and 0o for octal. Exponent notation such as 5e-7 means 5 times ten to the power of minus seven. Since ES2021 you can drop underscores into long literals, like 1_250_000, as visual separators. The underscores vanish when the value is parsed.',
          'Under the surface every Number is stored as a 64-bit double in the IEEE 754 format. Most of the quirks later in this lesson are consequences of that one decision.'
        ],
        analogy: 'Imagine a shop whose only scale weighs everything, from a single grain of rice to a sack of cement, in the same way. It is handy, but the display has only so many digits.',
        code: 'const population = 1_250_000;\nconst hex = 0xff;\nconst bin = 0b1010;\nconst oct = 0o17;\nconst tiny = 5e-7;\nconst big = 3e8;\nconsole.log(population, hex, bin, oct, tiny, big);\nconsole.log(typeof 1, typeof 1.5, 1 === 1.0);',
        output: 'It prints 1250000 255 10 15 5e-7 300000000, then number number true.',
        note: 'Numeric separators are only a typing aid. Number("1_000") is NaN, because the underscore is not allowed in strings you parse.',
        mistakes: [
          'Starting an integer with a zero, such as 010. In sloppy mode it may be read as octal; strict mode reports SyntaxError: Octal literals are not allowed in strict mode.',
          'Writing 12.toString(). The dot is read as a decimal point and you get SyntaxError: Invalid or unexpected token.'
        ],
        subsections: [
          {
            heading: '1.1 Arithmetic and the remainder operator',
            paragraphs: [
              'The usual operators work as expected: +, -, *, /. Division always returns a decimal result when needed, so 7 / 2 is 3.5, not 3. The remainder operator % gives what is left after division, and ** raises to a power.',
              'The remainder keeps the sign of the left operand. That is different from the mathematical modulo you may know from other languages, and it catches people working with negative indexes in circular lists.'
            ],
            analogy: 'Sharing 17 sweets among 5 children: each gets 3, and 2 are left over. The remainder is the 2.',
            code: 'const sweets = 17;\nconst children = 5;\nconsole.log(sweets / children);\nconsole.log(Math.trunc(sweets / children), sweets % children);\nconsole.log(-7 % 3, 2 ** 10);\n// Wrong way for wrap-around: index % length can be negative\nconsole.log(((-1 % 5) + 5) % 5);',
            output: 'It prints 3.4, then 3 2, then -1 1024, then 4. The last line is the safe wrap-around formula for negative indexes.',
            note: 'To step backwards through a list of length n, use ((i % n) + n) % n and avoid a negative index.'
          },
          {
            heading: '1.2 Infinity and NaN',
            paragraphs: [
              'Arithmetic in JavaScript almost never throws. Dividing by zero gives Infinity, and an operation with no meaningful numeric result gives NaN, which stands for not a number. Both are still of type number.',
              'NaN is the only value in the language that is not equal to itself. NaN === NaN is false, which is the reason you need Number.isNaN. It also spreads: any arithmetic that touches NaN produces NaN, so one bad input can quietly ruin a whole sum.'
            ],
            analogy: 'A calculator showing Error. Every later press keeps showing Error until you clear it.',
            code: 'console.log(1 / 0, -1 / 0, 0 / 0);\nconsole.log(NaN === NaN, Number.isNaN(NaN));\nconsole.log(typeof NaN);\nconst marks = [72, 85, Number("absent"), 90];\nconsole.log(marks.reduce((sum, mark) => sum + mark, 0));',
            output: 'It prints Infinity -Infinity NaN, then false true, then number, then NaN. One unparseable mark turned the total into NaN.',
            note: 'If a total unexpectedly shows NaN, search backwards for the first value that was not a number.'
          }
        ]
      },
      {
        heading: '2. Why 0.1 + 0.2 is not 0.3',
        paragraphs: [
          'A 64-bit double stores a sign bit, an 11-bit exponent and a 52-bit fraction. It writes numbers in binary scientific notation. Fractions such as 0.5 or 0.25 are sums of powers of two and fit exactly. A fraction such as 0.1 does not. In binary it repeats forever, a bit like one third in decimal, so the engine stores the nearest value it can.',
          'The stored value for 0.1 is a hair above the true one. For 0.2 it is also slightly off. Add the two approximations and the tiny errors combine into 0.30000000000000004. The language is not broken. The same result appears in Python, Java, C and anything else that uses IEEE 754 doubles.',
          'Integers are exact up to 2 to the power of 53 minus one, called Number.MAX_SAFE_INTEGER. Beyond that, gaps between representable numbers grow, and neighbouring integers collapse into one.'
        ],
        analogy: 'Try writing one third as a decimal. You write 0.3333 and stop somewhere. Add three of those and you get 0.9999, not 1. Binary does the same thing with one tenth.',
        diagram: 'IEEE 754 double (64 bits)\n\n [ sign | exponent (11 bits) |        fraction (52 bits)        ]\n    1                11                       52\n\n0.5   -> exact (a power of two)\n0.1   -> repeating binary 0.0001100110011... rounded to fit',
        code: 'console.log(0.1 + 0.2);\nconsole.log(0.1 + 0.2 === 0.3);\nconsole.log((0.1).toFixed(20));\nconsole.log(0.5 + 0.25 === 0.75);',
        output: 'It prints 0.30000000000000004, then false, then 0.10000000000000000555, then true. Powers of two add exactly; tenths do not.',
        note: 'toFixed(20) lets you peek at the stored approximation. The value you typed and the value the engine holds are not the same thing.',
        mistakes: [
          'Comparing the result of decimal arithmetic with ===. Use a tolerance instead.',
          'Assuming this is a JavaScript bug and reaching for a library when integers or toFixed would do.'
        ],
        subsections: [
          {
            heading: '2.1 Comparing with a tolerance',
            paragraphs: [
              'When two results should be equal but floating point error gets in the way, compare the absolute difference against a small tolerance. Number.EPSILON is the gap between 1 and the next representable number, about 2.22e-16. It works well when values are close to 1, but for larger values an error can be bigger than that, so a fixed tolerance such as 1e-9 is often more practical.',
              'Choose the tolerance from the data. Currency in dollars may only need to be right to half a cent. A scientific measurement may need far less.'
            ],
            analogy: 'Two builders measure the same wall and get 4.001 m and 4.002 m. Nobody argues they differ, because the tape only claims millimetre accuracy.',
            code: 'const sameWithin = (a, b, tolerance = 1e-9) => Math.abs(a - b) <= tolerance;\nconst readingTotal = 0.1 + 0.2;\nconsole.log(readingTotal === 0.3, sameWithin(readingTotal, 0.3));\nconsole.log(Number.EPSILON === 2 ** -52);\nconsole.log(sameWithin(1000000.1 + 0.2, 1000000.3));',
            output: 'It prints false true, then true, then true. The last comparison works because the tolerance is bigger than the accumulated error.',
            note: 'Number.EPSILON alone is too small for big numbers. Scale the tolerance to the magnitude of your data.'
          },
          {
            heading: '2.2 Money as integers',
            paragraphs: [
              'For prices, avoid decimals completely. Store the amount as an integer number of the smallest unit, such as cents or paise, do all arithmetic on those integers, and convert to a decimal only when displaying. Integers inside the safe range add exactly.',
              'Percentages and tax create fractional cents. Decide where you round, and do it once per line or once on the total, but always in the same place and in the same way.'
            ],
            analogy: 'A till counts coins, not fractions of a rupee. You pay 3798 paise, and only the receipt prints it with a decimal point.',
            code: 'const cartCents = [1999, 549, 1250];\nconst subtotal = cartCents.reduce((sum, price) => sum + price, 0);\nconst taxCents = Math.round(subtotal * 0.18);\nconsole.log(subtotal, taxCents, (subtotal + taxCents) / 100);\n// Wrong way: decimals\nconsole.log(19.99 + 5.49);',
            output: 'It prints 3798 684 44.82, then 25.479999999999997. The integer path is exact; the decimal path shows the usual floating point residue.',
            note: 'Even with integers, divide by 100 only at the display step.'
          }
        ]
      },
      {
        heading: '3. Rounding and formatting results',
        paragraphs: [
          'JavaScript has four everyday rounding helpers on the Math object. Math.round goes to the nearest integer, floor always rounds down, ceil always rounds up, and trunc simply chops off the fractional part. They differ for negative numbers, which is where bugs hide: Math.floor(-2.5) is -3, but Math.trunc(-2.5) is -2.',
          'Math.round also has a quirk. Halves are rounded toward positive infinity, so Math.round(2.5) is 3 and Math.round(-2.5) is -2, not -3.',
          'To keep a fixed number of decimals, use toFixed(digits). It returns a string, not a number, and its rounding is based on the stored binary value, which sometimes produces answers that disagree with arithmetic in your head.'
        ],
        analogy: 'A lift that stops at the nearest floor, one that always goes down, one that always goes up, and one that just ignores the half-floor. Same trip, four different stops.',
        code: 'const mark = 7.45;\nconsole.log(Math.round(mark), Math.floor(mark), Math.ceil(mark), Math.trunc(mark));\nconsole.log(Math.round(-2.5), Math.floor(-2.5), Math.trunc(-2.5));\nconsole.log(Math.round(2.5), Math.round(3.5));',
        output: 'It prints 7 7 8 7, then -2 -3 -2, then 3 4.',
        note: 'Negative numbers are where floor and trunc disagree. Test your rounding with a negative input.',
        mistakes: [
          'Using Math.round(value * 100) / 100 on values like 1.005 and being surprised by 1 instead of 1.01.',
          'Treating toFixed as a number-returning function. (1.5).toFixed(1) + 1 is "1.51", not 2.5.'
        ],
        subsections: [
          {
            heading: '3.1 The toFixed surprise',
            paragraphs: [
              'toFixed is the standard way to show a number with two decimals. It returns a string. The catch is that the stored double for 1.005 is slightly below 1.005, so toFixed(2) gives "1.00", not "1.01".',
              'If you need the school-book rounding on decimal input, either work in integer cents from the start or nudge the value with Number.EPSILON before rounding. Neither approach is perfect for every input, which is another argument for integers.'
            ],
            analogy: 'A shopkeeper rounds your bill using a price list that is secretly a hair lower than what is printed. The result looks wrong until you see the real list.',
            code: 'console.log((1.005).toFixed(2));\nconsole.log((1.255).toFixed(2));\nconsole.log(Math.round(1.005 * 100) / 100);\nconsole.log(Math.round((1.005 + Number.EPSILON) * 100) / 100);\nconsole.log((2.5).toFixed(0), (0.000001234).toFixed(2));',
            output: 'It prints 1.00, then 1.25, then 1, then 1.01, then 3 0.00. The EPSILON trick repairs 1.005 but is not a universal fix.',
            note: 'Round at display time and keep the full-precision value for calculations.'
          },
          {
            heading: '3.2 Math helpers you will actually use',
            paragraphs: [
              'Beyond rounding, a handful of Math functions cover most daily needs: Math.min and Math.max for limits, Math.abs for distance, Math.hypot for lengths, and Math.random for a number from 0 up to but not including 1.',
              'There is no built-in clamp, but combining min and max gives you one. For random integers, scale and floor, remembering that the top end is excluded unless you add one.'
            ],
            analogy: 'A volume knob that cannot go below zero or above ten is a clamp. A dice shaker is Math.random.',
            code: 'const clamp = (value, low, high) => Math.min(Math.max(value, low), high);\nconsole.log(clamp(120, 0, 100), clamp(-5, 0, 100), clamp(42, 0, 100));\nconst rollDie = () => Math.floor(Math.random() * 6) + 1;\nconst rolls = Array.from({ length: 5 }, rollDie);\nconsole.log(rolls.every((roll) => roll >= 1 && roll <= 6));\nconsole.log(Math.max(...[3, 9, 4]), Math.hypot(3, 4), Math.max());',
            output: 'It prints 100 0 42, then true, then 9 5 -Infinity. Math.max with no arguments returns -Infinity.',
            note: 'Math.random is not suitable for security. For tokens and passwords use crypto.getRandomValues or Node crypto.'
          }
        ]
      },
      {
        heading: '4. Converting text to numbers and validating them',
        paragraphs: [
          'Text turns into numbers all the time: form fields, query strings, CSV rows, environment variables. JavaScript offers three main tools, and they behave differently. Number(text) is strict: the whole string must be a valid number, otherwise you get NaN. parseInt(text) and parseFloat(text) are lenient: they read as many leading characters as they can and ignore the rest.',
          'Strictness matters. Number("42px") is NaN, but parseInt("42px") is 42. For a quantity field, strict is usually safer, because it rejects input like "2x" instead of quietly accepting 2. Use parseInt when you really want to read a leading integer out of something like a CSS length.',
          'Always pass the radix to parseInt, for example parseInt(text, 10). Without it, a string starting with 0x is read as hexadecimal. Modern engines no longer treat leading zeroes as octal, but the habit is still good.'
        ],
        analogy: 'A strict librarian accepts a card only if every digit is valid. A relaxed one reads the first few digits and ignores any scribbles after them.',
        code: 'console.log(Number("42"), Number("42px"), Number(" 42 "), Number(""));\nconsole.log(parseInt("42px", 10), parseFloat("3.14abc"), parseInt("px42", 10));\nconsole.log(parseInt("08", 10), parseInt("0x1f"), parseInt("101", 2));',
        output: 'It prints 42 NaN 42 0, then 42 3.14 NaN, then 8 31 5.',
        note: 'Empty or whitespace-only strings turn into 0 with Number(). Check for empty input before converting.',
        mistakes: [
          'Calling parseInt on a number, for example parseInt(0.0000005). It turns the number into the string "5e-7" first and returns 5.',
          'Using + as a shortcut conversion without telling the reader. +"12" works, but Number("12") is clearer.'
        ],
        subsections: [
          {
            heading: '4.1 NaN, isNaN and Number.isNaN',
            paragraphs: [
              'There are two functions with almost the same name. The old global isNaN converts its argument to a number first, so isNaN("hello") is true. Number.isNaN does no conversion and only returns true for the actual NaN value.',
              'Use Number.isNaN for checks on values that should already be numbers, and use Number.isFinite instead of the global isFinite for the same reason.'
            ],
            analogy: 'One inspector examines a parcel as it stands. The other opens it, repacks the contents, and then judges the repacked box.',
            code: 'console.log(isNaN("hello"), Number.isNaN("hello"));\nconsole.log(isNaN(undefined), Number.isNaN(undefined));\nconsole.log(Number.isNaN(NaN), Number.isNaN(0 / 0));\nconsole.log(isFinite("5"), Number.isFinite("5"), Number.isFinite(5));',
            output: 'It prints true false, then true false, then true true, then true false true.',
            note: 'Object.is(value, NaN) also works and is the cleanest way to treat NaN as equal to itself.'
          },
          {
            heading: '4.2 Number.isInteger and Number.isSafeInteger',
            paragraphs: [
              'Number.isInteger tells you whether a number has no fractional part. Number.isSafeInteger goes further and checks that the integer lies within plus or minus Number.MAX_SAFE_INTEGER, which is 9007199254740991. Past that, the language cannot tell neighbouring integers apart.',
              'Those two checks are the foundation of a safe quantity or ID validator. Convert with Number first, then check that the result is a safe integer inside the range you allow.'
            ],
            analogy: 'A ticket counter that only sells whole tickets and only up to the capacity of the hall. Half tickets and a quota of a billion are both refused.',
            code: 'console.log(Number.isInteger(5), Number.isInteger(5.0), Number.isInteger("5"), Number.isInteger(5.5));\nconsole.log(Number.MAX_SAFE_INTEGER);\nconsole.log(Number.isSafeInteger(2 ** 53), 2 ** 53 === 2 ** 53 + 1);\nfunction parseSeats(text) {\n  const seats = Number(text);\n  return Number.isSafeInteger(seats) && seats > 0 ? seats : null;\n}\nconsole.log(parseSeats("4"), parseSeats("4.5"), parseSeats("-2"), parseSeats(""));',
            output: 'It prints true true false false, then 9007199254740991, then false true, then 4 null null null.',
            note: 'Number.isInteger(5.0) is true because 5.0 and 5 are the same value. JavaScript does not remember how you wrote it.'
          }
        ]
      },
      {
        heading: '5. BigInt and Intl.NumberFormat for large and international numbers',
        paragraphs: [
          'When integers must stay exact beyond the safe range, such as database IDs, timestamps in nanoseconds or factorials, use BigInt. Add n to the end of a literal, or call BigInt(value). BigInt has arbitrary precision and its own operators, but it never mixes with ordinary numbers automatically.',
          'The other half of this section is presentation. Users in different countries expect different separators, currency symbols and grouping. The Intl.NumberFormat object handles this properly, based on locale data built into the runtime. Do not write your own comma-insertion code.',
          'Both tools solve problems that numbers alone cannot. BigInt fixes precision at the high end, Intl fixes the way numbers look to humans.'
        ],
        analogy: 'BigInt is a ledger book with as many pages as you need, where a normal Number is a single index card. Intl.NumberFormat is the translator who writes the figures the way the reader is used to.',
        code: 'const orderId = 9007199254740993n;\nconsole.log(orderId + 2n);\nconsole.log(9007199254740993);\nconsole.log(typeof orderId, 10n / 3n, 2n ** 64n);\nconsole.log(BigInt(Number.MAX_SAFE_INTEGER) + 2n);',
        output: 'It prints 9007199254740995n, then 9007199254740992, then bigint 3n 18446744073709551616n, then 9007199254740993n. The plain number literal already lost a digit when it was parsed.',
        note: 'Integer division on BigInt truncates, so 10n / 3n is 3n, not 3.33.',
        mistakes: [
          'Writing 2n + 1 and getting TypeError: Cannot mix BigInt and other types, use explicit conversions.',
          'Calling JSON.stringify on an object that contains a BigInt. It throws TypeError: Do not know how to serialize a BigInt.',
          'Creating a BigInt from a decimal such as BigInt(1.5), which throws RangeError: The number 1.5 cannot be converted to a BigInt because it is not an integer.'
        ],
        subsections: [
          {
            heading: '5.1 Formatting with Intl.NumberFormat',
            paragraphs: [
              'Create a formatter once with a locale and options, then call format as often as you like. Options include style (decimal, currency, percent, unit), currency, minimumFractionDigits, maximumFractionDigits and notation (such as compact).',
              'Different locales group digits differently. en-IN groups the last three digits and then pairs, de-DE swaps the comma and period. Formatters are somewhat expensive to build, so reuse one instead of making a new one per row.'
            ],
            analogy: 'A price tag printed for the shop in Berlin looks different from the same price printed for Mumbai, although the amount is identical.',
            code: 'const amount = 1234567.891;\nconst usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });\nconst inr = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" });\nconsole.log(usd.format(amount));\nconsole.log(inr.format(amount));\nconsole.log(new Intl.NumberFormat("de-DE").format(amount));\nconsole.log(new Intl.NumberFormat("en", { notation: "compact" }).format(1250000));\nconsole.log(new Intl.NumberFormat("en-US", { style: "percent", maximumFractionDigits: 1 }).format(0.4567));',
            output: 'It prints $1,234,567.89, then ₹12,34,567.89, then 1.234.567,891, then 1.3M, then 45.7%.',
            note: 'Format only for display. Never parse a formatted string back into a number for calculations.'
          },
          {
            heading: '5.2 BigInt in practice and its limits',
            paragraphs: [
              'BigInt shines for exact integer maths. It compares fine with numbers using < and >, and loose equality 1n == 1 is true, though strict equality is false because the types differ. It does not work with Math functions, so Math.sqrt(4n) throws a TypeError.',
              'For data from outside your program, use strings. APIs that return IDs above 2 to the power of 53 usually send them as strings for exactly this reason. Convert to BigInt with BigInt(text) when you need to calculate.'
            ],
            analogy: 'A lorry licensed for heavy loads cannot use the narrow bridge that cars use, so you plan the route separately.',
            code: 'const idText = "9007199254740993";\nconst id = BigInt(idText);\nconsole.log(id + 1n, id > 9007199254740992, 1n == 1, 1n === 1);\nconst factorial = (n) => (n <= 1n ? 1n : n * factorial(n - 1n));\nconsole.log(factorial(25n).toString());\ntry {\n  Math.sqrt(4n);\n} catch (error) {\n  console.log(error.message);\n}',
            output: 'It prints 9007199254740994n true true false, then 15511210043330985984000000, then Cannot convert a BigInt value to a number.',
            note: 'When an ID is only an identifier and never gets added or compared by size, a string is simpler than a BigInt.'
          }
        ]
      }
    ],
    challenge: 'Write sumPrices(prices) that takes an array of decimal price strings such as ["0.10", "0.20"] and returns the total as a string with exactly two decimals. The result for that input must be "0.30" without any floating point residue.',
    solution: 'function sumPrices(prices) {\n  const cents = prices.reduce((sum, text) => sum + Math.round(Number(text) * 100), 0);\n  return (cents / 100).toFixed(2);\n}\n\nconsole.log(sumPrices(["0.10", "0.20"]));          // 0.30\nconsole.log(sumPrices(["19.99", "5.49", "12.50"])); // 37.98',
    miniProject: {
      title: 'Shop receipt with safe quantities and formatted money',
      description: [
        'Build a small receipt printer for a stationery shop. Quantities arrive as strings and must be whole numbers. Prices arrive as decimal strings, so you convert them to integer cents before multiplying.',
        'Skip lines with a bad quantity and say why, add 7 percent tax with a single rounding step, and print every amount through Intl.NumberFormat.'
      ],
      code: 'const rawLines = [\n  { item: "Notebook", qty: "3", price: "4.99" },\n  { item: "Pen set", qty: "2x", price: "12.50" },\n  { item: "Stapler", qty: "1", price: "8.2" }\n];\n\nconst toCents = (text) => Math.round(Number(text) * 100);\nconst usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });\nconst show = (cents) => usd.format(cents / 100);\n\nlet subtotal = 0;\nfor (const line of rawLines) {\n  const qty = Number(line.qty);\n  if (!Number.isSafeInteger(qty) || qty < 1) {\n    console.log("Skipped " + line.item + ": bad quantity " + line.qty);\n    continue;\n  }\n  const lineCents = toCents(line.price) * qty;\n  subtotal += lineCents;\n  console.log(line.item.padEnd(9), show(lineCents));\n}\n\nconst tax = Math.round(subtotal * 0.07);\nconsole.log("Subtotal ", show(subtotal));\nconsole.log("Tax      ", show(tax));\nconsole.log("Total    ", show(subtotal + tax));',
      output: 'It prints Notebook  $14.97, then Skipped Pen set: bad quantity 2x, then Stapler   $8.20, then Subtotal  $23.17, Tax       $1.62 and Total     $24.79. The money maths happens in whole cents and only the print step uses decimals.'
    },
    summary: [
      'JavaScript has one Number type backed by a 64-bit IEEE 754 double; integers are exact only up to 9007199254740991.',
      'Decimal fractions like 0.1 are stored approximately, which is why 0.1 + 0.2 gives 0.30000000000000004.',
      'Compare floating point results with a tolerance, and keep money in integer cents.',
      'Math.round, floor, ceil and trunc disagree on negative numbers; toFixed returns a string and can round unexpectedly.',
      'Number() is strict, parseInt and parseFloat are lenient, and empty strings become 0 with Number().',
      'Use Number.isNaN, Number.isFinite, Number.isInteger and Number.isSafeInteger because they do not coerce.',
      'BigInt keeps huge integers exact but never mixes with Number; Intl.NumberFormat handles locale-aware display.'
    ],
    reviewQuestions: [
      {
        question: 'Why does 0.1 + 0.2 not equal 0.3 in JavaScript?',
        answer: 'Numbers are IEEE 754 doubles. 0.1 and 0.2 have no exact binary representation, so each is stored as the nearest approximation and the sum carries a tiny error. Compare with a tolerance or work with integers.',
        code: 'console.log(0.1 + 0.2);        // 0.30000000000000004\nconsole.log(Math.abs(0.1 + 0.2 - 0.3) < 1e-9); // true'
      },
      {
        question: 'What is the difference between Number("12px") and parseInt("12px")?',
        answer: 'Number is strict and returns NaN when any part of the string is not numeric. parseInt reads leading digits and stops at the first invalid character, returning 12.',
        code: 'console.log(Number("12px"));   // NaN\nconsole.log(parseInt("12px", 10)); // 12'
      },
      {
        question: 'How does Number.isNaN differ from the global isNaN?',
        answer: 'The global function coerces its argument to a number first, so isNaN("abc") is true. Number.isNaN only returns true for the value NaN itself.'
      },
      {
        question: 'When should you use BigInt, and what are its limits?',
        answer: 'Use it for integers beyond 2 to the power of 53 minus one that must stay exact. It cannot be mixed with Number in arithmetic, does not work with Math functions, and JSON.stringify cannot serialise it.'
      },
      {
        question: 'How would you store and add prices safely?',
        answer: 'As integers in the smallest currency unit. Add the integers, round once where fractional amounts appear (for example tax), and divide by 100 only when formatting for display.'
      }
    ],
    commonMistakes: [
      'Comparing floating point results with === instead of a tolerance.',
      'Storing prices as decimals and summing them in a loop.',
      'Forgetting that toFixed returns a string and adding to it.',
      'Passing user text straight to Number() without handling empty strings, which become 0.',
      'Using parseInt without a radix, or on values that are already numbers.',
      'Using the global isNaN or isFinite and being fooled by coercion.',
      'Mixing BigInt and Number in one expression.',
      'Hand-writing comma-insertion code instead of Intl.NumberFormat.'
    ],
    bestPractices: [
      'Keep money as integers of the smallest unit and convert only for display.',
      'Choose one place to round and always round the same way.',
      'Convert input at the boundary with Number(), then validate with Number.isSafeInteger or Number.isFinite.',
      'Prefer Number.isNaN, Number.isFinite and Number.isInteger over the global versions.',
      'Pass the radix to parseInt, and reach for Number() when you want strictness.',
      'Send large identifiers between systems as strings, and convert to BigInt only when you need arithmetic.',
      'Create one Intl.NumberFormat per locale and reuse it.',
      'Do not trust Math.random for anything security related.'
    ],
    prerequisites: [
      'You should know what a variable is and how to log a value with console.log.',
      'You should have read the Methods of primitives lesson so that calls like (1.5).toFixed(1) make sense.',
      'Comfort with the basic arithmetic operators and the idea that strings and numbers are different types.'
    ],
    metaTitle: 'JavaScript Numbers: Floating Point and BigInt | Learnbyte',
    metaDescription: 'JavaScript numbers explained: why 0.1 + 0.2 is off, how to round, parse, validate and format with Intl, and when to use BigInt for huge integers.',
    keywords: ['javascript numbers', '0.1 + 0.2 javascript', 'javascript toFixed', 'javascript parseInt', 'javascript bigint', 'javascript nan', 'intl numberformat'],
    level: 'beginner',
    readTime: 19,
    faq: [
      {
        question: 'Why is 0.1 + 0.2 not equal to 0.3 in JavaScript?',
        answer: 'Because decimals like 0.1 cannot be stored exactly in binary floating point. The sum is 0.30000000000000004. Compare with a tolerance, or use integers for money.',
        code: 'console.log(0.1 + 0.2 === 0.3); // false'
      },
      {
        question: 'How do I round to two decimal places in JavaScript?',
        answer: 'Use toFixed(2) for display, which returns a string, or Math.round(value * 100) / 100 for a number. Both are affected by floating point, so for money calculate in cents.'
      },
      {
        question: 'What is the largest integer JavaScript can represent exactly?',
        answer: 'Number.MAX_SAFE_INTEGER, which is 9007199254740991 (2 to the power of 53 minus one). Beyond this use BigInt.'
      },
      {
        question: 'What is the difference between parseInt and Number in JavaScript?',
        answer: 'Number requires the whole string to be numeric and returns NaN otherwise. parseInt reads as many leading digits as it can and ignores the rest.'
      }
    ],
    furtherReading: [
      { label: 'MDN: Number', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number' },
      { label: 'MDN: BigInt', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/BigInt' },
      { label: 'MDN: Math', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Math' },
      { label: 'MDN: Intl.NumberFormat', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/NumberFormat' },
      { label: 'ECMAScript specification: Number type', url: 'https://tc39.es/ecma262/' }
    ],
    related: [
      { label: 'Data types overview', path: '/javascript/v1/primitives-data-types' },
      { label: 'Methods of primitives', path: '/javascript/v1/primitives-data-types/primitives' },
      { label: 'Strings', path: '/javascript/v1/primitives-data-types/strings' },
      { label: 'Arrays', path: '/javascript/v1/primitives-data-types/arrays' }
    ]
  },
  'strings': {
    title: 'JavaScript Strings: Quotes, Unicode, Searching, Slicing and Comparing',
    subtitle: 'From template literals to UTF-16 surprises: how text really works in JavaScript and how to handle it without breaking names, emoji or sort order.',
    introduction: [
      'JavaScript strings carry almost every piece of human-readable data in your program: names, addresses, search boxes, log lines, URLs, product titles. Most of the time they just work. Then a customer called Zoë registers, a message with an emoji gets cut in half, or a list of names sorts in an order nobody expects, and you find out that text is more complicated than it looks.',
      'This lesson covers JavaScript strings from the three kinds of quotes up to Unicode normalisation and locale-aware comparison. You will learn how to build text with template literals, how escape sequences work, why length can lie, how to search and slice reliably, and how to pad, trim and compare.',
      'The examples use realistic text jobs: library catalogue codes, log lines, receipts and slugs. Run each snippet as you read. Strings are one of those topics where seeing the output teaches more than any explanation.'
    ],
    sections: [
      {
        heading: '1. Quotes and template literals',
        paragraphs: [
          'A string literal can be written with single quotes, double quotes or backticks. Single and double quotes are identical in meaning. Pick one style and stick with it, and use the other kind when the text itself contains a quote mark. Backticks make a template literal, which is more powerful: it can span several lines and embed expressions with ${ }.',
          'Inside ${ } you can put any expression, not just a variable. The engine evaluates it, converts the result to a string with the usual rules, and splices it in. That makes template literals the right default whenever you build text out of several pieces, because they read in the same order as the output.',
          'Internally a template literal is not special at runtime. It produces an ordinary primitive string once all the expressions have been evaluated. The special part is the syntax, and the optional tagged form covered further down.'
        ],
        analogy: 'A form letter with blanks. The sentence stays the same, and each blank is filled from the borrower card in front of you.',
        code: 'const owner = "Ravi";\nconst bookCount = 3;\nconst plain = "Ravi\'s desk";\nconst quoted = \'He said "return it"\';\nconst message = `${owner} borrowed ${bookCount} book${bookCount === 1 ? "" : "s"}.`;\nconsole.log(plain);\nconsole.log(quoted);\nconsole.log(message);',
        output: 'It prints Ravi\'s desk, then He said "return it", then Ravi borrowed 3 books.',
        note: 'Pick one quote style per project and let a formatter enforce it. Mixed styles are noise in code reviews.',
        mistakes: [
          'Using single quotes around text with an apostrophe: \'Ravi\'s desk\' ends the string early and gives SyntaxError: Unexpected identifier.',
          'Building a long message with + and forgetting a space, which gives results like "Total:12". Template literals avoid this.'
        ],
        subsections: [
          {
            heading: '1.1 Multi-line text and embedded expressions',
            paragraphs: [
              'Backtick strings keep line breaks exactly as you type them. That is handy for emails, SQL snippets and HTML fragments. Indentation inside the backticks becomes part of the string too, so lines that start deep in your code will carry those spaces into the text.',
              'Expressions inside ${ } may call functions and use operators. Keep them short. If the expression needs thinking about, compute it on the line above and give it a name.'
            ],
            analogy: 'Handing a till receipt to a customer: the lines stack exactly as printed, and the numbers on each line come from the sale.',
            code: 'const qty = 2;\nconst unitPrice = 3.5;\nconst receipt = `Item: Masala tea\nQty: ${qty}\nTotal: ${(qty * unitPrice).toFixed(2)}`;\nconsole.log(receipt);\nconsole.log(receipt.split("\\n").length);',
            output: 'It prints three lines, Item: Masala tea, Qty: 2 and Total: 7.00, then 3.',
            note: 'If you indent a template literal to match your code, that indentation becomes part of the text. Trim or keep the literal flush left.'
          },
          {
            heading: '1.2 Tagged templates and String.raw',
            paragraphs: [
              'A tagged template puts a function name directly in front of the backticks. The function receives the literal pieces as an array and the embedded values as extra arguments, and returns whatever it likes. Libraries use this for styled components, SQL parameter binding and translation.',
              'The built-in String.raw tag is the one you can use today. It returns the text exactly as typed, with backslashes left alone, which is perfect for Windows paths and regular expression sources.'
            ],
            analogy: 'A mail-room clerk who receives the letter text and the list of names separately, and decides how to stitch them together before the post goes out.',
            code: 'function money(strings, ...values) {\n  return strings.reduce(\n    (text, piece, i) => text + piece + (i < values.length ? "$" + values[i].toFixed(2) : ""),\n    ""\n  );\n}\nconsole.log(money`Total: ${12.5} + tax ${0.9}`);\nconsole.log(String.raw`C:\\new\\table`);',
            output: 'It prints Total: $12.50 + tax $0.90, then C:\\new\\table with the backslashes intact.',
            note: 'Never build SQL by joining strings with user input. A tagged template that passes values as parameters is the safe pattern.'
          }
        ]
      },
      {
        heading: '2. Escapes and immutability',
        paragraphs: [
          'Some characters cannot be typed directly inside a string literal. For those, JavaScript uses a backslash escape: \\n for a new line, \\t for a tab, \\" and \\\' for quotes, and \\\\ for a literal backslash. You can also write any character by code: \\xNN for two hex digits, \\uNNNN for four, and \\u{...} for any code point.',
          'Strings are immutable. You cannot change one character in the middle. Every operation that looks like an edit builds a new string and leaves the original alone. Assigning to an index such as code[0] = "Z" is ignored in sloppy mode and throws a TypeError in strict mode.',
          'Immutability sounds limiting, but it is what makes strings safe to share. Two variables can point at the same text without either being able to change it under the other.'
        ],
        analogy: 'A printed ticket. If a detail is wrong you cannot scratch out one letter. You print a new ticket and put the old one in the bin.',
        code: 'const path = "C:\\\\Reports\\\\Q1";\nconst note = "Row 1\\nRow 2";\nconsole.log(path);\nconsole.log(note);\nconsole.log(path.length);',
        output: 'It prints C:\\Reports\\Q1, then Row 1 and Row 2 on separate lines, then 13. The backslashes you typed twice count as one character each.',
        note: 'When console.log shows a string with the quotes in a debugger or REPL, escape sequences are displayed in their source form. The raw string holds the real character.',
        mistakes: [
          'Typing a Windows path with single backslashes. "C:\\new" contains a newline, not the folder called new.',
          'Writing code[0] = "Z" and assuming it changed the string. It silently does nothing, or throws TypeError: Cannot assign to read only property \'0\' of string \'ABC\' in strict mode.'
        ],
        subsections: [
          {
            heading: '2.1 Building a changed copy',
            paragraphs: [
              'To replace one character, slice the string around it and join the pieces. For many edits, split into an array, change the array, and join it back. Both ways build new strings; the original value is never touched.',
              'This matters for performance only in tight loops that add to a string tens of thousands of times. Modern engines optimise repeated concatenation well, so measure before you rewrite anything.'
            ],
            analogy: 'Reprinting a name badge with the corrected first letter, then handing out the new badge.',
            code: 'const code = "ABC";\ncode[0] = "Z";\nconsole.log(code);\nconst fixed = "Z" + code.slice(1);\nconsole.log(fixed, code);\nconst letters = [..."seat-12"];\nletters[0] = "S";\nconsole.log(letters.join(""));',
            output: 'It prints ABC (the assignment was ignored), then ZBC ABC, then Seat-12.',
            note: 'Run the first line in a module or class and you get a TypeError instead of silence.'
          },
          {
            heading: '2.2 Unicode escapes',
            paragraphs: [
              'Unicode escapes let you write characters that are hard to type or invisible. \\u00e9 is the letter e with an acute accent. \\u{1F4DA} is a code point outside the old four-digit range, and needs the braces.',
              'Using escapes in source files protects you from editors that save in a different encoding, and makes zero-width characters visible in code reviews.'
            ],
            analogy: 'Writing a foreign word by its catalogue number instead of its spelling, so nobody misreads the handwriting.',
            code: 'console.log("caf\\u00e9", "\\x41", "\\u{1F4DA}".length);\nconsole.log("\\u{48}\\u{69}");',
            output: 'It prints café A 2, then Hi. The book emoji code point has a length of 2, which the next section explains.',
            note: 'Browsers and Node handle UTF-8 source files well, so escapes are only needed for invisible or ambiguous characters.'
          }
        ]
      },
      {
        heading: '3. UTF-16 and why length can mislead',
        paragraphs: [
          'JavaScript strings are sequences of 16-bit units called code units, in an encoding named UTF-16. Common characters, including most letters in most languages, fit in one unit. Characters outside the Basic Multilingual Plane, such as most emoji and some rare scripts, take two units called a surrogate pair.',
          'The length property counts code units, not what a person sees as characters. So a single emoji has length 2. Indexing with brackets and methods like charAt and slice also work in code units, which means they can split a surrogate pair down the middle and leave an invalid half character behind.',
          'The string iterator, used by for...of and the spread operator, walks by code point instead, so it keeps pairs together. A third level exists too. Visible characters, called grapheme clusters, can be built from several code points, such as a letter plus a combining accent. Intl.Segmenter counts those.'
        ],
        analogy: 'Counting seats in a theatre. Most guests take one seat, but some bring a companion who needs a second seat right beside them. Counting seats is not the same as counting guests.',
        diagram: 'text: book emoji\n\n code point : U+1F4DA\n UTF-16      : D83D  DCDA   (two 16-bit code units)\n length      : 2\n [...text]   : 1 element (one code point)',
        code: 'const shelf = "\\u{1F4DA}";\nconsole.log(shelf.length);\nconsole.log([...shelf].length);\nconsole.log(shelf.codePointAt(0).toString(16));\nconsole.log(shelf.charCodeAt(0).toString(16), shelf.charCodeAt(1).toString(16));',
        output: 'It prints 2, then 1, then 1f4da, then d83d dcda.',
        note: 'If a limit is about what users see, such as a 20-character username, count graphemes. If it is about storage, count bytes.',
        mistakes: [
          'Truncating text with slice(0, 20) and cutting an emoji in half, which shows as a replacement character.',
          'Assuming length equals the number of letters in names that include accents or characters from other scripts.'
        ],
        subsections: [
          {
            heading: '3.1 Code units, code points and graphemes',
            paragraphs: [
              'The same visible text can be built in different ways. The letter e followed by a combining acute accent looks like é but is two code points. Its length is 2 in code units and code points, and 1 grapheme.',
              'Intl.Segmenter with granularity "grapheme" gives the count a human would give. It is available in current browsers and in Node 16 and newer.'
            ],
            analogy: 'A single letter on a tile with a loose accent tile placed on top. Two tiles, one visible letter.',
            code: 'const word = "cafe\\u0301";\nconsole.log(word.length, [...word].length);\nconst segmenter = new Intl.Segmenter("en", { granularity: "grapheme" });\nconsole.log([...segmenter.segment(word)].length);',
            output: 'It prints 5 5, then 4. The accent is a separate code point but not a separate visible character.',
            note: 'Segmenting is more expensive than length, so use it where the correctness matters, not in every keystroke handler.'
          },
          {
            heading: '3.2 Splitting and reversing safely',
            paragraphs: [
              'split("") breaks a string into code units, so reversing a string that way can swap the halves of a surrogate pair. The result is an ill-formed string. Spreading the string, or using Array.from, splits by code point instead.',
              'Node 20 and recent browsers provide isWellFormed, which reports whether a string contains lone surrogates. It is a quick way to check a result when you are testing.'
            ],
            analogy: 'Flipping a row of paired earrings. If you flip pairs separately you keep matched sets, and if you flip each earring on its own the matches break.',
            code: 'const greeting = "Hi \\u{1F44B}";\nconsole.log(greeting.length);\nconsole.log(greeting.split("").reverse().join("").isWellFormed());\nconsole.log([...greeting].reverse().join("").isWellFormed());',
            output: 'It prints 5, then false, then true. The code unit reverse produced a broken string.',
            note: 'isWellFormed needs Node 20 or a recent browser. On older runtimes, check with a regular expression for lone surrogates.'
          }
        ]
      },
      {
        heading: '4. Searching, slicing and replacing',
        paragraphs: [
          'Searching methods answer yes or no questions: includes, startsWith and endsWith return booleans. indexOf and lastIndexOf return the position, or -1 when the text is not found. Remember that -1 is truthy, so if (text.indexOf("x")) is a classic bug.',
          'To cut out a part, use slice(start, end). Negative numbers count from the end, and the end index is not included. substring is similar but swaps arguments that are out of order and treats negatives as 0, which makes it harder to reason about. Prefer slice. The older substr is deprecated.',
          'split(separator) breaks a string into an array, and join does the opposite. replace swaps the first match only when given a string, replaceAll swaps all of them, and both accept a regular expression and a replacement function for dynamic cases.'
        ],
        analogy: 'Searching a bound logbook. You can ask whether a word appears, flip to the page where it first appears, or cut out a whole page to take with you.',
        code: 'const log = "ERROR 2025-03-14 disk full | ERROR 2025-03-15 disk full";\nconsole.log(log.indexOf("disk"), log.lastIndexOf("disk"), log.indexOf("warn"));\nconsole.log(log.includes("2025-03-15"), log.startsWith("ERROR"), log.endsWith("full"));',
        output: 'It prints 17 46 -1, then true true true.',
        note: 'Use includes for yes/no questions and indexOf only when the position matters.',
        mistakes: [
          'Writing if (text.indexOf("x")) to test for presence. A match at position 0 is falsy and a miss (-1) is truthy.',
          'Using replace with a string and expecting every match to be replaced. Only the first is.'
        ],
        subsections: [
          {
            heading: '4.1 slice, substring and split',
            paragraphs: [
              'slice is the one to remember. slice(4, 9) returns positions 4 to 8, and slice(-7) returns the last seven characters. If start is after end, slice returns an empty string, while substring quietly swaps the numbers.',
              'split combined with destructuring is a compact way to read structured text such as codes and CSV-like lines. If the number of parts can vary, check the array length before trusting positions.'
            ],
            analogy: 'Cutting a long ribbon: slice measures from the left, or from the right with a negative number, and gives you exactly the piece you marked.',
            code: 'const ticket = "TKT-48213-ECONOMY";\nconsole.log(ticket.slice(4, 9), ticket.slice(-7), ticket.slice(-7, -3));\nconsole.log(ticket.substring(9, 4), ticket.slice(9, 4) === "");\nconst [prefix, number, fare] = ticket.split("-");\nconsole.log(prefix, Number(number), fare.toLowerCase());',
            output: 'It prints 48213 ECONOMY ECON, then 48213 true, then TKT 48213 economy.',
            note: 'The end index in slice is exclusive. slice(0, 3) gives the first three characters.'
          },
          {
            heading: '4.2 replace, replaceAll and special patterns',
            paragraphs: [
              'replace with a plain string changes only the first match. replaceAll changes them all. With a regular expression, you need the g flag for replace to hit every match, and replaceAll throws if you hand it a regex without g.',
              'The replacement string has its own mini language. $& means the match, $1 means the first capture group, and $$ means a literal dollar sign. That explains why replacing text with a price can produce odd results unless you use a function.'
            ],
            analogy: 'A copy editor with find-and-replace: first occurrence only, or every occurrence, depending on which button you press.',
            code: 'const sentence = "red pen, red ink, red cap";\nconsole.log(sentence.replace("red", "blue"));\nconsole.log(sentence.replaceAll("red", "blue"));\nconsole.log(sentence.replace(/red/g, (match) => match.toUpperCase()));\nconsole.log("price: $5".replace("$5", "$$10"));',
            output: 'It prints blue pen, red ink, red cap, then blue pen, blue ink, blue cap, then RED pen, RED ink, RED cap, then price: $10.',
            note: 'To insert user-supplied text safely, pass a function as the replacement. It is not scanned for $ patterns.'
          }
        ]
      },
      {
        heading: '5. Padding, normalising and comparing',
        paragraphs: [
          'padStart and padEnd fill a string out to a target length, which is perfect for aligned columns and for IDs with leading zeros. trim, trimStart and trimEnd remove whitespace. repeat copies a string n times. These small tools produce tidy output without any formatting library.',
          'Comparing strings has two traps. First, the same visible character can be stored in more than one way, so two strings that look identical may not be equal. normalize converts to a standard form, NFC for composed and NFD for decomposed, so you can compare them fairly.',
          'Second, the default comparison and the default sort order go by code unit value. That puts all capital letters before all lowercase ones and pushes accented letters to the end. For anything human-facing, use localeCompare or Intl.Collator, which follow the language rules for the locale.'
        ],
        analogy: 'Alphabetising a card catalogue by the rules of a language instead of by the shape of the letters on the cards.',
        code: 'const rows = [["Tea", 3.5], ["Sandwich", 12], ["Cake", 7.25]];\nfor (const [item, price] of rows) {\n  console.log(item.padEnd(10, ".") + price.toFixed(2).padStart(7));\n}\nconsole.log("=".repeat(17));\nconsole.log("  hi  ".trim() + "|", "  hi  ".trimStart() + "|", "  hi  ".trimEnd() + "|");',
        output: 'It prints three aligned lines such as Tea.......   3.50, then a row of 17 equals signs, then hi| followed by hi  | and then   hi|.',
        note: 'padStart pads with spaces by default. Pass a second argument for a different filler, such as "0".',
        mistakes: [
          'Comparing user-entered names with === and missing matches because one string is composed and the other decomposed.',
          'Sorting names with the default sort() and putting "zoe" before "Émile". The default is by code unit, not by language.'
        ],
        subsections: [
          {
            heading: '5.1 Unicode normalisation',
            paragraphs: [
              'normalize("NFC") builds composed characters where possible, so e plus a combining accent becomes the single code point é. NFD does the opposite. A common recipe to strip accents is to convert to NFD and then delete the combining marks range with a regular expression.',
              'Apply normalisation at the point where text enters your system, before storing or comparing it. Otherwise, two visually identical usernames can both be registered.'
            ],
            analogy: 'Two keys that open the same lock but have different shapes. A locksmith cuts both to a standard pattern so the doorman only has to know one.',
            code: 'const composed = "\\u00e9";\nconst decomposed = "e\\u0301";\nconsole.log(composed === decomposed, composed.length, decomposed.length);\nconsole.log(composed === decomposed.normalize("NFC"));\nconst stripped = decomposed.normalize("NFD").replace(/[\\u0300-\\u036f]/g, "");\nconsole.log(stripped);',
            output: 'It prints false 1 2, then true, then e.',
            note: 'Stripping accents is fine for search and URL slugs, but never for the name you display to the user.'
          },
          {
            heading: '5.2 localeCompare and Intl.Collator',
            paragraphs: [
              'a.localeCompare(b) returns a negative number, zero or a positive number, which is exactly what sort expects. You can pass a locale and options such as sensitivity: "base" to ignore case and accents, or numeric: true so "file2" comes before "file10".',
              'When sorting large arrays, build one Intl.Collator and pass its compare function. It avoids recreating locale data for every comparison and is faster.'
            ],
            analogy: 'Sorting a class register using the school rules for names rather than by the order of the letters in a computer table.',
            code: 'const names = ["zoe", "\\u00c9mile", "adam", "Zack", "\\u00e9mile"];\nconsole.log([...names].sort());\nconsole.log([...names].sort((a, b) => a.localeCompare(b)));\nconsole.log("a".localeCompare("A", undefined, { sensitivity: "base" }));\nconst byNumber = new Intl.Collator(undefined, { numeric: true });\nconsole.log(["file10", "file2", "file1"].sort(byNumber.compare));',
            output: 'It prints the default order Zack, adam, zoe, Émile, émile, then the language order adam, émile, Émile, Zack, zoe, then 0, then file1, file2, file10.',
            note: 'Locale-aware results depend on the runtime ICU data. If you need reproducible order across servers, pass an explicit locale.'
          }
        ]
      }
    ],
    challenge: 'Write isPalindrome(text) that ignores case, spaces and punctuation and returns true for "Was it a car or a cat I saw?" and false for "Library". Do not use a for loop.',
    solution: 'const isPalindrome = (text) => {\n  const letters = [...text.toLowerCase()].filter((ch) => /[a-z0-9]/.test(ch));\n  return letters.join("") === [...letters].reverse().join("");\n};\n\nconsole.log(isPalindrome("Was it a car or a cat I saw?")); // true\nconsole.log(isPalindrome("Library"));                       // false',
    miniProject: {
      title: 'Catalogue label maker for a library',
      description: [
        'A library receives book titles with stray spaces, accents and different cases. Build a script that sorts the titles the way a person would, creates a URL-friendly slug for each, pads the catalogue number, and shortens long titles without cutting a character in half.',
        'It combines template-free joining, normalisation, regular expressions, padStart and padEnd, code point aware slicing and localeCompare.'
      ],
      code: 'const books = [\n  { title: "  Caf\\u00e9 Society: A Short History  ", id: 7 },\n  { title: "The \\u00c5ngstr\\u00f6m Notes", id: 42 },\n  { title: "Zebra Crossing", id: 105 }\n];\n\nconst slugify = (text) =>\n  text\n    .normalize("NFD")\n    .replace(/[\\u0300-\\u036f]/g, "")\n    .trim()\n    .toLowerCase()\n    .replace(/[^a-z0-9]+/g, "-")\n    .replace(/^-|-$/g, "");\n\nconst shorten = (text, max) => {\n  const chars = [...text];\n  return chars.length > max ? chars.slice(0, max - 1).join("") + "~" : text;\n};\n\nbooks.sort((a, b) => a.title.trim().localeCompare(b.title.trim()));\nfor (const book of books) {\n  const code = "LIB-" + String(book.id).padStart(4, "0");\n  console.log(code, slugify(book.title).padEnd(28, "."), shorten(book.title.trim(), 16));\n}',
      output: 'It prints three lines: LIB-0007 cafe-society-a-short-history Café Society: A~, then LIB-0042 the-angstrom-notes padded with dots to 28 characters and the shortened title The Ångström No~, then LIB-0105 zebra-crossing padded with dots and Zebra Crossing.'
    },
    summary: [
      'Single quotes, double quotes and backticks all make strings; backticks add multi-line text and ${ } expressions.',
      'Escapes start with a backslash, and Windows paths or regex sources need doubled backslashes or String.raw.',
      'Strings are immutable: every edit builds a new string and index assignment does nothing.',
      'length counts UTF-16 code units, so emoji count as 2; use spread for code points and Intl.Segmenter for visible characters.',
      'Prefer slice over substring, use includes for presence tests, and remember indexOf returns -1 for a miss.',
      'replace changes the first match only; replaceAll or a regex with the g flag changes all of them.',
      'Normalise text before comparing it, and use localeCompare or Intl.Collator for human-facing sorting.'
    ],
    reviewQuestions: [
      {
        question: 'Why does "\\u{1F4DA}".length return 2?',
        answer: 'length counts UTF-16 code units. A code point above U+FFFF is stored as two units, a surrogate pair. Spreading the string or using codePointAt works on code points, so the spread gives one element.',
        code: 'const s = "\\u{1F4DA}";\nconsole.log(s.length, [...s].length); // 2 1'
      },
      {
        question: 'What is the difference between slice and substring?',
        answer: 'slice accepts negative indexes counted from the end and returns an empty string when start is greater than end. substring treats negatives as 0 and swaps the arguments if start is greater than end.',
        code: 'console.log("abcdef".slice(-3));        // def\nconsole.log("abcdef".substring(4, 1)); // bcd'
      },
      {
        question: 'How do you replace every occurrence of a substring?',
        answer: 'Use replaceAll("old", "new"), or replace with a regular expression that has the g flag. Plain replace with a string only changes the first match.'
      },
      {
        question: 'Why can two strings that look identical fail ===, and how do you fix it?',
        answer: 'They may use different Unicode representations of the same character, for example a composed é and e plus a combining accent. Call normalize("NFC") on both before comparing.'
      },
      {
        question: 'Why should you avoid the default sort() for names shown to users?',
        answer: 'It sorts by UTF-16 code unit values, so capitals come first and accented letters go to the end. Use localeCompare or Intl.Collator with the right locale.'
      }
    ],
    commonMistakes: [
      'Assuming length equals the number of visible characters.',
      'Slicing or reversing text with split("") and breaking emoji or other surrogate pairs.',
      'Using indexOf as a boolean and forgetting that 0 is falsy and -1 is truthy.',
      'Expecting replace with a string to change every match.',
      'Typing Windows paths with single backslashes and getting hidden escapes.',
      'Comparing user text without normalising it first.',
      'Sorting human names with the default sort().',
      'Ignoring the return value of string methods because the original never changes.'
    ],
    bestPractices: [
      'Use template literals when you build text from several pieces.',
      'Use slice, includes, startsWith and endsWith instead of indexOf and substring where possible.',
      'Normalise text at the boundary, then store and compare the normalised form.',
      'Use Intl.Segmenter when a limit applies to visible characters.',
      'Reuse a single Intl.Collator when sorting large lists.',
      'Use String.raw or doubled backslashes for paths and regular expression sources.',
      'Escape or parameterise any user text that ends up in HTML, SQL or a regular expression.',
      'Strip accents only for search keys and slugs, never for display text.'
    ],
    prerequisites: [
      'You should have read Methods of primitives so you know why a string value can call methods without being an object.',
      'You should be comfortable with arrays, because split, join and spread all produce or consume them.',
      'A little regular expression knowledge helps for replace, but every pattern used in this lesson is explained where it appears.'
    ],
    metaTitle: 'JavaScript Strings: Unicode, Slicing and Sorting | Learnbyte',
    metaDescription: 'JavaScript strings explained: template literals, escapes, UTF-16 length with emoji, slice, replaceAll, padStart, normalize and localeCompare sorting.',
    keywords: ['javascript strings', 'javascript template literals', 'javascript string length emoji', 'javascript replaceAll', 'javascript padStart', 'javascript localeCompare', 'javascript normalize'],
    level: 'beginner',
    readTime: 19,
    faq: [
      {
        question: 'How do I replace all occurrences of a string in JavaScript?',
        answer: 'Use str.replaceAll("old", "new"). With replace you need a regular expression with the g flag, such as /old/g.',
        code: 'console.log("a-b-c".replaceAll("-", "+")); // a+b+c'
      },
      {
        question: 'Why is the length of an emoji string 2 in JavaScript?',
        answer: 'Because length counts UTF-16 code units, and emoji outside the Basic Multilingual Plane use two. Spread the string to count code points, or use Intl.Segmenter for visible characters.'
      },
      {
        question: 'What is the difference between slice, substring and substr?',
        answer: 'slice and substring both take a start and an end index; slice supports negative indexes. substr takes a start and a length and is deprecated, so avoid it in new code.'
      },
      {
        question: 'How do I pad a number with leading zeros in JavaScript?',
        answer: 'Convert it to a string and use padStart, for example String(7).padStart(4, "0") gives 0007.',
        code: 'console.log(String(7).padStart(4, "0")); // 0007'
      }
    ],
    furtherReading: [
      { label: 'MDN: String', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String' },
      { label: 'MDN: Template literals', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Template_literals' },
      { label: 'MDN: Intl.Collator', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/Collator' },
      { label: 'MDN: Intl.Segmenter', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/Segmenter' },
      { label: 'ECMAScript specification: String type', url: 'https://tc39.es/ecma262/' }
    ],
    related: [
      { label: 'Data types overview', path: '/javascript/v1/primitives-data-types' },
      { label: 'Methods of primitives', path: '/javascript/v1/primitives-data-types/primitives' },
      { label: 'Numbers', path: '/javascript/v1/primitives-data-types/numbers' },
      { label: 'Arrays', path: '/javascript/v1/primitives-data-types/arrays' }
    ]
  }
};
