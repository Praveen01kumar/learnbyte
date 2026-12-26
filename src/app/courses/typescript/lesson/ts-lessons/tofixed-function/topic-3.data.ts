import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `3. How rounding really behaves`,
  level: `intermediate`,
  paragraphs: [
    `Here is the result that sends people to a search engine: (1.005).toFixed(2) returns 1.00. Everybody learned at school that a five rounds up, so it looks like a bug in the language.`,
    `It is not. The literal 1.005 is stored as a number a tiny bit smaller than 1.005. That stored value is closer to 1.00 than to 1.01, and toFixed rounds it correctly. The opposite happens as well: 8.345 is stored slightly above the decimal you typed and rounds up to 8.35. You cannot tell which case you have by looking at the source.`,
    `True ties exist only when the stored value is exactly halfway, for example 2.5 or 0.125. The specification says that when two candidates are equally close, the larger one is picked, so 2.5 becomes 3.`
  ],
  analogy: `A referee with a slow motion camera calls a runner out by two millimetres. From the stands it looked like a tie, and the crowd shouts. The camera is not wrong, the crowd just had less information.`,
  code: `const readings: number[] = [1.005, 8.345, 2.675, 0.125];

for (const reading of readings) {
  console.log(reading, "->", reading.toFixed(2), "stored as", reading.toFixed(18));
}`,
  compilerResult: `No errors. The stored digits decide the direction, not the digits in your source file.`,
  output: `1.005 -> 1.00 stored as 1.004999999999999893
8.345 -> 8.35 stored as 8.345000000000000639
2.675 -> 2.67 stored as 2.674999999999999822
0.125 -> 0.13 stored as 0.125000000000000000`,
  note: `Compare the first and second line of the output. Same looking five, different direction, and the long form on the right tells you why.`,
  mistakes: [
    `Adding a tiny number before every toFixed call as a cure. It fixes the example you tested and breaks a value that was already right.`,
    `Writing a test that expects 1.01 and then bending the code until it passes. Decide on the business rule first, then pick a representation that can express it.`
  ],
  edgeCases: [
    `toFixed uses the stored binary value, while Intl.NumberFormat in current V8 works from the shortest decimal form. The two can therefore disagree on 1.005.`
  ],
  subsections: [
    {
      heading: `3.1 A rounding helper that follows the decimal you typed`,
      level: `intermediate`,
      paragraphs: [
        `Sometimes the school rule is what the customer wants: round the decimal digits as people see them. One trick is to let the number parser shift the decimal point for you, using exponent notation in a string. Number("1.005e2") is parsed as exactly 100.5, whereas 1.005 * 100 gives something just below it.`,
        `After Math.round, shift back the same way. The result is a number, so you still call toFixed at the very end if you need the padding.`
      ],
      analogy: `Moving a comma on paper is exact. Multiplying with a worn-out calculator is not. The helper moves the comma on paper.`,
      wrongCode: `function roundPrice(value: number): number {
  return Math.round(value * 100) / 100;
}

console.log(1.005 * 100);
console.log(roundPrice(1.005));`,
      compilerError: `No compiler error. At runtime:
100.49999999999999
1`,
      code: `function roundHalfUp(value: number, digits: number): number {
  const shifted = Number(\`\${value}e\${digits}\`);
  return Number(\`\${Math.round(shifted)}e-\${digits}\`);
}

console.log(roundHalfUp(1.005, 2).toFixed(2));
console.log(roundHalfUp(2.675, 2).toFixed(2));
console.log(roundHalfUp(14.2, 2).toFixed(2));`,
      compilerResult: `No errors.`,
      output: `1.01
2.68
14.20`,
      note: `The trick fails for values whose text already contains an exponent, such as 1e-7, because 1e-7e2 is not a number. Restrict it to ordinary amounts.`
    },
    {
      heading: `3.2 Negative numbers and the odd -0.00`,
      level: `intermediate`,
      paragraphs: [
        `Ties for negative values move away from zero with toFixed, because the sign is set aside first and the rounding happens on the positive part. Math.round treats halves differently and moves them towards positive infinity. For -2.5 the two give -3 and -2.`,
        `Small negative values have their own quirk. Round -0.004 to two decimals and you see -0.00, minus sign included. On a bank statement that looks alarming.`
      ],
      analogy: `A lift that stops between basement and ground floor shows a flickering minus. Passengers only want to know that they have arrived at zero.`,
      code: `function tidyBalance(balance: number): string {
  const text = balance.toFixed(2);
  return Number(text) === 0 ? "0.00" : text;
}

console.log((-2.5).toFixed(0), Math.round(-2.5));
console.log((-0.004).toFixed(2));
console.log(tidyBalance(-0.004), tidyBalance(-12.5));`,
      compilerResult: `No errors.`,
      output: `-3 -2
-0.00
0.00 -12.50`,
      note: `Keep the parentheses around negative literals. In -2.5.toFixed(0) the method runs first and the minus turns the string back into a number.`
    }
  ]
};
