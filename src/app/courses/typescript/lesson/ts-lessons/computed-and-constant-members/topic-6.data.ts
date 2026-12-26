import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `6. Deciding where a value belongs`,
  level: `advanced`,
  paragraphs: [
    `After all these rules a simple guideline remains. An enum is a list of fixed choices. The more a member needs to be worked out, the less it looks like a fixed choice.`,
    `Constant expressions are welcome when they explain a value. 60 * 60 * 24 says more than 86400, and Read | Write says more than 3. Computed members are legal, but you will meet few places where they are the best solution. A const variable, an object with as const or a function usually does the job with better types.`,
    `Take a second look when an initialiser mentions something other than literals, constants and earlier members. Quite often the enum has two jobs by then, naming the choices and holding configuration.`
  ],
  analogy: `The rules of a board game are printed on the lid. The current score is on a notepad. Printing the score on the lid would be possible, but only once.`,
  wrongCode: `const secondsPerDay = 60 * 60 * 24;

enum Lease {
  Day = secondsPerDay,
  Week = Day * 7,
  Month = daysIn(2) * Day,
}`,
  compilerError: `index.ts(6,11): error TS2304: Cannot find name 'daysIn'.`,
  code: `const secondsPerDay = 60 * 60 * 24;

enum Lease {
  Day = secondsPerDay,
  Week = Day * 7,
}

function leaseUntilMonthEnd(daysLeft: number): number {
  return daysLeft * Lease.Day;
}

console.log(Lease.Day, Lease.Week);
console.log(leaseUntilMonthEnd(3) / Lease.Day);`,
  compilerResult: `No errors.`,
  output: `86400 604800
3`,
  note: `The month has no fixed length, so it became a function with a parameter. The enum keeps what never changes.`,
  mistakes: [
    `Collecting unrelated numbers in an enum because the dot notation looks tidy. Such a collection is a constants object, not a set of choices.`,
    `Computing display values, such as formatted prices, inside an enum.`
  ],
  edgeCases: [
    `Constant folding has no effect on speed you could measure. Prefer the expression that explains the number.`
  ],
  subsections: [
    {
      heading: `6.1 An object for derived numbers`,
      level: `intermediate`,
      paragraphs: [
        `When you want a group of numbers and some of them need a function call, a const object says what you mean. Every property is evaluated normally, and types are inferred. You are not limited to numbers either.`,
        `What you give up is the enum type. In exchange nobody will ask why a list of choices contains a square root.`
      ],
      analogy: `A toolbox takes any tool you put into it. The set of measuring spoons in the drawer has five sizes, and a hammer has no place there.`,
      wrongCode: `enum Sail {
  Mast = 12,
  Diagonal = \`\${Math.sqrt(12 * 12 + 5 * 5)}\`,
}`,
      compilerError: `index.ts(3,14): error TS18033: Type 'string' is not assignable to type 'number' as required for computed enum member values.`,
      code: `const mast = 12;
const boom = 5;

const sail = {
  mast,
  boom,
  diagonal: Math.hypot(mast, boom),
  label: \`\${mast} by \${boom}\`,
} as const;

console.log(sail.diagonal, sail.label);`,
      compilerResult: `No errors.`,
      output: `13 12 by 5`,
      note: `With as const the literal parts keep exact types, while diagonal is typed as number, since nobody can know it before running.`
    },
    {
      heading: `6.2 Verifying computed values at startup`,
      level: `advanced`,
      paragraphs: [
        `If you do keep computed members, perhaps because the numbers come from a formula that belongs to the domain, check their properties once. Uniqueness is the first candidate, a sensible range the second.`,
        `Such a check takes a few lines and runs when the module loads or in a unit test. The test is the better place, since a failing test does not take production down.`
      ],
      analogy: `Before a race the marshal walks along the start line and looks whether two runners wear the same number. It takes a minute and saves an argument at the finish.`,
      wrongCode: `enum Frequency {
  Red = Math.round(430.2),
  Orange = Math.round(490.4),
  Amber = Math.round(489.7),
}

function nameFor(value: Frequency): string {
  return Frequency[value];
}

console.log(nameFor(Frequency.Orange));`,
      compilerError: `No compiler error. At runtime:
Amber`,
      code: `enum Frequency {
  Red = Math.round(430.2),
  Orange = Math.round(490.4),
  Yellow = Math.round(520.1),
}

function assertUnique(name: string, source: Record<string, string | number>): void {
  const values = Object.values(source).filter((value) => typeof value === "number");
  const members = Object.keys(source).filter((key) => Number.isNaN(Number(key)));
  if (new Set(values).size !== members.length) throw new Error(\`\${name} has duplicate values\`);
}

assertUnique("Frequency", Frequency);
console.log(Frequency[Frequency.Orange]);`,
      compilerResult: `No errors.`,
      output: `Orange`,
      note: `In the wrong version Orange and Amber both round to 490, and the later member overwrites the reverse entry. You ask for Orange and read Amber.`
    }
  ]
};
