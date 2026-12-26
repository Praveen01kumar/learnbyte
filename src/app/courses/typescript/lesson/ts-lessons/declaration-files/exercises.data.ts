import { TypeScriptExercise } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptExercise[] = [
  {
    title: `Describe a counter module`,
    task: `The file rows.js exports a function countRows(text, options), which counts lines and leaves out empty ones when options.skipEmpty is true, and a constant separator. Write rows.d.ts with a named options type, then use both exports from index.ts.`,
    hint: `A constant needs export declare const with a type. The options parameter and its property are both optional.`,
    solution: `// file: rows.js
export const separator = "\\n";
export function countRows(text, options = {}) {
  const rows = text.split(separator);
  return options.skipEmpty ? rows.filter((row) => row !== "").length : rows.length;
}
// file: rows.d.ts
export interface CountOptions {
  /** Leave out empty rows. Default: false */
  skipEmpty?: boolean;
}
export declare const separator: string;
export declare function countRows(text: string, options?: CountOptions): number;
// file: index.ts
import { countRows, separator, type CountOptions } from "./rows.js";

const pattern = ["knit", "", "purl"].join(separator);
const strict: CountOptions = { skipEmpty: true };
console.log(countRows(pattern), countRows(pattern, strict));`,
    expectedOutput: `3 2`
  },
  {
    title: `Close the leak`,
    task: `A function openBasket returns an object literal with a public method count and a helper array named _items. The array shows up in the .d.ts. Change the function so that the declaration mentions only count and add, without changing the behaviour, and print the count after two additions.`,
    hint: `Declare an exported interface with the two methods and use it as the return type.`,
    solution: `export interface Basket {
  add(item: string): void;
  count(): number;
}

export function openBasket(): Basket {
  const items: string[] = [];
  return {
    add: (item) => void items.push(item),
    count: () => items.length,
  };
}

const basket = openBasket();
basket.add("wool");
basket.add("needles");
console.log(basket.count());`,
    expectedOutput: `2`
  },
  {
    title: `Safe or breaking?`,
    task: `Model type changes as data. Each change has a direction, "input" or "output", and an effect, "accepts more", "accepts less", "adds property", "adds union member" or "removes property". Write release(change) which returns "minor" or "major" according to the rules of this lesson and print the result for five changes.`,
    hint: `For inputs only "accepts more" is safe. For outputs only "adds property" is safe.`,
    solution: `type Change =
  | { direction: "input"; effect: "accepts more" | "accepts less" }
  | { direction: "output"; effect: "adds property" | "adds union member" | "removes property" };

function release(change: Change): "minor" | "major" {
  if (change.direction === "input") {
    return change.effect === "accepts more" ? "minor" : "major";
  }
  return change.effect === "adds property" ? "minor" : "major";
}

const changes: Change[] = [
  { direction: "input", effect: "accepts more" },
  { direction: "input", effect: "accepts less" },
  { direction: "output", effect: "adds property" },
  { direction: "output", effect: "adds union member" },
  { direction: "output", effect: "removes property" },
];
for (const change of changes) {
  console.log(\`\${change.direction}, \${change.effect}: \${release(change)}\`);
}`,
    expectedOutput: `input, accepts more: minor
input, accepts less: major
output, adds property: minor
output, adds union member: major
output, removes property: major`
  }
];
