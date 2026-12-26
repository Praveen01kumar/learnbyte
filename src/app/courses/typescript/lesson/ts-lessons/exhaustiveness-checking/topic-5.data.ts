import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `5. Compiler options and the lint rule`,
  level: `advanced`,
  paragraphs: [
    `The techniques so far depend on you remembering to use them. Two compiler options and a lint rule cover part of what you forget.`,
    `noImplicitReturns reports functions in which some paths return a value and others do not. That catches incomplete switches in functions without an annotated return type. noFallthroughCasesInSwitch reports a case that runs into the next one because break is missing. Neither is part of strict, so you have to turn them on.`,
    `The real tool is switch-exhaustiveness-check from typescript-eslint. It looks at each switch over a union and reports the missing members by name, including in functions that return nothing. It needs type information, so the linter must be configured with your tsconfig.`
  ],
  analogy: `A seat belt works if you put it on. The car that beeps until you have done so works for people who are thinking about something else.`,
  tsconfig: `{
  "compilerOptions": {
    "strict": true,
    "noImplicitReturns": true,
    "noFallthroughCasesInSwitch": true
  }
}`,
  shell: `npm install --save-dev eslint typescript-eslint
npx eslint "src/**/*.ts"`,
  wrongCode: `type Gate = "open" | "closed" | "jammed";

function signal(gate: Gate) {
  switch (gate) {
    case "open":
      return "green";
    case "closed":
      return "red";
  }
}`,
  compilerError: `index.ts(3,10): error TS7030: Not all code paths return a value.`,
  code: `type Gate = "open" | "closed" | "jammed";

function signal(gate: Gate) {
  switch (gate) {
    case "open":
      return "green";
    case "closed":
    case "jammed":
      return "red";
  }
}

const gates: Gate[] = ["open", "jammed"];
console.log(gates.map(signal));`,
  compilerResult: `No errors. Two labels in a row without code between them are not a fallthrough for this option.`,
  output: `[ 'green', 'red' ]`,
  note: `In the lint configuration, the rule is called @typescript-eslint/switch-exhaustiveness-check. It is not in the basic recommended set, so enable it by name.`,
  mistakes: [
    `Adding a default with a break only to satisfy another lint rule such as default-case. It hides missing members from the reader.`,
    `Assuming that noImplicitReturns checks void functions. If no path returns a value, there is nothing to compare.`
  ],
  edgeCases: [
    `By default, the lint rule reports a missing member even though the switch has a default. The option considerDefaultExhaustiveForUnions changes that. Look at the documentation of the version you have installed, since the defaults have changed over time.`
  ],
  subsections: [
    {
      heading: `5.1 Is a default good or bad?`,
      level: `intermediate`,
      paragraphs: [
        `A default says: treat everything else in the same way. That is right if it is true for members that do not exist yet as well. "All other keys are ignored" is a good default. "All other payment methods are free" is not.`,
        `Ask what should happen on the day somebody adds a member. If you want to be asked, leave the default out or put a never check into it. If the answer is certain, write the default and a short reason.`
      ],
      analogy: `"All other visitors, please queue on the left" is a useful sign, no matter who comes. "All other passengers are pilots" is a sign that will cause trouble one day.`,
      wrongCode: `type Role = "visitor" | "guide" | "curator" | "contractor";

function mayTouch(role: Role): boolean {
  switch (role) {
    case "guide":
    case "curator":
      return true;
    case "visitor":
      return false;
    default:
      return role satisfies never;
  }
}`,
      compilerError: `index.ts(11,7): error TS2322: Type 'string' is not assignable to type 'boolean'.
index.ts(11,29): error TS1360: Type 'string' does not satisfy the expected type 'never'.`,
      code: `type Role = "visitor" | "guide" | "curator" | "contractor";
type Key = "ArrowLeft" | "ArrowRight" | "Enter" | "Escape" | "Tab";

function mayTouch(role: Role): boolean {
  switch (role) {
    case "guide":
    case "curator":
      return true;
    case "visitor":
    case "contractor":
      return false;
  }
}

function moveBy(key: Key): number {
  switch (key) {
    case "ArrowLeft":
      return -1;
    case "ArrowRight":
      return 1;
    default:
      return 0; // any other key leaves the picture where it is
  }
}

console.log(mayTouch("curator"), mayTouch("contractor"));
console.log(moveBy("ArrowRight"), moveBy("Tab"));`,
      compilerResult: `No errors.`,
      output: `true false
1 0`,
      note: `Permissions, prices and data formats should never have a catch-all default. Key presses, log levels and decoration usually may.`
    },
    {
      heading: `5.2 Enums are checked in the same way`,
      level: `beginner`,
      paragraphs: [
        `An enum behaves like a union of its members, so all the techniques apply. The labels are written as Priority.High, and after the last one the variable is never.`,
        `If you mix members from different sources, for example an enum and additional strings, the union of the two is checked as a whole.`
      ],
      analogy: `Whether the drawers are numbered or named, you know that you have looked into all of them once no drawer is left.`,
      wrongCode: `enum Priority {
  Low,
  Normal,
  High,
}

function hours(priority: Priority): number {
  switch (priority) {
    case Priority.Low:
      return 72;
    case Priority.Normal:
      return 24;
    default:
      return priority satisfies never;
  }
}`,
      compilerError: `index.ts(14,33): error TS1360: Type 'Priority' does not satisfy the expected type 'never'.`,
      code: `enum Priority {
  Low = "low",
  Normal = "normal",
  High = "high",
}

function hours(priority: Priority): number {
  switch (priority) {
    case Priority.Low:
      return 72;
    case Priority.Normal:
      return 24;
    case Priority.High:
      return 4;
    default:
      return priority satisfies never;
  }
}

const waiting = Object.values(Priority).map((priority) => \`\${priority} \${hours(priority)}h\`);
console.log(waiting.join(", "));`,
      compilerResult: `No errors.`,
      output: `low 72h, normal 24h, high 4h`,
      note: `The message only says that the type Priority does not satisfy never. As with literals, hover over the variable in the default branch to see that Priority.High is the member left over.`
    }
  ]
};
