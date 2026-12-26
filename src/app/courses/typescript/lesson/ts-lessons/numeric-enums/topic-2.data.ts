import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `2. Traffic between number and enum`,
  level: `beginner`,
  paragraphs: [
    `A numeric enum member is assignable to number, always, without a conversion. The other direction is where people get surprised. A variable of type number is assignable to any numeric enum, even though it may hold anything.`,
    `Literals are treated more carefully. Since TypeScript 5.0 the compiler knows the exact set of values and rejects a literal that is not in it, with TS2322. Write 2 where the enum has 0, 1 and 2, and it passes. Write 7 and it does not. Before 5.0 both went through.`,
    `So the protection depends on what the compiler can see. It can see a literal. It cannot see what a number variable will contain when the program runs, and it lets that pass because bit flags would be painful otherwise.`
  ],
  analogy: `A parking attendant reads the plate of every car that drives past slowly. A closed trailer gets waved through with whatever is inside.`,
  wrongCode: `enum Heat {
  Low,
  Medium,
  High,
}

const stove: Heat = 7;`,
  compilerError: `index.ts(7,7): error TS2322: Type '7' is not assignable to type 'Heat'.`,
  code: `enum Heat {
  Low,
  Medium,
  High,
}

const asNumber: number = Heat.High;
const fromLiteral: Heat = 1;
const measured: number = 7;
const accepted: Heat = measured;

console.log(asNumber, fromLiteral === Heat.Medium);
console.log(accepted, Heat[accepted]);`,
  compilerResult: `No errors. The last assignment is accepted even though 7 is no member of Heat.`,
  output: `2 true
7 undefined`,
  note: `The final line prints undefined for the name. That is the bill for the unchecked assignment, and in real code it arrives much later.`,
  mistakes: [
    `Reading the clean compile of const heat: Heat = someNumber as proof that the number is valid.`,
    `Writing Number(member) or +member to get the number. The member already is one.`
  ],
  edgeCases: [
    `Assignability from number exists for numeric enums only. No string variable is ever assignable to a string enum.`
  ],
  subsections: [
    {
      heading: `2.1 A checked conversion`,
      level: `intermediate`,
      paragraphs: [
        `The fix for the open side door is a function that takes a number and returns either a member or nothing. Everything after that call can trust the type.`,
        `Inside the function you compare with the real values. Collect them once in a Set, outside the function, so that the check costs a single lookup.`
      ],
      analogy: `A ticket machine that swallows any coin is cheap to build. The one that measures the coin first is the one the operator buys twice.`,
      wrongCode: `enum Berth {
  Window = 1,
  Aisle = 2,
}

function toBerth(value: number): Berth {
  return value === 1 || value === 2 ? value : undefined;
}`,
      compilerError: `index.ts(7,3): error TS2322: Type '1 | 2 | undefined' is not assignable to type 'Berth'.
  Type 'undefined' is not assignable to type 'Berth'.`,
      code: `enum Berth {
  Window = 1,
  Aisle = 2,
}

const berths = new Set<number>([Berth.Window, Berth.Aisle]);

function isBerth(value: number): value is Berth {
  return berths.has(value);
}

for (const value of [2, 5]) {
  console.log(value, isBerth(value) ? \`berth \${Berth[value]}\` : "no such berth");
}`,
      compilerResult: `No errors.`,
      output: `2 berth Aisle
5 no such berth`,
      note: `A type predicate reads well at the call site, and unlike an assertion it comes with an actual test.`
    },
    {
      heading: `2.2 Arithmetic leaves the enum behind`,
      level: `intermediate`,
      paragraphs: [
        `Add 1 to a member and the result is of type number, not of the enum. That is reasonable, since the sum may not be a member. The surprising half follows from the rule above: you can assign that number straight back to the enum.`,
        `Together these two rules mean that a calculated step off the end compiles. Whenever you calculate with members, check the boundary yourself.`
      ],
      analogy: `Climbing one rung at a time is safe until you run out of ladder. The ladder does not tell you, you have to look up.`,
      wrongCode: `enum Chapter {
  Intro,
  Story,
  Epilogue,
}

function turnPage(chapter: Chapter): Chapter {
  return chapter + 1;
}

console.log(Chapter[turnPage(Chapter.Intro)]);
console.log(Chapter[turnPage(Chapter.Epilogue)]);`,
      compilerError: `No compiler error. At runtime:
Story
undefined`,
      code: `enum Chapter {
  Intro,
  Story,
  Epilogue,
}

function turnPage(chapter: Chapter): Chapter {
  return chapter === Chapter.Epilogue ? Chapter.Epilogue : chapter + 1;
}

let current = Chapter.Intro;
for (let turn = 0; turn < 4; turn++) {
  console.log(Chapter[current]);
  current = turnPage(current);
}`,
      compilerResult: `No errors.`,
      output: `Intro
Story
Epilogue
Epilogue`,
      note: `This works only while the values have no gaps. With gaps, keep an array of the members in order and step through that instead.`
    }
  ]
};
