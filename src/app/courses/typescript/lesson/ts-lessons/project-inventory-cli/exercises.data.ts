import { TypeScriptExercise } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptExercise[] = [
  {
    title: `Suggest the code that was meant`,
    task: `When a code is unknown, offer the nearest existing one. Write suggest(code, known) that returns the first known code which has the same letters in another order, or undefined. Use it for "ink-rde" and "glue".`,
    hint: `Sort the characters of both codes and compare the results.`,
    solution: `const sortedLetters = (code: string): string => [...code.toLowerCase()].sort().join("");

function suggest(code: string, known: readonly string[]): string | undefined {
  const wanted = sortedLetters(code);
  return known.find((candidate) => sortedLetters(candidate) === wanted);
}

const known = ["ink-red", "ink-blue", "paper-a3"];
for (const code of ["ink-rde", "glue"]) {
  const hint = suggest(code, known);
  console.log(\`no item "\${code}"\${hint ? \`, did you mean \${hint}?\` : ""}\`);
}`,
    expectedOutput: `no item "ink-rde", did you mean ink-red?
no item "glue"`
  },
  {
    title: `A sort option with fixed words`,
    task: `The list command shall understand --sort code and --sort count. Write a guard for the two words, derive the union from a constant array, and sort a copy of the items. An unknown word gives a message that lists the possible ones.`,
    hint: `as const on the array and typeof sortKeys[number] give you the union.`,
    solution: `interface Item {
  code: string;
  count: number;
}
const sortKeys = ["code", "count"] as const;
type SortKey = (typeof sortKeys)[number];

const isSortKey = (text: string): text is SortKey => sortKeys.some((key) => key === text);

const comparers: Record<SortKey, (a: Item, b: Item) => number> = {
  code: (a, b) => (a.code < b.code ? -1 : a.code > b.code ? 1 : 0),
  count: (a, b) => a.count - b.count,
};

function sorted(items: readonly Item[], text: string): Item[] | string {
  return isSortKey(text) ? [...items].sort(comparers[text]) : \`--sort needs one of: \${sortKeys.join(", ")}\`;
}

const items = [{ code: "tympan", count: 3 }, { code: "furniture", count: 40 }, { code: "leading", count: 12 }];
for (const text of ["code", "count", "colour"]) {
  const result = sorted(items, text);
  console.log(typeof result === "string" ? result : result.map((item) => item.code).join(" < "));
}`,
    expectedOutput: `furniture < leading < tympan
tympan < leading < furniture
--sort needs one of: code, count`
  },
  {
    title: `Read an old file version`,
    task: `Version 1 stored only code and count, version 2 adds orderAt. Write upgrade(file) that takes a union of both file types and returns version 2, with 0 for the missing level. A file that already has version 2 is returned as it is.`,
    hint: `The version number is the discriminant. Compare it and TypeScript knows the type of the items.`,
    solution: `interface FileV1 {
  version: 1;
  items: { code: string; count: number }[];
}
interface FileV2 {
  version: 2;
  items: { code: string; count: number; orderAt: number }[];
}

function upgrade(file: FileV1 | FileV2): FileV2 {
  if (file.version === 2) return file;
  return { version: 2, items: file.items.map((item) => ({ ...item, orderAt: 0 })) };
}

const old: FileV1 = { version: 1, items: [{ code: "ink-blue", count: 3 }] };
const current = upgrade(old);
console.log(JSON.stringify(current));
console.log(upgrade(current) === current);`,
    expectedOutput: `{"version":2,"items":[{"code":"ink-blue","count":3,"orderAt":0}]}
true`
  },
  {
    title: `A dry run without touching the commands`,
    task: `Add --dry-run to every command without changing one of them. Write dryRun(store), which returns a store that loads normally but reports how many items it would save instead of saving them.`,
    hint: `The result has the same type Store. The commands cannot tell the difference, and need not.`,
    solution: `interface Store {
  load: () => Promise<ReadonlyMap<string, number>>;
  save: (counts: ReadonlyMap<string, number>) => Promise<void>;
}

function dryRun(store: Store, remark: (text: string) => void): Store {
  return {
    load: store.load,
    save: async (counts) => remark(\`dry run: \${counts.size} item(s) not saved\`),
  };
}

let disk: ReadonlyMap<string, number> = new Map([["bone-folder", 7]]);
const real: Store = {
  load: async () => disk,
  save: async (counts) => {
    disk = counts;
  },
};

async function takeOne(store: Store): Promise<void> {
  const counts = await store.load();
  await store.save(new Map(counts).set("bone-folder", (counts.get("bone-folder") ?? 0) - 1));
}

await takeOne(dryRun(real, console.log));
console.log(disk.get("bone-folder"));
await takeOne(real);
console.log(disk.get("bone-folder"));`,
    expectedOutput: `dry run: 1 item(s) not saved
7
6`
  }
];
