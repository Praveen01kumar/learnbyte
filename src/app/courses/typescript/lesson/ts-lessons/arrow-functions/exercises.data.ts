import { TypeScriptExercise } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptExercise[] = [
  {
    title: `Three short arrows`,
    task: `Write three arrow functions: one that converts miles to kilometres, one that returns an object with the properties city and population from two parameters, and one without parameters that returns the text ready. Print the results.`,
    hint: `The object needs parentheses around its braces.`,
    solution: `const toKm = (miles: number): number => Math.round(miles * 1.609344);
const cityCard = (city: string, population: number) => ({ city, population });
const status = (): string => "ready";

console.log(toKm(26), cityCard("Turku", 195000), status());`,
    expectedOutput: `42 { city: 'Turku', population: 195000 } ready`
  },
  {
    title: `Keep this alive`,
    task: `Write a class Countdown with a private field left and a method run(steps) that uses forEach on an array of numbers to subtract each one. It should return the remaining value. Do not store this in another variable.`,
    hint: `The callback for forEach has to be an arrow function.`,
    solution: `class Countdown {
  constructor(private left: number) {}

  run(steps: readonly number[]): number {
    steps.forEach((step) => {
      this.left = Math.max(this.left - step, 0);
    });
    return this.left;
  }
}

console.log(new Countdown(100).run([30, 25]));
console.log(new Countdown(10).run([30]));`,
    expectedOutput: `45
0`
  },
  {
    title: `Remove the gaps`,
    task: `Given a list of temperatures with null for failed measurements, compute the average of the valid ones without any assertion. Print it with one decimal, or the text no data when nothing is left.`,
    hint: `Use a type predicate as the return type of the filter arrow.`,
    solution: `const averageOf = (measured: ReadonlyArray<number | null>): string => {
  const valid = measured.filter((value): value is number => value !== null);
  if (valid.length === 0) return "no data";
  return (valid.reduce((sum, value) => sum + value, 0) / valid.length).toFixed(1);
};

console.log(averageOf([18, null, 21, 19.5]));
console.log(averageOf([null, null]));`,
    expectedOutput: `19.5
no data`
  },
  {
    title: `A generic partition`,
    task: `Write partition(items, test) as a generic arrow function that returns a tuple with two arrays: the items that pass and the items that do not. Use it on a list of passwords and on a list of numbers.`,
    hint: `The return type is [Item[], Item[]]. One loop is enough.`,
    solution: `const partition = <Item>(
  items: readonly Item[],
  test: (item: Item) => boolean,
): [Item[], Item[]] => {
  const passed: Item[] = [];
  const failed: Item[] = [];
  for (const item of items) {
    (test(item) ? passed : failed).push(item);
  }
  return [passed, failed];
};

const [strong, weak] = partition(["tulip", "correct-horse"], (text) => text.length > 8);
const [even, odd] = partition([4, 7, 10], (value) => value % 2 === 0);
console.log(strong, weak.map((text) => text.toUpperCase()));
console.log(even, odd);`,
    expectedOutput: `[ 'correct-horse' ] [ 'TULIP' ]
[ 4, 10 ] [ 7 ]`
  }
];
