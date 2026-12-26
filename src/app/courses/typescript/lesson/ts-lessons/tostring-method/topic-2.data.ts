import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `2. How single elements are converted`,
  level: `beginner`,
  paragraphs: [
    `Each element is turned into text by the rules for its type. Numbers and booleans appear as you would write them. Strings are copied without quotes. Dates give their long text form. null and undefined become nothing at all, which leaves two commas next to each other.`,
    `That last rule belongs to join and only applies to elements. String(null) on its own gives "null". Inside an array the same null is empty text.`,
    `TypeScript allows toString on every array type, including (string | null)[], because the method exists whatever the elements are. That your report has holes is not a type error.`
  ],
  analogy: `Reading a class register aloud, the teacher pauses for a missing name and goes on. If you only hear the recording, you notice the pause and cannot tell who was missing.`,
  code: `const row: Array<string | number | boolean | null | undefined> = ["e4", 12, true, null, undefined, "end"];

console.log(row.toString());
console.log(String(null), [null].toString() === "");
console.log(row.map((cell) => String(cell)).join());`,
  compilerResult: `No errors.`,
  output: `e4,12,true,,,end
null true
e4,12,true,null,undefined,end`,
  note: `Mapping with String first keeps the words null and undefined visible. For a log that is usually what you want.`,
  mistakes: [
    `Building CSV rows with toString and losing the difference between an empty cell and a missing one.`,
    `Expecting quotes around strings. ["1", "2"] and [1, 2] produce the same text.`
  ],
  edgeCases: [
    `Holes in a sparse array behave like undefined and give empty text as well.`
  ],
  subsections: [
    {
      heading: `2.1 Nested arrays lose their structure`,
      level: `intermediate`,
      paragraphs: [
        `An inner array is an element like any other, so its toString is called. The commas of the inner list land between the commas of the outer one, and the levels can no longer be told apart. A board of three rows becomes a line of nine values.`,
        `Convert each level yourself: join the inner rows with one separator, then the outer list with another.`
      ],
      analogy: `Emptying three labelled boxes into one crate is quick. Finding out afterwards what was in which box is not.`,
      wrongCode: `const board = [["r", "n"], ["p", "p"]];
const rows: string[] = board.toString();`,
      compilerError: `index.ts(2,7): error TS2322: Type 'string' is not assignable to type 'string[]'.`,
      code: `const board: string[][] = [
  ["r", "n", "b"],
  ["p", ".", "p"],
  [".", "q", "."],
];

console.log(board.toString());
console.log(board.map((squares) => squares.join(" ")).join("\\n"));`,
      compilerResult: `No errors.`,
      output: `r,n,b,p,.,p,.,q,.
r n b
p . p
. q .`,
      note: `The two calls to join read from the inside out: first the squares of a row, then the rows of the board.`
    },
    {
      heading: `2.2 Objects turn into [object Object]`,
      level: `beginner`,
      paragraphs: [
        `A plain object has only the inherited toString, which prints the text [object Object]. An array with three objects gives you that text three times. It compiles without a hint, because every object has a toString method.`,
        `Pick the property you want with map before joining. If you need the whole object for debugging, use JSON.stringify or hand the array to console.log directly, which prints the structure.`
      ],
      analogy: `A row of wrapped presents looks the same from outside: paper, paper, paper. If the tag matters, read the tags.`,
      wrongCode: `const moves = [
  { from: "e2", to: "e4" },
  { from: "e7", to: "e5" },
];
console.log("Moves: " + moves);`,
      compilerError: `No compiler error. At runtime:
Moves: [object Object],[object Object]`,
      code: `const moves = [
  { from: "e2", to: "e4" },
  { from: "e7", to: "e5" },
];

console.log("Moves: " + moves.map((move) => \`\${move.from}-\${move.to}\`).join(" "));
console.log("Debug: " + JSON.stringify(moves));`,
      compilerResult: `No errors.`,
      output: `Moves: e2-e4 e7-e5
Debug: [{"from":"e2","to":"e4"},{"from":"e7","to":"e5"}]`,
      note: `typescript-eslint has a rule called no-base-to-string that reports objects without a useful toString in text. It finds this at your desk instead of in the log.`
    }
  ]
};
