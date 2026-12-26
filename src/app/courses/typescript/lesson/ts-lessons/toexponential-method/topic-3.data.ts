import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `3. Taking the result apart`,
  level: `intermediate`,
  paragraphs: [
    `Often you want mantissa and exponent separately: for a superscript on a web page, for a chart axis, or to sort by magnitude. The text format is fixed by the specification, so splitting at the letter e is reliable.`,
    `TypeScript is careful here. split returns string[], and with noUncheckedIndexedAccess each element may be undefined. A small function that returns an object with two numbers does the work in one place and gives its callers exact types.`,
    `The plus sign in the exponent is no obstacle. Number("+5") is 5.`
  ],
  analogy: `A date stamp says 14 MAR. For filing you need the day and the month in separate boxes, so you cut once, at the gap.`,
  wrongCode: `interface Scientific {
  mantissa: number;
  exponent: number;
}

function takeApart(value: number): Scientific {
  const [mantissa, exponent] = value.toExponential().split("e");
  return { mantissa, exponent };
}`,
  compilerError: `index.ts(8,12): error TS2322: Type 'string' is not assignable to type 'number'.
index.ts(8,22): error TS2322: Type 'string' is not assignable to type 'number'.`,
  code: `interface Scientific {
  mantissa: number;
  exponent: number;
}

function takeApart(value: number): Scientific {
  const [mantissa, exponent] = value.toExponential().split("e");
  return { mantissa: Number(mantissa), exponent: Number(exponent) };
}

const wavelength = takeApart(0.000000532);
console.log(wavelength.mantissa, wavelength.exponent);
console.log(takeApart(-48200));`,
  compilerResult: `No errors.`,
  output: `5.32 -7
{ mantissa: -4.82, exponent: 4 }`,
  note: `The sign of the whole number stays with the mantissa. The exponent only has the sign of the power.`,
  mistakes: [
    `Splitting the text of String(value) instead. It contains an e only for very large or very small values.`,
    `Multiplying mantissa and Math.pow(10, exponent) to get back to the original and expecting the exact value. Use Number on the text.`
  ],
  edgeCases: [
    `For NaN and Infinity there is no e in the text. The exponent then becomes NaN, so check with Number.isFinite before.`
  ],
  subsections: [
    {
      heading: `3.1 A readable form with superscripts`,
      level: `beginner`,
      paragraphs: [
        `The letter e is a crutch from the days of typewriters and early terminals. On a page, 5.3 x 10 with a raised exponent looks better. Unicode has superscript digits, and a lookup table translates the characters.`,
        `Typing the table as a Record from string to string would claim too much. A Map returns undefined for unknown characters, and the ?? operator deals with that.`
      ],
      analogy: `Musicians read notes, and the audience gets a song. Both come from the same sheet.`,
      code: `const raised = new Map([..."0123456789-"].map((digit, index) => [digit, "⁰¹²³⁴⁵⁶⁷⁸⁹⁻"[index] ?? digit]));

function pretty(value: number, digits: number): string {
  const [mantissa = "", exponent = "0"] = value.toExponential(digits).split("e");
  const power = [...String(Number(exponent))].map((char) => raised.get(char) ?? char).join("");
  return \`\${mantissa} × 10\${power}\`;
}

console.log(pretty(299792458, 2));
console.log(pretty(0.000000532, 2));`,
      compilerResult: `No errors.`,
      output: `3.00 × 10⁸
5.32 × 10⁻⁷`,
      note: `String(Number(exponent)) removes the plus sign. In HTML you may use the sup element instead of Unicode digits, which screen readers handle better.`
    },
    {
      heading: `3.2 Validating input in exponent notation`,
      level: `intermediate`,
      paragraphs: [
        `Instruments and CSV files deliver such numbers as text. Number() accepts them and also accepts a few things you may not want, such as the empty string, which becomes 0. A regular expression in front states the format you expect.`,
        `The function returns number or undefined, so the caller must handle bad lines. Under strict this cannot be forgotten.`
      ],
      analogy: `The bouncer has a list and checks the ID as well. One alone would let in people who only look the part.`,
      wrongCode: `function readScientific(text: string): number | undefined {
  return /^[+-]?\\d(\\.\\d+)?e[+-]?\\d+$/i.test(text) ? Number(text) : undefined;
}

const doubled = readScientific("4.2e-5") * 2;`,
      compilerError: `index.ts(5,17): error TS2532: Object is possibly 'undefined'.`,
      code: `function readScientific(text: string): number | undefined {
  return /^[+-]?\\d(\\.\\d+)?e[+-]?\\d+$/i.test(text) ? Number(text) : undefined;
}

for (const field of ["4.2e-5", "7E+3", "", "12e4", "n/a"]) {
  const value = readScientific(field);
  console.log(JSON.stringify(field), value === undefined ? "rejected" : value);
}`,
      compilerResult: `No errors.`,
      output: `"4.2e-5" 0.000042
"7E+3" 7000
"" rejected
"12e4" rejected
"n/a" rejected`,
      note: `The pattern insists on one digit before the point, so 12e4 is refused although it is a valid number. Relax the pattern if your source writes such values.`
    }
  ]
};
