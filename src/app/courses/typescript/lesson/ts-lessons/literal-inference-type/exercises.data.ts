import { TypeScriptExercise } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptExercise[] = [
  {
    title: `From list to union`,
    task: `Create a list of the paper formats "a4", "a5" and "letter" and derive the type Format from it. Write sheetName(format) that returns the name in capitals, and print it for all formats of the list.`,
    hint: `The list needs as const, and the type is an index access with number.`,
    solution: `const formats = ["a4", "a5", "letter"] as const;
type Format = (typeof formats)[number];

function sheetName(format: Format): string {
  return format.toUpperCase();
}

console.log(formats.map(sheetName));`,
    expectedOutput: `[ 'A4', 'A5', 'LETTER' ]`
  },
  {
    title: `A helper that keeps the words`,
    task: `Write createToggle(first, second) that returns a function. Each call returns the two values alternately, and the result type is the union of the two words from the call. Test it with "day" and "night", and assign the result to a variable with that union type.`,
    hint: `A single type parameter with the constraint string can collect both literals.`,
    solution: `function createToggle<T extends string>(first: T, second: T): () => T {
  let showFirst = false;
  return () => {
    showFirst = !showFirst;
    return showFirst ? first : second;
  };
}

const nextMode = createToggle("day", "night");
const mode: "day" | "night" = nextMode();

console.log(mode, nextMode(), nextMode());`,
    expectedOutput: `day night day`
  },
  {
    title: `Settings with checked defaults`,
    task: `Define a type for settings, where every entry has a kind ("switch" or "slider") and a default value. Write a table that is checked and still knows its exact names. Derive the names of the settings and write defaultOf(name). Print two defaults.`,
    hint: `satisfies Record<string, Setting> keeps the names and checks kind.`,
    solution: `type Setting =
  | { kind: "switch"; initial: boolean }
  | { kind: "slider"; initial: number };

const settings = {
  subtitles: { kind: "switch", initial: true },
  brightness: { kind: "slider", initial: 70 },
} satisfies Record<string, Setting>;

type SettingName = keyof typeof settings;

function defaultOf(name: SettingName): string {
  const setting: Setting = settings[name];
  return setting.kind === "switch" ? (setting.initial ? "on" : "off") : \`\${setting.initial}%\`;
}

console.log(defaultOf("subtitles"));
console.log(defaultOf("brightness"));`,
    expectedOutput: `on
70%`
  },
  {
    title: `Fix the silent const`,
    task: `The function pairUp<const T extends [string, string][]>(pairs: T) returns its argument, but the exact words are lost. Correct the constraint, and prove with an annotated variable that the first word of the second pair is known.`,
    hint: `Both the outer list and the inner pairs have to accept readonly.`,
    solution: `function pairUp<const T extends readonly (readonly [string, string])[]>(pairs: T): T {
  return pairs;
}

const pairs = pairUp([["salt", "pepper"], ["needle", "thread"]]);
const word: "needle" = pairs[1][0];

console.log(word, pairs.length);`,
    expectedOutput: `needle 2`
  }
];
