import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `6. Types and design for scientific output`,
  level: `advanced`,
  paragraphs: [
    `A string with exponent notation is still a string for the compiler. If a function must only receive such texts, a template literal type can describe the shape: a number, the letter e, a sign and another number. A typed literal that does not match is then an error.`,
    `The result of toExponential is declared as plain string, so it does not fit this type automatically. One checked function forms the bridge. The predicate in the example tests the pattern and narrows the type, so no assertion is needed.`,
    `Keep the value of such precision in proportion. It pays off for file formats and interfaces between teams. For a label on a chart, string is enough.`
  ],
  analogy: `Plugs have a fixed shape, so nobody puts the lamp into the telephone socket. For a drawer full of rubber bands, no one needs a standard.`,
  wrongCode: `type ScientificText = \`\${number}e\${"+" | "-"}\${number}\`;

const planck: ScientificText = (6.62607015e-34).toExponential(3);`,
  compilerError: `index.ts(3,7): error TS2322: Type 'string' is not assignable to type '\`\${number}e+\${number}\` | \`\${number}e-\${number}\`'.`,
  code: `type ScientificText = \`\${number}e\${"+" | "-"}\${number}\`;

function isScientificText(text: string): text is ScientificText {
  return /^-?\\d(\\.\\d+)?e[+-]\\d+$/.test(text);
}

function toScientific(value: number, digits: number): ScientificText {
  const text = value.toExponential(digits);
  if (!isScientificText(text)) {
    throw new RangeError(\`\${text} has no scientific notation\`);
  }
  return text;
}

const literal: ScientificText = "6.626e-34";
console.log(toScientific(6.62607015e-34, 3) === literal);
try {
  toScientific(Infinity, 1);
} catch (error) {
  console.log(error instanceof Error ? error.message : "failed");
}`,
  compilerResult: `No errors. Template literal types were introduced in TypeScript 4.1.`,
  output: `true
Infinity has no scientific notation`,
  note: `The type accepts a little more than the regular expression, for example a mantissa of 12. Types describe the rough shape, the check has the last word.`,
  mistakes: [
    `Using exponent text as a key or an id. Two different numbers may round to the same text.`,
    `Sending formatted text in an API. JSON knows exponent notation for numbers, so send the number.`
  ],
  edgeCases: [
    `Sorting such texts alphabetically gives nonsense, since the mantissa comes first. Always sort the numbers.`
  ],
  subsections: [
    {
      heading: `6.1 Tables that line up`,
      level: `intermediate`,
      paragraphs: [
        `With a fixed digit count, all mantissas have the same width. Differences come from the minus sign and from exponents with one, two or three digits. Padding on the left with padStart aligns the right edge, which is not quite what you want.`,
        `Better: split, pad the mantissa on the left and the exponent on its own. Then the e forms a straight line, and magnitudes can be compared by eye.`
      ],
      analogy: `In a cash book there is one column for euros and one for cents. Nobody would align the whole amounts by their first digit.`,
      code: `const starData: ReadonlyArray<readonly [label: string, value: number]> = [
  ["radius (m)", 6.957e8],
  ["charge (C)", -1.6e-19],
  ["mass (kg)", 1.989e30],
  ["orbit (m)", 1.496e11],
];

for (const [label, value] of starData) {
  const [mantissa = "", exponent = ""] = value.toExponential(2).split("e");
  console.log(label.padEnd(11) + mantissa.padStart(6) + " e " + exponent.padStart(4));
}`,
      compilerResult: `No errors.`,
      output: `radius (m)   6.96 e   +8
charge (C)  -1.60 e  -19
mass (kg)    1.99 e  +30
orbit (m)    1.50 e  +11`,
      note: `For the web, set the font feature tabular-nums or use a monospaced font. Otherwise a 1 is narrower than an 8 and the column wobbles.`
    },
    {
      heading: `6.2 The Intl way and the choice for readers`,
      level: `advanced`,
      paragraphs: [
        `Intl.NumberFormat knows notation: "scientific" and notation: "engineering". The result uses a capital E, the separators of the locale, and no plus sign. TypeScript declares the four possible notations as a union, so a typing error is found.`,
        `For general readers "compact" is usually the better choice. 45 billion says more to them than 4.5E10. Reserve exponents for an audience that works with them.`
      ],
      analogy: `The weather service sends pressure tables to pilots and small pictures of clouds to everybody else. The data comes from the same station.`,
      wrongCode: `const stars = 45_120_000_000;
stars.toLocaleString("en-US", { notation: "exponential" });`,
      compilerError: `index.ts(2,33): error TS2769: No overload matches this call.
  Overload 1 of 2, '(locales?: LocalesArgument, options?: NumberFormatOptions | undefined): string', gave the following error.
    Type '"exponential"' is not assignable to type '"standard" | "scientific" | "engineering" | "compact" | undefined'.
  Overload 2 of 2, '(locales?: string | string[] | undefined, options?: NumberFormatOptions | undefined): string', gave the following error.
    Type '"exponential"' is not assignable to type '"standard" | "scientific" | "engineering" | "compact" | undefined'.`,
      code: `const stars = 45_120_000_000;

const styles = ["scientific", "engineering", "compact"] as const;
for (const notation of styles) {
  console.log(notation.padEnd(12), stars.toLocaleString("en-US", { notation, maximumFractionDigits: 2 }));
}
console.log("toExponential".padEnd(12), stars.toExponential(2));`,
      compilerResult: `No errors.`,
      output: `scientific   4.51E10
engineering  45.12E9
compact      45.12B
toExponential 4.51e+10`,
      note: `as const keeps the three words as literal types. Without it the array would be string[] and the option would be rejected.`
    }
  ]
};
