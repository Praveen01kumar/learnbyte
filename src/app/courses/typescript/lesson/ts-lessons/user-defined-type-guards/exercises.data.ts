import { TypeScriptExercise } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptExercise[] = [
  {
    title: `Guard a dice roll`,
    task: `Define the type Roll as the numbers 1 to 6. Write isRoll(value: number) as a predicate and use it with filter to keep the valid rolls from [3, 0, 6, 2.5, 7]. The result should have the type Roll[].`,
    hint: `Test for a whole number between 1 and 6. The type is stated in the predicate.`,
    solution: `type Roll = 1 | 2 | 3 | 4 | 5 | 6;

function isRoll(value: number): value is Roll {
  return Number.isInteger(value) && value >= 1 && value <= 6;
}

const rolls: Roll[] = [3, 0, 6, 2.5, 7].filter(isRoll);
console.log(rolls);`,
    expectedOutput: `[ 3, 6 ]`
  },
  {
    title: `Assert a non-empty list`,
    task: `Write assertNotEmpty that takes a readonly array of T and asserts that it is readonly [T, ...T[]]. Use it in a function that returns the first name of a waiting list in capitals, with the option noUncheckedIndexedAccess in mind.`,
    hint: `The tuple type [T, ...T[]] has a certain first element, so index 0 needs no check.`,
    solution: `function assertNotEmpty<T>(items: readonly T[], what: string): asserts items is readonly [T, ...T[]] {
  if (items.length === 0) {
    throw new Error(\`\${what} is empty\`);
  }
}

function nextUp(waiting: readonly string[]): string {
  assertNotEmpty(waiting, "waiting list");
  return waiting[0].toUpperCase();
}

console.log(nextUp(["Jonas", "Imke"]));
try {
  nextUp([]);
} catch (error) {
  console.log(error instanceof Error ? error.message : error);
}`,
    expectedOutput: `JONAS
waiting list is empty`
  },
  {
    title: `Combine two guards with and`,
    task: `Write both(first, second) that takes two guards for unknown and returns a guard for the intersection of their types. Try it with one guard for an object with an id and another for an object with a label.`,
    hint: `The result has the type A & B, and the inner function needs its own predicate.`,
    solution: `type Guard<T> = (value: unknown) => value is T;

function both<A, B>(first: Guard<A>, second: Guard<B>): Guard<A & B> {
  return (value): value is A & B => first(value) && second(value);
}

const hasId: Guard<{ id: number }> = (value): value is { id: number } =>
  typeof value === "object" && value !== null && "id" in value && typeof value.id === "number";
const hasLabel: Guard<{ label: string }> = (value): value is { label: string } =>
  typeof value === "object" && value !== null && "label" in value && typeof value.label === "string";

const isEntry = both(hasId, hasLabel);
const entries: unknown[] = [{ id: 1, label: "attic" }, { id: 2 }, "cellar"];
console.log(entries.filter(isEntry).map((entry) => \`\${entry.id}:\${entry.label}\`));`,
    expectedOutput: `[ '1:attic' ]`
  },
  {
    title: `A guard that explains itself`,
    task: `Write parseVolume(input: unknown) that returns either { ok: true, value } or { ok: false, reason }. Valid is a number from 0 to 11. Distinguish between the wrong type and a number outside the range.`,
    hint: `Return early for each failure. What remains at the end is a valid number.`,
    solution: `type VolumeResult = { ok: true; value: number } | { ok: false; reason: string };

function parseVolume(input: unknown): VolumeResult {
  if (typeof input !== "number" || Number.isNaN(input)) {
    return { ok: false, reason: \`expected a number, got \${typeof input === "number" ? "NaN" : typeof input}\` };
  }
  if (input < 0 || input > 11) {
    return { ok: false, reason: \`\${input} is outside 0 to 11\` };
  }
  return { ok: true, value: input };
}

for (const input of [11, 12, "7", NaN]) {
  const result = parseVolume(input);
  console.log(result.ok ? \`volume \${result.value}\` : result.reason);
}`,
    expectedOutput: `volume 11
12 is outside 0 to 11
expected a number, got string
expected a number, got NaN`
  }
];
