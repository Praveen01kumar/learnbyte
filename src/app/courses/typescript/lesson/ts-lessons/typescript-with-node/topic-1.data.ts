import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `1. Preparing a project for Node 20`,
  level: `beginner`,
  paragraphs: [
    `TypeScript itself has no idea what Node is. The compiler ships with the types of the language and of the browser. Everything under node: (files, processes, sockets) is described in a separate package named @types/node. Install it as a development dependency next to typescript, and the imports get their types.`,
    `Three settings matter more than the rest. target decides which syntax is left alone, and Node 20 runs ES2022 without help. module set to NodeNext makes tsc follow Node's own rules for deciding between ES modules and CommonJS. lib without DOM removes the browser: if you leave lib out, names such as document and localStorage compile happily in a program that will never have them.`,
    `On disk, keep source and output apart. Everything you write lives in src, everything tsc writes lives in dist, and dist never goes into version control. The other options get their explanation in tsconfig in depth.`
  ],
  analogy: `A theatre company on tour checks the socket type of the country before it packs the lamps. The lamps are fine either way, but only one of the plugs fits the wall.`,
  tsconfig: `{
  "compilerOptions": {
    "target": "ES2022",
    "lib": ["ES2022"],
    "module": "NodeNext",
    "types": ["node"],
    "rootDir": "src",
    "outDir": "dist",
    "strict": true,
    "sourceMap": true
  },
  "include": ["src"]
}`,
  shell: `npm install --save-dev typescript @types/node@20
npx tsc --noEmit
npx tsc
node dist/main.js`,
  wrongCode: `import { join } from "node:path";

const hall = localStorage.getItem("hall") ?? "main";
console.log(join("halls", hall));`,
  compilerError: `index.ts(3,14): error TS2304: Cannot find name 'localStorage'.`,
  code: `import { basename, extname } from "node:path";
import { inspect } from "node:util";

const recordings = ["saturn-rings.flac", "comet.ogg", "liner-notes.txt"];
const audio = new Set([".flac", ".ogg"]);

const playlist = recordings
  .filter((file) => audio.has(extname(file)))
  .map((file) => basename(file, extname(file)));

console.log(inspect(playlist));`,
  compilerResult: `No errors.`,
  output: `[ 'saturn-rings', 'comet' ]`,
  note: `Write the node: prefix on built-in modules. It makes clear that node:path is part of the platform, and nobody can shadow it with an npm package of the same name.`,
  mistakes: [
    `Leaving lib at its default in a server project. The browser types stay in scope and hide real mistakes.`,
    `Installing the newest @types/node whatever version you run. The next section shows what goes wrong.`
  ],
  edgeCases: [
    `fetch, URL and AbortController exist in Node 20 as well. With lib set to ES2022 only, their types come from @types/node instead of the DOM library.`
  ],
  subsections: [
    {
      heading: `1.1 Matching the declarations to the runtime`,
      level: `beginner`,
      paragraphs: [
        `The major version of @types/node follows the major version of Node. Declarations for 22 describe functions that Node 20 does not have, and tsc will let you call them. Nothing fails until the line runs.`,
        `So pin the major: @types/node@20 for a service on Node 20, and raise both together. Do the same for the people who install your project, by writing the supported range into the engines field of package.json. npm only prints a warning for a mismatch unless engine-strict is on, so it is a hint rather than a lock.`,
        `If the package is missing altogether, even names you consider part of the language disappear. setImmediate is one of them, because it belongs to Node and not to ECMAScript.`
      ],
      analogy: `A hiking map from the wrong decade is beautifully printed and still shows a bridge that was taken down. The paper cannot tell you, the river will.`,
      wrongCode: `setImmediate(() => {
  console.log("dome lights off");
});`,
      compilerError: `index.ts(1,1): error TS2304: Cannot find name 'setImmediate'.`,
      code: `import { setImmediate as nextTurn } from "node:timers/promises";

const major = Number(process.versions.node.split(".")[0]);
console.log(major >= 20 ? "runtime is recent enough" : "please upgrade Node");

await nextTurn();
console.log("dome lights off");`,
      compilerResult: `No errors.`,
      output: `runtime is recent enough
dome lights off`,
      note: `Ask the running program, not the declarations, when you are unsure: node -p "process.version" takes a second.`
    },
    {
      heading: `1.2 Finding your own folder in an ES module`,
      level: `intermediate`,
      paragraphs: [
        `Old Node code is full of __dirname. In an ES module that variable does not exist. Here is the unpleasant part: @types/node declares it globally, because CommonJS files need it, so the compiler sees no problem and you get a ReferenceError at runtime.`,
        `ES modules offer import.meta.url instead, the address of the current file as a file: URL. Combine it with new URL and you have a path relative to the module. Most functions of node:fs accept such a URL directly. For the few places that want a string, use fileURLToPath from node:url. Do not cut the prefix off by hand, since spaces and Windows drive letters are encoded in the URL.`,
        `From Node 20.11 there is also import.meta.dirname, which gives you the folder as a plain string.`
      ],
      analogy: `"Third door on the left" only helps if you know where you are standing. import.meta.url is the sign on the wall that says which corridor this is.`,
      wrongCode: `import { join } from "node:path";

const labelFile = join(__dirname, "labels", "north.txt");
console.log(labelFile.endsWith("north.txt"));`,
      compilerError: `No compiler error. At runtime:
ReferenceError: __dirname is not defined in ES module scope`,
      code: `import { basename, relative } from "node:path";
import { fileURLToPath } from "node:url";

const labelUrl = new URL("./labels/north wall.txt", import.meta.url);
const here = fileURLToPath(new URL(".", import.meta.url));
const labelPath = fileURLToPath(labelUrl);

console.log(labelUrl.protocol);
console.log(labelUrl.pathname.endsWith("north%20wall.txt"));
console.log(basename(labelPath));
console.log(relative(here, labelPath).split(/[\\\\/]/));`,
      compilerResult: `No errors.`,
      output: `file:
true
north wall.txt
[ 'labels', 'north wall.txt' ]`,
      note: `The URL keeps the space as %20 and the path has a real space. That difference is the reason for fileURLToPath.`
    },
    {
      heading: `1.3 What tsc leaves behind when it builds`,
      level: `intermediate`,
      paragraphs: [
        `tsc writes JavaScript, and it does not copy your other files. Templates, SQL files, JSON you read with readFile: they stay in the source folder. The module, on the other hand, moves to dist, and its idea of "next to me" moves with it.`,
        `You have two clean ways out. Keep such files in a folder outside src, for example assets beside dist, and address it from the compiled location. Or add a copy step to the build script. What does not work is a path that is right for the source file, because the source file is not what runs.`
      ],
      analogy: `You moved to a new flat and told the postman. The spare key is still under the mat of the old one.`,
      diagram: `project/
  package.json        "type": "module"
  tsconfig.json
  assets/titles.json  read at runtime, never compiled
  src/main.ts         what you edit
  dist/main.js        what Node runs; ../assets from here`,
      wrongCode: `// file: titles.json
{ "evening": "Winter Sky" }
// file: index.ts
import { existsSync } from "node:fs";

const titles = new URL("./titles.json", import.meta.url);
console.log(existsSync(titles) ? "found" : "titles.json is not in dist");`,
      compilerError: `No compiler error. At runtime:
titles.json is not in dist`,
      code: `// file: assets/seats.json
{ "dome": 180, "studio": 24 }
// file: index.ts
import { readFile } from "node:fs/promises";

const seats = new URL("../assets/seats.json", import.meta.url);
const text = await readFile(seats, "utf8");
console.log(text.trim());`,
      compilerResult: `No errors.`,
      output: `{ "dome": 180, "studio": 24 }`,
      note: `Run the compiled program in CI, not only the type check. A missing asset is invisible to tsc --noEmit.`
    }
  ]
};
