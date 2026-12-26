import { TypeScriptMiniProject } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptMiniProject = {
  title: `A currency desk that accepts any spelling`,
  description: [
    `A small exchange desk reads orders typed by people. They write "usd", "Usd" and "USD". Internally the rates are stored under lower case keys, and receipts must show codes in capitals. The two spellings are connected by types, so neither can be used where the other belongs.`,
    `Three pieces cooperate. An interface-free rates object is the single source of names. A predicate turns raw text into a Currency or reports it. And a display helper returns Uppercase<Currency>, which keeps lower case codes off the receipt.`,
    `Try to print order.from directly in the receipt type after running it. The field expects the upper case form and the compiler says so.`
  ],
  code: `const unitsPerEuro = { eur: 1, usd: 1.08, jpy: 162.5, pln: 4.32 } as const;

type Currency = keyof typeof unitsPerEuro;
type DisplayCode = Uppercase<Currency>;

interface Order {
  amount: number;
  from: Currency;
  to: Currency;
}

interface Receipt {
  paid: \`\${string} \${DisplayCode}\`;
  received: \`\${string} \${DisplayCode}\`;
}

function upper<T extends string>(text: T): Uppercase<T> {
  return text.toUpperCase() as Uppercase<T>;
}

function isCurrency(text: string): text is Currency {
  return Object.hasOwn(unitsPerEuro, text);
}

function parseCurrency(raw: string): Currency {
  const code = raw.trim().toLowerCase();
  if (!isCurrency(code)) {
    const known = Object.keys(unitsPerEuro).join(", ").toUpperCase();
    throw new Error(\`"\${raw}" is not one of \${known}\`);
  }
  return code;
}

function parseOrder(line: string): Order {
  const [amountText = "", from = "", , to = ""] = line.split(" ");
  const amount = Number(amountText);
  if (!Number.isFinite(amount) || amount <= 0) {
    throw new Error(\`bad amount in "\${line}"\`);
  }
  return { amount, from: parseCurrency(from), to: parseCurrency(to) };
}

function exchange(order: Order): Receipt {
  const euros = order.amount / unitsPerEuro[order.from];
  const result = euros * unitsPerEuro[order.to];
  return {
    paid: \`\${order.amount.toFixed(2)} \${upper(order.from)}\`,
    received: \`\${result.toFixed(2)} \${upper(order.to)}\`,
  };
}

for (const line of ["100 eur to USD", "5000 JPY to Pln", "20 Usd to doubloons", "x eur to usd"]) {
  try {
    const receipt = exchange(parseOrder(line));
    console.log(\`\${receipt.paid} -> \${receipt.received}\`);
  } catch (error) {
    console.log("refused:", error instanceof Error ? error.message : "unknown reason");
  }
}`,
  compilerResult: `No errors.`,
  output: `100.00 EUR -> 108.00 USD
5000.00 JPY -> 132.92 PLN
refused: "doubloons" is not one of EUR, USD, JPY, PLN
refused: bad amount in "x eur to usd"`
};
