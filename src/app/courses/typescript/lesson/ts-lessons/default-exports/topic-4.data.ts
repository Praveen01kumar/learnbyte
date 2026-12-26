import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `4. Default imports from CommonJS packages`,
  level: `intermediate`,
  paragraphs: [
    `CommonJS has no default export. A package sets module.exports to something, often a function, and that is all there is. ES module syntax has to be mapped onto it, and history produced two mappings.`,
    `The older TypeScript mapping took the module object as it is, so you had to write import * as express. The newer mapping, which matches Node and the bundlers, says: the default import of a CommonJS module is module.exports. The option esModuleInterop switches to the newer behaviour, and allowSyntheticDefaultImports does so for the type checker only.`,
    `With module NodeNext the newer behaviour is on without further settings. With module commonjs it is off unless you ask for it, and that explains why an import line can work in one project and fail in the next. A file made by tsc --init enables it explicitly.`
  ],
  analogy: `Old houses have a different socket. An adapter in the wall lets you use the plugs you own. If you move to a house without the adapter, the plug is still fine and nothing fits.`,
  tsconfig: `{
  "compilerOptions": {
    "module": "commonjs",
    "esModuleInterop": true
  }
}`,
  wrongCode: `import path from "node:path";
console.log(path.posix.join("photos", "2024"));`,
  compilerError: `index.ts(1,8): error TS1259: Module '"node:path"' can only be default-imported using the 'esModuleInterop' flag`,
  code: `import path from "node:path";

console.log(path.posix.join("photos", "2024"));
console.log(path.posix.extname("cover.webp"));`,
  compilerResult: `No errors.`,
  emittedJs: `"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const node_path_1 = __importDefault(require("node:path"));
console.log(node_path_1.default.posix.join("photos", "2024"));
console.log(node_path_1.default.posix.extname("cover.webp"));`,
  output: `photos/2024
.webp`,
  note: `Read the helper __importDefault in the output. If the loaded module carries the __esModule marker it is used directly, otherwise it is wrapped in an object with a default property.`,
  mistakes: [
    `Turning on allowSyntheticDefaultImports alone for code that tsc compiles to CommonJS and node runs. The checker is satisfied, the emitted code has no helper, and the default is undefined.`,
    `Writing import * as something for a package whose export is a function and calling it. It is not valid with interop switched on, since a module namespace cannot be called.`
  ],
  edgeCases: [
    `For Node's own modules both styles are available. A default import gives you the whole object, named imports such as import { join } from "node:path" give single functions.`
  ],
  subsections: [
    {
      heading: `4.1 When the package says export =`,
      level: `intermediate`,
      paragraphs: [
        `Declaration files describe module.exports = something with a special line, export = something. It exists for CommonJS and cannot be combined with other exports in the same module.`,
        `The error text tells you which situation you are in. TS1259 means that a default import would be possible with the interop flag. TS1192 means there is simply no default, because the module only has named exports. No flag repairs that one, you need braces.`
      ],
      analogy: `"We are closed on Mondays" and "we do not sell bread" both send you home without bread. Only in the first case does it help to come back tomorrow.`,
      wrongCode: `// file: barometer.d.ts
declare module "barometer-kit" {
  export function readPressure(raw: number): number;
}
// file: index.ts
import barometer from "barometer-kit";
console.log(barometer);`,
      compilerError: `index.ts(1,8): error TS1192: Module '"barometer-kit"' has no default export.`,
      code: `// file: node_modules/slug-kit/package.json
{ "name": "slug-kit", "version": "1.0.0", "main": "index.js", "types": "index.d.ts" }
// file: node_modules/slug-kit/index.js
module.exports = function slugify(text) {
  return text.trim().toLowerCase().replace(/\\s+/g, "-");
};
// file: node_modules/slug-kit/index.d.ts
declare function slugify(text: string): string;
export = slugify;
// file: index.ts
import slugify from "slug-kit";

console.log(slugify("  Winter Market 2024 "));`,
      compilerResult: `No errors.`,
      output: `winter-market-2024`,
      note: `When a default import fails, open the package's .d.ts and look for export default, export = or plain export. That takes a minute and ends the guessing.`
    },
    {
      heading: `4.2 The double default in Node`,
      level: `advanced`,
      paragraphs: [
        `Some packages were written as ES modules with a default export and compiled to CommonJS. Their file sets exports.default and the __esModule marker. Bundlers and the CommonJS helper respect the marker. Node's ES module loader does not: for Node, the default import is always module.exports as a whole. Your function then sits at .default of the default.`,
        `Under NodeNext, TypeScript models this correctly, and the types make you write the extra .default. With bundler resolution it assumes a bundler, and if you then run the output in plain node, you get a TypeError in a line the compiler approved.`
      ],
      analogy: `You order a box and receive a box with a box in it. The delivery company repacks everything that arrives, whether or not it was packed already.`,
      wrongCode: `// file: node_modules/shout-kit/package.json
{ "name": "shout-kit", "version": "1.0.0", "main": "index.js", "types": "index.d.ts" }
// file: node_modules/shout-kit/index.js
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = function shout(text) { return text.toUpperCase() + "!"; };
// file: node_modules/shout-kit/index.d.ts
export default function shout(text: string): string;
// file: index.ts
import shout from "shout-kit";
console.log(typeof shout);
console.log(shout("mind the gap"));`,
      compilerError: `No compiler error. At runtime:
object
TypeError: shout is not a function`,
      code: `// file: node_modules/whisper-kit/package.json
{ "name": "whisper-kit", "version": "1.0.0", "main": "index.js", "types": "index.d.ts" }
// file: node_modules/whisper-kit/index.js
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = function whisper(text) { return text.toLowerCase() + "..."; };
// file: node_modules/whisper-kit/index.d.ts
export default function whisper(text: string): string;
// file: index.ts
import whisperModule from "whisper-kit";

const whisper = whisperModule.default;
console.log(whisper("QUIET IN THE LIBRARY"));`,
      compilerResult: `No errors.`,
      output: `quiet in the library...`,
      note: `If you publish a package, avoid this for your users: ship an ES module build, or use named exports, which survive every mapping.`
    }
  ]
};
