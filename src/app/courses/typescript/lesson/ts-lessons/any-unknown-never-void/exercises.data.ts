import { TypeScriptExercise } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptExercise[] = [
  {
    title: `Replace any with unknown in a log reader`,
    task: `A logger receives entries of unknown shape. Write readMessage(entry: unknown): string that returns entry.message when entry is an object with a string message, and the text "<unreadable>" in every other case, including null. Do not use a type assertion.`,
    hint: `Narrow with typeof entry === "object", entry !== null and "message" in entry before you read the property, then check its type.`,
    solution: `// unknown is allowed here: it is the subject of this lesson
function readMessage(entry: unknown): string {
  if (typeof entry === "object" && entry !== null && "message" in entry && typeof entry.message === "string") {
    return entry.message;
  }
  return "<unreadable>";
}

console.log(readMessage({ message: "disk full" }));
console.log(readMessage({ message: 42 }));
console.log(readMessage(null));`,
    expectedOutput: `disk full
<unreadable>
<unreadable>`
  },
  {
    title: `A void callback that may return anything`,
    task: `Write runAll(tasks: Array<() => void>): number that calls every task and returns how many ran. Pass it one task with a block body and one task whose short arrow body returns a number, and show that both are accepted.`,
    hint: `The callback type is () => void, so a function that returns a number is assignable to it. You never use the result.`,
    solution: `function runAll(tasks: Array<() => void>): number {
  let finished = 0;
  for (const task of tasks) {
    task();
    finished++;
  }
  return finished;
}

const seen: string[] = [];
const count = runAll([
  () => { seen.push("flush"); },
  () => seen.push("notify"),
]);
console.log(count, seen.join(","));`,
    expectedOutput: `2 flush,notify`
  },
  {
    title: `Add a status and let the compiler find the switch`,
    task: `A badge function switches on ChargeStatus with an assertNever default. Add the status "disputed" to the union and make the function compile again, returning "orange" for it. Print the colour for every status.`,
    hint: `As soon as the union grows, the default branch reports TS2345. Add the case and the error goes away.`,
    solution: `type ChargeStatus = "pending" | "paid" | "failed" | "disputed";

function assertNever(value: never): never {
  throw new Error(\`unhandled status: \${String(value)}\`);
}

function badgeColour(status: ChargeStatus): string {
  switch (status) {
    case "pending": return "grey";
    case "paid": return "green";
    case "failed": return "red";
    case "disputed": return "orange";
    default: return assertNever(status);
  }
}

const everyStatus: ChargeStatus[] = ["pending", "paid", "failed", "disputed"];
console.log(everyStatus.map((status) => badgeColour(status)).join(" "));`,
    expectedOutput: `grey green red orange`
  },
  {
    title: `Write the guard for an API error body`,
    task: `Write isApiError(value: unknown): value is ApiError for an interface with a numeric code and a string message. Loop over three unknown replies and print either the error or "not an api error".`,
    hint: `Build it from typeof object, not null, then "code" in value and typeof value.code, and the same for message.`,
    solution: `// unknown is allowed here: it is the subject of this lesson
interface ApiError { code: number; message: string }

function isApiError(value: unknown): value is ApiError {
  return typeof value === "object" && value !== null
    && "code" in value && typeof value.code === "number"
    && "message" in value && typeof value.message === "string";
}

const replies: unknown[] = [{ code: 404, message: "no such order" }, { orderId: 3 }, "oops"];
for (const reply of replies) {
  console.log(isApiError(reply) ? \`error \${reply.code}: \${reply.message}\` : "not an api error");
}`,
    expectedOutput: `error 404: no such order
not an api error
not an api error`
  },
  {
    title: `A generic parser that trusts a guard, not a cast`,
    task: `Write parseWith<T>(text: string, guard: (value: unknown) => value is T): T that parses JSON into unknown, throws a TypeError when the guard fails and returns the narrowed value otherwise. Test it with a Delivery interface, once with valid text and once with invalid text.`,
    hint: `Declare the parsed value as const raw: unknown. After if (!guard(raw)) throw ..., raw has type T for the rest of the function.`,
    solution: `// unknown is allowed here: it is the subject of this lesson
interface Delivery { id: string; attempts: number }

function parseWith<T>(text: string, guard: (value: unknown) => value is T): T {
  const raw: unknown = JSON.parse(text);
  if (!guard(raw)) throw new TypeError("response did not match the expected shape");
  return raw;
}

const isDelivery = (value: unknown): value is Delivery =>
  typeof value === "object" && value !== null
  && "id" in value && typeof value.id === "string"
  && "attempts" in value && typeof value.attempts === "number";

console.log(parseWith('{"id": "d1", "attempts": 2}', isDelivery).attempts);
try {
  parseWith('{"id": 1}', isDelivery);
} catch (err) {
  console.log(err instanceof Error ? err.message : "unknown failure");
}`,
    expectedOutput: `2
response did not match the expected shape`
  }
];
