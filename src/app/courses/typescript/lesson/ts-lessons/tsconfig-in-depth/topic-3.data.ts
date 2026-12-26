import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `3. Describing the runtime: target, lib and module`,
  level: `intermediate`,
  paragraphs: [
    `Three options together describe one thing, the place where your code will run. The target says which syntax that place understands. The lib list says which built-in objects it has. The module setting says how it loads files. The compiler cannot look at your server or your visitor's browser, so these three lines are all it knows.`,
    `Leave lib out and it follows target, with the DOM included. That default suits a web page and nothing else. A web worker has no document. A command line tool has no window. If the DOM types are loaded anyway, code that touches them compiles, and fails where it runs.`,
    `Name the environment and the compiler takes your side. For a worker you write "lib": ["ES2022", "WebWorker"]. For Node you leave the DOM out and let @types/node supply console, fetch and the timers.`
  ],
  analogy: `Packing for a trip means knowing the destination. Tell the shop "somewhere warm" and you will come home with a snorkel you never needed and without a hat.`,
  tsconfig: `{
  "compilerOptions": {
    "target": "ES2022",
    "lib": ["ES2022", "WebWorker"],
    "module": "ES2022"
  }
}`,
  wrongCode: `export function showDepth(metres: number): void {
  document.title = \`\${metres} m\`;
}`,
  compilerError: `index.ts(2,3): error TS2584: Cannot find name 'document'. Do you need to change your target library? Try changing the 'lib' compiler option to include 'dom'.`,
  code: `interface DepthMessage {
  kind: "depth";
  metres: number;
}

function toMessage(readings: number[]): DepthMessage {
  return { kind: "depth", metres: Math.max(...readings) };
}

const message = toMessage([12.5, 31, 28.25]);
console.log(JSON.stringify(message));`,
  compilerResult: `No errors.`,
  output: `{"kind":"depth","metres":31}`,
  note: `The message of TS2584 suggests adding dom to lib. In a worker that advice is wrong. Read the suggestion as "you have asked for something this environment does not list".`,
  mistakes: [
    `Raising target because a method is missing from the types. Only lib is needed for that, and only after you have checked that the runtime has the method.`,
    `Loading DOM and WebWorker in one project. Use one config for the page and another for the worker.`
  ],
  edgeCases: [
    `The .mts and .cts extensions override everything else. A .mts file always becomes an ES module in .mjs, a .cts file always becomes CommonJS in .cjs.`
  ],
  subsections: [
    {
      heading: `3.1 What a low target costs`,
      level: `intermediate`,
      paragraphs: [
        `When target is older than your syntax, tsc rewrites it. Sometimes this is a small change, sometimes it needs a helper function, which is printed at the top of each output file that uses it. The await keyword at target ES2015 is a good example. Look at the emitted code below and find your own three lines.`,
        `With "importHelpers": true, tsc imports these helpers from the tslib package instead of repeating them. That pays off in projects with hundreds of files and an old target. If tslib is not installed, you get TS2354. With a target of ES2022 and ordinary code there is hardly anything left to share.`
      ],
      analogy: `Sending a modern form to an office that owns only a typewriter. It can be done, with a sheet of instructions stapled to each page. Printing the instructions once and referring to them saves a lot of paper.`,
      code: `async function readBuoy(id: string): Promise<string> {
  const height = await Promise.resolve(1.4);
  return \`\${id}: \${height} m\`;
}

readBuoy("north").then((line) => console.log(line));`,
      compilerResult: `No errors.`,
      emittedJs: `var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
function readBuoy(id) {
    return __awaiter(this, void 0, void 0, function* () {
        const height = yield Promise.resolve(1.4);
        return \`\${id}: \${height} m\`;
    });
}
readBuoy("north").then((line) => console.log(line));`,
      output: `north: 1.4 m`,
      note: `Node 20 supports everything in ES2022. For a server you control, a lower target only makes stack traces harder to read.`
    },
    {
      heading: `3.2 Pairs of module and moduleResolution`,
      level: `intermediate`,
      paragraphs: [
        `The module option shapes the output, moduleResolution decides how an import string is turned into a file. Not every pair makes sense. Two of them cover most projects: NodeNext with NodeNext when Node runs the files, and ESNext with bundler when a tool such as Vite or esbuild puts them together.`,
        `If you set module to NodeNext, you can leave moduleResolution out, because it is derived. Combining bundler with commonjs output is refused outright, as you can see below. Other odd pairs are accepted by 5.0.4 without comment, which does not make them a good idea.`,
        `With NodeNext, one project can hold both module systems. In the example a .cts file sits next to an ES module that imports it by its future name, limits.cjs.`
      ],
      analogy: `A railway has a track width and trains have an axle width. Both numbers can be fine on their own, and the train still falls between the rails.`,
      wrongCode: `export const lockWidth = 5.2;`,
      compilerError: `error TS5095: Option 'bundler' can only be used when 'module' is set to 'es2015' or later.`,
      code: `// file: limits.cts
export const maxDraught = 1.8;
export const maxLength = 24;
// file: index.ts
import { maxDraught, maxLength } from "./limits.cjs";

function mayPass(draught: number, length: number): string {
  return draught <= maxDraught && length <= maxLength ? "pass" : "turn back";
}

console.log(mayPass(1.2, 18));
console.log(mayPass(2.1, 18));`,
      compilerResult: `No errors.`,
      output: `pass
turn back`,
      note: `The error for the wrong pair has no file and no line, since the config is at fault. An error without a position nearly always means "look at your options".`
    }
  ]
};
