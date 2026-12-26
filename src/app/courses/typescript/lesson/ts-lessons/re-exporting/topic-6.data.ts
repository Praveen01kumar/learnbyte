import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `6. What a barrel costs`,
  level: `advanced`,
  paragraphs: [
    `Importing one name from a barrel loads the barrel, and the barrel loads every module it mentions, with everything those modules import in turn. The engine cannot skip any of them, because each could have side effects. In Node and in test runners this is a plain fact: one import, two hundred files read and executed.`,
    `Bundlers can do better. In a production build they remove unused exports, a process called tree shaking, provided the modules are ES modules and the tool may assume that loading them has no side effects. The sideEffects field in package.json states that. Development servers usually do not perform this step, and that is where large barrels make themselves felt.`,
    `The type checker pays as well. It has to follow each forwarded name to its origin. In a project with deep chains of stars, that is measurable.`,
    `So a barrel is a trade. At the edge of a package or a larger feature it is worth the cost. In the middle of a feature it mostly is not.`
  ],
  analogy: `You want one screw, and the shop only sells the assortment. At home it stands in the garage forever, 199 screws you never asked for.`,
  wrongCode: `// file: charts/bar.ts
export const bar = (values: number[]): string => values.map((n) => "#".repeat(n)).join("|");
// file: charts/globe.ts
console.log("(globe: preparing 3D data)");
export const globe = (): string => "O";
// file: charts/index.ts
export * from "./bar.js";
export * from "./globe.js";
// file: index.ts
import { bar } from "./charts/index.js";
console.log(bar([1, 3, 2]));`,
  compilerError: `No compiler error. At runtime:
(globe: preparing 3D data)
#|###|##`,
  code: `// file: charts/bar.ts
export const bar = (values: number[]): string => values.map((n) => "#".repeat(n)).join("|");
// file: charts/globe.ts
console.log("(globe: preparing 3D data)");
export const globe = (): string => "O";
// file: charts/index.ts
export * from "./bar.js";
export const loadGlobe = () => import("./globe.js");
// file: index.ts
import { bar, loadGlobe } from "./charts/index.js";

console.log(bar([1, 3, 2]));
const { globe } = await loadGlobe();
console.log(globe());`,
  compilerResult: `No errors.`,
  output: `#|###|##
(globe: preparing 3D data)
O`,
  note: `The heavy part is still offered at the front door, only as a function that loads it. Light callers no longer pay for it.`,
  mistakes: [
    `Declaring sideEffects: false for a package whose files register things while loading. The bundler removes them, and the feature disappears in production only.`,
    `Importing from the big barrel inside unit tests. Slow test starts are often nothing else.`
  ],
  edgeCases: [
    `The number of files matters more than their size in Node. Resolving, reading and linking each module takes its time even if it is ten lines long.`
  ],
  subsections: [
    {
      heading: `6.1 Cycles through your own barrel`,
      level: `advanced`,
      paragraphs: [
        `A file inside the folder imports a neighbour through the barrel, because the editor suggested that path. Now the barrel imports the file and the file imports the barrel. A cycle has formed that nobody drew on purpose.`,
        `It breaks when the code uses the import during loading, for example in a static field or an extends clause. The error says that something cannot be accessed before initialization. The rule against it is simple: inside the folder, import from the neighbour's file. The barrel is for outsiders.`
      ],
      analogy: `An employee who wants to talk to the colleague at the next desk does not go out into the street and enter through reception.`,
      wrongCode: `// file: furniture/index.ts
export * from "./table.js";
export * from "./chair.js";
// file: furniture/table.ts
import { Chair } from "./index.js";
export class Table {
  static readonly seatHeight = new Chair().height;
}
// file: furniture/chair.ts
export class Chair {
  readonly height = 46;
}
// file: index.ts
import { Table } from "./furniture/index.js";
console.log(Table.seatHeight);`,
      compilerError: `No compiler error. At runtime:
ReferenceError: Cannot access 'Chair' before initialization`,
      code: `// file: furniture/index.ts
export * from "./table.js";
export * from "./chair.js";
// file: furniture/chair.ts
export class Chair {
  readonly height = 46;
}
// file: furniture/table.ts
import { Chair } from "./chair.js";
export class Table {
  static readonly seatHeight = new Chair().height;
}
// file: index.ts
import { Table } from "./furniture/index.js";

console.log("seat height", Table.seatHeight);`,
      compilerResult: `No errors.`,
      output: `seat height 46`,
      note: `Swapping the two lines in the barrel would also make the first version run. Do not rely on that, a formatter that sorts exports would break it again.`
    },
    {
      heading: `6.2 Several entry points in place of one barrel`,
      level: `advanced`,
      paragraphs: [
        `A package does not need a single door. The exports field can list several, for instance charts/bar and charts/globe. Users import exactly the part they want, and no tool has to work out what is unused.`,
        `In an application you get the same effect without configuration, by having small barrels per feature and no global one.`
      ],
      analogy: `A department store with one entrance sends everyone past the perfume. A row of shops with their own doors lets you buy bread and leave.`,
      code: `// file: node_modules/chart-parts/package.json
{ "name": "chart-parts", "type": "module", "sideEffects": false, "exports": { "./bar": { "types": "./bar.d.ts", "default": "./bar.js" }, "./globe": { "types": "./globe.d.ts", "default": "./globe.js" } } }
// file: node_modules/chart-parts/bar.js
export const bar = (count) => "=".repeat(count);
// file: node_modules/chart-parts/bar.d.ts
export declare const bar: (count: number) => string;
// file: node_modules/chart-parts/globe.js
console.log("globe loaded");
export const globe = () => "O";
// file: node_modules/chart-parts/globe.d.ts
export declare const globe: () => string;
// file: index.ts
import { bar } from "chart-parts/bar";

console.log(bar(8));`,
      compilerResult: `No errors.`,
      output: `========`,
      note: `The globe module is never touched. Compare the output with the first example of this topic.`
    }
  ]
};
