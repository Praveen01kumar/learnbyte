import { TypeScriptMiniProject } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptMiniProject = {
  title: `Equipment hire for an outdoor club`,
  description: [
    `A club lends tents, canoes and stoves. Each item has common data, and each kind has details of its own. A loan adds a borrower and dates to an item. You will see both operators doing the work they are good at: a union for the kinds of equipment, an intersection for everything that comes on top.`,
    `Notice that Loan is Item & LoanDetails, although Item is a union. The compiler distributes it, and a loaned canoe is still recognisable as a canoe. Add a fourth kind, for instance a rope with a length, and follow the errors until everything compiles again.`
  ],
  code: `type CommonData = { code: string; depositEuro: number };

type Item = CommonData & (
  | { kind: "tent"; sleeps: number }
  | { kind: "canoe"; paddles: 1 | 2 }
  | { kind: "stove"; fuel: "gas" | "spirit" }
);

type LoanDetails = { borrower: string; days: number };
type Loan = Item & LoanDetails;

const store: Item[] = [
  { code: "T1", depositEuro: 60, kind: "tent", sleeps: 3 },
  { code: "C4", depositEuro: 150, kind: "canoe", paddles: 2 },
  { code: "S2", depositEuro: 20, kind: "stove", fuel: "gas" },
];

function details(item: Item): string {
  switch (item.kind) {
    case "tent":
      return \`tent for \${item.sleeps}\`;
    case "canoe":
      return \`canoe with \${item.paddles} paddles\`;
    case "stove":
      return \`\${item.fuel} stove\`;
  }
}

function lend(item: Item, loan: LoanDetails): Loan {
  return { ...item, ...loan };
}

function receipt(loan: Loan): string {
  return \`\${loan.borrower}: \${details(loan)}, \${loan.days} days, deposit \${loan.depositEuro}\`;
}

type Problem = "unknown item" | "too long";

function request(code: string, details: LoanDetails): Loan | Problem {
  const item = store.find((entry) => entry.code === code);
  if (item === undefined) return "unknown item";
  if (details.days > 14) return "too long";
  return lend(item, details);
}

const requests: [string, LoanDetails][] = [
  ["C4", { borrower: "Ayla", days: 3 }],
  ["T1", { borrower: "Piet", days: 30 }],
  ["X9", { borrower: "Ayla", days: 1 }],
  ["S2", { borrower: "Rosa", days: 7 }],
];

let deposits = 0;
for (const [code, details] of requests) {
  const result = request(code, details);
  if (typeof result === "string") {
    console.log(\`\${details.borrower} / \${code}: \${result}\`);
  } else {
    deposits += result.depositEuro;
    console.log(receipt(result));
  }
}
console.log("deposits held:", deposits);`,
  compilerResult: `No errors.`,
  output: `Ayla: canoe with 2 paddles, 3 days, deposit 150
Piet / T1: too long
Ayla / X9: unknown item
Rosa: gas stove, 7 days, deposit 20
deposits held: 170`
};
