import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `5. Keeping the implementation honest`,
  level: `advanced`,
  paragraphs: [
    `Here is the uncomfortable fact about overloads: the compiler does not check that the body keeps the promise of each signature. It checks return statements against the implementation signature, which is a union. Return the string where the number was promised and it compiles, since both belong to the union.`,
    `In that respect an overload is related to a type assertion. You state a relationship, callers rely on it, and nobody verified it. That is acceptable in ten lines with a test. In a body of eighty lines with nested conditions, it is a bug waiting for its day.`,
    `So keep the implementation short and make the branches mirror the signatures, one after the other and in the same order. If the branches need real work, put each into its own fully typed function and let the overloaded one do nothing but choose.`
  ],
  analogy: `The menu says dish 4 is vegetarian. The health inspector verifies that the kitchen serves food, not that dish 4 is what the menu says. That part is up to the cook.`,
  wrongCode: `function tideAt(hour: number, as: "metres"): number;
function tideAt(hour: number, as: "text"): string;
function tideAt(hour: number, as: "metres" | "text"): number | string {
  const height = 2 + (hour % 6) * 0.5;
  return as === "text" ? height : \`\${height} m\`;
}

console.log(tideAt(3, "text"));
console.log(tideAt(3, "metres").toFixed(2));`,
  compilerError: `No compiler error. At runtime:
3.5
TypeError: tideAt(...).toFixed is not a function`,
  code: `function tideHeight(hour: number): number {
  return 2 + (hour % 6) * 0.5;
}

function tideText(hour: number): string {
  return \`\${tideHeight(hour)} m\`;
}

function tideAt(hour: number, as: "metres"): number;
function tideAt(hour: number, as: "text"): string;
function tideAt(hour: number, as: "metres" | "text"): number | string {
  return as === "metres" ? tideHeight(hour) : tideText(hour);
}

console.log(tideAt(3, "text"));
console.log(tideAt(3, "metres").toFixed(2));`,
  compilerResult: `No errors.`,
  output: `3.5 m
3.50`,
  note: `The two helpers have checked return types. All that is left unchecked is a single line, and you can review it at a glance.`,
  mistakes: [
    `Typing the implementation with any "because callers do not see it". You lose the last bit of checking in the one place that has least of it.`,
    `Skipping tests for a form because the types look right. The types are your claim, not evidence.`
  ],
  edgeCases: [
    `Values from plain JavaScript or JSON can match no signature at all. If that can happen, end the implementation with a throw that names what it received.`
  ],
  subsections: [
    {
      heading: `5.1 Linked arguments with a tuple union`,
      level: `advanced`,
      paragraphs: [
        `Overloads give the body no information about which arguments belong together. A rest parameter typed as a union of tuples does. It is one signature, callers get a choice of forms in the editor, and since TypeScript 4.6 you can destructure the tuple and narrow one element by testing another.`,
        `It fits when the return type is always the same and only the combination of arguments varies.`
      ],
      analogy: `A combination ticket: "zoo plus feeding time" or "museum plus audio guide". The person at the gate reads the first half and knows what the second half must be.`,
      wrongCode: `type Measure = [unit: "kg", amount: number] | [unit: "pieces", list: string[]];

function weighIn(...args: Measure): string {
  const [unit, detail] = args;
  return unit === "kg" ? \`\${detail.toFixed(1)} kg\` : \`\${detail.length} pieces\`;
}

weighIn("kg", ["apple", "pear"]);`,
      compilerError: `index.ts(8,9): error TS2345: Argument of type '["kg", string[]]' is not assignable to parameter of type 'Measure'.
  Type '["kg", string[]]' is not assignable to type '[unit: "kg", amount: number]'.
    Type at position 1 in source is not compatible with type at position 1 in target.
      Type 'string[]' is not assignable to type 'number'.`,
      code: `type Measure = [unit: "kg", amount: number] | [unit: "pieces", list: string[]];

function weighIn(...args: Measure): string {
  const [unit, detail] = args;
  return unit === "kg" ? \`\${detail.toFixed(1)} kg\` : \`\${detail.length} pieces\`;
}

console.log(weighIn("kg", 2.25));
console.log(weighIn("pieces", ["apple", "pear"]));`,
      compilerResult: `No errors. Inside the branch for "kg" the second element is a number, without any assertion.`,
      output: `2.3 kg
2 pieces`,
      note: `The destructured names must be const for the link to hold. With let the checker treats them as independent.`
    },
    {
      heading: `5.2 Proving each signature with a check`,
      level: `advanced`,
      paragraphs: [
        `Since the compiler does not connect signatures and body, write a test per signature that covers both halves: the static type and the runtime value. For the static half you do not need a library. Assign the result to a variable with the exact type you promised, and the file stops compiling if someone breaks the order.`,
        `For the runtime half compare values. Two lines per form is enough.`
      ],
      analogy: `Before opening night the theatre tries every cue once: the light that should go on, goes on. Reading the cue sheet aloud is not the same thing.`,
      wrongCode: `function split(name: string): [string, string];
function split(name: string, max: 1): [string];
function split(name: string, max?: number): string[] {
  return name.split(" ").slice(0, max ?? 2);
}

const firstOnly: [string] = split("Ngozi Adler");`,
      compilerError: `index.ts(7,7): error TS2322: Type '[string, string]' is not assignable to type '[string]'.
  Source has 2 element(s) but target allows only 1.`,
      code: `function split(name: string): [string, string];
function split(name: string, max: 1): [string];
function split(name: string, max = 2): [string, string] | [string] {
  const [first = "", second = ""] = name.split(" ");
  return max === 1 ? [first] : [first, second];
}

const both: [string, string] = split("Ngozi Adler");
const firstOnly: [string] = split("Ngozi Adler", 1);

console.log(both.length === 2 ? "two-part form ok" : "two-part form broken");
console.log(firstOnly.length === 1 ? "one-part form ok" : "one-part form broken");`,
      compilerResult: `No errors.`,
      output: `two-part form ok
one-part form ok`,
      note: `A line that must not compile can be tested as well. Put // @ts-expect-error above it, and tsc complains when the error disappears.`
    }
  ]
};
