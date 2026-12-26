import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `1. Module or script: what a file is`,
  level: `beginner`,
  paragraphs: [
    `TypeScript sorts every source file into one of two boxes. A module has its own top-level scope. A script shares one global scope with every other script in the program, exactly like several script tags on an old web page.`,
    `What decides? By default the presence of an import or export at the top level. A file with at least one is a module, a file with none is treated as a script, unless the module setting and package.json already mark it as an ES module. This default goes by the name auto, and it explains the strangest beginner error in the language: two unrelated practice files, both starting with const total, and an error in each of them.`,
    `Under the hood the checker keeps a table of global names. Declarations from scripts go into that table. Declarations from modules go into a table that belongs to the file, and only the exported ones can be reached from outside. Same syntax, different table.`
  ],
  analogy: `Flatmates who label nothing in a shared fridge end up arguing about whose milk it is. Give everyone a private fridge and two cartons of milk are no longer a conflict.`,
  tsconfig: `{
  "compilerOptions": {
    "module": "commonjs",
    "moduleDetection": "auto",
    "strict": true
  }
}`,
  wrongCode: `// file: breakfast.ts
const total = 12;
// file: dinner.ts
const total = 31;`,
  compilerError: `breakfast.ts(1,7): error TS2451: Cannot redeclare block-scoped variable 'total'.
dinner.ts(1,7): error TS2451: Cannot redeclare block-scoped variable 'total'.`,
  code: `// file: breakfast.ts
const total = 12;
export const breakfastReport = \`breakfast covers: \${total}\`;
// file: index.ts
import { breakfastReport } from "./breakfast.js";

const total = 31;
console.log(breakfastReport);
console.log(\`dinner covers: \${total}\`);`,
  compilerResult: `No errors. Both files now contain an import or export, so each total lives in its own scope.`,
  output: `breakfast covers: 12
dinner covers: 31`,
  note: `When the compiler says it cannot redeclare a variable that appears once in your file, look for the second one in another file. Then ask why your file is not a module.`,
  mistakes: [
    `Renaming variables to total2 and total3 to silence the redeclare error. The names were fine, the files were scripts.`,
    `Assuming that being in the same folder, or in the same tsconfig, lets module files see each other's variables. They see nothing that is not exported and imported.`
  ],
  edgeCases: [
    `A script that says const name = "x" clashes with a global called name, which the DOM library declares. You get the redeclare error although no second file of yours is involved.`
  ],
  subsections: [
    {
      heading: `1.1 Turning a file into a module on purpose`,
      level: `beginner`,
      paragraphs: [
        `Sometimes a file has nothing to export: a startup file, a quick experiment. You can still make it a module by adding the line export {}. It exports nothing, and it tells the compiler to give the file its own scope.`,
        `If you want that everywhere without the extra line, set moduleDetection to force, available since TypeScript 4.7. Every file that is not a declaration file then counts as a module. The examples on this site are compiled that way.`
      ],
      analogy: `Putting your name on an empty lunchbox looks silly, but it makes the box yours before anything goes in.`,
      wrongCode: `// file: monday.ts
const visitors = 210;
console.log(visitors);
// file: tuesday.ts
const visitors = 187;
console.log(visitors);`,
      compilerError: `monday.ts(1,7): error TS2451: Cannot redeclare block-scoped variable 'visitors'.
tuesday.ts(1,7): error TS2451: Cannot redeclare block-scoped variable 'visitors'.`,
      code: `// file: monday.ts
const visitors = 210;
console.log("monday", visitors);
export {};
// file: index.ts
const visitors = 187;
console.log("tuesday", visitors);
export {};`,
      compilerResult: `No errors.`,
      output: `tuesday 187`,
      note: `Only index.ts runs here, so only one line is printed. The compiler checks both files, node executes the one you start.`
    },
    {
      heading: `1.2 What stays private in a module`,
      level: `beginner`,
      paragraphs: [
        `Everything you do not export is invisible to other files. That is more than tidiness. A private helper can be renamed, rewritten or deleted without anybody else noticing, because nobody else could have used it.`,
        `TypeScript notices the difference between a name that does not exist and one that exists but was kept private, and tells you which it is. The second case is TS2459.`
      ],
      analogy: `A restaurant publishes its menu, not the notebook with supplier prices. You can order a dish, you cannot order a page of the notebook.`,
      wrongCode: `// file: tickets.ts
const bookingFee = 2;
export function ticketPrice(base: number): number {
  return base + bookingFee;
}
// file: index.ts
import { ticketPrice, bookingFee } from "./tickets.js";
console.log(ticketPrice(18), bookingFee);`,
      compilerError: `index.ts(1,23): error TS2459: Module '"./tickets.js"' declares 'bookingFee' locally, but it is not exported.`,
      code: `// file: tickets.ts
const bookingFee = 2;

export function ticketPrice(base: number): number {
  return base + bookingFee;
}
// file: index.ts
import { ticketPrice } from "./tickets.js";

const bookingFee = "not related to the other one";
console.log(ticketPrice(18));
console.log(bookingFee.length);`,
      compilerResult: `No errors.`,
      output: `20
28`,
      note: `Before adding export to make TS2459 go away, ask whether the caller should know about that value at all. Often a function on the other side is the better thing to share.`
    }
  ]
};
