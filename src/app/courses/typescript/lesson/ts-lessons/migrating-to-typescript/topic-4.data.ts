import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `4. From require to import without breaking callers`,
  level: `intermediate`,
  paragraphs: [
    `CommonJS files use require and module.exports. TypeScript files should use import and export, because only then do types travel with the values. This does not force you to change the module system of the output. With "module": "commonjs", tsc translates your imports back into require calls, and node notices nothing.`,
    `So keep these two changes apart. During the migration the source gets import syntax and the output stays CommonJS. Whether you move to real ES modules later is a separate decision with its own risks, and it is much easier when everything is typed.`,
    `A file that exports an object maps directly. module.exports = { a, b } becomes export in front of a and b, and existing callers, whether they destructure the result of require or not, keep working. The reason is the output: polish.ts below compiles to plain assignments such as exports.shine = shine, exactly what a handwritten CommonJS file would contain. In the emitted code of index.ts you can see that import has turned back into require.`
  ],
  analogy: `A shop replaces its counter but leaves the door where it was. Regular customers walk in as always. Moving the door is a project for another year.`,
  tsconfig: `{
  "compilerOptions": {
    "allowJs": true,
    "module": "commonjs",
    "esModuleInterop": true,
    "strict": true
  }
}`,
  code: `// file: polish.ts
export const tins: number = 12;
export function shine(colour: string): string {
  return \`\${colour} polish applied\`;
}
// file: old-caller.js
const { shine, tins } = require("./polish");
exports.report = () => \`\${shine("brown")}, \${tins} tins left\`;
// file: index.ts
import { report } from "./old-caller";

console.log(report());`,
  compilerResult: `No errors.`,
  emittedJs: `"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const old_caller_1 = require("./old-caller");
console.log((0, old_caller_1.report)());`,
  output: `brown polish applied, 12 tins left`,
  note: `Leave the require calls in your .js files alone. They work with converted files, and they disappear when it is the turn of that file.`,
  mistakes: [
    `Leaving const x = require("./x") in a .ts file. It compiles once the Node types are installed, but the result is any, and the types of the other file are lost.`,
    `Switching "type" in package.json to module in the middle of the migration. Every remaining require call fails at that moment.`
  ],
  edgeCases: [
    `require inside a function, used to load something late or to break a cycle, has no direct counterpart. Use await import() where the caller can wait, or untie the cycle first.`
  ],
  subsections: [
    {
      heading: `4.1 When a file exported a single function`,
      level: `intermediate`,
      paragraphs: [
        `module.exports = function is the pattern that does cause trouble. The obvious translation is export default, and it changes what old callers get. require now returns an object with a property default, and calling it fails. The wrong version shows what happens, and the compiler does not warn you, because the old caller is unchecked JavaScript.`,
        `You have two safe choices. Keep the old contract with export =, which compiles to module.exports =. Or switch to a named export and update all callers in the same pull request. The first is right for a file with forty callers, the second for one with three.`
      ],
      analogy: `You used to hand a customer the key. Now you hand over a box in which there is a key. The box is nicer, but the customer pushes the box into the lock.`,
      wrongCode: `// file: stretch.ts
export default function stretch(size: number): number {
  return size + 0.5;
}
// file: fitting.js
const stretch = require("./stretch");
exports.fit = (size) => stretch(size);
// file: index.ts
import { fit } from "./fitting";

console.log(fit(42));`,
      compilerError: `No compiler error. At runtime:
TypeError: stretch is not a function`,
      code: `// file: stretch.ts
function stretch(size: number): number {
  return size + 0.5;
}
export = stretch;
// file: fitting.js
const stretch = require("./stretch");
exports.fit = (size) => stretch(size);
// file: index.ts
import stretch from "./stretch";
import { fit } from "./fitting";

console.log(fit(42), stretch(38));`,
      compilerResult: `No errors.`,
      emittedJs: `"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const stretch_1 = __importDefault(require("./stretch"));
const fitting_1 = require("./fitting");
console.log((0, fitting_1.fit)(42), (0, stretch_1.default)(38));`,
      output: `42.5 38.5`,
      note: `export = is available for CommonJS output only. Before a later move to ES modules, these files need named exports. A search for "export =" gives you the list.`
    },
    {
      heading: `4.2 Default imports and esModuleInterop`,
      level: `intermediate`,
      paragraphs: [
        `Many npm packages export a single function through module.exports. You would like to write import slug from "slug". Without help the compiler refuses with TS1259 and names the flag that is missing: esModuleInterop.`,
        `The flag does two things. In the checker it allows the default import. In the output it wraps the require call with a small helper, __importDefault. If the module came from an ES module compiler, the helper passes it through. If not, it puts the value into an object under default. You can read this in the emitted code.`,
        `Turn it on at the very beginning. Switching it on later changes how import * as behaves: the result is then no longer callable, and code that relied on it fails.`
      ],
      analogy: `A travel adapter. The socket stays, the plug stays, and the little box in between knows both shapes.`,
      wrongCode: `// file: eyelet-kit.d.ts
declare module "eyelet-kit" {
  function punch(holes: number): string;
  export = punch;
}
// file: index.ts
import punch from "eyelet-kit";

console.log(punch(3));`,
      compilerError: `index.ts(1,8): error TS1259: Module '"eyelet-kit"' can only be default-imported using the 'esModuleInterop' flag`,
      code: `// file: buckle.js
module.exports = function buckle(holes) {
  return "o".repeat(holes);
};
// file: index.ts
import buckle from "./buckle";

console.log(buckle(5));`,
      compilerResult: `No errors.`,
      emittedJs: `"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const buckle_1 = __importDefault(require("./buckle"));
console.log((0, buckle_1.default)(5));`,
      output: `ooooo`,
      note: `If the imported value is undefined at runtime although the types are fine, compare the flag in all configs of the project. A test runner with its own settings is a common culprit.`
    }
  ]
};
