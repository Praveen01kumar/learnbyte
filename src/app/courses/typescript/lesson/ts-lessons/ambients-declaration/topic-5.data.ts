import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `5. Where the built-in types come from`,
  level: `intermediate`,
  paragraphs: [
    `Nothing about Promise, Map or document is built into the checker as a special case. They are ambient declarations in files that ship with TypeScript, with names such as lib.es2022.d.ts and lib.dom.d.ts. You can open them with go to definition, and it is a good way to learn the notation from people who are careful.`,
    `The target option selects a matching set by default: the language library for that version, plus the DOM. With lib you choose yourself. A Node service can leave out dom, and then a stray window or document is an error at compile time.`,
    `The list says what the type checker may assume. It installs nothing. If you select ES2022 and run in an environment from 2018, the types promise methods that are missing. The other way round is safe and only annoying, since the compiler refuses methods your runtime would have.`
  ],
  analogy: `The phrase book for Portugal prepares you for Lisbon. Buying it does not take you there, and it is of limited use if the plane lands in Oslo.`,
  tsconfig: `{
  "compilerOptions": {
    "target": "ES2022",
    "lib": ["ES2022"],
    "types": ["node"]
  }
}`,
  wrongCode: `const queue = ["Ada", "Ben", "Cleo"];
console.log(queue.at(-1));`,
  compilerError: `index.ts(2,19): error TS2550: Property 'at' does not exist on type 'string[]'. Do you need to change your target library? Try changing the 'lib' compiler option to 'es2022' or later.`,
  code: `const queue = ["Ada", "Ben", "Cleo"];
console.log(queue.at(-1));

const settled = await Promise.allSettled([Promise.resolve(3), Promise.reject(new Error("closed"))]);
console.log(settled.map((result) => result.status));`,
  compilerResult: `No errors.`,
  output: `Cleo
[ 'fulfilled', 'rejected' ]`,
  note: `TS2550 is a friendly error. It names the lib version you need. Before you raise it, make sure that your runtime really has the method.`,
  mistakes: [
    `Setting lib to an array and forgetting that this replaces the default. If you list only ES2022, the DOM is gone, including console, unless @types/node supplies it.`,
    `Raising lib to make an error disappear, without adding a polyfill for old browsers.`
  ],
  edgeCases: [
    `Setting lib by hand does not affect the emitted syntax. Only target does.`
  ],
  subsections: [
    {
      heading: `5.1 Working without the DOM`,
      level: `intermediate`,
      paragraphs: [
        `In a project without dom in lib, browser names are unknown. You see TS2584, with the hint to change the library. Take the hint as a question first: should this file use the browser at all?`,
        `If shared code needs one small thing that exists in both worlds, you can declare exactly that and leave the rest out.`
      ],
      analogy: `On a boat you leave the car key at home. Finding it in your pocket on the open sea does not help you, it only shows that you packed without thinking.`,
      wrongCode: `export function setTitle(text: string): void {
  document.title = text;
}`,
      compilerError: `index.ts(2,3): error TS2584: Cannot find name 'document'. Do you need to change your target library? Try changing the 'lib' compiler option to include 'dom'.`,
      code: `interface MinimalConsole {
  log(message: string): void;
}
declare const console: MinimalConsole;

interface TitleTarget {
  title: string;
}

export function setTitle(target: TitleTarget, text: string): string {
  target.title = text;
  return target.title;
}

const page: TitleTarget = { title: "" };
console.log(setTitle(page, "Opening hours"));`,
      compilerResult: `No errors.`,
      output: `Opening hours`,
      note: `The function no longer knows about the browser. In the browser you pass document, in a test you pass an object literal.`
    },
    {
      heading: `5.2 Reading a lib declaration`,
      level: `advanced`,
      paragraphs: [
        `Look at how the standard library describes a method that depends on the element type. at returns T or undefined. Because the description contains the second part, you have to handle it. For index access there is no such description, and that is why items[5] is typed as if it always existed.`,
        `You can apply the same care in your own declarations. If something may be missing, say so in the type. A declaration that is too optimistic moves the error to runtime.`
      ],
      analogy: `A good weather report says "sunny, in the hills possibly fog". The one that leaves out the second half is more cheerful and less useful.`,
      wrongCode: `declare function findLocker(number: number): { owner: string } | undefined;

console.log(findLocker(7).owner);`,
      compilerError: `index.ts(3,13): error TS2532: Object is possibly 'undefined'.`,
      code: `// file: lockers.js
globalThis.findLocker = (number) => ({ 7: { owner: "Sami" } })[number];
// file: index.ts
import "./lockers.js";

declare function findLocker(number: number): { owner: string } | undefined;

for (const number of [7, 8]) {
  console.log(number, findLocker(number)?.owner ?? "free");
}`,
      compilerResult: `No errors.`,
      output: `7 Sami
8 free`,
      note: `Write the undefined first when you draft a declaration, and remove it only when you have looked at the code and know that it cannot happen.`
    }
  ]
};
