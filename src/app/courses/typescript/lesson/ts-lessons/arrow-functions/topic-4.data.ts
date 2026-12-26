import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `4. Arrow functions in everyday code`,
  level: `intermediate`,
  paragraphs: [
    `Most arrows you write are one-line callbacks for array methods. Chains of filter, map and reduce read almost like a sentence when each arrow does one thing, and the types flow through the chain: what map returns is what the next step receives.`,
    `Watch the types along the chain by hovering over each parameter. If one of them is wider than you expect, the step before it is the culprit. This is a much quicker way to find a problem than adding annotations everywhere.`,
    `There is a limit to the elegance. Once a reduce callback needs four lines and a helper type, a for...of loop is often clearer, and the compiler checks both equally well.`
  ],
  analogy: `On an assembly line you can walk from station to station and look at what is on the belt. The mistake is always between the last good piece and the first bad one.`,
  wrongCode: `interface Session {
  room: string;
  minutes: number;
}

const sessions: Session[] = [{ room: "Blue", minutes: 45 }];
const total = sessions
  .map((session) => \`\${session.minutes}\`)
  .reduce((sum, minutes) => sum + minutes, 0);`,
  compilerError: `index.ts(7,15): error TS2769: No overload matches this call.
  Overload 1 of 3, '(callbackfn: (previousValue: string, currentValue: string, currentIndex: number, array: string[]) => string, initialValue: string): string', gave the following error.
    Argument of type '(sum: number, minutes: string) => string' is not assignable to parameter of type '(previousValue: string, currentValue: string, currentIndex: number, array: string[]) => string'.
      Types of parameters 'sum' and 'previousValue' are incompatible.
        Type 'string' is not assignable to type 'number'.
  Overload 2 of 3, '(callbackfn: (previousValue: number, currentValue: string, currentIndex: number, array: string[]) => number, initialValue: number): number', gave the following error.
    Type 'string' is not assignable to type 'number'.`,
  code: `interface Session {
  room: string;
  minutes: number;
}

const sessions: Session[] = [
  { room: "Blue", minutes: 45 },
  { room: "Red", minutes: 30 },
  { room: "Blue", minutes: 20 },
];

const blueMinutes = sessions
  .filter((session) => session.room === "Blue")
  .map((session) => session.minutes)
  .reduce((sum, minutes) => sum + minutes, 0);

console.log("Blue room:", blueMinutes, "minutes");`,
  compilerResult: `No errors.`,
  output: `Blue room: 65 minutes`,
  note: `Give reduce an initial value, always. Without it an empty array throws a TypeError at runtime, and no type warns you.`,
  mistakes: [
    `Sorting with an arrow that returns a boolean, such as (a, b) => a > b. sort wants a number, and TypeScript says so.`,
    `Using map for its side effects and ignoring the result. forEach or a for...of loop says what you mean.`
  ],
  edgeCases: [
    `Each step of a chain creates a new array. For a few thousand items that is irrelevant. For millions, one loop does the work with less memory.`
  ],
  subsections: [
    {
      heading: `4.1 Type predicates in filter`,
      level: `intermediate`,
      paragraphs: [
        `Filter out the undefined entries of a list and the type does not change in 5.0. The compiler sees an arrow that returns boolean and does not conclude anything about the elements. So the result is still (string | undefined)[], and the next step complains.`,
        `Write the return type of the arrow as a predicate, value is string, and filter returns the narrower array. From TypeScript 5.5 the compiler infers simple predicates like this one by itself. That is course only, not usable in this site's code.`
      ],
      analogy: `A friend sorts your mail and says "done". Did she remove the advertisements? You only know if she tells you what the remaining pile consists of.`,
      wrongCode: `const answers = ["yes", undefined, "no"];
const given: string[] = answers.filter((answer) => answer !== undefined);`,
      compilerError: `index.ts(2,7): error TS2322: Type '(string | undefined)[]' is not assignable to type 'string[]'.
  Type 'string | undefined' is not assignable to type 'string'.
    Type 'undefined' is not assignable to type 'string'.`,
      code: `const answers = ["yes", undefined, "no", undefined];

const given = answers.filter((answer): answer is string => answer !== undefined);
console.log(given.map((answer) => answer.toUpperCase()));

type Reply = { name: string; score?: number };
const replies: Reply[] = [{ name: "Ola", score: 8 }, { name: "Kim" }];
const scored = replies.filter(
  (reply): reply is Reply & { score: number } => reply.score !== undefined,
);
console.log(scored.map(({ name, score }) => \`\${name} \${score.toFixed(1)}\`));`,
      compilerResult: `No errors.`,
      output: `[ 'YES', 'NO' ]
[ 'Ola 8.0' ]`,
      note: `Nobody checks that the predicate matches the test. Write answer === undefined by mistake, and the types will confidently claim the opposite of the truth.`
    },
    {
      heading: `4.2 Async arrows`,
      level: `intermediate`,
      paragraphs: [
        `Put async in front of the parameter list. The arrow then returns a Promise, and the return type, if you write one, must be a Promise as well. Everything else works as in an async function declaration.`,
        `Mind the brackets when you combine async arrows with map. You get an array of Promises, so Promise.all belongs around it. TypeScript shows it in the type, and you notice it as soon as you use an element.`
      ],
      analogy: `Five colleagues have promised you a slide each. You do not have five slides. You have five promises and a meeting at ten.`,
      wrongCode: `const fetchTide = async (port: string): Promise<number> => port.length / 2;

const tides = ["Brest", "Calais"].map(async (port) => fetchTide(port));
const highest = Math.max(...tides);`,
      compilerError: `index.ts(4,26): error TS2345: Argument of type 'Promise<number>' is not assignable to parameter of type 'number'.`,
      code: `const fetchTide = async (port: string): Promise<number> => {
  if (port === "") throw new Error("port name is empty");
  return port.length / 2;
};

const ports = ["Brest", "Calais"];
const tides = await Promise.all(ports.map(async (port) => fetchTide(port)));
console.log("highest:", Math.max(...tides));

const problem = await fetchTide("").catch((error: unknown) =>
  error instanceof Error ? error.message : "unknown",
);
console.log("problem:", problem);`,
      compilerResult: `No errors.`,
      output: `highest: 3
problem: port name is empty`,
      note: `async (port) => fetchTide(port) and (port) => fetchTide(port) do the same here. The extra async is only needed when the arrow itself awaits something.`
    }
  ]
};
