import { TypeScriptExercise } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptExercise[] = [
  {
    title: `Build it and compare`,
    task: `Define MyRequired yourself and apply it to a type for a vinyl record with a title, an optional year and an optional condition. Print a sentence that uses all three without any check for undefined.`,
    hint: `The minus sign goes directly in front of the question mark, after the closing bracket.`,
    solution: `type MyRequired<T> = { [K in keyof T]-?: T[K] };

interface Vinyl {
  title: string;
  year?: number;
  condition?: "mint" | "worn";
}

function shelfCard(item: MyRequired<Vinyl>): string {
  return \`\${item.title}, \${item.year.toFixed(0)}, \${item.condition.toUpperCase()}\`;
}

console.log(shelfCard({ title: "Slow Harbour", year: 1977, condition: "mint" }));`,
    expectedOutput: `Slow Harbour, 1977, MINT`
  },
  {
    title: `Resolve search options`,
    task: `Write resolveSearch(options) for a search box with a term and optional page, pageSize and sortBy. The page may not be lower than 1. Return the complete type and print two resolved objects.`,
    hint: `Use ?? for the defaults and Math.max for the lower limit.`,
    solution: `interface SearchOptions {
  term: string;
  page?: number;
  pageSize?: number;
  sortBy?: "relevance" | "date";
}

function resolveSearch(options: SearchOptions): Required<SearchOptions> {
  return {
    term: options.term.trim(),
    page: Math.max(options.page ?? 1, 1),
    pageSize: options.pageSize ?? 20,
    sortBy: options.sortBy ?? "relevance",
  };
}

console.log(resolveSearch({ term: " kayak " }));
console.log(resolveSearch({ term: "tide", page: -2, sortBy: "date" }));`,
    expectedOutput: `{ term: 'kayak', page: 1, pageSize: 20, sortBy: 'relevance' }
{ term: 'tide', page: 1, pageSize: 20, sortBy: 'date' }`
  },
  {
    title: `A generic completeness check`,
    task: `Write hasKeys(value, keys) as a type predicate. It returns true when none of the listed keys is undefined, and it narrows the value so that these keys are required. Use it to filter a list of sensor readings.`,
    hint: `The return type is value is T & Required<Pick<T, K>>. Let the compiler infer K from the array of keys.`,
    solution: `function hasKeys<T extends object, K extends keyof T>(
  value: T,
  keys: readonly K[],
): value is T & Required<Pick<T, K>> {
  return keys.every((key) => value[key] !== undefined);
}

interface Reading {
  sensor: string;
  celsius?: number;
  battery?: number;
}

const readings: Reading[] = [
  { sensor: "north", celsius: 4.5 },
  { sensor: "south", battery: 80 },
];

for (const reading of readings) {
  if (hasKeys(reading, ["celsius"])) {
    console.log(reading.sensor, reading.celsius.toFixed(1));
  }
}`,
    expectedOutput: `north 4.5`
  },
  {
    title: `Find the optional keys`,
    task: `Write a type OptionalKeys<T> that produces the names of all optional properties, and use it to type an array of field names that a form should mark as "optional".`,
    hint: `Map every key with -? to itself or never. An empty object is assignable to Pick<T, K> only when K is optional.`,
    solution: `type OptionalKeys<T> = {
  [K in keyof T]-?: {} extends Pick<T, K> ? K : never;
}[keyof T];

interface TripForm {
  destination: string;
  days: number;
  budget?: number;
  remarks?: string;
}

const optionalFields: OptionalKeys<TripForm>[] = ["budget", "remarks"];
console.log(optionalFields.map((field) => \`\${field} (optional)\`).join(", "));`,
    expectedOutput: `budget (optional), remarks (optional)`
  }
];
