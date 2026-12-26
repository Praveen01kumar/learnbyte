import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `5. The special types side by side: top, bottom and everything near them`,
  level: `advanced`,
  paragraphs: [
    `You now have four special types, and they are easiest to remember as positions in a hierarchy. unknown is the top: every type can be assigned to it, and it can be assigned to nothing but itself and any. never is the bottom: it can be assigned to every type, and nothing can be assigned to it. void sits to the side as the "result you must ignore", and any is the odd one out, behaving as both a top and a bottom, with the single exception that it cannot go into never.`,
    `The table above was not written by hand. Each cell comes from compiling a one-line assignment under strict with TypeScript 5.0.4, so you can trust it more than a mental model. Read it by rows: the never row is all yes, the unknown row is almost all no, and the any row is all yes except the never column. Read it by columns and you see why unknown is called a top type (the unknown column is yes in every row) and never a bottom type (the never column is no in every row except its own).`,
    `The snippet shows the cells that matter most, as real functions. viaUnknown can only move its argument into unknown or any. viaAny can move into string, number[] or unknown without a complaint, and that is the problem. viaNever can put its argument into string or void, which is why code after a never call can be given any type: it will never run. The wrong-way snippet shows two of the "no" cells with their exact compiler messages.`
  ],
  analogy: `Think of a family tree for types with a single ancestor at the top who is related to everyone, and a mythical descendant at the bottom who counts as a child of every family. Questions of the form "can this person stand in for that one?" are answered by walking up or down the tree. any is the relative who turns up at every family event no matter which side invited them.`,
  diagram: `Can a value of the type on the left be assigned to the type on top? (strict, TypeScript 5.0.4)

from \\ to   never  any  unknown  void  undefined  null  string  {}   object
never        yes    yes  yes      yes   yes        yes   yes     yes  yes
any          no     yes  yes      yes   yes        yes   yes     yes  yes
unknown      no     yes  yes      no    no         no    no      no   no
void         no     yes  yes      yes   no         no    no      no   no
undefined    no     yes  yes      yes   yes        no    no      no   no
null         no     yes  yes      no    no         yes   no      no   no
string       no     yes  yes      no    no         no    yes     yes  no
{}           no     yes  yes      no    no         no    no      yes  yes
object       no     yes  yes      no    no         no    no      yes  yes`,
  wrongCode: `function viaUnknown(x: unknown) {
  const text: string = x;
  return text;
}

function viaAny(x: any) {
  const nothing: never = x;
  return nothing;
}`,
  compilerError: `index.ts(2,9): error TS2322: Type 'unknown' is not assignable to type 'string'.
index.ts(7,9): error TS2322: Type 'any' is not assignable to type 'never'.`,
  code: `// any and unknown are both allowed here: the point is what each can be assigned to
function viaUnknown(x: unknown) {
  const kept: unknown = x;
  const loosened: any = x;
  return [kept, loosened];
}

function viaAny(x: any) {
  const text: string = x;
  const list: number[] = x;
  const top: unknown = x;
  return [text, list, top];
}

function viaNever(x: never) {
  const text: string = x;
  const nothing: void = x;
  return [text, nothing];
}

console.log(viaUnknown(1), viaAny("ok"));
console.log(typeof viaNever);`,
  compilerResult: `No errors.`,
  output: `[ 1, 1 ] [ 'ok', 'ok', 'ok' ]
function`,
  note: `The table is the quickest way to answer "why does this assignment fail?" for the special types. If you are unsure, compile the one-line version and look.`,
  mistakes: [
    `Assuming any is a "type of everything" and therefore a safe stand-in for unknown. Both accept everything, but only unknown makes you check before you use.`,
    `Assuming void and undefined are interchangeable in a generic constraint. A function type () => undefined is stricter than () => void.`,
    `Using {} to mean "any object". It accepts strings and numbers as well. Use object, or a Record type, when you mean a non-primitive.`
  ],
  edgeCases: [
    `Without strictNullChecks, null and undefined are assignable to everything, including {} and string, so several cells of the table change. That is one more reason the course keeps strict on.`,
    `NonNullable<T> is defined as T & {} since TypeScript 4.8. It works because {} means "everything except null and undefined" under strict null checks.`,
    `Performance: the intersection and conditional types in this topic are resolved at compile time and cost nothing at run time. Very deep recursive conditional types can slow the compiler, which is a topic for the advanced module.`
  ],
  subsections: [
    {
      heading: `5.1 Union and intersection algebra: unknown, any and never as identities and absorbers`,
      level: `advanced`,
      paragraphs: [
        `Union and intersection behave like operators with special elements. For unions, never is the identity: T | never is T. unknown is the absorber: T | unknown is unknown, because the union of "something" and "everything" is everything. any also absorbs: T | any is any, and the result loses all checking. For intersections the roles flip. unknown is the identity: T & unknown is T. never is the absorber: T & never is never. And any & T is any again.`,
        `That is the reason unknown in an intersection is harmless and unknown in a union is a warning sign. If you see a function return type of string | unknown, the "string" part is decoration, because the result is unknown and callers must narrow it anyway. Likewise a type Props = Base & unknown is just Base.`,
        `The snippet checks all five claims at compile time with a small utility called Same, which resolves to true only when two types are identical. Each property of the Claims interface holds a Same<...> type, and the object literal assigns true to each one. If one claim were false, the corresponding property would have type false and the assignment true would not compile, as the wrong-way snippet demonstrates with the error TS2322: Type 'true' is not assignable to type 'false'.`
      ],
      analogy: `Zero in addition and one in multiplication do nothing to a number, while multiplying by zero swallows everything. never behaves like zero for unions and like the swallowing zero for intersections. unknown is the reverse: the "one" for intersections and the swallower for unions.`,
      wrongCode: `type Same<A, B> =
  (<T>() => T extends A ? 1 : 2) extends (<T>() => T extends B ? 1 : 2) ? true : false;

const claim: Same<unknown | string, string> = true;`,
      compilerError: `index.ts(4,7): error TS2322: Type 'true' is not assignable to type 'false'.`,
      code: `type Same<A, B> =
  (<T>() => T extends A ? 1 : 2) extends (<T>() => T extends B ? 1 : 2) ? true : false;

// each claim is checked at compile time; a false claim would not compile
interface Claims {
  unknownAndString: Same<unknown & string, string>;
  unknownOrString: Same<unknown | string, unknown>;
  anyOrString: Same<any | string, any>;
  neverOrString: Same<never | string, string>;
  neverAndString: Same<never & string, never>;
}

const checks: Claims = {
  unknownAndString: true,
  unknownOrString: true,
  anyOrString: true,
  neverOrString: true,
  neverAndString: true,
};
console.log(checks);`,
      compilerResult: `No errors. Five claims, all true; checks prints them at run time.`,
      output: `{
  unknownAndString: true,
  unknownOrString: true,
  anyOrString: true,
  neverOrString: true,
  neverAndString: true
}`,
      note: `The Same helper compares types for identity, not just assignability. It is the usual trick in type-level test suites and in documentation like this.`
    },
    {
      heading: `5.2 {} versus object versus Object versus unknown`,
      level: `advanced`,
      paragraphs: [
        `Four near-misses cause a surprising amount of confusion. unknown is every value, including null and undefined. {} is every value except null and undefined, and that includes strings and numbers: const anything: {} = "text" compiles. object is every non-primitive value: object literals, arrays, functions, class instances. Assigning a string to it fails with TS2322: Type 'string' is not assignable to type 'object'. And Object, with a capital O, is the interface that describes what every value inherits from Object.prototype, so it accepts almost everything except null and undefined, and exposes members like toString and hasOwnProperty.`,
        `The null and undefined rule needs strictNullChecks, which "strict" turns on. With it, const missing: {} = null is TS2322: Type 'null' is not assignable to type '{}'. That is exactly the behaviour that lets {} | null | undefined work as a description of "anything" in a function signature, and the same reasoning lets the checker narrow unknown to {} after a null check.`,
        `So which one do you want? Use unknown when you have no idea what you received. Use object, or better a specific interface, when you want to say "some structured thing, not a primitive". Use {} almost never, and Object never in new code; typescript-eslint has rules that flag both, because most people who write them meant something else.`
      ],
      analogy: `Imagine four club membership levels. unknown lets everybody in including people who left their ID at home. {} lets everybody in who has some ID. object lets in only members with an organisation badge, not individuals. Object is the old paper rule book that technically lets nearly everyone in but is hard to read.`,
      wrongCode: `const label: object = "text";
const missing: {} = null;`,
      compilerError: `index.ts(1,7): error TS2322: Type 'string' is not assignable to type 'object'.
index.ts(2,7): error TS2322: Type 'null' is not assignable to type '{}'.`,
      code: `const anything: {} = "text";          // primitives are fine
const alsoAnything: {} = 42;
const nonPrimitive: object = { cents: 100 };
const boxed: Object = true;

function describeValue(value: {} | null | undefined): string {
  return value === null || value === undefined ? "nothing" : \`has \${String(value)}\`;
}

console.log(anything, alsoAnything, nonPrimitive, boxed);
console.log(describeValue(0), describeValue(undefined));`,
      compilerResult: `No errors. Primitives and objects fit into {}; only non-primitives fit into object.`,
      output: `text 42 { cents: 100 } true
has 0 nothing`,
      note: `If a function should accept "any value that is not null or undefined", the type is {}, but you can write it more clearly as NonNullable<unknown>.`
    },
    {
      heading: `5.3 never inside conditional types and distribution`,
      level: `advanced`,
      paragraphs: [
        `A conditional type has the form T extends U ? X : Y. When T is a bare type parameter and you instantiate it with a union, the compiler applies the conditional to each member of the union separately and joins the results. This is called distribution. Settled<Status> with Status = "pending" | "paid" | "failed" turns into three separate checks: "pending" extends "pending" gives never, and "paid" and "failed" give themselves. The union of never, "paid" and "failed" is "paid" | "failed". The built-in Exclude, Extract and NonNullable utilities are written exactly this way, and they work because never vanishes from unions.`,
        `The trap is what happens when T itself is never. A union with no members has nothing to distribute over, so the conditional evaluates to never, not to the true or false branch. That is why IsNever<never> written the obvious way gives never, and assigning true to it fails with TS2322: Type 'boolean' is not assignable to type 'never'. The fix is to stop distribution by wrapping both sides in tuples, [T] extends [never], which is the form used in the right-way snippet.`,
        `You do not need to write these types often. You do need to recognise them when a library type shows up as never in a hover and you are wondering why. The cause is almost always one of two things: a distribution over an empty union, or an intersection that cancelled itself out.`
      ],
      analogy: `A sorting machine at a post office sends each parcel down a lane based on its label. If you feed it a pile of parcels, each goes to its own lane. If the pile is empty, nothing comes out of any lane, including the lane that says "empty pile". That is why the empty case needs a separate rule.`,
      wrongCode: `type IsNever<T> = T extends never ? true : false;

const flag: IsNever<never> = true;`,
      compilerError: `index.ts(3,7): error TS2322: Type 'boolean' is not assignable to type 'never'.`,
      code: `type Status = "pending" | "paid" | "failed";
type Settled<T> = T extends "pending" ? never : T;
type Done = Settled<Status>; // "paid" | "failed"
type IsNever<T> = [T] extends [never] ? true : false;

const doneList: Done[] = ["paid", "failed"];
const noneLeft: IsNever<Settled<"pending">> = true;
const stillSome: IsNever<Done> = false;
console.log(doneList, noneLeft, stillSome);`,
      compilerResult: `No errors. Done is "paid" | "failed"; the tuple-wrapped IsNever answers correctly for never.`,
      output: `[ 'paid', 'failed' ] true false`,
      note: `A type parameter that is wrapped, such as [T] or T[], is not "naked", so it does not distribute. That is the standard way to switch distribution off.`
    },
    {
      heading: `5.4 Choosing the right special type, and what each one emits`,
      level: `advanced`,
      paragraphs: [
        `With all four in view the decision list is short. If you are receiving data you do not control (a parsed body, a message, a thrown value), type it unknown and narrow it. If a function runs for its side effects and callers should not use the result, return void. If a function never comes back, or a branch cannot be reached, use never. And if you truly need to turn the checker off for a value, use any, keep the scope tiny and leave a comment so the next person knows it was a decision.`,
        `All four are erased at compile time. The emitted JavaScript for the snippet has no unknown, void, never or any in it: the function signatures lose their annotations and the constant keeps its value. That also means you cannot use these names as values. const kind = unknown fails with TS2693: 'unknown' only refers to a type, but is being used as a value here. If you need run-time information, you need to write the run-time check yourself, which is what a type guard is for.`,
        `A good habit is to scan the types in a function signature before you read the body. A parameter of unknown means "this function validates", a return of void means "this function acts", a return of never means "this function aborts", and an any means "someone cut a corner here". The mini-project at the end of the lesson uses all four in one small program.`
      ],
      analogy: `The four labels on the doors of a mailroom might read "Unsorted mail", "Outgoing, no reply expected", "Dead-letter office" and "Staff pigeonholes, no checks". Each label tells you in a second what happens behind the door.`,
      wrongCode: `const kind = unknown;
console.log(kind);`,
      compilerError: `index.ts(1,14): error TS2693: 'unknown' only refers to a type, but is being used as a value here.`,
      code: `function parseCount(text: string): unknown {
  return JSON.parse(text); // nothing is known about the shape yet
}

function logCount(count: number): void {
  console.log("count:", count); // no useful result
}

function unsupported(kind: string): never {
  throw new Error(\`unsupported kind \${kind}\`); // never returns
}

const legacyRow: any = { total: 3 }; // escape hatch, flagged for later
const parsed = parseCount("3");
if (typeof parsed === "number") logCount(parsed);
logCount(legacyRow.total);`,
      compilerResult: `No errors. The emitted JavaScript contains only values and statements; none of the special types appear.`,
      emittedJs: `function parseCount(text) {
    return JSON.parse(text); // nothing is known about the shape yet
}
function logCount(count) {
    console.log("count:", count); // no useful result
}
function unsupported(kind) {
    throw new Error(\`unsupported kind \${kind}\`); // never returns
}
const legacyRow = { total: 3 }; // escape hatch, flagged for later
const parsed = parseCount("3");
if (typeof parsed === "number")
    logCount(parsed);
logCount(legacyRow.total);`,
      output: `count: 3
count: 3`,
      note: `Erased does not mean free. A wrongly chosen type produces wrong checks, and those cost you at review time and in production, even though nothing is emitted.`
    }
  ]
};
