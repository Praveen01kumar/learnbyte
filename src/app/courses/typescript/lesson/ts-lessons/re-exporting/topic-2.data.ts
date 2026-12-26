import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `2. Barrel files: one door for a folder`,
  level: `beginner`,
  paragraphs: [
    `A barrel is a file, usually index.ts, that consists of re-exports. Everything the folder wants to share goes through it. Files outside import from the barrel, files inside stay free to change.`,
    `The value of a barrel is not the shorter path. It is the line between public and internal. A folder without one offers every file to everybody, and after a year somebody depends on your helper for helpers. With a barrel you can say: what is listed here is supported, the rest is ours.`,
    `TypeScript does not enforce the line for ordinary folders. Nothing stops an import from ./billing/internal/rounding.js. Teams back the convention with a lint rule. For published packages the exports field in package.json does enforce it.`
  ],
  analogy: `A company has a reception. Visitors who walk straight into the workshop find their man faster, until the day the workshop moves.`,
  diagram: `app.ts ---> billing/index.ts ---> billing/invoice.ts
                    |
                    +-----------> billing/tax.ts
                                  billing/rounding.ts   (not listed: internal)`,
  wrongCode: `// file: billing/rounding.ts
export const roundCents = (amount: number): number => Math.round(amount);
// file: billing/invoice.ts
import { roundCents } from "./rounding.js";
export const withTax = (cents: number): number => roundCents(cents * 1.21);
// file: billing/index.ts
export { withTax } from "./invoice.js";
// file: index.ts
import { withTax, roundCents } from "./billing/index.js";
console.log(withTax(999), roundCents(1.5));`,
  compilerError: `index.ts(1,19): error TS2305: Module '"./billing/index.js"' has no exported member 'roundCents'.`,
  code: `// file: billing/rounding.ts
export const roundCents = (amount: number): number => Math.round(amount);
// file: billing/invoice.ts
import { roundCents } from "./rounding.js";
export const withTax = (cents: number): number => roundCents(cents * 1.21);
// file: billing/terms.ts
export const paymentDays = 30;
// file: billing/index.ts
export { withTax } from "./invoice.js";
export { paymentDays } from "./terms.js";
// file: index.ts
import { withTax, paymentDays } from "./billing/index.js";

console.log(\`\${withTax(999)} cents, due in \${paymentDays} days\`);`,
  compilerResult: `No errors.`,
  output: `1209 cents, due in 30 days`,
  note: `Write the names out in a barrel that matters. The file then reads like a table of contents, and a review shows every change to the public side.`,
  mistakes: [
    `Putting a barrel into every folder, including those with two files that nobody outside uses.`,
    `Adding logic to a barrel. As soon as it does more than list, people have to read it to understand it.`
  ],
  edgeCases: [
    `A barrel in the root of an application that re-exports everything has no meaning as a boundary. It only makes everything depend on everything.`
  ],
  subsections: [
    {
      heading: `2.1 Folder imports need the file name`,
      level: `beginner`,
      paragraphs: [
        `Many projects write from "./billing" and expect index.ts to be found. That is a feature of CommonJS and of bundlers. Under NodeNext the rules of ES modules in Node apply, and there you must name the file: ./billing/index.js.`,
        `With moduleResolution set to bundler the short form is accepted, since the bundler takes care of it. Choose according to what loads the code.`
      ],
      analogy: `"I live in Mill Street" is enough for a neighbour who knows you. The navigation system wants the house number.`,
      wrongCode: `// file: lights/index.ts
export const dim = (percent: number): string => \`lights at \${percent}%\`;
// file: index.ts
import { dim } from "./lights";
console.log(dim(40));`,
      compilerError: `index.ts(1,21): error TS2834: Relative import paths need explicit file extensions in EcmaScript imports when '--moduleResolution' is 'node16' or 'nodenext'. Consider adding an extension to the import path.`,
      code: `// file: lights/index.ts
export { dim } from "./dimmer.js";
// file: lights/dimmer.ts
export const dim = (percent: number): string => \`lights at \${percent}%\`;
// file: index.ts
import { dim } from "./lights/index.js";

console.log(dim(40));`,
      compilerResult: `No errors.`,
      output: `lights at 40%`,
      note: `TS2834 is the variant of the extension error without a suggestion, since the compiler does not guess that you meant a folder.`
    },
    {
      heading: `2.2 Moving files behind the barrel`,
      level: `intermediate`,
      paragraphs: [
        `Here is the payoff. The barrel decides which file a name comes from, and callers never know. You can split a file, merge two, or rename a function internally and keep the published name with as.`,
        `In the example, the search function was rewritten in a new file. The caller's import line is the same as before the change.`
      ],
      analogy: `The post office can move its sorting centre to another town. Your letterbox stays on the corner.`,
      code: `// file: search/linear.ts
export function findLinear(words: readonly string[], wanted: string): number {
  return words.indexOf(wanted);
}
// file: search/binary.ts
export function findSorted(words: readonly string[], wanted: string): number {
  let low = 0;
  let high = words.length - 1;
  while (low <= high) {
    const middle = (low + high) >> 1;
    const word = words[middle];
    if (word === wanted) return middle;
    if (word < wanted) low = middle + 1;
    else high = middle - 1;
  }
  return -1;
}
// file: search/index.ts
export { findSorted as find } from "./binary.js";
// file: index.ts
import { find } from "./search/index.js";

const rivers = ["Danube", "Elbe", "Loire", "Tagus"];
console.log(find(rivers, "Loire"), find(rivers, "Rhine"));`,
      compilerResult: `No errors.`,
      output: `2 -1`,
      note: `Keep the contract the same, not only the signature. The new version needs sorted input, and that is the kind of change no type reveals.`
    }
  ]
};
