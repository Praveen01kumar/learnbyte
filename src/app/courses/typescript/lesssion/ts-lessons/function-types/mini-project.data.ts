import { TypeScriptMiniProject } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptMiniProject = {
  title: `Mini-project: an invoice engine with retry and a total hook`,
  description: [
    `You will build a small invoice engine in one file. It holds typed line items, computes a total through an options object (discount and tax rate), formats money through an overloaded function that accepts one amount or a list of amounts, and fetches the tax rate with a generic retry helper that survives two failures. A callback hook, onTotal, is called as soon as the totals are known.`,
    `Every topic of the lesson shows up once. Parameter and return annotations on all functions, default and destructured options in computeTotal, a function type for the hook, overloads for formatMoney, and a generic async retry that returns Promise<T>. Read the printed output against the code to see where each line comes from, then try changing the discount or making the tax service fail four times to watch retry throw.`
  ],
  setup: `invoice-engine/
  src/invoice.ts
  tsconfig.json

tsconfig.json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "commonjs",
    "strict": true,
    "noImplicitReturns": true,
    "outDir": "dist"
  },
  "include": ["src"]
}

npx tsc -p .
node dist/invoice.js`,
  code: `interface LineItem {
  description: string;
  unitPriceCents: number;
  quantity: number;
  taxable?: boolean;
}

interface TotalOptions {
  discountPercent?: number;
  taxRatePercent?: number;
}

interface InvoiceTotal {
  subtotal: number;
  discount: number;
  tax: number;
  total: number;
}

type TotalHook = (result: InvoiceTotal) => void;

interface RetryOptions {
  attempts?: number;
  onRetry?: (attempt: number, error: Error) => void;
}

function formatMoney(cents: number): string;
function formatMoney(cents: readonly number[]): string[];
function formatMoney(cents: number | readonly number[]): string | string[] {
  if (typeof cents === "number") {
    return "$" + (cents / 100).toFixed(2);
  }
  return cents.map((value) => formatMoney(value));
}

function lineSum(items: readonly LineItem[]): number {
  return items.reduce((sum, item) => sum + item.unitPriceCents * item.quantity, 0);
}

function computeTotal(
  items: readonly LineItem[],
  { discountPercent = 0, taxRatePercent = 18 }: TotalOptions = {},
  onTotal?: TotalHook
): InvoiceTotal {
  const subtotal = lineSum(items);
  const discount = Math.round((subtotal * discountPercent) / 100);
  const taxableBase = lineSum(items.filter((item) => item.taxable !== false));
  const tax = Math.round(((taxableBase * (100 - discountPercent)) / 100) * (taxRatePercent / 100));
  const result: InvoiceTotal = { subtotal, discount, tax, total: subtotal - discount + tax };
  onTotal?.(result);
  return result;
}

async function retry<T>(
  task: () => Promise<T>,
  { attempts = 3, onRetry }: RetryOptions = {}
): Promise<T> {
  let lastError = new Error("retry was never run");
  for (let attempt = 1; attempt <= attempts; attempt++) {
    try {
      return await task();
    } catch (err) {
      lastError = err instanceof Error ? err : new Error(String(err));
      if (attempt < attempts) {
        onRetry?.(attempt, lastError);
      }
    }
  }
  throw lastError;
}

let rateCalls = 0;
async function fetchTaxRate(region: string): Promise<number> {
  rateCalls += 1;
  if (rateCalls < 3) {
    throw new Error("tax service timeout");
  }
  return region === "EU" ? 21 : 18;
}

const items: LineItem[] = [
  { description: "Logo design", unitPriceCents: 45000, quantity: 1 },
  { description: "Stock photos", unitPriceCents: 1250, quantity: 8 },
  { description: "Domain renewal", unitPriceCents: 1800, quantity: 1, taxable: false },
];

async function main(): Promise<void> {
  const taxRate = await retry(() => fetchTaxRate("IN"), {
    attempts: 4,
    onRetry: (attempt, error) => console.log("retry " + attempt + " after: " + error.message),
  });
  const result = computeTotal(
    items,
    { discountPercent: 10, taxRatePercent: taxRate },
    (done) => console.log("onTotal hook fired: " + formatMoney(done.total))
  );
  const lineTotals = formatMoney(items.map((item) => item.unitPriceCents * item.quantity));
  items.forEach((item, index) => {
    const label = item.description.padEnd(16);
    console.log(label + item.quantity + " x " + formatMoney(item.unitPriceCents) + " = " + lineTotals[index]);
  });
  console.log("Subtotal".padEnd(16) + formatMoney(result.subtotal));
  console.log("Discount".padEnd(16) + "-" + formatMoney(result.discount));
  console.log("Tax".padEnd(16) + formatMoney(result.tax));
  console.log("Total".padEnd(16) + formatMoney(result.total));
}

main();`,
  compilerResult: `No errors under strict and noImplicitReturns.`,
  output: `retry 1 after: tax service timeout
retry 2 after: tax service timeout
onTotal hook fired: $600.30
Logo design     1 x $450.00 = $450.00
Stock photos    8 x $12.50 = $100.00
Domain renewal  1 x $18.00 = $18.00
Subtotal        $568.00
Discount        -$56.80
Tax             $89.10
Total           $600.30`
};
