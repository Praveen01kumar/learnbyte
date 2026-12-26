import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `3. Star exports and what they carry`,
  level: `intermediate`,
  paragraphs: [
    `export * from a path forwards every named export of that module, types included. You do not list anything, so a new export in the source file is public the moment it is written. That is comfortable, and it is the reason to think twice in a library: you publish by accident.`,
    `At runtime the star is resolved when modules are linked, before code runs. The engine adds the names of the other module to the export table of yours. No loop, no copying.`,
    `Two things are not carried. The default export is skipped. And the star gives you nothing locally, like the version with braces.`
  ],
  analogy: `"All my books go to the library" is quickly said. A month later you remember the diary that stood between them.`,
  code: `// file: units.ts
export const cmPerInch = 2.54;
export const gramsPerOunce = 28.35;
export type Unit = "inch" | "ounce";
// file: convert.ts
export function toMetric(value: number, factor: number): number {
  return Math.round(value * factor * 100) / 100;
}
// file: index.ts
export * from "./units.js";
export * from "./convert.js";
import { cmPerInch } from "./units.js";
import { toMetric } from "./convert.js";

console.log(toMetric(10, cmPerInch));`,
  compilerResult: `No errors.`,
  emittedJs: `export * from "./units.js";
export * from "./convert.js";
import { cmPerInch } from "./units.js";
import { toMetric } from "./convert.js";
console.log(toMetric(10, cmPerInch));`,
  output: `25.4`,
  note: `Stars are fine inside an application and for modules with a clear subject. For a package that others install, list the names.`,
  mistakes: [
    `Believing that helper functions are private because only the barrel is documented. With a star they are exported as well.`,
    `Writing export * from a file that has only a default export. The result is a barrel that exports nothing, without any error.`
  ],
  edgeCases: [
    `A star on a module that contains only types still produces a runtime import, since the compiler keeps the statement. export type * from 5.0 avoids it.`
  ],
  subsections: [
    {
      heading: `3.1 The default is left behind`,
      level: `intermediate`,
      paragraphs: [
        `The rule has a good reason. If stars carried defaults, a barrel with three stars would have three of them, and only one is possible. So you have to forward the default yourself, in most cases with a name.`,
        `People run into this when a component library uses one default per file and somebody writes the barrel with stars.`
      ],
      analogy: `When three departments merge, all employees move over. The three heads of department do not, because there is only one chair.`,
      wrongCode: `// file: slider.ts
export default function slider(max: number): string {
  return \`[0..\${max}]\`;
}
export const sliderStep = 5;
// file: controls.ts
export * from "./slider.js";
// file: index.ts
import { default as slider, sliderStep } from "./controls.js";
console.log(slider(50), sliderStep);`,
      compilerError: `index.ts(1,10): error TS2305: Module '"./controls.js"' has no exported member 'default'.`,
      code: `// file: slider.ts
export default function slider(max: number): string {
  return \`[0..\${max}]\`;
}
export const sliderStep = 5;
// file: controls.ts
export * from "./slider.js";
export { default as slider } from "./slider.js";
// file: index.ts
import { slider, sliderStep } from "./controls.js";

console.log(slider(50), "step", sliderStep);`,
      compilerResult: `No errors.`,
      output: `[0..50] step 5`,
      note: `Two lines per file, one with the star and one for the default, is the usual pattern in such barrels.`
    },
    {
      heading: `3.2 Grouping a module under a name`,
      level: `intermediate`,
      paragraphs: [
        `export * as audio from a path creates one export called audio that contains the whole module. The syntax belongs to ES2020 and works since TypeScript 3.8. It keeps similar names apart, since every module gets its own drawer.`,
        `Callers then write audio.load and image.load. In exchange, bundlers and readers have one more level to look through.`
      ],
      analogy: `Two shoeboxes with letters, one labelled "work" and one "family". Tipping both into a single drawer would not be tidier.`,
      wrongCode: `// file: audio.ts
export const load = (file: string): string => \`audio \${file}\`;
// file: image.ts
export const load = (file: string): string => \`image \${file}\`;
// file: media.ts
export * as audio from "./audio.js";
export * as image from "./image.js";
// file: index.ts
import { load } from "./media.js";
console.log(load("intro.ogg"));`,
      compilerError: `index.ts(1,10): error TS2305: Module '"./media.js"' has no exported member 'load'.`,
      code: `// file: audio.ts
export const load = (file: string): string => \`audio \${file}\`;
// file: image.ts
export const load = (file: string): string => \`image \${file}\`;
// file: media.ts
export * as audio from "./audio.js";
export * as image from "./image.js";
// file: index.ts
import { audio, image } from "./media.js";

console.log(audio.load("intro.ogg"));
console.log(image.load("cover.png"));`,
      compilerResult: `No errors.`,
      output: `audio intro.ogg
image cover.png`,
      note: `This is a good answer to clashing names when both modules are of equal rank and neither should be renamed.`
    }
  ]
};
