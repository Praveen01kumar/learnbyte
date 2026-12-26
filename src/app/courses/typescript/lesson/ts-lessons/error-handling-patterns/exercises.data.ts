import { TypeScriptExercise } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptExercise[] = [
  {
    title: `A value that must be there`,
    task: `Write mustGet(map, key) that returns the value from a Map and throws an Error naming the key when it is missing. The return type must not contain undefined. A stored 0 has to be returned.`,
    hint: `Compare with undefined and do not test for truthiness.`,
    solution: `function mustGet<K, V>(map: ReadonlyMap<K, V>, key: K): V {
  const value = map.get(key);
  if (value === undefined) throw new Error(\`missing key: \${String(key)}\`);
  return value;
}

const penalties = new Map([["home", 0], ["away", 3]]);
console.log(mustGet(penalties, "home") + mustGet(penalties, "away"));
try {
  mustGet(penalties, "neutral");
} catch (error) {
  console.log(error instanceof Error ? error.message : "unknown");
}`,
    expectedOutput: `3
missing key: neutral`
  },
  {
    title: `Find an error in the chain`,
    task: `Write findCause(error, type) that walks through the causes and returns the first error that is an instance of the given class, or undefined. The result must have the type of that class.`,
    hint: `A class with any constructor arguments can be described as new (...args: never[]) => E.`,
    solution: `function findCause<E extends Error>(error: unknown, type: new (...args: never[]) => E): E | undefined {
  let current = error;
  for (let depth = 0; depth < 10 && current instanceof Error; depth++) {
    if (current instanceof type) return current;
    current = current.cause;
  }
  return undefined;
}

class QuotaReached extends Error {
  constructor(readonly limit: number) {
    super(\`limit \${limit}\`);
  }
}

const outer = new Error("upload failed", { cause: new Error("storage", { cause: new QuotaReached(50) }) });
console.log(findCause(outer, QuotaReached)?.limit);
console.log(findCause(outer, RangeError));`,
    expectedOutput: `50
undefined`
  },
  {
    title: `Check a whole form`,
    task: `Write validateTrip(raw) for an object with the strings from, to and seats. Return either a typed trip or a list with all problems. Each problem names its field.`,
    hint: `Collect first, decide afterwards. Test seats with Number.isInteger.`,
    solution: `interface Trip { from: string; to: string; seats: number }
interface FieldProblem { field: keyof Trip; text: string }
type Checked = { ok: true; trip: Trip } | { ok: false; problems: FieldProblem[] };

function validateTrip(raw: Record<keyof Trip, string>): Checked {
  const problems: FieldProblem[] = [];
  const seats = Number(raw.seats);
  if (raw.from === "") problems.push({ field: "from", text: "is empty" });
  if (raw.to === raw.from) problems.push({ field: "to", text: "equals the start" });
  if (!Number.isInteger(seats) || seats < 1) problems.push({ field: "seats", text: "is not a count" });
  return problems.length > 0
    ? { ok: false, problems }
    : { ok: true, trip: { from: raw.from, to: raw.to, seats } };
}

const show = (checked: Checked): string =>
  checked.ok ? \`\${checked.trip.seats} seats\` : checked.problems.map((p) => \`\${p.field} \${p.text}\`).join(", ");
console.log(show(validateTrip({ from: "Brno", to: "Linz", seats: "2" })));
console.log(show(validateTrip({ from: "Brno", to: "Brno", seats: "two" })));`,
    expectedOutput: `2 seats
to equals the start, seats is not a count`
  },
  {
    title: `Stop asking a dead service`,
    task: `Write breaker(limit, work) that returns a function calling the async work. After limit failures in a row it must reject at once with a class of its own, without calling work again. A success resets the counter.`,
    hint: `The counter lives in the closure. Check it before the call, change it after.`,
    solution: `class CircuitOpen extends Error {
  override readonly name = "CircuitOpen";
}

function breaker<T>(limit: number, work: () => Promise<T>): () => Promise<T> {
  let failures = 0;
  return async () => {
    if (failures >= limit) throw new CircuitOpen(\`\${failures} failures in a row\`);
    try {
      const value = await work();
      failures = 0;
      return value;
    } catch (error) {
      failures += 1;
      throw error;
    }
  };
}

let calls = 0;
const askTimetable = breaker(2, async (): Promise<string> => {
  calls += 1;
  throw new Error("no answer");
});

for (let i = 0; i < 4; i++) {
  await askTimetable().catch((error: Error) => console.log(String(error)));
}
console.log(\`calls: \${calls}\`);`,
    expectedOutput: `Error: no answer
Error: no answer
CircuitOpen: 2 failures in a row
CircuitOpen: 2 failures in a row
calls: 2`
  }
];
