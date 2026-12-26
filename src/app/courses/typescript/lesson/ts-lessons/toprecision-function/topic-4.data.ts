import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `4. Removing floating-point noise`,
  level: `intermediate`,
  paragraphs: [
    `Add 0.1 and 0.2 and you get 0.30000000000000004. The error sits in the seventeenth significant digit. Because toPrecision counts significant digits, it can cut exactly there: keep fifteen, drop the noise, convert back to a number.`,
    `Why fifteen? Any decimal number with up to fifteen significant digits survives being stored as a double and read back. Beyond that there is no guarantee. Rounding a result to fifteen digits hence restores the decimal you would have calculated by hand, as long as only a few operations contributed errors.`,
    `toFixed cannot do this in general. It cuts at a fixed place after the point, and the noise sits at a different place for each magnitude.`
  ],
  analogy: `Wiping a whiteboard after a lesson leaves faint streaks. A second light wipe removes them, and it does not erase what the next teacher has written.`,
  wrongCode: `const doseMl = 0.1 + 0.2;
console.log(doseMl);
console.log(doseMl === 0.3);`,
  compilerError: `No compiler error. At runtime:
0.30000000000000004
false`,
  code: `function clean(value: number): number {
  return Number(value.toPrecision(15));
}

console.log(clean(0.1 + 0.2));
console.log(clean(0.07 * 100));
console.log(clean(4.35 * 100));
console.log(clean(0.1 + 0.2) === 0.3);`,
  compilerResult: `No errors.`,
  output: `0.3
7
435
true`,
  note: `Clean values when you display or compare them, not after each step. Long calculations collect more error than one digit, and then twelve digits is a safer choice than fifteen.`,
  mistakes: [
    `Using clean as an excuse to keep money in decimals. Whole cents remain the better design.`,
    `Applying it to large integers. From sixteen digits on it changes the number, because the last digits are rounded away.`
  ],
  edgeCases: [
    `The conversion to text and back costs far more than an addition. That is irrelevant for a form, and noticeable inside a loop over millions of values.`
  ],
  subsections: [
    {
      heading: `4.1 Comparing measurements`,
      level: `intermediate`,
      paragraphs: [
        `Two computed values that should be equal often differ in the last digits. Comparing them after rounding to the same number of significant digits gives a relative comparison: the tolerance grows with the size of the values.`,
        `There is one weakness. Two almost identical values may lie on different sides of a rounding border and then count as different. If that matters, compare the difference against a tolerance instead.`
      ],
      analogy: `Two people measure a football pitch and report 104.9 and 105.1 metres. Rounded to the metre they agree. With 104.4 and 104.6 they do not, although the gap is the same.`,
      code: `function sameTo(digits: number, a: number, b: number): boolean {
  return a.toPrecision(digits) === b.toPrecision(digits);
}

function closeEnough(a: number, b: number, relative = 1e-9): boolean {
  return Math.abs(a - b) <= relative * Math.max(Math.abs(a), Math.abs(b));
}

console.log(sameTo(3, 104.9, 105.1), sameTo(3, 104.4, 104.6));
console.log(sameTo(12, 1.1 * 1.1, 1.21), closeEnough(1.1 * 1.1, 1.21));`,
      compilerResult: `No errors.`,
      output: `true false
true true`,
      note: `Comparing the strings is fine here, as both come from the same method with the same precision. Do not compare such text with smaller than or greater than.`
    },
    {
      heading: `4.2 Large integers are not noise`,
      level: `advanced`,
      paragraphs: [
        `A number can hold every integer up to 9007199254740991 exactly, which has sixteen digits. Rounding to fifteen damages it. Identifiers from databases and social networks fall right into this range.`,
        `Only treat values as noisy if they came from fractional arithmetic. A guard with Number.isSafeInteger lets whole numbers through untouched. For anything longer use bigint, which does not offer toPrecision in the first place.`
      ],
      analogy: `Cleaning the windows is a good idea. Cleaning the serial number off the frame with the same steel wool is not.`,
      wrongCode: `const accountId = 9007199254740993n;
console.log(accountId.toPrecision(5));`,
      compilerError: `index.ts(2,23): error TS2339: Property 'toPrecision' does not exist on type '9007199254740993n'.`,
      code: `function cleanFraction(value: number): number {
  return Number.isSafeInteger(value) ? value : Number(value.toPrecision(15));
}

const orderId = 9007199254740991;
console.log(Number(orderId.toPrecision(15)));
console.log(cleanFraction(orderId));
console.log(cleanFraction(8.95 * 3));`,
      compilerResult: `No errors.`,
      output: `9007199254740990
9007199254740991
26.85`,
      note: `The first printed line ends in different digits from the id. No exception, no warning, just the wrong order.`
    }
  ]
};
