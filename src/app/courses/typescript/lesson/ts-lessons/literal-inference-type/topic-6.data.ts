import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `6. Literals that come out of functions`,
  level: `advanced`,
  paragraphs: [
    `Return values have rules of their own. A function that returns a single text literal is inferred as returning string. With two different literals the result is the union of both. And a literal in a returned object is widened, because the property may be changed.`,
    `The first rule is surprising at first, but sensible: a function that always returns the same text is usually a placeholder that will be extended.`,
    `To keep the literal, use as const at the return, or declare the type. In callbacks the same thing happens again and again, for instance in map((item) => ({ kind: "row", item })), where kind turns into string.`
  ],
  analogy: `A machine that has only ever made blue buttons is entered in the inventory as "button machine". One with a switch for blue and green is entered with both colours.`,
  wrongCode: `type Block = { kind: "heading" | "text"; content: string };

const lines = ["# Care of felt", "Brush gently."];
const parsed = lines.map((line) => ({
  kind: line.startsWith("#") ? "heading" : "text",
  content: line,
}));
const blocks: Block[] = parsed;`,
  compilerError: `index.ts(8,7): error TS2322: Type '{ kind: string; content: string; }[]' is not assignable to type 'Block[]'.
  Type '{ kind: string; content: string; }' is not assignable to type 'Block'.
    Types of property 'kind' are incompatible.
      Type 'string' is not assignable to type '"heading" | "text"'.`,
  code: `type Block = { kind: "heading" | "text"; content: string };

const lines = ["# Care of felt", "Brush gently."];
const blocks = lines.map((line): Block => {
  const isHeading = line.startsWith("#");
  return { kind: isHeading ? "heading" : "text", content: line.replace(/^# /, "") };
});

for (const { kind, content } of blocks) {
  console.log(kind === "heading" ? content.toUpperCase() : content);
}`,
  compilerResult: `No errors.`,
  output: `CARE OF FELT
Brush gently.`,
  note: `The return type on the arrow function is worth its few characters. It also reports surplus properties in the returned object.`,
  mistakes: [
    `Asserting the whole result as Block[]. A typo in "heading" may slip through that way.`,
    `Placing as const behind the function call. It has to stand at the literal inside.`
  ],
  edgeCases: [
    `Two return statements with the same single literal are treated like one, and the type is string.`
  ],
  subsections: [
    {
      heading: `6.1 Factories for actions and messages`,
      level: `advanced`,
      paragraphs: [
        `Functions that create tagged objects are the typical use of as const in a return. The type of the message is then derived from the factories with ReturnType, and a union of all factories gives a discriminated union.`,
        `The pattern is known from state management. The advantage is that the tag is written in one place only, and a rename is followed by the compiler everywhere.`
      ],
      analogy: `A stamp in the office prints "PAID" in the same way each time. Whoever sorts the papers later relies on the stamp and not on the handwriting of the clerk.`,
      wrongCode: `const pour = (ml: number) => ({ type: "pour", ml });
const rinse = () => ({ type: "rinse" });

type Step = ReturnType<typeof pour> | ReturnType<typeof rinse>;

function run(step: Step): string {
  return step.type === "pour" ? \`pour \${step.ml} ml\` : "rinse";
}`,
      compilerError: `index.ts(7,46): error TS2339: Property 'ml' does not exist on type 'Step'.
  Property 'ml' does not exist on type '{ type: string; }'.`,
      code: `const pour = (ml: number) => ({ type: "pour", ml }) as const;
const rinse = () => ({ type: "rinse" }) as const;

type Step = ReturnType<typeof pour> | ReturnType<typeof rinse>;

function run(step: Step): string {
  return step.type === "pour" ? \`pour \${step.ml} ml\` : "rinse the cup";
}

console.log([rinse(), pour(180)].map(run));`,
      compilerResult: `No errors.`,
      output: `[ 'rinse the cup', 'pour 180 ml' ]`,
      note: `ml stays number in both versions. as const affects only what is written as a literal, and ml is a parameter.`
    },
    {
      heading: `6.2 Building text types from parts`,
      level: `advanced`,
      paragraphs: [
        `Literal types can be calculated with. A template literal type puts them together, and a generic function with two text parameters returns the exact combined text as its type. For event names, translation keys and paths this gives you types that no one has to maintain.`,
        `The implementation needs as const at the template string. The compiler then infers the matching template literal type, and the return type can even be left out.`
      ],
      analogy: `Letters in a type case are combined into words, and anyone who knows the letters used also knows the word without having seen the print.`,
      wrongCode: `function eventName<S extends string, A extends string>(subject: S, action: A) {
  return \`\${subject}:\${action}\`;
}

const opened: "door:opened" = eventName("door", "opened");`,
      compilerError: `index.ts(5,7): error TS2322: Type 'string' is not assignable to type '"door:opened"'.`,
      code: `function eventName<S extends string, A extends string>(subject: S, action: A) {
  return \`\${subject}:\${action}\` as const;
}

const opened: "door:opened" = eventName("door", "opened");
const counters: Record<"door:opened" | "door:closed", number> = {
  "door:opened": 0,
  "door:closed": 0,
};

counters[opened] += 1;
counters[eventName("door", "closed")] += 2;
console.log(counters);`,
      compilerResult: `No errors.`,
      output: `{ 'door:opened': 1, 'door:closed': 2 }`,
      note: `With subject typed as "door" | "window" and action as "opened" | "closed", the result is a union of four texts.`
    }
  ]
};
