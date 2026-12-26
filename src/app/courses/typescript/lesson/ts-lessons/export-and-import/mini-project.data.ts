import { TypeScriptMiniProject } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptMiniProject = {
  title: `A report tool that loads its formatters late`,
  description: [
    `This command-line style tool turns sales rows into text. The entry knows about a Formatter type and two loaders, but no formatter runs until somebody asks for it. The load messages in the output show the order.`,
    `Look for the forms you have met: an exported interface, a renamed import, import type for shapes, a mixed import with an inline type, and import() behind a record of loaders. The record is checked against the Formatter contract, so a formatter file with a wrong signature is reported in formats.ts, not at runtime.`,
    `After running it, add a third format. Notice that the compiler takes you through the change: extend the union, and the record is incomplete until you write the loader.`
  ],
  code: `// file: sales.ts
export interface SaleRow {
  product: string;
  units: number;
  unitCents: number;
}

export function total(rows: readonly SaleRow[]): number {
  return rows.reduce((sum, row) => sum + row.units * row.unitCents, 0);
}
// file: formatter.ts
import type { SaleRow } from "./sales.js";

export interface Formatter {
  format(rows: readonly SaleRow[]): string;
}
// file: csv.ts
import type { SaleRow } from "./sales.js";

console.log("[csv formatter loaded]");

export function format(rows: readonly SaleRow[]): string {
  const lines = rows.map((row) => [row.product, row.units, row.unitCents].join(";"));
  return ["product;units;cents", ...lines].join("\\n");
}
// file: summary.ts
import { total as sumCents, type SaleRow } from "./sales.js";

console.log("[summary formatter loaded]");

export function format(rows: readonly SaleRow[]): string {
  return \`\${rows.length} products, \${(sumCents(rows) / 100).toFixed(2)} in total\`;
}
// file: formats.ts
import type { Formatter } from "./formatter.js";

export type FormatName = "csv" | "summary";

const loaders: Record<FormatName, () => Promise<Formatter>> = {
  csv: () => import("./csv.js"),
  summary: () => import("./summary.js"),
};

export function isFormatName(text: string): text is FormatName {
  return Object.hasOwn(loaders, text);
}

export function loadFormatter(name: FormatName): Promise<Formatter> {
  return loaders[name]();
}
// file: index.ts
import type { SaleRow } from "./sales.js";
import { isFormatName, loadFormatter } from "./formats.js";

const rows: SaleRow[] = [
  { product: "Lantern", units: 3, unitCents: 2450 },
  { product: "Tent peg", units: 40, unitCents: 60 },
];

for (const wanted of ["summary", "xml", "csv", "summary"]) {
  if (!isFormatName(wanted)) {
    console.log(\`unknown format \${wanted}\`);
    continue;
  }
  const formatter = await loadFormatter(wanted);
  console.log(formatter.format(rows));
}`,
  compilerResult: `No errors.`,
  output: `[summary formatter loaded]
2 products, 97.50 in total
unknown format xml
[csv formatter loaded]
product;units;cents
Lantern;3;2450
Tent peg;40;60
2 products, 97.50 in total`
};
