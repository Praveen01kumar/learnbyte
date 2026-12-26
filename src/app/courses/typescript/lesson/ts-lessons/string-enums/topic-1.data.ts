import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `1. Every member carries its own text`,
  level: `beginner`,
  paragraphs: [
    `You declare a string enum by giving each member a string value. There is no automatic numbering here, since there is no obvious next string after "queued". Forget one and the compiler asks for it.`,
    `The name on the left is for your code. The value on the right is for the outside world. They are free to differ, and often should. A name follows the style of your codebase, PascalCase as a rule. A value follows the style of whatever stores or receives it, which might be lower case, snake case or a cryptic abbreviation from an old system.`,
    `At runtime a member is an ordinary JavaScript string. It has a length, it can be concatenated and it has all the string methods.`
  ],
  analogy: `Actors have a name on the programme and a role on stage. The audience talks about the role, the payroll office uses the name, and both know who is meant.`,
  wrongCode: `enum JobState {
  Queued = "queued",
  Printing = "printing",
  Jammed,
}`,
  compilerError: `index.ts(4,3): error TS1061: Enum member must have initializer.`,
  code: `enum JobState {
  Queued = "queued",
  Printing = "printing",
  Jammed = "paper_jam",
}

function logChange(jobId: number, from: JobState, to: JobState): string {
  return \`job \${jobId}: \${from} -> \${to}\`;
}

console.log(logChange(8812, JobState.Printing, JobState.Jammed));
console.log(JobState.Queued.toUpperCase(), JobState.Queued.length);`,
  compilerResult: `No errors.`,
  output: `job 8812: printing -> paper_jam
QUEUED 6`,
  note: `TS1061 for a string enum nearly always means that the last member you added has no value yet.`,
  mistakes: [
    `Copying a line and forgetting to change the value. Two members with the same text compile without complaint and are equal at runtime.`,
    `Using display text such as "Paper jam, please open tray 2" as the value. The value is an identifier, and wording for users changes far more often.`
  ],
  edgeCases: [
    `Values can contain any characters, including spaces and accents, but simple lower-case text saves trouble in URLs and file names.`
  ],
  subsections: [
    {
      heading: `1.1 Picking a value style and keeping it`,
      level: `beginner`,
      paragraphs: [
        `Three styles are common: the same as the name, lower case with underscores, and lower case with hyphens. None of them is better in itself. What hurts is a mixture, because then nobody can guess the value and every search in the logs starts with a trip to the source file.`,
        `If the value belongs to somebody else's system, copy it exactly, ugliness included. The enum is the one place where that ugliness lives, and the rest of your code only sees the clean name.`
      ],
      analogy: `Spice jars with uniform labels look boring. You also find the cumin with one hand while the other one is stirring.`,
      wrongCode: `enum StationFeed {
  Breakfast = "breakfast_show",
  Drive = "drive_time",
}

const slot: StationFeed = StationFeed.breakfast_show;`,
      compilerError: `index.ts(6,39): error TS2339: Property 'breakfast_show' does not exist on type 'typeof StationFeed'.`,
      code: `enum StationFeed {
  Breakfast = "breakfast_show",
  Drive = "drive_time",
}

const values = Object.values(StationFeed);
const consistent = values.every((value) => /^[a-z]+(_[a-z]+)*$/.test(value));

console.log(values);
console.log("snake case everywhere:", consistent);`,
      compilerResult: `No errors.`,
      output: `[ 'breakfast_show', 'drive_time' ]
snake case everywhere: true`,
      note: `You access a member by its name, never by its value. StationFeed.breakfast_show does not exist, and no lookup from value to name is generated either.`
    },
    {
      heading: `1.2 Comparing and switching`,
      level: `beginner`,
      paragraphs: [
        `Two members are compared with ===, which compares the text. A switch works as with any enum, and it is checked for completeness when the return type is declared.`,
        `TypeScript does let you compare an enum variable with a matching literal: state === "open" compiles when "open" is one of the values. A literal that is no value of the enum is rejected with TS2367. So a typo is caught, but the member is still preferable, because rename and "find all references" only follow the member.`
      ],
      analogy: `Calling a colleague by a nickname works while everyone in the room knows it. On the visitor list you put the real name, since that is what people will look up.`,
      wrongCode: `enum Hatch {
  Open = "open",
  Closed = "closed",
}

function canDive(hatch: Hatch): boolean {
  return hatch === "close";
}`,
      compilerError: `index.ts(7,10): error TS2367: This comparison appears to be unintentional because the types 'Hatch' and '"close"' have no overlap.`,
      code: `enum Hatch {
  Open = "open",
  Closed = "closed",
}

function advise(hatch: Hatch): string {
  switch (hatch) {
    case Hatch.Open:
      return "close it before diving";
    case Hatch.Closed:
      return "ready to dive";
  }
}

console.log(advise(Hatch.Closed));
console.log(Hatch.Open === ("open" as Hatch));`,
      compilerResult: `No errors.`,
      output: `ready to dive
true`,
      note: `Order comparisons with < are alphabetical on strings. If you need a ranking, keep it in a separate table.`
    }
  ]
};
