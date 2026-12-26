import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `5. Namespaces compared with ES modules`,
  level: `intermediate`,
  paragraphs: [
    `Early TypeScript had to serve web pages built from a dozen script tags. JavaScript developers had already invented a cure for clashing globals: wrap the file in a function that runs once and return an object with the public parts. TypeScript gave that pattern a syntax and type checking, and called it an internal module. When ECMAScript 2015 standardised real modules the name became misleading, so TypeScript 1.5 introduced the keyword namespace.`,
    `Both features group code and hide details, so what is the difference? A module is a file. Its boundary is physical, its dependencies are written at the top, and the runtime loads them. A namespace is a block of code in some file. Nothing in the source of that block says what else it needs.`,
    `With modules a bundler can see that you import one function out of thirty and drop the other twenty-nine. A namespace is a single object that code assigns to while running. Proving that a member is never used is much harder, so it usually ships in full.`
  ],
  analogy: `A module is a parcel with a sender, an address and a packing list. A namespace is a labelled shelf in a shared cellar: handy as long as you know somebody has filled it before you go down.`,
  wrongCode: `// file: tram-bell.ts
namespace TramBell {
  export const decibels = 82;
}
export {};
// file: index.ts
console.log(TramBell.decibels);`,
  compilerError: `index.ts(1,13): error TS2304: Cannot find name 'TramBell'.`,
  code: `// file: tram-bell.ts
const reference = 60;
export const decibels = 82;

export function louderBy(): number {
  return decibels - reference;
}
// file: index.ts
import * as TramBell from "./tram-bell.js";

console.log(TramBell.decibels);
console.log(TramBell.louderBy());`,
  compilerResult: `No errors. import * as gives you the dotted reading style of a namespace without declaring one.`,
  output: `82
22`,
  note: `The wrong version fails because the file is a module, so its namespace is invisible elsewhere. A namespace does not jump over a module boundary unless you export it.`,
  mistakes: [
    `Copying a pre-2015 tutorial and starting a new application with namespaces and script tags.`,
    `Believing that a namespace loads its own dependencies. Forget a script tag and you get a runtime error, not a compile error.`
  ],
  edgeCases: [
    `The TypeScript compiler's own source was organised in namespaces for years and was converted to modules for the 5.0 release, a strong hint about where the team sees the feature.`
  ],
  subsections: [
    {
      heading: `5.1 The old module keyword`,
      level: `intermediate`,
      paragraphs: [
        `You can still meet module Weather { } with an identifier after the keyword. In TypeScript 5.0 it means exactly the same as namespace Weather { } and compiles without a complaint. Do not write new code that way. Later compiler versions mark the form as deprecated because the JavaScript language may want that syntax for itself.`,
        `Mind the quotes, though. A line such as declare module "weather-kit" with a string is a different and very current feature: it describes an importable module and has its own lesson.`
      ],
      analogy: `A street that was renamed long ago. The postman still delivers to the old name, but every new form you fill in should use the one on the sign.`,
      wrongCode: `module RainGauge {
  export const unit = "mm";
}

namespace RainGauge {
  export const unit = "inch";
}`,
      compilerError: `index.ts(2,16): error TS2451: Cannot redeclare block-scoped variable 'unit'.
index.ts(6,16): error TS2451: Cannot redeclare block-scoped variable 'unit'.`,
      code: `module RainGauge {
  export const unit = "mm";
}

namespace RainGauge {
  export function format(amount: number): string {
    return \`\${amount} \${unit}\`;
  }
}

console.log(RainGauge.format(12));`,
      compilerResult: `No errors. The two keywords open the same container, so format can use the exported unit from the first block.`,
      output: `12 mm`,
      note: `A search for the word module followed by a name without quotes finds every leftover. Replacing the keyword is safe and changes nothing in the output.`
    },
    {
      heading: `5.2 One namespace per module is one layer too many`,
      level: `intermediate`,
      paragraphs: [
        `A frequent pattern in half-migrated code is a module that exports exactly one namespace. The file already is a container, so every caller now deals with the grouping twice: once in the import and once before each dot.`,
        `Export the members directly. Callers who like the prefix can import the whole module under a name of their choice.`
      ],
      analogy: `Putting your sandwich in a lunchbox makes sense. Putting the lunchbox in a second lunchbox before it goes into the bag only means more lids to open.`,
      wrongCode: `// file: recipes.ts
export namespace Recipes {
  export function scale(grams: number, guests: number): number {
    return grams * guests;
  }
}
// file: index.ts
import { scale } from "./recipes.js";
console.log(scale(80, 4));`,
      compilerError: `index.ts(1,10): error TS2305: Module '"./recipes.js"' has no exported member 'scale'.`,
      code: `// file: recipes.ts
export function scale(grams: number, guests: number): number {
  return grams * guests;
}

export const unitName = "g";
// file: index.ts
import { scale, unitName } from "./recipes.js";

console.log(\`\${scale(80, 4)} \${unitName} pasta\`);`,
      compilerResult: `No errors.`,
      output: `320 g pasta`,
      note: `The error in the wrong version is the cost of the extra layer: scale is not an export of the file, only of the object inside it.`
    }
  ]
};
