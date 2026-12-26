import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `5. Showing measurements with units`,
  level: `intermediate`,
  paragraphs: [
    `Significant digits come from the world of measuring, and there they shine. An instrument has a certain accuracy, say three digits, and that stays the same whether it reads milligrams or kilograms. One call with a fixed precision describes the instrument.`,
    `People do not enjoy reading 0.00048 g, though. Scaling to a fitting unit first and then calling toPrecision avoids both long rows of zeros and exponent notation. After scaling, the value lies between 1 and 1000, so a precision of three or more only produces ordinary digits, apart from the rounding border you saw above.`
  ],
  analogy: `Nobody buys 0.0002 tonnes of cheese. The shop picks a unit in which the number is pleasant, and only then prints the label.`,
  code: `interface Unit {
  readonly symbol: string;
  readonly factor: number;
}

const massUnits: readonly Unit[] = [
  { symbol: "kg", factor: 1000 },
  { symbol: "g", factor: 1 },
  { symbol: "mg", factor: 1e-3 },
  { symbol: "ug", factor: 1e-6 },
];

function massText(grams: number): string {
  const unit = massUnits.find(({ factor }) => Math.abs(grams) >= factor) ?? { symbol: "g", factor: 1 };
  return \`\${(grams / unit.factor).toPrecision(3)} \${unit.symbol}\`;
}

for (const grams of [48213, 7.5, 0.00048213, 0]) {
  console.log(massText(grams));
}`,
  compilerResult: `No errors.`,
  output: `48.2 kg
7.50 g
482 ug
0.00 g`,
  note: `The fallback after ?? handles zero, which is smaller than every factor. Without it the compiler would complain, since find may return undefined.`,
  mistakes: [
    `Rounding before scaling. Round once, at the end, or two roundings can push a digit in the wrong direction.`,
    `Printing more digits than the instrument delivers. A kitchen scale does not know the third decimal, even if your division produced one.`
  ],
  edgeCases: [
    `The list must be sorted from large to small, because find returns the first match. readonly on the array stops callers from reordering it.`
  ],
  subsections: [
    {
      heading: `5.1 Choosing the precision from the uncertainty`,
      level: `intermediate`,
      paragraphs: [
        `In a lab report a value usually comes with an uncertainty, for example 12.3456 plus or minus 0.02. Digits far below the uncertainty are meaningless. The number of significant digits can be calculated from the two leading powers of ten.`,
        `Math.floor(Math.log10(x)) gives the power of the leading digit. The difference between value and uncertainty, plus one, is the precision that ends exactly where the uncertainty begins.`
      ],
      analogy: `If your watch may be off by five minutes, saying "it is 14:03 and 12 seconds" makes you sound precise and be wrong.`,
      code: `const leadingPower = (value: number): number => Math.floor(Math.log10(Math.abs(value)));

function withUncertainty(value: number, uncertainty: number): string {
  const digits = Math.max(leadingPower(value) - leadingPower(uncertainty) + 1, 1);
  return \`\${value.toPrecision(digits)} +/- \${uncertainty.toPrecision(1)}\`;
}

console.log(withUncertainty(12.3456, 0.02));
console.log(withUncertainty(12.3456, 0.3));
console.log(withUncertainty(0.98765, 0.004));`,
      compilerResult: `No errors.`,
      output: `12.35 +/- 0.02
12.3 +/- 0.3
0.988 +/- 0.004`,
      note: `Math.max protects the lower limit of 1. An uncertainty larger than the value would otherwise ask for zero or fewer digits and throw.`
    },
    {
      heading: `5.2 Keeping value, unit and digits together`,
      level: `advanced`,
      paragraphs: [
        `Passing three separate arguments around is how units get mixed up. An interface that holds value, unit and digits travels through the program as one thing. The generic parameter keeps the unit as a literal type, so handing amperes to a function that adds volts is a compile error.`,
        `A product is only as precise as its weakest factor, which is why multiply below takes the smaller digit count. At runtime a measurement is an ordinary object. The unit check happens entirely in the type system and costs nothing.`
      ],
      analogy: `Laboratory bottles have the label glued on. Loose bottles with a separate list of contents would work too, until somebody opens a window.`,
      wrongCode: `interface Measurement<U extends string> {
  readonly value: number;
  readonly unit: U;
  readonly digits: number;
}

function seriesVoltage(first: Measurement<"V">, second: Measurement<"V">): number {
  return first.value + second.value;
}

const battery: Measurement<"V"> = { value: 12.61, unit: "V", digits: 4 };
const load: Measurement<"A"> = { value: 1.4, unit: "A", digits: 2 };
seriesVoltage(battery, load);`,
      compilerError: `index.ts(13,24): error TS2345: Argument of type 'Measurement<"A">' is not assignable to parameter of type 'Measurement<"V">'.
  Type '"A"' is not assignable to type '"V"'.`,
      code: `interface Measurement<U extends string> {
  readonly value: number;
  readonly unit: U;
  readonly digits: number;
}

function multiply<A extends string, B extends string, C extends string>(
  a: Measurement<A>, b: Measurement<B>, unit: C,
): Measurement<C> {
  return { value: a.value * b.value, unit, digits: Math.min(a.digits, b.digits) };
}

const show = (m: Measurement<string>): string => \`\${m.value.toPrecision(m.digits)} \${m.unit}\`;

const voltage: Measurement<"V"> = { value: 12.61, unit: "V", digits: 4 };
const current: Measurement<"A"> = { value: 1.4, unit: "A", digits: 2 };
console.log(show(multiply(voltage, current, "W")));`,
      compilerResult: `No errors.`,
      output: `18 W`,
      note: `Name the concrete unit in functions that add. A generic version with one U for both parameters accepts volts and amperes together, because U is then inferred as the union "V" | "A".`
    }
  ]
};
