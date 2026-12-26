import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `5. Interop, bundles and a rule for choosing`,
  level: `advanced`,
  paragraphs: [
    `In code that stays ES modules, the star costs nothing at runtime. The difference shows when CommonJS is involved and when a bundler tries to remove unused code.`,
    `For CommonJS output without interop, import * as x becomes a plain require. With esModuleInterop, tsc adds a helper that builds a new object with the properties of the module plus a default. Hence the rule that a namespace is never callable: at runtime it is that new object, not the function the package exported.`,
    `Bundlers handle namespace imports better than their reputation. When you write ns.name with a fixed name, the tool sees exactly which exports are used. When you pass the whole namespace to a function, index it with a variable or loop over it, it has to keep everything.`
  ],
  analogy: `You order a catalogue and buy page 12. The shop can pack page 12. If you say "send me the page I will think of tomorrow", they have to send the catalogue.`,
  tsconfig: `{
  "compilerOptions": {
    "module": "commonjs",
    "target": "ES2022",
    "strict": true
  }
}`,
  code: `// file: ferry.ts
export const seats = 180;
export const freeSeats = (sold: number): number => seats - sold;
// file: index.ts
import * as ferry from "./ferry.js";

console.log(ferry.seats);
console.log(ferry.freeSeats(150));`,
  compilerResult: `No errors.`,
  emittedJs: `"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const ferry = require("./ferry.js");
console.log(ferry.seats);
console.log(ferry.freeSeats(150));`,
  output: `180
30`,
  note: `In this output the namespace is simply the exports object of ferry.js. The strict properties of a real module namespace, such as sorted keys, do not apply to CommonJS.`,
  mistakes: [
    `Avoiding import * for bundle size without looking at how the namespace is used. Fixed member access is fine in current bundlers.`,
    `Passing a namespace of a large library around as a parameter. This is the case in which nothing can be removed.`
  ],
  edgeCases: [
    `Some libraries publish one CommonJS file. Then neither named nor namespace imports help, since tools rarely remove code from such a file.`
  ],
  subsections: [
    {
      heading: `5.1 A namespace cannot be called`,
      level: `intermediate`,
      paragraphs: [
        `Older tutorials show import * as assert followed by assert(...). This worked with the old interop rules, where the star handed you module.exports itself. Under current rules it is an error, and it would also fail in node.`,
        `The repair is a default import. For classes the message differs a little, TS2351 with "not constructable", and the cause is the same.`
      ],
      analogy: `The folder that contains the recipe cannot be baked. Take out the recipe.`,
      wrongCode: `import * as assert from "node:assert";

assert(2 + 2 === 4, "arithmetic still works");`,
      compilerError: `index.ts(3,1): error TS2349: This expression is not callable.
  Type 'typeof assert' has no call signatures.`,
      code: `import assert from "node:assert";
import * as assertParts from "node:assert";

assert(2 + 2 === 4, "arithmetic still works");

try {
  assertParts.equal("tea", "coffee", "wrong cup served");
} catch (error) {
  console.log(error instanceof Error ? error.message : "failed");
}
console.log(typeof assertParts.default);`,
      compilerResult: `No errors.`,
      output: `wrong cup served
function`,
      note: `If you see "has no call signatures" on something that is clearly a function in the documentation, check for a star in the import line first.`
    },
    {
      heading: `5.2 Namespace, named or default`,
      level: `intermediate`,
      paragraphs: [
        `A simple rule serves most teams. Use named imports by default. Use a namespace import when the module is a family of functions with short or common names, when you call many of them, or when you need the module as an object. Use a default import where the package has one main export.`,
        `And decide per module, not per file. If half the project writes import * as money and the other half picks single names, search becomes harder for no gain.`
      ],
      analogy: `For one screw you take a screwdriver out of the drawer. For a day of repairs you carry the whole box. Nobody needs a law about it, but the same person should not do both on the same screw.`,
      code: `// file: money.ts
export const add = (a: number, b: number): number => a + b;
export const percent = (cents: number, rate: number): number => Math.round((cents * rate) / 100);
export const show = (cents: number): string => \`\${(cents / 100).toFixed(2)} EUR\`;
// file: greeting.ts
export function greetCustomer(name: string): string {
  return \`Thank you, \${name}\`;
}
// file: index.ts
import * as money from "./money.js";
import { greetCustomer } from "./greeting.js";

const net = 8500;
const total = money.add(net, money.percent(net, 21));
console.log(money.show(total));
console.log(greetCustomer("Noor"));`,
      compilerResult: `No errors.`,
      output: `102.85 EUR
Thank you, Noor`,
      note: `add and percent would say little on their own. greetCustomer is clear without a prefix. The export names decide which form reads better.`
    }
  ]
};
