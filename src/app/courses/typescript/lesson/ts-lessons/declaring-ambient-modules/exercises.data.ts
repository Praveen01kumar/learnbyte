import { TypeScriptExercise } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptExercise[] = [
  {
    title: `Describe an untyped package`,
    task: `The package dice-kit exports roll(sides, seed), which returns a number, and a constant maxSides. Write the ambient module and print the result of roll(6, 10) and the constant. A JavaScript implementation is part of the solution, so that it runs.`,
    hint: `The .d.ts must not contain an import at the top. Write the exports as signatures without bodies.`,
    solution: `// file: node_modules/dice-kit/package.json
{ "name": "dice-kit", "version": "1.0.0", "type": "module", "main": "index.js" }
// file: node_modules/dice-kit/index.js
export const maxSides = 20;
export const roll = (sides, seed) => (seed * 7) % Math.min(sides, maxSides) + 1;
// file: types/dice-kit.d.ts
declare module "dice-kit" {
  export const maxSides: number;
  export function roll(sides: number, seed: number): number;
}
// file: index.ts
import { maxSides, roll } from "dice-kit";

console.log(roll(6, 10), maxSides);`,
    expectedOutput: `5 20`
  },
  {
    title: `A pattern with an exception`,
    task: `The package phrase-pack offers one file per language, each with a default export of type string, and a file index-size whose default export is a number. Write the declarations with a wildcard and an exact name, then print the Danish phrase in capitals and the size plus one.`,
    hint: `The exact name takes precedence, whatever the order in the file.`,
    solution: `// file: node_modules/phrase-pack/package.json
{ "name": "phrase-pack", "version": "1.0.0", "type": "module", "exports": { "./*": "./*.js" } }
// file: node_modules/phrase-pack/da.js
export default "god morgen";
// file: node_modules/phrase-pack/index-size.js
export default 12;
// file: types/phrase-pack.d.ts
declare module "phrase-pack/*" {
  const phrase: string;
  export default phrase;
}
declare module "phrase-pack/index-size" {
  const size: number;
  export default size;
}
// file: index.ts
import danish from "phrase-pack/da";
import size from "phrase-pack/index-size";

console.log(danish.toUpperCase());
console.log(size + 1);`,
    expectedOutput: `GOD MORGEN
13`
  },
  {
    title: `Extend a registry from a second file`,
    task: `Create a module commands.ts with an empty interface CommandMap and a function run(name, argument) that is generic over its keys and returns a text. In volume.ts, add the command setVolume with a numeric argument. Call it from index.ts.`,
    hint: `The function needs a constraint with keyof, and its body can convert the argument with String.`,
    solution: `// file: commands.ts
export interface CommandMap {}

export function run<Name extends keyof CommandMap>(name: Name, argument: CommandMap[Name]): string {
  return \`\${String(name)}(\${String(argument)})\`;
}
// file: volume.ts
import "./commands.js";

declare module "./commands.js" {
  interface CommandMap {
    setVolume: number;
  }
}
export const quiet = 2;
// file: index.ts
import { run } from "./commands.js";
import { quiet } from "./volume.js";

console.log(run("setVolume", quiet));`,
    expectedOutput: `setVolume(2)`
  }
];
