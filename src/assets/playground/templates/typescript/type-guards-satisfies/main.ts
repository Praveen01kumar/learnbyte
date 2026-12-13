// Type guards, assertion functions and `satisfies`, with a library fine calculator.

// 1. A user-defined type guard: the `x is T` return type tells the compiler what true means.
interface Loan {
  bookTitle: string;
  dueDay: number;
  returnedDay?: number;
}

function isLoan(value: unknown): value is Loan {
  if (typeof value !== 'object' || value === null) return false;
  const v = value as Record<string, unknown>;
  return (
    typeof v.bookTitle === 'string' &&
    typeof v.dueDay === 'number' &&
    (v.returnedDay === undefined || typeof v.returnedDay === 'number')
  );
}

// Data from JSON.parse or a network call is `any`/`unknown`; guard it before use.
const rawRows: unknown[] = JSON.parse(
  '[{"bookTitle":"Malgudi Days","dueDay":10,"returnedDay":14},{"bookTitle":"Broken","dueDay":"x"},null,{"bookTitle":"Godan","dueDay":20}]'
);
const loans = rawRows.filter(isLoan);
console.log('Valid loans:', loans.length, 'of', rawRows.length);

// 2. Assertion functions throw instead of returning false, and narrow what follows.
function assertReturned(loan: Loan): asserts loan is Loan & { returnedDay: number } {
  if (loan.returnedDay === undefined) {
    throw new Error(`${loan.bookTitle} has not been returned yet`);
  }
}

const FINE_PER_DAY = 2;
function fineFor(loan: Loan): number {
  assertReturned(loan);
  // loan.returnedDay is a plain number below, no `?? 0` needed.
  return Math.max(0, loan.returnedDay - loan.dueDay) * FINE_PER_DAY;
}

console.log(fineFor(loans[0]));
try {
  fineFor(loans[1]);
} catch (e) {
  console.log((e as Error).message);
}

// 3. `satisfies` checks a value against a type WITHOUT widening it.
type Fees = Record<'late' | 'lost' | 'damaged', number | ((days: number) => number)>;

const fees = {
  late: (days: number) => days * FINE_PER_DAY,
  lost: 300,
  damaged: 120,
} satisfies Fees;

// Because of `satisfies`, fees.late is known to be a function and fees.lost a number.
console.log(fees.late(5), fees.lost.toFixed(1));

// With a plain annotation (`const fees: Fees = ...`) both would be `number | function`,
// and fees.late(5) would not compile until you narrowed it.

// A discriminating guard with `in` and a custom predicate on arrays of unions.
type Item = { kind: 'book'; pages: number } | { kind: 'dvd'; minutes: number };
const shelf: Item[] = [
  { kind: 'book', pages: 320 },
  { kind: 'dvd', minutes: 95 },
  { kind: 'book', pages: 180 },
];
const isBook = (item: Item): item is Extract<Item, { kind: 'book' }> => item.kind === 'book';
console.log('Total pages:', shelf.filter(isBook).reduce((sum, b) => sum + b.pages, 0));

// Gotcha: a type guard is a promise you make to the compiler. If the function body is wrong,
// TypeScript will believe it anyway.

/*
Expected output:
Valid loans: 2 of 4
8
Godan has not been returned yet
10 300.0
Total pages: 500
*/

export {};
