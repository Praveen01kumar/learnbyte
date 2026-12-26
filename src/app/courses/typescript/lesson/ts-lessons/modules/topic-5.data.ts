import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `5. What the compiler writes for each format`,
  level: `intermediate`,
  paragraphs: [
    `Types vanish and module syntax gets translated, or left alone, depending on the module option. For ES module output the import and export lines pass through. For CommonJS output tsc rewrites them into require calls and assignments to exports.`,
    `It helps to have read that output once, because stack traces and debuggers show it. An imported name becomes a property read on a variable such as fares_js_1. That is no accident. ES module imports are live, meaning you always see the current value of the exporting file's variable, and reading the property at each use keeps that behaviour in CommonJS.`,
    `The output also contains a marker named __esModule. It tells other tools that this CommonJS file started life as an ES module, which matters for default exports.`
  ],
  analogy: `One script, two stagings. In the first the actors speak the original text, in the second a translation. The plot is the same, but quoting a line from the wrong version confuses everybody.`,
  tsconfig: `{
  "compilerOptions": {
    "module": "commonjs",
    "target": "ES2022",
    "strict": true
  }
}`,
  code: `// file: fares.ts
export const baseFare = 3;
// file: index.ts
import { baseFare } from "./fares.js";

export function fare(zones: number): number {
  return baseFare + zones * 0.5;
}

console.log(fare(4));`,
  compilerResult: `No errors.`,
  emittedJs: `"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.fare = void 0;
const fares_js_1 = require("./fares.js");
function fare(zones) {
    return fares_js_1.baseFare + zones * 0.5;
}
exports.fare = fare;
console.log(fare(4));`,
  output: `5`,
  note: `Find baseFare in the output. It is read from the required object inside the function, each time the function runs.`,
  mistakes: [
    `Editing the emitted .js to fix an import. The next build overwrites it. Change the source or the module option.`,
    `Publishing ES module output in a package without "type": "module". Older Node versions report a syntax error at the word import, and recent ones have to guess the format and print a warning.`
  ],
  edgeCases: [
    `Module output never merges files. Three sources give three .js files. Combining them is a bundler's job.`
  ],
  subsections: [
    {
      heading: `5.1 The output stays live`,
      level: `intermediate`,
      paragraphs: [
        `A value you import is not a copy. If the exporting module changes its variable, your next read sees the new value. The binding goes one way: you may look, but only the owner may assign. TypeScript reports TS2632 when you try.`,
        `This surprises people who think of an import as const count = something. It is closer to a window into the other file.`
      ],
      analogy: `A departure board in the station hall shows what the control room knows right now. You can read it all day, and you cannot change your train's delay by writing on the glass.`,
      wrongCode: `// file: queue.ts
export let waiting = 3;
// file: index.ts
import { waiting } from "./queue.js";
waiting = 0;`,
      compilerError: `index.ts(2,1): error TS2632: Cannot assign to 'waiting' because it is an import.`,
      code: `// file: queue.ts
export let waiting = 3;

export function serveNext(): void {
  waiting -= 1;
}
// file: index.ts
import { waiting, serveNext } from "./queue.js";

console.log(waiting);
serveNext();
serveNext();
console.log(waiting);`,
      compilerResult: `No errors.`,
      output: `3
1`,
      note: `Offer a function that changes the value, as serveNext does. Then every change goes through one place you can log or test.`
    },
    {
      heading: `5.2 Imports that disappear from the output`,
      level: `advanced`,
      paragraphs: [
        `If a file imports only types from another file, the default behaviour of tsc is to drop that import completely. The types are erased, so nothing is left to load. Usually that is what you want.`,
        `It bites when the other file also did something while running. You imported a type from it, the setup inside happened to run in your head, and in reality the file never loads. Say it explicitly with a side-effect import when you depend on the setup.`
      ],
      analogy: `You borrow the instruction leaflet of a drill. Nobody brings you the drill along with it, and the wall stays without holes.`,
      wrongCode: `// file: currency.ts
export const symbols: string[] = [];
// file: euro-setup.ts
import { symbols } from "./currency.js";
symbols.push("EUR");
export interface EuroOptions { cents: boolean }
// file: index.ts
import { EuroOptions } from "./euro-setup.js";
import { symbols } from "./currency.js";

const options: EuroOptions = { cents: true };
console.log(options.cents, "symbols loaded:", symbols.length);`,
      compilerError: `No compiler error. At runtime:
true symbols loaded: 0`,
      code: `// file: units.ts
export const known: string[] = [];
// file: metric-setup.ts
import { known } from "./units.js";
known.push("kg", "cm");
export interface MetricOptions { decimals: number }
// file: index.ts
import "./metric-setup.js";
import type { MetricOptions } from "./metric-setup.js";
import { known } from "./units.js";

const options: MetricOptions = { decimals: 1 };
console.log(options.decimals, "units loaded:", known.join(" "));`,
      compilerResult: `No errors.`,
      emittedJs: `import "./metric-setup.js";
import { known } from "./units.js";
const options = { decimals: 1 };
console.log(options.decimals, "units loaded:", known.join(" "));`,
      output: `1 units loaded: kg cm`,
      note: `Two lines for one file looks redundant. It states two different needs, one for the program and one for the checker.`
    }
  ]
};
