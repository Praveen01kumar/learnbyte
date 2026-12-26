import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `2. Writing a declaration worth trusting`,
  level: `intermediate`,
  paragraphs: [
    `Start with the functions you call. For each one, find out from the source what arguments it accepts and what it returns in all branches, the failing ones included. Then write the narrowest type that is true.`,
    `Interfaces that belong to the package go inside the block and are exported from there, so that your code can import them like values. Types you need from elsewhere can be imported too, but the import statement has to stand inside the block. At the top of the file it would turn the whole file into a module, and declare module would then mean something else.`,
    `Resist the wish to describe everything. A partial declaration tells the next reader honestly what has been verified. If someone needs another function, they get an error, open the file and add it.`
  ],
  analogy: `The translator of a manual translates the pages she has in front of her. For the missing chapter she writes "not translated". She does not make up what the chapter might say.`,
  wrongCode: `// file: types/bee-scale.d.ts
declare module "bee-scale" {
  export interface Reading {
    hive: string;
    kilos: number;
  }
  export function latest(hive: string): Reading | undefined;
}
// file: index.ts
import { latest } from "bee-scale";

console.log(latest("north").kilos);`,
  compilerError: `index.ts(3,13): error TS2532: Object is possibly 'undefined'.`,
  code: `// file: node_modules/bee-scale/package.json
{ "name": "bee-scale", "version": "2.1.0", "type": "module", "main": "index.js" }
// file: node_modules/bee-scale/index.js
const readings = { north: 41.5 };
export function latest(hive) {
  return hive in readings ? { hive, kilos: readings[hive] } : undefined;
}
// file: types/bee-scale.d.ts
declare module "bee-scale" {
  export interface Reading {
    readonly hive: string;
    readonly kilos: number;
  }
  export function latest(hive: string): Reading | undefined;
}
// file: index.ts
import { latest, type Reading } from "bee-scale";

const describe = (reading: Reading | undefined): string =>
  reading ? \`\${reading.hive}: \${reading.kilos} kg\` : "no reading";

console.log(describe(latest("north")));
console.log(describe(latest("orchard")));`,
  compilerResult: `No errors.`,
  output: `north: 41.5 kg
no reading`,
  note: `Put the version you looked at into a comment at the top of the file. It tells you later whether the description is out of date.`,
  mistakes: [
    `Translating the readme into types. Readmes describe the usual case and leave out the undefined.`,
    `Writing any for the parts you did not understand. unknown is just as quick to write and makes callers check.`
  ],
  edgeCases: [
    `You may spread the description of one module over several blocks or files. They are merged, as long as each file is a global one.`
  ],
  subsections: [
    {
      heading: `2.1 Imports belong inside the block`,
      level: `intermediate`,
      paragraphs: [
        `Suppose the package accepts a type from Node. You write the import where you always write it, at the top. From that moment the .d.ts is a module, and your declare module becomes an augmentation of something that does not exist.`,
        `The consequence depends on your options. With skipLibCheck the mistake inside the .d.ts stays silent, and you only see that the import in your code still fails. Move the import into the block, and everything falls into place.`
      ],
      analogy: `A guest who brings a cake to the party has to come in with it. Leave the cake at the garden gate and the gate stands open all evening, while the table stays empty.`,
      wrongCode: `// file: types/label-printer.d.ts
import type { ParsedPath } from "node:path";
declare module "label-printer" {
  export function labelFor(file: ParsedPath): string;
}
// file: index.ts
import { labelFor } from "label-printer";
console.log(typeof labelFor);`,
      compilerError: `index.ts(1,26): error TS2307: Cannot find module 'label-printer' or its corresponding type declarations.`,
      code: `// file: node_modules/label-printer/package.json
{ "name": "label-printer", "version": "1.0.0", "type": "module", "main": "index.js" }
// file: node_modules/label-printer/index.js
export const labelFor = (file) => \`[\${file.ext.slice(1)}] \${file.name}\`;
// file: types/label-printer.d.ts
declare module "label-printer" {
  import type { ParsedPath } from "node:path";
  export function labelFor(file: ParsedPath): string;
}
// file: index.ts
import { parse } from "node:path";
import { labelFor } from "label-printer";

console.log(labelFor(parse("scans/contract.pdf")));`,
      compilerResult: `No errors.`,
      output: `[pdf] contract`,
      note: `When a declaration seems to be ignored, check two things in this order: a top-level import in the .d.ts, and whether include in tsconfig.json covers the file.`
    },
    {
      heading: `2.2 Your description can hide better types`,
      level: `advanced`,
      paragraphs: [
        `An ambient module with an exact name wins over the files in node_modules. That is helpful as long as the package has no types. After an update it may bring its own, and nobody tells you that your old description is still in front of them.`,
        `The symptom is an export that the documentation mentions and the compiler does not know. The cure is to delete your file.`
      ],
      analogy: `You taped a handwritten timetable over the official one because the case was empty. A year later there is a proper timetable behind your paper, and people still miss their bus.`,
      wrongCode: `// file: node_modules/rain-kit/package.json
{ "name": "rain-kit", "version": "3.0.0", "type": "module", "main": "index.js", "types": "index.d.ts" }
// file: node_modules/rain-kit/index.d.ts
export declare function litres(squareMetres: number, millimetres: number): number;
export declare function barrels(litres: number): number;
// file: types/rain-kit.d.ts
declare module "rain-kit" {
  export function litres(squareMetres: number, millimetres: number): number;
}
// file: index.ts
import { litres, barrels } from "rain-kit";
console.log(barrels(litres(40, 12)));`,
      compilerError: `index.ts(1,18): error TS2305: Module '"rain-kit"' has no exported member 'barrels'.`,
      code: `// file: node_modules/rain-kit/package.json
{ "name": "rain-kit", "version": "3.0.0", "type": "module", "main": "index.js", "types": "index.d.ts" }
// file: node_modules/rain-kit/index.js
export const litres = (squareMetres, millimetres) => squareMetres * millimetres;
export const barrels = (litres) => Math.ceil(litres / 200);
// file: node_modules/rain-kit/index.d.ts
export declare function litres(squareMetres: number, millimetres: number): number;
export declare function barrels(litres: number): number;
// file: index.ts
import { litres, barrels } from "rain-kit";

console.log(barrels(litres(40, 12)));`,
      compilerResult: `No errors. The package's own declarations are found, since no ambient module stands in front of them.`,
      output: `3`,
      note: `After every major update of a package you described yourself, rename your file for a moment and compile. If the build passes, it has done its duty.`
    }
  ]
};
