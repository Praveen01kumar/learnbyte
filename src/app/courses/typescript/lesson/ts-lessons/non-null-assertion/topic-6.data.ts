import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `6. When the mark is acceptable, and keeping it under control`,
  level: `advanced`,
  paragraphs: [
    `A complete ban is an option, and many teams live well with it. If you allow exceptions, make the conditions clear. I accept a mark if the proof stands within a few lines, if nothing can come between proof and use, and if the alternative would add a branch that can never run.`,
    `Test code is a second area. There a crash is a failed test, which is exactly what you want, and the shorter line helps reading.`,
    `Everything else is better controlled by a tool than by discipline. The rule no-non-null-assertion of typescript-eslint reports each postfix mark. An exception is then a visible comment with a reason and not a character that is easily overlooked.`
  ],
  analogy: `Crossing on red at four in the morning, on a street you can see for a mile in both directions, will not hurt you. As a rule for the school run it is no good.`,
  wrongCode: `function startsWithVowel(words: string[]): Map<string, string[]> {
  const groups = new Map<string, string[]>();
  for (const word of words) {
    const key = /^[aeiou]/i.test(word) ? "vowel" : "consonant";
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(word);
  }
  return groups;
}`,
  compilerError: `index.ts(6,5): error TS2532: Object is possibly 'undefined'.`,
  code: `function startsWithVowel(words: string[]): Map<string, string[]> {
  const groups = new Map<string, string[]>();
  for (const word of words) {
    const key = /^[aeiou]/i.test(word) ? "vowel" : "consonant";
    if (!groups.has(key)) groups.set(key, []);
    // The line above guarantees an entry for key.
    groups.get(key)!.push(word);
  }
  return groups;
}

console.log(startsWithVowel(["amber", "coral", "opal", "jade"]));`,
  compilerResult: `No errors.`,
  output: `Map(2) {
  'vowel' => [ 'amber', 'opal' ],
  'consonant' => [ 'coral', 'jade' ]
}`,
  note: `This is about the best case for a mark: proof and use are neighbours. Even so, a const list = groups.get(key) ?? [] followed by set would do without it.`,
  mistakes: [
    `Writing a disable comment without a reason. "Because it works" will not help whoever reads it next.`,
    `Permitting marks in tests and then copying test helpers into production code.`
  ],
  edgeCases: [
    `The rule sets of typescript-eslint differ between major versions. Turn on the rules you want by name and do not rely on a preset.`
  ],
  subsections: [
    {
      heading: `6.1 Types that make it superfluous`,
      level: `advanced`,
      paragraphs: [
        `Many marks are symptoms of a type that is too loose. If two fields always come together, do not write two optional ones. If a list is never empty, say so. The compiler then knows what you know.`,
        `A tuple with a rest element describes a list with at least one entry. Reading the first element gives you a value without undefined, even with noUncheckedIndexedAccess on.`
      ],
      analogy: `If the lid belongs to the pot, sell them in one box. Two boxes with the remark "please always take both" cause questions at the till.`,
      tsconfig: `{
  "compilerOptions": {
    "strict": true,
    "noUncheckedIndexedAccess": true
  }
}`,
      wrongCode: `function winner(ranking: string[]): string {
  return ranking[0].toUpperCase();
}`,
      compilerError: `index.ts(2,10): error TS2532: Object is possibly 'undefined'.`,
      code: `type Ranking = readonly [string, ...string[]];

function toRanking(names: string[]): Ranking | undefined {
  const [first, ...others] = names;
  return first === undefined ? undefined : [first, ...others];
}

function winner(ranking: Ranking): string {
  return ranking[0].toUpperCase();
}

const ranking = toRanking(["Ilse", "Kofi"]);
console.log(ranking === undefined ? "no race today" : winner(ranking));
console.log(toRanking([]));`,
      compilerResult: `No errors.`,
      output: `ILSE
undefined`,
      note: `The check has not disappeared, it has moved to toRanking. All functions behind it profit from it.`
    },
    {
      heading: `6.2 Cleaning up an existing code base`,
      level: `intermediate`,
      paragraphs: [
        `You inherit a project with three hundred marks. Do not try to fix all of them in one go. Switch on the lint rule as a warning, stop the number from growing, and start where a wrong value would be expensive: payments, permissions, stored data.`,
        `A useful intermediate step is to replace marks by the helper that throws. The behaviour in the good case is the same, and in the bad case you finally learn which of the three hundred was wrong.`
      ],
      analogy: `In an old house you do not tear out all the wiring on the first weekend. You put in a fuse box that shows which circuit has the fault.`,
      code: `interface Invoice {
  id: string;
  paidOn?: string;
}

const problems: string[] = [];

function orReport<T>(value: T | undefined, what: string, fallback: T): T {
  if (value === undefined) {
    problems.push(what);
    return fallback;
  }
  return value;
}

const invoices: Invoice[] = [{ id: "A1", paidOn: "2024-05-02" }, { id: "A2" }];
for (const invoice of invoices) {
  const paid = orReport(invoice.paidOn, \`\${invoice.id}.paidOn\`, "open");
  console.log(invoice.id, paid.slice(0, 7));
}
console.log("to investigate:", problems);`,
      compilerResult: `No errors.`,
      output: `A1 2024-05
A2 open
to investigate: [ 'A2.paidOn' ]`,
      note: `A version that reports and carries on fits a running system better than one that throws. Once the list stays empty for a while, tighten it.`
    }
  ]
};
