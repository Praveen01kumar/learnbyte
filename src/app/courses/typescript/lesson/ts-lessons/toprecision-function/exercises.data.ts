import { TypeScriptExercise } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptExercise[] = [
  {
    title: `Three versions of pi`,
    task: `Print Math.PI with 1, 3 and 7 significant digits, each on its own line, using a loop.`,
    hint: `The number of decimals is one less than the precision here, because there is one digit before the point.`,
    solution: `for (const digits of [1, 3, 7]) {
  console.log(Math.PI.toPrecision(digits));
}`,
    expectedOutput: `3
3.14
3.141593`
  },
  {
    title: `Predict the notation`,
    task: `Write usesExponent(value, digits) that returns true when toPrecision would answer in exponent form. Check it with 512 and 2, 512 and 3, and 0.0000001 and 5.`,
    hint: `You may simply look at the resulting text. The result contains the letter e only in exponent form.`,
    solution: `function usesExponent(value: number, digits: number): boolean {
  return Number.isFinite(value) && value.toPrecision(digits).includes("e");
}

console.log(usesExponent(512, 2));
console.log(usesExponent(512, 3));
console.log(usesExponent(0.0000001, 5));`,
    expectedOutput: `true
false
true`
  },
  {
    title: `Round a list for a chart axis`,
    task: `Write axisLabels(values, digits) that rounds each value to significant digits, returns numbers, and removes duplicates that appear through rounding. Keep the order.`,
    hint: `A Set remembers insertion order and drops duplicates.`,
    solution: `function axisLabels(values: readonly number[], digits: number): number[] {
  return [...new Set(values.map((value) => Number(value.toPrecision(digits))))];
}

console.log(axisLabels([1012, 1049, 1980, 2020, 3055], 2).join(", "));`,
    expectedOutput: `1000, 2000, 3100`
  },
  {
    title: `Resistor text`,
    task: `Electronic parts are labelled in ohm, kilo-ohm and mega-ohm. Write resistorText(ohms) with two significant digits and the suffixes R, k and M, without exponent notation and without useless zeros: 4700 gives 4.7k, 330 gives 330R, 1000000 gives 1M.`,
    hint: `Scale first, round with toPrecision(2), and pass the text through Number to lose both exponent and padding.`,
    solution: `function resistorText(ohms: number): string {
  const [factor, suffix] = ohms >= 1e6 ? [1e6, "M"] as const : ohms >= 1e3 ? [1e3, "k"] as const : [1, "R"] as const;
  return \`\${Number((ohms / factor).toPrecision(2))}\${suffix}\`;
}

console.log([4700, 330, 1_000_000, 68_100].map(resistorText).join(" "));`,
    expectedOutput: `4.7k 330R 1M 68k`
  }
];
