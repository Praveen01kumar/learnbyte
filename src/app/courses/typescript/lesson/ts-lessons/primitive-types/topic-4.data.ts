import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `4. null and undefined: describing a value that is not there`,
  level: `intermediate`,
  paragraphs: [
    `Both null and undefined mean there is nothing here, and JavaScript produces them in different situations. undefined is what the language gives you when nothing was ever put in a place: a variable declared without a value, a function that falls off its end without returning, an object property that does not exist, an array index past the end. null is something a developer writes on purpose to say this slot is empty and I know it. In a library system, a card with no photo on file is null, and a member whose record has not been fetched yet is undefined.`,
    `What the type system does with them depends on one flag. With strictNullChecks on, which is part of the strict family since TypeScript 2.0, null and undefined are their own types and no other type contains them. A string is only ever text, and a value that might be missing has to be written string | null or string | undefined. The checker then tracks your if statements, which is called control flow analysis, and narrows the union as you go. With the flag off, both values sneak into every type and the checker stops helping.`,
    `The syntax you will use all the time is small: T | null, an optional property name?: T, the optional chaining operator ?., the nullish coalescing operator ??, and the non-null assertion operator !. The errors are just as easy to recognise. Assigning a maybe-missing value to a plain type fails with TS2322, and reading through a value that could be missing fails with TS18047, 'x' is possibly 'null', or TS18048 for undefined. Older compilers printed TS2531 and TS2532 for the same situations, so you may meet those codes in tutorials.`
  ],
  analogy: `A library shelf has a slot where no book was ever shelved. That is undefined: nobody put anything there. A slot with a slip reading "withdrawn from circulation" is null, because somebody made a decision about it. A careful assistant looks at the slot before reaching in.`,
  wrongCode: `function findCardHolder(cardNumber: number): string | null {
  if (cardNumber === 1001) return "Riya Kapoor";
  return null;
}

const holder: string = findCardHolder(1003);
console.log(holder.toUpperCase());`,
  compilerError: `index.ts(6,7): error TS2322: Type 'string | null' is not assignable to type 'string'.
  Type 'null' is not assignable to type 'string'.`,
  code: `function findCardHolder(cardNumber: number): string | null {
  if (cardNumber === 1001) return "Riya Kapoor";
  if (cardNumber === 1002) return "Dev Menon";
  return null;
}

const holder = findCardHolder(1003);
console.log(holder === null ? "no such card" : holder.toUpperCase());
console.log(findCardHolder(1001)?.toUpperCase());`,
  compilerResult: `No errors. After the === null check, holder is narrowed to string inside the second branch of the conditional.`,
  output: `no such card
RIYA KAPOOR`,
  note: `Read the error top to bottom. The first line says string | null is not assignable to string, and the second line pinpoints that null is the member that does not fit.`,
  mistakes: [
    `Declaring a variable as string when a lookup can legitimately return nothing. Say so in the return type and let callers deal with it.`,
    `Using null and undefined interchangeably within one codebase. Pick one for return values from your own functions (null is a popular choice), and keep undefined for things the language itself produces.`,
    `Writing x === undefined to catch a null value, or the opposite. The strict operators treat them as different values, so a test for one lets the other through.`
  ],
  edgeCases: [
    `typeof null is "object", a mistake from the first version of JavaScript that cannot be fixed without breaking the web. Test for null with === null, never with typeof.`,
    `JSON.stringify drops object properties whose value is undefined, keeps properties whose value is null, and turns undefined inside an array into null. A round trip through JSON therefore changes the shape of your data.`,
    `The optional property syntax name?: string means the property may be absent, which reads back as undefined. The flag exactOptionalPropertyTypes (TypeScript 4.4) makes absent and explicitly undefined different things, which is covered in the optional and readonly lesson.`
  ],
  subsections: [
    {
      heading: `4.1 Where undefined comes from, and what null is for`,
      level: `beginner`,
      paragraphs: [
        `There are five common sources of undefined, and you should be able to name them on demand. A variable declared with let and no initial value holds undefined until you assign. A function without a return statement, or one whose branches do not all return, hands back undefined. A property that was never set reads as undefined. An index past the end of an array reads as undefined too. And an optional parameter that the caller left out is undefined inside the function.`,
        `null is simpler because only you write it. It is the conventional way to say a value is intentionally absent, for example a library card whose photo field was cleared, or a database column that allows NULL. The two compare equal under loose equality (null == undefined is true) and unequal under strict equality, and they have different typeof results, "object" for null and "undefined" for undefined.`,
        `One thing TypeScript will not do for you is type out-of-range array reads as possibly undefined. A string array indexed at 5 is typed string, even though the real value is undefined. The compiler flag noUncheckedIndexedAccess (TypeScript 4.1) adds undefined to every indexed read, at the cost of more checks in your code. Use it in projects that handle untrusted lists.`
      ],
      analogy: `A student attendance sheet has three kinds of empty box. A box left blank because the register was never opened is undefined. A box with a dash that means absent with leave is null. And a box with a tick shows the student is present, which is a real value.`,
      wrongCode: `const profile: { holder: string; nickname?: string } = { holder: "Riya" };
const nickname: string = profile.nickname;
console.log(nickname);`,
      compilerError: `index.ts(2,7): error TS2322: Type 'string | undefined' is not assignable to type 'string'.
  Type 'undefined' is not assignable to type 'string'.`,
      code: `let reservedFor: string | undefined;

function lookupHolder(cardNumber: number) {
  if (cardNumber === 1001) return "Riya";
}

const profile: { holder: string; nickname?: string } = { holder: "Riya" };
const shelf = ["atlas", "novel"];

console.log(reservedFor, lookupHolder(2), profile.nickname, shelf[5]);
console.log(typeof undefined, typeof null, null === undefined, null == undefined);
console.log(void 0 === undefined);`,
      compilerResult: `No errors. The inferred return type of lookupHolder is string | undefined, and shelf[5] is typed string even though it is undefined at runtime.`,
      output: `undefined undefined undefined undefined
undefined object false true
true`,
      note: `The expression void 0 always evaluates to undefined. Compilers and minifiers write it because the name undefined could in theory be shadowed in a function scope.`
    },
    {
      heading: `4.2 strictNullChecks on and off`,
      level: `intermediate`,
      paragraphs: [
        `Turning strictNullChecks off, either alone or by not using strict, changes the meaning of every type in the file. Both null and undefined become members of every other type, so let holder: string = null compiles without a murmur. The program then crashes at the first use, with a TypeError saying that you cannot read properties of null. The compiler had everything it needed to warn you and it was told not to.`,
        `The example below is compiled with strictNullChecks set to false. It passes the compiler and then fails when run, and the message is the same one you meet in production logs. Under strict mode, which this course uses everywhere else, the first two lines would each stop with TS2322 and the crash could never be written.`,
        `Migrating an old codebase is a common reason to meet this flag. The usual plan is to turn it on, count the errors, and fix them file by file with the techniques of the next two subtopics. The flag does not change the emitted JavaScript at all. It only decides how many of your mistakes are reported before you ship.`
      ],
      analogy: `A building with a door guard who checks every visitor against a list is strictNullChecks. With the guard sent home, everyone can walk in, including people who were never invited, and you find out about them when something goes missing.`,
      diagram: `strictNullChecks: false
  string  = every piece of text, plus null, plus undefined
  number  = every number, plus null, plus undefined

strictNullChecks: true
  string         = every piece of text
  string | null  = every piece of text, plus null`,
      tsconfig: `{
  "compilerOptions": {
    "target": "ES2022",
    "strict": true,
    "strictNullChecks": false
  }
}`,
      code: `let holder: string = null;
let renewals: number = undefined;

function shout(text: string): string {
  return text.toUpperCase();
}

try {
  shout(holder);
} catch (problem) {
  if (problem instanceof TypeError) console.log(problem.message);
}
console.log(holder, renewals);`,
      compilerResult: `No errors. This compiles only because strictNullChecks is false. With it on, the first two lines fail with TS2322.`,
      output: `Cannot read properties of null (reading 'toUpperCase')
null undefined`,
      note: `Strict mode with this one flag turned off is a half-way house. Set it back on as soon as the remaining files are fixed, because every new line written under the lax setting adds to the pile.`
    },
    {
      heading: `4.3 Optional chaining, nullish coalescing and the || trap`,
      level: `intermediate`,
      paragraphs: [
        `The optional chaining operator ?. stops evaluating the moment its left side is null or undefined and yields undefined for the whole chain. It works on property access, method calls and indexing, so nickname?.trim().toUpperCase() is safe even when nickname is missing. Notice that the rest of the chain is skipped too: you do not need a ?. before every dot, only at the points where a value might genuinely be absent.`,
        `The nullish coalescing operator ?? supplies a default when the left side is null or undefined, and only then. That is the difference from ||, which replaces every falsy value: 0, an empty string, false and NaN as well. A fine of 0 cents is a real amount, so fineCents || 5000 would charge a member who owes nothing. Writing ?? gets the intent right, and it has been available since TypeScript 3.7, together with optional chaining.`,
        `The emitted JavaScript depends on the target. For ES2020 and later the operators are passed through. For lower targets tsc expands them into explicit comparisons that contain void 0, which is what the emitted code below shows, because this block uses target ES2019. Reading the expansion is a good way to confirm that ?? tests for null and undefined only.`
      ],
      analogy: `A ticket desk that offers the standard seat only to a visitor who gives no seat preference at all is using ??. A desk that hands out the standard seat to anyone whose answer looks empty, even a visitor who explicitly asked for row 0, is using ||.`,
      tsconfig: `{
  "compilerOptions": {
    "target": "ES2019",
    "strict": true
  }
}`,
      wrongCode: `function shoutHolder(holder: string | null): string {
  return holder.toUpperCase();
}`,
      compilerError: `index.ts(2,10): error TS18047: 'holder' is possibly 'null'.`,
      code: `function defaultFee(fineCents: number | null): number[] {
  return [fineCents || 5000, fineCents ?? 5000];
}

function nicknameLabel(nickname: string | null | undefined): string {
  return nickname?.trim().toUpperCase() ?? "READER";
}

console.log(defaultFee(0), defaultFee(null), defaultFee(1200));
console.log(nicknameLabel("  riya "), nicknameLabel(""), nicknameLabel(undefined));`,
      compilerResult: `No errors. Under target ES2019 the two operators are rewritten into explicit null and undefined comparisons.`,
      emittedJs: `function defaultFee(fineCents) {
    return [fineCents || 5000, fineCents !== null && fineCents !== void 0 ? fineCents : 5000];
}
function nicknameLabel(nickname) {
    var _a;
    return (_a = nickname === null || nickname === void 0 ? void 0 : nickname.trim().toUpperCase()) !== null && _a !== void 0 ? _a : "READER";
}
console.log(defaultFee(0), defaultFee(null), defaultFee(1200));
console.log(nicknameLabel("  riya "), nicknameLabel(""), nicknameLabel(undefined));`,
      output: `[ 5000, 0 ] [ 5000, 5000 ] [ 1200, 1200 ]
RIYA  READER`,
      note: `An empty string passes straight through ??, as the second call shows. If you want a default for the empty string as well, you need an explicit length check.`
    },
    {
      heading: `4.4 Narrowing, the non-null assertion and definite assignment`,
      level: `advanced`,
      paragraphs: [
        `Narrowing is the best tool you have. An if (value === null) return, a truthiness test, a typeof check or an early return each tell the compiler that the rest of the function sees a smaller type. The loose test value == null is the single use of == that experienced developers keep, because it is true for both null and undefined and nothing else. A comment such as // covers null and undefined saves the next person from wondering if it is a typo.`,
        `When you know something the compiler cannot see, the non-null assertion operator !, written after an expression, tells the checker to treat it as non-null. It is a compile-time instruction only and leaves no trace in the output, so if you are wrong, the program crashes later with a TypeError. A Map lookup you filled a moment ago is a fair use. A silence-the-red-line use is not. A related operator, the definite assignment assertion let name!: string, tells the checker that a variable will be assigned before it is read, as with fields that a framework fills in.`,
        `Without the assertion, reading a variable that the compiler cannot prove is assigned fails with TS2454, Variable is used before being assigned. The emitted JavaScript below shows the point of both operators: after compilation, neither the exclamation mark on the call nor the one on the declaration exists, and the checks have not been added either.`
      ],
      analogy: `A bank teller is told that the cash drawer has already been counted and need not be counted again. If that is true, the queue moves faster. If not, the shortage turns up at closing time, long after the person who made the claim has gone home. The exclamation mark is that instruction, and nobody re-counts.`,
      wrongCode: `let cardNumber: string;
console.log(cardNumber);`,
      compilerError: `index.ts(2,13): error TS2454: Variable 'cardNumber' is used before being assigned.`,
      code: `function renewalMessage(daysLate: number | null | undefined): string {
  if (daysLate == null) return "no due date on record";
  return daysLate === 0 ? "returned on time" : \`\${daysLate} days late\`;
}

const loans = new Map<string, number>([["riya", 2]]);
const riyaLoans = loans.get("riya")!;
let activeCard!: string;
activeCard = "LIB-1001";

console.log(renewalMessage(undefined), renewalMessage(null), renewalMessage(3));
console.log(riyaLoans + 1, activeCard.length);`,
      compilerResult: `No errors. The assertions are accepted because you promised them, and the compiler does not check the promise.`,
      emittedJs: `function renewalMessage(daysLate) {
    if (daysLate == null)
        return "no due date on record";
    return daysLate === 0 ? "returned on time" : \`\${daysLate} days late\`;
}
const loans = new Map([["riya", 2]]);
const riyaLoans = loans.get("riya");
let activeCard;
activeCard = "LIB-1001";
console.log(renewalMessage(undefined), renewalMessage(null), renewalMessage(3));
console.log(riyaLoans + 1, activeCard.length);`,
      output: `no due date on record no due date on record 3 days late
3 8`,
      note: `Prefer a real check followed by a thrown Error to a bare exclamation mark. The error message then says which assumption was wrong.`
    }
  ]
};
