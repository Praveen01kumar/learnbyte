import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `4. What an explicit argument changes in the check`,
  level: `intermediate`,
  paragraphs: [
    `With inference the values determine the type, with an explicit argument the type judges the values. Several consequences follow. Object literals are checked against the written type, including excess properties. Callbacks get their parameter types from it. And literals are not widened but compared.`,
    `On the other hand you lose precision. If you write the wide type, you get the wide type back, even if the value was more specific. choose<string>("low") returns string, whereas choose("low") would have returned "low".`,
    `So an explicit argument is always a statement about which of the two counts more to you: the exact type of what you have, or the agreement with what is planned.`
  ],
  analogy: `You can describe a stone as you found it, or hold it against a drawing. With the drawing you see at once if it is too big. But the pretty vein in it is not mentioned.`,
  wrongCode: `type Seeing = "poor" | "fair" | "good";

function logSeeing<Value>(value: Value): Value {
  console.log("seeing", value);
  return value;
}

logSeeing<Seeing>("god");
const tonight: "good" = logSeeing<Seeing>("good");`,
  compilerError: `index.ts(8,19): error TS2345: Argument of type '"god"' is not assignable to parameter of type 'Seeing'.
index.ts(9,7): error TS2322: Type 'Seeing' is not assignable to type '"good"'.
  Type '"poor"' is not assignable to type '"good"'.`,
  code: `type Seeing = "poor" | "fair" | "good";

function logSeeing<Value>(value: Value): Value {
  console.log("seeing", value);
  return value;
}

const planned = logSeeing<Seeing>("fair");
const exact: "good" = logSeeing("good");

console.log(planned === "good" || exact === "good");`,
  compilerResult: `No errors.`,
  output: `seeing fair
seeing good
true`,
  note: `The second mistake in the first version shows the loss of precision: the value is "good", but its type is the whole union.`,
  mistakes: [
    `Combining an explicit argument and as const and expecting exact literals. The written type wins.`,
    `Writing a type with optional members as argument and then being surprised that the result has to be checked for undefined.`
  ],
  edgeCases: [
    `Since 4.9 satisfies has been the third way: the value is checked against a type and keeps its own. For variables this is often better than a detour via a generic call.`
  ],
  subsections: [
    {
      heading: `4.1 Finding the wrong argument with it`,
      level: `intermediate`,
      paragraphs: [
        `Long error messages about generic calls often name the wrong culprit, because inference settled on a type you did not intend. Write the type arguments you have in mind for a moment. The message then moves to the value that disagrees.`,
        `When you have found the cause, remove the brackets again. They were a tool, not part of the solution.`
      ],
      analogy: `If the sum on the bill is wrong, you write next to each item what it should have cost. Then you see which line it is.`,
      wrongCode: `function schedule<Slot>(slots: Slot[], isFree: (slot: Slot) => boolean): Slot | undefined {
  return slots.find(isFree);
}

interface Slot {
  hour: number;
  booked: boolean;
}

schedule<Slot>([{ hour: 21, booked: true }, { hour: 22, booked: "no" }], (slot) => !slot.booked);`,
      compilerError: `index.ts(10,57): error TS2322: Type 'string' is not assignable to type 'boolean'.`,
      code: `function schedule<Slot>(slots: Slot[], isFree: (slot: Slot) => boolean): Slot | undefined {
  return slots.find(isFree);
}

const free = schedule(
  [{ hour: 21, booked: true }, { hour: 22, booked: false }],
  (slot) => !slot.booked,
);
console.log(free?.hour);`,
      compilerResult: `No errors.`,
      output: `22`,
      note: `Without <Slot> the wrong call would have compiled: booked would be boolean | string, and "no" counts as true. The brackets exposed a genuine bug.`
    },
    {
      heading: `4.2 Arguments that make no promise`,
      level: `advanced`,
      paragraphs: [
        `In a function whose type parameter occurs only in the return type, the written argument determines everything and is checked by nothing. fetchJson<Star>(url) looks like a safeguard, but is an assertion with nicer syntax.`,
        `You recognise such functions by the signature: the parameter does not appear between the parentheses. When you use one, treat the result as unchecked. When you write one, return unknown, or ask for a check function.`
      ],
      analogy: `Writing "organic" on the shopping list does not change what is in the field.`,
      wrongCode: `interface Star {
  name: string;
  parsecs: number;
}

function decode<Result>(text: string): Result {
  return JSON.parse(text);
}

const vega = decode<Star>('{"name":"Vega","distance":7.7}');
console.log(vega.name);
console.log(vega.parsecs.toFixed(1));`,
      compilerError: `No compiler error. At runtime:
Vega
TypeError: Cannot read properties of undefined (reading 'toFixed')`,
      code: `interface Star {
  name: string;
  parsecs: number;
}

function decode<Result>(text: string, check: (value: unknown) => value is Result): Result {
  const value: unknown = JSON.parse(text);
  if (!check(value)) throw new Error("unexpected shape");
  return value;
}

const isStar = (value: unknown): value is Star =>
  typeof value === "object" && value !== null &&
  "name" in value && typeof value.name === "string" &&
  "parsecs" in value && typeof value.parsecs === "number";

console.log(decode('{"name":"Vega","parsecs":7.7}', isStar).parsecs.toFixed(1));
try {
  decode('{"name":"Vega","distance":7.7}', isStar);
} catch (error) {
  console.log(error instanceof Error ? error.message : "failed");
}`,
      compilerResult: `No errors.`,
      output: `7.7
unexpected shape`,
      note: `With the check function the argument no longer has to be written, since Result follows from isStar. Good signatures often make the brackets superfluous.`
    }
  ]
};
