import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `2. Describing a JavaScript library by hand`,
  level: `intermediate`,
  paragraphs: [
    `Sometimes there is no TypeScript source, and there will not be one soon. You then write the .d.ts yourself, next to the .js file, with the same base name. The compiler finds the pair without any configuration.`,
    `Do not start with types. Start with a list of everything the module exports, then read each function and note three things: what it accepts, what it returns in every branch, and what it does with missing arguments. JavaScript functions are often more flexible than their authors remember. The one below takes a string or a list, and an optional callback whose second argument was never documented.`,
    `Then write the narrowest truthful description. Accept what the code really handles, return what it really returns. If a branch returns null, null is in the type, even when that makes the calls less pretty.`
  ],
  analogy: `An old house without plans. Before the electrician drills, somebody goes from room to room, knocks on the walls and draws what is there. Not what should be there.`,
  wrongCode: `// file: dye-bath.d.ts
export interface DyeResult {
  fabric: string;
  minutes: number;
}
export declare function dye(
  fabrics: string | readonly string[],
  onDone?: (result: DyeResult, index: number) => void,
): DyeResult[] | null;
// file: index.ts
import { dye } from "./dye-bath.js";

console.log(dye("linen").length);`,
  compilerError: `index.ts(3,13): error TS2531: Object is possibly 'null'.`,
  code: `// file: dye-bath.js
export function dye(fabrics, onDone) {
  const list = Array.isArray(fabrics) ? fabrics : [fabrics];
  if (list.length === 0) return null;
  return list.map((fabric, index) => {
    const result = { fabric, minutes: fabric.length * 5 };
    if (onDone) onDone(result, index);
    return result;
  });
}
// file: dye-bath.d.ts
export interface DyeResult {
  fabric: string;
  minutes: number;
}
export declare function dye(
  fabrics: string | readonly string[],
  onDone?: (result: DyeResult, index: number) => void,
): DyeResult[] | null;
// file: index.ts
import { dye } from "./dye-bath.js";

const results = dye(["linen", "felt"], (result, index) => {
  console.log(\`\${index + 1}. \${result.fabric}: \${result.minutes} min\`);
});
console.log(results?.length ?? "nothing to dye");
console.log(dye([]));`,
  compilerResult: `No errors.`,
  output: `1. linen: 25 min
2. felt: 20 min
2
null`,
  note: `The parameters of a callback are always passed, so describe them as required: index: number, without a question mark. Users may still write a callback that ignores the second one.`,
  mistakes: [
    `Marking callback parameters as optional "because people do not have to use them". The user then has to handle an undefined that never comes.`,
    `Writing string[] for a list your function only reads. A caller with a readonly array is turned away for no reason. Use readonly string[] for inputs.`
  ],
  edgeCases: [
    `tsc can give you a first draft: run it with allowJs, declaration and emitDeclarationOnly on the .js file. Without JSDoc comments, parameters come out as any, so treat the result as a skeleton.`
  ],
  subsections: [
    {
      heading: `2.1 When the export is the function itself`,
      level: `intermediate`,
      paragraphs: [
        `Older packages end with module.exports = something. That is neither a named export nor a default export in the ES module sense. The honest description is export = something. If the function also has properties, or if you want to publish helper types, a namespace with the same name holds them.`,
        `Many hand-written declarations say export default instead, because it looks modern. With classic settings nobody noticed. Under NodeNext the compiler believes the file, concludes that the function sits in a property named default, and asks users to write that. The wrong version follows this advice and crashes.`
      ],
      analogy: `A label on the door says "reception: second door on the left". The door it hangs on is reception. Visitors who follow the label end up in a broom cupboard.`,
      wrongCode: `// file: node_modules/hem-length/package.json
{ "name": "hem-length", "version": "1.0.0", "main": "index.js" }
// file: node_modules/hem-length/index.js
module.exports = function hem(waist) { return waist + 4; };
// file: node_modules/hem-length/index.d.ts
declare function hem(waist: number): number;
export default hem;
// file: index.ts
import hem from "hem-length";

console.log(hem.default(80));`,
      compilerError: `No compiler error. At runtime:
TypeError: hem.default is not a function`,
      code: `// file: node_modules/hem-length/package.json
{ "name": "hem-length", "version": "1.0.1", "main": "index.js" }
// file: node_modules/hem-length/index.js
function hem(waist, options) { return waist + (options?.extra ?? hem.standard); }
hem.standard = 4;
module.exports = hem;
// file: node_modules/hem-length/index.d.ts
declare function hem(waist: number, options?: hem.Options): number;
declare namespace hem {
  interface Options { extra?: number }
  const standard: number;
}
export = hem;
// file: index.ts
import hem from "hem-length";

const wide: hem.Options = { extra: 6 };
console.log(hem(80), hem(80, wide), hem.standard);`,
      compilerResult: `No errors.`,
      output: `84 86 4`,
      note: `The rule is short. If the JavaScript says module.exports = x, write export = x. If it says exports.default = x, write export default x. The declaration has to mirror the file, not your taste.`
    },
    {
      heading: `2.2 Relations between input and output`,
      level: `advanced`,
      paragraphs: [
        `The first draft of a description is usually a set of wide unions. It is correct and tiresome to use, because the caller has to check for cases that cannot happen with these arguments. Look for relations. Does a string in lead to a string out? Does an option change the result? Such rules can be expressed with overloads or a type parameter.`,
        `In the example, on is tied to an event map, so the name of the event decides the type of the payload. That is one type parameter and one interface, and every call with a wrong combination is rejected.`,
        `Know when to stop. A signature that takes ten minutes to read will not be read. When a rule has too many exceptions, a wide type and a clear comment serve users better.`
      ],
      analogy: `A cloakroom that says "you get something back" is telling the truth. One that says "coat ticket: your coat, umbrella ticket: your umbrella" is useful.`,
      wrongCode: `// file: loom.d.ts
export interface LoomEvents {
  rowDone: { row: number };
  threadBroken: { colour: string; row: number };
}
export declare class Loom {
  on<Name extends keyof LoomEvents>(name: Name, listener: (event: LoomEvents[Name]) => void): this;
  weave(rows: number): void;
}
// file: index.ts
import { Loom } from "./loom.js";

new Loom().on("rowDone", (event) => console.log(event.colour));`,
      compilerError: `index.ts(3,55): error TS2339: Property 'colour' does not exist on type '{ row: number; }'.`,
      code: `// file: loom.js
export class Loom {
  listeners = {};
  on(name, listener) {
    (this.listeners[name] ??= []).push(listener);
    return this;
  }
  weave(rows) {
    for (let row = 1; row <= rows; row++) {
      this.listeners.rowDone?.forEach((listener) => listener({ row }));
    }
  }
}
// file: loom.d.ts
export interface LoomEvents {
  rowDone: { row: number };
  threadBroken: { colour: string; row: number };
}
export declare class Loom {
  on<Name extends keyof LoomEvents>(name: Name, listener: (event: LoomEvents[Name]) => void): this;
  weave(rows: number): void;
}
// file: index.ts
import { Loom } from "./loom.js";

new Loom().on("rowDone", (event) => console.log("row", event.row)).weave(2);`,
      compilerResult: `No errors.`,
      output: `row 1
row 2`,
      note: `The field listeners exists in the JavaScript class and is missing in the declaration on purpose. What you leave out is private by omission. Users who find it with a debugger use it at their own risk.`
    }
  ]
};
