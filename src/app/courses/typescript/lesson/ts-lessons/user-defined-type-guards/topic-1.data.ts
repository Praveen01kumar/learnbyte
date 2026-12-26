import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `1. Writing a type predicate`,
  level: `beginner`,
  paragraphs: [
    `A type predicate has the form parameterName is Type and stands where the return type would be. The function itself returns an ordinary boolean. When the call appears in a condition, the compiler narrows the argument: true means the value is of that type, false means it is not.`,
    `Without the predicate the compiler sees only boolean. It does not look into the function body to find out what was tested, since that would make every call dependent on the implementation. The signature is the contract, and the body can change without affecting the callers.`,
    `At runtime there is no trace of the predicate. The emitted function is plain JavaScript that returns true or false.`
  ],
  analogy: `A mechanic hands you the car keys and says "done". That could mean many things. When the paper says "brakes checked and in order", you know what you may rely on while driving.`,
  wrongCode: `type Unit = "kg" | "lb";

function isUnit(text: string): boolean {
  return text === "kg" || text === "lb";
}

function setUnit(text: string): Unit {
  return isUnit(text) ? text : "kg";
}`,
  compilerError: `index.ts(8,3): error TS2322: Type 'string' is not assignable to type 'Unit'.`,
  code: `type Unit = "kg" | "lb";

function isUnit(text: string): text is Unit {
  return text === "kg" || text === "lb";
}

function setUnit(text: string): Unit {
  return isUnit(text) ? text : "kg";
}

console.log(setUnit("lb"));
console.log(setUnit("stone"));`,
  compilerResult: `No errors.`,
  emittedJs: `function isUnit(text) {
    return text === "kg" || text === "lb";
}
function setUnit(text) {
    return isUnit(text) ? text : "kg";
}
console.log(setUnit("lb"));
console.log(setUnit("stone"));`,
  output: `lb
kg`,
  note: `Start the name with is or has. Readers then recognise a guard in the middle of a condition without looking it up.`,
  mistakes: [
    `Declaring the return type as boolean out of habit. The function works and the narrowing is silently missing.`,
    `Calling the guard, storing the result in a variable declared with let, and testing it later. Only a const keeps the connection to the value.`
  ],
  edgeCases: [
    `TypeScript 5.5 infers predicates for simple functions. That is course only, not usable in this site's code. Writing them out is clearer for exported functions in any case.`
  ],
  subsections: [
    {
      heading: `1.1 The predicate must fit the parameter`,
      level: `beginner`,
      paragraphs: [
        `You cannot claim an unrelated type. The type after is has to be assignable to the parameter type, otherwise you get error TS2677. A guard narrows, so it has to end up somewhere inside the set it started from.`,
        `Decide carefully what the parameter type should be. unknown accepts anything and suits data from outside. A specific union suits internal code and gives you a better false branch, because the rest of the union remains.`
      ],
      analogy: `You may ask the fruit seller for the ripe pears among the pears. You may not ask for the ripe hammers among the pears.`,
      wrongCode: `function isTableNumber(text: string): text is number {
  return Number.isInteger(Number(text));
}`,
      compilerError: `index.ts(1,47): error TS2677: A type predicate's type must be assignable to its parameter's type.
  Type 'number' is not assignable to type 'string'.`,
      code: `type TableRef = number | "bar" | "terrace";

function isTableNumber(ref: TableRef): ref is number {
  return typeof ref === "number";
}

function serveAt(ref: TableRef): string {
  return isTableNumber(ref) ? \`table \${ref.toFixed(0)}\` : \`the \${ref}\`;
}

console.log(serveAt(7));
console.log(serveAt("terrace"));`,
      compilerResult: `No errors.`,
      output: `table 7
the terrace`,
      note: `If you want to turn the text "7" into the number 7, you need a function that converts and returns number | undefined. A guard only judges, it never changes the value.`
    },
    {
      heading: `1.2 A guard can lie`,
      level: `intermediate`,
      paragraphs: [
        `The body is not compared with the promise. Write return true and the compiler is satisfied. So a mistake in a guard is worse than most mistakes: it produces a wrong type that everyone afterwards trusts.`,
        `Typical causes are a property added to the interface later, a check copied from another guard, and a typo in a property name that is compared with undefined.`
      ],
      analogy: `A stamp saying "inspected" is worth as much as the inspector's care. The stamp itself cannot tell whether anyone opened the box.`,
      wrongCode: `interface Hive {
  id: number;
  frames: number[];
}

function isHive(value: object): value is Hive {
  return "id" in value;
}

const reading: object = { id: 4 };
if (isHive(reading)) {
  console.log(reading.frames.length);
}`,
      compilerError: `No compiler error. At runtime:
TypeError: Cannot read properties of undefined (reading 'length')`,
      code: `interface Hive {
  id: number;
  frames: number[];
}

function isHive(value: object): value is Hive {
  return (
    "id" in value && typeof value.id === "number" &&
    "frames" in value && Array.isArray(value.frames) &&
    value.frames.every((frame) => typeof frame === "number")
  );
}

for (const reading of [{ id: 4 }, { id: 5, frames: [2, 8] }, { id: 6, frames: ["full"] }]) {
  console.log(reading.id, isHive(reading) ? \`\${reading.frames.length} frames\` : "rejected");
}`,
      compilerResult: `No errors.`,
      output: `4 rejected
5 2 frames
6 rejected`,
      note: `Test each guard with at least one value per property that should be rejected. Three lines of test code catch what the compiler cannot.`
    }
  ]
};
