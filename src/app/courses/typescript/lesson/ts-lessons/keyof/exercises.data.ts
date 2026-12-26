import { TypeScriptExercise } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptExercise[] = [
  {
    title: `Label a property`,
    task: `Write describeField(object, key) that returns a string such as "weight = 12". Only existing string keys may be passed.`,
    hint: `keyof T & string for the key, so that it can be used in a template literal.`,
    solution: `function describeField<T extends object>(source: T, key: keyof T & string): string {
  return \`\${key} = \${source[key]}\`;
}

const parcel = { weight: 12, fragile: true };
console.log(describeField(parcel, "weight"));
console.log(describeField(parcel, "fragile"));`,
    expectedOutput: `weight = 12
fragile = true`
  },
  {
    title: `Unique values of a column`,
    task: `Write uniqueBy(rows, key) that keeps the first row for each value of a property. Use it to get one flight per destination.`,
    hint: `A Set of the values already seen. Its element type is T[keyof T].`,
    solution: `function uniqueBy<T>(rows: readonly T[], key: keyof T): T[] {
  const seen = new Set<T[keyof T]>();
  return rows.filter((row) => {
    if (seen.has(row[key])) {
      return false;
    }
    seen.add(row[key]);
    return true;
  });
}

const flights = [
  { to: "Tallinn", hour: 7 },
  { to: "Riga", hour: 9 },
  { to: "Tallinn", hour: 16 },
];
console.log(uniqueBy(flights, "to").map((flight) => \`\${flight.to} \${flight.hour}:00\`));`,
    expectedOutput: `[ 'Tallinn 7:00', 'Riga 9:00' ]`
  },
  {
    title: `Increase only numbers`,
    task: `Write a type that gives the numeric property names of a warehouse item and a function addTo(item, key, amount) that returns a changed copy. Text properties must be rejected.`,
    hint: `Map each key to itself or never, and index the result with keyof.`,
    solution: `type NumericKeys<T> = { [K in keyof T]-?: T[K] extends number ? K : never }[keyof T];

interface StockItem {
  article: string;
  onShelf: number;
  reserved: number;
}

function addTo(item: StockItem, key: NumericKeys<StockItem>, amount: number): StockItem {
  return { ...item, [key]: item[key] + amount };
}

const gloves: StockItem = { article: "Gloves", onShelf: 40, reserved: 2 };
console.log(addTo(gloves, "reserved", 5));`,
    expectedOutput: `{ article: 'Gloves', onShelf: 40, reserved: 7 }`
  },
  {
    title: `Load saved column order`,
    task: `A string from storage contains a JSON array of column names. Return only the valid ones, each at most once, and append the missing columns at the end, so that every column appears exactly once.`,
    hint: `A Record over keyof gives the complete list. Treat the parsed value as unknown.`,
    solution: `interface Task {
  title: string;
  owner: string;
  due: string;
}

const taskColumns: Record<keyof Task, true> = { title: true, owner: true, due: true };
const allColumns = Object.keys(taskColumns) as (keyof Task)[];

function isTaskColumn(value: unknown): value is keyof Task {
  return typeof value === "string" && Object.hasOwn(taskColumns, value);
}

function restoreOrder(saved: string): (keyof Task)[] {
  const parsed: unknown = JSON.parse(saved);
  const valid = Array.isArray(parsed) ? parsed.filter(isTaskColumn) : [];
  return [...new Set([...valid, ...allColumns])];
}

console.log(restoreOrder('["due","colour","title","due"]'));
console.log(restoreOrder("{}"));`,
    expectedOutput: `[ 'due', 'title', 'owner' ]
[ 'title', 'owner', 'due' ]`
  }
];
