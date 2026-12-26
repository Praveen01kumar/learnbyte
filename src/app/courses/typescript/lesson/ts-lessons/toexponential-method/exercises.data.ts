import { TypeScriptExercise } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptExercise[] = [
  {
    title: `Two digits for everything`,
    task: `Print the numbers 86400, 0.00721 and 5 in exponent notation with two digits behind the point, one per line.`,
    hint: `A for...of loop and a single call are enough.`,
    solution: `for (const value of [86400, 0.00721, 5]) {
  console.log(value.toExponential(2));
}`,
    expectedOutput: `8.64e+4
7.21e-3
5.00e+0`
  },
  {
    title: `Same league`,
    task: `Write sameMagnitude(a, b) that tells whether two numbers have the same power of ten. Test it with 120 and 870, and with 120 and 1200.`,
    hint: `Leave out the digits argument so that rounding cannot change the exponent.`,
    solution: `function sameMagnitude(a: number, b: number): boolean {
  const power = (value: number): number => Number(value.toExponential().split("e")[1]);
  return power(a) === power(b);
}

console.log(sameMagnitude(120, 870));
console.log(sameMagnitude(120, 1200));`,
    expectedOutput: `true
false`
  },
  {
    title: `Choose the notation automatically`,
    task: `Write smartText(value) that returns ordinary digits for absolute values from 0.001 up to but not including 1000000, and exponent notation with two digits otherwise. Zero should be 0.`,
    hint: `Take Math.abs once at the start and test zero separately.`,
    solution: `function smartText(value: number): string {
  const size = Math.abs(value);
  if (size === 0) {
    return "0";
  }
  return size >= 0.001 && size < 1_000_000 ? String(value) : value.toExponential(2);
}

console.log([0, 42.5, -1500000, 0.00004].map(smartText).join("  "));`,
    expectedOutput: `0  42.5  -1.50e+6  4.00e-5`
  },
  {
    title: `Exact product of two parsed values`,
    task: `Write multiplyScientific(a, b) for two texts in exponent notation. Multiply the mantissas, add the exponents, and normalise so that the mantissa is below ten again. This allows results beyond the range of number. Return text with two digits.`,
    hint: `If the product of the mantissas reaches ten, let toExponential normalise it and add the exponent it finds.`,
    solution: `function multiplyScientific(a: string, b: string): string {
  const parts = [a, b].map((text) => text.split("e").map(Number));
  const mantissa = parts.reduce((product, [value = NaN]) => product * value, 1);
  const exponent = parts.reduce((sum, [, power = 0]) => sum + power, 0);
  const [digits = "", carry = "0"] = mantissa.toExponential(2).split("e");
  const total = exponent + Number(carry);
  return \`\${digits}e\${total < 0 ? "-" : "+"}\${Math.abs(total)}\`;
}

console.log(multiplyScientific("4e+200", "5e+150"));
console.log(4e200 * 5e150);
console.log(multiplyScientific("2.5e-3", "3e+1"));`,
    expectedOutput: `2.00e+351
Infinity
7.50e-2`
  }
];
