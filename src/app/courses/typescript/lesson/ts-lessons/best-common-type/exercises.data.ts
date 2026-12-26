import { TypeScriptExercise } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptExercise[] = [
  {
    title: `Tidy up the readings`,
    task: `You have the list [21.5, "n/a", 19, null, "20"]. Write a function toNumbers(values) that returns all usable readings as number[], and accepts text if it can be converted. Print the result and the average.`,
    hint: `Declare the parameter as an array of the union, and use flatMap to drop unusable values.`,
    solution: `function toNumbers(values: (number | string | null)[]): number[] {
  return values.flatMap((value) => {
    if (value === null) return [];
    const reading = Number(value);
    return Number.isNaN(reading) ? [] : [reading];
  });
}

const usable = toNumbers([21.5, "n/a", 19, null, "20"]);
const average = usable.reduce((sum, value) => sum + value, 0) / usable.length;

console.log(usable);
console.log(average.toFixed(2));`,
    expectedOutput: `[ 21.5, 19, 20 ]
20.17`
  },
  {
    title: `A result with a tag`,
    task: `Write divide(a, b) without a declared return type, so that it returns either a quotient or an error text and the caller can distinguish the cases safely. Print the results for 9 / 2 and 9 / 0.`,
    hint: `A literal tag with as const in both return statements.`,
    solution: `function divide(a: number, b: number) {
  if (b === 0) return { ok: false, message: "division by zero" } as const;
  return { ok: true, quotient: a / b } as const;
}

for (const divisor of [2, 0]) {
  const result = divide(9, divisor);
  console.log(result.ok ? result.quotient : result.message);
}`,
    expectedOutput: `4.5
division by zero`
  },
  {
    title: `Partition with exact types`,
    task: `Write partition(items, test), which returns a pair of two arrays: the elements that pass and those that fail. Annotate the empty arrays correctly and make sure that the element type is kept. Try it with a list of objects.`,
    hint: `Two arrays of type T[] and the return type [T[], T[]].`,
    solution: `function partition<T>(items: T[], test: (item: T) => boolean): [T[], T[]] {
  const passed: T[] = [];
  const failed: T[] = [];
  for (const item of items) {
    (test(item) ? passed : failed).push(item);
  }
  return [passed, failed];
}

const boxes = [{ id: 1, kilos: 4 }, { id: 2, kilos: 31 }, { id: 3, kilos: 12 }];
const [light, heavy] = partition(boxes, (box) => box.kilos < 20);

console.log(light.map((box) => box.id));
console.log(heavy.map((box) => box.id));`,
    expectedOutput: `[ 1, 3 ]
[ 2 ]`
  }
];
