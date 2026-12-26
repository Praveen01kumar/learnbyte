import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `1. One name for a whole module`,
  level: `beginner`,
  paragraphs: [
    `The syntax is import * as something from a path. The something is up to you. It holds every value the module exports, as properties, and it also gives you access to every exported type with the same dot notation.`,
    `The word as is not optional. A star without a name would pour an unknown number of names into your file, and JavaScript deliberately has no such form. You always know where a bare identifier comes from.`,
    `For the checker, the import declares an alias for the module's export table. When you write tuner.toHertz it looks up toHertz in that table, and a misspelled member is found right away, usually with a suggestion.`
  ],
  analogy: `A toolbox with a name on the lid. You do not lay out forty tools on the bench. You carry the box, and when you say "the plumber's wrench" everyone knows which box it came from.`,
  wrongCode: `import * as os from "node:os";

console.log(os.platfrom());`,
  compilerError: `index.ts(3,16): error TS2551: Property 'platfrom' does not exist on type 'typeof import("node:os")'. Did you mean 'platform'?`,
  code: `// file: tuner.ts
export const concertPitch = 440;

export function toHertz(semitones: number): number {
  return Math.round(concertPitch * 2 ** (semitones / 12) * 100) / 100;
}

export function nearestSemitone(hertz: number): number {
  return Math.round(12 * Math.log2(hertz / concertPitch));
}
// file: index.ts
import * as tuner from "./tuner.js";

console.log(tuner.concertPitch);
console.log(tuner.toHertz(3));
console.log(tuner.nearestSemitone(660));`,
  compilerResult: `No errors.`,
  output: `440
523.25
7`,
  note: `For your own modules, the error message prints the full path of the file inside typeof import(...). Skip the path and read the property name at the front.`,
  mistakes: [
    `Leaving out as and a name. The parser stops at the word from and says that as was expected.`,
    `Naming the namespace with one letter. t.toHertz saves four characters and gives away the only advantage of this form, which is readable origin.`
  ],
  edgeCases: [
    `The namespace name follows the usual rules for imports. It cannot be redeclared in the file, and it cannot be assigned to.`
  ],
  subsections: [
    {
      heading: `1.1 Avoiding name collisions`,
      level: `beginner`,
      paragraphs: [
        `Modules written by different people like the same short names: parse, format, create, isValid. With named imports you rename each of them at the top. With namespace imports the module name does that work, and the functions keep their original names, which makes their documentation easier to find.`,
        `It also protects your local variables. A parameter called duration can sit next to a module that exports duration.`
      ],
      analogy: `Every house in the street has a kitchen. Nobody invents new words for them, we say "the kitchen at number 9".`,
      wrongCode: `// file: iso-date.ts
export const parse = (text: string): number => Number(text.slice(0, 4));
// file: us-date.ts
export const parse = (text: string): number => Number(text.slice(-4));
// file: index.ts
import { parse } from "./iso-date.js";
import { parse } from "./us-date.js";
console.log(parse("2024-05-17"));`,
      compilerError: `index.ts(1,10): error TS2300: Duplicate identifier 'parse'.
index.ts(2,10): error TS2300: Duplicate identifier 'parse'.`,
      code: `// file: iso-date.ts
export const parse = (text: string): number => Number(text.slice(0, 4));
export const example = "2024-05-17";
// file: us-date.ts
export const parse = (text: string): number => Number(text.slice(-4));
export const example = "05/17/2023";
// file: index.ts
import * as isoDate from "./iso-date.js";
import * as usDate from "./us-date.js";

console.log(isoDate.parse(isoDate.example));
console.log(usDate.parse(usDate.example));`,
      compilerResult: `No errors.`,
      output: `2024
2023`,
      note: `Modules that you plan to use this way can afford short export names. area reads fine as circleMath.area and poorly on its own.`
    },
    {
      heading: `1.2 Types come along under the same name`,
      level: `beginner`,
      paragraphs: [
        `Interfaces, type aliases and classes are reachable as members too. port.Berth in a type position is the exported interface Berth. The type does not become a property of the runtime object, since it has been erased. It is found only by the checker.`,
        `So the same dotted path may be valid after a colon and invalid in an expression. If you try to use an interface as a value, the compiler says that the property does not exist.`
      ],
      analogy: `The index of an atlas lists maps and also explains symbols. You can cut out a map and hang it up. You cannot hang up "a dashed line means a footpath".`,
      wrongCode: `// file: port.ts
export interface Berth { number: number; metres: number }
// file: index.ts
import * as port from "./port.js";

const quay: Berth = { number: 4, metres: 120 };
console.log(quay.metres, typeof port);`,
      compilerError: `index.ts(3,13): error TS2304: Cannot find name 'Berth'.`,
      code: `// file: port.ts
export interface Berth {
  number: number;
  metres: number;
}

export function fits(berth: Berth, shipMetres: number): boolean {
  return shipMetres + 10 <= berth.metres;
}
// file: index.ts
import * as port from "./port.js";

const quay: port.Berth = { number: 4, metres: 120 };
console.log(port.fits(quay, 98), port.fits(quay, 115));
console.log(Object.keys(port));`,
      compilerResult: `No errors.`,
      output: `true false
[ 'fits' ]`,
      note: `The key list at the end proves the point: fits is there, Berth is not.`
    }
  ]
};
