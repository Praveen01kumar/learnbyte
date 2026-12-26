import { TypeScriptExercise } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptExercise[] = [
  {
    title: `Predict, then run`,
    task: `Write down what you expect from toString for [], [[]], [null, null] and [1, [2, 3]]. Then print each result between two vertical bars, so empty text becomes visible.`,
    hint: `n elements always give at least n - 1 commas on the top level.`,
    solution: `const candidates: ReadonlyArray<ReadonlyArray<null | number | number[]>> = [[], [[]], [null, null], [1, [2, 3]]];

for (const candidate of candidates) {
  console.log(\`|\${candidate.toString()}|\`);
}`,
    expectedOutput: `||
||
|,|
|1,2,3|`
  },
  {
    title: `A sentence from a list`,
    task: `Write sentence(names) that returns "nobody" for an empty list, the name for one entry, and "A, B and C" for more. Do not use Intl.`,
    hint: `Separate the last element from the rest with slice.`,
    solution: `function sentence(names: readonly string[]): string {
  const last = names[names.length - 1];
  if (last === undefined) {
    return "nobody";
  }
  const others = names.slice(0, -1);
  return others.length === 0 ? last : \`\${others.join(", ")} and \${last}\`;
}

console.log(sentence([]));
console.log(sentence(["Ana"]));
console.log(sentence(["Ana", "Bo", "Cy"]));`,
    expectedOutput: `nobody
Ana
Ana, Bo and Cy`
  },
  {
    title: `Keep the types in the text`,
    task: `Write describeItems(items) for an array of string, number, boolean or null. The output should look like string "7", number 7, null, so equal looking values can be told apart.`,
    hint: `null has typeof "object", so treat it first. JSON.stringify adds the quotes for you.`,
    solution: `function describeItems(items: ReadonlyArray<string | number | boolean | null>): string {
  return items
    .map((item) => (item === null ? "null" : \`\${typeof item} \${JSON.stringify(item)}\`))
    .join(", ");
}

console.log(describeItems(["7", 7, null, false]));`,
    expectedOutput: `string "7", number 7, null, boolean false`
  },
  {
    title: `One line per row in a safe format`,
    task: `Write toCsvRow(cells) that joins text and numbers with commas and puts cells containing a comma or a quote into quotes, with inner quotes doubled. Undefined cells become empty.`,
    hint: `replace with a regular expression and the g flag doubles all quotes.`,
    solution: `type CsvCell = string | number | undefined;

function toCsvRow(cells: readonly CsvCell[]): string {
  return cells
    .map((cell) => {
      const text = cell === undefined ? "" : String(cell);
      return /[",\\n]/.test(text) ? \`"\${text.replace(/"/g, '""')}"\` : text;
    })
    .join(",");
}

console.log(toCsvRow(["Tal, Mikhail", 2705, undefined, 'the "wizard"']));
console.log(["Tal, Mikhail", 2705, undefined, 'the "wizard"'].toString());`,
    expectedOutput: `"Tal, Mikhail",2705,,"the ""wizard"""
Tal, Mikhail,2705,,the "wizard"`
  }
];
