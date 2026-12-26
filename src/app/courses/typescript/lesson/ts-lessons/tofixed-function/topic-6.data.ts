import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `6. Typed wrappers and better alternatives`,
  level: `advanced`,
  paragraphs: [
    `Once a project has ten calls to toFixed with three different digit counts, it is time for a small formatting module. The interesting question is what the wrapper should return. A plain string works, and it lets any other text slip into the same place.`,
    `Template literal types can be more exact. NumericText in the example describes strings that read as a number. TypeScript does not assign the result of toFixed to it by itself, since the declaration only promises string, so the wrapper needs one assertion in one checked spot.`,
    `Do not overdo it. For user-facing text the better answer is often a different tool, and knowing when to stop using toFixed is part of knowing it.`
  ],
  analogy: `A workshop has one person who engraves serial numbers. Everyone else may read them, copy them and glue them on. If a badly engraved number turns up, you know whom to ask.`,
  wrongCode: `type NumericText = \`\${number}\`;

const altitude = 1843.6;
const label: NumericText = altitude.toFixed(0);`,
  compilerError: `index.ts(4,7): error TS2322: Type 'string' is not assignable to type '\`\${number}\`'.`,
  code: `type NumericText = \`\${number}\`;

function fixed(value: number, digits: 0 | 1 | 2): NumericText {
  if (!Number.isFinite(value) || Math.abs(value) >= 1e21) {
    throw new RangeError(\`Cannot format \${value}\`);
  }
  return value.toFixed(digits) as NumericText;
}

function csvCell(cell: NumericText): string {
  return \`"\${cell}"\`;
}

console.log(csvCell(fixed(1843.6, 0)));
console.log(csvCell(fixed(-7.25, 1)));`,
  compilerResult: `No errors. Template literal types need TypeScript 4.1 or newer.`,
  output: `"1844"
"-7.3"`,
  note: `The assertion is acceptable because the lines above it prove the claim. An assertion without such a check is only a wish.`,
  mistakes: [
    `Using toFixed for text that people in several countries read. It always writes a dot and never groups thousands.`,
    `Building a formatter object with ten options around toFixed. By then you are rewriting Intl.NumberFormat.`
  ],
  edgeCases: [
    `Formatting is cheap, but a table with a hundred thousand cells is still a hundred thousand strings. Format the rows on screen, not the whole data set.`
  ],
  subsections: [
    {
      heading: `6.1 There is no toFixed on bigint`,
      level: `advanced`,
      paragraphs: [
        `A bigint holds whole numbers of any size and has no fractional part, so its interface has no toFixed. The compiler says so with TS2339. Converting to number first would work for small values and silently lose digits for large ones.`,
        `If you keep amounts as bigint cents, you can build the decimal text from the quotient and the remainder. It takes three lines and stays exact at any size.`
      ],
      analogy: `A bag of marbles can be counted but not measured to two decimals. If a hundred marbles make one crate, you can still say "12 crates and 5 marbles".`,
      wrongCode: `const treasuryCents = 9007199254740993n;
console.log(treasuryCents.toFixed(2));`,
      compilerError: `index.ts(2,27): error TS2339: Property 'toFixed' does not exist on type '9007199254740993n'.`,
      code: `function centsToText(cents: bigint): string {
  const sign = cents < 0n ? "-" : "";
  const positive = cents < 0n ? -cents : cents;
  const fraction = (positive % 100n).toString().padStart(2, "0");
  return \`\${sign}\${positive / 100n}.\${fraction}\`;
}

console.log(centsToText(9007199254740993n));
console.log(centsToText(-1205n));
console.log((Number(9007199254740993n) / 100).toFixed(2));`,
      compilerResult: `No errors.`,
      output: `90071992547409.93
-12.05
90071992547409.92`,
      note: `The last line shows the loss: going through number changes the final digit. That is the reason to stay in bigint until the text is finished.`
    },
    {
      heading: `6.2 toFixed, toPrecision or Intl`,
      level: `intermediate`,
      paragraphs: [
        `Pick by asking what stays constant. Decimals after the point: toFixed. Total number of meaningful digits, whatever the size: toPrecision. The habits of a reader in a given country: toLocaleString or Intl.NumberFormat.`,
        `For machine-readable output such as CSV, SVG coordinates or CSS values, the plain dot from toFixed is exactly what you want. A locale-aware formatter could write a comma there and break the file.`
      ],
      analogy: `The same distance appears on a road sign, in a surveyor's notebook and in a holiday brochure. Each reader needs a different version of one number.`,
      code: `const distanceKm = 12742.0178;

console.log("toFixed:       ", distanceKm.toFixed(1));
console.log("toPrecision:   ", distanceKm.toPrecision(3));
console.log("toLocaleString:", distanceKm.toLocaleString("en-US", { maximumFractionDigits: 1 }));
console.log("css value:      width: " + (33.33333).toFixed(3) + "%");`,
      compilerResult: `No errors.`,
      output: `toFixed:        12742.0
toPrecision:    1.27e+4
toLocaleString: 12,742
css value:      width: 33.333%`,
      note: `toPrecision may switch to exponent notation, as it does here. If a layout expects ordinary digits, toFixed is the safer choice.`
    }
  ]
};
