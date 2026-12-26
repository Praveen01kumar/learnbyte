import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `5. Numbers that other systems define`,
  level: `intermediate`,
  paragraphs: [
    `A lot of numeric enums exist because somebody else picked the numbers. A payment terminal answers with 0, 5 or 51. A sensor sends a mode byte. Exit codes, protocol versions and message types follow the same pattern.`,
    `Write every value explicitly in these enums, even when the automatic ones happen to match. The numbers are facts from a specification and not a consequence of the order in your file. A reviewer can compare them with the document line by line.`,
    `Unknown codes will arrive sooner or later, from a firmware update or a bug on the other side. Plan for them with a branch that reports the raw number.`
  ],
  analogy: `Dialling codes for countries are assigned by an international body. You can list them in any order in your phone book, but you do not get to renumber them.`,
  wrongCode: `enum TerminalCode {
  Approved = 0,
  Declined = 5,
  NoFunds = 51,
}

const reply: TerminalCode = 50;`,
  compilerError: `index.ts(7,7): error TS2322: Type '50' is not assignable to type 'TerminalCode'.`,
  code: `enum TerminalCode {
  Approved = 0,
  Declined = 5,
  NoFunds = 51,
}

function explain(code: number): string {
  switch (code) {
    case TerminalCode.Approved:
      return "paid";
    case TerminalCode.Declined:
      return "declined by the bank";
    case TerminalCode.NoFunds:
      return "not enough money";
    default:
      return \`unknown terminal code \${code}\`;
  }
}

console.log(explain(51));
console.log(explain(96));`,
  compilerResult: `No errors.`,
  output: `not enough money
unknown terminal code 96`,
  note: `The parameter is typed number on purpose, since the outside world has not promised to stay inside the enum. The default branch is correct here.`,
  mistakes: [
    `Typing the raw reply as TerminalCode. It claims a guarantee nobody gave, and the default branch then looks unreachable to the next reader.`,
    `Letting automatic values stand in for codes from a specification.`
  ],
  edgeCases: [
    `A numeric code often arrives as text. "51" === TerminalCode.NoFunds is a type error for good reason, so convert with Number first.`
  ],
  subsections: [
    {
      heading: `5.1 Pin the values you store`,
      level: `intermediate`,
      paragraphs: [
        `The same care applies to your own numbers once they are saved. A row written today with stage 2 will be read by next year's version of the code. If that version has a new member in front, stage 2 means something else, and no tool will notice.`,
        `Two rules avoid the problem. Give every stored member an explicit value, and never reuse the number of a member you removed.`
      ],
      analogy: `A museum does not give the inventory number of a lost vase to a new one. The old catalogue cards would all describe the wrong object.`,
      wrongCode: `enum StageV1 {
  Draft,
  Published,
}

enum StageV2 {
  Draft,
  InReview,
  Published,
}

const storedRow = { title: "Tide report", stage: StageV1.Published as number };
console.log(storedRow.title, "is now", StageV2[storedRow.stage]);`,
      compilerError: `No compiler error. At runtime:
Tide report is now InReview`,
      code: `enum ArticleStage {
  Draft = 0,
  Published = 1,
  // 2 was Archived, removed. Do not reuse.
  InReview = 3,
}

const savedRow = { title: "Tide report", stage: 1 };
const stage: ArticleStage = savedRow.stage;
console.log(savedRow.title, "is now", ArticleStage[stage]);`,
      compilerResult: `No errors.`,
      output: `Tide report is now Published`,
      note: `The numbers no longer follow the workflow order, which means you can not use < on this enum. Stability beats elegance for stored values.`
    },
    {
      heading: `5.2 Keys that are numbers`,
      level: `advanced`,
      paragraphs: [
        `A numeric enum can be the key type of a Record. The object keys are strings at runtime, as always in JavaScript, but the lookup with a member works because the number is converted to text on the way in.`,
        `The surprise comes on the way out. Object.keys and Object.entries return strings, so "20" and not Tyre.Winter. Convert them back with Number, or loop over the members and look up each value.`
      ],
      analogy: `You write "Room 12" on the envelope and the hotel files it under the letter R. It gets to the right room, but if you ask for the list of envelopes you see text, not room numbers.`,
      wrongCode: `enum Tyre {
  Summer = 10,
  Winter = 20,
}

const stock: Record<Tyre, number> = { [Tyre.Summer]: 6, [Tyre.Winter]: 0 };
const kinds: Tyre[] = Object.keys(stock);`,
      compilerError: `index.ts(7,7): error TS2322: Type 'string[]' is not assignable to type 'Tyre[]'.
  Type 'string' is not assignable to type 'Tyre'.`,
      code: `enum Tyre {
  Summer = 10,
  Winter = 20,
}

const stock: Record<Tyre, number> = { [Tyre.Summer]: 6, [Tyre.Winter]: 0 };

for (const [key, count] of Object.entries(stock)) {
  const tyre: Tyre = Number(key);
  console.log(typeof key, Tyre[tyre], count);
}`,
      compilerResult: `No errors.`,
      output: `string Summer 6
string Winter 0`,
      note: `If you need to iterate often, a Map<Tyre, number> keeps the keys as numbers and in insertion order.`
    }
  ]
};
