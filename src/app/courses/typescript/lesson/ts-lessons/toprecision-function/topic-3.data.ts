import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `3. When exponent notation appears`,
  level: `intermediate`,
  paragraphs: [
    `Ask for two digits of 1284 and you get 1.3e+3. The reason is honesty. Writing 1300 would suggest four known digits, although only two were requested. Exponent notation says exactly how much is known.`,
    `The rule uses e, the power of ten of the leading digit after rounding. If e is smaller than -6, or if e is equal to or larger than the precision, the result is written with an exponent. In every other case you get ordinary digits.`,
    `In daily terms: a number with more digits before the point than you asked for turns into exponent form. So does anything smaller than one millionth.`
  ],
  analogy: `A news reader says "about 1.3 thousand people". She does not say "one thousand three hundred", because someone might write that down as a count.`,
  diagram: `value        precision   e    e < -6 ?   e >= precision ?   result
1284         2           3    no         yes                1.3e+3
1284         4           3    no         no                 1284
0.0000512    2          -5    no         no                 0.000051
0.0000000512 2          -8    yes        no                 5.1e-8`,
  code: `const cases: ReadonlyArray<readonly [value: number, digits: number]> = [
  [1284, 2],
  [1284, 4],
  [1284, 6],
  [0.0000512, 2],
  [0.0000000512, 2],
];

for (const [value, digits] of cases) {
  console.log(String(value).padEnd(10), digits, value.toPrecision(digits));
}`,
  compilerResult: `No errors.`,
  output: `1284       2 1.3e+3
1284       4 1284
1284       6 1284.00
0.0000512  2 0.000051
5.12e-8    2 5.1e-8`,
  note: `A quick test in your head: count the digits before the decimal point. If there are more than the precision, expect an e.`,
  mistakes: [
    `Using toPrecision for prices or counts and discovering 1.2e+2 on the page as soon as an amount reaches three digits.`,
    `Testing with small sample values only. Add a large one, a tiny one and zero to every formatting test.`
  ],
  edgeCases: [
    `The upper limit depends on the precision, the lower one does not. Values below one millionth use the exponent form whatever precision you pass.`
  ],
  subsections: [
    {
      heading: `3.1 Getting ordinary digits back`,
      level: `intermediate`,
      paragraphs: [
        `To avoid the exponent but keep the rounding, convert the text to a number again. Number("1.3e+3") is 1300, and printing that gives ordinary digits. JavaScript itself only switches to exponents from 1e21 upwards and below one millionth.`,
        `The price is the loss of trailing zeros, since the padding cannot survive the trip through number. Often that is just what you want.`
      ],
      analogy: `A museum guide translates "MCMLXXXIV" into 1984 for the group. The year does not change, only the notation becomes one that everybody can read.`,
      wrongCode: `function roundTo(value: number, digits: number): number {
  return value.toPrecision(digits);
}`,
      compilerError: `index.ts(2,3): error TS2322: Type 'string' is not assignable to type 'number'.`,
      code: `function roundTo(value: number, digits: number): number {
  return Number(value.toPrecision(digits));
}

const riverFlow: number[] = [28476, 912.7, 0.045678];
console.log(riverFlow.map((flow) => roundTo(flow, 2)).join(", "));
console.log(roundTo(5000, 3), (5000).toPrecision(3));`,
      compilerResult: `No errors.`,
      output: `28000, 910, 0.046
5000 5.00e+3`,
      note: `This small roundTo is probably the most reusable function in the lesson. It rounds to significant digits and stays in the world of numbers.`
    },
    {
      heading: `3.2 Rounding that crosses a power of ten`,
      level: `intermediate`,
      paragraphs: [
        `Take 999.6 with three digits. It has three digits before the point, so you expect 1000 in some form. Rounding makes it 1000, whose leading digit sits one position higher. Now e is 3, no longer smaller than the precision, and the output is 1.00e+3.`,
        `The same column can therefore contain 998, 999 and then 1.00e+3. If the values may come close to a power of ten, choose one more digit than you need or convert back with Number.`
      ],
      analogy: `A car's odometer going from 999 to 1000 needs one more wheel. If the dashboard has only three wheels, the maker has to come up with something else.`,
      code: `const readings: number[] = [998.2, 999.4, 999.6];

for (const reading of readings) {
  const direct = reading.toPrecision(3);
  const viaNumber = String(Number(direct));
  console.log(String(reading).padEnd(6), direct.padEnd(9), viaNumber);
}`,
      compilerResult: `No errors.`,
      output: `998.2  998       998
999.4  999       999
999.6  1.00e+3   1000`,
      note: `This is the kind of bug that appears months after release, on the first day a value reaches 999.5. Put such a value into the unit test.`
    }
  ]
};
