import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `3. bigint and symbol: the two newer primitives`,
  level: `intermediate`,
  paragraphs: [
    `bigint holds a whole number of any size, and symbol holds a value that is guaranteed to be unique. They arrived in different years and solve unrelated problems, but they share a trait: both are written in lowercase, both are primitives, and both behave in ways that surprise people who expect them to act like number and string. You will not need them every day. When you do need them, ordinary number or string quietly gives the wrong answer.`,
    `A bigint is stored by the engine as an arbitrary-precision integer, not as a double, so 9007199254740993n is exact where the same literal without the n is rounded. The price is speed and flexibility. Arithmetic on bigint is slower, it allocates, and it refuses to mix with number: the checker reports TS2365 when you add a bigint and a number, and the engine throws a TypeError if the check is bypassed. A symbol is a reference-like primitive. Two calls to Symbol("card") give two different values, and the text inside is only a description for humans.`,
    `The syntax is const serial: bigint = 42n and const marker: symbol = Symbol("marker"). TypeScript adds one extra type for symbols, unique symbol, which pins a const to one specific symbol value. Both bigint literals and symbols have compile-time requirements. Literals need target ES2020 or newer, and Symbol needs a library that defines it, which every default target above ES5 supplies.`
  ],
  analogy: `A bigint is a ledger with unlimited pages, so the numbers never wrap around, but you need a separate ledger for decimals. A symbol is a numbered stub from an event raffle: two stubs may both be printed with the words Lucky Draw, yet only one number wins.`,
  wrongCode: `const ticketsIssued = 9_007_199_254_740_993n;
const batchSize = 500;
const nextTotal = ticketsIssued + batchSize;
console.log(nextTotal);`,
  compilerError: `index.ts(3,19): error TS2365: Operator '+' cannot be applied to types '9007199254740993n' and '500'.`,
  code: `const ticketsIssued = 9_007_199_254_740_993n;
const batchSize = 500;
const nextTotal = ticketsIssued + BigInt(batchSize);

console.log(nextTotal, nextTotal / 4n, nextTotal % 4n);
console.log(5n / 2n, (-5n) / 2n, 2n ** 70n);
console.log(1n < 2, typeof nextTotal);`,
  compilerResult: `No errors. The compiler infers bigint for every result, and division truncates toward zero, as the second line shows.`,
  output: `9007199254741493n 2251799813685373n 1n
2n -2n 1180591620717411303424n
true bigint`,
  note: `Comparison with < and > works between number and bigint, but === and == between them is rejected at compile time with TS2367.`,
  mistakes: [
    `Adding, subtracting or comparing with === a bigint and a number. Convert one side on purpose, using BigInt(n) or Number(big).`,
    `Passing a bigint to a Math function. Math.abs(-5n) fails with TS2345 and throws "Cannot convert a BigInt value to a number" if it runs.`,
    `Writing new Symbol("x"). Symbol is a function, not a constructor, so the call throws at runtime and the compiler flags it.`
  ],
  edgeCases: [
    `BigInt(1.5) throws a RangeError, and +1n throws a TypeError, because unary plus is defined as a conversion to number that bigint refuses.`,
    `Converting back with Number(big) silently drops precision beyond 2 to the power 53, so keep large values as bigint for as long as you can.`,
    `A symbol cannot be turned into a string by concatenation: "x" + symbolValue throws "Cannot convert a Symbol value to a string". Read .description or call toString() explicitly.`,
    `Performance note: bigint arithmetic allocates a new heap value for results, which makes tight numeric loops several times slower than the same loop on number. Use it for exact identity and totals, not for vectors of measurements.`
  ],
  subsections: [
    {
      heading: `3.1 bigint literals, the ES2020 target and the BigInt() function`,
      level: `intermediate`,
      paragraphs: [
        `A bigint literal is a run of digits with a trailing n. The syntax needs a runtime that can parse it, so tsc refuses to compile the literal when your target is lower than ES2020. The message is TS2737, BigInt literals are not available when targeting lower than ES2020. The fix is a higher target in tsconfig.json, which is what most projects should do anyway.`,
        `If you are stuck on an older target, you can still create bigint values with the function BigInt(), passed a number or a numeric string. That needs the library declarations for it, which you add with the lib option, so the example below declares lib ES2020 next to a target of ES2017. The runtime still has to provide BigInt, and Node 20 does. This route is a stopgap rather than a style.`,
        `Why would you reach for bigint at all? Because number silently loses exactness above 9007199254740991, as the second line of the output shows: two different integer literals compare equal. A library card number or a ticket serial issued by a counter shared between many servers can easily pass that limit, and a bigint keeps every digit.`
      ],
      analogy: `Think of the notebook at a library desk where the last-issued membership number is written down. A pocket calculator with a small display starts rounding the long numbers, so two members end up with the same number. A paper ledger, which simply keeps adding columns, never has that problem.`,
      tsconfig: `{
  "compilerOptions": {
    "target": "ES2017",
    "lib": ["ES2020", "DOM"],
    "strict": true
  }
}`,
      wrongCode: `const firstCard = 9007199254740993n;
console.log(firstCard);`,
      compilerError: `index.ts(1,19): error TS2737: BigInt literals are not available when targeting lower than ES2020.`,
      code: `const firstCard = BigInt("9007199254740993");
const nextCard = firstCard + BigInt(1);

console.log(firstCard, nextCard, typeof nextCard);
console.log(9007199254740993 === 9007199254740992, firstCard === nextCard);`,
      compilerResult: `No errors. With target ES2017 the literal 9007199254740993n is rejected, but the BigInt() function form compiles when lib includes ES2020.`,
      output: `9007199254740993n 9007199254740994n bigint
true false`,
      note: `Raising the target to ES2020 or newer is almost always the better answer. Mixing an old target with a patched lib setting confuses the next developer.`
    },
    {
      heading: `3.2 bigint versus BigInt, and why JSON.stringify throws`,
      level: `intermediate`,
      paragraphs: [
        `Just like string and String, bigint has a capital-letter twin. BigInt with a capital B is the name of the global function and of the wrapper object type, and annotating a variable with it gets you the same complaint: the BigInt wrapper type is not assignable to bigint (TS2322). The advice from the first topic about String and Boolean applies word for word.`,
        `The more practical surprise is JSON. JSON has no integer type of arbitrary size, and the designers of JavaScript decided that serializing a bigint should fail loudly instead of guessing. JSON.stringify throws TypeError: Do not know how to serialize a BigInt. A replacer function that turns bigint into a string is the usual fix, and it is typed so that typeof value === "bigint" narrows the value inside the callback.`,
        `So when is bigint the right choice? Use it for identifiers and counters that can exceed 2 to the power 53, for exact integer totals in the smallest currency unit when the total itself may be enormous, and for talking to systems that already use 64-bit integers. Avoid it for ordinary counts and prices. Most APIs expect number or string, and every bigint you cross a boundary with needs a conversion.`
      ],
      analogy: `A very long booking reference does not fit into the small numeric box on a paper form. You copy it as text into a wider field and read it back as text later, but you never try to do arithmetic on the form box.`,
      wrongCode: `const cardSerial: BigInt = 5n;
const comparable: bigint = cardSerial;
console.log(comparable);`,
      compilerError: `index.ts(2,7): error TS2322: Type 'BigInt' is not assignable to type 'bigint'.`,
      code: `const cardSerial: bigint = 9007199254740993n;
const holderRecord = { holder: "Riya", cardSerial };

try {
  JSON.stringify(holderRecord);
} catch (problem) {
  if (problem instanceof TypeError) console.log(problem.message);
}

const json = JSON.stringify(holderRecord, (_key, value) =>
  typeof value === "bigint" ? value.toString() : value
);
console.log(json);`,
      compilerResult: `No errors. The replacer is contextually typed by lib, and the typeof check narrows value to bigint before toString() is called.`,
      output: `Do not know how to serialize a BigInt
{"holder":"Riya","cardSerial":"9007199254740993"}`,
      note: `Parsing is the mirror problem. JSON.parse gives you a string or a lossy number back, so call BigInt(text) on the receiving side and agree on that in your API docs.`
    },
    {
      heading: `3.3 Symbols: values that are only equal to themselves`,
      level: `intermediate`,
      paragraphs: [
        `You create a symbol by calling Symbol(), with an optional description. Each call returns a new value that is equal to nothing else, even to another symbol made with the same description. Symbols can be used as property keys, and a property keyed by a symbol will not collide with any string key or with a symbol from a different library. That makes them handy for metadata that you do not want to show up in a casual loop.`,
        `Symbol-keyed properties are invisible to the usual enumeration tools. for...in skips them, Object.keys and Object.entries skip them, and JSON.stringify leaves them out. Object.getOwnPropertySymbols is the call that finds them, and Reflect.ownKeys lists strings and symbols together. This is closer to privacy by obscurity than to real privacy, because anybody holding the object can still ask for the symbols.`,
        `There is also a global symbol registry. Symbol.for("card") looks up a symbol by key and creates it only the first time, so two modules calling Symbol.for with the same key get the very same symbol, even across iframes. Use it when you really do need a shared identity, and use a plain Symbol() the rest of the time. The read-only description property, added in ES2019, gives you the label back.`
      ],
      analogy: `Two library cards might both be printed with the word Member, but each belongs to exactly one borrower. Symbol("card") is such a card, and the printed word is the description. A registry symbol is the shared reader number that every branch of the library agrees on.`,
      wrongCode: `const first = Symbol("card");
const second = Symbol("card");
if (first === second) {
  console.log("same card");
}`,
      compilerError: `index.ts(3,5): error TS2367: This comparison appears to be unintentional because the types 'typeof first' and 'typeof second' have no overlap.`,
      code: `const internalNote = Symbol("internalNote");
const libraryCard = { holder: "Riya", booksOut: 3, [internalNote]: "late fee waived" };

console.log(Object.keys(libraryCard), JSON.stringify(libraryCard));
console.log(libraryCard[internalNote], internalNote.description);
console.log(Object.getOwnPropertySymbols(libraryCard).length);
console.log(Symbol("card") === Symbol("card"), Symbol.for("card") === Symbol.for("card"));

for (const key in libraryCard) console.log("key:", key);`,
      compilerResult: `No errors. Because internalNote is a const, the checker gives libraryCard[internalNote] the type string.`,
      output: `[ 'holder', 'booksOut' ] {"holder":"Riya","booksOut":3}
late fee waived internalNote
1
false true
key: holder
key: booksOut`,
      note: `In the wrong version, the two constants have different unique symbol types, so TS2367 appears at compile time without ever running the code.`
    },
    {
      heading: `3.4 unique symbol and the well-known symbols`,
      level: `advanced`,
      paragraphs: [
        `TypeScript has a special type called unique symbol that you can only use on a const declaration or a readonly static property. It means this exact symbol and no other, which is what lets a symbol be used as a property key in an interface or a class. Declaring let marker: unique symbol = Symbol() is rejected with TS1332, because a let could be reassigned to some other symbol and the uniqueness would be lost. Writing const marker = Symbol() infers the same thing automatically.`,
        `The well-known symbols are built-in symbols that let your own objects take part in language features. Symbol.iterator makes an object work in for...of, Symbol.toPrimitive controls how it turns into a string or a number, and Symbol.toStringTag changes the middle word of Object.prototype.toString output. You have been using them already: arrays and strings are iterable because they carry a Symbol.iterator method.`,
        `The example below makes a fine amount that prints as text in a template string and as cents under unary plus. The hint argument tells you which conversion was requested. Treat this as an advanced corner for library authors; application code seldom needs more than iterators.`
      ],
      analogy: `A library has a shelf with a lock that only one specific brass key fits. The word unique symbol on a key means this key, not any brass key, and the well-known symbols are the standard-sized keyholes that every shelf in the building agrees to have: one for borrowing, one for the label, one for the receipt.`,
      wrongCode: `let cardMarker: unique symbol = Symbol("card");
console.log(cardMarker.description);`,
      compilerError: `index.ts(1,5): error TS1332: A variable whose type is a 'unique symbol' type must be 'const'.`,
      code: `const cardSecret: unique symbol = Symbol("cardSecret");

interface LibraryCard {
  holder: string;
  [cardSecret]: string;
}

class FineAmount {
  constructor(private readonly cents: number) {}
  [Symbol.toPrimitive](hint: string): number | string {
    return hint === "string" ? \`\${this.cents / 100} rupees\` : this.cents;
  }
  get [Symbol.toStringTag](): string {
    return "FineAmount";
  }
}

const card: LibraryCard = { holder: "Riya", [cardSecret]: "pin-4821" };
const fine = new FineAmount(250);
console.log(card[cardSecret], typeof cardSecret);
console.log(\`\${fine}\`, +fine, Object.prototype.toString.call(fine));`,
      compilerResult: `No errors. The unique symbol annotation is allowed on a const and lets the interface use it as a key.`,
      output: `pin-4821 symbol
2.5 rupees 250 [object FineAmount]`,
      note: `The symbol description appears in debugging output such as Symbol(cardSecret). It is a label only and carries no security.`
    }
  ]
};
