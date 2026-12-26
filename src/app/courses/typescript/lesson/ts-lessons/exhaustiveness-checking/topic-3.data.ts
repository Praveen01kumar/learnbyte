import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `3. satisfies never and other short forms`,
  level: `intermediate`,
  paragraphs: [
    `Since TypeScript 4.9 there is a form without a helper: source satisfies never. The operator checks that an expression fits a type and does not change anything. In a default branch it says "nothing may be left here".`,
    `It produces no code of its own. At runtime only the expression remains, a value that is read and thrown away. If an unknown value arrives, nothing happens, and the function continues after the switch. You can combine it with a throw if you want both.`,
    `So the choice between assertNever and satisfies never depends on whether a runtime reaction is needed. For purely internal values the short form is enough.`
  ],
  analogy: `An inspector looks at the empty hall, nods and leaves. A guard would stay and stop anyone who comes in later. Both have checked that the hall is empty.`,
  wrongCode: `type Tempo = "slow" | "walking" | "fast";

function beats(tempo: Tempo): number {
  let result = 0;
  switch (tempo) {
    case "slow":
      result = 60;
      break;
    case "fast":
      result = 140;
      break;
    default:
      tempo satisfies never;
  }
  return result;
}`,
  compilerError: `index.ts(13,23): error TS1360: Type 'string' does not satisfy the expected type 'never'.`,
  code: `type Tempo = "slow" | "walking" | "fast";

function beats(tempo: Tempo): number {
  let result = 0;
  switch (tempo) {
    case "slow":
      result = 60;
      break;
    case "walking":
      result = 90;
      break;
    case "fast":
      result = 140;
      break;
    default:
      tempo satisfies never;
  }
  return result;
}

console.log(beats("walking"), beats("fast"));`,
  compilerResult: `No errors.`,
  emittedJs: `function beats(tempo) {
    let result = 0;
    switch (tempo) {
        case "slow":
            result = 60;
            break;
        case "walking":
            result = 90;
            break;
        case "fast":
            result = 140;
            break;
        default:
            tempo;
    }
    return result;
}
console.log(beats("walking"), beats("fast"));`,
  output: `90 140`,
  note: `In the emitted JavaScript the default branch contains just the name of the variable. The check has disappeared like any other type.`,
  mistakes: [
    `Relying on satisfies never to stop bad data. It does not exist at runtime.`,
    `Writing as never in place of satisfies never. as forces the type, satisfies checks it.`
  ],
  edgeCases: [
    `A linter may report the line as an unused expression. Writing throw new Error(...) with the satisfies expression inside the message avoids this and gives you a runtime check.`
  ],
  subsections: [
    {
      heading: `3.1 Throwing and checking in one line`,
      level: `intermediate`,
      paragraphs: [
        `You can put the expression into the error message. The template string needs the value anyway, and satisfies never checks it on the way. No helper has to be imported, and you see the reaction directly in the switch.`,
        `This form is popular in projects that do not want to share a utility module between packages.`
      ],
      analogy: `The note at the bottom of the checklist says: "If you get here with an item in your hand, call me". It is both an instruction and a check.`,
      wrongCode: `type Ticket = "adult" | "child" | "senior";

function price(ticket: Ticket): number {
  switch (ticket) {
    case "adult":
      return 14;
    case "child":
      return 6;
    default:
      throw new Error(\`no price for \${ticket satisfies never}\`);
  }
}`,
      compilerError: `index.ts(10,56): error TS1360: Type 'string' does not satisfy the expected type 'never'.`,
      code: `type Ticket = "adult" | "child" | "senior";

function price(ticket: Ticket): number {
  switch (ticket) {
    case "adult":
      return 14;
    case "child":
      return 6;
    case "senior":
      return 9;
    default:
      throw new Error(\`no price for \${ticket satisfies never}\`);
  }
}

console.log(price("adult") + price("senior"));
try {
  price(JSON.parse('"dog"') as Ticket);
} catch (error) {
  console.log(error instanceof Error ? error.message : error);
}`,
      compilerResult: `No errors.`,
      output: `23
no price for dog`,
      note: `The error is TS1360. If you see this code in a default branch, a case is missing.`
    },
    {
      heading: `3.2 if chains and conditional expressions`,
      level: `beginner`,
      paragraphs: [
        `The check is not tied to switch. After a series of ifs with returns, the variable is never too, if everything was covered. In a nested conditional expression, the last alternative is the place for it.`,
        `For two or three members this is shorter than a switch. Do not chain more than that, because the eye finds a missing case label more easily than a missing question mark.`
      ],
      analogy: `Whether you tick the names on a list or call them out in a circle does not matter. At the end nobody may be left who was not named.`,
      wrongCode: `type Hand = "rock" | "paper" | "scissors";

const beats = (hand: Hand): Hand =>
  hand === "rock" ? "scissors"
  : hand === "paper" ? "rock"
  : (hand satisfies never);`,
      compilerError: `index.ts(6,21): error TS1360: Type 'string' does not satisfy the expected type 'never'.`,
      code: `type Hand = "rock" | "paper" | "scissors";

const beats = (hand: Hand): Hand =>
  hand === "rock" ? "scissors"
  : hand === "paper" ? "rock"
  : hand === "scissors" ? "paper"
  : (hand satisfies never);

function winner(first: Hand, second: Hand): string {
  if (first === second) return "draw";
  return beats(first) === second ? "first wins" : "second wins";
}

console.log(winner("rock", "scissors"), "/", winner("paper", "scissors"), "/", winner("rock", "rock"));`,
      compilerResult: `No errors.`,
      output: `first wins / second wins / draw`,
      note: `Without the last line, "scissors" would have been the silent else. Another member would then have been treated as scissors.`
    }
  ]
};
