import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `1. Let the compiler read what is already there`,
  level: `beginner`,
  paragraphs: [
    `The first commit converts nothing. You add a tsconfig.json with allowJs, point outDir to a new folder, and let tsc copy your JavaScript through the build. If the application still starts from the output folder, the foundation works, and the riskiest step of all is behind you.`,
    `The option allowJs makes .js files part of the program. By default they are not checked, so an old code base with two hundred files produces zero errors on day one. Their types are still inferred, and used, when a .ts file imports them. This is why the first new .ts file already profits.`,
    `Set outDir from the start. Without it, the output of app.js would land on app.js itself, and tsc refuses with TS5055, "would overwrite input file".`
  ],
  analogy: `When a company introduces a new phone system, it first routes all the old numbers through it. Nobody gets a new telephone that day. The point is that calls still arrive.`,
  tsconfig: `{
  "compilerOptions": {
    "allowJs": true,
    "checkJs": false,
    "strict": true,
    "target": "ES2022",
    "module": "commonjs",
    "esModuleInterop": true,
    "outDir": "dist"
  },
  "include": ["src"]
}`,
  wrongCode: `// file: soles.js
export function soleThickness(style) {
  return style === "hiking" ? 12 : 5;
}
// file: index.ts
import { soleThickness } from "./soles.js";

const label: string = soleThickness("hiking");
console.log(label);`,
  compilerError: `index.ts(3,7): error TS2322: Type 'number' is not assignable to type 'string'.
  Type 'number' is not assignable to type 'string'.`,
  code: `// file: soles.js
export function soleThickness(style) {
  return style === "hiking" ? 12 : 5;
}
// file: index.ts
import { soleThickness } from "./soles.js";

const styles: string[] = ["hiking", "ballroom"];
for (const style of styles) {
  const millimetres: number = soleThickness(style);
  console.log(\`\${style}: \${millimetres} mm\`);
}`,
  compilerResult: `No errors.`,
  output: `hiking: 12 mm
ballroom: 5 mm`,
  note: `Nobody has typed soles.js, and the wrong version is still caught. The compiler has inferred the return type number from the JavaScript.`,
  mistakes: [
    `Beginning with a rename of all files by script. You get thousands of errors at once, no order in which to fix them, and a branch that conflicts with everybody.`,
    `Changing the target, the module system and the bundler in the same week. When something breaks you will not know which change did it.`
  ],
  edgeCases: [
    `strict: true does no harm in this phase. It affects your .ts files only, as long as checkJs is off. New code is held to the high standard from the first day.`
  ],
  subsections: [
    {
      heading: `1.1 Which file goes first`,
      level: `beginner`,
      paragraphs: [
        `Two kinds of files make good starting points. Files that many others import give the biggest return, since each of the importers gets their types. And small files without imports of their own are easy, because nothing untyped flows into them. The best candidates are both: helpers for dates, money, validation, constants.`,
        `The worst candidate is the biggest screen or the central server file. It imports half of the project, and every import that is still JavaScript brings its gaps with it.`,
        `You can get a ranking from the import graph. The example counts the dependents of each file and divides by its length. It is a rough measure, but it beats arguing.`
      ],
      analogy: `If you want warm water in the whole house, you start at the boiler and not at the tap on the top floor.`,
      code: `interface SourceFile {
  name: string;
  lines: number;
  imports: string[];
}

function rank(files: SourceFile[]): { name: string; score: number }[] {
  return files
    .map((file) => {
      const dependents = files.filter((other) => other.imports.includes(file.name)).length;
      const untyped = file.imports.length;
      return { name: file.name, score: Math.round((dependents * 100) / (file.lines / 10 + untyped * 5)) };
    })
    .sort((a, b) => b.score - a.score);
}

const workshop: SourceFile[] = [
  { name: "server.js", lines: 640, imports: ["orders.js", "prices.js", "dates.js"] },
  { name: "orders.js", lines: 310, imports: ["prices.js", "dates.js"] },
  { name: "prices.js", lines: 90, imports: ["dates.js"] },
  { name: "dates.js", lines: 60, imports: [] },
];
for (const { name, score } of rank(workshop)) {
  console.log(name.padEnd(10), score);
}`,
      compilerResult: `No errors.`,
      output: `dates.js   50
prices.js  14
orders.js  2
server.js  0`,
      note: `Files that change every week deserve a bonus. A type error caught in code nobody has touched for three years is worth less than one in code you edit tomorrow.`
    },
    {
      heading: `1.2 Checking one JavaScript file at a time`,
      level: `beginner`,
      paragraphs: [
        `Before you rename a file, you can ask the compiler for its opinion. Put // @ts-check on the first line of a .js file, and that file is checked although checkJs is off. Editors obey the same comment, so the red lines appear immediately.`,
        `You can also go the other way: switch checkJs on for all and put // @ts-nocheck into the files that are not ready. The second way has a pleasant property. The list of exceptions only gets shorter, and a search for ts-nocheck shows how much is left.`,
        `What you find is usually worth the trouble on its own. The wrong version below contains a typo in a property and has probably been in production for a while.`
      ],
      analogy: `A dentist can look at your teeth without treating them. You get a list, and you decide what is done first.`,
      wrongCode: `// file: repair-queue.js
// @ts-check
const queue = [{ shoe: "boot", days: 4 }, { shoe: "sandal", days: 1 }];

export function longestWait() {
  return Math.max(...queue.map((job) => job.day));
}
// file: index.ts
import { longestWait } from "./repair-queue.js";

console.log(longestWait());`,
      compilerError: `repair-queue.js(5,45): error TS2551: Property 'day' does not exist on type '{ shoe: string; days: number; }'. Did you mean 'days'?`,
      code: `// file: repair-queue.js
// @ts-check
const queue = [{ shoe: "boot", days: 4 }, { shoe: "sandal", days: 1 }];

export function longestWait() {
  return Math.max(...queue.map((job) => job.days));
}
// file: index.ts
import { longestWait } from "./repair-queue.js";

console.log("longest wait:", longestWait(), "days");`,
      compilerResult: `No errors.`,
      output: `longest wait: 4 days`,
      note: `At runtime the wrong version returns NaN, because Math.max gets undefined twice. No exception, no log entry, only an odd number on a screen.`
    }
  ]
};
