import { TypeScriptExercise } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptExercise[] = [
  {
    title: `A whole number within limits`,
    task: `Write wholeBetween(min, max), which returns a schema for whole numbers in that range. The message should name the limits. Test it with a stage depth between 1 and 6 and the inputs 4, 4.5 and 9.`,
    hint: `Number.isInteger accepts unknown and returns a plain boolean, so you still need typeof for the narrowing.`,
    solution: `interface Schema<T> {
  check: (input: unknown) => { ok: true; value: T } | { ok: false; problem: string };
}

function wholeBetween(min: number, max: number): Schema<number> {
  return {
    check: (input) =>
      typeof input === "number" && Number.isInteger(input) && input >= min && input <= max
        ? { ok: true, value: input }
        : { ok: false, problem: \`expected a whole number from \${min} to \${max}\` },
  };
}

const stageDepth = wholeBetween(1, 6);
for (const input of [4, 4.5, 9]) console.log(input, stageDepth.check(input));`,
    expectedOutput: `4 { ok: true, value: 4 }
4.5 { ok: false, problem: 'expected a whole number from 1 to 6' }
9 { ok: false, problem: 'expected a whole number from 1 to 6' }`
  },
  {
    title: `nullable and withDefault`,
    task: `Write nullable(schema), which also accepts null, and withDefault(schema, value), which replaces undefined by the given value. Pay attention to the result types: one adds null, the other adds nothing.`,
    hint: `withDefault returns Schema<T>, because undefined never gets out.`,
    solution: `interface Schema<T> {
  check: (input: unknown) => { ok: true; value: T } | { ok: false; problem: string };
}

function nullable<T>(inner: Schema<T>): Schema<T | null> {
  return { check: (input) => (input === null ? { ok: true, value: null } : inner.check(input)) };
}
function withDefault<T>(inner: Schema<T>, value: T): Schema<T> {
  return { check: (input) => (input === undefined ? { ok: true, value } : inner.check(input)) };
}

const label: Schema<string> = {
  check: (input) => (typeof input === "string" ? { ok: true, value: input } : { ok: false, problem: "expected a label" }),
};

console.log(nullable(label).check(null));
console.log(withDefault(label, "untitled").check(undefined));
console.log(withDefault(label, "untitled").check(null));`,
    expectedOutput: `{ ok: true, value: null }
{ ok: true, value: 'untitled' }
{ ok: false, problem: 'expected a label' }`
  },
  {
    title: `Validate a tuple`,
    task: `Write tuple(...members), so that tuple(text, amount) checks a list of exactly two entries and infers [string, number]. Return undefined for bad input to keep it short.`,
    hint: `A mapped type over a tuple type parameter gives a tuple again. Compare the lengths before you look at the elements.`,
    solution: `interface Schema<T> {
  check: (input: unknown) => T | undefined;
}
type Infer<S> = S extends Schema<infer T> ? T : never;
type TupleOf<S extends readonly Schema<unknown>[]> = { -readonly [Index in keyof S]: Infer<S[Index]> };

function tuple<S extends readonly Schema<unknown>[]>(...members: S): Schema<TupleOf<S>> {
  return {
    check(input) {
      if (!Array.isArray(input) || input.length !== members.length) return undefined;
      const items: unknown[] = input;
      const values = members.map((member, index) => member.check(items[index]));
      return values.includes(undefined) ? undefined : (values as TupleOf<S>);
    },
  };
}

const text: Schema<string> = { check: (input) => (typeof input === "string" ? input : undefined) };
const amount: Schema<number> = { check: (input) => (typeof input === "number" ? input : undefined) };

const row = tuple(text, amount).check(["felt", 3]);
if (row) {
  const [material, metres] = row;
  console.log(material.toUpperCase(), metres * 2);
}
console.log(tuple(text, amount).check(["felt"]));`,
    expectedOutput: `FELT 6
undefined`
  },
  {
    title: `A rule across two fields`,
    task: `Write a schema for opening hours with from and to, both whole hours, and a rule that to must be later than from. The issue should have the path ["to"], so that a form can mark the right field.`,
    hint: `Check the object first. Only when both fields are valid can the comparison run.`,
    solution: `interface Hours {
  from: number;
  to: number;
}
interface Issue {
  path: string[];
  message: string;
}

const isHour = (input: unknown): input is number => typeof input === "number" && Number.isInteger(input) && input >= 0 && input <= 24;

function checkHours(input: object): Hours | Issue[] {
  const fields = new Map<string, unknown>(Object.entries(input));
  const [from, to] = [fields.get("from"), fields.get("to")];
  const issues: Issue[] = [];
  if (!isHour(from)) issues.push({ path: ["from"], message: "expected an hour" });
  if (!isHour(to)) issues.push({ path: ["to"], message: "expected an hour" });
  if (!isHour(from) || !isHour(to)) return issues;
  return to > from ? { from, to } : [{ path: ["to"], message: \`must be later than \${from}\` }];
}

console.log(checkHours({ from: 9, to: 17 }));
console.log(checkHours({ from: 9, to: 8 }));
console.log(checkHours({ from: "nine" }));`,
    expectedOutput: `{ from: 9, to: 17 }
[ { path: [ 'to' ], message: 'must be later than 9' } ]
[
  { path: [ 'from' ], message: 'expected an hour' },
  { path: [ 'to' ], message: 'expected an hour' }
]`
  }
];
