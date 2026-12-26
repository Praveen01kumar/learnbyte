import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `4. Working with orders of magnitude`,
  level: `intermediate`,
  paragraphs: [
    `The exponent on its own answers the question "how big, roughly?". Two values with the same exponent play in the same league. A difference of three means a factor of about a thousand. For logarithmic axes, histogram buckets and rough plausibility checks this is all you need.`,
    `You could calculate it with Math.floor(Math.log10(value)). That works for most inputs, but the logarithm is an approximation, and values just below a power of ten can be pushed over it. The text from toExponential is derived from the exact digits.`,
    `For negative numbers log10 returns NaN. toExponential copes with them, as the sign belongs to the mantissa.`
  ],
  analogy: `Earthquakes are reported by magnitude. Nobody asks for the energy in joules, one number tells you whether to hold on to your cup or leave the house.`,
  code: `function magnitude(value: number): number {
  return Number(value.toExponential().split("e")[1]);
}

const justBelow = 999999999999999.9;
console.log(magnitude(justBelow), Math.floor(Math.log10(justBelow)));
console.log(magnitude(-0.0042), Math.log10(-0.0042));
console.log(magnitude(8.5e9) - magnitude(3.1e6));`,
  compilerResult: `No errors.`,
  output: `14 15
-3 NaN
3`,
  note: `The first line shows the difference: the value has fifteen digits before the point, and the logarithm claims sixteen.`,
  mistakes: [
    `Comparing magnitudes and concluding that values are close. 1.0e+3 and 9.9e+3 share the exponent and differ by a factor of ten.`,
    `Calculating the exponent after rounding. toExponential(0) turns 9700 into 1e+4. Omit the argument when you want the true magnitude.`
  ],
  edgeCases: [
    `Conversion to text and back is slower than a logarithm. For millions of values take Math.log10 and accept the rare border case, or correct for it.`
  ],
  subsections: [
    {
      heading: `4.1 Grouping by magnitude`,
      level: `intermediate`,
      paragraphs: [
        `A log with response times or file sizes often spans many powers of ten. Grouping by exponent shows the distribution at once. The key of the group is a number, so a Map is the natural container.`,
        `The type Map<number, number[]> says what lies inside, and the compiler makes you deal with the first value of a new group.`
      ],
      analogy: `Sorting parcels into small, medium and large takes a glance. Weighing each one would give better numbers and not a better pile.`,
      wrongCode: `const groups = new Map<number, number[]>();
const photonCounts = [12, 450, 38, 9100];

for (const count of photonCounts) {
  const key = Number(count.toExponential().split("e")[1]);
  groups.get(key).push(count);
}`,
      compilerError: `index.ts(6,3): error TS2532: Object is possibly 'undefined'.`,
      code: `const groups = new Map<number, number[]>();
const photonCounts = [12, 450, 38, 9100, 710, 4];

for (const count of photonCounts) {
  const key = Number(count.toExponential().split("e")[1]);
  const group = groups.get(key) ?? [];
  group.push(count);
  groups.set(key, group);
}

for (const [key, counts] of [...groups].sort(([a], [b]) => a - b)) {
  console.log(\`1e\${key}\`.padEnd(4), counts.join(" "));
}`,
      compilerResult: `No errors.`,
      output: `1e0  4
1e1  12 38
1e2  450 710
1e3  9100`,
      note: `Zero ends up in the group with exponent 0, together with values from 1 to 9. Treat it separately if zeros mean "nothing measured".`
    },
    {
      heading: `4.2 Engineering notation in steps of three`,
      level: `advanced`,
      paragraphs: [
        `Engineers prefer exponents that are multiples of three, because these have names: kilo, mega, milli, micro. toExponential does not offer that, but you can build it from the parts. Round the exponent down to a multiple of three and move the point of the mantissa accordingly.`,
        `The mantissa then lies between 1 and 1000. A lookup table gives the prefix, and values outside the table fall back to ordinary exponent form.`
      ],
      analogy: `Eggs are sold in tens and beer in crates. The number in your basket is the same, the trade merely counts in its own steps.`,
      code: `const prefixes: Readonly<Record<number, string>> = {
  [-9]: "n", [-6]: "u", [-3]: "m", 0: "", 3: "k", 6: "M", 9: "G",
};

function engineering(value: number, unit: string): string {
  if (value === 0) {
    return \`0 \${unit}\`;
  }
  const exponent = Number(value.toExponential(2).split("e")[1]);
  const step = Math.floor(exponent / 3) * 3;
  if (!(step in prefixes)) {
    return \`\${value.toExponential(2)} \${unit}\`;
  }
  const scaled = Number(\`\${value}e\${-step}\`);
  return \`\${Number((Number.isNaN(scaled) ? value / 10 ** step : scaled).toPrecision(3))} \${prefixes[step]}\${unit}\`;
}

console.log(engineering(47000, "Ohm"));
console.log(engineering(0.00000022, "F"));
console.log(engineering(2_437_000_000, "Hz"));
console.log(engineering(6.6e-34, "Js"));`,
      compilerResult: `No errors.`,
      output: `47 kOhm
220 nF
2.44 GHz
6.60e-34 Js`,
      note: `The exponent is taken after rounding to three digits, so 999960 becomes 1 M and not 1000 k. Small tests at the borders pay off here.`
    }
  ]
};
