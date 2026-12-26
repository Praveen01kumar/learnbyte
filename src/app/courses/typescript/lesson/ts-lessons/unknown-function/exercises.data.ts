import { TypeScriptExercise } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptExercise[] = [
  {
    title: `Count what you can`,
    task: `Write lengthOf(value) with an unknown parameter. It returns the length for strings and arrays, the number of keys for other objects, and 0 for everything else, including null.`,
    hint: `Test null before typeof "object", and arrays before other objects.`,
    solution: `function lengthOf(value: unknown): number {
  if (typeof value === "string" || Array.isArray(value)) return value.length;
  if (typeof value === "object" && value !== null) return Object.keys(value).length;
  return 0;
}

console.log(lengthOf("harp"), lengthOf([1, 2]), lengthOf({ a: 1 }), lengthOf(null), lengthOf(9));`,
    expectedOutput: `4 2 1 0 0`
  },
  {
    title: `Tolerant catch`,
    task: `Write tryOr(action, fallback), which calls action and returns its result, or the fallback if it throws. In that case it prints the reason, whatever was thrown. Try it with an Error, a thrown string and a success.`,
    hint: `One type parameter for the result, unknown for the caught value.`,
    solution: `function tryOr<T>(action: () => T, fallback: T): T {
  try {
    return action();
  } catch (thrown) {
    const reason = thrown instanceof Error ? thrown.message : String(thrown);
    console.log("failed:", reason);
    return fallback;
  }
}

const boom = (reason: unknown) => (): number => {
  throw reason;
};

console.log(tryOr(boom(new Error("no signal")), -1));
console.log(tryOr(boom("jammed"), -2));
console.log(tryOr(() => 7, 0));`,
    expectedOutput: `failed: no signal
-1
failed: jammed
-2
7`
  },
  {
    title: `Parser for one of several words`,
    task: `Write oneOf(...words), which returns a parser of type (input: unknown) => the union of the words, or throws an Error listing the allowed words. Use it for "matte" and "glossy".`,
    hint: `A type parameter with extends string keeps the literal types. find gives you a value that already has the right type.`,
    solution: `function oneOf<Word extends string>(...words: Word[]): (input: unknown) => Word {
  return (input) => {
    const match = words.find((word) => word === input);
    if (match === undefined) throw new Error(\`expected one of \${words.join(", ")}\`);
    return match;
  };
}

const parseFinish = oneOf("matte", "glossy");
const finish: "matte" | "glossy" = parseFinish("matte");
console.log(finish);
try {
  parseFinish("sticky");
} catch (error) {
  console.log(error instanceof Error ? error.message : "failed");
}`,
    expectedOutput: `matte
expected one of matte, glossy`
  },
  {
    title: `Object parser from field parsers`,
    task: `Write objectOf(fields), where fields is an object of parsers. The result is a parser for an object with exactly these fields, with the types inferred. Test it with a text field and a number field, once with correct data and once with a wrong one.`,
    hint: `A mapped type { [K in keyof T]: Parser<T[K]> } for the parameter lets TypeScript infer T. For building the result an assertion at the end is acceptable, as you have checked every field.`,
    solution: `type Parser<T> = (input: unknown) => T;

const asText: Parser<string> = (input) => {
  if (typeof input !== "string") throw new Error("expected text");
  return input;
};
const asNumber: Parser<number> = (input) => {
  if (typeof input !== "number") throw new Error("expected number");
  return input;
};

function objectOf<T extends object>(fields: { [K in keyof T]: Parser<T[K]> }): Parser<T> {
  return (input) => {
    if (typeof input !== "object" || input === null) throw new Error("expected object");
    const source = new Map<string, unknown>(Object.entries(input));
    const parsers = Object.entries<Parser<unknown>>(fields);
    return Object.fromEntries(parsers.map(([key, parse]) => [key, parse(source.get(key))])) as T;
  };
}

const parseBoat = objectOf({ name: asText, metres: asNumber });
const boat = parseBoat({ name: "Tern", metres: 7.5, extra: true });
console.log(boat.name.toUpperCase(), boat.metres + 1, Object.keys(boat));
try {
  parseBoat({ name: "Gull", metres: "long" });
} catch (error) {
  console.log(error instanceof Error ? error.message : "failed");
}`,
    expectedOutput: `TERN 8.5 [ 'name', 'metres' ]
expected number`
  }
];
