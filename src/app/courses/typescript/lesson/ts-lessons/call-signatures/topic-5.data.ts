import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `5. When two callables are compatible`,
  level: `advanced`,
  paragraphs: [
    `Assigning one callable to another compares their call signatures. For each signature in the target, the source must have a matching one. Parameters are compared in reverse: the source must accept everything the target promises to accept. Return types are compared in the normal direction. If the target has properties as well, they are checked like those of any object.`,
    `From this follow some rules that surprise people. A function with fewer parameters fits a type with more, because ignoring arguments is harmless. A function that needs more parameters does not fit. A function with a wider parameter type fits, one with a narrower type does not, as long as strictFunctionTypes is on, which strict includes.`,
    `There is an exception. If the callable is written as a method, close(reason: string): void, the parameters are compared in both directions, which is more lenient. A property with a call signature or an arrow gets the strict check.`
  ],
  analogy: `A substitute teacher has to be able to teach every class on the timetable. One who can do more is welcome. One who takes only the quiet classes is not a substitute.`,
  wrongCode: `interface OnScan {
  (code: string | number): void;
}

const printLabel = (code: string) => console.log(code.toUpperCase());
const handler: OnScan = printLabel;`,
  compilerError: `index.ts(6,7): error TS2322: Type '(code: string) => void' is not assignable to type 'OnScan'.
  Types of parameters 'code' and 'code' are incompatible.
    Type 'string | number' is not assignable to type 'string'.
      Type 'number' is not assignable to type 'string'.`,
  code: `interface OnScan {
  (code: string | number, at: string): void;
}

const beep: OnScan = () => console.log("beep");
const show: OnScan = (code) => console.log("scanned", code);
const audit: OnScan = (code, at) => console.log(\`\${at} \${String(code).padStart(6, ".")}\`);

const handlers: OnScan[] = [beep, show, audit];
for (const handle of handlers) {
  handle(4711, "08:15");
}`,
  compilerResult: `No errors.`,
  output: `beep
scanned 4711
08:15 ..4711`,
  note: `beep has no parameters and fits a type with two. If this were an error, you could not pass a callback to map that ignores the index.`,
  mistakes: [
    `Adding unused parameters to a callback to match the type. Leave them out, it is valid.`,
    `Declaring callbacks in interfaces with method syntax and losing the strict parameter check without noticing.`
  ],
  edgeCases: [
    `Comparing large overload sets multiplies the work, because each target signature is tested against the source signatures. With generated types of a few hundred overloads this can slow the checker.`
  ],
  subsections: [
    {
      heading: `5.1 Return type void in a signature`,
      level: `advanced`,
      paragraphs: [
        `A signature that returns void accepts functions that return anything. It says that the caller will ignore the result. So (item: string) => number is assignable to a type with (item: string): void, and you can hand items.push directly to code that expects a void callback.`,
        `The other way round is refused. If the caller wants a number, a function without a result is not good enough.`
      ],
      analogy: `"Let me know when you leave" does not forbid you to say where you are going. The listener simply has no use for it.`,
      wrongCode: `interface Weigh {
  (crate: string): number;
}

const weigh: Weigh = (crate) => {
  console.log("weighing", crate);
};`,
      compilerError: `index.ts(5,7): error TS2322: Type '(crate: string) => void' is not assignable to type 'Weigh'.
  Type 'void' is not assignable to type 'number'.`,
      code: `interface Notify {
  (crate: string): void;
}

const loaded: string[] = [];
const remember: Notify = (crate) => loaded.push(crate);
const shout: Notify = (crate) => crate.toUpperCase();

const load = (crates: string[], notify: Notify): void => crates.forEach((crate) => notify(crate));
load(["C-1", "C-2"], remember);
load(["C-3"], shout);
console.log(loaded);`,
      compilerResult: `No errors.`,
      output: `[ 'C-1', 'C-2' ]`,
      note: `push returns the new length and toUpperCase a string. Both results are dropped, and the type tells every reader that they will be.`
    },
    {
      heading: `5.2 Intersections, unions and merged interfaces`,
      level: `advanced`,
      paragraphs: [
        `Call signatures can also come from combining types. An intersection of two function types behaves like an overload set in the order in which you wrote them. An interface declared twice merges, and the signatures of the later declaration come first. A union is the opposite: you may only call it with arguments that all members accept.`,
        `The union case shows up when you index an object of handlers with a key that is itself a union. The parameter becomes the intersection of all parameter types, and for string and number that is never.`
      ],
      analogy: `Someone who speaks French and Dutch can be addressed in either. Someone who speaks French or Dutch, and you do not know which, had better be shown a picture.`,
      wrongCode: `type Formatter = ((metres: number) => string) | ((label: string) => string);

declare const format: Formatter;
console.log(format(12));`,
      compilerError: `index.ts(4,20): error TS2345: Argument of type 'number' is not assignable to parameter of type 'never'.`,
      code: `type ByLength = (metres: number) => string;
type ByLabel = (label: string) => string;
type Formatter = ByLength & ByLabel;

const format: Formatter = (input: number | string) =>
  typeof input === "number" ? \`\${input.toFixed(1)} m\` : \`"\${input}"\`;

const viaNumber: ByLength = format;
console.log(viaNumber(12), format("spare rope"));

const either: ByLength | ByLabel = Math.max(1, 2) === 2 ? viaNumber : format;
console.log(typeof either);`,
      compilerResult: `No errors.`,
      output: `12.0 m "spare rope"
function`,
      note: `This arrow function fits the intersection without an assertion because both signatures return string. As soon as the results differ, you are back at the overload problem from the topic above.`
    }
  ]
};
