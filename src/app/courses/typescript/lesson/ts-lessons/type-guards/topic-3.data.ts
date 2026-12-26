import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `3. Truthiness and equality checks`,
  level: `beginner`,
  paragraphs: [
    `You do not need a keyword to narrow. An if with just the variable in it removes everything that is certainly falsy, which includes null and undefined. Comparing with === works for literal values, for null, for undefined, and even between two variables.`,
    `Truthiness is the blunter tool. It treats null, undefined, 0, NaN, the empty string and false alike. Equality is precise and says exactly which value you mean, so it is the safer habit when numbers or strings are involved.`
  ],
  analogy: `Asking "did you bring anything?" lumps an empty bag together with no bag. Asking "did you bring a bag?" does not. For a luggage counter the difference matters.`,
  wrongCode: `function boardingGate(gate: string | null): string {
  return "Go to gate " + gate.toUpperCase();
}`,
  compilerError: `index.ts(2,26): error TS18047: 'gate' is possibly 'null'.`,
  code: `function boardingGate(gate: string | null): string {
  if (gate) {
    return "Go to gate " + gate.toUpperCase();
  }
  return gate === "" ? "Gate left blank by staff" : "Gate not announced";
}

console.log(boardingGate("b12"));
console.log(boardingGate(""));
console.log(boardingGate(null));`,
  compilerResult: `No errors.`,
  output: `Go to gate B12
Gate left blank by staff
Gate not announced`,
  note: `In the false branch of if (gate) the empty string is still possible, which is why comparing with "" on the last line compiles.`,
  mistakes: [
    `Writing if (count) when zero is a legal count. The type narrows happily, the logic is wrong.`,
    `Comparing two unrelated literal types and ignoring the resulting error. TS2367 says the types have no overlap, and it usually means a typo in the string.`
  ],
  edgeCases: [
    `NaN is falsy but its type is number, so the false branch of a truthiness check on number | undefined still includes number.`
  ],
  subsections: [
    {
      heading: `3.1 The zero and empty string trap`,
      level: `beginner`,
      paragraphs: [
        `This is the bug that slips through code review most often. A discount of 0 percent, a balance of 0, a blank middle name: all valid, all falsy. The compiler cannot warn you because the code is well typed. Only the meaning is off.`,
        `Write value !== undefined, or value !== null, or the loose value != null that covers both. The last one is the single case where many style guides permit the two-character comparison.`
      ],
      analogy: `A thermometer that shows 0 degrees is working. Treating the reading as "no reading" would send somebody up the mountain without gloves.`,
      wrongCode: `function showTemperature(celsius: number | undefined): string {
  if (celsius) {
    return \`\${celsius} degrees\`;
  }
  return "sensor offline";
}

console.log(showTemperature(0));`,
      compilerError: `No compiler error. At runtime:
sensor offline`,
      code: `function showTemperature(celsius: number | null | undefined): string {
  if (celsius != null) {
    return \`\${celsius} degrees\`;
  }
  return "sensor offline";
}

console.log(showTemperature(0));
console.log(showTemperature(undefined));
console.log(showTemperature(null));`,
      compilerResult: `No errors.`,
      output: `0 degrees
sensor offline
sensor offline`,
      note: `The nullish operator ?? follows the same rule as != null. Use it for defaults instead of ||, which would replace a perfectly good zero.`
    },
    {
      heading: `3.2 Comparing two variables with each other`,
      level: `intermediate`,
      paragraphs: [
        `When you compare two variables with === and the branch is taken, both must hold the same value, so their types must overlap too. TypeScript narrows both sides to what they have in common.`,
        `It looks like a party trick at first. In practice it helps when you compare an incoming value with a stored one and one of them is optional.`
      ],
      analogy: `Two people discover they went to the same school. One has only ever lived in Oslo or Bergen, the other in Bergen or Rome. Without another word you know which city the school was in.`,
      wrongCode: `function sameSlot(wanted: string | number, free: string | null): string {
  if (wanted !== free) {
    return free.toUpperCase();
  }
  return "match";
}`,
      compilerError: `index.ts(3,12): error TS18047: 'free' is possibly 'null'.`,
      code: `function sameSlot(wanted: string | number, free: string | null): string {
  if (wanted === free) {
    return "match on " + wanted.toUpperCase();
  }
  return "no match";
}

console.log(sameSlot("mon-9", "mon-9"));
console.log(sameSlot(9, "9"));
console.log(sameSlot("tue-9", null));`,
      compilerResult: `No errors.`,
      output: `match on MON-9
no match
no match`,
      note: `The useful direction is the equal branch. Knowing that two values differ tells you next to nothing about either of them.`
    }
  ]
};
