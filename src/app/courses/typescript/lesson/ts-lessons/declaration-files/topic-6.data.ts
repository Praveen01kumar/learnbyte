import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `6. Testing and releasing declarations`,
  level: `advanced`,
  paragraphs: [
    `Unit tests run the JavaScript. They say nothing about the .d.ts, which can be wrong while every test passes. So you need a second kind of test: a small consumer file that uses the package like a user would, compiled with tsc and noEmit. If a type changes by accident, this file stops compiling.`,
    `Lines that must be rejected are as important as lines that must work. Put @ts-expect-error above them. If the declaration becomes too loose one day, the comment itself turns into an error, because there is nothing left to suppress.`,
    `Compile the consumer against the packed result, not against your source folder. The command npm pack creates the archive that would be published. Install it in an empty folder and run tsc there, once with nodenext and once with bundler. This finds missing files and broken export maps in one go.`
  ],
  analogy: `A key cutter tries the new key in the lock before he hands it over. He also checks that it does not open the neighbour's door.`,
  shell: `npm run build
npm pack
cd ../consumer-check
npm install ../ribbon-kit/ribbon-kit-1.2.0.tgz
npx tsc --noEmit --module nodenext index.ts
npx tsc --noEmit --module esnext --moduleResolution bundler index.ts`,
  code: `// file: ribbon.js
export function ribbon(colour, metres = 1) {
  return { colour, metres, price: metres * 2 };
}
// file: ribbon.d.ts
export type RibbonColour = "gold" | "silver";
export interface Ribbon {
  colour: RibbonColour;
  metres: number;
  price: number;
}
export declare function ribbon(colour: RibbonColour, metres?: number): Ribbon;
// file: index.ts
import { ribbon, type Ribbon } from "./ribbon.js";

const short: Ribbon = ribbon("gold");
const long: number = ribbon("silver", 3).price;

// @ts-expect-error unknown colours must be rejected
ribbon("mud");
// @ts-expect-error the length is a number
ribbon("gold", "3");

console.log(short.metres, long, "consumer check passed");`,
  compilerResult: `No errors.`,
  output: `1 6 consumer check passed`,
  note: `Run the consumer check with skipLibCheck set to false. Otherwise errors inside your own declaration files are hidden from you, while users with a stricter setup will see them.`,
  mistakes: [
    `Testing types only through your own source imports. The package.json is then never involved, and that is where most publishing mistakes are.`,
    `Using the newest syntax in public declarations without a thought for users. A type parameter with const, for example, cannot be parsed by TypeScript 4.9.`
  ],
  edgeCases: [
    `State the oldest TypeScript version you support and run the consumer check with it in CI as well. Installing two compiler versions side by side takes one line with npm aliases.`
  ],
  subsections: [
    {
      heading: `6.1 Comparing the declaration with the module`,
      level: `advanced`,
      paragraphs: [
        `For a hand-written declaration there is a cheap extra test. The names that the .d.ts declares and the names that the module exports must be the same set. A script can compare them, and it finds the function somebody added to the .js file last month without telling the .d.ts.`,
        `The version below reads the declaration as text and searches for export declare. This is enough for a tidy file in one style. It does not see whether the types are correct, only whether something is missing or invented.`
      ],
      analogy: `Before a tour bus leaves, the guide counts heads and compares the number with the list. It does not prove that everyone is happy. It does prove that nobody is still in the gift shop.`,
      code: `// file: buttons.js
export const holes = 4;
export function button(size) { return \`\${size} mm\`; }
export function snap() { return "click"; }
// file: buttons.d.ts
export declare const holes: number;
export declare function button(size: number): string;
export declare function zipper(): string;
// file: index.ts
import { readFileSync } from "node:fs";
import * as actual from "./buttons.js";

const text = readFileSync("buttons.d.ts", "utf8");
const pattern = /^export declare (?:const|function|class) (\\w+)/gm;
const declared = new Set(Array.from(text.matchAll(pattern), (match) => match[1] ?? ""));
const exported = new Set(Object.keys(actual));

console.log("undocumented:", [...exported].filter((name) => !declared.has(name)));
console.log("invented:", [...declared].filter((name) => !exported.has(name)));`,
      compilerResult: `No errors.`,
      output: `undocumented: [ 'snap' ]
invented: [ 'zipper' ]`,
      note: `Calling zipper would compile and fail with a TypeError. That is the more harmful of the two findings, because users trust it.`
    },
    {
      heading: `6.2 What goes into the published package`,
      level: `intermediate`,
      paragraphs: [
        `Three details decide whether the types arrive. The files list in package.json has to cover the folder with the .d.ts files. Packages whose types appear in your public declarations have to be in dependencies, not in devDependencies, and that includes @types packages. And a peer dependency is right for anything of which the user should have exactly one copy, such as a framework.`,
        `If the library is not yours, or its owner does not want types in it, the declarations can go to DefinitelyTyped, the repository behind the @types scope. You submit a folder with the .d.ts, a test file and some metadata, and after review it is published as @types/name. A scoped package such as @loom/core becomes @types/loom__core. If the library is yours, bundle the types. Two packages that must be kept in step will drift apart.`
      ],
      analogy: `A flat-pack shelf. The manual can be perfect, but it has to be in the box, and it should not begin with "take the screws from your other shelf".`,
      code: `interface Manifest {
  files: string[];
  dependencies: Record<string, string>;
  devDependencies: Record<string, string>;
}

function missingForUsers(manifest: Manifest, declaration: string): string[] {
  const imports = Array.from(declaration.matchAll(/from "([^".][^"]*)"/g), (match) => match[1] ?? "");
  return imports.filter((name) =>
    !(name in manifest.dependencies) && !(\`@types/\${name}\` in manifest.dependencies));
}

const manifest: Manifest = {
  files: ["dist"],
  dependencies: { "yarn-weight": "^2.0.0" },
  devDependencies: { "@types/stitch-math": "^1.0.0" },
};
const publicTypes = \`
import { Weight } from "yarn-weight";
import { Curve } from "stitch-math";
import { local } from "./local.js";
export declare function plan(weight: Weight): Curve;\`;

console.log("users would miss:", missingForUsers(manifest, publicTypes));`,
      compilerResult: `No errors.`,
      output: `users would miss: [ 'stitch-math' ]`,
      note: `npm pack --dry-run prints the list of files that would be published. Look for .d.ts in it before every first release.`
    }
  ]
};
