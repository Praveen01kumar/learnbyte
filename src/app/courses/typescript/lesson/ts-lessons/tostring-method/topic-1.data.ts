import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `1. What an array looks like as text`,
  level: `beginner`,
  paragraphs: [
    `Calling toString on an array converts each element to text and puts a comma between them. No brackets, no quotes, no space after the comma. The array stays untouched and you get a new string.`,
    `There are no parameters. If you want another separator, this is not the method for it. TypeScript enforces that: the array version takes zero arguments, and passing one gives TS2554. People often try because toString on a number does accept an argument, the radix.`,
    `Inside, the method is even simpler than it looks. It calls join on the array without a separator, and join uses a comma by default.`
  ],
  analogy: `You read a shopping list to someone over the phone. "Bread, milk, eggs." Nobody says "open bracket" first, and the listener cannot tell whether you read from a note or made it up on the spot.`,
  wrongCode: `const openings = ["Italian", "Sicilian", "French"];
console.log(openings.toString(" - "));`,
  compilerError: `index.ts(2,31): error TS2554: Expected 0 arguments, but got 1.`,
  code: `const openings = ["Italian", "Sicilian", "French"];

const text: string = openings.toString();
console.log(text);
console.log(openings.length, text.length);
console.log([64, 32].toString(), (64).toString(2));`,
  compilerResult: `No errors.`,
  output: `Italian,Sicilian,French
3 23
64,32 1000000`,
  note: `The last line shows the two different methods side by side. On an array there are no options, on a number the 2 asks for binary.`,
  mistakes: [
    `Passing a separator to toString. That belongs to join.`,
    `Assuming spaces after the commas. The text of ["a", "b"] is a,b and nothing more.`
  ],
  edgeCases: [
    `length means something else before and after: number of elements for the array, number of characters for the string.`
  ],
  subsections: [
    {
      heading: `1.1 toString or join`,
      level: `beginner`,
      paragraphs: [
        `Both give the same result as long as you want a bare comma. join accepts a separator and shows in the code that you chose it. toString is what you get if you did not decide.`,
        `For text that people read, join(", ") is nearly always the better line. Keep toString for quick debugging output.`
      ],
      analogy: `Ordering "the usual" works fine in your own café. In a new place you say what you want, even if it turns out to be the same.`,
      code: `const players = ["Magda", "Ilir", "Noor"];

console.log(players.toString() === players.join());
console.log(players.join(", "));
console.log(players.join(" vs. "));
console.log(players.join("").length);`,
      compilerResult: `No errors.`,
      output: `true
Magda, Ilir, Noor
Magda vs. Ilir vs. Noor
13`,
      note: `For a list with the word "and" before the last name, look at Intl.ListFormat. It knows the rules of many languages.`
    },
    {
      heading: `1.2 Empty arrays and single elements`,
      level: `beginner`,
      paragraphs: [
        `An empty array becomes the empty string. An array holding one element becomes just that element, with nothing to show that it was in an array. Both cases look harmless and cause odd messages such as "Winners: " with nothing behind it.`,
        `Test the length before building a sentence. The types cannot help, since string[] includes the empty array.`
      ],
      analogy: `An empty envelope and no envelope look different. Their contents read aloud sound the same: silence.`,
      code: `function winnersLine(names: readonly string[]): string {
  if (names.length === 0) {
    return "No winners yet";
  }
  return \`Winners: \${names.join(", ")}\`;
}

console.log(\`Winners: \${[].toString()}|\`);
console.log(winnersLine([]));
console.log(winnersLine(["Noor"]), ["Noor"].toString() === "Noor");`,
      compilerResult: `No errors.`,
      output: `Winners: |
No winners yet
Winners: Noor true`,
      note: `An empty string is falsy, so if (list.toString()) looks like a clever emptiness test. It fails for an array with one empty string or one null in it. Use length.`
    }
  ]
};
