import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `3. Type-only imports with import type`,
  level: `intermediate`,
  paragraphs: [
    `Write import type { Invoice } and you make a statement: this name is used as a type and nothing else. The compiler enforces it. The whole line is guaranteed to be gone from the output, and using the name as a value is an error.`,
    `Without the word type, tsc works it out. If all names of an import are only used in type positions, it drops the import. That guess is usually right, but it needs information about the other file: is Invoice a class or an interface? Tools that translate one file at a time, such as esbuild, swc or Babel, cannot look there. Being explicit removes the guess for everybody.`,
    `There is a second benefit. A type-only import cannot take part in a runtime import cycle, because it does not exist at runtime.`
  ],
  analogy: `An architect visits a finished house with a notebook to copy the floor plan. She leaves with drawings. She does not get a set of keys, and nobody expects the house to be moved into her office.`,
  wrongCode: `// file: invoice.ts
export class Invoice {
  constructor(readonly id: string, readonly cents: number) {}
}
// file: index.ts
import type { Invoice } from "./invoice.js";

const draft = new Invoice("2041", 7200);
console.log(draft.id);`,
  compilerError: `index.ts(3,19): error TS1361: 'Invoice' cannot be used as a value because it was imported using 'import type'.`,
  code: `// file: invoice.ts
export class Invoice {
  constructor(readonly id: string, readonly cents: number) {}
}

console.log("invoice module loaded");
// file: index.ts
import type { Invoice } from "./invoice.js";

function summary(invoice: Invoice): string {
  return \`\${invoice.id}: \${invoice.cents / 100}\`;
}

console.log(summary({ id: "2041", cents: 7200 }));`,
  compilerResult: `No errors. The import is erased, so invoice.ts never runs and its message is missing from the output.`,
  emittedJs: `function summary(invoice) {
    return \`\${invoice.id}: \${invoice.cents / 100}\`;
}
console.log(summary({ id: "2041", cents: 7200 }));`,
  output: `2041: 72`,
  note: `Error TS1361 names the exact problem: the name was imported using import type and cannot be used as a value. Remove the word type if you do need the class.`,
  mistakes: [
    `Adding import type to a class that you also construct or test with instanceof.`,
    `Combining a default import and named imports in one import type line. The grammar allows one or the other, so split it into two lines.`
  ],
  edgeCases: [
    `You can still use a type-only imported value inside a type query. typeof followed by the name in a type position is fine, since that is a type too.`
  ],
  subsections: [
    {
      heading: `3.1 Marking single names inside the braces`,
      level: `intermediate`,
      paragraphs: [
        `Often you need a function and a type from the same file. Since TypeScript 4.5 you can put the word type before individual names. The value stays, the marked names are erased.`,
        `Which form is better? With several types from one file, a separate import type line reads well. For one type next to one function, the inline form saves a line. The difference becomes real only under verbatimModuleSyntax, as you will see below.`
      ],
      analogy: `On a shopping list you mark one line with "just look at the price". Everything else goes into the basket.`,
      wrongCode: `// file: route.ts
export interface Stop { name: string; minute: number }
export function nextStop(stops: Stop[], minute: number): Stop | undefined {
  return stops.find((stop) => stop.minute > minute);
}
// file: index.ts
import { type nextStop, type Stop } from "./route.js";
const stops: Stop[] = [{ name: "Mill Lane", minute: 12 }];
console.log(nextStop(stops, 5));`,
      compilerError: `index.ts(3,13): error TS1361: 'nextStop' cannot be used as a value because it was imported using 'import type'.`,
      code: `// file: route.ts
export interface Stop {
  name: string;
  minute: number;
}

export function nextStop(stops: Stop[], minute: number): Stop | undefined {
  return stops.find((stop) => stop.minute > minute);
}
// file: index.ts
import { nextStop, type Stop } from "./route.js";

const stops: Stop[] = [
  { name: "Mill Lane", minute: 12 },
  { name: "Old Bridge", minute: 19 },
];
console.log(nextStop(stops, 15)?.name);`,
      compilerResult: `No errors.`,
      emittedJs: `import { nextStop } from "./route.js";
const stops = [
    { name: "Mill Lane", minute: 12 },
    { name: "Old Bridge", minute: 19 },
];
console.log(nextStop(stops, 15)?.name);`,
      output: `Old Bridge`,
      note: `VS Code can add the word for you. The setting typescript.preferences.preferTypeOnlyAutoImports makes automatic imports use the type-only form when possible.`
    },
    {
      heading: `3.2 Exporting a type list with export type`,
      level: `intermediate`,
      paragraphs: [
        `The counterpart is export type { ... }. It states that the listed names leave this file as types only. You can apply it to a class, and then outsiders may describe values of that class but may not create any.`,
        `That is a neat design tool. A module can hand out instances through a function, and keep construction to itself.`
      ],
      analogy: `A cloakroom gives you a numbered tag and tells you what the tag looks like. It does not give you the machine that prints tags.`,
      wrongCode: `// file: vault.ts
class Locker {
  constructor(readonly number: number) {}
}
export function openLocker(number: number): Locker {
  return new Locker(number);
}
export type { Locker };
// file: index.ts
import { Locker } from "./vault.js";
const mine = new Locker(7);`,
      compilerError: `index.ts(2,18): error TS1362: 'Locker' cannot be used as a value because it was exported using 'export type'.`,
      code: `// file: vault.ts
class Locker {
  constructor(readonly number: number, readonly paid: boolean) {}
}

export function openLocker(number: number): Locker {
  if (number < 1 || number > 40) throw new RangeError(\`no locker \${number}\`);
  return new Locker(number, true);
}

export type { Locker };
// file: index.ts
import { openLocker, type Locker } from "./vault.js";

const mine: Locker = openLocker(7);
console.log(mine.number, mine.paid);`,
      compilerResult: `No errors.`,
      output: `7 true`,
      note: `Structural typing still lets somebody write a plain object with the same two public fields. Give the class a private member if openLocker has to be the only door.`
    }
  ]
};
