import { TypeScriptExercise } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptExercise[] = [
  {
    title: `Column names from a row`,
    task: `Given an interface Book with title, pages and year, write a sortBy function that accepts rows and only real column names. Print the titles sorted by pages.`,
    hint: `Use keyof for the parameter and compare the two values with < and >.`,
    solution: `interface Book {
  title: string;
  pages: number;
  year: number;
}

function sortBy(rows: Book[], column: keyof Book): Book[] {
  return [...rows].sort((a, b) => (a[column] < b[column] ? -1 : a[column] > b[column] ? 1 : 0));
}

const shelf: Book[] = [
  { title: "Salt Roads", pages: 412, year: 2011 },
  { title: "Small Harbours", pages: 96, year: 2019 },
];
console.log(sortBy(shelf, "pages").map((book) => book.title));`,
    expectedOutput: `[ 'Small Harbours', 'Salt Roads' ]`
  },
  {
    title: `Getter object`,
    task: `Write a type Getters that turns each property into a method: price becomes getPrice returning a number. Implement it by hand for one object and call both getters.`,
    hint: `Remap the key with as, a template literal and Capitalize.`,
    solution: `type Getters<T> = { [K in keyof T as \`get\${Capitalize<string & K>}\`]: () => T[K] };

interface Ticket {
  price: number;
  row: string;
}

const ticket: Ticket = { price: 14, row: "F" };
const getters: Getters<Ticket> = {
  getPrice: () => ticket.price,
  getRow: () => ticket.row,
};
console.log(getters.getPrice(), getters.getRow());`,
    expectedOutput: `14 F`
  },
  {
    title: `Events with typed payloads`,
    task: `Start from an event map with a payload type per event. Derive a union of { type, payload } objects from it and write a describe function that switches over the union.`,
    hint: `Map every key to an object type, then index the result with the keys.`,
    solution: `interface KitchenEvents {
  ordered: { table: number };
  served: { table: number; minutes: number };
}

type KitchenEvent = {
  [Name in keyof KitchenEvents]: { type: Name; payload: KitchenEvents[Name] };
}[keyof KitchenEvents];

function describe(event: KitchenEvent): string {
  switch (event.type) {
    case "ordered":
      return \`table \${event.payload.table} ordered\`;
    case "served":
      return \`table \${event.payload.table} served after \${event.payload.minutes} min\`;
  }
}

console.log(describe({ type: "ordered", payload: { table: 4 } }));
console.log(describe({ type: "served", payload: { table: 4, minutes: 18 } }));`,
    expectedOutput: `table 4 ordered
table 4 served after 18 min`
  },
  {
    title: `Read a dotted path`,
    task: `Write a type PathValue that takes an object type and a path like "engine.hours" and gives the type found there. Use it in the return type of a read function.`,
    hint: `Match the path against a template with two infer holes and recurse with the rest.`,
    solution: `type PathValue<T, Path extends string> =
  Path extends \`\${infer Head}.\${infer Tail}\`
    ? Head extends keyof T ? PathValue<T[Head], Tail> : never
    : Path extends keyof T ? T[Path] : never;

function read<T extends object, Path extends string>(source: T, path: Path): PathValue<T, Path> {
  let current: unknown = source;
  for (const part of path.split(".")) {
    current = (current as Record<string, unknown>)[part];
  }
  return current as PathValue<T, Path>;
}

const boat = { name: "Alke", engine: { hours: 1240, fuel: "diesel" } };
const hours: number = read(boat, "engine.hours");
console.log(hours + 10, read(boat, "name").toUpperCase());`,
    expectedOutput: `1250 ALKE`
  }
];
