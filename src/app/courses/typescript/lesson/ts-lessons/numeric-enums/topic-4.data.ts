import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `4. Bit flags: several choices in one number`,
  level: `advanced`,
  paragraphs: [
    `A normal enum value answers "which one". Sometimes the question is "which ones". A door can be locked and alarmed and scheduled at the same time. Bit flags pack such answers into one number by giving every member its own bit: 1, 2, 4, 8.`,
    `The operator | combines flags. Since every member has a bit of its own, no combination is ambiguous: 5 can only be 4 and 1. The type of the combination is number, and because number is assignable to the enum you can store it in a variable of the enum type. This is the use case that keeps that permissive rule alive.`,
    `Write the values as shifts, 1 << 0, 1 << 1, 1 << 2. The compiler calculates them, and the pattern makes a mistake visible. A list 1, 2, 4, 8, 12 hides one.`
  ],
  analogy: `A row of light switches in a hallway has one position per switch. Describe the row once, up-down-up, and you have described all three lamps.`,
  diagram: `flag        value   bits
Tracked       1     0 0 1
Insured       2     0 1 0
Fragile       4     1 0 0
-------------------------
Tracked |
Fragile       5     1 0 1`,
  wrongCode: `enum Handling {
  None = 0,
  Tracked = 1 << 0,
  Insured = 1 << 1,
  Fragile = 1 << 2,
}

const label: Handling = 5;`,
  compilerError: `index.ts(8,7): error TS2322: Type '5' is not assignable to type 'Handling'.`,
  code: `enum Handling {
  None = 0,
  Tracked = 1 << 0,
  Insured = 1 << 1,
  Fragile = 1 << 2,
}

const label: Handling = Handling.Tracked | Handling.Fragile;
console.log(label);
console.log(label.toString(2).padStart(3, "0"));`,
  compilerResult: `No errors.`,
  emittedJs: `var Handling;
(function (Handling) {
    Handling[Handling["None"] = 0] = "None";
    Handling[Handling["Tracked"] = 1] = "Tracked";
    Handling[Handling["Insured"] = 2] = "Insured";
    Handling[Handling["Fragile"] = 4] = "Fragile";
})(Handling || (Handling = {}));
const label = Handling.Tracked | Handling.Fragile;
console.log(label);
console.log(label.toString(2).padStart(3, "0"));`,
  output: `5
101`,
  note: `Writing the literal 5 is rejected because 5 is not a declared member, while the expression Tracked | Fragile is fine. Combine by name and you never see that error.`,
  mistakes: [
    `Giving flags the values 1, 2, 3. Three is not a new flag, it is 1 and 2 together.`,
    `Leaving out a None = 0 member. Then there is no readable way to say "nothing set".`
  ],
  edgeCases: [
    `Bitwise operators in JavaScript work on 32-bit integers with a sign. In practice you have room for 31 comfortable flags. Beyond that use a Set.`
  ],
  subsections: [
    {
      heading: `4.1 Testing, adding and removing flags`,
      level: `advanced`,
      paragraphs: [
        `Three operations cover daily use. To test, use & and compare: (value & flag) === flag. To add, use |. To remove, use & together with ~, which flips all bits of the flag.`,
        `The brackets in the test matter. The operator === binds tighter than &, so without brackets JavaScript compares first and masks second. TypeScript usually notices, since the result is then a boolean in a place where arithmetic expects a number.`
      ],
      analogy: `To see whether one lamp is on, you cover the other lamps with your hand and look. To switch it off you flip that one switch and leave its neighbours alone.`,
      wrongCode: `enum Alarm {
  Motion = 1,
  Smoke = 2,
}

function hasSmoke(active: Alarm): boolean {
  return active & Alarm.Smoke === Alarm.Smoke;
}`,
      compilerError: `index.ts(7,3): error TS2322: Type 'number' is not assignable to type 'boolean'.
index.ts(7,19): error TS2363: The right-hand side of an arithmetic operation must be of type 'any', 'number', 'bigint' or an enum type.`,
      code: `enum Alarm {
  None = 0,
  Motion = 1 << 0,
  Smoke = 1 << 1,
  Water = 1 << 2,
}

const has = (active: Alarm, flag: Alarm): boolean => (active & flag) === flag;

let active: Alarm = Alarm.Motion | Alarm.Water;
console.log(has(active, Alarm.Water), has(active, Alarm.Smoke));

active |= Alarm.Smoke;
active &= ~Alarm.Water;
console.log(active, has(active, Alarm.Smoke), has(active, Alarm.Water));`,
      compilerResult: `No errors.`,
      output: `true false
3 true false`,
      note: `Comparing with flag instead of with 0 also gives the right answer when flag itself is a combination.`
    },
    {
      heading: `4.2 Named combinations and readable output`,
      level: `advanced`,
      paragraphs: [
        `A member may refer to earlier members, so common combinations can live in the enum itself: Editor = Read | Write. The compiler calculates the number and callers get a meaningful name.`,
        `A combined number is unreadable in a log. A small function that lists the names of the set bits pays for itself during the first debugging session.`
      ],
      analogy: `"The usual" is a fine order in a café where they know you. On the receipt you still want to see coffee and croissant listed separately.`,
      wrongCode: `enum Right {
  Read = 1 << 0,
  Write = 1 << 1,
  Share = 1 << 2,
  Editor = Read | Writ,
}`,
      compilerError: `index.ts(5,19): error TS2552: Cannot find name 'Writ'. Did you mean 'Write'?`,
      code: `enum Right {
  Read = 1 << 0,
  Write = 1 << 1,
  Share = 1 << 2,
  Editor = Read | Write,
}

const singles = [Right.Read, Right.Write, Right.Share];

function describeRights(rights: Right): string {
  const names = singles.filter((right) => (rights & right) !== 0).map((right) => Right[right]);
  return names.length > 0 ? names.join("+") : "nothing";
}

console.log(Right.Editor, describeRights(Right.Editor));
console.log(describeRights(Right.Editor | Right.Share));
console.log(describeRights(Right.Editor & ~Right.Editor));`,
      compilerResult: `No errors.`,
      output: `3 Read+Write
Read+Write+Share
nothing`,
      note: `Keep the list of single flags separate from the combinations, otherwise Editor would show up next to Read and Write.`
    }
  ]
};
