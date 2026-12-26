import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `5. Changing values that are already out there`,
  level: `advanced`,
  paragraphs: [
    `Renaming a member is a safe refactoring. The editor changes every use and the value stays. Changing the value is something else entirely: every stored row, every cached response and every old client still has the previous text.`,
    `Treat it like a change to a database schema. First teach the reading side to accept both, then switch the writing side, then convert the stored data, and only at the end remove the old text from the parser. Each step can be released on its own.`,
    `The enum itself only ever contains the current values. The history lives in the parser.`
  ],
  analogy: `When a street gets a new name, the old sign stays up for a year with a red line through it. Letters to the old address still arrive, but new letterheads use the new one.`,
  wrongCode: `enum Membership {
  Basic = "basic",
  Family = "household",
}

const savedLastYear = ["basic", "family"];
const active = savedLastYear.filter((text) => Object.values<string>(Membership).includes(text));
console.log(\`\${active.length} of \${savedLastYear.length} members can still log in\`);`,
  compilerError: `No compiler error. At runtime:
1 of 2 members can still log in`,
  code: `enum Membership {
  Basic = "basic",
  Family = "household",
}

const formerValues: Record<string, Membership> = { family: Membership.Family };

function readMembership(text: string): Membership | undefined {
  return Object.values(Membership).find((value) => value === text) ?? formerValues[text];
}

const savedLastYear = ["basic", "family", "household"];
console.log(savedLastYear.map(readMembership));`,
  compilerResult: `No errors.`,
  output: `[ 'basic', 'household', 'household' ]`,
  note: `Ask first whether the value has to change at all. An old-fashioned value behind a well-named member hurts nobody.`,
  mistakes: [
    `Editing an enum value because the name was changed and it "looked inconsistent". The two are independent on purpose.`,
    `Removing a member while old rows still contain it, without deciding how those rows should be read.`
  ],
  edgeCases: [
    `A plain object used as a dictionary also answers to inherited names such as "constructor". Use a Map or Object.hasOwn when the text comes from users.`
  ],
  subsections: [
    {
      heading: `5.1 From numeric to string`,
      level: `advanced`,
      paragraphs: [
        `Many projects start with a numeric enum and regret it when the numbers show up in the first support ticket. The migration is mechanical. Create the string enum, map the old numbers to the new members, and convert when reading.`,
        `Keep the old numbers in one table with a comment that says which version wrote them. In a year that table will be the only documentation left.`
      ],
      analogy: `After a currency change shops showed both prices for a while. The till worked in the new currency from the first day, and the conversion happened at one spot, when old notes came in.`,
      wrongCode: `enum Season {
  Spring = "spring",
  Autumn = "autumn",
}

const fromOldNumber: Record<0 | 1, Season> = { 0: Season.Spring, 1: 1 };`,
      compilerError: `index.ts(6,66): error TS2322: Type 'number' is not assignable to type 'Season'.`,
      code: `enum Season {
  Spring = "spring",
  Autumn = "autumn",
}

// Rows written before version 3 stored a number.
const numericSeasons = [Season.Spring, Season.Autumn];

function readSeason(raw: string | number): Season | undefined {
  return typeof raw === "number"
    ? numericSeasons.at(raw)
    : Object.values(Season).find((season) => season === raw);
}

console.log([1, "spring", 0, "winter"].map(readSeason));`,
      compilerResult: `No errors.`,
      output: `[ 'autumn', 'spring', 'spring', undefined ]`,
      note: `at returns undefined past the end and says so in its type. Watch out for negative numbers, at(-1) is the last element.`
    },
    {
      heading: `5.2 Handling values from the future`,
      level: `advanced`,
      paragraphs: [
        `A client that was built last month talks to a server that was updated today. The server knows a new member, the client does not. Throwing an error breaks the whole screen because of one unknown word.`,
        `One solution is a type that admits it: the enum or an explicit unknown case that carries the raw text. Code that handles the known members stays exhaustive, and the extra case forces you to decide what the user sees.`
      ],
      analogy: `An old guide book does not list the new tram line. A sensible traveller notes "line 14, not in the book" and does not tear the page out.`,
      wrongCode: `enum Notice {
  Delay = "delay",
  Closure = "closure",
}

type IncomingNotice = { known: true; notice: Notice } | { known: false; raw: string };

function show(incoming: IncomingNotice): string {
  return \`notice: \${incoming.notice}\`;
}`,
      compilerError: `index.ts(9,30): error TS2339: Property 'notice' does not exist on type 'IncomingNotice'.
  Property 'notice' does not exist on type '{ known: false; raw: string; }'.`,
      code: `enum Notice {
  Delay = "delay",
  Closure = "closure",
}

type IncomingNotice = { known: true; notice: Notice } | { known: false; raw: string };

function readNotice(raw: string): IncomingNotice {
  const notice = Object.values(Notice).find((value) => value === raw);
  return notice === undefined ? { known: false, raw } : { known: true, notice };
}

function show(incoming: IncomingNotice): string {
  return incoming.known ? \`notice: \${incoming.notice}\` : \`please update the app (\${incoming.raw})\`;
}

console.log(show(readNotice("closure")));
console.log(show(readNotice("strike")));`,
      compilerResult: `No errors.`,
      output: `notice: closure
please update the app (strike)`,
      note: `Resist adding Unknown = "unknown" to the enum itself. Somebody will store it, and then it is a real value with no meaning.`
    }
  ]
};
