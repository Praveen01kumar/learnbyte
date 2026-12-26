import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `5. Tests for the types themselves`,
  level: `advanced`,
  paragraphs: [
    `Some code is worth nothing without its types: a helper that derives route parameters, a function whose return type depends on the argument. If such a type silently falls back to any, all runtime tests stay green, and every user loses their checks.`,
    `Type tests are checked by tsc and never have to run. There are two kinds. A positive test states that a type is exactly this one, with the Equal comparison from the lesson on creating types from utility types, wrapped in an Expect that accepts only true. A negative test states that a line must not compile, with the comment // @ts-expect-error in front of it.`,
    `An assignment such as const code: string = result is a weaker test than it looks. It passes for any, too, which is precisely the case you want to find.`
  ],
  analogy: `A baker tastes the bread. The baker also checks the scales now and then, because a scale that shows 500 grams for everything makes no noise about it.`,
  wrongCode: `type Equal<A, B> = (<T>() => T extends A ? 1 : 2) extends <T>() => T extends B ? 1 : 2 ? true : false;
type Expect<T extends true> = T;

function firstOf<T>(list: readonly T[]): T {
  return list[0] as T;
}

const track = firstOf(["Overture", "Finale"]);
const looksFine: string | undefined = track;
export type Checks = [Expect<Equal<typeof track, string | undefined>>];`,
  compilerError: `index.ts(10,30): error TS2344: Type 'false' does not satisfy the constraint 'true'.`,
  code: `type Equal<A, B> = (<T>() => T extends A ? 1 : 2) extends <T>() => T extends B ? 1 : 2 ? true : false;
type Expect<T extends true> = T;

function firstOf<const L extends readonly unknown[]>(list: L): L extends readonly [infer F, ...unknown[]] ? F : L[number] | undefined;
function firstOf(list: readonly unknown[]): unknown {
  return list[0];
}

const known = firstOf(["Overture", "Finale"]);
const tracks: string[] = [];
const open = firstOf(tracks);

export type Checks = [
  Expect<Equal<typeof known, "Overture">>,
  Expect<Equal<typeof open, string | undefined>>,
];
console.log(known, open);`,
  compilerResult: `No errors.`,
  output: `Overture undefined`,
  note: `Collect the checks in one exported type, as above. With noUnusedLocals an unused alias would be reported.`,
  mistakes: [
    `Testing types with a runtime assertion on typeof. That checks one value of one call, never the declared type.`,
    `Writing type tests for simple functions with annotated signatures. The annotation already says everything.`
  ],
  edgeCases: [
    `A file of type tests must be part of a tsc run. Tools that only strip types, and that includes most fast test runners, skip over it without a word.`
  ],
  subsections: [
    {
      heading: `5.1 Negative tests: code that must not compile`,
      level: `advanced`,
      paragraphs: [
        `The comment @ts-expect-error switches off an error in the next line. If there is no error, the comment itself is one: TS2578, unused directive. That makes it a test. As soon as your type gets too permissive, the build fails at exactly that line.`,
        `It accepts any error, though, including a typo. Keep the line as small as possible, use names that are declared right above, and say in the comment what should be refused.`
      ],
      analogy: `To test a lock, you try the wrong key. If it opens, you have learned more than from ten tries with the right one.`,
      wrongCode: `function setVolume(level: number | string): void {}

// @ts-expect-error only numbers are allowed
setVolume("loud");`,
      compilerError: `index.ts(3,1): error TS2578: Unused '@ts-expect-error' directive.`,
      code: `type Channel = "drums" | "vocals";

function setLevel<C extends Channel>(channel: C, level: number): string {
  return \`\${channel} at \${level}\`;
}

export function mustNotCompile(): void {
  // @ts-expect-error unknown channel
  setLevel("tuba", 3);
  // @ts-expect-error the level is a number
  setLevel("drums", "3");
}

console.log(setLevel("vocals", 7));`,
      compilerResult: `No errors. mustNotCompile is never called. It only has to be seen by the compiler.`,
      output: `vocals at 7`,
      note: `Never use @ts-ignore for this. It stays silent when the error is gone, so it cannot fail.`
    },
    {
      heading: `5.2 Where type tests live`,
      level: `intermediate`,
      paragraphs: [
        `A simple layout: put runtime tests in fee.test.ts and type tests in fee.types.ts next to the code. Both are in the tsconfig that CI checks, and neither is in the one for the published build.`,
        `You can also mix them. A runtime test may contain a line with Expect, and tsc will check it before the test runs. That is handy when value and type belong together, as with a function that turns a list of names into an object with those keys.`
      ],
      analogy: `The fire extinguisher hangs next to the kitchen, not in the archive. What you check together should hang together.`,
      tsconfig: `{
  "extends": "./tsconfig.json",
  "compilerOptions": {
    "noEmit": false,
    "outDir": "dist"
  },
  "exclude": ["**/*.test.ts", "**/*.types.ts"]
}`,
      wrongCode: `import { test } from "node:test";
import assert from "node:assert/strict";

type Equal<A, B> = (<T>() => T extends A ? 1 : 2) extends <T>() => T extends B ? 1 : 2 ? true : false;
type Expect<T extends true> = T;

const flags = (names: string[]): Record<string, boolean> =>
  Object.fromEntries(names.map((name) => [name, false]));

test("creates a switch per name", () => {
  const switches = flags(["fan", "light"]);
  type _Keys = Expect<Equal<keyof typeof switches, "fan" | "light">>;
  assert.deepEqual(switches, { fan: false, light: false });
});`,
      compilerError: `index.ts(12,23): error TS2344: Type 'false' does not satisfy the constraint 'true'.`,
      code: `import { test } from "node:test";
import assert from "node:assert/strict";

type Equal<A, B> = (<T>() => T extends A ? 1 : 2) extends <T>() => T extends B ? 1 : 2 ? true : false;
type Expect<T extends true> = T;

function flags<Name extends string>(names: readonly Name[]): Record<Name, boolean> {
  return Object.fromEntries(names.map((name) => [name, false])) as Record<Name, boolean>;
}

test("creates a switch per name", () => {
  const switches = flags(["fan", "light"]);
  type _Keys = Expect<Equal<keyof typeof switches, "fan" | "light">>;
  assert.deepEqual(switches, { fan: false, light: false });
});`,
      compilerResult: `No errors.`,
      output: `✔ creates a switch per name
ℹ tests 1
ℹ suites 0
ℹ pass 1
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0`,
      note: `The function contains an assertion, so this pair of tests is well spent: the type test guards the promise, the runtime test guards that it is kept.`
    }
  ]
};
