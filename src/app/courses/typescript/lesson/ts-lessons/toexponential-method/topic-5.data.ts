import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `5. Special values and other number types`,
  level: `intermediate`,
  paragraphs: [
    `NaN and the infinities have no digits, so toExponential returns their names as text. No exception is thrown. A chart label may therefore read NaN if a sensor failed, and the type checker had no chance to object.`,
    `Negative zero prints as 0e+0, without a sign. Numbers so small that they cannot be represented are already zero before the method sees them. At the other end everything above roughly 1.8e308 is Infinity.`,
    `These borders are listed as constants on Number: MAX_VALUE, MIN_VALUE, EPSILON and MAX_SAFE_INTEGER. Printed with toExponential, they are easy to remember.`
  ],
  analogy: `A ruler has a first and a last mark. What lies beyond is not measured wrongly, it simply does not land on the ruler.`,
  code: `const limits = {
  largest: Number.MAX_VALUE,
  smallest: Number.MIN_VALUE,
  epsilon: Number.EPSILON,
  safeInteger: Number.MAX_SAFE_INTEGER,
};

for (const [name, limit] of Object.entries(limits)) {
  console.log(name.padEnd(12), limit.toExponential(3));
}
console.log((1e308 * 10).toExponential(2), (1e-200 * 1e-200).toExponential(2), NaN.toExponential(2));`,
  compilerResult: `No errors.`,
  output: `largest      1.798e+308
smallest     4.941e-324
epsilon      2.220e-16
safeInteger  9.007e+15
Infinity 0.00e+0 NaN`,
  note: `MIN_VALUE is the smallest positive number, not the most negative one. The latter is -Number.MAX_VALUE.`,
  mistakes: [
    `Taking Infinity in the output for a formatting problem. The overflow happened earlier, in the calculation.`,
    `Asking for more than about 16 digits and believing them. They describe the stored binary value, not your measurement.`
  ],
  edgeCases: [
    `For NaN and Infinity the range check on the digits is skipped. A wrong argument is therefore not noticed with such values.`
  ],
  subsections: [
    {
      heading: `5.1 bigint has no toExponential`,
      level: `intermediate`,
      paragraphs: [
        `A bigint can have hundreds of digits, and exponent notation would suit it well. Still, the interface BigInt does not declare the method, and TypeScript reports TS2339. Two ways lead to the goal.`,
        `If a rounded result is enough and the value is below 1.8e308, convert with Number. For exact control or larger values, work with the digits as text: the exponent is the number of digits minus one.`
      ],
      analogy: `The head count of a festival fits on a small sign as "about 5 times ten thousand". The list of names stays in the office, complete.`,
      wrongCode: `const sandGrains = 7_500_000_000_000_000_000n;
console.log(sandGrains.toExponential(1));`,
      compilerError: `index.ts(2,24): error TS2339: Property 'toExponential' does not exist on type '7500000000000000000n'.`,
      code: `function bigToExponential(value: bigint, digits: number): string {
  const sign = value < 0n ? "-" : "";
  const text = (value < 0n ? -value : value).toString();
  const fraction = text.slice(1, 1 + digits).padEnd(digits, "0");
  return \`\${sign}\${text.charAt(0)}\${digits > 0 ? "." + fraction : ""}e+\${text.length - 1}\`;
}

const sandGrains = 7_500_000_000_000_000_000n;
console.log(Number(sandGrains).toExponential(1));
console.log(bigToExponential(sandGrains, 3));
console.log(bigToExponential(3n ** 900n, 3), Number(3n ** 900n));`,
      compilerResult: `No errors.`,
      output: `7.5e+18
7.500e+18
2.565e+429 Infinity`,
      note: `This version cuts off instead of rounding. That is fine for a rough display, and it should be said in the documentation of the function.`
    },
    {
      heading: `5.2 Values that may be missing`,
      level: `beginner`,
      paragraphs: [
        `Measurement series have gaps. When a field is optional or null, strict mode refuses the direct call, and rightly so. Decide what an empty cell looks like and write that decision once.`,
        `An optional call plus ?? is enough. If NaN is possible too, add the check in the same function.`
      ],
      analogy: `In a stamp album the empty place stays empty, with the number printed underneath. Nobody pastes in a random stamp to fill it.`,
      wrongCode: `interface Galaxy {
  name: string;
  distanceKm: number | null;
}

const candidate: Galaxy = { name: "unnamed", distanceKm: null };
const describe = (galaxy: Galaxy): string => galaxy.distanceKm.toExponential(1);`,
      compilerError: `index.ts(7,46): error TS18047: 'galaxy.distanceKm' is possibly 'null'.`,
      code: `interface Galaxy {
  name: string;
  distanceKm: number | null;
}

const describe = ({ name, distanceKm }: Galaxy): string =>
  \`\${name.padEnd(10)} \${distanceKm?.toExponential(1) ?? "unknown"}\`;

console.log(describe({ name: "Andromeda", distanceKm: 2.4e19 }));
console.log(describe({ name: "unnamed", distanceKm: null }));`,
      compilerResult: `No errors.`,
      output: `Andromeda  2.4e+19
unnamed    unknown`,
      note: `Optional chaining handles both null and undefined, so the same line works for optional properties.`
    }
  ]
};
