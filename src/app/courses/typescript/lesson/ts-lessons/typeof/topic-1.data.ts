import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `1. Two operators with one name`,
  level: `beginner`,
  paragraphs: [
    `Position decides which operator you get. In an expression, that is in a condition, on the right of an equals sign or as an argument, typeof is JavaScript. In a type position, meaning after a colon, after type X = or between angle brackets, it is the type query.`,
    `The results differ in kind. The JavaScript operator knows eight answers: "string", "number", "bigint", "boolean", "symbol", "undefined", "object" and "function". The type query returns the full static type, with property names and literal types where known.`,
    `They meet in one place. When you compare the runtime result in a condition, the compiler understands the check and narrows the variable in the branch. That is the first operator informing the type system, and still not a type query.`
  ],
  analogy: `"What is this?" asked at a market stall gets you "fruit". Asked of the grower it gets you "Conference pear, picked on Monday". Same question, different person.`,
  wrongCode: `const station = { name: "Coast FM", frequency: 98.4 };

const copy: "object" = typeof station;
type Station = typeof station;

const other: Station = { name: "Night Radio" };`,
  compilerError: `index.ts(3,7): error TS2322: Type '"string" | "number" | "bigint" | "boolean" | "symbol" | "undefined" | "object" | "function"' is not assignable to type '"object"'.
  Type '"string"' is not assignable to type '"object"'.
index.ts(6,7): error TS2741: Property 'frequency' is missing in type '{ name: string; }' but required in type '{ name: string; frequency: number; }'.`,
  code: `const station = { name: "Coast FM", frequency: 98.4 };

const runtimeAnswer = typeof station;
type Station = typeof station;

const other: Station = { name: "Night Radio", frequency: 101.2 };

console.log(runtimeAnswer);
console.log(typeof station.name, typeof other.frequency);`,
  compilerResult: `No errors.`,
  output: `object
string number`,
  note: `runtimeAnswer holds the text "object". Station has the two properties. Everything else in this lesson builds on that difference.`,
  mistakes: [
    `Writing type Kind = "typeof station" with quotes, or if (station === typeof Station). One is a text, the other compares a value with a name that no longer exists.`,
    `Expecting runtime typeof to recognise interfaces. For any object it says "object", and it says the same for null and arrays.`
  ],
  edgeCases: [
    `The JavaScript operator may be applied to a name that was never declared and returns "undefined". The type query needs a name that the compiler can find.`
  ],
  subsections: [
    {
      heading: `1.1 See which one survives`,
      level: `beginner`,
      paragraphs: [
        `The emitted JavaScript makes the difference visible. Type queries are erased along with the rest of the type syntax, while the runtime operator is copied unchanged.`,
        `This also tells you about cost and capability. A type query cannot influence what the program does, and a runtime check cannot look inside an object.`
      ],
      analogy: `The architect's note on the drawing and the sign on the door both say "kitchen". After the building is finished, only one of them is still there.`,
      code: `const sample = { litres: 40, sealed: true };

type Sample = typeof sample;

function describe(value: Sample | string): string {
  if (typeof value === "string") {
    return value;
  }
  return \`\${value.litres} l, \${value.sealed ? "sealed" : "open"}\`;
}

console.log(describe(sample));
console.log(describe("lost in transit"));`,
      compilerResult: `No errors.`,
      emittedJs: `const sample = { litres: 40, sealed: true };
function describe(value) {
    if (typeof value === "string") {
        return value;
    }
    return \`\${value.litres} l, \${value.sealed ? "sealed" : "open"}\`;
}
console.log(describe(sample));
console.log(describe("lost in transit"));`,
      output: `40 l, sealed
lost in transit`,
      note: `Read the emitted code: one typeof is left, the one inside the if.`
    },
    {
      heading: `1.2 The query sees the narrowed type`,
      level: `intermediate`,
      paragraphs: [
        `A type query answers for the place where it stands. If a variable was narrowed by a check, typeof returns the narrowed type inside the branch and the declared one outside.`,
        `You rarely need it on purpose, but it explains surprises when somebody moves a type alias into an if block. It can be handy for a second variable that should have the same type as the narrowed one.`
      ],
      analogy: `"What is in the box?" has one answer before you open it and a better one afterwards.`,
      wrongCode: `function normalise(ticket: string | number): string {
  const backup: typeof ticket = 0;
  if (typeof ticket === "string") {
    const cleaned: typeof ticket = 17;
    return cleaned;
  }
  return String(backup + 1);
}`,
      compilerError: `index.ts(4,11): error TS2322: Type 'number' is not assignable to type 'string'.`,
      code: `function normalise(ticket: string | number): string {
  if (typeof ticket === "string") {
    const cleaned: typeof ticket = ticket.trim().toUpperCase();
    return cleaned;
  }
  const rounded: typeof ticket = Math.round(ticket);
  return \`T-\${rounded}\`;
}

console.log(normalise("  a-19 "));
console.log(normalise(18.7));`,
      compilerResult: `No errors.`,
      output: `A-19
T-19`,
      note: `In the first branch typeof ticket is string, after it number. The word appears three times in the function: once as a runtime check, twice as a query.`
    }
  ]
};
