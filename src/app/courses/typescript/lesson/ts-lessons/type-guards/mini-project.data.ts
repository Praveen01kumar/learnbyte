import { TypeScriptMiniProject } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptMiniProject = {
  title: `Customs desk for mixed parcels`,
  description: [
    `A customs desk receives declarations in every form people send them: a plain number for the value, a text line, an object with a value, or an object listing items. One function turns all of them into the same record, and each step uses the guard that fits its input best.`,
    `Follow the order of the checks in toDeclaration. Primitives go first with typeof, arrays with Array.isArray, objects with in, and the final assertion function covers the rule that nothing negative may pass. Then add a fifth format of your own and let the compiler show you which lines need attention.`
  ],
  code: `interface SingleItem {
  value: number;
  note?: string;
}

interface ItemList {
  items: number[];
}

type RawDeclaration = number | string | number[] | SingleItem | ItemList;

interface Declaration {
  total: number;
  source: string;
}

function assertDeclarable(total: number | undefined, source: string): asserts total is number {
  if (total === undefined || Number.isNaN(total) || total < 0) {
    throw new Error(\`cannot declare \${source}\`);
  }
}

function sum(values: number[]): number {
  return values.reduce((result, value) => result + value, 0);
}

function toDeclaration(raw: RawDeclaration): Declaration {
  let total: number | undefined;
  let source: string;
  if (typeof raw === "number") {
    total = raw;
    source = "amount";
  } else if (typeof raw === "string") {
    total = raw.trim() === "" ? undefined : Number(raw);
    source = \`text "\${raw}"\`;
  } else if (Array.isArray(raw)) {
    total = sum(raw);
    source = \`\${raw.length} amounts\`;
  } else if ("items" in raw) {
    total = sum(raw.items);
    source = \`list of \${raw.items.length}\`;
  } else {
    total = raw.value;
    source = raw.note ?? "single item";
  }
  assertDeclarable(total, source);
  return { total, source };
}

function isDeclaration(entry: Declaration | string): entry is Declaration {
  return typeof entry !== "string";
}

function process(raw: RawDeclaration): Declaration | string {
  try {
    return toDeclaration(raw);
  } catch (error) {
    return error instanceof Error ? error.message : "unexpected failure";
  }
}

const incoming: RawDeclaration[] = [45, " 12.5 ", "lamp", [3, 4], { items: [10, 20, 30] }, { value: 0, note: "gift" }];
const results = incoming.map(process);
const accepted = results.filter(isDeclaration);

for (const result of results) {
  console.log(isDeclaration(result) ? \`\${result.source}: \${result.total}\` : \`refused: \${result}\`);
}
console.log("accepted total", sum(accepted.map((entry) => entry.total)));`,
  compilerResult: `No errors.`,
  output: `amount: 45
text " 12.5 ": 12.5
refused: cannot declare text "lamp"
2 amounts: 7
list of 3: 60
gift: 0
accepted total 124.5`
};
