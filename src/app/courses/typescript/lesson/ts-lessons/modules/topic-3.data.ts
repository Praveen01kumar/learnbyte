import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `3. ES modules and CommonJS`,
  level: `intermediate`,
  paragraphs: [
    `JavaScript lived without a module system for a long time, so Node invented one. CommonJS uses a function called require and an object called module.exports. Years later the language got its own system, ES modules, with import and export as real syntax. Both are alive. New code should use ES modules, and you will keep meeting CommonJS in packages and older services.`,
    `The differences go deeper than spelling. A require call is an ordinary function call that runs a file right there and hands you an object. An import is declared up front: the engine reads all imports, builds the graph and connects names before any code runs. That is why import paths must be plain strings, and why an ES module may use await at the top level while a CommonJS module cannot.`,
    `In TypeScript you write import and export in both cases. The module option decides which system comes out. That comfort is also a trap, since your source can look like an ES module while Node runs CommonJS.`
  ],
  analogy: `CommonJS is walking to the shop each time a recipe needs an ingredient. ES modules is reading the recipe first, writing one list, and having everything on the counter before you light the stove.`,
  tsconfig: `{
  "compilerOptions": {
    "module": "commonjs",
    "target": "ES2022"
  }
}`,
  wrongCode: `const stationName = await Promise.resolve("Harbour East");
console.log(stationName);`,
  compilerError: `index.ts(1,21): error TS1378: Top-level 'await' expressions are only allowed when the 'module' option is set to 'es2022', 'esnext', 'system', 'node16', or 'nodenext', and the 'target' option is set to 'es2017' or higher.`,
  code: `const stationName = await Promise.resolve("Harbour East");
console.log(stationName);
console.log(typeof import.meta.url);`,
  compilerResult: `No errors. Compiled with module NodeNext in a package marked "type": "module", so this file is an ES module.`,
  output: `Harbour East
string`,
  note: `If you are unsure what your file became, open the emitted .js. The word require means CommonJS, the word import means ES module.`,
  mistakes: [
    `Writing require("./file") in a TypeScript file that runs as an ES module. With @types/node installed it compiles, then node says require is not defined.`,
    `Expecting __dirname in an ES module. It belongs to CommonJS. Use import.meta.url instead.`
  ],
  edgeCases: [
    `Named imports from CommonJS packages depend on Node detecting the names by scanning the source. When a package builds its exports dynamically, import the default and take what you need from it.`
  ],
  subsections: [
    {
      heading: `3.1 How Node and tsc pick the format of a file`,
      level: `intermediate`,
      paragraphs: [
        `Node looks at the extension first. A .mjs file is an ES module, a .cjs file is CommonJS. For plain .js it reads the type field in the nearest package.json: "module" means ES module, "commonjs" means CommonJS. Without the field the traditional answer is CommonJS, and recent releases take a second look at the syntax when that fails. Do not rely on the guess, write the field.`,
        `With module set to NodeNext, tsc follows the same rules for your sources. The TypeScript extensions .mts and .cts produce .mjs and .cjs, and .ts follows package.json. The compiler therefore knows the format of each file and can warn about combinations that would crash.`
      ],
      analogy: `A plug adapter is chosen by the shape of the socket, not by the lamp. The extension is the shape, and package.json tells you which country you are in.`,
      code: `// file: legacy-rates.cts
export const kilometreRate = 0.42;
export const separator: string = require("node:path").posix.sep;
// file: index.ts
import { kilometreRate, separator } from "./legacy-rates.cjs";

console.log(\`trip of 50 km: \${(50 * kilometreRate).toFixed(2)}\`);
console.log(\`the rates file could call require: "\${separator}"\`);
console.log(\`this file has import.meta: \${import.meta.url.startsWith("file:")}\`);`,
      compilerResult: `No errors.`,
      output: `trip of 50 km: 21.00
the rates file could call require: "/"
this file has import.meta: true`,
      note: `Put "type": "module" in package.json when you start a project. Adding it later flips the meaning of every .js file at once.`
    },
    {
      heading: `3.2 Crossing from one format to the other`,
      level: `advanced`,
      paragraphs: [
        `An ES module can import a CommonJS module without ceremony, as the previous example did. The other direction is the hard one. A CommonJS file loads things with require, which is synchronous, while an ES module may await something as it loads. For years Node simply refused the combination. TypeScript 5.0 follows that rule and reports TS1479.`,
        `The way out is a dynamic import(), which returns a promise and works in both formats. If half your files need it, the better fix is converting the project to ES modules.`
      ],
      analogy: `A visitor with a modern contactless card can still sign the paper guest book. A door with only a paper guest book has no way to read the card, unless somebody walks out and fetches the visitor.`,
      wrongCode: `// file: tides.ts
export const highTide = "06:40";
// file: harbour-log.cts
import { highTide } from "./tides.js";
console.log(highTide);`,
      compilerError: `harbour-log.cts(1,26): error TS1479: The current file is a CommonJS module whose imports will produce 'require' calls; however, the referenced file is an ECMAScript module and cannot be imported with 'require'. Consider writing a dynamic 'import("./tides.js")' call instead.`,
      code: `// file: tides.ts
export const highTide = "06:40";
// file: harbour-log.cts
export async function morningEntry(): Promise<string> {
  const { highTide } = await import("./tides.js");
  return \`high tide at \${highTide}\`;
}
// file: index.ts
import { morningEntry } from "./harbour-log.cjs";

console.log(await morningEntry());`,
      compilerResult: `No errors.`,
      output: `high tide at 06:40`,
      note: `Late Node 20 releases, from 20.19, and newer majors can require an ES module as long as it has no top-level await. TypeScript 5.0 does not know that and still reports the error, so the dynamic import is the version that works everywhere.`
    }
  ]
};
