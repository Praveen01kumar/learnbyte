import { TypeScriptExercise } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptExercise[] = [
  {
    title: `Paper formats`,
    task: `Create a type PaperFormat that allows "A3", "A4" and "A5", each on its own or followed by " landscape". Write a function describePaper that returns "sideways" or "upright" together with the size. Print the result for two formats.`,
    hint: `One template covers both spellings if the second hole is a union of an empty string and " landscape".`,
    solution: `type Size = "A3" | "A4" | "A5";
type PaperFormat = \`\${Size}\${"" | " landscape"}\`;

function describePaper(format: PaperFormat): string {
  const direction = format.endsWith("landscape") ? "sideways" : "upright";
  return \`\${format.slice(0, 2)} \${direction}\`;
}

console.log(describePaper("A4"));
console.log(describePaper("A3 landscape"));`,
    expectedOutput: `A4 upright
A3 sideways`
  },
  {
    title: `Prefix the keys of an object`,
    task: `Write withPrefix(prefix, source) that returns a new object in which every key starts with the prefix. The return type must contain the new names, so that a wrong key is an error. Try it with the prefix "home_" and an address with street and town.`,
    hint: `Use a mapped type with an as clause that puts the prefix in front of the key, and restrict the keys to strings with an intersection.`,
    solution: `type Prefixed<T, Prefix extends string> = {
  [Key in keyof T & string as \`\${Prefix}\${Key}\`]: T[Key];
};

function withPrefix<T extends object, Prefix extends string>(prefix: Prefix, source: T): Prefixed<T, Prefix> {
  const entries = Object.entries(source).map(([key, value]) => [prefix + key, value]);
  return Object.fromEntries(entries) as Prefixed<T, Prefix>;
}

const flat = withPrefix("home_", { street: "Quay 3", town: "Bergen", floor: 2 });
console.log(flat.home_street, flat.home_floor + 1);
console.log(Object.keys(flat));`,
    expectedOutput: `Quay 3 3
[ 'home_street', 'home_town', 'home_floor' ]`
  },
  {
    title: `Parse a duration safely`,
    task: `Define Duration as a number followed by "min" or "h". Write parseDuration(text) that takes any string and returns the number of minutes, or undefined if the text does not fit. Only plain digits should be accepted, although the type would allow more. Print the result for "90min", "2h", "-1h" and "soon".`,
    hint: `Separate the two jobs: a predicate from string to Duration, and a function that only accepts a Duration.`,
    solution: `type Duration = \`\${number}\${"min" | "h"}\`;

function isDuration(text: string): text is Duration {
  return /^\\d+(min|h)$/.test(text);
}

function toMinutes(duration: Duration): number {
  const amount = Number.parseInt(duration, 10);
  return duration.endsWith("h") ? amount * 60 : amount;
}

function parseDuration(text: string): number | undefined {
  return isDuration(text) ? toMinutes(text) : undefined;
}

for (const text of ["90min", "2h", "-1h", "soon"]) {
  console.log(text, parseDuration(text));
}`,
    expectedOutput: `90min 90
2h 120
-1h undefined
soon undefined`
  }
];
