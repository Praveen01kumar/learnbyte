import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `4. Type-only and default members`,
  level: `intermediate`,
  paragraphs: [
    `Two details of the star deserve their own topic, because people discover them by accident. The first is that a namespace import can be type-only. The second is what happens to a default export.`,
    `With import type * as, the whole import is erased and the name can be used only in types. Without the word type, tsc still removes the import if you used nothing but types from it, unless verbatimModuleSyntax is on. So the word is again a statement of intent that no setting can change.`,
    `A default export is part of the namespace under the key default. It is not merged into the top level and it is not left out. If you expected the namespace to be the default export, you will find it one step further in.`
  ],
  analogy: `A family photo shows everyone, the head of the family as well. That person is one of the faces in the picture and does not own the frame.`,
  wrongCode: `// file: kiln.ts
export interface Firing { celsius: number; hours: number }
export class Kiln {
  run(firing: Firing): string { return \`\${firing.hours} h at \${firing.celsius}\`; }
}
// file: index.ts
import type * as pottery from "./kiln.js";

const glaze: pottery.Firing = { celsius: 1220, hours: 9 };
console.log(new pottery.Kiln().run(glaze));`,
  compilerError: `index.ts(4,17): error TS1361: 'pottery' cannot be used as a value because it was imported using 'import type'.`,
  code: `// file: kiln.ts
console.log("kiln module loaded");

export interface Firing {
  celsius: number;
  hours: number;
}
export type Clay = "stoneware" | "porcelain";
// file: index.ts
import type * as pottery from "./kiln.js";

const clay: pottery.Clay = "stoneware";
const glaze: pottery.Firing = { celsius: 1220, hours: 9 };
console.log(clay, glaze.celsius * glaze.hours);`,
  compilerResult: `No errors. The import leaves no trace in the output, so the message in kiln.ts is never printed.`,
  emittedJs: `const clay = "stoneware";
const glaze = { celsius: 1220, hours: 9 };
console.log(clay, glaze.celsius * glaze.hours);`,
  output: `stoneware 10980`,
  note: `This form is pleasant for modules that only describe data, such as generated API types. api.Order and api.Customer read better than forty names in braces.`,
  mistakes: [
    `Expecting import * to skip the default export. Only export * from skips it, which is a different statement.`,
    `Importing a module of generated types with a normal star import under verbatimModuleSyntax. The module is then loaded at runtime for nothing.`
  ],
  edgeCases: [
    `typeof works on a type-only namespace as well. typeof pottery describes the module even though the module is not loaded.`
  ],
  subsections: [
    {
      heading: `4.1 Reaching the default export`,
      level: `intermediate`,
      paragraphs: [
        `There are three ways to have both the default and the rest. Write the default name, a comma and the star in one import. Or use the default property of the namespace. Or import twice.`,
        `The combined form is the one people forget exists.`
      ],
      analogy: `You ring the bell for the flat of the caretaker, or you ring for the whole house. A visitor who needs both may do both in one go.`,
      wrongCode: `// file: compost.ts
export default function daysUntilReady(celsius: number): number {
  return Math.round(4000 / celsius);
}
// file: index.ts
import * as compost from "./compost.js";
const days: number = compost.default;
console.log(days);`,
      compilerError: `index.ts(2,22): error TS2322: Type '(celsius: number) => number' is not assignable to type 'number'.`,
      code: `// file: compost.ts
export default function daysUntilReady(celsius: number): number {
  return Math.round(4000 / celsius);
}
export const turnEveryDays = 7;
// file: index.ts
import daysUntilReady, * as compost from "./compost.js";

console.log(daysUntilReady(50));
console.log(compost.default(40), compost.turnEveryDays);
console.log(compost.default === daysUntilReady);`,
      compilerResult: `No errors.`,
      output: `80
100 7
true`,
      note: `The order is fixed: default first, then the star. Braces and a star cannot be combined in one statement.`
    },
    {
      heading: `4.2 A namespace as a type parameter`,
      level: `advanced`,
      paragraphs: [
        `Since typeof gives the module a type, you can write helpers that work on any module. A typical one lists the names of all exports of a certain type, for instance all functions, so that a command line tool can offer them.`,
        `The mapped type below keeps only the keys whose value is a function and drops constants. The runtime part performs the same test with typeof, so that types and behaviour agree.`
      ],
      analogy: `From any toolbox, take out what has a handle. The instruction works for the carpenter's box and the gardener's, without listing a single tool.`,
      code: `// file: garden.ts
export const zone = 7;
export const sow = (plant: string): string => \`sow \${plant}\`;
export const prune = (plant: string): string => \`prune \${plant}\`;
// file: index.ts
import * as garden from "./garden.js";

type FunctionNames<Module> = {
  [Name in keyof Module]: Module[Name] extends (...args: never[]) => string ? Name : never;
}[keyof Module];

type GardenCommand = FunctionNames<typeof garden>;

const plan: GardenCommand[] = ["prune", "sow"];
console.log(plan.map((command) => garden[command]("currant")));

const available = Object.entries(garden)
  .filter(([, member]) => typeof member === "function")
  .map(([name]) => name);
console.log(available);`,
      compilerResult: `No errors.`,
      output: `[ 'prune currant', 'sow currant' ]
[ 'prune', 'sow' ]`,
      note: `Putting "zone" into the plan is a compile error. The constant is an export, but not one of the function names.`
    }
  ]
};
