import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `6. Flattening a tree that grew too deep`,
  level: `advanced`,
  paragraphs: [
    `A tree with five levels usually mirrors the organisation chart of the year it was written. The useful question is not how to shorten the paths but which levels carry information. If a level has a single child, or its name repeats what the leaf says, it can go.`,
    `Modules make the flat version easy. Every leaf becomes a file, folders take over the grouping, and users import the function they want. The levels remain visible in the import path, once per file, instead of in every call.`,
    `Do it leaf by leaf. A leaf that depends on nothing can move today, while the rest of the tree stays as it is.`
  ],
  analogy: `A drawer with a box in it, with a pouch in the box, with a single key in the pouch. Hang the key on a hook by the door and three containers are free.`,
  wrongCode: `// file: rental/skis.ts
export function price(days: number): number {
  return days * 24;
}
// file: rental/boots.ts
export function price(days: number): number {
  return days * 11;
}
// file: index.ts
import { price } from "./rental/skis.js";
import { price } from "./rental/boots.js";
console.log(price(2));`,
  compilerError: `index.ts(1,10): error TS2300: Duplicate identifier 'price'.
index.ts(2,10): error TS2300: Duplicate identifier 'price'.`,
  code: `// file: rental/skis.ts
export function skiPrice(days: number): number {
  return days * 24;
}
// file: rental/boots.ts
export function bootPrice(days: number): number {
  return days * 11;
}
// file: index.ts
import { bootPrice } from "./rental/boots.js";
import { skiPrice } from "./rental/skis.js";

const days = 3;
console.log(\`skis \${skiPrice(days)}, boots \${bootPrice(days)}\`);`,
  compilerResult: `No errors.`,
  output: `skis 72, boots 33`,
  note: `The wrong version shows what a tree gave you for free: two leaves could both use the name price. When you flatten, put the lost word back into the function name.`,
  mistakes: [
    `Recreating the tree one to one with a folder and an index file per level. That is the same depth in another notation.`,
    `Renaming and moving in one step. Move first, let the tests pass, rename afterwards.`
  ],
  edgeCases: [
    `Shared private helpers of a former parent need a home. Give them a file of their own and do not export them from the public entry point.`
  ],
  subsections: [
    {
      heading: `6.1 Keeping the tree for callers`,
      level: `intermediate`,
      paragraphs: [
        `Sometimes the dotted form is part of a public interface you may not break. You can split the implementation into modules and still offer the tree: import each module as a whole, and export an object with those pieces, or use export * as, which JavaScript has supported since ES2020.`,
        `Callers continue to write the path, and you get files with their own scope.`
      ],
      analogy: `A restaurant can rebuild its kitchen completely and leave the menu untouched. Guests order dish number 14 as they always have.`,
      code: `// file: climb/ropes.ts
export const lengths = [60, 70, 80];
export function longest(): number {
  return Math.max(...lengths);
}
// file: climb/grades.ts
export function isHard(grade: number): boolean {
  return grade >= 7;
}
// file: climb.ts
export * as Ropes from "./climb/ropes.js";
export * as Grades from "./climb/grades.js";
// file: index.ts
import * as Climb from "./climb.js";

console.log(Climb.Ropes.longest());
console.log(Climb.Grades.isHard(6.2));`,
      compilerResult: `No errors.`,
      output: `80
false`,
      note: `The paths look like nested namespaces, yet every level is a genuine module object. No wrapper functions are emitted.`
    },
    {
      heading: `6.2 Nested objects when you need lookup by key`,
      level: `advanced`,
      paragraphs: [
        `There is one thing a namespace cannot express well: choosing a branch with a variable. You can index a namespace object with one of its known keys, but a tree that is really a table of data reads better as a nested object literal.`,
        `With as const the literal types survive, and indexed access types let you name any branch of it.`
      ],
      analogy: `A price list on the wall beats a row of closed doors with prices behind them, at least when customers ask "and how much is that one?" all day.`,
      wrongCode: `const tariffs = {
  day: { car: 30, bike: 8 },
  night: { car: 18, bike: 5 },
} as const;

function fee(shift: string): number {
  return tariffs[shift].car;
}`,
      compilerError: `index.ts(7,10): error TS7053: Element implicitly has an 'any' type because expression of type 'string' can't be used to index type '{ readonly day: { readonly car: 30; readonly bike: 8; }; readonly night: { readonly car: 18; readonly bike: 5; }; }'.
  No index signature with a parameter of type 'string' was found on type '{ readonly day: { readonly car: 30; readonly bike: 8; }; readonly night: { readonly car: 18; readonly bike: 5; }; }'.`,
      code: `const tariffs = {
  day: { car: 30, bike: 8 },
  night: { car: 18, bike: 5 },
} as const;

type Shift = keyof typeof tariffs;
type Vehicle = keyof (typeof tariffs)[Shift];

function fee(shift: Shift, vehicle: Vehicle): number {
  return tariffs[shift][vehicle];
}

console.log(fee("night", "car"));
console.log(fee("day", "bike"));`,
      compilerResult: `No errors.`,
      output: `18
8`,
      note: `Rule of thumb: code goes in modules, data goes in objects, and a namespace tree is what you keep only for typings.`
    }
  ]
};
