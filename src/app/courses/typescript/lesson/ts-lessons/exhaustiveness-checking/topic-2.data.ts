import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `2. The assertNever helper`,
  level: `intermediate`,
  paragraphs: [
    `Declaring a variable that nobody needs is a little clumsy. The common solution is a function with a parameter of type never. If you call it with something that is not never, you get an error at the call. If the call really happens at runtime, it throws.`,
    `Both halves are important. The type protects you against members you forgot. The throw protects you against values that should not exist according to the type: data from an API, a database with old entries, a caller in plain JavaScript.`,
    `Its return type is never, too. The compiler then knows that execution does not continue after the call, and a function with return type string needs no additional return.`
  ],
  analogy: `A fire door has an alarm. In normal use nobody goes through it. If someone does, you do not want a door that says nothing.`,
  wrongCode: `function assertNever(value: never): never {
  throw new Error(\`Unhandled value: \${JSON.stringify(value)}\`);
}

type Snack =
  | { kind: "toast"; slices: number }
  | { kind: "soup"; bowl: "small" | "large" }
  | { kind: "salad"; dressing: boolean };

function prepare(snack: Snack): string {
  switch (snack.kind) {
    case "toast":
      return \`toast \${snack.slices} slices\`;
    case "soup":
      return \`fill a \${snack.bowl} bowl\`;
    default:
      return assertNever(snack);
  }
}`,
  compilerError: `index.ts(17,26): error TS2345: Argument of type '{ kind: "salad"; dressing: boolean; }' is not assignable to parameter of type 'never'.`,
  code: `function assertNever(value: never): never {
  throw new Error(\`Unhandled value: \${JSON.stringify(value)}\`);
}

type Snack =
  | { kind: "toast"; slices: number }
  | { kind: "soup"; bowl: "small" | "large" }
  | { kind: "salad"; dressing: boolean };

function prepare(snack: Snack): string {
  switch (snack.kind) {
    case "toast":
      return \`toast \${snack.slices} slices\`;
    case "soup":
      return \`fill a \${snack.bowl} bowl\`;
    case "salad":
      return snack.dressing ? "toss with dressing" : "serve plain";
    default:
      return assertNever(snack);
  }
}

console.log(prepare({ kind: "soup", bowl: "large" }));
console.log(prepare({ kind: "salad", dressing: false }));`,
  compilerResult: `No errors.`,
  output: `fill a large bowl
serve plain`,
  note: `Read the error in the wrong version: it prints the type of the forgotten variant. With object unions the message tells you directly what to add.`,
  mistakes: [
    `Declaring the parameter as unknown or as the union. The function still throws, but the compiler has nothing left to check.`,
    `Passing snack.kind as never. The assertion switches the check off at the only place where you wanted it.`
  ],
  edgeCases: [
    `For a union of literals, TypeScript 5.0 writes "type 'string'" in the message and not the missing word. Hover over the variable in the default branch to see the word.`
  ],
  subsections: [
    {
      heading: `2.1 When an impossible value does arrive`,
      level: `intermediate`,
      paragraphs: [
        `Types are a promise about your own code. They do not control what a server sends or what is in local storage. If a value comes in through a cast, it can reach the default branch, and then the behaviour of your helper counts.`,
        `Throwing is good in most cases, because a wrong state would otherwise continue unnoticed. Include the value in the message. "Unhandled value" alone does not help anyone who reads the log at night.`
      ],
      analogy: `The lift has buttons for five floors. If the display shows floor nine one day, nobody wants it to say "all is well" and open the doors.`,
      wrongCode: `type Alarm = "smoke" | "water";

function react(alarm: Alarm): string {
  if (alarm === "smoke") {
    return "ring the bell";
  }
  return "close the valve";
}

const fromSensor = JSON.parse('"burglar"') as Alarm;
console.log(react(fromSensor));`,
      compilerError: `No compiler error. At runtime:
close the valve`,
      code: `type Alarm = "smoke" | "water";

function unexpected(value: never, where: string): never {
  throw new Error(\`\${where}: unexpected value \${JSON.stringify(value)}\`);
}

function react(alarm: Alarm): string {
  if (alarm === "smoke") return "ring the bell";
  if (alarm === "water") return "close the valve";
  return unexpected(alarm, "react");
}

console.log(react("water"));
try {
  console.log(react(JSON.parse('"burglar"') as Alarm));
} catch (error) {
  console.log(error instanceof Error ? error.message : error);
}`,
      compilerResult: `No errors.`,
      output: `close the valve
react: unexpected value "burglar"`,
      note: `The wrong version treats "not smoke" as "water". That is correct for the type and wrong for the world. Test each member explicitly if the consequences are serious.`
    },
    {
      heading: `2.2 Failing softly in the user interface`,
      level: `advanced`,
      paragraphs: [
        `An exception while drawing a page can bring down the entire page. For a decorative icon that is out of proportion. Then keep the compile-time check and choose a mild reaction at runtime: report the value and return something neutral.`,
        `The helper takes the never parameter as before and in addition a fallback. The strictness at build time stays the same.`
      ],
      analogy: `If the pianist does not know a piece, he does not stop the wedding. He plays something quiet, and afterwards he tells the organiser that a sheet was missing.`,
      wrongCode: `type Mood = "calm" | "tense" | "happy";

function fallback<T>(value: never, neutral: T): T {
  console.log("unknown value", String(value));
  return neutral;
}

function colour(mood: Mood): string {
  switch (mood) {
    case "calm":
      return "blue";
    case "tense":
      return "red";
    default:
      return fallback(mood, "grey");
  }
}`,
      compilerError: `index.ts(15,23): error TS2345: Argument of type 'string' is not assignable to parameter of type 'never'.`,
      code: `type Mood = "calm" | "tense" | "happy";
const reports: string[] = [];

function fallback<T>(value: never, neutral: T): T {
  reports.push(\`unknown value \${String(value)}\`);
  return neutral;
}

function colour(mood: Mood): string {
  switch (mood) {
    case "calm":
      return "blue";
    case "tense":
      return "red";
    case "happy":
      return "yellow";
    default:
      return fallback(mood, "grey");
  }
}

console.log(colour("happy"), colour("gloomy" as string as Mood));
console.log(reports);`,
      compilerResult: `No errors.`,
      output: `yellow grey
[ 'unknown value gloomy' ]`,
      note: `Use the soft version for display and the throwing version for anything that stores data or moves money.`
    }
  ]
};
