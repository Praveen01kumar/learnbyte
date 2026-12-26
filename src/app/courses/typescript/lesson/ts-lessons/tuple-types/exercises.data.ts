import { TypeScriptExercise } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptExercise[] = [
  {
    title: `Minimum and maximum`,
    task: `Write extremes(values) that returns the smallest and largest number as a labelled tuple, or undefined for an empty list. Destructure the result and print the span.`,
    hint: `Annotate the return type, otherwise you get number[].`,
    solution: `function extremes(values: readonly number[]): [min: number, max: number] | undefined {
  if (values.length === 0) {
    return undefined;
  }
  return [Math.min(...values), Math.max(...values)];
}

const result = extremes([14, 3, 27, 9]);
if (result) {
  const [min, max] = result;
  console.log(min, max, max - min);
}
console.log(extremes([]));`,
    expectedOutput: `3 27 24
undefined`
  },
  {
    title: `At least one`,
    task: `Write a type NonEmpty for lists with one or more elements and a function newest(list) that returns the first element without undefined in its type. Add a guard that turns an ordinary array into a NonEmpty one.`,
    hint: `One required element followed by a rest element of the same type.`,
    solution: `type NonEmpty<T> = readonly [T, ...T[]];

function isNonEmpty<T>(list: readonly T[]): list is NonEmpty<T> {
  return list.length > 0;
}

function newest<T>(list: NonEmpty<T>): T {
  return list[0];
}

const headlines: string[] = ["Bridge reopens", "Rain until Friday"];
if (isNonEmpty(headlines)) {
  console.log(newest(headlines).toUpperCase());
}
console.log(isNonEmpty([]));`,
    expectedOutput: `BRIDGE REOPENS
false`
  },
  {
    title: `Swap a pair`,
    task: `Write swap(pair) for a tuple of any two types, returning them in reverse order with the correct types. Use the result so that a wrong type would not compile.`,
    hint: `Two type parameters, one for each position.`,
    solution: `function swap<A, B>([first, second]: readonly [A, B]): [B, A] {
  return [second, first];
}

const [score, team] = swap(["Harriers", 3]);
console.log(score + 1, team.toLowerCase());
console.log(swap(swap(["dawn", true])));`,
    expectedOutput: `4 harriers
[ 'dawn', true ]`
  },
  {
    title: `Prepend a timestamp`,
    task: `Write withStamp(log) that takes a function with arbitrary parameters and returns one that expects a minute number first, followed by the original parameters. The new function returns a line with the minute in front.`,
    hint: `Args as a tuple parameter, and [minute: number, ...args: Args] for the new list.`,
    solution: `function withStamp<Args extends unknown[]>(
  log: (...args: Args) => string,
): (...args: [minute: number, ...args: Args]) => string {
  return (minute, ...args) => \`[\${String(minute).padStart(3, "0")}] \${log(...args)}\`;
}

const goal = (player: string, assisted: boolean): string => \`\${player} scores\${assisted ? " (assist)" : ""}\`;
const stamped = withStamp(goal);
console.log(stamped(7, "Ruiz", true));
console.log(stamped(88, "Okafor", false));`,
    expectedOutput: `[007] Ruiz scores (assist)
[088] Okafor scores`
  }
];
