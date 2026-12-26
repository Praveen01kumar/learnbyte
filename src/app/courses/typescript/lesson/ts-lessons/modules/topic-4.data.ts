import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `4. How tsc finds the file behind an import`,
  level: `intermediate`,
  paragraphs: [
    `The text after from is only a string. Turning it into a file is called module resolution, and moduleResolution chooses the rules. The checker does this for one purpose: it wants the types. A path that starts with ./ or ../ is relative and is looked up next to the importing file. Anything else is a package name, and the search walks up through node_modules folders.`,
    `For ./tides.js the compiler does something clever. It knows that .js is what will exist after compilation, so it looks for tides.ts, then tides.tsx, then tides.d.ts, and takes the types from the first one it finds. You write the path of the output and the compiler maps it back to the source.`,
    `With the NodeNext settings, resolution mimics Node: extensions are required and the exports field in package.json is respected. The bundler mode, added in 5.0, is looser and meant for projects where Vite, webpack or similar handles loading. The older node mode, also called node10, imitates Node before it had ES modules, and accepts paths that newer Node rejects.`
  ],
  analogy: `You ask reception for Dr. Osei. They do not search the whole city. They check this floor, then the building directory, then the group's other buildings, in a fixed order, and stop at the first match.`,
  shell: `npx tsc --traceResolution`,
  wrongCode: `// file: seeds.ts
export const packets = 40;
// file: index.ts
import { packets } from "./seed.js";
console.log(packets);`,
  compilerError: `index.ts(1,25): error TS2307: Cannot find module './seed.js' or its corresponding type declarations.`,
  code: `// file: stock/seeds.ts
export const packets = 40;
// file: stock/count.ts
import { packets } from "./seeds.js";
export const boxes = Math.ceil(packets / 12);
// file: index.ts
import { boxes } from "./stock/count.js";
import { packets } from "./stock/seeds.js";

console.log(\`\${packets} packets fit in \${boxes} boxes\`);`,
  compilerResult: `No errors.`,
  output: `40 packets fit in 4 boxes`,
  note: `The traceResolution flag prints every location the compiler tried. It is long, but when an import cannot be found it replaces guessing with reading.`,
  mistakes: [
    `Setting moduleResolution by hand to something that does not match the runtime. In most Node projects, module NodeNext alone is enough, as it picks the matching resolution.`,
    `Choosing bundler resolution for code that node runs directly. The compiler accepts paths without extensions, and node refuses them.`
  ],
  edgeCases: [
    `File systems disagree about case. ./Seeds.js may be found on Windows and macOS and missing on Linux. Since 5.0, forceConsistentCasingInFileNames is on by default and complains when the casing differs from the file on disk.`
  ],
  subsections: [
    {
      heading: `4.1 Why you write .js in a .ts file`,
      level: `beginner`,
      paragraphs: [
        `It looks wrong the first time. There is a labels.ts next to you and no labels.js, yet the import must say ./labels.js. The reason is a rule tsc sticks to: it never rewrites import paths. What you write is what ends up in the output, and at that moment node looks for a .js file.`,
        `Forget the extension under NodeNext and you get TS2835, which even suggests the right path. Write .ts instead and the compiler refuses that too, unless you switch on allowImportingTsExtensions, which is only for setups where tsc emits nothing.`
      ],
      analogy: `A postal address is for the person delivering tomorrow, not for the person writing today. If you are moving on Friday, put the new street on the envelope.`,
      wrongCode: `// file: labels.ts
export const fragile = "HANDLE WITH CARE";
// file: index.ts
import { fragile } from "./labels";
console.log(fragile);`,
      compilerError: `index.ts(1,25): error TS2835: Relative import paths need explicit file extensions in EcmaScript imports when '--moduleResolution' is 'node16' or 'nodenext'. Did you mean './labels.js'?`,
      code: `// file: labels.ts
export const fragile = "HANDLE WITH CARE";
// file: index.ts
import { fragile } from "./labels.js";

const crates: string[] = ["glass", "bulbs"];
console.log(crates.map((crate) => \`\${crate}: \${fragile}\`).join("\\n"));`,
      compilerResult: `No errors.`,
      emittedJs: `import { fragile } from "./labels.js";
const crates = ["glass", "bulbs"];
console.log(crates.map((crate) => \`\${crate}: \${fragile}\`).join("\\n"));`,
      output: `glass: HANDLE WITH CARE
bulbs: HANDLE WITH CARE`,
      note: `Look at the emitted import line. It is letter for letter what the source said.`
    },
    {
      heading: `4.2 Path aliases do not exist at runtime`,
      level: `intermediate`,
      paragraphs: [
        `The paths option lets you write @stock/count.js in place of ../../stock/count.js. It is popular, and it is misunderstood. The mapping informs the type checker only. Your output still contains the alias, and node has no idea what it means.`,
        `A bundler can resolve aliases for you. Plain node cannot. There, either use relative paths or the imports field of package.json, where names start with # and both node and TypeScript (with NodeNext) understand them.`
      ],
      analogy: `Your family knows what "the usual place" means. The taxi driver does not, however clearly you say it.`,
      tsconfig: `{
  "compilerOptions": {
    "module": "NodeNext",
    "baseUrl": ".",
    "paths": { "@stock/*": ["./stock/*"] }
  }
}`,
      wrongCode: `// file: stock/count.ts
export const jars = 64;
// file: index.ts
try {
  const { jars } = await import("@stock/count.js");
  console.log(jars);
} catch (error) {
  if (error instanceof Error && "code" in error) console.log("node says:", error.code);
}`,
      compilerError: `No compiler error. At runtime:
node says: ERR_MODULE_NOT_FOUND`,
      code: `// file: stock/shelves.ts
export const shelvesPerAisle = 8;
// file: index.ts
const { shelvesPerAisle } = await import("./stock/shelves.js");
console.log(\`6 aisles hold \${6 * shelvesPerAisle} shelves\`);`,
      compilerResult: `No errors.`,
      output: `6 aisles hold 48 shelves`,
      note: `An alias that works in the editor and crashes in node is always this. The compiler never promised to rewrite it.`
    },
    {
      heading: `4.3 Packages decide what you may import`,
      level: `advanced`,
      paragraphs: [
        `For a bare name such as seed-kit, the compiler finds the folder in node_modules and reads its package.json. An exports field there lists the public entry points. Under NodeNext and bundler resolution the list is final: a file that exists on disk but is not listed cannot be imported.`,
        `Each entry can name different files for different conditions. The types condition tells TypeScript where the declarations are, and it has to come first in the object because conditions are tried in order.`
      ],
      analogy: `A museum has forty rooms and shows you twelve on the map. The other doors exist. They are just not for visitors.`,
      wrongCode: `// file: node_modules/seed-kit/package.json
{ "name": "seed-kit", "type": "module", "exports": { ".": { "types": "./index.d.ts", "default": "./index.js" } } }
// file: node_modules/seed-kit/index.d.ts
export declare function sow(name: string): string;
// file: node_modules/seed-kit/soil.d.ts
export declare const depthCm: number;
// file: index.ts
import { depthCm } from "seed-kit/soil.js";
console.log(depthCm);`,
      compilerError: `index.ts(1,25): error TS2307: Cannot find module 'seed-kit/soil.js' or its corresponding type declarations.`,
      code: `// file: node_modules/seed-kit/package.json
{ "name": "seed-kit", "type": "module", "exports": { ".": { "types": "./index.d.ts", "default": "./index.js" } } }
// file: node_modules/seed-kit/index.js
export function sow(name) { return \`\${name} sown at 2 cm\`; }
// file: node_modules/seed-kit/index.d.ts
export declare function sow(name: string): string;
// file: index.ts
import { sow } from "seed-kit";

console.log(sow("radish"));`,
      compilerResult: `No errors.`,
      output: `radish sown at 2 cm`,
      note: `The error says the module cannot be found even though you can see the file. Check the package's exports field before you reinstall anything.`
    }
  ]
};
