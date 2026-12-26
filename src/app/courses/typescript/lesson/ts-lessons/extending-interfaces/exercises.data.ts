import { TypeScriptExercise } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptExercise[] = [
  {
    title: `Extend a course description`,
    task: `Declare Course with a title and hours, and EveningCourse, which extends it with a room and a start time. Write one function that prints any course and one that prints an evening course and reuses the first.`,
    hint: `The second function can pass its argument straight to the first, because the derived interface is assignable to the base.`,
    solution: `interface Course {
  title: string;
  hours: number;
}
interface EveningCourse extends Course {
  room: string;
  startsAt: string;
}

function courseLine(course: Course): string {
  return \`\${course.title}, \${course.hours} hours\`;
}
function eveningLine(course: EveningCourse): string {
  return \`\${courseLine(course)} in \${course.room} at \${course.startsAt}\`;
}

console.log(courseLine({ title: "First Aid", hours: 8 }));
console.log(eveningLine({ title: "Bookbinding", hours: 12, room: "B2", startsAt: "18:30" }));`,
    expectedOutput: `First Aid, 8 hours
Bookbinding, 12 hours in B2 at 18:30`
  },
  {
    title: `Settle a conflict between parents`,
    task: `You get two interfaces: CsvRow with amount: string | number, and LedgerRow with amount: number | bigint. Create Transaction, which extends both and has a memo. Sum the amounts of three transactions.`,
    hint: `Declare amount in Transaction with a type that is assignable to both parent versions.`,
    solution: `interface CsvRow {
  amount: string | number;
}
interface LedgerRow {
  amount: number | bigint;
}
interface Transaction extends CsvRow, LedgerRow {
  amount: number;
  memo: string;
}

const ledger: Transaction[] = [
  { memo: "stamps", amount: -12 },
  { memo: "refund", amount: 40 },
  { memo: "ink", amount: -21 },
];

console.log(ledger.reduce((sum, row) => sum + row.amount, 0));
console.log(ledger.map((row) => row.memo).join(", "));`,
    expectedOutput: `7
stamps, refund, ink`
  },
  {
    title: `From wire format to domain type`,
    task: `An API returns ApiMember with id as a string, joined as an ISO string and name. Define Member on top of it, with id as a number and joined as a Date, and keep name inherited. Convert one member and print the id plus one and the year of joining.`,
    hint: `Omit accepts a union of keys. Overriding directly will not work, as neither number nor Date is assignable to string.`,
    solution: `interface ApiMember {
  id: string;
  joined: string;
  name: string;
}
interface Member extends Omit<ApiMember, "id" | "joined"> {
  id: number;
  joined: Date;
}

function toMember(raw: ApiMember): Member {
  return { ...raw, id: Number(raw.id), joined: new Date(raw.joined) };
}

const member = toMember({ id: "204", joined: "2021-09-14T00:00:00Z", name: "Wanjiru" });
console.log(member.name, member.id + 1, member.joined.getUTCFullYear());`,
    expectedOutput: `Wanjiru 205 2021`
  },
  {
    title: `A typed change log`,
    task: `Write a generic interface Change<T> with before and after, extend it as TrackedChange<T> with an author, and extend that as PriceChange for numbers with a currency. Write describeChange, which accepts any TrackedChange<T>, and a function that returns the difference of a PriceChange.`,
    hint: `describeChange needs a type parameter of its own. PriceChange fixes the parameter to number.`,
    solution: `interface Change<T> {
  before: T;
  after: T;
}
interface TrackedChange<T> extends Change<T> {
  author: string;
}
interface PriceChange extends TrackedChange<number> {
  currency: "EUR" | "USD";
}

function describeChange<T>(change: TrackedChange<T>): string {
  return \`\${change.author}: \${change.before} -> \${change.after}\`;
}
function difference(change: PriceChange): string {
  return \`\${change.after - change.before} \${change.currency}\`;
}

const sale: PriceChange = { before: 80, after: 65, author: "Lucia", currency: "EUR" };
console.log(describeChange(sale));
console.log(difference(sale));
console.log(describeChange({ before: "draft", after: "final", author: "Emeka" }));`,
    expectedOutput: `Lucia: 80 -> 65
-15 EUR
Emeka: draft -> final`
  }
];
