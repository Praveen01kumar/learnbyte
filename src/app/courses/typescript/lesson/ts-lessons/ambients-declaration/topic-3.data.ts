import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `3. Declaration files`,
  level: `intermediate`,
  paragraphs: [
    `Ambient declarations scattered over source files are hard to find. They belong in files that end in .d.ts, which contain descriptions only. tsc reads such files and never emits anything for them.`,
    `Three kinds exist. Files that describe global names, which you write for your own project. Files that sit next to a JavaScript file and describe its exports, so winch.d.ts for winch.js. And files that tsc generates from your TypeScript when you set declaration to true, which is what you ship in a package.`,
    `For the compiler to see a global declaration file, the file must be part of the program. Usually that means that include in tsconfig.json covers its folder. An editor that finds the type while the build does not is nearly always a question of include.`
  ],
  analogy: `The spare parts catalogue of a washing machine contains no parts. A mechanic without the catalogue has to guess, and the catalogue on its own washes nothing.`,
  tsconfig: `{
  "compilerOptions": {
    "strict": true,
    "skipLibCheck": false
  },
  "include": ["src/**/*.ts", "types/**/*.d.ts"]
}`,
  wrongCode: `// file: globals.d.ts
const warehouseCode: string;
declare function reserveShelf(id: number): boolean {
  return id > 0;
}
// file: index.ts
console.log("types are checked too");`,
  compilerError: `globals.d.ts(1,1): error TS1046: Top-level declarations in .d.ts files must start with either a 'declare' or 'export' modifier.
globals.d.ts(2,52): error TS1183: An implementation cannot be declared in ambient contexts.`,
  code: `// file: reserve.js
export function reserveShelf(id, days = 1) {
  return id > 0 && days <= 30;
}
// file: reserve.d.ts
export declare function reserveShelf(id: number, days?: number): boolean;
// file: index.ts
import { reserveShelf } from "./reserve.js";

console.log(reserveShelf(12, 7));
console.log(reserveShelf(12, 90));`,
  compilerResult: `No errors.`,
  output: `true
false`,
  note: `A .d.ts beside a .js file is found through the normal import. You do not import the .d.ts yourself.`,
  mistakes: [
    `Putting real code into a .d.ts file. It will never run.`,
    `Naming a declaration file like a TypeScript source next to it. With orders.ts and orders.d.ts in one folder, the source wins and the declaration is ignored.`
  ],
  edgeCases: [
    `skipLibCheck skips the check of all .d.ts files, including your own. Many projects set it for speed, and then mistakes in a hand-written file stay silent and the affected types turn into any.`
  ],
  subsections: [
    {
      heading: `3.1 One import changes the whole file`,
      level: `intermediate`,
      paragraphs: [
        `A .d.ts without a top-level import or export describes globals. As soon as you add one, for example to use a type from a package, the file becomes a module. All its declarations are then local, and every global name it offered is gone from the program.`,
        `This is the most common mystery with declaration files. The fix is declare global, the next topic, or an inline import type inside the declaration, which does not turn the file into a module.`
      ],
      analogy: `You pin a note to the notice board in the hall and everybody reads it. Put the same note in an envelope with your name on it, and it is private post.`,
      wrongCode: `// file: globals.d.ts
import type { Stats } from "node:fs";
declare const lastUpload: Stats | undefined;
// file: index.ts
console.log(typeof lastUpload);`,
      compilerError: `index.ts(1,20): error TS2304: Cannot find name 'lastUpload'.`,
      code: `// file: globals.d.ts
declare const lastUpload: import("node:fs").Stats | undefined;
// file: index.ts
if (typeof lastUpload === "undefined") {
  console.log("nothing uploaded yet");
} else {
  console.log(lastUpload.size);
}`,
      compilerResult: `No errors.`,
      output: `nothing uploaded yet`,
      note: `If a global type vanishes after a harmless edit, look at the first lines of the .d.ts file. Somebody, or the editor, added an import.`
    },
    {
      heading: `3.2 Types from the @types packages`,
      level: `intermediate`,
      paragraphs: [
        `Thousands of JavaScript packages have no types of their own. The community maintains descriptions for many of them in a repository called DefinitelyTyped, published as @types/name. Install @types/express, and import express from "express" has types.`,
        `All packages in node_modules/@types whose content is global are included automatically. That is convenient until two of them declare the same name, as happens with test frameworks that both have a global called test. The option types limits the automatic part to a list. Imports are not affected by it.`
      ],
      analogy: `For a film without subtitles, volunteers write some. They are mostly excellent. They were made by watching one particular cut of the film, though, and yours may be a newer one.`,
      tsconfig: `{
  "compilerOptions": {
    "strict": true,
    "types": ["node"]
  }
}`,
      shell: `npm install --save-dev @types/node
npm view @types/node version`,
      code: `import { basename, extname } from "node:path";

const upload = "scans/2024/passport.final.pdf";
const extension: string = extname(upload);

console.log(basename(upload, extension));
console.log(extension);
console.log(typeof process.version);`,
      compilerResult: `No errors.`,
      output: `passport.final
.pdf
string`,
      note: `Keep the major version of an @types package equal to that of the library, or for node to the version you run. The numbers after it do not have to match.`
    }
  ]
};
