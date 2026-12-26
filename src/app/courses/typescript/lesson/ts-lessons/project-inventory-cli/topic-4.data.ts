import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `4. Keeping the stock in a JSON file`,
  level: `intermediate`,
  paragraphs: [
    `Between two runs a command line tool forgets everything, so the stock has to go to disk. JSON is a good choice for a small tool: people can read it, repair it and put it under version control.`,
    `A Map does not survive JSON.stringify, it becomes {}. Write a list of items and build the Map again after reading. Put the list in an object with a version number. When you need another format in two years, the number tells the program what it has in front of it.`,
    `Reading is the untrusted direction. Somebody has opened the file in an editor, or a sync tool has mixed two versions. Check each item by hand, or use a schema like the one from the schema validator project, and name the bad entry in the message. Never repair silently.`
  ],
  analogy: `When you come back from holiday, you look into the fridge before you cook. You put the things in there yourself, and still you check the milk.`,
  wrongCode: `interface StockItem {
  code: string;
  count: number;
}

const shelf = new Map<string, StockItem>([["gauge-pin", { code: "gauge-pin", count: 80 }]]);
const saved = JSON.stringify(shelf);
const loaded = JSON.parse(saved) as Map<string, StockItem>;
console.log(saved);
console.log(loaded.get("gauge-pin"));`,
  compilerError: `No compiler error. At runtime:
{}
TypeError: loaded.get is not a function`,
  code: `interface StockItem {
  readonly code: string;
  readonly count: number;
}

function isItem(entry: unknown): entry is StockItem {
  return (
    typeof entry === "object" && entry !== null &&
    "code" in entry && typeof entry.code === "string" &&
    "count" in entry && typeof entry.count === "number" && Number.isInteger(entry.count) && entry.count >= 0
  );
}

function fromText(text: string): Map<string, StockItem> {
  const data: unknown = JSON.parse(text);
  if (typeof data !== "object" || data === null || !("version" in data) || !("items" in data)) throw new Error("not a stock file");
  if (data.version !== 1) throw new Error(\`stock file version \${String(data.version)} is not supported\`);
  if (!Array.isArray(data.items)) throw new Error("items must be a list");
  const items: unknown[] = data.items;
  return new Map(
    items.map((entry, index) => {
      if (!isItem(entry)) throw new Error(\`item \${index + 1} is damaged\`);
      return [entry.code, entry];
    }),
  );
}
const toText = (stock: ReadonlyMap<string, StockItem>) => JSON.stringify({ version: 1, items: [...stock.values()] });

const saved = toText(new Map([["gauge-pin", { code: "gauge-pin", count: 80 }]]));
console.log(saved);
console.log(fromText(saved).get("gauge-pin"));
for (const text of ['{"version":2,"items":[]}', '{"version":1,"items":[{"code":"tympan","count":-1}]}']) {
  try {
    fromText(text);
  } catch (error) {
    console.log(error instanceof Error ? error.message : error);
  }
}`,
  compilerResult: `No errors.`,
  output: `{"version":1,"items":[{"code":"gauge-pin","count":80}]}
{ code: 'gauge-pin', count: 80 }
stock file version 2 is not supported
item 1 is damaged`,
  note: `For the real file use JSON.stringify(data, null, 2). The indentation costs a few bytes and makes changes readable in version control.`,
  mistakes: [
    `Starting with an empty stock when the file is damaged. The next save then overwrites what could have been rescued.`,
    `Leaving out the version because there is only one. The second one always comes.`
  ],
  edgeCases: [
    `Two items with the same code would silently collapse into one in the Map. Compare the sizes if people edit the file by hand.`
  ],
  subsections: [
    {
      heading: `4.1 The first run has no file yet`,
      level: `beginner`,
      paragraphs: [
        `On the first day there is no stock file. That is no error, it is an empty workshop. The code ENOENT marks this case, and only this case leads to an empty stock. Every other failure is passed on.`,
        `Treat the reading as a small function with a fallback, separate from the checking. You then have one place that knows about disks and one that knows about formats.`
      ],
      analogy: `A new notebook has empty pages, and nobody brings it back to the shop for that. A notebook with torn out pages is another story.`,
      wrongCode: `import { readFile } from "node:fs/promises";

const text = await readFile("stock.json", "utf8").catch(() => undefined);
console.log(text.length);`,
      compilerError: `index.ts(4,13): error TS18048: 'text' is possibly 'undefined'.`,
      code: `import { readFile, rm, writeFile } from "node:fs/promises";

async function readIfThere(path: string): Promise<string | undefined> {
  try {
    return await readFile(path, "utf8");
  } catch (error) {
    if (error instanceof Error && "code" in error && error.code === "ENOENT") return undefined;
    throw error;
  }
}

const file = "type-cases.json";
console.log((await readIfThere(file)) ?? "first run, nothing stored");
await writeFile(file, '["Garamond 12"]');
console.log((await readIfThere(file)) ?? "first run, nothing stored");
await rm(file);`,
      compilerResult: `No errors.`,
      output: `first run, nothing stored
["Garamond 12"]`,
      note: `The wrong version hides more than the missing file. catch(() => undefined) also turns a permission problem into "nothing there".`
    },
    {
      heading: `4.2 Saving without a half-written file`,
      level: `advanced`,
      paragraphs: [
        `writeFile empties the file first and fills it afterwards. If the machine is switched off in between, the stock is gone. The usual remedy: write a second file in the same folder, and rename it over the first one when it is complete. A rename within a file system replaces the target in one step, so a reader sees the old content or the new, never a mixture.`,
        `What this does not solve is two people booking at the same time. Both read the old state, and the later save wins. For a tool on one desk that is acceptable. If it is not, you have reached the point where a database such as SQLite is the better file.`
      ],
      analogy: `When you copy out a recipe card, you throw away the stained old one after the new one is finished, and not before.`,
      wrongCode: `import { rename, writeFile } from "node:fs/promises";

async function save(path: string, data: object): Promise<void> {
  await writeFile(\`\${path}.new\`, data);
  await rename(\`\${path}.new\`, path);
}`,
      compilerError: `index.ts(4,34): error TS2345: Argument of type 'object' is not assignable to parameter of type 'string | ArrayBufferView | Iterable<string | ArrayBufferView> | AsyncIterable<string | ArrayBufferView> | Stream'.`,
      code: `import { readFile, readdir, rename, rm, writeFile } from "node:fs/promises";

async function save(path: string, data: object): Promise<void> {
  const draft = \`\${path}.new\`;
  try {
    await writeFile(draft, JSON.stringify(data, null, 2) + "\\n", "utf8");
    await rename(draft, path);
  } catch (error) {
    await rm(draft, { force: true });
    throw error;
  }
}

await save("paper.json", { reams: 12 });
await save("paper.json", { reams: 9 });
console.log((await readFile("paper.json", "utf8")).trimEnd());
console.log((await readdir(".")).filter((name) => name.startsWith("paper")));
await rm("paper.json");`,
      compilerResult: `No errors.`,
      output: `{
  "reams": 9
}
[ 'paper.json' ]`,
      note: `The draft has to be in the same folder. A rename from the system's temp folder may cross to another disk, and then it fails with EXDEV.`
    }
  ]
};
