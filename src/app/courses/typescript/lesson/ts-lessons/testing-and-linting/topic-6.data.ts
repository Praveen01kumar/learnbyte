import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `6. Linting with type information`,
  level: `intermediate`,
  paragraphs: [
    `A linter reads the syntax tree and compares it with patterns. ESLint on its own knows no types. The project typescript-eslint adds a parser for TypeScript and a set of rules, and some of these rules ask the compiler for types. Those are the interesting ones.`,
    `They come in named sets. recommended contains rules that work without types. recommendedTypeChecked adds the ones that need them. strictTypeChecked goes further, and not every team wants that. Rules with type information build the same program as tsc, so expect the lint run to take at least as long as a type check.`,
    `Formatting does not belong here. Leave indentation and quotes to a formatter such as Prettier, and keep the linter for things that can be wrong.`
  ],
  analogy: `The building inspector checks whether the house stands. The experienced neighbour walks through and says: "That door opens onto the stairs. It is allowed, but somebody will fall."`,
  diagram: `// eslint.config.mjs (flat config, typescript-eslint 8)
import eslint from "@eslint/js";
import tseslint from "typescript-eslint";

export default tseslint.config(
  { ignores: ["dist/"] },
  eslint.configs.recommended,
  ...tseslint.configs.recommendedTypeChecked,
  {
    languageOptions: {
      parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname },
    },
    rules: {
      "@typescript-eslint/switch-exhaustiveness-check": "error",
      "@typescript-eslint/consistent-type-imports": "error",
    },
  },
);`,
  shell: `npm install --save-dev eslint @eslint/js typescript-eslint
npx eslint .`,
  wrongCode: `const rooms = ["attic", "cellar", "study"];

async function isFree(room: string): Promise<boolean> {
  return room === "study";
}

const free = rooms.filter(async (room) => isFree(room));
console.log(free);`,
  compilerError: `No compiler error. At runtime:
[ 'attic', 'cellar', 'study' ]`,
  code: `const rooms = ["attic", "cellar", "study"];

async function isFree(room: string): Promise<boolean> {
  return room === "study";
}

const answers = await Promise.all(rooms.map(isFree));
const free = rooms.filter((_, index) => answers[index]);
console.log(free);`,
  compilerResult: `No errors. The compiler accepts the wrong version too, since filter allows any return value and a promise is truthy. The rule no-misused-promises is made for this.`,
  output: `[ 'study' ]`,
  note: `Check which TypeScript versions your version of typescript-eslint supports. It prints a warning for unsupported ones, and rules may then misjudge new syntax.`,
  mistakes: [
    `Turning on the strictest set in an old project on day one. Two thousand messages teach a team to ignore the linter.`,
    `Linting without projectService or a project setting while using rules that need types. ESLint stops with an error for these rules instead of checking less.`
  ],
  edgeCases: [
    `The type-checked rules need every linted file in a tsconfig. Config files in JavaScript are the usual exception; switch the typed rules off for them with the disableTypeChecked set.`
  ],
  subsections: [
    {
      heading: `6.1 Rules that earn their place`,
      level: `intermediate`,
      paragraphs: [
        `Four rules find real bugs in nearly every codebase. no-floating-promises reports a promise that is neither awaited nor returned nor handled. no-misused-promises reports an async function where the caller ignores the result, as in the filter above. await-thenable reports an await on something that is no promise, which often means a missing call. switch-exhaustiveness-check reports a switch over a union with a missing member, and it is not part of the recommended sets, so you have to add it.`,
        `A floating promise is not always a mistake. If you really do not want to wait, say so: put void in front. The rule accepts that by default, and the reader knows that it was a decision. Errors still need a catch somewhere.`
      ],
      analogy: `Seat belts, brakes and lights are checked at every inspection. The colour of the seats is not. Start with the rules that prevent accidents.`,
      wrongCode: `const saved: string[] = [];

const writeToDisk = (): Promise<void> => new Promise((resolve) => setTimeout(resolve, 5));

async function save(page: string): Promise<void> {
  await writeToDisk();
  saved.push(page);
}

async function saveAll(pages: string[]): Promise<void> {
  pages.forEach(async (page) => {
    await save(page);
  });
}

await saveAll(["cover", "index"]);
console.log("saved:", saved.length);`,
      compilerError: `No compiler error. At runtime:
saved: 0`,
      code: `const stored: string[] = [];

const writeToDisk = (): Promise<void> => new Promise((resolve) => setTimeout(resolve, 5));

async function store(page: string): Promise<void> {
  await writeToDisk();
  if (page === "") throw new Error("empty page name");
  stored.push(page);
}

async function storeAll(pages: readonly string[]): Promise<void> {
  for (const page of pages) {
    await store(page);
  }
}

await storeAll(["cover", "index"]);
console.log("stored:", stored.length);

void store("").catch((error: unknown) => console.log("later:", error instanceof Error ? error.message : error));`,
      compilerResult: `No errors.`,
      output: `stored: 2
later: empty page name`,
      note: `The async arrow in forEach is a case for no-misused-promises: forEach expects a function that returns nothing and throws the promise away.`
    },
    {
      heading: `6.2 Keeping any from spreading`,
      level: `intermediate`,
      paragraphs: [
        `strict forbids implicit any. It has nothing against the explicit one, or against the any that JSON.parse and untyped packages return. The family of no-unsafe rules follows such values: no-unsafe-assignment, no-unsafe-member-access, no-unsafe-call, no-unsafe-argument and no-unsafe-return report the moment any flows into your typed code. no-explicit-any reports the word itself.`,
        `In the beginning they are loud, and they are right. The cure is usually one line at the source: store the value as unknown and check it. For exceptions there is a comment with a reason, and ban-ts-comment demands a description for @ts-expect-error as well.`
      ],
      analogy: `A drop of ink in a glass of water is easy to deal with as long as you hold the glass. Once it has been poured into the tank, you can only guess where it went.`,
      wrongCode: `const settings = JSON.parse('{"volume":"7"}');

function louder(volume: number): number {
  return volume + 1;
}

console.log(louder(settings.volume));`,
      compilerError: `No compiler error. At runtime:
71`,
      code: `const settings: unknown = JSON.parse('{"volume":"7"}');

function readVolume(value: unknown): number {
  if (typeof value === "object" && value !== null && "volume" in value) {
    const volume = Number(value.volume);
    if (Number.isInteger(volume)) return volume;
  }
  return 5;
}

const louder = (volume: number): number => volume + 1;
console.log(louder(readVolume(settings)));
console.log(louder(readVolume({})));`,
      compilerResult: `No errors.`,
      output: `8
6`,
      note: `In test files these rules may be relaxed with a separate block for files ending in .test.ts. Keep no-floating-promises on, since tests need it most.`
    },
    {
      heading: `6.3 The order of checks in CI`,
      level: `intermediate`,
      paragraphs: [
        `Run the cheap checks first and make each one fail the build. tsc --noEmit covers the whole project including tests. Then the linter, then a build, then the tests on the built files. If your bundler or test runner only strips types, the separate tsc step is the only type check you have.`,
        `Put the steps into package.json scripts, so the server and your laptop run the same thing. Pin the TypeScript version in the lock file and install with npm ci. A new minor version may report new errors, and you want to meet them in a pull request of its own.`
      ],
      analogy: `An airport checks the ticket before the luggage and the luggage before boarding. Nobody takes you to the aircraft first and asks for the ticket there.`,
      shell: `# scripts in package.json
"typecheck": "tsc --noEmit"
"lint":      "eslint . --max-warnings 0"
"build":     "tsc"
"test":      "node --test"
"ci":        "npm run typecheck && npm run lint && npm run build && npm test"`,
      wrongCode: `type Signal = "red" | "amber" | "green";

export function action(signal: Signal): string {
  const hint = "look left";
  let text = "go";
  switch (signal) {
    case "red":
      text = "stop";
    case "amber":
      text = "wait";
  }
  return text;
}`,
      compilerError: `index.ts(4,9): error TS6133: 'hint' is declared but its value is never read.
index.ts(7,5): error TS7029: Fallthrough case in switch.`,
      code: `interface Step {
  name: string;
  run: () => boolean;
}

function pipeline(steps: readonly Step[]): number {
  for (const { name, run } of steps) {
    const passed = run();
    console.log(passed ? "ok  " : "FAIL", name);
    if (!passed) return 1;
  }
  return 0;
}

const exitCode = pipeline([
  { name: "typecheck", run: () => true },
  { name: "lint", run: () => false },
  { name: "test", run: () => true },
]);
console.log("exit code", exitCode);`,
      compilerResult: `No errors. Like && in the script, the loop stops at the first failure, so the tests are not even started.`,
      output: `ok   typecheck
FAIL lint
exit code 1`,
      note: `Some lint rules are compiler options in disguise, for example noUnusedLocals and noFallthroughCasesInSwitch. Pick one tool for each concern, or every slip is reported twice.`
    }
  ]
};
