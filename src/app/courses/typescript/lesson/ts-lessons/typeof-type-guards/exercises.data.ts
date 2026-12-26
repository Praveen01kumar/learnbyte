import { TypeScriptExercise } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptExercise[] = [
  {
    title: `Double or repeat`,
    task: `Write twice(value) that doubles a number and repeats a string. Give it a union parameter and print twice(21) and twice("ha").`,
    hint: `One typeof check is enough. The other branch is what remains.`,
    solution: `function twice(value: string | number): string | number {
  return typeof value === "number" ? value * 2 : value.repeat(2);
}

console.log(twice(21));
console.log(twice("ha"));`,
    expectedOutput: `42
haha`
  },
  {
    title: `Describe a form field`,
    task: `A form field holds string | number | boolean | null. Write fieldText(field) with a switch on typeof. Strings are trimmed, numbers get two decimals, booleans become "ticked" or "not ticked", null becomes a dash.`,
    hint: `null ends up in case "object". In this union it is the only member there.`,
    solution: `function fieldText(field: string | number | boolean | null): string {
  switch (typeof field) {
    case "string":
      return field.trim();
    case "number":
      return field.toFixed(2);
    case "boolean":
      return field ? "ticked" : "not ticked";
    default:
      return "-";
  }
}

console.log([fieldText("  Elm Street "), fieldText(3), fieldText(true), fieldText(null)].join(" / "));`,
    expectedOutput: `Elm Street / 3.00 / ticked / -`
  },
  {
    title: `Flatten a mixed list`,
    task: `Write totalMinutes(entries) for an array whose elements are a number, a string such as "15", or an array of numbers. Return the sum. Entries that do not convert to a finite number count as zero.`,
    hint: `Turn every element into an array of numbers first, using typeof for two of the three kinds, and use flatMap.`,
    solution: `type Entry = number | string | number[];

function totalMinutes(entries: Entry[]): number {
  return entries
    .flatMap((entry) => {
      if (typeof entry === "number") {
        return [entry];
      }
      return typeof entry === "string" ? [Number(entry)] : entry;
    })
    .filter((minutes) => Number.isFinite(minutes))
    .reduce((sum, minutes) => sum + minutes, 0);
}

console.log(totalMinutes([30, "15", [5, 10], "soon"]));`,
    expectedOutput: `60`
  },
  {
    title: `Safe text from unknown`,
    task: `Write textOf(value: unknown) that returns strings unchanged, converts numbers, bigints and booleans with String, calls functions that take no arguments and converts their result, and returns "" for the rest.`,
    hint: `After typeof value === "function" the type is Function. Call it, store the result as unknown, and pass it to textOf again.`,
    solution: `function textOf(value: unknown): string {
  switch (typeof value) {
    case "string":
      return value;
    case "number":
    case "bigint":
    case "boolean":
      return String(value);
    case "function": {
      const result: unknown = value();
      return textOf(result);
    }
    default:
      return "";
  }
}

console.log(textOf("plain"), textOf(12n), textOf(() => 7), \`[\${textOf(null)}]\`);`,
    expectedOutput: `plain 12 7 []`
  }
];
