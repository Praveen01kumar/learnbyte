import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `2. Splitting a program into modules`,
  level: `beginner`,
  paragraphs: [
    `You do not need a plan with folders to start. Take the file that has grown too long, find a group of functions that change for the same reason, and move them out. A file that calculates prices should not also know how the receipt is printed, since those two change on different days and for different people.`,
    `A useful test is the file name. If money.ts describes everything inside, the split is good. If the only honest name is utils.ts, you have moved a pile from one corner to another.`,
    `Dependencies between modules should mostly point one way. Low-level files with pure functions import nothing. Files that coordinate import those. The entry file sits on top and does as little as it can. You get code that is easy to test at the bottom, and few surprises about what loads when.`
  ],
  analogy: `In a theatre the lighting crew does not sew costumes. Each group has one job, and the stage manager is the only one who calls all of them.`,
  diagram: `index.ts  --->  receipt.ts  --->  money.ts
    |                                ^
    +--------------------------------+`,
  code: `// file: money.ts
export function toEuros(cents: number): string {
  return \`EUR \${(cents / 100).toFixed(2)}\`;
}
// file: receipt.ts
import { toEuros } from "./money.js";

export function receiptLine(item: string, cents: number): string {
  return \`\${item.padEnd(12, ".")}\${toEuros(cents)}\`;
}
// file: index.ts
import { receiptLine } from "./receipt.js";
import { toEuros } from "./money.js";

console.log(receiptLine("Rye bread", 420));
console.log(receiptLine("Croissant", 180));
console.log("Total", toEuros(600));`,
  compilerResult: `No errors.`,
  output: `Rye bread...EUR 4.20
Croissant...EUR 1.80
Total EUR 6.00`,
  note: `Nothing in money.ts knows that receipts exist. Whenever a low-level file starts importing something from above it, stop and look again.`,
  mistakes: [
    `Creating one file per function on principle. Twenty files of four lines are harder to follow than three files with a clear subject.`,
    `Collecting unrelated helpers in utils.ts until half the project depends on it and every change there feels risky.`
  ],
  edgeCases: [
    `More files do not slow the program in any way you will notice on a server. In a browser without a bundler, each module is a separate request, which is one reason bundlers exist.`
  ],
  subsections: [
    {
      heading: `2.1 Side-effect imports`,
      level: `beginner`,
      paragraphs: [
        `An import without names, such as import "./register.js", loads a module only for what it does while it runs. It might register a handler, fill a table or patch an object. Nothing is bound in your file.`,
        `Because no name is involved, TypeScript 5.0 checks almost nothing here. If the file does not exist, a named import is a compile error, but a bare import of a wrong path compiles without a word and fails when node starts. Later versions offer an option, noUncheckedSideEffectImports from 5.6, that closes the gap. That one is course only, not usable in this site's code.`
      ],
      analogy: `You call the caretaker to switch on the heating. You do not want anything handed to you, you want the building to be warm afterwards.`,
      code: `// file: registry.ts
export const parsers = new Map<string, (text: string) => string[]>();
// file: csv-parser.ts
import { parsers } from "./registry.js";

parsers.set("csv", (text) => text.split(","));
// file: index.ts
import "./csv-parser.js";
import { parsers } from "./registry.js";

const parseCsv = parsers.get("csv");
console.log(parsers.size);
console.log(parseCsv?.("tulip,iris,crocus"));`,
      compilerResult: `No errors.`,
      output: `1
[ 'tulip', 'iris', 'crocus' ]`,
      note: `Keep side-effect imports in the entry file, together and visible. Hidden deep in a helper they become the reason something works on one page and not on another.`
    },
    {
      heading: `2.2 When and how often a module runs`,
      level: `intermediate`,
      paragraphs: [
        `A module's top-level code runs once per program, the first time something imports it. The tenth import gets the same instance, with the same variables in the same state. That makes a module a natural home for a single shared value, and it also means a counter at the top of a file is shared by everybody whether you meant it or not.`,
        `Order follows the imports. Before a module's own code starts, all its imports have finished, depth first, in the order they are written. Your console.log on line one still prints after everything the imported files print.`
      ],
      analogy: `A cook does not start the sauce when the first order arrives and again for the second. One pot is made before service, and every plate is served from it.`,
      code: `// file: turnstile.ts
console.log("turnstile ready");
let admitted = 0;
export function admit(): number {
  admitted += 1;
  return admitted;
}
// file: north-gate.ts
import { admit } from "./turnstile.js";
console.log("north gate opens");
export const north = admit();
// file: index.ts
console.log("park open");
import { north } from "./north-gate.js";
import { admit } from "./turnstile.js";

console.log(north, admit());`,
      compilerResult: `No errors.`,
      output: `turnstile ready
north gate opens
park open
1 2`,
      note: `In ES modules, imports are hoisted above the rest of the file. Write them at the top anyway, so that the text matches what happens.`
    }
  ]
};
