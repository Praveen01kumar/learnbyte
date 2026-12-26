import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `4. Pointing package.json at the types`,
  level: `advanced`,
  paragraphs: [
    `A user writes import and a package name. The compiler then looks at the package.json of your package, and what it does depends on the settings of the user. With the older node10 resolution it reads main and types and knows nothing about exports. With node16, nodenext and bundler it reads exports first, and if that field exists, the top-level types field is ignored for them.`,
    `This is the most frequent mistake in published packages. An author adds an export map for modern tools and leaves types where it was. Users then see TS7016, and the message even says that there are types which could not be resolved when respecting package.json exports. Each entry of the map needs its own types condition, and it belongs in first place, because conditions are tried from top to bottom.`,
    `Keep main and types at the top level as well. They serve everybody whose tools do not know exports.`
  ],
  analogy: `A company moves to a new building and puts a directory in the lobby. The old note at the back entrance is still there, and visitors who come through the lobby never see it.`,
  code: `// file: node_modules/bobbin/package.json
{
  "name": "bobbin",
  "version": "3.1.0",
  "type": "module",
  "main": "./dist/index.js",
  "types": "./dist/index.d.ts",
  "exports": {
    ".": {
      "types": "./dist/index.d.ts",
      "default": "./dist/index.js"
    }
  }
}
// file: node_modules/bobbin/dist/index.js
export function wind(metres) { return Math.ceil(metres / 30); }
// file: node_modules/bobbin/dist/index.d.ts
/** Number of bobbins needed for the given length of thread. */
export declare function wind(metres: number): number;
// file: index.ts
import { wind } from "bobbin";

console.log(wind(100), "bobbins");`,
  compilerResult: `No errors.`,
  output: `4 bobbins`,
  note: `If the .d.ts lies next to the .js with the same name, the compiler finds it even without a types condition. Write the condition anyway. It is explicit, and it survives when somebody moves the files.`,
  mistakes: [
    `Adding exports to an existing package in a minor version. Every deep import that is not listed stops working, for the compiler and for node.`,
    `Putting the types condition last. A tool that matches import or default first may never reach it.`
  ],
  edgeCases: [
    `The older typesVersions field maps versions of TypeScript to different folders. You need it only if you support compilers that cannot parse your current declarations.`
  ],
  subsections: [
    {
      heading: `4.1 Entry points for parts of a package`,
      level: `advanced`,
      paragraphs: [
        `An export map can list several entries. Users who need only one part import that part, and everything you do not list is closed. The compiler and node agree about this: an unlisted path gives TS2307 at compile time and an error at runtime.`,
        `Give each entry its own types condition. For a folder with many similar files, a pattern with an asterisk on both sides works too. Do not use it out of laziness, since it opens the whole folder and you are back to publishing your internals.`
      ],
      analogy: `A shop has a front door, a loading ramp and a pick-up window, each with its own sign. The windows of the office are not entrances, even if they could be opened.`,
      wrongCode: `// file: node_modules/needle-kit/package.json
{
  "name": "needle-kit", "version": "1.0.0", "type": "module",
  "exports": { "./sizes": { "types": "./sizes.d.ts", "default": "./sizes.js" } }
}
// file: node_modules/needle-kit/sizes.d.ts
export declare const sizes: readonly number[];
// file: node_modules/needle-kit/internal.d.ts
export declare const cache: Map<string, number>;
// file: index.ts
import { cache } from "needle-kit/internal.js";

cache.clear();`,
      compilerError: `index.ts(1,23): error TS2307: Cannot find module 'needle-kit/internal.js' or its corresponding type declarations.`,
      code: `// file: node_modules/needle-kit/package.json
{
  "name": "needle-kit", "version": "1.0.0", "type": "module",
  "exports": {
    "./sizes": { "types": "./sizes.d.ts", "default": "./sizes.js" },
    "./advice": { "types": "./advice.d.ts", "default": "./advice.js" }
  }
}
// file: node_modules/needle-kit/sizes.js
export const sizes = [70, 80, 90, 100];
// file: node_modules/needle-kit/sizes.d.ts
export declare const sizes: readonly number[];
// file: node_modules/needle-kit/advice.js
export const needleFor = (fabric) => (fabric === "denim" ? 100 : 80);
// file: node_modules/needle-kit/advice.d.ts
export type Fabric = "denim" | "cotton";
export declare function needleFor(fabric: Fabric): number;
// file: index.ts
import { needleFor, type Fabric } from "needle-kit/advice";
import { sizes } from "needle-kit/sizes";

const fabric: Fabric = "denim";
console.log(sizes.includes(needleFor(fabric)));`,
      compilerResult: `No errors.`,
      output: `true`,
      note: `This package has no "." entry, so importing plain needle-kit fails. That is legal and sometimes intended. If it was not intended, you will learn it from the first issue somebody opens.`
    },
    {
      heading: `4.2 Two module systems, two declaration files`,
      level: `advanced`,
      paragraphs: [
        `A package that ships both an ES module and a CommonJS build has two JavaScript files with different exports. One declaration cannot describe both. TypeScript reads the module system of a .d.ts from its name, and from the type field in package.json, in the same way as node does for .js. So .d.mts describes the .mjs file and .d.cts the .cjs file.`,
        `The map below nests the types inside import and require. Each side gets the description that fits. The function sits in the default export on one side and is the module itself on the other, and both importers just call it.`,
        `The extra effort is real: two builds, two sets of declarations, and state in your module exists twice when an application loads both. If you can, ship one format. For a new package, ES modules alone are a reasonable choice.`
      ],
      analogy: `Instructions for a radio sold in two countries. The radio is the same and the plug is not. One leaflet with a picture of the wrong plug causes more calls than no leaflet.`,
      code: `// file: node_modules/zip-size/package.json
{
  "name": "zip-size", "version": "1.0.0",
  "exports": {
    ".": {
      "import": { "types": "./index.d.mts", "default": "./index.mjs" },
      "require": { "types": "./index.d.cts", "default": "./index.cjs" }
    }
  }
}
// file: node_modules/zip-size/index.mjs
export default function zipSize(opening) { return \`esm: \${opening + 2} cm\`; }
// file: node_modules/zip-size/index.d.mts
export default function zipSize(opening: number): string;
// file: node_modules/zip-size/index.cjs
module.exports = function zipSize(opening) { return \`cjs: \${opening + 2} cm\`; };
// file: node_modules/zip-size/index.d.cts
declare function zipSize(opening: number): string;
export = zipSize;
// file: old-tool.cts
import zipSize = require("zip-size");
export const fromOldTool = zipSize(18);
// file: index.ts
import zipSize from "zip-size";
import { fromOldTool } from "./old-tool.cjs";

console.log(zipSize(18));
console.log(fromOldTool);`,
      compilerResult: `No errors.`,
      output: `esm: 20 cm
cjs: 20 cm`,
      note: `Do not copy index.d.ts to index.d.cts and hope. A file with export default is correct for the first and wrong for the second, unless the CommonJS build really sets exports.default.`
    }
  ]
};
