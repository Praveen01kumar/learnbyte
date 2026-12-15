import { TypeScriptMiniProject } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptMiniProject = {
  code: `interface Book {
  isbn: string;
  title: string;
  author: string;
  copies: number;
}

interface Member {
  id: number;
  fullName: string;
  loanLimit: number;
}

type Loan = { isbn: string; memberId: number; borrowedOn: string; dueOn: string };
type LoanResult = { ok: true; loan: Loan } | { ok: false; reason: string };
type BookIndex = { [isbn: string]: Book };

const seed: Book[] = [
  { isbn: "978-0-00-000001-7", title: "Atlas of Rivers", author: "P. Lindqvist", copies: 2 },
  { isbn: "978-0-00-000002-4", title: "Salt Roads", author: "K. Mensah", copies: 1 },
  { isbn: "978-0-00-000003-1", title: "The Quiet Archive", author: "R. Verma", copies: 1 },
];
const catalogue: BookIndex = {};
for (const book of seed) catalogue[book.isbn] = book;

const members: Record<number, Member> = {
  7: { id: 7, fullName: "Dana Whitfield", loanLimit: 2 },
  9: { id: 9, fullName: "Omar Haddad", loanLimit: 1 },
};
const ledger: Loan[] = [];

function findBook(isbn: string): Book | undefined {
  return Object.hasOwn(catalogue, isbn) ? catalogue[isbn] : undefined;
}

function findMember(id: number): Member | undefined {
  return Object.hasOwn(members, id) ? members[id] : undefined;
}

function addDays(date: string, days: number): string {
  const moved = new Date(Date.parse(date) + days * 86_400_000);
  return moved.toISOString().slice(0, 10);
}

function lend(isbn: string, memberId: number, today: string): LoanResult {
  const book = findBook(isbn);
  const member = findMember(memberId);
  if (!book) return { ok: false, reason: "unknown ISBN " + isbn };
  if (!member) return { ok: false, reason: "unknown member " + memberId };
  if (book.copies === 0) return { ok: false, reason: book.title + " has no copies left" };
  const active = ledger.filter((loan) => loan.memberId === memberId).length;
  if (active >= member.loanLimit) {
    return { ok: false, reason: member.fullName + " reached the limit of " + member.loanLimit };
  }
  book.copies -= 1;
  const loan: Loan = { isbn, memberId, borrowedOn: today, dueOn: addDays(today, 14) };
  ledger.push(loan);
  return { ok: true, loan };
}

function overdueReport(today: string): string[] {
  const lines: string[] = [];
  for (const loan of ledger) {
    const daysLate = Math.floor((Date.parse(today) - Date.parse(loan.dueOn)) / 86_400_000);
    if (daysLate <= 0) continue;
    const title = findBook(loan.isbn)?.title ?? "unknown title";
    const who = findMember(loan.memberId)?.fullName ?? "unknown member";
    lines.push(title + " | " + who + " | " + daysLate + " days late");
  }
  return lines;
}

const attempts: [string, number, string][] = [
  ["978-0-00-000001-7", 7, "2026-11-01"],
  ["978-0-00-000002-4", 7, "2026-11-20"],
  ["978-0-00-000002-4", 9, "2026-11-22"],
  ["978-0-00-000003-1", 7, "2026-12-01"],
  ["978-9-99-999999-9", 9, "2026-12-01"],
];
for (const [isbn, memberId, day] of attempts) {
  const result = lend(isbn, memberId, day);
  console.log(result.ok ? "lent " + result.loan.isbn + " until " + result.loan.dueOn : "refused: " + result.reason);
}
console.log("--- overdue on 2026-12-10");
console.log(overdueReport("2026-12-10").join("\\n"));`,
  compilerResult: `No errors.`,
  output: `lent 978-0-00-000001-7 until 2026-11-15
lent 978-0-00-000002-4 until 2026-12-04
refused: Salt Roads has no copies left
refused: Dana Whitfield reached the limit of 2
refused: unknown ISBN 978-9-99-999999-9
--- overdue on 2026-12-10
Atlas of Rivers | Dana Whitfield | 25 days late
Salt Roads | Dana Whitfield | 6 days late`,
  title: `Mini-project: a library lending desk`,
  description: [
    `You will build the core of a small lending system for a community library. Books are described by an interface, members by another interface, and loans by a type alias. The catalogue is a dictionary indexed by ISBN, and every lookup helper returns Book | undefined or Member | undefined so that callers are forced to deal with the case of a missing record. A single lend function validates the request and returns a discriminated union, so a refusal and a success are different shapes.`,
    `The ledger is a plain array of Loan records, and the overdue report walks it, looks up the book and the member by their keys, and prints one line per late loan. The program touches most of the lesson: object types, interfaces and aliases, a string index signature, a Record with numeric keys, Object.hasOwn, a union with a discriminant, and spread-free updates of a stock count. Run it, then break it on purpose: misspell a property, remove a field from a seed book, or pass a number where an ISBN string belongs, and read what tsc says.`,
    `Extensions to try once it works: make the loan period configurable per member, replace the catalogue with a Map and compare the code, or brand the ISBN so a member id can never be passed in its place.`
  ],
  setup: `library-lending/
  package.json
  tsconfig.json
  src/lending.ts
  dist/lending.js      (created by tsc)

npm init -y
npm install --save-dev typescript@5.0.4
npx tsc --init --target es2022 --module commonjs --strict --outDir dist --lib es2022,dom
npx tsc
node dist/lending.js`
};
