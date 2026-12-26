import { TypeScriptExercise } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptExercise[] = [
  {
    title: `Format a file size`,
    task: `Write sizeText(bytes) that returns megabytes with one decimal, followed by " MB". One megabyte is 1,000,000 bytes here. Print it for 2,345,678 and for 40,000.`,
    hint: `Divide first, then call toFixed(1) on the result.`,
    solution: `function sizeText(bytes: number): string {
  return \`\${(bytes / 1_000_000).toFixed(1)} MB\`;
}

console.log(sizeText(2_345_678));
console.log(sizeText(40_000));`,
    expectedOutput: `2.3 MB
0.0 MB`
  },
  {
    title: `Strip zeros that carry no information`,
    task: `Write compact(value, digits) that rounds with toFixed but drops useless trailing zeros, so 4.50 becomes 4.5 and 3.00 becomes 3. Return a string.`,
    hint: `Converting the fixed text back to a number throws the zeros away for you.`,
    solution: `function compact(value: number, digits: number): string {
  return String(Number(value.toFixed(digits)));
}

console.log(compact(4.5, 2));
console.log(compact(2.9999, 2));
console.log(compact(0.1 + 0.2, 4));`,
    expectedOutput: `4.5
3
0.3`
  },
  {
    title: `Round to a coin`,
    task: `Some countries have no one-cent coins, so cash totals are rounded to the nearest five cents. Write cashTotal(cents) that takes whole cents and returns text with two decimals. Test it with 1997, 1998 and 2000.`,
    hint: `Divide by five, round, multiply by five, and only then turn the cents into text.`,
    solution: `function cashTotal(cents: number): string {
  const rounded = Math.round(cents / 5) * 5;
  return (rounded / 100).toFixed(2);
}

for (const cents of [1997, 1998, 2000]) {
  console.log(cents, "->", cashTotal(cents));
}`,
    expectedOutput: `1997 -> 19.95
1998 -> 20.00
2000 -> 20.00`
  },
  {
    title: `Format a record of optional measurements`,
    task: `Given an object whose values are number or undefined, return a new object with the same keys and string values: one decimal for numbers and "missing" for everything that is not a finite number. Keep the keys in the type.`,
    hint: `A generic K extends string with Record<K, number | undefined> as the parameter lets you return Record<K, string>.`,
    solution: `function formatAll<K extends string>(values: Record<K, number | undefined>): Record<K, string> {
  const result = {} as Record<K, string>;
  for (const key of Object.keys(values) as K[]) {
    const value = values[key];
    result[key] = value !== undefined && Number.isFinite(value) ? value.toFixed(1) : "missing";
  }
  return result;
}

const greenhouse = formatAll({ humidity: 61.27, soilPh: undefined, lightHours: 0 / 0 });
console.log(greenhouse.humidity, greenhouse.soilPh, greenhouse.lightHours);`,
    expectedOutput: `61.3 missing missing`
  }
];
