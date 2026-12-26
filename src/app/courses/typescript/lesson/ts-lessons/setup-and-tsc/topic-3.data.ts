import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `3. The tsc command line`,
  level: `beginner`,
  paragraphs: [
    `The compiler has two ways of being started, and mixing them up is behind a lot of "my settings are ignored" confusion. In single-file mode you list files on the command line (tsc src/index.ts) and tsc compiles exactly those files with default options plus whatever flags you typed. In project mode you run tsc with no file names, or with -p pointing at a config, and it reads tsconfig.json to learn the file list and options. If you pass a file name, tsconfig.json is not consulted at all.`,
    `Every compiler option exists in two spellings. On the command line it is a flag such as --target ES2022. In tsconfig.json it is a property inside compilerOptions, such as "target": "ES2022". When both are present the command line wins, which is why a script can say tsc --noEmit on top of a shared config without editing it. A handful of flags, among them --watch, --build, --init, --project and --version, are command-only and have no tsconfig counterpart.`,
    `Internally, a compile run begins by building a program: tsc collects the root files, follows every import and every referenced library file to find the rest, parses them all, then checks and emits. The output of that run is a list of diagnostics, each one tied to a file, a line, a column and a numeric code. The process exit code summarises the result for scripts. Knowing how to read both is half of the skill of using the compiler.`
  ],
  analogy: `Ordering at a restaurant works in two modes too. You can point at a single dish and say "this one, please", or you can hand over the set menu your group agreed on in advance. Pointing at a dish means the waiter ignores the group menu entirely.`,
  shell: `npx tsc src/index.ts              # single-file mode, defaults, tsconfig.json ignored
npx tsc                           # project mode, reads ./tsconfig.json
npx tsc -p tsconfig.build.json    # project mode with a named config
npx tsc --help --all              # every option, with descriptions`,
  wrongCode: `function alertMessage(station: string, celsius: number): string {
  return station + " is at " + celsius + " C";
}

console.log(alertMessage("Quarry Hill"));`,
  compilerError: `index.ts(5,13): error TS2554: Expected 2 arguments, but got 1.`,
  code: `function alertMessage(station: string, celsius: number): string {
  return station + " is at " + celsius + " C";
}

console.log(alertMessage("Quarry Hill", 33));`,
  compilerResult: `No errors.`,
  output: `Quarry Hill is at 33 C`,
  note: `Every error has the same anatomy: file(line,column): error TSnnnn: message. The number is stable across releases, so it is the best thing to paste into a search box. The message text can change between versions.`,
  mistakes: [
    `Running tsc src/index.ts and expecting the strict setting from tsconfig.json to apply. It does not, and the file is compiled with defaults.`,
    `Running tsc from the wrong folder, so it cannot find tsconfig.json. In 5.0 you get error TS5057, "Cannot find a tsconfig.json file at the specified directory".`,
    `Shipping a build after errors because the .js files were still written. See subsection 3.4.`
  ],
  edgeCases: [
    `If a tsconfig.json exists but the include patterns match nothing, tsc stops with error TS18003 and says which include and exclude paths it used. The usual cause is a typo in a folder name.`,
    `tsc with no tsconfig.json and no file names prints its help text and exits with status 1. A tool that wraps tsc will see that as failure.`,
    `Output formatting changes when stdout is a terminal: errors get colours and a code frame. Use --pretty false when a script or log reader parses the text.`
  ],
  subsections: [
    {
      heading: `3.1 Single-file mode versus project mode`,
      level: `beginner`,
      paragraphs: [
        `Single-file mode is perfect for trying an idea in thirty seconds. It is also the origin of a classic trap: you set up a careful tsconfig.json, then run tsc index.ts out of habit, and wonder why the strict errors vanish and the output uses var. The compiler is not broken. It has simply been told to ignore the project file. Newer compilers added a guard for exactly this situation, error TS5112, which says that tsconfig.json is present but will not be loaded when files are given on the command line. TypeScript 5.0 stays silent, so until you upgrade the habit has to be yours.`,
        `Project mode is what you should use for anything with more than one file. A bare tsc looks for tsconfig.json in the current folder and then in each parent folder, so running it from a nested directory still finds the project root. Everything that follows in this lesson assumes project mode, with the options living in the config file so that the editor, the build and CI all agree.`
      ],
      analogy: `Some printers have a quick-print button that ignores the carefully saved job settings, such as double-sided and black and white. The quick-print button is not wrong, it just is not the same job as the one you saved.`,
      tsconfig: `{
  "compilerOptions": {
    "target": "ES5",
    "module": "commonjs",
    "strict": true
  }
}`,
      code: `const kmValues = [5, 10, 21.1];
const labels = kmValues.map((km) => km + " km = " + (km * 0.621371).toFixed(1) + " mi");
console.log(labels.join("; "));`,
      compilerResult: `No errors.`,
      emittedJs: `var kmValues = [5, 10, 21.1];
var labels = kmValues.map(function (km) { return km + " km = " + (km * 0.621371).toFixed(1) + " mi"; });
console.log(labels.join("; "));`,
      output: `5 km = 3.1 mi; 10 km = 6.2 mi; 21.1 km = 13.1 mi`,
      note: `The emitted code above comes from target ES5, which is what single-file mode falls back to in TypeScript 5.0. The arrow function turned into a function expression, and const turned into var.`
    },
    {
      heading: `3.2 The flags you will use every week`,
      level: `beginner`,
      paragraphs: [
        `--target chooses which JavaScript version the output is written for. Syntax newer than the target gets rewritten into older equivalents, so with ES2019 the nullish operator ?? becomes a longer conditional expression. --module chooses the module system of the output (commonjs, ES2022, NodeNext and friends), and --outDir chooses where files go. --noEmit runs the full check and writes nothing, which is the CI favourite.`,
        `--watch keeps tsc running and re-checks after every save, usually much faster than the first run because it reuses work. --strict turns on the whole family of strictness checks covered in section 5. --pretty false switches off colours and code frames. A compact way to try any of these on one file is to put the flag after the file name, as long as you remember that this is single-file mode and you will get defaults for everything you did not mention.`
      ],
      analogy: `The settings on a rice cooker, such as the grain type, the quantity and keep-warm, change what comes out of the same pot. The flags are the knobs, and the same recipe gives different results depending on how they are set.`,
      tsconfig: `{
  "compilerOptions": {
    "target": "ES2019",
    "module": "commonjs",
    "strict": true
  }
}`,
      shell: `npx tsc --target ES2022 --module commonjs --outDir dist src/index.ts
npx tsc -p tsconfig.json --noEmit
npx tsc --watch --preserveWatchOutput

# watch output (times vary):
1:40:07 pm - Starting compilation in watch mode...

1:40:08 pm - Found 0 errors. Watching for file changes.

1:40:08 pm - File change detected. Starting incremental compilation...

src/index.ts(56,39): error TS2345: Argument of type 'string' is not assignable to parameter of type 'number'.

1:40:08 pm - Found 1 error. Watching for file changes.

1:40:12 pm - File change detected. Starting incremental compilation...

1:40:12 pm - Found 0 errors. Watching for file changes.`,
      wrongCode: `function toKelvin(celsius) {
  return celsius + 273.15;
}

console.log(toKelvin(30));`,
      compilerError: `index.ts(1,19): error TS7006: Parameter 'celsius' implicitly has an 'any' type.`,
      code: `function pickLimit(saved?: number): number {
  return saved ?? 30;
}

function toKelvin(celsius: number): number {
  return celsius + 273.15;
}

console.log(pickLimit(), pickLimit(25), toKelvin(pickLimit()));`,
      compilerResult: `No errors.`,
      emittedJs: `function pickLimit(saved) {
    return saved !== null && saved !== void 0 ? saved : 30;
}
function toKelvin(celsius) {
    return celsius + 273.15;
}
console.log(pickLimit(), pickLimit(25), toKelvin(pickLimit()));`,
      output: `30 25 303.15`,
      note: `The compiler rewrites syntax but never adds missing library functions. Lowering the target also shrinks the default lib, so calls to newer methods become errors, and if you override lib to silence them the code compiles and then crashes on an old runtime. Nothing polyfills for you.`
    },
    {
      heading: `3.3 Seeing what the compiler sees: showConfig, listFiles, explainFiles and diagnostics`,
      level: `intermediate`,
      paragraphs: [
        `When a project behaves oddly, stop guessing and ask the compiler. --showConfig prints the final configuration after extends and defaults have been resolved, including the file list. --listFiles prints every file in the program, and you will be surprised: for my little weather logger it was sixty-one, one source file and sixty library declaration files. --explainFiles prints the same list with a reason after each entry, such as "Matched by include pattern 'src' in 'tsconfig.json'" or "Default library for target 'es2022'".`,
        `--extendedDiagnostics reports counts and timings: files, lines of library, identifiers, types, memory, and the time spent parsing, binding and checking. It is the first tool to reach for when the build gets slow. Two more commands round out the toolbox. tsc --init writes a starter tsconfig.json, and tsc --build (short form -b) builds a chain of projects in order, skipping the ones that are up to date. Section 6 covers -b.`
      ],
      analogy: `A mechanic does not guess why the car pulls to the left. They connect a diagnostic tool and read the numbers. These flags are the plug-in tool for your build.`,
      shell: `$ npx tsc --showConfig
{
    "compilerOptions": {
        "target": "es2022",
        "module": "commonjs",
        "rootDir": "./src",
        "outDir": "./dist",
        "strict": true,
        "noUncheckedIndexedAccess": true,
        "noImplicitReturns": true,
        "noUnusedLocals": true,
        "sourceMap": true,
        "skipLibCheck": true,
        "esModuleInterop": true,
        "forceConsistentCasingInFileNames": true
    },
    "files": [
        "./src/index.ts"
    ],
    "include": [
        "src"
    ],
    "exclude": [
        "dist"
    ]
}

$ npx tsc --noEmit --explainFiles | tail -4
node_modules/typescript/lib/lib.es2022.full.d.ts
  Default library for target 'es2022'
src/index.ts
  Matched by include pattern 'src' in 'tsconfig.json'

$ npx tsc --noEmit --extendedDiagnostics
Files:                         61
Lines of Library:           29712
Lines of TypeScript:           74
Identifiers:                44533
Symbols:                    27585
Types:                        226
Memory used:               59843K
Parse time:                 0.21s
Bind time:                  0.09s
Check time:                 0.04s
Total time:                 0.43s`,
      code: `const metersPer = { kilometre: 1000, mile: 1609.344 };

function convert(value: number, from: keyof typeof metersPer, to: keyof typeof metersPer): number {
  return (value * metersPer[from]) / metersPer[to];
}

console.log(convert(26.2, "mile", "kilometre").toFixed(2));`,
      compilerResult: `No errors.`,
      output: `42.16`,
      note: `Look at the exclude entry in the showConfig output. I never wrote it. tsc added "dist" itself because outDir was set, so build output never feeds back in as input. Only the default exclude does that, and it disappears when you write your own exclude array.`
    },
    {
      heading: `3.4 Reading an error, exit codes, and emit-despite-errors`,
      level: `beginner`,
      paragraphs: [
        `An error line has a fixed shape: src/bad.ts(2,32): error TS2345: followed by the message. The two numbers are line and column, both starting at 1. The TS number identifies the kind of problem. TS2322 is "type X is not assignable to type Y", TS2345 is the same problem at a function argument, TS2339 is a property that does not exist, and TS7006 is an implicit any. Search for the number plus a few words of the message and you will find the explanation quickly. Long messages continue on indented lines that dig into why two types were not compatible; read the last of those lines first, because it names the actual mismatch.`,
        `Here is the behaviour that surprises almost everyone: by default tsc writes the .js files even when it found errors. The type errors are advice about the program, and emitting is a separate job. In my run, the file with the wrong argument still produced a working script that printed 26.097582, because JavaScript quietly turned the string "42" into a number. The exit code tells you what happened: 0 for a clean run, 2 for errors with files written, and 1 for errors with nothing written. Turn on noEmitOnError in tsconfig.json, or build with a typecheck step first, if you do not want broken output to reach production.`
      ],
      analogy: `A spell-checker that underlines a mistake in your email does not stop the send button from working. Unless you configure your mail program to refuse sending until the errors are fixed, the message goes out as it is.`,
      shell: `$ npx tsc src/bad.ts
src/bad.ts(2,32): error TS2345: Argument of type 'string' is not assignable to parameter of type 'number'.
$ echo $?
2
$ ls src
bad.js  bad.ts
$ node src/bad.js
26.097582

$ rm src/bad.js
$ npx tsc src/bad.ts --noEmitOnError
src/bad.ts(2,32): error TS2345: Argument of type 'string' is not assignable to parameter of type 'number'.
$ echo $?
1
$ ls src
bad.ts`,
      wrongCode: `const limitCelsius: number = "30";
console.log(limitCelsius + 5);`,
      compilerError: `index.ts(1,7): error TS2322: Type 'string' is not assignable to type 'number'.`,
      code: `const limitCelsius: number = Number("30");
console.log(limitCelsius + 5);`,
      compilerResult: `No errors.`,
      output: `35`,
      note: `Without noEmitOnError, a build script such as "tsc && node dist/index.js" still stops on type errors, because tsc returns a non-zero exit code. Only a plain tsc, run without a check on its exit status, lets broken output slip through.`
    }
  ]
};
