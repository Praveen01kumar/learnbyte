import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `4. Money, totals and percentages`,
  level: `intermediate`,
  paragraphs: [
    `Prices are where toFixed is used most and where it does the most damage. Two decisions have to be made before any code is written: when do you round, and what do you store?`,
    `Rounding each line and then adding gives a different result from adding first and rounding once. Neither is wrong in general. Tax rules or a contract usually say which one applies, and your code should do it in one visible place instead of wherever a string was needed.`,
    `Storage is simpler. Keep amounts as whole cents. Integers up to about nine quadrillion are exact, sums stay exact, and the division by 100 happens once, on the way to the screen.`
  ],
  analogy: `A cashier counts coins, not fractions of coins. Nobody hands you 0.3 of a cent, so at some moment somebody decided where the fraction goes.`,
  code: `interface TicketLine {
  readonly event: string;
  readonly net: number;
}

const taxRate = 0.07;
const ticketLines: TicketLine[] = [
  { event: "Matinee", net: 7.22 },
  { event: "Late show", net: 9.36 },
  { event: "Museum", net: 5.08 },
];

const perLine = ticketLines.reduce((sum, line) => sum + Number((line.net * taxRate).toFixed(2)), 0);
const atOnce = ticketLines.reduce((sum, line) => sum + line.net, 0) * taxRate;

console.log("tax rounded per line:", perLine.toFixed(2));
console.log("tax rounded at once: ", atOnce.toFixed(2));`,
  compilerResult: `No errors.`,
  output: `tax rounded per line: 1.53
tax rounded at once:  1.52`,
  note: `When two systems disagree by a cent, compare the moment of rounding before you compare anything else.`,
  mistakes: [
    `Storing the output of toFixed in a database column or in application state. Store the number, or better the cents, and format when rendering.`,
    `Rounding intermediate results to keep them tidy. Every rounding step loses information that the next step needed.`
  ],
  edgeCases: [
    `For currencies without cents, such as the Japanese yen, a hard coded toFixed(2) is simply wrong. Locale formatting knows the right number of decimals per currency.`
  ],
  subsections: [
    {
      heading: `4.1 Cents in, text out`,
      level: `intermediate`,
      paragraphs: [
        `A type alias such as Cents does not add protection by itself, since it is just another name for number. It does make signatures readable, and that prevents a fair share of mistakes.`,
        `Splitting an amount shows the benefit of integers. Divide 100.00 by three people as decimals and a cent disappears. With cents you can compute the remainder and hand it out.`
      ],
      analogy: `Three friends share a bill of ten coins. Each puts down three, and somebody adds the tenth. Nobody argues about 3.3333 coins.`,
      code: `type Cents = number;

function splitBill(total: Cents, people: number): Cents[] {
  const base = Math.floor(total / people);
  const leftover = total % people;
  return Array.from({ length: people }, (_, index) => base + (index < leftover ? 1 : 0));
}

const asText = (amount: Cents): string => (amount / 100).toFixed(2);

const shares = splitBill(10000, 3);
console.log(shares.map(asText).join(" + "));
console.log("total", asText(shares.reduce((sum, share) => sum + share, 0)));`,
      compilerResult: `No errors.`,
      output: `33.34 + 33.33 + 33.33
total 100.00`,
      note: `Dividing an integer number of cents by 100 and calling toFixed(2) always shows the right digits for realistic amounts, because the error is far smaller than half a cent.`
    },
    {
      heading: `4.2 Percentages that do not add up to 100`,
      level: `intermediate`,
      paragraphs: [
        `Three equal parts at one decimal print as 33.3, and your pie chart claims to describe 99.9 percent of the world. Each number is correct. The sum of rounded numbers just is not the rounded sum.`,
        `A common repair is to give the last entry whatever remains. It is slightly unfair to that entry and it keeps the reader from sending you an email.`
      ],
      analogy: `Slice a cake into three and note each slice as 33 percent. Nobody ate the missing one percent, it was lost on the notepad.`,
      code: `function percentages(votes: number[]): string[] {
  const total = votes.reduce((sum, count) => sum + count, 0);
  let assigned = 0;
  return votes.map((count, index) => {
    if (index === votes.length - 1) {
      return (100 - assigned).toFixed(1);
    }
    const share = Number(((count / total) * 100).toFixed(1));
    assigned += share;
    return share.toFixed(1);
  });
}

const naive = [1, 1, 1].map((count) => ((count / 3) * 100).toFixed(1));
console.log("naive:   ", naive.join(" "));
console.log("adjusted:", percentages([1, 1, 1]).join(" "));`,
      compilerResult: `No errors.`,
      output: `naive:    33.3 33.3 33.3
adjusted: 33.3 33.3 33.4`,
      note: `If you would rather not adjust anything, print a note such as "figures may not add up because of rounding". Statistics offices do the same.`
    }
  ]
};
