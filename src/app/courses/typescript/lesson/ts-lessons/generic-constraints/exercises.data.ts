import { TypeScriptExercise } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptExercise[] = [
  {
    title: `The longer one`,
    task: `Write longer(first, second) that returns whichever argument has the greater length. It must work for strings, arrays and any object with a numeric length, and return the original type. Test it with two arrays and call an array method on the result.`,
    hint: `The body only reads length, so the constraint has a single property.`,
    solution: `function longer<Item extends { length: number }>(first: Item, second: Item): Item {
  return first.length >= second.length ? first : second;
}

const route = longer(["Hall A", "Shop"], ["Hall A", "Hall B", "Garden"]);
console.log(route.slice(1).join(" > "));
console.log(longer("fresco", "etching").toUpperCase());`,
    expectedOutput: `Hall B > Garden
ETCHING`
  },
  {
    title: `Pick fields by name`,
    task: `Write project(row, keys) that returns a new object with only the listed keys. The return type should be Pick<Row, Key>, and unknown keys must be refused. Print the result for two of three fields.`,
    hint: `Key extends keyof Row is inferred from an array readonly Key[]. Building the object step by step requires one assertion on the empty start object.`,
    solution: `function project<Row extends object, Key extends keyof Row>(row: Row, keys: readonly Key[]): Pick<Row, Key> {
  const result = {} as Pick<Row, Key>;
  for (const key of keys) result[key] = row[key];
  return result;
}

const ticket = { code: "T-19", price: 14, holder: "Anouk" };
const receipt = project(ticket, ["code", "price"]);
console.log(receipt, receipt.price * 2);`,
    expectedOutput: `{ code: 'T-19', price: 14 } 28`
  },
  {
    title: `Sort by a comparable column`,
    task: `Write sortByColumn(rows, key, direction) which sorts by a column holding strings or numbers. Columns with other types must be a compile error, and the rows keep their full type.`,
    hint: `Constrain the rows with the key: Row extends Record<Key, string | number>. Compare with < and >, which work for both.`,
    solution: `function sortByColumn<Key extends PropertyKey, Row extends Record<Key, string | number>>(
  rows: readonly Row[],
  key: Key,
  direction: "up" | "down" = "up",
): Row[] {
  const sign = direction === "up" ? 1 : -1;
  return [...rows].sort((a, b) => (a[key] < b[key] ? -sign : a[key] > b[key] ? sign : 0));
}

const rooms = [
  { room: "Etchings", area: 85, open: true },
  { room: "Armour", area: 140, open: false },
  { room: "Clocks", area: 60, open: true },
];

console.log(sortByColumn(rooms, "area", "down").map((entry) => entry.room));
console.log(sortByColumn(rooms, "room")[0].open);`,
    expectedOutput: `[ 'Armour', 'Etchings', 'Clocks' ]
false`
  },
  {
    title: `Fix the lying function`,
    task: `The function function rename<Doc extends { title: string }>(doc: Doc, title: string): Doc { return { title } } does not compile. Write a correct version whose return type is true even if the caller's title has a literal type. Prove that other fields survive.`,
    hint: `The title of the result is any string, not the caller's literal. Remove the old title from the type and add a new one.`,
    solution: `function rename<Doc extends { title: string }>(doc: Doc, title: string): Omit<Doc, "title"> & { title: string } {
  const { title: previous, ...rest } = doc;
  console.log(\`\${previous} -> \${title}\`);
  return { ...rest, title };
}

const flyer = { title: "Night of Clocks", copies: 300 } as const;
const renamed = rename(flyer, "Clockwork Evening");
console.log(renamed.title.length, renamed.copies);`,
    expectedOutput: `Night of Clocks -> Clockwork Evening
17 300`
  }
];
