import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `2. Which precisions are allowed`,
  level: `beginner`,
  paragraphs: [
    `The argument must be between 1 and 100. Zero digits would be no number at all, so toPrecision(0) throws a RangeError. That catches people who come from toFixed, where 0 is the most common argument of all.`,
    `To the compiler every number is fine. Values from a slider, a config file or a calculation can be anything, and the error appears when the line runs. A fractional argument is truncated, which turns 0.9 into the forbidden 0.`,
    `Beyond about 17 digits you learn nothing new about the value. A double stores roughly 15 to 17 significant decimal digits, and further ones only spell out the binary approximation.`
  ],
  analogy: `A ruler can be read to the millimetre, perhaps half. Asking it for zero digits is asking how long something is while forbidding any answer.`,
  wrongCode: `const pressureBar = 1.01325;
console.log(pressureBar.toPrecision(0));`,
  compilerError: `No compiler error. At runtime:
RangeError: toPrecision() argument must be between 1 and 100`,
  code: `const pressureBar = 1.01325;

for (const digits of [1, 3, 6, 25]) {
  console.log(String(digits).padStart(2), pressureBar.toPrecision(digits));
}`,
  compilerResult: `No errors.`,
  output: ` 1 1
 3 1.01
 6 1.01325
25 1.013249999999999984012788`,
  note: `The last line shows the stored value behind 1.01325. Useful for debugging, useless on a dashboard.`,
  mistakes: [
    `Passing a value computed as total digits minus something, without checking that at least 1 remains.`,
    `Reusing one "decimals" setting for both toFixed and toPrecision. They count different things, and 0 is legal for only one of them.`
  ],
  edgeCases: [
    `NaN and Infinity are returned as text before the range is checked. NaN.toPrecision(0) does not throw, so a test with bad data can hide a bad argument.`
  ],
  subsections: [
    {
      heading: `2.1 A union for the precisions you really use`,
      level: `intermediate`,
      paragraphs: [
        `A technical report rarely needs more than three settings. Declare them as literal numbers and the illegal zero cannot be written anymore. When the value comes from outside, a type predicate moves it from number to the union after a real check.`,
        `The array with as const is the single source. The type is derived from it, so the check and the type cannot drift apart.`
      ],
      analogy: `A microscope has three lenses on a turning wheel. You click one into place. There is no position between them, and no position without a lens.`,
      wrongCode: `const lensDigits = [2, 3, 5] as const;
type LensDigits = (typeof lensDigits)[number];

const fromSettings: number = 4;
const digits: LensDigits = fromSettings;`,
      compilerError: `index.ts(5,7): error TS2322: Type 'number' is not assignable to type '2 | 3 | 5'.`,
      code: `const lensDigits = [2, 3, 5] as const;
type LensDigits = (typeof lensDigits)[number];

function isLensDigits(value: number): value is LensDigits {
  return lensDigits.some((allowed) => allowed === value);
}

function cellWidth(micrometres: number, requested: number): string {
  const digits = isLensDigits(requested) ? requested : 3;
  return \`\${micrometres.toPrecision(digits)} um\`;
}

console.log(cellWidth(12.34567, 5));
console.log(cellWidth(12.34567, 0));`,
      compilerResult: `No errors.`,
      output: `12.346 um
12.3 um`,
      note: `Falling back to a default suits a display setting. For a value that ends up in a calculation, throw instead of guessing.`
    },
    {
      heading: `2.2 Checking optional and unusual input`,
      level: `intermediate`,
      paragraphs: [
        `Measurements are often missing, and a sensor that fails may deliver NaN. Under strictNullChecks the compiler forces you to handle the missing value. NaN has the type number and slips past, so it needs its own test.`,
        `Putting both into one function gives every caller the same behaviour. It also gives you a natural place for the unit.`
      ],
      analogy: `A thermometer with no battery shows a blank display, and a broken one shows dashes. Neither should be written into the logbook as zero degrees.`,
      wrongCode: `interface Probe {
  name: string;
  celsius?: number;
}

const probe: Probe = { name: "tank 4" };
console.log(probe.celsius.toPrecision(3));`,
      compilerError: `index.ts(7,13): error TS18048: 'probe.celsius' is possibly 'undefined'.`,
      code: `interface Probe {
  name: string;
  celsius?: number;
}

function probeLine({ name, celsius }: Probe): string {
  if (celsius === undefined) {
    return \`\${name}: no signal\`;
  }
  return Number.isNaN(celsius) ? \`\${name}: sensor fault\` : \`\${name}: \${celsius.toPrecision(3)} C\`;
}

console.log(probeLine({ name: "tank 4" }));
console.log(probeLine({ name: "tank 5", celsius: NaN }));
console.log(probeLine({ name: "tank 6", celsius: 7.0391 }));`,
      compilerResult: `No errors.`,
      output: `tank 4: no signal
tank 5: sensor fault
tank 6: 7.04 C`,
      note: `Destructuring in the parameter list keeps narrowing simple. After the first return, celsius is a plain number for the rest of the function.`
    }
  ]
};
