import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `1. The file tsc writes next to your code`,
  level: `beginner`,
  paragraphs: [
    `Set declaration to true and tsc produces two files from each source: the JavaScript, and a .d.ts with everything an importer may know. Bodies are gone. Values that were computed are replaced by their types. Things you did not export are missing, unless an exported signature mentions them.`,
    `Classes are the interesting case. In the output below, look at what happened to the parts marked private. Their names are still listed, without a type. The compiler has to record them, because a class with a private member is only compatible with itself, and because a subclass must not reuse the name. Real private fields with a hash are summed up in one line, #private.`,
    `The generated file is the best summary of your public surface that you can get. Reading it before each release takes two minutes and regularly turns up something that nobody meant to publish.`
  ],
  analogy: `The sheet on the back of a frozen meal. It lists contents, weight and how to heat it. The recipe stays in the factory, although the sheet must admit that there is a secret spice mix.`,
  tsconfig: `{
  "compilerOptions": {
    "strict": true,
    "declaration": true,
    "declarationMap": true,
    "outDir": "dist"
  }
}`,
  code: `interface Patch {
  colour: string;
  size: number;
}

export class Quilt {
  private patches: Patch[] = [];
  #cost = 0;

  constructor(readonly name: string, private readonly pricePerPatch = 2) {}

  add(colour: string, size: number) {
    this.patches.push({ colour, size });
    this.#cost += this.pricePerPatch;
    return this;
  }

  get summary() {
    return \`\${this.name}: \${this.patches.length} patches, cost \${this.#cost}\`;
  }
}

console.log(new Quilt("Harvest").add("ochre", 10).add("rust", 12).summary);`,
  compilerResult: `No errors.`,
  emittedJs: `// index.d.ts
export declare class Quilt {
    #private;
    readonly name: string;
    private readonly pricePerPatch;
    private patches;
    constructor(name: string, pricePerPatch?: number);
    add(colour: string, size: number): this;
    get summary(): string;
}`,
  output: `Harvest: 2 patches, cost 4`,
  note: `Patch does not appear in the output at all, since only the untyped mention of patches needed it. The method add returns this, a type that survives subclassing better than Quilt would.`,
  mistakes: [
    `Editing generated .d.ts files. The next build overwrites them. If the output is not what you want, change the source, usually by adding an annotation.`,
    `Publishing the package without the declarations, because the files list in package.json names only the .js files.`
  ],
  edgeCases: [
    `With declarationMap, "Go to definition" in an editor can jump to your .ts source instead of the .d.ts. This only works if you publish the sources as well.`
  ],
  subsections: [
    {
      heading: `1.1 Reading a declaration you have never seen`,
      level: `beginner`,
      paragraphs: [
        `A stranger's declaration file looks intimidating because it has no story, only facts. Read it in this order. First the exports at the bottom or marked with export: that is the menu. Then the options type of the function you need: the question marks tell you what you may leave out. Then the return type, and in particular whether undefined or a Promise is part of it. Skip the generics until you need them.`,
        `The example below holds a small package description and its use. Before you look at the code in index.ts, answer three questions from the declaration alone. Which argument is required? What comes back if no thread matches? May you change the result?`
      ],
      analogy: `Nobody reads a timetable from top to bottom. You look for your station, then your hour, and then for the small letter that says "not on Sundays".`,
      code: `// file: thread-box.js
const box = [
  { colour: "ochre", metres: 200 },
  { colour: "rust", metres: 35 },
];
export function findThread(colour, options = {}) {
  const { minMetres = 0 } = options;
  return box.find((thread) => thread.colour === colour && thread.metres >= minMetres);
}
// file: thread-box.d.ts
export interface Thread {
  readonly colour: string;
  readonly metres: number;
}
export interface FindOptions {
  /** Ignore spools shorter than this. Default: 0 */
  minMetres?: number;
}
export declare function findThread(colour: string, options?: FindOptions): Thread | undefined;
// file: index.ts
import { findThread } from "./thread-box.js";

console.log(findThread("ochre")?.metres);
console.log(findThread("rust", { minMetres: 50 })?.metres ?? "too short");`,
      compilerResult: `No errors.`,
      output: `200
too short`,
      note: `The comment with the default value is not decoration. A default cannot be expressed in a type, so the documentation comment is the only place where users can learn it.`
    },
    {
      heading: `1.2 Inferred types become promises`,
      level: `intermediate`,
      paragraphs: [
        `When you leave out a return type, tsc writes down what it inferred. For a small function that is convenient. For an exported one it means that your public contract is a by-product of the implementation. Rename a local field, and the contract changes. Nobody reviewed it, since no line in the source mentions it.`,
        `Compare the two functions in the output. The first promises an anonymous object with every detail of the implementation. The second promises a named type that you chose. Users can import that name, and error messages will mention it.`,
        `TypeScript 5.5 has an option called isolatedDeclarations that requires such annotations on exports, so that other tools can produce .d.ts files without a type checker. Not usable in this site's code, but the habit is worth having now.`
      ],
      analogy: `If you never write a job description, your job becomes whatever you happened to do last week. Then somebody relies on it.`,
      code: `const stock = new Map([["linen", 12], ["felt", 3]]);

export function measureLoose(fabric: string) {
  const metres = stock.get(fabric) ?? 0;
  return { fabric, metres, debugKeys: [...stock.keys()] };
}

export interface Measurement {
  fabric: string;
  metres: number;
}

export function measure(fabric: string): Measurement {
  return { fabric, metres: stock.get(fabric) ?? 0 };
}

console.log(measureLoose("felt").debugKeys.length, measure("felt").metres);`,
      compilerResult: `No errors.`,
      emittedJs: `// index.d.ts
export declare function measureLoose(fabric: string): {
    fabric: string;
    metres: number;
    debugKeys: string[];
};
export interface Measurement {
    fabric: string;
    metres: number;
}
export declare function measure(fabric: string): Measurement;`,
      output: `2 3`,
      note: `debugKeys was meant for one afternoon of debugging. Now it is part of the published type, and removing it is a breaking change.`
    }
  ]
};
