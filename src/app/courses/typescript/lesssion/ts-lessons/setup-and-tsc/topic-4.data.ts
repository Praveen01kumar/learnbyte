import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `4. tsconfig.json from top to bottom`,
  level: `intermediate`,
  paragraphs: [
    `tsconfig.json is the project's rulebook. It says which files belong to the program, which JavaScript the compiler should write, how strictly it should judge your code, and how it should find the file behind an import. The file is JSON with comments, so you can annotate your choices, and a trailing comma will not break it. The command tsc --init writes a starter file with a handful of active options and a hundred commented-out ones, which is a decent menu to browse once but not something to keep as is.`,
    `Think of the options as four groups. Some decide what is compiled (files, include, exclude). Some decide how it is checked (strict and its relatives). Some decide what comes out (target, module, outDir, sourceMap, declaration). And some decide how modules are found (moduleResolution, baseUrl, paths, resolveJsonModule). When something goes wrong, the first question to ask is which group the symptom belongs to, because the answer narrows the search to four or five options.`,
    `At startup tsc locates the file, reads it as JSON with comments, merges whatever it extends, fills in defaults and expands the include patterns into a file list. You can watch the result with --showConfig. The options in the file then drive the program that is built, which is why changing one line, say target, can change both the errors you see and the JavaScript you get.`
  ],
  analogy: `A restaurant has a house rulebook: opening hours, which tables belong to which waiter, what goes on the menu and which suppliers to call. Staff do not rediscover the rules every shift. They read the rulebook, and when a rule changes, the whole restaurant behaves differently from the next morning.`,
  shell: `$ npx tsc --init

Created a new tsconfig.json with:

  target: es2016
  module: commonjs
  strict: true
  esModuleInterop: true
  skipLibCheck: true
  forceConsistentCasingInFileNames: true


You can learn more at https://aka.ms/tsconfig`,
  tsconfig: `{
  "compilerOptions": {
    "target": "ES2022",
    "lib": ["ES2022"],
    "module": "commonjs",
    "strict": true
  }
}`,
  wrongCode: `const dailyHighs = [18.2, 21.7, 19.4];
console.log(dailyHighs.length);`,
  compilerError: `index.ts(2,1): error TS2584: Cannot find name 'console'. Do you need to change your target library? Try changing the 'lib' compiler option to include 'dom'.`,
  code: `export function averageHigh(highs: number[]): number {
  return highs.reduce((sum, value) => sum + value, 0) / highs.length;
}`,
  compilerResult: `No errors.`,
  note: `The config above sets lib to ES2022 alone, which removes the browser typings, and console disappears with them. In a Node project the proper repair is to install @types/node, not to add "dom". Subsection 6.2 shows that.`,
  mistakes: [
    `Copying a tsconfig.json from a browser project into a Node project and inheriting the DOM typings, so document and window type-check fine and then crash at run time.`,
    `Setting module to ESNext for a Node program that runs as CommonJS, and getting "Cannot use import statement outside a module" when it runs.`,
    `Writing include as "**/*" and pulling test fixtures, scripts and generated folders into the build.`,
    `Treating tsc --init output as sacred. Delete what you do not understand; the defaults are in the documentation.`
  ],
  edgeCases: [
    `Relative paths inside a config are resolved against the folder that contains that config file, not against the folder you ran tsc from. This matters once you use extends.`,
    `The exclude option only filters the include patterns. A file that is excluded but imported from an included file still becomes part of the program.`,
    `When "files" is absent, include defaults to every .ts, .tsx and .d.ts file below the config folder. Adding allowJs adds .js and .jsx.`,
    `A loose .ts file that no tsconfig.json covers is opened by the editor as an inferred project with default options, so errors in it can differ from your real build.`
  ],
  subsections: [
    {
      heading: `4.1 target, lib, module and moduleResolution`,
      level: `intermediate`,
      paragraphs: [
        `These four options sound alike and do four different jobs. target decides which JavaScript syntax the output may contain, so "target": "ES2022" keeps classes, async functions and optional chaining as they are, while "ES5" rewrites them. lib decides which built-in names the checker knows about: Array, Map, Promise, console and so on. Unless you set it, lib follows target, so ES2020 gives you the declarations for ES2020 and the browser's DOM, and no later.`,
        `module decides the module system of the output: require and exports for commonjs, import and export for ES2022, and the Node-aware NodeNext. moduleResolution decides how the checker turns the string in an import into a file; it does not change the output at all. Since TypeScript 5.0 the old "node" setting is spelled node10, and a new bundler value exists for projects that go through a bundler like Vite. The important part is that target and lib are separate. The compiler can happily emit code for a runtime that lacks a method, because lib only affects what the checker believes, not what the runtime has.`,
        `The classic symptom of a target and lib mismatch is an error such as TS2550 on a method that you know exists, or TS2583 on a name like Map when the target is too old. Both messages end with the same advice, "Do you need to change your target library?". Raise the target if your runtime supports it, or add the right entry to lib. Do not just cast the error away.`
      ],
      analogy: `A translator needs to know the language of the readers (target), which dictionaries are on the shelf (lib), how the book will be bound (module), and how the library finds a cited book on its shelves (moduleResolution). Changing one does not change the others.`,
      diagram: `target            syntax of the emitted JS, and the default for lib
lib               which built-in declarations the checker knows (Array, Map, DOM...)
module            module format of the emitted JS: require() or import
moduleResolution  how the checker finds the file behind an import string`,
      tsconfig: `{
  "compilerOptions": {
    "target": "ES2020",
    "module": "commonjs",
    "strict": true
  }
}`,
      wrongCode: `const dailyHighs: number[] = [18.2, 21.7, 19.4];
const latestHigh = dailyHighs.at(-1);
console.log(latestHigh);`,
      compilerError: `index.ts(2,31): error TS2550: Property 'at' does not exist on type 'number[]'. Do you need to change your target library? Try changing the 'lib' compiler option to 'es2022' or later.`,
      code: `const dailyHighs: number[] = [18.2, 21.7, 19.4];
const latestHigh = dailyHighs[dailyHighs.length - 1];
console.log(latestHigh);`,
      compilerResult: `No errors.`,
      output: `19.4`,
      note: `With target ES5 the same experiment reports TS2583 for new Map(), "Cannot find name 'Map'", ending with "Try changing the 'lib' compiler option to 'es2015' or later". For a Node project, pick the target that matches your Node version and leave lib alone.`
    },
    {
      heading: `4.2 Choosing the files: files, include, exclude, rootDir, outDir and extends`,
      level: `intermediate`,
      paragraphs: [
        `include takes glob patterns relative to the config file: "src" means everything below src, "src/**/*.ts" is the explicit spelling. exclude subtracts from include. files lists exact paths and ignores both, which is useful for tiny projects and for solution-style configs with an empty list. outDir is the output folder. rootDir marks the top of the source tree: tsc mirrors the folder structure below it into outDir, so src/units/km.ts becomes dist/units/km.js.`,
        `If you do not set rootDir, tsc computes it as the common folder of all input files, and that can change when somebody adds a file in a different place. A build that used to write dist/index.js suddenly writes dist/src/index.js. Setting rootDir explicitly turns that silent change into an error, TS6059, that tells you which file is outside the tree. The shell session below shows that error for a script placed in a scripts folder next to src.`,
        `extends lets one config build on another, so a monorepo can share a base file. Options in the child override the base one by one, but files, include and exclude from the child replace the base values completely. TypeScript 5.0 also allows extends to be an array, with later entries winning.`
      ],
      analogy: `A removal company packs everything under one roof into boxes and unpacks it at the new house in the same room layout. If you tell them the roof is the house and then hand over a box from the garden shed, they stop and ask where it belongs.`,
      tsconfig: `{
  "compilerOptions": {
    "target": "ES2022",
    "module": "commonjs",
    "strict": true,
    "rootDir": "src",
    "outDir": "dist"
  },
  "include": ["src"],
  "exclude": ["src/**/*.spec.ts"]
}`,
      shell: `$ npx tsc --pretty false
error TS6059: File '/home/dev/weather-log/scripts/report.ts' is not under 'rootDir' '/home/dev/weather-log/src'. 'rootDir' is expected to contain all source files.
  The file is in the program because:
    Matched by include pattern 'scripts' in '/home/dev/weather-log/tsconfig.json'

# tsconfig.json: { "extends": ["./tsconfig.base.json", "./tsconfig.node.json"], ... }
$ npx tsc --showConfig        # the merged result, TypeScript 5.0.4
{
    "compilerOptions": {
        "target": "es2022",
        "strict": true,
        "module": "commonjs",
        "skipLibCheck": true,
        "outDir": "./dist"
    },
    "files": [ "./src/limits.ts" ],
    "include": [ "src" ],
    "exclude": [ "dist" ]
}`,
      code: `type Scale = "C" | "F" | "K";

const toCelsius: Record<Scale, (value: number) => number> = {
  C: (value) => value,
  F: (value) => (value - 32) / 1.8,
  K: (value) => value - 273.15,
};

console.log(toCelsius.F(212), toCelsius.K(300).toFixed(2));`,
      compilerResult: `No errors.`,
      output: `100 26.85`,
      note: `After extends, check the result with --showConfig. A wrong include in a child config is hard to spot by reading two files, and easy to spot in one merged printout.`
    },
    {
      heading: `4.3 Output and interop flags: sourceMap, declaration, skipLibCheck, esModuleInterop, resolveJsonModule and isolatedModules`,
      level: `intermediate`,
      paragraphs: [
        `sourceMap writes a .js.map file next to each output file and adds a comment at the end of the JavaScript pointing to it. Debuggers read the map and show you your TypeScript lines while the JavaScript runs. declaration writes .d.ts files that describe the public types of your modules, which is what a library publishes so other TypeScript projects can use it. Both are write-only options: they change what lands in outDir and have no effect on the errors.`,
        `skipLibCheck skips type checking of .d.ts files, yours and everyone's in node_modules. It speeds up builds and hides conflicts between two libraries' declarations, at the price that errors inside declaration files go unreported. Most applications turn it on, and libraries should still check their own. esModuleInterop makes default imports of CommonJS modules behave the way people expect and fixes the old import * as pattern. resolveJsonModule lets you import a .json file with real types for each key. Without it you get error TS2732, which is the message you will see the first time you import a config JSON.`,
        `isolatedModules is a promise to the compiler that every file can be transpiled alone, without type information from its neighbours. Tools such as esbuild, Babel and swc work file by file, so they cannot tell whether a re-exported name is a type or a value. The flag makes tsc report the few constructs that would be ambiguous in that setting. TypeScript 5.0 also introduced verbatimModuleSyntax, a stricter and simpler way to control what import and export statements are kept.`
      ],
      analogy: `When you ship a parcel overseas, the customs form you attach (declaration) tells the receiver what is inside without opening the box. A tracking sticker (source map) lets support staff trace a damaged box back to the person who packed it.`,
      shell: `$ npx tsc src/trend.ts --declaration --target ES2022 --module commonjs --outDir out
$ cat out/trend.d.ts
export interface Trend {
    label: string;
    delta: number;
}
export declare function trend(previous: number, latest: number): Trend;

$ tail -1 dist/index.js      # with "sourceMap": true
//# sourceMappingURL=index.js.map

$ npx tsc --noEmit            # src/useJson.ts imports "./limits.json", resolveJsonModule is off
src/useJson.ts(1,20): error TS2732: Cannot find module './limits.json'. Consider using '--resolveJsonModule' to import module with '.json' extension.`,
      code: `export interface Trend {
  label: string;
  delta: number;
}

export function trend(previous: number, latest: number): Trend {
  const delta = Math.round((latest - previous) * 10) / 10;
  const label = delta > 0 ? "rising" : delta < 0 ? "falling" : "steady";
  return { label, delta };
}

console.log(trend(18, 21.5));`,
      compilerResult: `No errors.`,
      output: `{ label: 'rising', delta: 3.5 }`,
      note: `With resolveJsonModule on, tsc also copies the imported JSON into outDir. Switch it on together with esModuleInterop so that import limits from "./limits.json" works as written.`
    },
    {
      heading: `4.4 Baseline configs and how tsc finds a tsconfig`,
      level: `advanced`,
      paragraphs: [
        `Discovery is simple once you know the rules. Run in a folder, tsc looks for tsconfig.json there, then in the parent, then in the grandparent, and uses the first one it finds. With -p you point at a folder (it looks for tsconfig.json inside) or at a file with any name. The editor does something similar for each open file: it walks up from the file to the nearest tsconfig.json that includes it. A file covered by no config is compiled with defaults, which is why opening a stray file can show errors your build never reports.`,
        `Here are two baselines to start from; adjust them to your needs. For a Node.js backend on a current LTS, ES2022 as the target matches what Node 18 and later can run, module and moduleResolution NodeNext make the compiler follow Node's own rules, strict is on, and the output goes to dist with source maps. For a library or app that goes through a bundler such as Vite, module ESNext with moduleResolution bundler and a lib that adds DOM is the usual shape. The tsconfig below is the Node one, and the browser variant is shown under the diagram.`,
        `Keep a base config at the repository root only when a second project needs it. Many repositories happily live with one tsconfig.json until the day they add a test folder or a build script, and that day is the time to split into a base file and small children.`
      ],
      analogy: `Moving to a new flat, you copy the house rules from a neighbour who has lived there for years and then adjust a few for your own habits. A baseline config is the neighbour's rule sheet: tested by others, adapted by you.`,
      tsconfig: `{
  "compilerOptions": {
    "target": "ES2022",
    "module": "NodeNext",
    "moduleResolution": "NodeNext",
    "strict": true,
    "rootDir": "src",
    "outDir": "dist",
    "sourceMap": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true
  },
  "include": ["src"]
}`,
      diagram: `Browser app or library behind a bundler (TypeScript 5.0+):

{
  "compilerOptions": {
    "target": "ES2022",
    "lib": ["ES2022", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "moduleResolution": "bundler",
    "strict": true,
    "noEmit": true,
    "skipLibCheck": true,
    "isolatedModules": true
  },
  "include": ["src"]
}

Discovery:  src/units/km.ts -> src/units/tsconfig.json?  no
                            -> src/tsconfig.json?        no
                            -> tsconfig.json (project root)   used`,
      code: `const thresholds = { warm: 22, hot: 30 };

function band(celsius: number): "cool" | "warm" | "hot" {
  if (celsius >= thresholds.hot) return "hot";
  if (celsius >= thresholds.warm) return "warm";
  return "cool";
}

console.log([15, 25, 33].map(band).join(" "));`,
      compilerResult: `No errors.`,
      output: `cool warm hot`,
      note: `In a bundler setup the bundler writes the files, so tsc runs with noEmit and only reports errors. Many frameworks generate their own tsconfig, so check what you extend before you edit it.`
    }
  ]
};
