import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `2. Installing TypeScript and running your first compile`,
  level: `beginner`,
  paragraphs: [
    `All you need is Node.js and npm. TypeScript itself is an ordinary npm package called typescript, and its main job is to give you one command, tsc. Check that node --version prints something sensible (this lesson was verified on Node.js 20.20.1, and any current LTS release behaves the same for these steps) and that npm --version works. Then you install the compiler inside the project you are working on, not on your machine globally.`,
    `Under the hood, installing the package puts a folder in node_modules and a small launcher script in node_modules/.bin. When you type npx tsc, npm finds that launcher by looking in the nearest node_modules/.bin, so you run the version this project asked for. The same lookup happens for every script in package.json, which is why scripts can say plain tsc without any path.`,
    `The first compile is only two steps: write a .ts file, run tsc on it. Everything else in this lesson, the scripts, the flags and tsconfig.json, exists so that those two steps stay repeatable for every person and every machine that touches the project.`
  ],
  analogy: `Setting up a new kitchen means choosing where the knives live. You can keep one set of knives at home for everyone, or give each restaurant its own set that matches its menu. A project-local install is the second option: the recipe always comes with the exact tools that were used to test it.`,
  shell: `mkdir unit-converter
cd unit-converter
npm init -y
npm install --save-dev --save-exact typescript@5.0.4
npx tsc --version`,
  code: `const MILES_PER_KM = 0.621371;

function kmToMiles(km: number): number {
  return km * MILES_PER_KM;
}

console.log(kmToMiles(10).toFixed(2) + " miles");`,
  compilerResult: `No errors.`,
  output: `6.21 miles`,
  wrongCode: `const MILES_PER_KM = 0.621371;

function kmToMiles(km: number): number {
  return km * MILES_PER_KM;
}

const tripMiles: number = kmToMiles("42");
console.log(tripMiles);`,
  compilerError: `index.ts(7,37): error TS2345: Argument of type 'string' is not assignable to parameter of type 'number'.`,
  note: `The version line printed by npx tsc --version is the fastest way to answer "which compiler am I really running?". Make it the first thing you check whenever something behaves strangely.`,
  mistakes: [
    `Installing TypeScript globally, then wondering why a teammate sees different errors from the same code.`,
    `Typing tsc in a terminal where no global install exists and getting "command not found". Use npx tsc, or call it from an npm script.`,
    `Running npx tsc in a folder without TypeScript installed. npm may offer to download a different package that happens to be named tsc, and that package is not the compiler.`
  ],
  edgeCases: [
    `On Windows, PowerShell can block the tsc.ps1 launcher with an execution policy error. Running the command through npm scripts or cmd avoids it.`,
    `If a package-lock.json exists, npm ci installs exactly the versions recorded there and fails when package.json and the lock disagree, which is what you want in CI.`
  ],
  subsections: [
    {
      heading: `2.1 Local install, global install and version pinning`,
      level: `beginner`,
      paragraphs: [
        `A global install (npm install --global typescript) gives you a tsc on your PATH that works anywhere. It is handy for a throwaway experiment and a liability for real work, because the version on your laptop is whatever you installed last spring, and it differs from the one on your colleague's laptop and from the one in CI. A local install records the version in package.json and in the lock file, so every machine compiles with the same compiler.`,
        `Install it as a devDependency. Your program needs TypeScript only while being built, since the output is plain JavaScript, so production installs with npm install --omit=dev do not have to carry the compiler around. The --save-exact flag writes 5.0.4 instead of ^5.0.4. A caret range lets npm pick any newer 5.x on the next fresh install, and minor TypeScript releases do add new errors for code that used to pass. Exact pinning turns compiler upgrades into a deliberate commit.`
      ],
      analogy: `A shared recipe says "bake at medium heat". Everyone's oven calls medium something different, so the cakes come out differently. A recipe that says "180 degrees" produces the same cake in every kitchen.`,
      shell: `npm install --save-dev --save-exact typescript@5.0.4
npm ls typescript
npm ci`,
      code: `const ALERT_ABOVE_CELSIUS = 30;
const samples = [24.5, 29.9, 30.0, 31.2];

const alerts = samples.filter((sample) => sample > ALERT_ABOVE_CELSIUS);
console.log(alerts.length + " alert(s):", alerts.join(", "));`,
      compilerResult: `No errors.`,
      output: `1 alert(s): 31.2`,
      note: `npm ls typescript printed "typescript@5.0.4" under the project name in my run. If it lists nothing, the compiler is not installed locally and npx will go looking elsewhere.`
    },
    {
      heading: `2.2 npm scripts: build, typecheck and start`,
      level: `beginner`,
      paragraphs: [
        `Typing compiler commands from memory does not scale, so put them in package.json under scripts. Three scripts cover most projects. build runs tsc and writes JavaScript into a folder such as dist. typecheck runs tsc with --noEmit, which checks everything and writes nothing, and it is the one you run in CI and before a commit. start runs node on the compiled entry file.`,
        `A prestart script runs automatically before start, so adding "prestart": "npm run build" makes npm start always compile first. People forget this when they edit a .ts file and run the old .js, then spend ten minutes debugging code that is not the code they wrote. When a script fails, npm prints the exit code of the compiler and stops, so a type error blocks the start. That is usually what you want.`
      ],
      analogy: `A coffee machine with labelled buttons for espresso, latte and rinse is easier to use than a manual with pressure settings. The scripts are the buttons, and the compiler flags are the pressure settings that nobody should have to remember.`,
      shell: `{
  "name": "weather-log",
  "private": true,
  "scripts": {
    "build": "tsc -p tsconfig.json",
    "typecheck": "tsc -p tsconfig.json --noEmit",
    "start": "node dist/index.js",
    "prestart": "npm run build"
  },
  "devDependencies": {
    "typescript": "5.0.4"
  }
}

$ npm start

> weather-log@1.0.0 prestart
> npm run build

> weather-log@1.0.0 build
> tsc -p tsconfig.json

> weather-log@1.0.0 start
> node dist/index.js

skipped bad line: "HP-01,broken"
4 readings, min 21.5, max 33, avg 28.9`,
      wrongCode: `function classify(celsius: number, limit: number = 30): string {
  return celsius > limit ? "alert" : "normal";
}

console.log(classify("31"));`,
      compilerError: `index.ts(5,22): error TS2345: Argument of type 'string' is not assignable to parameter of type 'number'.`,
      code: `function classify(celsius: number, limit: number = 30): string {
  return celsius > limit ? "alert" : "normal";
}

console.log(classify(31));
console.log(classify(25));
console.log(classify(25, 20));`,
      compilerResult: `No errors.`,
      output: `alert
normal
alert`,
      note: `Keep typecheck separate from build. A build that emits files is a different job from a check that only answers yes or no, and CI should do the second one quickly.`
    },
    {
      heading: `2.3 Compiling a first file and finding the output`,
      level: `beginner`,
      paragraphs: [
        `Running tsc followed by a file name compiles that single file and, by default, writes the .js next to it. So src/first.ts produces src/first.js in the same folder. That is fine for an experiment and messy for a project, because source and build output end up mixed in one directory. The --outDir flag, or the outDir option in tsconfig.json, sends all output to a separate folder, usually dist, and keeps the same sub-folder layout.`,
        `Notice something odd in the shell session. When you pass a file name directly, tsc ignores tsconfig.json and uses its built-in defaults, and in TypeScript 5.0 the default target is ES5. The emitted file therefore uses var and rewrites the for...of loop into an index-based loop. It works, it is just old-fashioned code, and it is the first hint that the compiler's settings matter. Section 3 returns to this.`
      ],
      analogy: `Cooking in a shared household, you can leave dirty dishes beside the stove or carry them straight to the dishwasher. Single-file mode with no outDir is the stove-side pile: it works, but you will lose track of what is clean.`,
      shell: `$ npx tsc src/first.ts
$ ls src
first.js  first.ts
$ cat src/first.js
var stationName = "Harbour Point";
var readingsCelsius = [14.2, 15.8, 13.9];
var total = 0;
for (var _i = 0, readingsCelsius_1 = readingsCelsius; _i < readingsCelsius_1.length; _i++) {
    var reading = readingsCelsius_1[_i];
    total += reading;
}
console.log(stationName + ": average " + (total / readingsCelsius.length).toFixed(1) + " C");

$ node src/first.js
Harbour Point: average 14.6 C

$ npx tsc src/first.ts --target ES2022 --outDir dist
$ ls dist
first.js`,
      wrongCode: `const readingsCelsius: number[] = [14.2, 15.8, 13.9];
readingsCelsius.push("16.1");`,
      compilerError: `index.ts(2,22): error TS2345: Argument of type 'string' is not assignable to parameter of type 'number'.`,
      code: `const stationName: string = "Harbour Point";
const readingsCelsius: number[] = [14.2, 15.8, 13.9];

let total = 0;
for (const reading of readingsCelsius) {
  total += reading;
}
console.log(stationName + ": average " + (total / readingsCelsius.length).toFixed(1) + " C");`,
      compilerResult: `No errors.`,
      emittedJs: `const stationName = "Harbour Point";
const readingsCelsius = [14.2, 15.8, 13.9];
let total = 0;
for (const reading of readingsCelsius) {
    total += reading;
}
console.log(stationName + ": average " + (total / readingsCelsius.length).toFixed(1) + " C");`,
      output: `Harbour Point: average 14.6 C`,
      note: `The emitted JavaScript above is what you get with target ES2022, the setting used by every snippet in this lesson. The shell session shows the same file compiled with the single-file defaults.`
    },
    {
      heading: `2.4 ts-node, tsx and Node's own type stripping`,
      level: `intermediate`,
      paragraphs: [
        `You will see other tools that run TypeScript directly. ts-node and tsx are packages that compile in memory and run the result in one step, which is convenient for scripts and quick experiments. Recent Node.js releases can also run .ts files themselves: type stripping arrived as an experiment in Node 22.6, and according to the Node documentation it was switched on by default in 22.18 and 23.6 and marked stable in 24.12 and 25.2. None of these are used in this course. We always run tsc and then node, so you see the real emitted JavaScript and the real compiler errors.`,
        `The important difference is what they do about types. Node's type stripping, as its name says, only blanks out annotations and does not check anything, and it rejects TypeScript features that need generated code, such as enums, parameter properties and decorators. A direct runner may also skip checking altogether, so a program can start fine while tsc would have refused it. Treat them as launchers, and keep a separate typecheck step that runs the real compiler.`
      ],
      analogy: `A food delivery rider can carry the meal to your door without tasting it. That is quick and often fine, but you still want the kitchen's quality check to happen somewhere before the food leaves.`,
      wrongCode: `enum AlertLevel {
  Calm,
  Warm,
  Hot,
}

console.log(AlertLevel.Scorching);`,
      compilerError: `index.ts(7,24): error TS2339: Property 'Scorching' does not exist on type 'typeof AlertLevel'.`,
      code: `enum AlertLevel {
  Calm,
  Warm,
  Hot,
}

function levelFor(celsius: number): AlertLevel {
  if (celsius >= 30) return AlertLevel.Hot;
  if (celsius >= 22) return AlertLevel.Warm;
  return AlertLevel.Calm;
}

console.log(AlertLevel[levelFor(31)], levelFor(31));`,
      compilerResult: `No errors.`,
      emittedJs: `var AlertLevel;
(function (AlertLevel) {
    AlertLevel[AlertLevel["Calm"] = 0] = "Calm";
    AlertLevel[AlertLevel["Warm"] = 1] = "Warm";
    AlertLevel[AlertLevel["Hot"] = 2] = "Hot";
})(AlertLevel || (AlertLevel = {}));
function levelFor(celsius) {
    if (celsius >= 30)
        return AlertLevel.Hot;
    if (celsius >= 22)
        return AlertLevel.Warm;
    return AlertLevel.Calm;
}
console.log(AlertLevel[levelFor(31)], levelFor(31));`,
      output: `Hot 2`,
      note: `An enum compiles into real JavaScript, an object with two-way lookups. That is exactly why a tool that only removes types cannot run it, and why tsc stays the reference.`
    }
  ]
};
