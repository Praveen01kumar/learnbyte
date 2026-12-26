import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `6. Advanced primitive patterns: brands, boundaries and what survives emit`,
  level: `advanced`,
  paragraphs: [
    `TypeScript compares types by shape, so to the checker an account id and a library card number are both just string. Swap two arguments in a call and the compiler stays silent. A brand fixes that by tagging a primitive with a phantom property that exists only in the type system, as in type AccountId = string & { readonly __brand: "AccountId" }. The tagged type is still a string for reading, but a plain string cannot be assigned to it, and neither can a different brand.`,
    `The mechanism is an intersection. string & { readonly __brand: "AccountId" } is the set of strings that also have that property, which no real string has, so the compiler needs your help to create one. You write exactly one function per brand that checks the input and applies a single type assertion, and the rest of the program receives values that have been through that gate. At runtime the brand is nothing: the emitted JavaScript contains the plain strings and no trace of the type, so brands cost no memory and no time.`,
    `That last fact is also the limit. Types are erased, so data that enters the program from JSON, an input element, an environment variable or a query string is whatever the sender decided to type. The compiler cannot see that boundary. You need typeof checks and format checks there, and you apply the brand only after the check passes. This topic covers the brand patterns, the validating constructor, and a few related details about primitives, such as bigint on the wire, String.raw and locale-aware output.`
  ],
  analogy: `A library cuts a coloured sticker onto every card only after the desk clerk has checked the holder's identity. A card without a sticker looks almost the same, but the self-service gate only accepts stickers. The sticker adds no weight to the card. It just proves that a check happened at the desk.`,
  wrongCode: `type AccountId = string & { readonly __brand: "AccountId" };
type Cents = number & { readonly __brand: "Cents" };

const toAccountId = (raw: string): AccountId => raw as AccountId;
const toCents = (raw: number): Cents => raw as Cents;

function debit(account: AccountId, amount: Cents): string {
  return \`\${account} debited \${amount}\`;
}

console.log(debit(toCents(500), toAccountId("ACC-1042")));`,
  compilerError: `index.ts(11,19): error TS2345: Argument of type 'Cents' is not assignable to parameter of type 'AccountId'.
  Type 'Cents' is not assignable to type 'string'.`,
  code: `type AccountId = string & { readonly __brand: "AccountId" };
type Cents = number & { readonly __brand: "Cents" };

const toAccountId = (raw: string): AccountId => raw as AccountId;
const toCents = (raw: number): Cents => raw as Cents;

function debit(account: AccountId, amount: Cents): string {
  return \`\${account} debited \${amount}\`;
}

console.log(debit(toAccountId("ACC-1042"), toCents(500)));`,
  compilerResult: `No errors. Both arguments are now in the right order, and the brands cannot be mixed up.`,
  output: `ACC-1042 debited 500`,
  note: `The error names the intersection type on the offending argument. Read it as "this number carries the wrong tag for the slot".`,
  mistakes: [
    `Scattering as AccountId casts through the code instead of keeping one constructor function. Every extra cast is an unchecked promise.`,
    `Branding a value that has not been validated, for instance by writing the cast directly on the result of JSON.parse.`,
    `Doing arithmetic on branded numbers and expecting the brand to survive. (a + b) is plain number again, so the result has to go through the constructor or a helper.`
  ],
  edgeCases: [
    `The __brand property is a phantom. Reading id.__brand compiles and gives undefined at runtime, because no such property was ever created. Never read it.`,
    `A string key such as __brand can clash with a real property of that name. A unique symbol key, shown in 6.2, cannot, and a declared-only symbol produces no runtime code at all.`,
    `Intl.NumberFormat objects are costly to build, so create one per locale and reuse it, instead of calling toLocaleString inside a loop. Calling toLocaleString with no locale uses whatever the host machine uses, which makes tests flaky between laptops and servers; pass the locale explicitly.`,
    `Primitives are values: assigning one copies it, comparing with === compares contents, and a branded string weighs the same as a plain one. Strings built with += in a loop are fine in current engines, which use rope structures internally, and an array joined at the end only wins when you already hold the pieces. Measure before you rewrite working code.`
  ],
  subsections: [
    {
      heading: `6.1 Branded strings and numbers with constructor helpers`,
      level: `advanced`,
      paragraphs: [
        `A constructor helper is a function whose only job is to turn a raw primitive into a branded one, and to refuse the input if it is not valid. For cents that means a safe integer that is not negative. The helper throws a RangeError otherwise, so a bad amount stops at the first line that creates it, not three function calls later in a ledger update.`,
        `Arithmetic needs a thought. Adding two Cents gives a number, since TypeScript treats the intersection like its base type for operators, and assigning that number back to Cents is rejected with TS2322. A tiny helper such as addCents performs the sum and then applies the brand again. That single cast is justified because the inputs were already branded and the sum of two valid amounts is valid.`,
        `Look at the emitted JavaScript below. The type aliases are gone, the functions have lost their annotations and the casts have become plain expressions. All the safety was spent at compile time, which is exactly why runtime validation in the constructor is not optional.`
      ],
      analogy: `A cash drawer is counted before the shift and the slip is stapled to it. Adding two counted bundles and putting the sum back in the drawer requires a fresh count, because the stapled slip only covers what was originally counted.`,
      wrongCode: `type Cents = number & { readonly __brand: "Cents" };

const cents = (value: number): Cents => value as Cents;
const rent = cents(12000);
const topUp = cents(2550);
const total: Cents = rent + topUp;
console.log(total);`,
      compilerError: `index.ts(6,7): error TS2322: Type 'number' is not assignable to type 'Cents'.
  Type 'number' is not assignable to type '{ readonly __brand: "Cents"; }'.`,
      code: `type Cents = number & { readonly __brand: "Cents" };

function cents(value: number): Cents {
  if (!Number.isSafeInteger(value) || value < 0) {
    throw new RangeError(\`bad cents: \${value}\`);
  }
  return value as Cents;
}

function addCents(a: Cents, b: Cents): Cents {
  return (a + b) as Cents;
}

console.log(addCents(cents(12000), cents(2550)));
try {
  cents(10.5);
} catch (problem) {
  if (problem instanceof RangeError) console.log(problem.message);
}`,
      compilerResult: `No errors. The brand has no emitted code, and the validation in cents() is the only protection at runtime.`,
      emittedJs: `function cents(value) {
    if (!Number.isSafeInteger(value) || value < 0) {
        throw new RangeError(\`bad cents: \${value}\`);
    }
    return value;
}
function addCents(a, b) {
    return (a + b);
}
console.log(addCents(cents(12000), cents(2550)));
try {
    cents(10.5);
}
catch (problem) {
    if (problem instanceof RangeError)
        console.log(problem.message);
}`,
      output: `14550
bad cents: 10.5`,
      note: `Keep branded helpers in one small module and do not export the raw cast. If code elsewhere can write as Cents, the brand stops meaning anything.`
    },
    {
      heading: `6.2 unique symbol brands for nominal typing`,
      level: `advanced`,
      paragraphs: [
        `A string key like __brand works, but it leaves a property named __brand in every hover tooltip, and a real object that happens to have that property would pass for the brand. A sturdier pattern keys the phantom property with a unique symbol that is declared and never created. declare const brandKey: unique symbol makes a symbol type without emitting any JavaScript, so nothing can ever clash with it.`,
        `With that in place a reusable Brand helper type is a one-liner, written as type Brand<Base, Name extends string> = Base & { readonly [brandKey]: Name }. Every new nominal type costs one line. The checker now treats AccountId and TicketCode as unrelated types even though both are strings underneath, and mixing them gives TS2345 with both names in the message.`,
        `This is a convention, not a language feature. TypeScript is structural and has no opaque types, so branding is what the community uses. Newer compilers do not change that. If you want the same effect for classes, a class with a private field is nominal by construction, which is a topic for later lessons.`
      ],
      analogy: `Two key rings in a library office, one for the staff room and one for the archive, both hold ordinary brass keys. The tag on the ring, not the key's shape, is what stops an assistant from trying the archive key in the staff room door.`,
      wrongCode: `declare const brandKey: unique symbol;
type Brand<Base, Name extends string> = Base & { readonly [brandKey]: Name };
type AccountId = Brand<string, "AccountId">;
type TicketCode = Brand<string, "TicketCode">;

const toAccountId = (raw: string): AccountId => raw as AccountId;
const toTicketCode = (raw: string): TicketCode => raw as TicketCode;

function closeAccount(id: AccountId): string {
  return \`closed \${id}\`;
}

console.log(closeAccount(toTicketCode("TCK-5521")));`,
      compilerError: `index.ts(13,26): error TS2345: Argument of type 'TicketCode' is not assignable to parameter of type 'AccountId'.
  Type 'TicketCode' is not assignable to type '{ readonly [brandKey]: "AccountId"; }'.
    Types of property '[brandKey]' are incompatible.
      Type '"TicketCode"' is not assignable to type '"AccountId"'.`,
      code: `declare const brandKey: unique symbol;
type Brand<Base, Name extends string> = Base & { readonly [brandKey]: Name };
type AccountId = Brand<string, "AccountId">;
type TicketCode = Brand<string, "TicketCode">;

const toAccountId = (raw: string): AccountId => raw as AccountId;
const toTicketCode = (raw: string): TicketCode => raw as TicketCode;

function closeAccount(id: AccountId): string {
  return \`closed \${id}\`;
}

console.log(closeAccount(toAccountId("ACC-7001")), toTicketCode("TCK-5521"));`,
      compilerResult: `No errors. brandKey is declared with declare, so the emitted JavaScript has no variable for it.`,
      emittedJs: `const toAccountId = (raw) => raw;
const toTicketCode = (raw) => raw;
function closeAccount(id) {
    return \`closed \${id}\`;
}
console.log(closeAccount(toAccountId("ACC-7001")), toTicketCode("TCK-5521"));`,
      output: `closed ACC-7001 TCK-5521`,
      note: `A declare const without an initializer is a promise that something exists at runtime. For a type-level key that is never read this is safe, and it is the reason the emit above has no brandKey line.`
    },
    {
      heading: `6.3 Validating at the boundary, where types stop helping`,
      level: `advanced`,
      paragraphs: [
        `Everything the compiler knows about your data comes from the code it can read. Values that come from outside are different: a JSON body, a query string, a form field. TypeScript lets you write const input: string = JSON.parse(text), and it will believe you, because JSON.parse returns a type that is assignable to everything. The annotation is a claim, not a check.`,
        `The remedy is a parse function that accepts the broadest plausible input and returns either the branded type or null. Inside, typeof narrows the raw value to a string, a trimmed and normalized copy goes through a format test, and only then is the brand applied. A caller that gets null has to decide what to do, and a caller that gets AccountId can trust it without testing again. This approach, parsing once instead of validating repeatedly, keeps the checks at the edge and lets the interior of the program be small.`,
        `Choose the raw type honestly. Here it is a union of primitives, because a form can hand you text, a number from a spinner, a checkbox boolean or nothing at all. Writing the union forces the typeof branches and documents what you really expect. Assigning a literal straight to the brand, as in const id: AccountId = "ACC-1042", is rejected with TS2322, which is how the compiler makes you go through the parse function.`
      ],
      analogy: `A box office checks the name on a booking against the list before it hands over the wristband. The wristband is not the booking, but it is proof the check was made, and a visitor holding one is waved through each gate without a second check.`,
      wrongCode: `type AccountId = string & { readonly __brand: "AccountId" };

const id: AccountId = "ACC-1042";
console.log(id);`,
      compilerError: `index.ts(3,7): error TS2322: Type 'string' is not assignable to type 'AccountId'.
  Type 'string' is not assignable to type '{ readonly __brand: "AccountId"; }'.`,
      code: `type RawField = string | number | boolean | null | undefined;
type AccountId = string & { readonly __brand: "AccountId" };

function parseAccountId(raw: RawField): AccountId | null {
  if (typeof raw !== "string") return null;
  const trimmed = raw.trim().toUpperCase();
  return /^ACC-\\d{4}$/.test(trimmed) ? (trimmed as AccountId) : null;
}

const attempts: RawField[] = ["acc-1042", " ACC-7 ", 1042, null, undefined, true];
for (const attempt of attempts) {
  console.log(JSON.stringify(attempt), "->", parseAccountId(attempt) ?? "rejected");
}`,
      compilerResult: `No errors. The only cast sits in the function that has just proved the format, and the return type forces callers to handle null.`,
      output: `"acc-1042" -> ACC-1042
" ACC-7 " -> rejected
1042 -> rejected
null -> rejected
undefined -> rejected
true -> rejected`,
      note: `Return null or a result object instead of throwing when bad input is normal, as with forms. Throw when it signals a bug, as in the cents constructor.`
    },
    {
      heading: `6.4 Safe integers, bigint on the wire, String.raw and locale-aware output`,
      level: `advanced`,
      paragraphs: [
        `Four small tools finish the picture. For number, Number.isSafeInteger answers whether a value is a whole number that a double represents exactly, which is the test you want for counts and for money in cents. For bigint, the safest wire format is a decimal string: convert with toString on the sending side, and rebuild with BigInt(text) on the receiving side, with a try block around it since BigInt("abc") throws a SyntaxError.`,
        `String.raw is a tag for template literals that leaves backslashes alone, so String.raw applied to the text C:\\wallet\\exports\\new keeps every character as typed. It is handy for Windows paths and for regular-expression source text, where doubled backslashes are hard to read. Remember that it is a tag, not a function that takes a normal string. Handing it a regular string literal is a type error.`,
        `Finally, formatting for people is a locale question. The same number prints as 1,234,567.891 in en-US and 1.234.567,891 in de-DE. Pass the locale explicitly and keep the formatter around. When the JSON field says number but the value is a bigint, the compiler stops you: assigning a bigint to a number annotation fails with TS2322, which is a useful reminder that the wire format is a decision, not an accident.`
      ],
      analogy: `A currency exchange counter writes a very large amount on the receipt in words as well as digits, so no digit can be misread or dropped when the paper is photocopied. Sending a bigint as a decimal string does the same job for a JSON payload.`,
      wrongCode: `const hugeBalance = 12_345_678_901_234_567_890n;
const wireBalance: number = hugeBalance;
console.log(wireBalance);`,
      compilerError: `index.ts(2,7): error TS2322: Type 'bigint' is not assignable to type 'number'.`,
      code: `const rawFolder = String.raw\`C:\\wallet\\exports\\new\`;
console.log(rawFolder, rawFolder.length);

const hugeBalance = 12_345_678_901_234_567_890n;
const wire = JSON.stringify({ balance: hugeBalance.toString() });
const parsed: { balance: string } = JSON.parse(wire);
console.log(wire, BigInt(parsed.balance) === hugeBalance);

const isSafeMoney = (value: number): boolean => Number.isSafeInteger(value) && value >= 0;
console.log(isSafeMoney(1999), isSafeMoney(1999.5), isSafeMoney(2 ** 53));
console.log(new Intl.NumberFormat("en-US").format(1234567.891), new Intl.NumberFormat("de-DE").format(1234567.891));`,
      compilerResult: `No errors. The annotation on JSON.parse is a promise rather than a check, which is why BigInt() sits in a place where a bad string could throw.`,
      output: `C:\\wallet\\exports\\new 21
{"balance":"12345678901234567890"} true
true false false
1,234,567.891 1.234.567,891`,
      note: `The annotated JSON.parse result is the same trust-me move as a cast. In real code, run the parsed fields through the validators from 6.3.`
    }
  ]
};
