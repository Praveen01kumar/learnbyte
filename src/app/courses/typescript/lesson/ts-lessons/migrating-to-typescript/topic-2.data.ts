import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `2. Adding types as comments first`,
  level: `intermediate`,
  paragraphs: [
    `In JavaScript files the compiler reads JSDoc comments as if they were annotations. The file stays plain JavaScript: no build step, no rename, no discussion about syntax with colleagues who are not convinced yet. For some projects, such as small command line tools and configuration scripts, this is even the final state.`,
    `The tags you need are few. @param and @returns describe functions, @type describes a variable, @typedef gives a shape a name. Square brackets around a parameter name make it optional. Types in the braces use normal TypeScript syntax, including unions and generics.`,
    `One detail helps during a migration: these comments count even if the file is not checked. In the example the .js file is taken without a check, and its callers in TypeScript are held to what the comments say.`
  ],
  analogy: `Before moving house you write on each box what is in it and which room it belongs to. The things do not change, and the move becomes much easier.`,
  wrongCode: `// file: heel.js
/**
 * @param {number} height in millimetres
 * @param {"rubber" | "leather"} [material]
 * @returns {string}
 */
export function heelTag(height, material = "rubber") {
  return \`\${material} \${height}\`;
}
// file: index.ts
import { heelTag } from "./heel.js";

console.log(heelTag("25", "cork"));`,
  compilerError: `index.ts(3,21): error TS2345: Argument of type 'string' is not assignable to parameter of type 'number'.`,
  code: `// file: heel.js
/**
 * @param {number} height in millimetres
 * @param {"rubber" | "leather"} [material]
 * @returns {string}
 */
export function heelTag(height, material = "rubber") {
  return \`\${material} \${height}\`;
}
// file: index.ts
import { heelTag } from "./heel.js";

console.log(heelTag(25));
console.log(heelTag(60, "leather"));`,
  compilerResult: `No errors.`,
  output: `rubber 25
leather 60`,
  note: `Old comments start to matter as well. If somebody wrote {number} years ago for a parameter that also takes text, the callers are now checked against that. Expect a few surprises, and fix the comment where it is wrong.`,
  mistakes: [
    `Writing TypeScript syntax into a .js file. An annotation such as total: number there gives TS8010.`,
    `Adding JSDoc to every private helper. Describe exported functions, inference does the rest.`
  ],
  edgeCases: [
    `If a @param name does not match a real parameter, the type is not applied. With checkJs on, the mismatch is reported.`
  ],
  subsections: [
    {
      heading: `2.1 Shapes, imported types and generics`,
      level: `intermediate`,
      paragraphs: [
        `Object shapes that appear more than once should have a name. @typedef creates one, and @property lines describe its fields. Other files can use the name through import("./file.js").Name inside the braces. The same expression reaches types in .ts files, which is useful: put the shared types into one types.ts right away and use them from both worlds.`,
        `Generic functions work too. @template declares the type parameter. That is about as far as JSDoc should go. When comments get longer than the function, the file is ready to be renamed.`
      ],
      analogy: `In a kitchen with several cooks, "the usual sauce" only works if the recipe hangs on the wall. Then a single word is enough for everybody.`,
      code: `// file: types.ts
export interface Repair {
  ticket: number;
  shoe: string;
  euros: number;
}
// file: bench.js
// @ts-check
/** @typedef {import("./types.js").Repair} Repair */

/** @type {Repair[]} */
const bench = [
  { ticket: 71, shoe: "boot", euros: 28 },
  { ticket: 72, shoe: "loafer", euros: 19 },
];

/**
 * @template T
 * @param {readonly T[]} list
 * @param {(item: T) => number} valueOf
 * @returns {T | undefined}
 */
export function highest(list, valueOf) {
  return [...list].sort((a, b) => valueOf(b) - valueOf(a))[0];
}

export const dearest = () => highest(bench, (repair) => repair.euros);
// file: index.ts
import { dearest, highest } from "./bench.js";

console.log(dearest()?.shoe);
console.log(highest(["tongue", "eyelet", "lace"], (part) => part.length));`,
      compilerResult: `No errors.`,
      output: `boot
tongue`,
      note: `The file types.ts holds types only, so its output is an empty module. The import inside the comment is never executed.`
    },
    {
      heading: `2.2 Casts and satisfies in plain JavaScript`,
      level: `advanced`,
      paragraphs: [
        `Sometimes you know more than the compiler, for example about parsed JSON. In a .ts file you would write as. In JavaScript the same thing is a @type comment in front of an expression in parentheses. The parentheses are required. Without them the comment has no effect on the expression.`,
        `Since TypeScript 5.0 there is also @satisfies. It checks a value against a type and keeps the exact type of the value. For lookup tables and configuration objects this is the better tool, since a cast would hide mistakes. The example shows a table with a mistake that @satisfies finds.`
      ],
      analogy: `"I vouch for him" is a cast. "Please check his ticket, but let him keep his own seat" is satisfies.`,
      wrongCode: `// file: glue.js
// @ts-check
/** @satisfies {Record<string, { hours: number }>} */
export const glues = {
  contact: { hours: 2 },
  wood: { hour: 12 },
};
// file: index.ts
import { glues } from "./glue.js";

console.log(glues.contact.hours);`,
      compilerError: `glue.js(5,11): error TS2322: Type '{ hour: number; }' is not assignable to type '{ hours: number; }'.
  Object literal may only specify known properties, but 'hour' does not exist in type '{ hours: number; }'. Did you mean to write 'hours'?`,
      code: `// file: glue.js
// @ts-check
/** @satisfies {Record<string, { hours: number }>} */
export const glues = {
  contact: { hours: 2 },
  wood: { hours: 12 },
};

/** @param {string} text */
export function readJob(text) {
  const job = /** @type {{ glue: keyof typeof glues }} */ (JSON.parse(text));
  return \`\${job.glue}: \${glues[job.glue].hours} h\`;
}
// file: index.ts
import { glues, readJob } from "./glue.js";

console.log(Object.keys(glues).join(", "));
console.log(readJob('{"glue":"wood"}'));`,
      compilerResult: `No errors.`,
      output: `contact, wood
wood: 12 h`,
      note: `A cast in a comment is as unchecked as one in TypeScript. For text that comes from outside, write a real check before the application relies on it.`
    }
  ]
};
