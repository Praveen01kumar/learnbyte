import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `2. unknown: the type-safe top type`,
  level: `intermediate`,
  paragraphs: [
    `unknown arrived in TypeScript 3.0 as the honest answer to the question "what is the type of something I know nothing about?". Like any, it can hold every possible value: strings, numbers, null, objects, functions. Unlike any, it refuses to let you do anything with that value until you have proved what it is. You get the same flexibility on the way in and a locked door on the way out.`,
    `The checker's rule is short. Anything is assignable to unknown. An unknown value is assignable only to unknown and any. Every other use, such as reading a property, calling it, doing arithmetic or passing it to a function that wants a string, is an error until the type has been narrowed. In TypeScript 5.0.4 the error is TS18046: 'rawBody' is of type 'unknown'. Older compilers printed TS2571: Object is of type 'unknown', so if you search the web for that older code you will find answers written for the same problem.`,
    `Narrowing is how you earn the right to use the value. You test it with typeof, instanceof, in, an equality check, Array.isArray or your own type guard function, and inside the branch the compiler treats the value as the narrower type. That makes unknown the right type for everything that crosses a boundary: parsed JSON, event payloads, thrown errors, form values, message-bus bodies. The code below puts any and unknown next to each other with the same input, so you can see the difference in the output and not only in the theory.`
  ],
  analogy: `A sealed envelope with no address on it can be put in any mailbox, but you cannot read the letter, forward it or act on it until you open it and see what it says. A letter typed any is an envelope that has already been opened by someone who did not tell you what was inside.`,
  wrongCode: `const rawBody: unknown = JSON.parse('{"orderId": 31, "total": 49.5}');
console.log(rawBody.orderId);`,
  compilerError: `index.ts(2,13): error TS18046: 'rawBody' is of type 'unknown'.`,
  code: `// any and unknown are both allowed here: this block compares them
function readIdLoose(body: any): string {
  return body.orderId.toString();
}

function readIdStrict(body: unknown): string {
  if (typeof body === "object" && body !== null && "orderId" in body && typeof body.orderId === "number") {
    return body.orderId.toString();
  }
  return "unknown order";
}

const goodBody = { orderId: 31 };
const badBody = { orderNo: 31 };
console.log(readIdStrict(goodBody), readIdStrict(badBody));
console.log(readIdLoose(goodBody));
try {
  readIdLoose(badBody);
} catch (err) {
  console.log(err instanceof TypeError ? err.message : "other failure");
}`,
  compilerResult: `No errors.`,
  output: `31 unknown order
31
Cannot read properties of undefined (reading 'toString')`,
  note: `If you are about to write ": any" for a value whose shape you do not control, write ": unknown" first and see how much work the compiler asks for. Usually it is one small guard function.`,
  mistakes: [
    `Using a type assertion to get past the error: const body = raw as OrderBody. That silences the compiler without checking anything, and it is any with extra steps.`,
    `Forgetting that typeof null is "object". A check for typeof value === "object" alone lets null through, and the next property access throws.`,
    `Declaring a function parameter as unknown but then immediately casting it. If you cast on the first line, the parameter might as well be any.`
  ],
  edgeCases: [
    `Operators are the other half of the rule. Equality (===, !==, ==, !=), typeof, instanceof and the logical not are allowed on unknown. Arithmetic, optional chaining, calls, indexing and the spread of an unknown are not. Template literals and String(value) are fine, so logging an unknown value never needs a cast.`,
    `unknown in a union collapses the union: string | unknown is unknown. In an intersection it disappears: unknown & string is string. Topic 5 shows both with compile-time checks.`,
    `Performance: unknown costs nothing at run time and almost nothing at compile time. The only price is the guard code you write, which is the code you needed anyway.`
  ],
  subsections: [
    {
      heading: `2.1 What goes in and what comes out`,
      level: `beginner`,
      paragraphs: [
        `Think of unknown as a one-way valve. On the way in, there are no rules: you can assign a string, a number, null, an object literal, an arrow function or an array to a variable typed unknown. On the way out there is only one allowed destination, another unknown, plus any (because any accepts everything). Assigning an unknown to number or string is error TS2322: Type 'unknown' is not assignable to type 'number'.`,
        `That asymmetry is what makes the type useful as a parameter. A logger that accepts unknown can be called with literally anything, and the author of the logger is forced to handle every possibility. Compare it with a parameter typed any: the caller can pass anything and the author can do anything, which is the same freedom but with nobody checking either side.`,
        `One more consequence: because an unknown variable has no narrower declared type, assigning to it does not narrow it. After slot = 42, TypeScript still calls slot unknown on the next line, because the declared type is what counts when it is not a union. That surprises people who expect "it was a number a moment ago". Narrowing happens at checks, not at assignments.`
      ],
      analogy: `A suggestion box in a shop accepts any note you slip into it. The owner cannot hand a note to the accountant as an invoice until someone has opened it and checked that it really is one.`,
      wrongCode: `const slot: unknown = JSON.parse("[1, 2, 3]");
const asNumber: number = slot;
const asText: string = slot;`,
      compilerError: `index.ts(2,7): error TS2322: Type 'unknown' is not assignable to type 'number'.
index.ts(3,7): error TS2322: Type 'unknown' is not assignable to type 'string'.`,
      code: `// unknown is allowed here: it is the subject of this lesson
let slot: unknown;
slot = "paid";
slot = 42;
slot = null;
slot = { orderId: 31 };
slot = () => "callable";
slot = [1, 2, 3];

const forAny: any = slot;
const forUnknown: unknown = slot;
console.log(typeof forAny, typeof forUnknown, Array.isArray(slot));`,
      compilerResult: `No errors. Every assignment to slot is accepted; typeof slot at the end would still be unknown to the checker.`,
      output: `object object true`,
      note: `unknown does not narrow on assignment unless the declared type is a union. If you want the narrowed value, put it in a new const.`
    },
    {
      heading: `2.2 Narrowing with typeof, instanceof, in, equality and Array.isArray`,
      level: `intermediate`,
      paragraphs: [
        `Each check you write teaches the compiler something about the value inside the branch. typeof narrows to the primitive family or to "object" and "function". instanceof narrows to a class type, so a value that passed value instanceof Date has all the Date methods. An equality check such as value === null or value === "paid" narrows to that literal type. Array.isArray narrows to any[], which is convenient but also a small hole, because the elements are any; follow it with an element check if you need to trust them.`,
        `The in operator is the odd one out. The right-hand side must be an object type, so on a bare unknown you get TS18046 from the compiler before the in check even runs. The fix is to narrow to object first, then test the key: typeof value === "object" && value !== null && "code" in value. Since TypeScript 4.9 that expression narrows value to object & Record<"code", unknown>, so value.code is available and typed unknown, ready for another narrowing step.`,
        `Order matters. typeof null is "object" for historical reasons, so you check for null either first or alongside. The snippet below puts the cheaper primitive and class checks first and the object-shape check last, which also makes the common cases faster. Notice that each if returns, so the compiler can keep narrowing the remaining possibilities as it moves down the function.`
      ],
      analogy: `Airport security does not ask what you are. It asks narrow questions in a fixed order: passport, ticket, bag. Each answer lets you through one more gate and tells the staff something they can rely on at the next gate.`,
      wrongCode: `function summarise(value: unknown): string {
  if ("code" in value) {
    return "has code";
  }
  return "something else";
}`,
      compilerError: `index.ts(2,17): error TS18046: 'value' is of type 'unknown'.`,
      code: `function summarise(value: unknown): string {
  if (typeof value === "number") return \`number \${value.toFixed(1)}\`;
  if (value instanceof Date) return \`date \${value.getUTCFullYear()}\`;
  if (Array.isArray(value)) return \`list of \${value.length}\`;
  if (value === null) return "null";
  if (typeof value === "object" && "code" in value) return "has code";
  return "something else";
}

const samples: unknown[] = [3.14159, new Date(Date.UTC(2026, 0, 1)), [1, 2, 3], null, { code: 7 }, "hi"];
for (const sample of samples) {
  console.log(summarise(sample));
}`,
      compilerResult: `No errors. Inside each if, value has the narrowed type: number, Date, any[], null and, after the in check, object & Record<"code", unknown>.`,
      output: `number 3.1
date 2026
list of 3
null
has code
something else`,
      note: `Array.isArray gives you any[]. Treat it as "it is a list", not as "it is a list of the right things".`
    },
    {
      heading: `2.3 Type predicates and assertion functions`,
      level: `intermediate`,
      paragraphs: [
        `When the check is longer than a line, or you need it in several places, move it into a function whose return type is a type predicate: value is Charge. The function still returns a plain boolean at run time. What the predicate adds is a promise to the compiler: when this returns true, the argument has type Charge in the true branch, and when it returns false, it does not. Without the predicate, a boolean-returning function narrows nothing, which is exactly what the wrong-way snippet shows (TS18046 again, one line after the check).`,
        `An assertion function, written asserts value is Charge, is the same idea in statement form. It returns nothing and throws when the check fails, and after the call the compiler treats the argument as Charge for the rest of the scope. Use predicates for "if it is this, do that, else something else" and assertions for "from here on this must be true, otherwise stop". We look at assertion functions in more depth in topic 6.`,
        `Here is the uncomfortable part: the compiler does not verify your predicate's body. If you write value is Charge and return true for everything, TypeScript will believe you. A predicate is a hand-written claim, so write it carefully, keep it small and test it with at least one false case. When the shape is large, build it from smaller predicates (isStringList, isCharge, isOrderReply).`
      ],
      analogy: `A bouncer with a clipboard turns "a person" into "a guest on the list". The staff inside the venue rely on the bouncer's decision. If the bouncer waves everyone through, the venue is still open, but the list means nothing.`,
      wrongCode: `interface Charge { id: string; cents: number }

function looksLikeCharge(value: unknown): boolean {
  return typeof value === "object" && value !== null && "id" in value && "cents" in value;
}

const body: unknown = JSON.parse('{"id": "ch_9", "cents": 1250}');
if (looksLikeCharge(body)) {
  console.log(body.id);
}`,
      compilerError: `index.ts(9,15): error TS18046: 'body' is of type 'unknown'.`,
      code: `interface Charge { id: string; cents: number }

function isCharge(value: unknown): value is Charge {
  return typeof value === "object" && value !== null
    && "id" in value && typeof value.id === "string"
    && "cents" in value && typeof value.cents === "number";
}

function assertCharge(value: unknown): asserts value is Charge {
  if (!isCharge(value)) throw new TypeError("not a charge");
}

const body: unknown = JSON.parse('{"id": "ch_9", "cents": 1250}');
if (isCharge(body)) console.log(body.id, body.cents / 100);
assertCharge(body);
console.log(body.id.toUpperCase());`,
      compilerResult: `No errors. After isCharge(body) is true, body is Charge; after assertCharge(body) returns, body is Charge for the rest of the file.`,
      emittedJs: `function isCharge(value) {
    return typeof value === "object" && value !== null
        && "id" in value && typeof value.id === "string"
        && "cents" in value && typeof value.cents === "number";
}
function assertCharge(value) {
    if (!isCharge(value))
        throw new TypeError("not a charge");
}
const body = JSON.parse('{"id": "ch_9", "cents": 1250}');
if (isCharge(body))
    console.log(body.id, body.cents / 100);
assertCharge(body);
console.log(body.id.toUpperCase());`,
      output: `ch_9 12.5
CH_9`,
      note: `A type predicate is trusted, not checked. Keep the body honest and test the negative cases, because a wrong predicate produces wrong types everywhere downstream.`
    },
    {
      heading: `2.4 unknown in catch clauses and useUnknownInCatchVariables`,
      level: `intermediate`,
      paragraphs: [
        `JavaScript lets you throw anything: an Error, a string, a number, an object, even undefined. The compiler cannot know what a try block will throw, so for years the catch variable was any. TypeScript 4.4 added the flag useUnknownInCatchVariables, which makes it unknown instead, and it is included in "strict". If you upgraded an old project and suddenly saw TS18046: 'err' is of type 'unknown' on every err.message, this is why.`,
        `The right reaction is to narrow, almost always with instanceof Error. If a library you call throws something that is not an Error, say a string or a plain object with a code, handle that in a second branch or log it with String(err). You can also annotate the variable yourself, catch (err: unknown), but only any and unknown are allowed there; anything else is TS1196. Promise callbacks are one place the library typings still use any: the reason parameter of .catch((reason) => ...) is any, so apply the same discipline there.`,
        `One more edge: instanceof Error fails for errors created in a different realm, for example inside a vm context, an iframe, or a worker boundary where the error was serialised and rebuilt. A defensive logger checks for the message and name shape as well, using the same narrowing tools you saw above.`
      ],
      analogy: `When something falls out of a delivery truck, you do not assume it is a parcel. It could be a parcel, a spare tyre or a stray umbrella. You look at what it is first, then decide whom to call.`,
      wrongCode: `function parseRetryHeader(text: string): number {
  const seconds = Number(text);
  if (Number.isNaN(seconds)) throw new RangeError(\`bad retry header: \${text}\`);
  return seconds;
}

try {
  parseRetryHeader("soon");
} catch (err) {
  console.log(err.message);
}`,
      compilerError: `index.ts(10,15): error TS18046: 'err' is of type 'unknown'.`,
      code: `function parseRetryHeader(text: string): number {
  const seconds = Number(text);
  if (Number.isNaN(seconds)) throw new RangeError(\`bad retry header: \${text}\`);
  return seconds;
}

for (const header of ["30", "soon"]) {
  try {
    console.log("wait", parseRetryHeader(header));
  } catch (err) {
    console.log(err instanceof Error ? \`\${err.name}: \${err.message}\` : "non-error thrown");
  }
}

try {
  throw "just a string";
} catch (err) {
  console.log(typeof err);
}`,
      compilerResult: `No errors. err is unknown in every catch; the instanceof Error check narrows it to Error, and a thrown string stays a string.`,
      output: `wait 30
RangeError: bad retry header: soon
string`,
      note: `If you turn useUnknownInCatchVariables off to quiet old code, put a TODO next to the flag in tsconfig. It is one of the cheaper strictness wins to turn back on.`
    }
  ]
};
