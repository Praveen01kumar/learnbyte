import { TypeScriptExercise } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptExercise[] = [
  {
    title: `Count the letters`,
    task: `Write countLetters(text) that returns a dictionary with the number of times each letter occurs, ignoring case and everything that is not a letter from a to z. Print the result for a short sentence.`,
    hint: `Start with an annotated empty object and use ?? 0 for a letter you meet for the first time.`,
    solution: `interface LetterCounts {
  [letter: string]: number;
}

function countLetters(text: string): LetterCounts {
  const counts: LetterCounts = {};
  for (const letter of text.toLowerCase().replace(/[^a-z]/g, "")) {
    counts[letter] = (counts[letter] ?? 0) + 1;
  }
  return counts;
}

console.log(countLetters("Noon, no moon!"));`,
    expectedOutput: `{ n: 4, o: 5, m: 1 }`
  },
  {
    title: `Invert a dictionary`,
    task: `Write invert(source) that swaps keys and values of a string dictionary. If two keys share a value, collect all of them in an array. The parameter must not be modified.`,
    hint: `The result type is { [value: string]: string[] }, and the parameter can use a readonly signature.`,
    solution: `function invert(source: { readonly [key: string]: string }): { [value: string]: string[] } {
  const result: { [value: string]: string[] } = {};
  for (const [key, value] of Object.entries(source)) {
    (result[value] ??= []).push(key);
  }
  return result;
}

const seats = { Ada: "window", Bilal: "aisle", Chen: "window" };
console.log(invert(seats));`,
    expectedOutput: `{ window: [ 'Ada', 'Chen' ], aisle: [ 'Bilal' ] }`
  },
  {
    title: `Only data attributes`,
    task: `Declare a type DataAttributes that accepts only keys starting with data- and string values. Write render(attributes) that produces text such as data-id="7" data-open="yes". Show that a normal object literal with correct keys works.`,
    hint: `The key type is a template literal pattern, and Object.entries does the rest.`,
    solution: `type DataAttributes = { [name: \`data-\${string}\`]: string };

function render(attributes: DataAttributes): string {
  return Object.entries(attributes)
    .map(([name, value]) => \`\${name}="\${value}"\`)
    .join(" ");
}

console.log(render({ "data-id": "7", "data-open": "yes" }));
console.log(render({}).length);`,
    expectedOutput: `data-id="7" data-open="yes"
0`
  }
];
