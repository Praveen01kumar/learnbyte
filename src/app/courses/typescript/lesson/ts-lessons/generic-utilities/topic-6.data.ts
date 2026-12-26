import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `6. Turning helpers into something others trust`,
  level: `advanced`,
  paragraphs: [
    `A helper with good types is a promise to your colleagues, and promises need tests. Runtime tests check the values. The types need tests of their own, because a change in the signature can quietly turn a precise result into any or a wide union, and every runtime test stays green.`,
    `Type tests need no library. You write code that only compiles if the type is right. Two small helper types are enough: one that compares two types and yields true or false, and one that only accepts true.`,
    `Then there is the packaging. Keep each family in its own file, export by name, and write a line of documentation with an example above every function. Editors show it on hover, which is exactly where people look.`
  ],
  analogy: `A bridge is not tested only by walking over it. Somebody also measures whether it is where the drawing says.`,
  wrongCode: `type Equal<Left, Right> =
  (<T>() => T extends Left ? 1 : 2) extends (<T>() => T extends Right ? 1 : 2) ? true : false;
type Expect<Check extends true> = Check;

function firstWord(text: string) {
  return text.split(" ").at(0);
}

type Check = Expect<Equal<ReturnType<typeof firstWord>, string>>;`,
  compilerError: `index.ts(9,21): error TS2344: Type 'false' does not satisfy the constraint 'true'.`,
  code: `type Equal<Left, Right> =
  (<T>() => T extends Left ? 1 : 2) extends (<T>() => T extends Right ? 1 : 2) ? true : false;
type Expect<Check extends true> = Check;

/** Splits a list into neighbours: [a, b, c] becomes [[a, b], [b, c]]. */
export function neighbours<Item>(items: readonly Item[]): [Item, Item][] {
  return items.slice(1).map((item, index) => [items[index], item]);
}

const legs = neighbours(["depot", "Dam", "Artis"]);
export type NeighbourChecks = [
  Expect<Equal<typeof legs, [string, string][]>>,
  Expect<Equal<ReturnType<typeof neighbours<number>>, [number, number][]>>,
];

console.log(legs.map(([from, to]) => \`\${from}-\${to}\`).join(", "));`,
  compilerResult: `No errors.`,
  output: `depot-Dam, Dam-Artis`,
  note: `Equal looks strange because it compares two generic functions. This makes the comparison strict enough to tell any from string, which a simple extends cannot.`,
  mistakes: [
    `Testing types by hovering over them once. The next refactoring comes without a hover.`,
    `Collecting forty helpers in one utils.ts. Nobody finds anything, so they write a forty-first.`
  ],
  edgeCases: [
    `The check on neighbours<number> uses an instantiation expression, available since version 4.7.`
  ],
  subsections: [
    {
      heading: `6.1 Calls that must not compile`,
      level: `advanced`,
      paragraphs: [
        `A type test should also show what is forbidden. The comment // @ts-expect-error in front of a line says: an error is expected here. If one occurs, it is suppressed. If none occurs, the comment itself becomes an error, TS2578.`,
        `That is the difference from @ts-ignore, which stays silent in both cases. A guarantee that gets lost during a refactoring is thus noticed at the next build.`
      ],
      analogy: `A fire alarm is tested by holding a flame to it. If it stays quiet, you have learned something important, even though nothing has burned.`,
      wrongCode: `function rename<Row extends object, Key extends keyof Row>(row: Row, key: string): Row {
  return row;
}

// @ts-expect-error unknown keys must be refused
rename({ stop: "Dam" }, "stopp");`,
      compilerError: `index.ts(5,1): error TS2578: Unused '@ts-expect-error' directive.`,
      code: `function dropKey<Row extends object, Key extends keyof Row>(row: Row, key: Key): Omit<Row, Key> {
  const { [key]: removed, ...rest } = row;
  return rest;
}

const stopRow = { stop: "Dam", minutes: 6, internalId: 881 };
const publicRow = dropKey(stopRow, "internalId");

// @ts-expect-error the dropped key is gone from the type
console.log(publicRow.internalId);
console.log(publicRow.stop, publicRow.minutes + 1);`,
      compilerResult: `No errors.`,
      output: `undefined
Dam 7`,
      note: `The commented line still runs. It prints undefined, because the property is really gone. Put checks with side effects into a function that is never called.`
    },
    {
      heading: `6.2 One family per file`,
      level: `intermediate`,
      paragraphs: [
        `Split by subject: lists.ts, results.ts, events.ts. Export by name, so the editor can suggest the import and unused functions can be dropped by bundlers. Mark types with import type where they are used, then it is clear that nothing remains of them at runtime.`,
        `Helpers may depend on each other within a family, but rarely across. If your list helper needs your event bus, something has been mixed up.`
      ],
      analogy: `In a well-kept workshop the screwdrivers hang together and the saws hang together. You find the right one without knowing its article number.`,
      wrongCode: `// file: results.ts
export type Result<Value> = { ok: true; value: Value } | { ok: false; problem: string };
export function unwrapOr<Value>(result: Result<Value>, fallback: Value): Value {
  return result.ok ? result.value : fallback;
}
// file: index.ts
import { unwrapOr, type Results } from "./results.js";

console.log(unwrapOr({ ok: false, problem: "no signal" }, 0));`,
      compilerError: `index.ts(1,25): error TS2724: '"./results.js"' has no exported member named 'Results'. Did you mean 'Result'?`,
      code: `// file: results.ts
/** Outcome of an operation that may fail in expected ways. */
export type Result<Value> = { ok: true; value: Value } | { ok: false; problem: string };

/** Reads the value, or returns the fallback for a failed result. */
export function unwrapOr<Value, Fallback>(result: Result<Value>, fallback: Fallback): Value | Fallback {
  return result.ok ? result.value : fallback;
}
// file: index.ts
import { unwrapOr, type Result } from "./results.js";

function locate(signal: boolean): Result<{ street: string }> {
  return signal ? { ok: true, value: { street: "Overtoom" } } : { ok: false, problem: "no signal" };
}

console.log(unwrapOr(locate(true), null)?.street);
console.log(unwrapOr(locate(false), null)?.street ?? "somewhere in the city");`,
      compilerResult: `No errors.`,
      output: `Overtoom
somewhere in the city`,
      note: `Before writing a helper, check whether the platform has it by now. at, structuredClone, Object.fromEntries and flatMap have replaced many a home-made function.`
    }
  ]
};
