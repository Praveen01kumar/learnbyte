import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `2. as const on objects and arrays`,
  level: `intermediate`,
  paragraphs: [
    `A const assertion tells the compiler: treat this expression as something that will not change. Three things follow. Literals are not widened, properties become readonly, and arrays become readonly tuples. The rule applies to everything written within the expression, at any depth.`,
    `The word assertion is a bit unfortunate. Unlike as SomeType, as const cannot claim anything false about the values. It only asks for the most precise type of what is written there.`,
    `Since the type now contains the values, you can derive others from it. The list of permitted words is written once, as data, and the union follows with typeof and an index access. That is the most common reason to use as const at all.`
  ],
  analogy: `Pressed flowers behind glass keep their exact shape. You can study them, make a drawing from them, and count the petals. You just cannot arrange them differently.`,
  wrongCode: `const tempos = ["largo", "andante", "presto"];
type Tempo = (typeof tempos)[number];

const speeds: Record<"largo" | "andante" | "presto", number> = { largo: 50, andante: 80, presto: 180 };
const pick = (tempo: Tempo): number => speeds[tempo];`,
  compilerError: `index.ts(5,40): error TS7053: Element implicitly has an 'any' type because expression of type 'string' can't be used to index type 'Record<"largo" | "andante" | "presto", number>'.
  No index signature with a parameter of type 'string' was found on type 'Record<"largo" | "andante" | "presto", number>'.`,
  code: `const tempos = ["largo", "andante", "presto"] as const;
type Tempo = (typeof tempos)[number];

const speeds: Record<Tempo, number> = { largo: 50, andante: 80, presto: 180 };

function isTempo(text: string): text is Tempo {
  return tempos.some((tempo) => tempo === text);
}

for (const text of ["presto", "disco"]) {
  console.log(text, isTempo(text) ? speeds[text] : "is not a tempo");
}`,
  compilerResult: `No errors. Tempo is "largo" | "andante" | "presto", derived from the array.`,
  output: `presto 180
disco is not a tempo`,
  note: `Without as const the array is string[], and the derived type is just string.`,
  mistakes: [
    `Writing the union by hand next to the array. The two will drift apart.`,
    `Using as const on a value that the program is supposed to modify, and then fighting with readonly.`
  ],
  edgeCases: [
    `as const leaves no trace in the JavaScript. It costs nothing at run time, and it protects nothing there either.`
  ],
  subsections: [
    {
      heading: `2.1 How deep it goes, and what it does not freeze`,
      level: `intermediate`,
      paragraphs: [
        `Nested objects and arrays written within the literal are covered. A variable that you mention inside is not. Its type was determined at its own declaration, and as const cannot look back.`,
        `At run time the object stays an ordinary changeable object. Code that has the type any, or plain JavaScript, can alter it. If this is a danger, add Object.freeze, which protects one level per call.`
      ],
      analogy: `The varnish covers everything that is painted on the board. The drawer you slide into it afterwards comes with the surface it had before.`,
      wrongCode: `const layout = {
  page: { width: 210, margins: [20, 15] },
} as const;

layout.page.margins.push(10);
layout.page.width = 297;`,
      compilerError: `index.ts(5,21): error TS2339: Property 'push' does not exist on type 'readonly [20, 15]'.
index.ts(6,13): error TS2540: Cannot assign to 'width' because it is a read-only property.`,
      code: `const margins = [20, 15];
const layout = { page: { width: 210 }, margins } as const;

layout.margins.push(10);
console.log(layout.margins.length);

const frozen = Object.freeze({ width: 210, unit: "mm" } as const);
console.log(Reflect.set(frozen, "width", 297), frozen.width);`,
      compilerResult: `No errors.`,
      output: `3
false 210`,
      note: `The push is allowed since margins was a number[] before it was placed in the object. Write the array directly into the literal if it should be covered.`
    },
    {
      heading: `2.2 Where as const is not allowed`,
      level: `advanced`,
      paragraphs: [
        `The assertion works on literals: text, numbers, booleans, arrays, objects, template strings and references to enum members. It cannot be applied to a variable, a function call or a calculation. The message is TS1355.`,
        `For a conditional expression you put it on each branch. For template strings it has a special effect. Normally the result is string, with as const it is a template literal type, and if all parts are known, it is the exact text.`
      ],
      analogy: `You can laminate a sheet of paper. You cannot laminate the instruction "whatever is on the desk".`,
      wrongCode: `const base = "studio";
const room = base as const;
const door = (base.length > 3 ? "wide" : "narrow") as const;`,
      compilerError: `index.ts(2,14): error TS1355: A 'const' assertions can only be applied to references to enum members, or string, number, boolean, array, or object literals.
index.ts(3,14): error TS1355: A 'const' assertions can only be applied to references to enum members, or string, number, boolean, array, or object literals.`,
      code: `const base = "studio";
const loose = \`\${base}-7\`;
const exact = \`\${base}-7\` as const;
const door = base.length > 3 ? ("wide" as const) : ("narrow" as const);

const keyTags: Record<"studio-7", string> = { "studio-7": "red tag" };
console.log(keyTags[exact]);
console.log(loose === exact, door);`,
      compilerResult: `No errors.`,
      output: `red tag
true wide`,
      note: `keyTags[loose] would be an error, although both variables contain the same text at run time.`
    }
  ]
};
