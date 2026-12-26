import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `5. Controlling what is written to disk`,
  level: `advanced`,
  paragraphs: [
    `Emit options never change what counts as a type error. They decide which files appear and what is in them. Beyond outDir and declaration there is a second row of options that is worth knowing.`,
    `removeComments strips comments, with one exception: a comment starting with /*! stays, by convention the place for licences. noEmitOnError stops tsc from writing anything while there are errors, so a deploy script cannot pick up broken output. newLine fixes the line ending, handy when Windows and Linux machines build the same repository. sourceRoot, inlineSourceMap and inlineSources adjust where a debugger finds the original text.`
  ],
  analogy: `A photographer hands over the finished prints. Whether you also get the negatives, the contact sheet and the notes on the back is a matter of the order form, and none of it changes the picture.`,
  code: `/*! Pier Tools, MIT licence */

// Fenders are counted per metre of quay.
export function fendersFor(metres: number): number {
  // one spare at each end
  return Math.ceil(metres / 4) + 2;
}

console.log(fendersFor(30));`,
  compilerResult: `No errors.`,
  emittedJs: `/*! Pier Tools, MIT licence */
export function fendersFor(metres) {
    return Math.ceil(metres / 4) + 2;
}
console.log(fendersFor(30));`,
  output: `10`,
  note: `With declaration on, removeComments also strips the documentation comments from the .d.ts files. Library users then see no help text in their editor. Leave it off for packages and let a minifier shrink the JavaScript.`,
  mistakes: [
    `Expecting a smaller bundle from removeComments when a bundler with a minifier runs afterwards. It has nothing left to gain.`,
    `Committing the output folder because somebody once needed it. Build it in CI, from sources.`
  ],
  edgeCases: [
    `Without noEmitOnError, tsc writes output and exits with code 2 when there are type errors. With it, nothing is written and the code is 1.`
  ],
  subsections: [
    {
      heading: `5.1 Checking and writing as separate jobs`,
      level: `intermediate`,
      paragraphs: [
        `Bundlers and tools such as esbuild or swc remove types on their own, one file at a time and without checking anything. In such a project tsc has a single task, checking, so you set noEmit. The bundler produces the JavaScript.`,
        `A library may use both: a fast tool writes the .js, and tsc writes only the declarations with emitDeclarationOnly. That option is useless without declaration, and the compiler says so. Set isolatedModules in these projects. It reports the few constructs that a tool cannot translate when it sees just one file.`
      ],
      analogy: `One person proofreads the menu, another prints it. They can work at the same time, as long as nobody mistakes "it was printed" for "it was read".`,
      tsconfig: `{
  "compilerOptions": {
    "strict": true,
    "declaration": true,
    "emitDeclarationOnly": true,
    "isolatedModules": true,
    "outDir": "types"
  }
}`,
      wrongCode: `export const berths = 16;`,
      compilerError: `error TS5069: Option 'emitDeclarationOnly' cannot be specified without specifying option 'declaration' or option 'composite'.`,
      code: `interface Tool {
  name: string;
  checksTypes: boolean;
  writesJs: boolean;
}

const pipeline: Tool[] = [
  { name: "tsc with noEmit", checksTypes: true, writesJs: false },
  { name: "file-by-file tool", checksTypes: false, writesJs: true },
];

const checked = pipeline.some((tool) => tool.checksTypes);
const written = pipeline.some((tool) => tool.writesJs);
console.log(checked && written ? "complete pipeline" : "something is missing");`,
      compilerResult: `No errors.`,
      output: `complete pipeline`,
      note: `If a type error reaches production in a project with a bundler, look at the CI script first. Very often the step that runs tsc is missing, and nobody noticed because the bundle was built.`
    },
    {
      heading: `5.2 Reading a source map by hand`,
      level: `advanced`,
      paragraphs: [
        `A source map is JSON. Its sources list names the original files, and its mappings string connects positions. Lines of the output are separated by semicolons, segments within a line by commas. Each segment is a handful of numbers written in a base64 variant called VLQ: output column, source index, source line, source column. All of them are differences to the previous segment.`,
        `You will never write one. Decoding a single segment takes the mystery out of it though, and it explains why a map is useless when a later build step rewrites the code without passing the map along.`
      ],
      analogy: `Directions given as "three doors further, then one floor down" are short and exact, as long as you start where the author started. Skip one step and every later one is off.`,
      code: `const digits = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";

function decodeSegment(segment: string): number[] {
  const numbers: number[] = [];
  let value = 0;
  let shift = 0;
  for (const letter of segment) {
    const digit = digits.indexOf(letter);
    value += (digit & 31) << shift;
    if (digit & 32) {
      shift += 5;
    } else {
      numbers.push(value & 1 ? -(value >> 1) : value >> 1);
      value = 0;
      shift = 0;
    }
  }
  return numbers;
}

console.log("AAEA ->", decodeSegment("AAEA"));
console.log("gBAAgB ->", decodeSegment("gBAAgB"));`,
      compilerResult: `No errors.`,
      output: `AAEA -> [ 0, 0, 2, 0 ]
gBAAgB -> [ 16, 0, 0, 16 ]`,
      note: `The first result reads: column 0 of the output, same file, two lines further down in the source, column unchanged. Two lines were skipped, which is what happens when an interface or a comment has been removed above.`
    }
  ]
};
