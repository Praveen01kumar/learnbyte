import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `2. Controlling the digits`,
  level: `beginner`,
  paragraphs: [
    `The argument sets the digits behind the point of the mantissa. The total number of significant digits is one more, since there is always one in front. toExponential(2) shows three significant digits and thus corresponds to toPrecision(3).`,
    `Allowed are values from 0 to 100. Others throw a RangeError. TypeScript sees only number and accepts them all, so a digit count from outside needs a check.`,
    `How many digits make sense depends on the source of the number. A physical constant known to four digits does not get better with ten. For comparing orders of magnitude, one digit or even none is plenty.`
  ],
  analogy: `A map at a scale of one to a million shows towns as dots. Drawing the front doors would suggest a knowledge that the map does not have.`,
  wrongCode: `function luminosity(watts: number, options: { digits: number }): string {
  return \`\${watts.toExponential(options.digits)} W\`;
}

console.log(luminosity(3.828e26, { digits: "2" }));`,
  compilerError: `index.ts(5,36): error TS2322: Type 'string' is not assignable to type 'number'.`,
  code: `function luminosity(watts: number, options: { digits: number }): string {
  return \`\${watts.toExponential(options.digits)} W\`;
}

for (const digits of [0, 1, 3, 5]) {
  console.log(luminosity(3.82846e26, { digits }));
}`,
  compilerResult: `No errors.`,
  output: `4e+26 W
3.8e+26 W
3.828e+26 W
3.82846e+26 W`,
  note: `Pick one digit count per table and keep to it. The mantissas then line up and the eye can jump to the exponent.`,
  mistakes: [
    `Confusing the argument with the number of significant digits and being one digit off compared to toPrecision.`,
    `Passing the exponent you would like to see. The method chooses the exponent, you only control the mantissa.`
  ],
  edgeCases: [
    `With 0 digits the point disappears as well: 4e+26. A parser that insists on a point would fail on that.`
  ],
  subsections: [
    {
      heading: `2.1 What happens without an argument`,
      level: `intermediate`,
      paragraphs: [
        `Leave the argument out and you get as many digits as are needed to identify the number uniquely. Nothing is rounded. For 12000 that is 1.2e+4, for one third it is a long tail of threes.`,
        `An undefined value from an optional setting has the same effect. If a table suddenly contains sixteen-digit mantissas, look for a missing configuration value.`
      ],
      analogy: `Without instructions the tailor makes the trousers exactly as long as the cloth allows. No mistake was made, you just have a lot of cloth around your feet.`,
      code: `interface DisplaySettings {
  mantissaDigits?: number;
}

function show(value: number, settings: DisplaySettings): string {
  return value.toExponential(settings.mantissaDigits);
}

console.log(show(12000, {}));
console.log(show(1 / 3, {}));
console.log(show(1 / 3, { mantissaDigits: 2 }));`,
      compilerResult: `No errors.`,
      output: `1.2e+4
3.333333333333333e-1
3.33e-1`,
      note: `Give the setting a default at the place where you read the configuration. Then the formatting function can demand a number.`
    },
    {
      heading: `2.2 Rounding and the jump to the next power`,
      level: `intermediate`,
      paragraphs: [
        `The mantissa is rounded to the closest value. When it would reach ten, the result moves to the next exponent instead: 99960 with two digits becomes 1.00e+5. The mantissa thus always stays below ten.`,
        `Ties are decided on the stored binary value, and a true tie goes to the larger candidate. The number 1.25 is stored exactly, so one digit gives 1.3.`
      ],
      analogy: `A clock does not show 11:60. When the minutes are full, the hour moves on and the minutes start again.`,
      wrongCode: `const digitsFromUrl = Number("-1");
console.log((99960).toExponential(digitsFromUrl));`,
      compilerError: `No compiler error. At runtime:
RangeError: toExponential() argument must be between 0 and 100`,
      code: `const values: number[] = [99940, 99960, 1.25, 0.00095];

for (const value of values) {
  console.log(String(value).padEnd(8), value.toExponential(2).padEnd(9), value.toExponential(1));
}`,
      compilerResult: `No errors.`,
      output: `99940    9.99e+4   1.0e+5
99960    1.00e+5   1.0e+5
1.25     1.25e+0   1.3e+0
0.00095  9.50e-4   9.5e-4`,
      note: `Look at 99960, and at 99940 in the last column. A test that expects the exponent 4 for every five-digit number would break here.`
    }
  ]
};
