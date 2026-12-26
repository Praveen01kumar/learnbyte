import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `1. How members get their numbers`,
  level: `beginner`,
  paragraphs: [
    `Write a list of names and the compiler counts: 0, 1, 2 and so on. Give a member an explicit number and counting continues from there. The rule in full is short. A member without a value is the previous member plus one, and the first member without a value is 0.`,
    `There is no memory of the values used earlier and no check for collisions. The compiler looks at the member directly above, adds one, and moves on.`,
    `This counting happens while compiling. The emitted JavaScript contains the final numbers, so nothing is calculated when the program starts.`
  ],
  analogy: `Numbered raffle tickets on a roll work like this. Tear off the first hundred and the next one is 101, no matter who bought the others.`,
  wrongCode: `enum LiftFloor {
  Basement = -1,
  Lobby,
  Restaurant,
}

const button: LiftFloor = LiftFloor.Roof;`,
  compilerError: `index.ts(7,37): error TS2339: Property 'Roof' does not exist on type 'typeof LiftFloor'.`,
  code: `enum LiftFloor {
  Basement = -1,
  Lobby,
  Restaurant,
  Roof = 12,
  Antenna,
}

console.log(LiftFloor.Basement, LiftFloor.Lobby, LiftFloor.Restaurant);
console.log(LiftFloor.Roof, LiftFloor.Antenna);`,
  compilerResult: `No errors.`,
  output: `-1 0 1
12 13`,
  note: `Negative starts are fine. Lobby lands on 0 here because it follows -1.`,
  mistakes: [
    `Assuming the compiler avoids numbers that are already taken. It never looks further than the previous member.`,
    `Inserting a member at the top of an enum without values. Every member below shifts by one, and so does the meaning of every number stored earlier.`
  ],
  edgeCases: [
    `Counting works from decimals too. After 1.5 comes 2.5. Nobody will thank you for using that.`
  ],
  subsections: [
    {
      heading: `1.1 Starting somewhere else`,
      level: `beginner`,
      paragraphs: [
        `Setting the first value is enough to move the whole range. A start at 1 is popular because it keeps 0, which is falsy, out of the set. A start at 100 leaves room when several enums share a numbering plan.`,
        `You decide it in one spot, and the members below follow. That is convenient until a member gets moved above the first one, so put a comment there if the start value has a meaning outside your code.`
      ],
      analogy: `House numbers in a new street can begin at 200 because the old part of the street ends at 180. The builder decides the first, the rest follow by themselves.`,
      wrongCode: `enum Lane {
  Outer,
  Middle,
  Inner,
}

function announce(lane?: Lane): string {
  return \`lane \${lane || "not drawn yet"}\`;
}

console.log(announce(Lane.Outer));`,
      compilerError: `No compiler error. At runtime:
lane not drawn yet`,
      code: `enum Lane {
  Outer = 1,
  Middle,
  Inner,
}

function announce(lane?: Lane): string {
  return \`lane \${lane ?? "not drawn yet"}\`;
}

console.log(announce(Lane.Outer));
console.log(announce(Lane.Inner));
console.log(announce());`,
      compilerResult: `No errors.`,
      output: `lane 1
lane 3
lane not drawn yet`,
      note: `The operator ?? only reacts to null and undefined. With || the member that equals 0 disappears.`
    },
    {
      heading: `1.2 Gaps and duplicate values`,
      level: `intermediate`,
      paragraphs: [
        `Explicit values can jump forward, jump back, or repeat. Repeats are legal and sometimes intended: an alias for a member that was renamed, for example. When it happens by accident, two names mean the same thing at runtime and no comparison can tell them apart.`,
        `The accident nearly always has the same shape. Somebody sets an explicit value in the middle, and that value, or the automatic ones counting on from it, lands on a number that is already in use.`
      ],
      analogy: `Two lockers with number 14 on the door look fine in the corridor. The trouble starts when somebody brings a key.`,
      wrongCode: `enum Fault {
  Paper = 1,
  Toner,
  Door,
  Network = 2,
  Sleep,
}

console.log(Fault.Toner === (Fault.Network as Fault));
console.log(Fault.Door, Fault.Sleep);`,
      compilerError: `No compiler error. At runtime:
true
3 3`,
      code: `enum Fault {
  Paper = 1,
  Toner = 2,
  Door = 3,
  Network = 20,
  Sleep = 21,
}

const codes = Object.values(Fault).filter((entry) => typeof entry === "number");
console.log(codes);
console.log(new Set(codes).size === codes.length ? "all codes unique" : "duplicate codes");`,
      compilerResult: `No errors.`,
      output: `[ 1, 2, 3, 20, 21 ]
all codes unique`,
      note: `Once you set one value by hand, set all of them. The rule @typescript-eslint/no-duplicate-enum-values also catches repeats that are written out.`
    }
  ]
};
