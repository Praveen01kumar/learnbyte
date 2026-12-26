import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `7. Migrating from namespaces to modules`,
  level: `advanced`,
  paragraphs: [
    `Converting an old codebase is mostly mechanical, and it can be done while the product keeps shipping. The order matters more than the edits. Begin with leaf files, those that use nothing from other namespaces, and work towards the files that use everything.`,
    `For each file: move the body of the block to the top level, keep the export keywords, delete the wrapper, and replace each reference comment by an import. Private helpers stay private, since a module hides what it does not export.`,
    `A script cannot use a static import without becoming a module itself. During the transition you therefore either convert a file together with its users, or let the converted module place its exports on a global for the remaining scripts.`
  ],
  analogy: `Moving from a shared flat to your own place. The furniture stays the same, and you take down the sticker that said "my shelf", because now the door does that job.`,
  code: `// file: greenhouse.ts
const idealHumidity = 65;

export function advice(humidity: number): string {
  if (humidity < idealHumidity) return "mist the leaves";
  return "open a vent";
}
// file: old-caller.ts
import * as Greenhouse from "./greenhouse.js";

export const oldStyle = Greenhouse.advice(40);
// file: index.ts
import { advice } from "./greenhouse.js";
import { oldStyle } from "./old-caller.js";

console.log(oldStyle);
console.log(advice(80));`,
  compilerResult: `No errors.`,
  output: `mist the leaves
open a vent`,
  note: `Let old callers keep the dotted form with import * as and write new callers with named imports. Nobody has to touch every call on the same day.`,
  mistakes: [
    `Rewriting a big namespace codebase in one weekend. Keep the build green after each file.`,
    `Turning off isolatedModules to silence an error while the build still uses a per-file tool. The error was describing what will break.`
  ],
  edgeCases: [
    `Load order can change during the conversion. Code that relied on a namespace being filled as a side effect needs an explicit import, or it runs too early.`
  ],
  subsections: [
    {
      heading: `7.1 Pieces that shared state`,
      level: `advanced`,
      paragraphs: [
        `The awkward files are those where one namespace was spread over several of them and they shared an exported variable. An imported binding is read-only, so the second file can no longer assign to it. TypeScript reports TS2632, and Node would throw as well.`,
        `Give the variable one owner and let the others call a function. It is a real improvement, not a workaround: you can now search for everyone who changes the value.`
      ],
      analogy: `While flatmates share a purse, everybody takes and nobody counts. After the move there is one person with the purse, and the rest ask.`,
      wrongCode: `// file: ballot-state.ts
export let votes = 0;
// file: index.ts
import { votes } from "./ballot-state.js";

votes += 1;`,
      compilerError: `index.ts(3,1): error TS2632: Cannot assign to 'votes' because it is an import.`,
      code: `// file: ballot-state.ts
export let votes = 0;

export function castVote(): void {
  votes += 1;
}
// file: index.ts
import { castVote, votes } from "./ballot-state.js";

castVote();
castVote();
console.log("votes counted:", votes);`,
      compilerResult: `No errors.`,
      output: `votes counted: 2`,
      note: `The imported votes is a live view of the variable, not a copy. That is one place where modules behave better than a destructured namespace.`
    },
    {
      heading: `7.2 Replacing a namespace with a plain object`,
      level: `intermediate`,
      paragraphs: [
        `Sometimes the content is a handful of constants, and a separate file feels like too much. An object literal with as const does the job in ordinary JavaScript. Its properties are read-only for the checker and keep their literal types.`,
        `What an object cannot do is hold types. When you need both, declare the type next to it and derive it from the object.`
      ],
      analogy: `For three coat hooks by the door you do not order a wardrobe with a lock. A board with hooks is enough, and everybody knows how to use it.`,
      wrongCode: `const Kiln = {
  bisque: 1000,
  glaze: 1240,
} as const;

Kiln.glaze = 1300;`,
      compilerError: `index.ts(6,6): error TS2540: Cannot assign to 'glaze' because it is a read-only property.`,
      code: `const Kiln = {
  bisque: 1000,
  glaze: 1240,
} as const;

type Firing = keyof typeof Kiln;

function schedule(firing: Firing): string {
  return \`\${firing} firing peaks at \${Kiln[firing]} C\`;
}

console.log(schedule("glaze"));
console.log(schedule("bisque"));`,
      compilerResult: `No errors.`,
      output: `glaze firing peaks at 1240 C
bisque firing peaks at 1000 C`,
      note: `as const protects at compile time only. Wrap the object in Object.freeze if untyped code can reach it.`
    }
  ]
};
