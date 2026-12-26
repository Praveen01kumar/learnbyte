import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `2. Naming unions, tuples and functions`,
  level: `beginner`,
  paragraphs: [
    `Object shapes can be named by an interface or an alias. For everything else the alias is the only choice: unions, tuples, function types written as arrows, template literals, and any type that is the result of a computation.`,
    `The value lies less in saved typing than in having one place for a decision. When a fourth order status arrives, you add it to the alias, and the compiler lists the switch statements and maps that have not heard of it yet. With the union written out in nine places, eight of them would silently stay behind.`,
    `Choose names from the domain and not from the structure. PaymentMethod tells a story. StringUnion or CardOrCash repeats what the reader can see one line further.`
  ],
  analogy: `In a recipe collection, "basic dough" is defined once. Forty recipes refer to it. The day you switch to a different flour, you correct one card.`,
  wrongCode: `type PaymentMethod = "card" | "cash" | "voucher";

const fees: Record<PaymentMethod, number> = {
  card: 25,
  cash: 0,
};`,
  compilerError: `index.ts(3,7): error TS2741: Property 'voucher' is missing in type '{ card: number; cash: number; }' but required in type 'Record<PaymentMethod, number>'.`,
  code: `type PaymentMethod = "card" | "cash" | "voucher";
type LineItem = [label: string, cents: number];
type FeeRule = (subtotal: number) => number;

const fees: Record<PaymentMethod, FeeRule> = {
  card: (subtotal) => Math.round(subtotal * 0.02),
  cash: () => 0,
  voucher: () => 50,
};

function receipt(items: LineItem[], method: PaymentMethod): string {
  const subtotal = items.reduce((sum, [, cents]) => sum + cents, 0);
  return \`\${items.length} items, \${subtotal + fees[method](subtotal)} by \${method}\`;
}

const items: LineItem[] = [["Teapot", 2400], ["Tray", 1100]];
console.log(receipt(items, "card"));
console.log(receipt(items, "voucher"));`,
  compilerResult: `No errors.`,
  output: `2 items, 3570 by card
2 items, 3550 by voucher`,
  note: `Three kinds of alias in three lines: a union, a tuple and a function. The function body below reads almost like a sentence because of them.`,
  mistakes: [
    `Naming each tiny type. type Name = string adds a jump for the reader and no information.`,
    `Building one giant union alias for unrelated things because they happen to be strings.`
  ],
  edgeCases: [
    `A union alias inside another union is flattened, and duplicates disappear. The order of the members has no meaning.`
  ],
  subsections: [
    {
      heading: `2.1 Tuples with labelled positions`,
      level: `beginner`,
      paragraphs: [
        `A tuple alias fixes the length and the type of each position. Since TypeScript 4.0 you can also label the positions. Labels do not affect checking at all, but they appear in editor hints, and for a pair of two numbers they are the difference between a guess and an answer.`,
        `If you label one position, label them all. TypeScript 5.0 rejects a mix. A tuple of more than three entries should usually be an object.`
      ],
      analogy: `A train ticket says "carriage 7, seat 42". Printed as just "7, 42" it holds the same data, and half of the passengers sit in the wrong place.`,
      wrongCode: `type SeatRef = [carriage: number, seat: number];

const mySeat: SeatRef = [7, 42, "window"];`,
      compilerError: `index.ts(3,7): error TS2322: Type '[number, number, string]' is not assignable to type 'SeatRef'.
  Source has 3 element(s) but target allows only 2.`,
      code: `type SeatRef = [carriage: number, seat: number];
type Journey = [from: string, ...stops: string[], to: string];

function describeSeat([carriage, seat]: SeatRef): string {
  return \`carriage \${carriage}, seat \${seat}\`;
}

function describeJourney(journey: Journey): string {
  const from = journey[0];
  const to = journey[journey.length - 1];
  return \`\${from} to \${to}, \${journey.length - 2} stops between\`;
}

console.log(describeSeat([7, 42]));
console.log(describeJourney(["Graz", "Bruck", "Linz", "Passau"]));`,
      compilerResult: `No errors.`,
      output: `carriage 7, seat 42
Graz to Passau, 2 stops between`,
      note: `Journey requires at least two entries, and any number of stops may stand in the middle. A plain string[] could not promise that.`
    },
    {
      heading: `2.2 Function aliases and contextual parameters`,
      level: `intermediate`,
      paragraphs: [
        `Naming a function type pays off when several functions must match it. Annotate the constant with the alias, and the parameters need no types of their own, since they flow in from the name.`,
        `It also moves the error to a better place. Without the alias, a wrong comparator fails where it is passed. With it, the function itself is marked.`
      ],
      analogy: `A casting call says "one actor, speaks Italian, can ride". Applicants who cannot ride find out from the notice, not on the first day of filming.`,
      wrongCode: `type Ranking = (first: string, second: string) => number;

const byLength: Ranking = (first, second) => first.length > second.length;`,
      compilerError: `index.ts(3,46): error TS2322: Type 'boolean' is not assignable to type 'number'.`,
      code: `type Ranking = (first: string, second: string) => number;

const byLength: Ranking = (first, second) => first.length - second.length;
const alphabetical: Ranking = (first, second) => (first < second ? -1 : 1);
const reversed = (ranking: Ranking): Ranking => (first, second) => ranking(second, first);

const villages = ["Hallstatt", "Au", "Weyregg", "Ebensee"];
console.log([...villages].sort(byLength).join(" "));
console.log([...villages].sort(reversed(alphabetical)).join(" "));`,
      compilerResult: `No errors.`,
      output: `Au Weyregg Ebensee Hallstatt
Weyregg Hallstatt Ebensee Au`,
      note: `In a union, a function type needs parentheses: string | (() => string). Naming the function first avoids the parentheses and the confusion.`
    }
  ]
};
