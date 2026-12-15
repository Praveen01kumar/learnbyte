import { TypeScriptMiniProject } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptMiniProject = {
  title: `Coffee shop receipt calculator`,
  description: [
    `You are going to build a small receipt calculator for a coffee shop that also delivers. Customers order drinks, the shop prices every line in cents, adds a delivery fee when the order is small and the trip is real, applies tax, and prints a neat receipt. The point of the exercise is the balance: the program uses annotations on the functions that other code calls and on the empty or ambiguous places, and lets inference do the rest.`,
    `Look for the decisions as you read the code. The list of drinks is written once with as const and the Drink type is derived from it. The price table uses satisfies, so a missing drink would be a compile error while each price stays a number. Every function has typed parameters and a return type, the callbacks inside map, reduce and forEach have no annotations at all, and the totals are integer cents so that floating-point rounding never shows up on a receipt.`
  ],
  setup: `receipt-calculator/
  package.json          (npm init -y)
  tsconfig.json         (npx tsc --init, keep "strict": true, add "outDir": "dist", "rootDir": "src")
  src/index.ts          (the program below)

npm install --save-dev typescript@5.0.4
npx tsc
node dist/index.js`,
  code: `const drinks = ['espresso', 'latte', 'mocha'] as const;
type Drink = (typeof drinks)[number];
type OrderLine = { drink: Drink; cups: number };
type Receipt = {
  rows: string[];
  subtotalCents: number;
  feeCents: number;
  taxCents: number;
  totalCents: number;
};

const menuCents = { espresso: 250, latte: 380, mocha: 420 } satisfies Record<Drink, number>;
const TAX_RATE = 0.08;

function formatCents(cents: number): string {
  return (cents / 100).toFixed(2).padStart(7);
}

function deliveryFeeCents(distanceKm: number, subtotalCents: number): number {
  if (distanceKm === 0 || subtotalCents >= 2000) return 0;
  return 150 + Math.round(distanceKm * 60);
}

function buildReceipt(lines: OrderLine[], distanceKm = 0): Receipt {
  const priced = lines.map(line => ({
    text: line.cups + ' x ' + line.drink,
    cents: menuCents[line.drink] * line.cups
  }));
  const subtotalCents = priced.reduce((sum, row) => sum + row.cents, 0);
  const feeCents = deliveryFeeCents(distanceKm, subtotalCents);
  const taxCents = Math.round(subtotalCents * TAX_RATE);
  return {
    rows: priced.map(row => row.text.padEnd(14) + formatCents(row.cents)),
    subtotalCents,
    feeCents,
    taxCents,
    totalCents: subtotalCents + feeCents + taxCents
  };
}

function printReceipt(title: string, receipt: Receipt): void {
  console.log('--- ' + title + ' ---');
  receipt.rows.forEach(row => console.log(row));
  console.log('delivery'.padEnd(14) + formatCents(receipt.feeCents));
  console.log('tax'.padEnd(14) + formatCents(receipt.taxCents));
  console.log('total'.padEnd(14) + formatCents(receipt.totalCents));
}

const morning: OrderLine[] = [
  { drink: 'latte', cups: 2 },
  { drink: 'mocha', cups: 1 },
  { drink: 'espresso', cups: 1 }
];

printReceipt('morning rush, 2.5 km', buildReceipt(morning, 2.5));
printReceipt('team order, 3 km', buildReceipt([{ drink: 'latte', cups: 6 }], 3));
printReceipt('walk-in', buildReceipt([{ drink: 'espresso', cups: 1 }]));`,
  compilerResult: `No errors. Annotations appear on the type aliases, on every function signature, and on the morning array. Everything else (priced, subtotalCents, feeCents, the callback parameters) is inferred.`,
  output: `--- morning rush, 2.5 km ---
2 x latte        7.60
1 x mocha        4.20
1 x espresso     2.50
delivery         3.00
tax              1.14
total           18.44
--- team order, 3 km ---
6 x latte       22.80
delivery         0.00
tax              1.82
total           24.62
--- walk-in ---
1 x espresso     2.50
delivery         0.00
tax              0.20
total            2.70`
};
