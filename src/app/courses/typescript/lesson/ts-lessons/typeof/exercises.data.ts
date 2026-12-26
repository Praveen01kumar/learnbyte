import { TypeScriptExercise } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptExercise[] = [
  {
    title: `Second set of defaults`,
    task: `Given a constant with the settings of a reader app, derive its type and write a function that merges partial changes into the defaults.`,
    hint: `Partial<typeof defaults> describes the changes.`,
    solution: `const defaults = { fontSize: 16, serif: true, theme: "paper" };
type ReaderSettings = typeof defaults;

function withDefaults(changes: Partial<ReaderSettings>): ReaderSettings {
  return { ...defaults, ...changes };
}

console.log(withDefaults({ theme: "night" }));
console.log(withDefaults({ fontSize: 20, serif: false }).fontSize);`,
    expectedOutput: `{ fontSize: 16, serif: true, theme: 'night' }
20`
  },
  {
    title: `Union from a constant`,
    task: `From a const array with the names of four compass directions, derive the union type and write opposite(direction), which returns the opposite direction. Use the order in the array.`,
    hint: `The index of the opposite direction is two further, modulo four.`,
    solution: `const directions = ["north", "east", "south", "west"] as const;
type Direction = (typeof directions)[number];

function opposite(direction: Direction): Direction {
  const index = directions.indexOf(direction);
  return directions[(index + 2) % directions.length];
}

console.log(opposite("north"), opposite("west"));`,
    expectedOutput: `south east`
  },
  {
    title: `Describe any value`,
    task: `JavaScript's typeof says "object" for null and arrays. Write describeValue(value) that returns "null", "list", or the ordinary typeof result, and derive its return type from the function for a counting table.`,
    hint: `ReturnType<typeof describeValue> works best if the function returns literal types.`,
    solution: `function describeValue(value: unknown) {
  if (value === null) return "null" as const;
  if (Array.isArray(value)) return "list" as const;
  return typeof value;
}

type ValueKind = ReturnType<typeof describeValue>;

const seen = new Map<ValueKind, number>();
for (const value of [null, [1, 2], "text", 4, {}, "more"]) {
  const kind = describeValue(value);
  seen.set(kind, (seen.get(kind) ?? 0) + 1);
}
console.log([...seen].map(([kind, count]) => \`\${kind}:\${count}\`).join(" "));`,
    expectedOutput: `null:1 list:1 string:2 number:1 object:1`
  },
  {
    title: `Registry of classes`,
    task: `Create two exporter classes with a static label and an export method. Put the classes into a table and write createExporter(name), whose return type is the instance of the chosen class.`,
    hint: `InstanceType of the table type at the key. Inside, one assertion is enough.`,
    solution: `class CsvExporter {
  static readonly label = "Comma separated";
  export(rows: string[][]): string {
    return rows.map((row) => row.join(",")).join("\\n");
  }
}
class CountExporter {
  static readonly label = "Row count";
  export(rows: string[][]): number {
    return rows.length;
  }
}

const exporters = { csv: CsvExporter, count: CountExporter };
type Exporters = typeof exporters;

function createExporter<Name extends keyof Exporters>(name: Name): InstanceType<Exporters[Name]> {
  return new exporters[name]() as InstanceType<Exporters[Name]>;
}

const rows = [["fern", "4"], ["moss", "9"]];
console.log(createExporter("csv").export(rows));
console.log(createExporter("count").export(rows) + 1, exporters.count.label);`,
    expectedOutput: `fern,4
moss,9
3 Row count`
  }
];
