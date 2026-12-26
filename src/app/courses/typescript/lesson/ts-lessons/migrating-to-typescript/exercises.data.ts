import { TypeScriptExercise } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptExercise[] = [
  {
    title: `Describe a function with comments`,
    task: `Take the JavaScript function insoleFor(size, options), which returns a text such as "42 cork" and uses the material felt if options or its material is missing. Write it in a .js file with @ts-check and complete JSDoc, so that a TypeScript caller gets an error for a size given as text. Print two results.`,
    hint: `The options type can be written directly in the braces: {{ material?: string }}. Square brackets make the parameter itself optional.`,
    solution: `// file: insole.js
// @ts-check
/**
 * @param {number} size
 * @param {{ material?: string }} [options]
 * @returns {string}
 */
export function insoleFor(size, options = {}) {
  return \`\${size} \${options.material ?? "felt"}\`;
}
// file: index.ts
import { insoleFor } from "./insole.js";

console.log(insoleFor(42, { material: "cork" }));
console.log(insoleFor(37));
// @ts-expect-error the size must be a number
const wrongCall = () => insoleFor("37");
console.log(typeof wrongCall);`,
    expectedOutput: `42 cork
37 felt
function`
  },
  {
    title: `Convert a constructor function`,
    task: `In the old code, Locker(code) sets this.code and this.items = [], prototype.put adds an item and returns the number of items, and Locker.count counts how many lockers were created. Rewrite it as a typed class with the same behaviour and show it with two lockers.`,
    hint: `A property on the function becomes a static member. An empty array needs a type annotation.`,
    solution: `class Locker {
  static count = 0;
  readonly items: string[] = [];

  constructor(readonly code: string) {
    Locker.count++;
  }

  put(item: string): number {
    this.items.push(item);
    return this.items.length;
  }
}

const left = new Locker("L1");
const right = new Locker("R1");
left.put("brush");
console.log(left.put("cloth"), right.items.length, Locker.count);`,
    expectedOutput: `2 0 2`
  },
  {
    title: `Report the state of the migration`,
    task: `Write progress(files), where each file has a path, a number of lines and its text. Return the share of TypeScript in percent of the lines, the number of @ts-expect-error comments and the number of files with @ts-nocheck. Round the percentage and print the result as one line.`,
    hint: `Count lines and not files, because the big ones usually come last. A regular expression with the g flag and match gives you the number of comments in a text.`,
    solution: `interface TrackedFile {
  path: string;
  lines: number;
  text: string;
}

function progress(files: TrackedFile[]): string {
  const sum = (list: TrackedFile[]) => list.reduce((total, file) => total + file.lines, 0);
  const share = Math.round((sum(files.filter((file) => file.path.endsWith(".ts"))) / sum(files)) * 100);
  const expected = files.flatMap((file) => file.text.match(/@ts-expect-error/g) ?? []).length;
  const unchecked = files.filter((file) => file.text.startsWith("// @ts-nocheck")).length;
  return \`\${share}% TypeScript, \${expected} expected errors, \${unchecked} unchecked files\`;
}

console.log(progress([
  { path: "src/dates.ts", lines: 60, text: "export const day = 1;" },
  { path: "src/prices.ts", lines: 90, text: "// @ts-expect-error old API\\n// @ts-expect-error same" },
  { path: "src/orders.js", lines: 310, text: "// @ts-nocheck\\nmodule.exports = {};" },
]));`,
    expectedOutput: `33% TypeScript, 2 expected errors, 1 unchecked files`
  }
];
