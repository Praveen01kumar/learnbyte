import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `6. Daily workflow: debugging, declarations, migration and bigger builds`,
  level: `advanced`,
  paragraphs: [
    `Once the basics work, day-to-day friction shifts to a different set of questions. How do I see my TypeScript line numbers when the program crashes? What do I do when an npm package ships no types? How do I move a JavaScript project over without stopping the world for a month? Why does Node reject the output of a perfectly fine build? And what do I do when tsc takes forty seconds? None of these needs new language features. They need a clear picture of how the pieces connect.`,
    `A useful mental model is that there are three separate programs that all read your tsconfig.json. There is tsc in your terminal, there is tsserver in your editor, and there is whatever runs the output, Node or a browser. Most workflow problems are a disagreement between two of them: the editor knows about a type that the terminal compiler does not, or the compiler wrote ES modules and Node expected CommonJS. Find out which pair disagrees and the fix is usually one setting.`,
    `For build speed the compiler has three tools. Incremental builds save what was learned about the program in a .tsbuildinfo file, so the next run re-checks only what changed. Project references split a large codebase into smaller projects that build in dependency order, and tsc -b (build mode) skips the ones that are already up to date. Finally, you can make the program smaller by listing only the files and type packages it needs.`
  ],
  analogy: `A small restaurant can run on a handwritten order pad. A growing one needs a ticket system, separate stations for grill and dessert, and a rule that nobody restarts the whole kitchen for one changed order. The food is the same. The process around it is what scales.`,
  diagram: `root tsconfig.json   { "files": [], "references": [ units, app ] }
   |
   +-- units/tsconfig.json   "composite": true   builds first   -> units/dist/*.js + *.d.ts
   |
   +-- app/tsconfig.json     "references": [ { "path": "../units" } ]   builds second`,
  shell: `$ npx tsc -b --verbose
1:43:04 pm - Projects in this build:
    * units/tsconfig.json
    * app/tsconfig.json
    * tsconfig.json

1:43:04 pm - Project 'units/tsconfig.json' is out of date because output file 'units/tsconfig.tsbuildinfo' does not exist
1:43:04 pm - Building project '/home/dev/exp-refs/units/tsconfig.json'...
1:43:05 pm - Project 'app/tsconfig.json' is out of date because output file 'app/dist/main.js' does not exist
1:43:05 pm - Building project '/home/dev/exp-refs/app/tsconfig.json'...

$ npx tsc -b --verbose        # second run, nothing changed
1:43:09 pm - Project 'units/tsconfig.json' is up to date because newest input 'units/src/index.ts' is older than output 'units/tsconfig.tsbuildinfo'
1:43:09 pm - Project 'app/tsconfig.json' is up to date because newest input 'app/src/main.ts' is older than output 'app/dist/main.js'`,
  code: `export interface Conversion {
  km: number;
  miles: number;
}

export function convertAll(values: number[]): Conversion[] {
  return values.map((km) => ({ km, miles: Math.round(km * 0.621371 * 100) / 100 }));
}

console.log(convertAll([5, 10]));`,
  compilerResult: `No errors.`,
  output: `[ { km: 5, miles: 3.11 }, { km: 10, miles: 6.21 } ]`,
  note: `A referenced project is checked against the .d.ts files it emitted, not against its source. That is why it can be built once and skipped afterwards, and why the referenced project must set composite to true.`,
  mistakes: [
    `Importing a referenced project by a relative path into its source folder. It type-checks, then fails at run time with MODULE_NOT_FOUND, because that path does not exist in the output. Import it by package name, using workspaces or a path that exists after the build.`,
    `Committing tsconfig.tsbuildinfo or the dist folder to version control. Both are build artefacts and should be in .gitignore.`,
    `Using @ts-ignore to get a migration to green and never coming back. Use @ts-expect-error so the directive complains once it is no longer needed.`,
    `Leaving every installed @types package visible to the compiler, so a stray types package from a test library changes the types in your application code.`
  ],
  edgeCases: [
    `Deleting a .tsbuildinfo file is always safe. The next run takes longer once and rebuilds it.`,
    `With "noEmit" and "incremental" together, the build info still gets written in TypeScript 5.0, so a typecheck script gets faster on repeated runs.`,
    `The types option restricts which @types packages are included automatically. Setting "types": ["node"] speeds up startup and stops unrelated global typings from leaking in.`,
    `Declaration emit requires that every type an exported function mentions can be named. When it cannot, you get a TS4xxx error and fix it by exporting the type or writing the return type out.`
  ],
  subsections: [
    {
      heading: `6.1 Source maps, debugging and what the editor does for you`,
      level: `intermediate`,
      paragraphs: [
        `When you run compiled code, Node reports line numbers of the JavaScript file, which is not what you wrote. A source map is a small JSON file that records the mapping between output positions and source positions. With sourceMap set to true in tsconfig.json, tsc writes index.js.map and ends index.js with a comment naming it. Run node with --enable-source-maps and the error stack points back to the .ts line. Breakpoints in an editor debugger use the same maps, so you can step through TypeScript while Node executes JavaScript.`,
        `The editor part deserves a minute too. Hover over a name and you see the type the checker inferred, which is the quickest way to learn what inference did. Quick fixes (the light bulb) offer the compiler's own repairs, such as adding a missing import, declaring a property or adding a null check. Go to Definition jumps into your source or into a .d.ts file, and Rename updates every reference across the project. All of that is tsserver answering requests. If the editor shows a stale error that tsc does not, restart the TypeScript server and check which version it is using; in VS Code the command is called TypeScript: Select TypeScript Version, and you want "Use Workspace Version".`
      ],
      analogy: `A tourist map with a "you are here" dot is useful only if it matches the street signs. A source map is the key that translates the signs on the street (JavaScript positions) back into the names on your own map (TypeScript lines).`,
      shell: `$ npx tsc src/boom.ts --target ES2022 --sourceMap --outDir out
$ node out/boom.js
.../out/boom.js:3
        throw new Error("no reading received");
        ^

Error: no reading received
    at requireReading (.../out/boom.js:3:15)

$ node --enable-source-maps out/boom.js
.../src/boom.ts:7
    throw new Error("no reading received");
    ^

Error: no reading received
    at requireReading (.../src/boom.ts:7:11)
    at Object.<anonymous> (.../src/boom.ts:12:1)`,
      wrongCode: `interface Reading {
  celsius: number;
}

function requireReading(reading: Reading | undefined): Reading {
  return reading;
}`,
      compilerError: `index.ts(6,3): error TS2322: Type 'Reading | undefined' is not assignable to type 'Reading'.`,
      code: `interface Reading {
  celsius: number;
}

function requireReading(reading: Reading | undefined): Reading {
  if (reading === undefined) {
    throw new Error("no reading received");
  }
  return reading;
}

try {
  requireReading(undefined);
} catch (error) {
  if (error instanceof Error) {
    console.log(error.message);
  }
}
console.log(requireReading({ celsius: 21.5 }).celsius);`,
      compilerResult: `No errors.`,
      output: `no reading received
21.5`,
      note: `Source maps are for development. Do not publish them to a public web server unless you are fine with showing your original source to visitors.`
    },
    {
      heading: `6.2 Declaration files and @types packages`,
      level: `advanced`,
      paragraphs: [
        `A declaration file ends in .d.ts and contains only types. It describes JavaScript that exists somewhere else, so the checker knows what a library offers without reading its implementation. Packages written in TypeScript ship their own .d.ts files. For plain JavaScript packages, the community keeps types in the DefinitelyTyped project, published as @types/name packages: install @types/lodash next to lodash and every import from lodash becomes typed. Node's own APIs work the same way, through @types/node, whose major version should follow your Node major version.`,
        `When types are missing, the compiler tells you precisely. Importing an untyped package gives error TS7016 and suggests two remedies: look for an @types package, or write a declaration yourself, for instance a one-line file saying declare module 'name'; that makes everything from the module any. You can also extend types that exist, which is what the snippet below does with the global Array interface. A declaration promises that the thing exists. The runtime still has to provide it, so the assignment to Array.prototype.latest is the real implementation. Patching built-in prototypes is shown here only because it demonstrates the pairing, and it is a habit to avoid in real code.`
      ],
      analogy: `A restaurant menu describes the dishes, but the kitchen still has to cook them. A declaration file is the menu: if it lists a dish the kitchen cannot make, the customer's order fails at the table, not at the door.`,
      shell: `$ npx tsc
batches.ts(1,23): error TS7016: Could not find a declaration file for module 'lodash'. '.../node_modules/lodash/lodash.js' implicitly has an 'any' type.
  Try \`npm i --save-dev @types/lodash\` if it exists or add a new declaration (.d.ts) file containing \`declare module 'lodash';\`

$ npm install --save-dev @types/lodash
$ npx tsc          # no output, exit code 0
$ node batches.js
[ [ 14, 15, 17 ], [ 19, 22, 24 ], [ 23 ] ]

# Node's own APIs:
alert.ts(1,19): error TS2580: Cannot find name 'process'. Do you need to install type definitions for node? Try \`npm i --save-dev @types/node\`.
$ npm install --save-dev @types/node@20`,
      wrongCode: `const hourlyTemps = [14.2, 15.8, 13.9];
console.log(hourlyTemps.latest());`,
      compilerError: `index.ts(2,25): error TS2339: Property 'latest' does not exist on type 'number[]'.`,
      code: `export {};

declare global {
  interface Array<T> {
    latest(): T | undefined;
  }
}

Array.prototype.latest = function <T>(this: T[]): T | undefined {
  return this[this.length - 1];
};

const hourlyTemps = [14.2, 15.8, 13.9];
console.log(hourlyTemps.latest());`,
      compilerResult: `No errors.`,
      output: `13.9`,
      note: `Type packages never contain runtime code. Installing @types/lodash without lodash gives you a compiler that is happy and a program that cannot find the module.`
    },
    {
      heading: `6.3 Moving a JavaScript file over: allowJs, checkJs and the suppression comments`,
      level: `advanced`,
      paragraphs: [
        `You rarely migrate a codebase in one go. The compiler supports the gradual route. allowJs lets .js files take part in the program, so a .ts file can import them and tsc emits them like everything else. checkJs goes further and type-checks the JavaScript, using JSDoc comments such as @param {number} km as the type annotations. You can also opt in file by file by putting // @ts-check on the first line of a .js file, which is the safest way to start: nothing changes until you ask.`,
        `Real files always have a few errors you cannot fix today. TypeScript offers two comments for that. // @ts-ignore silences whatever error is on the next line, forever, even if the code changes and a different error appears there. // @ts-expect-error also silences the next line, but reports error TS2578 as soon as the line is clean, so the comment cannot outlive the problem. Prefer @ts-expect-error and write the reason after it. A third comment, // @ts-nocheck at the top of a file, switches checking off for the whole file and is a last resort during a migration.`
      ],
      analogy: `Renovating a house room by room, you tape a note on the door of a room that is not finished: "do not inspect yet". @ts-expect-error is a note that falls off the door by itself when the room passes inspection, so nobody has to remember to remove it.`,
      shell: `// convert.js
// @ts-check

/**
 * @param {number} km
 * @returns {number}
 */
function kmToMiles(km) {
  return km * 0.621371;
}

console.log(kmToMiles("12"));

$ npx tsc --allowJs --noEmit convert.js
convert.js(11,23): error TS2345: Argument of type 'string' is not assignable to parameter of type 'number'.

# without the comment and without --checkJs, the same file passes silently
$ npx tsc --allowJs --checkJs --noEmit convert.js      # now it is checked everywhere
$ npx tsc --allowJs --checkJs --strict --noEmit untyped.js
untyped.js(1,23): error TS7006: Parameter 'celsius' implicitly has an 'any' type.`,
      wrongCode: `function toMiles(km: number): number {
  return km * 0.621371;
}

// @ts-expect-error left over from before the importer was fixed
const trialMiles = toMiles(12);
console.log(trialMiles);`,
      compilerError: `index.ts(5,1): error TS2578: Unused '@ts-expect-error' directive.`,
      code: `function toMiles(km: number): number {
  return km * 0.621371;
}

// @ts-expect-error the importer still sends form text, tracked in ticket 214
const trialMiles = toMiles("12");
console.log(trialMiles.toFixed(2));`,
      compilerResult: `No errors.`,
      output: `7.46`,
      note: `The suppressed line still runs. JavaScript turned the text "12" into a number, so you got an answer. A suppression comment hides the warning, it does not repair the program.`
    },
    {
      heading: `6.4 CommonJS or ES modules, and keeping builds fast`,
      level: `advanced`,
      paragraphs: [
        `The module option decides whether tsc writes require and exports or import and export, but Node decides how it reads the result, and it decides from package.json. A package with "type": "module" treats every .js file as an ES module. Without that field, .js files are CommonJS. Mismatch the two and the program fails at start. Emit CommonJS into a "type": "module" package and Node says ReferenceError: exports is not defined in ES module scope. The reverse produces "Cannot use import statement outside a module". For a modern Node project, module and moduleResolution NodeNext make tsc follow Node's own rules.`,
        `Those rules include a surprise: in ES module files, relative imports need the file extension, and you write .js even though the source file is .ts. The compiler reports error TS2835 and even suggests the corrected path. It feels backwards for about a day. The reason is that tsc never rewrites import strings, so what you write must already be valid for the output. Files can also pick their own system with the extensions .mts and .cts. As for speed, measure first with --extendedDiagnostics, then apply the cheap wins: skipLibCheck, a narrow include, a types list, incremental, and when one project grows too large, references and tsc -b.`
      ],
      analogy: `Two colleagues, one writing in metric and one in imperial, can work together only if the label on every shared document says which system it uses. package.json "type" is that label, and Node reads the label, not the content.`,
      shell: `# package.json has "type": "module", tsconfig has module and moduleResolution NodeNext
$ npx tsc
src/main.ts(1,27): error TS2835: Relative import paths need explicit file extensions in EcmaScript imports when '--moduleResolution' is 'node16' or 'nodenext'. Did you mean './convert.js'?

# after writing import { kmToMiles } from "./convert.js"
$ npm start
6.21

# same package, but tsconfig says "module": "CommonJS"
$ node dist/main.js
file:///.../dist/main.js:2
Object.defineProperty(exports, "__esModule", { value: true });
                      ^

ReferenceError: exports is not defined in ES module scope
This file is being treated as an ES module because it has a '.js' file extension and '.../package.json' contains "type": "module". To treat it as a CommonJS script, rename it to use the '.cjs' file extension.`,
      wrongCode: `function kmToMiles(km: number): number {
  return km * 0.621371;
}

module.exports = { kmToMiles };`,
      compilerError: `index.ts(5,1): error TS2591: Cannot find name 'module'. Do you need to install type definitions for node? Try \`npm i --save-dev @types/node\` and then add 'node' to the types field in your tsconfig.`,
      code: `export function kmToMiles(km: number): number {
  return km * 0.621371;
}

export const MARATHON_KM = 42.195;
console.log(kmToMiles(MARATHON_KM).toFixed(2));`,
      compilerResult: `No errors.`,
      emittedJs: `Object.defineProperty(exports, "__esModule", { value: true });
exports.MARATHON_KM = exports.kmToMiles = void 0;
function kmToMiles(km) {
    return km * 0.621371;
}
exports.kmToMiles = kmToMiles;
exports.MARATHON_KM = 42.195;
console.log(kmToMiles(exports.MARATHON_KM).toFixed(2));`,
      output: `26.22`,
      note: `Write import and export in your TypeScript, and let the module option turn them into whatever Node needs. Hand-written module.exports in a .ts file works only by accident of typings, and it opts you out of type checking across files.`
    }
  ]
};
