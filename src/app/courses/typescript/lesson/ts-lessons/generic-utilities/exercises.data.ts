import { TypeScriptExercise } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptExercise[] = [
  {
    title: `Unique by key`,
    task: `Write uniqueBy(items, keyOf) that keeps the first element for every key and preserves the order. Use it to remove double entries from a list of stops that differ only in upper and lower case.`,
    hint: `Remember the keys you have seen in a Set. Its element type is the second type parameter.`,
    solution: `function uniqueBy<Item, Key>(items: readonly Item[], keyOf: (item: Item) => Key): Item[] {
  const seen = new Set<Key>();
  return items.filter((item) => {
    const key = keyOf(item);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

const stops = ["Dam", "Artis", "DAM", "Westerpark", "artis"];
console.log(uniqueBy(stops, (stop) => stop.toLowerCase()));`,
    expectedOutput: `[ 'Dam', 'Artis', 'Westerpark' ]`
  },
  {
    title: `Catch it`,
    task: `Write tryResult(work) that runs a function and returns a Result with its value or an Error. Values thrown that are not errors must be converted. Test it with JSON.parse on valid and invalid text.`,
    hint: `The type parameter comes from the return type of the callback. Annotate the callback's return type as unknown for JSON.parse.`,
    solution: `type Result<Value, Problem> = { ok: true; value: Value } | { ok: false; problem: Problem };

function tryResult<Value>(work: () => Value): Result<Value, Error> {
  try {
    return { ok: true, value: work() };
  } catch (error) {
    return { ok: false, problem: error instanceof Error ? error : new Error(String(error)) };
  }
}

for (const text of ['{"km":4}', "{km"]) {
  const parsed = tryResult((): unknown => JSON.parse(text));
  console.log(parsed.ok ? parsed.value : parsed.problem.name);
}`,
    expectedOutput: `{ km: 4 }
SyntaxError`
  },
  {
    title: `Invert a record`,
    task: `Write invert(record) which swaps the keys and values of a record of strings. The result type must name the exact keys and values if the record was declared with as const.`,
    hint: `A mapped type with key renaming does it: { [Key in keyof Source as Source[Key]]: Key }. The constraint is Record<string, string>.`,
    solution: `type Inverted<Source extends Record<string, string>> = { [Key in keyof Source as Source[Key]]: Key };

function invert<Source extends Record<string, string>>(source: Source): Inverted<Source> {
  return Object.fromEntries(Object.entries(source).map(([key, value]) => [value, key])) as Inverted<Source>;
}

const codes = { amsterdam: "AMS", utrecht: "UTC" } as const;
const cities = invert(codes);
const capital: "amsterdam" = cities.AMS;
console.log(capital, cities.UTC);`,
    expectedOutput: `amsterdam utrecht`
  },
  {
    title: `A typed test for your helper`,
    task: `Take uniqueBy from the first exercise as a pattern and write lastBy(items, matches), which returns the last matching element or undefined. Add two type tests: the return type for a list of numbers is number | undefined, and a callback treating a number as a string is refused.`,
    hint: `Use Expect and Equal for the first test and // @ts-expect-error for the second. Put the forbidden call in a function that nobody calls.`,
    solution: `type Equal<Left, Right> =
  (<T>() => T extends Left ? 1 : 2) extends (<T>() => T extends Right ? 1 : 2) ? true : false;
type Expect<Check extends true> = Check;

function lastBy<Item>(items: readonly Item[], matches: (item: Item) => boolean): Item | undefined {
  for (let index = items.length - 1; index >= 0; index--) {
    if (matches(items[index])) return items[index];
  }
  return undefined;
}

const lastLong = lastBy([4, 11, 9, 2], (km) => km > 5);
export type LastByCheck = Expect<Equal<typeof lastLong, number | undefined>>;

export function mustNotCompile(): void {
  // @ts-expect-error numbers have no toUpperCase
  lastBy([1, 2], (km) => km.toUpperCase() === "");
}

console.log(lastLong, lastBy<number>([], () => true));`,
    expectedOutput: `9 undefined`
  }
];
