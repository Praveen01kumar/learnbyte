import { TypeScriptMiniProject } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptMiniProject = {
  title: `Mini-project: a typed bank wallet with a printed statement`,
  description: [
    `The module below keeps a small in-memory wallet service and pulls the whole lesson into one file. Balances are integer cents, wrapped in a Cents brand so that an account id can never be passed where an amount belongs. The kind of every transaction comes from a union of string literals, which means the signing logic can switch on it exhaustively, and a missing account is represented as null instead of a thrown error or a made-up empty wallet.`,
    `Work through it in three passes. First read the types at the top and say which primitive sits under each one. Second, follow openWallet, findWallet and apply to see where null enters and where it is handled. Third, change the kind of one transaction to a value that is not in the union, or pass a plain number to apply, and read the error. The program uses interfaces, arrays and a Map in a small way. Those are the subject of the next lessons, so treat them as tools for now and focus on the primitives.`
  ],
  setup: `wallet-lab/
  package.json
  tsconfig.json
  src/wallet.ts

package.json (scripts only)
  "build": "tsc",
  "start": "node dist/wallet.js"

tsconfig.json
  { "compilerOptions": { "target": "ES2022", "module": "commonjs", "strict": true, "outDir": "dist", "rootDir": "src" } }

Run it
  npm run build
  npm start`,
  code: `type AccountId = string & { readonly __brand: "AccountId" };
type Cents = number & { readonly __brand: "Cents" };
type TransactionKind = "deposit" | "withdrawal" | "fee";

interface Transaction {
  kind: TransactionKind;
  amount: Cents;
  note: string | null;
}

interface Wallet {
  owner: AccountId;
  balance: Cents;
  entries: Transaction[];
}

function parseAccountId(raw: string): AccountId | null {
  const cleaned = raw.trim().toUpperCase();
  return /^ACC-\\d{4}$/.test(cleaned) ? (cleaned as AccountId) : null;
}

function cents(value: number): Cents {
  if (!Number.isSafeInteger(value) || value < 0) {
    throw new RangeError(\`amount must be whole, non-negative cents, got \${value}\`);
  }
  return value as Cents;
}

const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
const show = (amountInCents: number): string => money.format(amountInCents / 100);

const wallets = new Map<AccountId, Wallet>();

function openWallet(id: AccountId): void {
  wallets.set(id, { owner: id, balance: cents(0), entries: [] });
}

function findWallet(id: AccountId): Wallet | null {
  return wallets.get(id) ?? null;
}

function signed(kind: TransactionKind, amount: Cents): number {
  switch (kind) {
    case "deposit":
      return amount;
    case "withdrawal":
    case "fee":
      return -amount;
    default: {
      const unhandled: never = kind;
      return unhandled;
    }
  }
}

function apply(id: AccountId, kind: TransactionKind, amount: Cents, note: string | null = null): string {
  const wallet = findWallet(id);
  if (wallet === null) return \`no wallet for \${id}\`;
  const next = wallet.balance + signed(kind, amount);
  if (next < 0) return \`declined \${kind} of \${show(amount)}: insufficient funds\`;
  wallet.balance = cents(next);
  wallet.entries.push({ kind, amount, note });
  return \`ok: \${kind} \${show(amount)}\`;
}

function printStatement(id: AccountId): void {
  const wallet = findWallet(id);
  if (wallet === null) {
    console.log(\`statement unavailable: \${id} not found\`);
    return;
  }
  console.log(\`Statement for \${wallet.owner}\`);
  let running = 0;
  for (const entry of wallet.entries) {
    running += signed(entry.kind, entry.amount);
    console.log(\`\${entry.kind.padEnd(10)}\${show(entry.amount).padStart(10)}\${show(running).padStart(11)}  \${entry.note ?? "-"}\`);
  }
  console.log(\`Closing balance: \${show(wallet.balance)}\`);
}

const riyaId = parseAccountId("acc-1042");
const strangerId = parseAccountId("ACC-9999");
console.log(parseAccountId("wallet-1") === null ? "rejected malformed id" : "accepted malformed id");

if (riyaId !== null && strangerId !== null) {
  openWallet(riyaId);
  console.log(apply(riyaId, "deposit", cents(50000), "salary"));
  console.log(apply(riyaId, "withdrawal", cents(12050), "groceries"));
  console.log(apply(riyaId, "fee", cents(199)));
  console.log(apply(riyaId, "withdrawal", cents(99999), "laptop"));
  console.log(apply(strangerId, "deposit", cents(100)));
  printStatement(riyaId);
  printStatement(strangerId);
}`,
  compilerResult: `No errors. Cents and AccountId are brands that cost nothing at runtime, TransactionKind is a literal union checked exhaustively in signed(), and findWallet returns Wallet | null, so both callers must handle the missing account.`,
  output: `rejected malformed id
ok: deposit $500.00
ok: withdrawal $120.50
ok: fee $1.99
declined withdrawal of $999.99: insufficient funds
no wallet for ACC-9999
Statement for ACC-1042
deposit      $500.00    $500.00  salary
withdrawal   $120.50    $379.50  groceries
fee            $1.99    $377.51  -
Closing balance: $377.51
statement unavailable: ACC-9999 not found`
};
