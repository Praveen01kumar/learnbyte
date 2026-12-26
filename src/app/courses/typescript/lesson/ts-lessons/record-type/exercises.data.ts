import { TypeScriptExercise } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptExercise[] = [
  {
    title: `Shipping zones`,
    task: `Create a union of three shipping zones and a Record with the price in cents for each. Write quote(zone, parcels) that returns the total as a string with two decimals.`,
    hint: `Index the table with the zone parameter. No check is needed if the parameter has the union type.`,
    solution: `type Zone = "city" | "country" | "world";

const priceCents: Record<Zone, number> = { city: 390, country: 650, world: 1890 };

function quote(zone: Zone, parcels: number): string {
  return ((priceCents[zone] * parcels) / 100).toFixed(2);
}

console.log(quote("country", 2));`,
    expectedOutput: `13.00`
  },
  {
    title: `Count words safely`,
    task: `Write wordCounts(text) that returns how often each word occurs, ignoring case. It must give the right answer for the sentence "The constructor calls the other constructor".`,
    hint: `An ordinary {} already has something called constructor. Object.create(null) does not.`,
    solution: `function wordCounts(text: string): Record<string, number> {
  const counts: Record<string, number> = Object.create(null);
  for (const word of text.toLowerCase().split(/\\s+/)) {
    counts[word] = (counts[word] ?? 0) + 1;
  }
  return counts;
}

const counts = wordCounts("The constructor calls the other constructor");
console.log(counts["the"], counts["constructor"], counts["calls"]);`,
    expectedOutput: `2 2 1`
  },
  {
    title: `Invert a table`,
    task: `Write invert(table) for a Record whose keys and values are both string literals. The result maps each value back to its key, and both directions keep their literal types.`,
    hint: `Use two type parameters, K extends string and V extends string. The return type is Record<V, K>.`,
    solution: `function invert<K extends string, V extends string>(table: Record<K, V>): Record<V, K> {
  const result = {} as Record<V, K>;
  for (const key in table) {
    result[table[key]] = key;
  }
  return result;
}

const morse = { e: ".", t: "-", a: ".-" } as const;
const letters = invert(morse);
console.log(letters["."], letters[".-"]);`,
    expectedOutput: `e a`
  },
  {
    title: `Validate a complete config`,
    task: `A JSON text should contain a number for each of the levels low, mid and high. Write parseLevels(text) that returns a Record<Level, number> or throws an error naming the first missing level.`,
    hint: `Parse into unknown, make sure it is an object, then walk through the constant list of levels.`,
    solution: `const levels = ["low", "mid", "high"] as const;
type Level = (typeof levels)[number];

function parseLevels(text: string): Record<Level, number> {
  const data: unknown = JSON.parse(text);
  if (typeof data !== "object" || data === null) throw new Error("not an object");
  const found = new Map<string, unknown>(Object.entries(data));
  const result: Record<Level, number> = { low: 0, mid: 0, high: 0 };
  for (const level of levels) {
    const value = found.get(level);
    if (typeof value !== "number") throw new Error(\`missing level: \${level}\`);
    result[level] = value;
  }
  return result;
}

console.log(parseLevels('{"low":1,"mid":5,"high":9}'));
try {
  parseLevels('{"low":1,"high":9}');
} catch (error) {
  console.log(error instanceof Error ? error.message : "failed");
}`,
    expectedOutput: `{ low: 1, mid: 5, high: 9 }
missing level: mid`
  }
];
