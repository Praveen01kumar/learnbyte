import { TypeScriptMiniProject } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptMiniProject = {
  title: `The finished stock tool`,
  description: [
    `All layers are assembled here in one file, separated by comments. In your own project each of them deserves a module: stock.ts for the rules, store.ts for the file, commands.ts for the table, and main.ts for the few lines at the end.`,
    `The program calls its own main function several times with prepared arguments, as if you had typed the commands one after another. It works on a file in a temporary folder, which it removes in the end. In a real tool the call would be main(process.argv.slice(2), fileStore("stock.json"), terminal), and the result would go to process.exitCode.`,
    `Good extensions are a command remove, a --json switch for list, and a journal that records each booking with its note.`
  ],
  code: `import { mkdtemp, readFile, rename, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { parseArgs } from "node:util";

// ---- stock.ts: the rules ----
interface StockItem {
  readonly code: string;
  readonly count: number;
  readonly orderAt: number;
}
type Stock = ReadonlyMap<string, StockItem>;
type Outcome =
  | { kind: "changed"; stock: Stock; text: string }
  | { kind: "shown"; text: string }
  | { kind: "refused"; text: string }
  | { kind: "bad-usage"; text: string };

function book(stock: Stock, code: string, change: number): Outcome {
  const item = stock.get(code);
  if (item === undefined) return { kind: "refused", text: \`no item "\${code}", create it with: stock new \${code}\` };
  const count = item.count + change;
  if (count < 0) return { kind: "refused", text: \`only \${item.count} of \${code} left\` };
  const hint = count <= item.orderAt ? ", time to order" : "";
  return { kind: "changed", stock: new Map(stock).set(code, { ...item, count }), text: \`\${code}: \${count}\${hint}\` };
}

// ---- store.ts: the file ----
interface Store {
  load: () => Promise<Stock>;
  save: (stock: Stock) => Promise<void>;
}
const isCount = (value: unknown): value is number => typeof value === "number" && Number.isInteger(value) && value >= 0;

function isItem(entry: unknown): entry is StockItem {
  return (
    typeof entry === "object" && entry !== null &&
    "code" in entry && typeof entry.code === "string" &&
    "count" in entry && isCount(entry.count) &&
    "orderAt" in entry && isCount(entry.orderAt)
  );
}

function fileStore(path: string): Store {
  return {
    async load() {
      const text = await readFile(path, "utf8").catch((error: NodeJS.ErrnoException) => {
        if (error.code === "ENOENT") return '{"version":1,"items":[]}';
        throw error;
      });
      const data: unknown = JSON.parse(text);
      if (typeof data !== "object" || data === null || !("version" in data) || !("items" in data)) throw new Error("not a stock file");
      if (data.version !== 1 || !Array.isArray(data.items)) throw new Error("unknown format of the stock file");
      const items: unknown[] = data.items;
      if (!items.every(isItem)) throw new Error("the stock file contains a damaged item");
      return new Map(items.map((item) => [item.code, item]));
    },
    async save(stock) {
      await writeFile(\`\${path}.new\`, JSON.stringify({ version: 1, items: [...stock.values()] }, null, 2));
      await rename(\`\${path}.new\`, path);
    },
  };
}

// ---- commands.ts: the table ----
type Options = Record<string, { readonly type: "string" | "boolean" }>;
type ValuesOf<O extends Options> = { readonly [N in keyof O]?: O[N]["type"] extends "boolean" ? boolean : string };
interface Command {
  readonly summary: string;
  readonly run: (stock: Stock, args: string[]) => Outcome;
}

function define<O extends Options>(summary: string, options: O, run: (stock: Stock, values: ValuesOf<O>, code: string) => Outcome): Command {
  return {
    summary,
    run(stock, args) {
      const { values, positionals } = parseArgs({ args, options, allowPositionals: true });
      return run(stock, values as ValuesOf<O>, positionals[0] ?? "");
    },
  };
}
function withCount(text: string | undefined, next: (count: number) => Outcome): Outcome {
  return text !== undefined && /^\\d{1,6}$/.test(text) ? next(Number(text)) : { kind: "bad-usage", text: "--count needs a whole number" };
}

const count = { count: { type: "string" } } as const;
const commands = {
  new: define("Create an item", { "order-at": { type: "string" } }, (stock, values, code) =>
    withCount(values["order-at"] ?? "0", (orderAt) =>
      code === "" || stock.has(code)
        ? { kind: "refused", text: "needs a code that is not in use" }
        : { kind: "changed", stock: new Map(stock).set(code, { code, count: 0, orderAt }), text: \`\${code} created\` },
    ),
  ),
  add: define("Book a delivery", count, (stock, values, code) => withCount(values.count, (n) => book(stock, code, n))),
  take: define("Book what was used", count, (stock, values, code) => withCount(values.count, (n) => book(stock, code, -n))),
  list: define("Show the stock", { low: { type: "boolean" } }, (stock, { low }) => {
    const items = [...stock.values()].filter((item) => !low || item.count <= item.orderAt);
    const lines = items.map((item) => \`\${item.code.padEnd(12)}\${String(item.count).padStart(5)}\`);
    return { kind: "shown", text: lines.join("\\n") || "nothing to show" };
  }),
} satisfies Record<string, Command>;

const isCommand = (name: string): name is keyof typeof commands => Object.hasOwn(commands, name);
const usage = () => Object.entries(commands).map(([name, { summary }]) => \`  \${name.padEnd(5)} \${summary}\`).join("\\n");

// ---- main.ts: the connection ----
const exitCodes: Record<Outcome["kind"], 0 | 1 | 2> = { changed: 0, shown: 0, refused: 1, "bad-usage": 2 };

function perform(stock: Stock, name: string, args: string[]): Outcome {
  if (!isCommand(name)) return { kind: "bad-usage", text: \`commands:\\n\${usage()}\` };
  try {
    return commands[name].run(stock, args);
  } catch (error) {
    if (error instanceof TypeError && "code" in error && String(error.code).startsWith("ERR_PARSE_ARGS_")) return { kind: "bad-usage", text: \`cannot read the options (\${String(error.code)})\` };
    throw error;
  }
}

async function main([name = "", ...args]: string[], store: Store, print: (text: string) => void): Promise<0 | 1 | 2> {
  const outcome = perform(await store.load(), name, args);
  if (outcome.kind === "changed") await store.save(outcome.stock);
  print(outcome.text);
  return exitCodes[outcome.kind];
}

const folder = await mkdtemp(join(tmpdir(), "letterpress-"));
const store = fileStore(join(folder, "stock.json"));
for (const line of [
  "new ink-red --order-at 2",
  "new paper-a3",
  "add ink-red --count 6",
  "add paper-a3 --count 500",
  "take ink-red --count 4",
  "take ink-red --count 9",
  "take ink-rde --count 1",
  "add ink-red --cuont 1",
  "add ink-red --count lots",
  "list",
  "list --low",
  "polish",
]) {
  console.log(\`$ stock \${line}\`);
  const code = await main(line.split(" "), store, console.log);
  if (code !== 0) console.log(\`(exit code \${code})\`);
}
await rm(folder, { recursive: true });`,
  compilerResult: `No errors.`,
  output: `$ stock new ink-red --order-at 2
ink-red created
$ stock new paper-a3
paper-a3 created
$ stock add ink-red --count 6
ink-red: 6
$ stock add paper-a3 --count 500
paper-a3: 500
$ stock take ink-red --count 4
ink-red: 2, time to order
$ stock take ink-red --count 9
only 2 of ink-red left
(exit code 1)
$ stock take ink-rde --count 1
no item "ink-rde", create it with: stock new ink-rde
(exit code 1)
$ stock add ink-red --cuont 1
cannot read the options (ERR_PARSE_ARGS_UNKNOWN_OPTION)
(exit code 2)
$ stock add ink-red --count lots
--count needs a whole number
(exit code 2)
$ stock list
ink-red         2
paper-a3      500
$ stock list --low
ink-red         2
$ stock polish
commands:
  new   Create an item
  add   Book a delivery
  take  Book what was used
  list  Show the stock
(exit code 2)`
};
