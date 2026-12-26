import { TypeScriptExercise } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptExercise[] = [
  {
    title: `Average with a safe empty case`,
    task: `Write average(...values) that returns the mean of any number of numbers and undefined for no arguments. Print the result for 4, 8 and 9, and for an empty call.`,
    hint: `The rest array is empty and not undefined, so check its length.`,
    solution: `function average(...values: number[]): number | undefined {
  if (values.length === 0) return undefined;
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

console.log(average(4, 8, 9));
console.log(average());`,
    expectedOutput: `7
undefined`
  },
  {
    title: `Build a path`,
    task: `Write urlPath(base, ...segments) where the segments may be strings or numbers. Each segment is encoded with encodeURIComponent, and all are joined with slashes. Call it with single values and with a spread array.`,
    hint: `The element type is a union, so remember the parentheses. String(segment) handles both types.`,
    solution: `function urlPath(base: string, ...segments: (string | number)[]): string {
  return [base, ...segments.map((segment) => encodeURIComponent(String(segment)))].join("/");
}

const trailing = ["photos", "sea & sky"];
console.log(urlPath("/albums", 42));
console.log(urlPath("/albums", 42, ...trailing));`,
    expectedOutput: `/albums/42
/albums/42/photos/sea%20%26%20sky`
  },
  {
    title: `Replay recorded calls`,
    task: `Define a tuple type for the arguments of moveCrane(x, y, load?), store three calls in an array, and execute them one after another by spreading each entry.`,
    hint: `Use the tuple both as the type of the rest parameter and as the element type of the array.`,
    solution: `type CraneMove = [x: number, y: number, load?: string];

function moveCrane(...[x, y, load]: CraneMove): string {
  return load === undefined ? \`to \${x}/\${y}, empty\` : \`to \${x}/\${y} with \${load}\`;
}

const plan: CraneMove[] = [[0, 4], [12, 4, "steel"], [12, 0]];
for (const move of plan) {
  console.log(moveCrane(...move));
}`,
    expectedOutput: `to 0/4, empty
to 12/4 with steel
to 12/0, empty`
  },
  {
    title: `Run it only once`,
    task: `Write once(work) that takes any function and returns one with the same parameters. The first call runs the original, and later calls return the first result. Check that wrong arguments are still rejected by trying it in your editor.`,
    hint: `Capture the parameters with <Args extends unknown[], Result>. Store the result in an object, so that undefined can be a valid result.`,
    solution: `function once<Args extends unknown[], Result>(
  work: (...args: Args) => Result,
): (...args: Args) => Result {
  let stored: { result: Result } | undefined;
  return (...args) => {
    stored ??= { result: work(...args) };
    return stored.result;
  };
}

const openVault = once((name: string, code: number) => {
  console.log("turning the wheel");
  return \`\${name} opened it with \${code}\`;
});

console.log(openVault("Priya", 1234));
console.log(openVault("Sam", 9999));`,
    expectedOutput: `turning the wheel
Priya opened it with 1234
Priya opened it with 1234`
  }
];
