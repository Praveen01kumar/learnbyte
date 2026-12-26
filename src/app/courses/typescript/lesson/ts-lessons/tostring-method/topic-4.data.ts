import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `4. Information that gets lost`,
  level: `intermediate`,
  paragraphs: [
    `The way from array to text is a one-way street. Types disappear, null disappears, nesting disappears, and a comma inside an element cannot be told from a separator. If someone has to read the data back later, toString is the wrong tool, however tidy the text looks in your first test.`,
    `JSON.stringify keeps the structure: brackets, quotes, null. Its counterpart JSON.parse returns any, so validate the result before you trust it. For human eyes, join after a map. For machines, JSON. For debugging, hand the value to console.log as it is.`
  ],
  analogy: `A smoothie contains everything that was in the fruit bowl. You can taste it, you can count the calories, and you cannot get the banana back.`,
  diagram: `value                     toString()        JSON.stringify()
[1, 2]                    1,2               [1,2]
["1", "2"]                1,2               ["1","2"]
[[1], [2]]                1,2               [[1],[2]]
["1,2"]                   1,2               ["1,2"]
[null, 2]                 ,2                [null,2]`,
  code: `type Cell = number | string | null;

const variants: ReadonlyArray<ReadonlyArray<Cell | Cell[]>> = [[1, 2], ["1", "2"], [[1], [2]], ["1,2"]];

for (const variant of variants) {
  console.log(variant.toString().padEnd(5), JSON.stringify(variant));
}`,
  compilerResult: `No errors.`,
  output: `1,2   [1,2]
1,2   ["1","2"]
1,2   [[1],[2]]
1,2   ["1,2"]`,
  note: `Four different arrays, one text. Keep this table in mind the next time somebody suggests storing a list as list.toString().`,
  mistakes: [
    `Saving an array in localStorage directly. setItem wants a string, and TypeScript rejects the array. Adding toString silences the compiler and loses the data.`,
    `Using toString output as a cache key when elements may contain commas.`
  ],
  edgeCases: [
    `JSON has gaps of its own: undefined becomes null inside arrays, and dates come back as text.`
  ],
  subsections: [
    {
      heading: `4.1 Getting back to an array`,
      level: `beginner`,
      paragraphs: [
        `split(",") turns the text into a string array again. Every element is then a string, whatever it was before. For numbers you have to convert, and TypeScript insists on it, because split returns string[].`,
        `The empty string is a special case. "".split(",") returns an array with one empty element, not an empty array.`
      ],
      analogy: `Cutting a ribbon at the marks gives you pieces again. If the ribbon had no marks at all, you still end up with one piece in your hand.`,
      wrongCode: `const saved = [12, 7, 30].toString();
const restored: number[] = saved.split(",");`,
      compilerError: `index.ts(2,7): error TS2322: Type 'string[]' is not assignable to type 'number[]'.
  Type 'string' is not assignable to type 'number'.`,
      code: `function parseScores(text: string): number[] {
  if (text.trim() === "") {
    return [];
  }
  return text.split(",").map(Number).filter((score) => Number.isFinite(score));
}

const saved = [12, 7, 30].toString();
console.log(parseScores(saved).reduce((sum, score) => sum + score, 0));
console.log(parseScores("").length, "".split(",").length);`,
      compilerResult: `No errors.`,
      output: `49
0 1`,
      note: `Number("") is 0, so a doubled comma in the text would silently add a zero. Drop empty pieces first if the text comes from users.`
    },
    {
      heading: `4.2 Comparing arrays through their text`,
      level: `intermediate`,
      paragraphs: [
        `Two arrays with equal content are not equal with ===. Comparing their toString results is a popular shortcut. It works for numbers and breaks for strings with commas, for null against an empty string, and for nested lists.`,
        `A small generic function is as short and has none of these problems. every and a length check are enough for flat arrays.`
      ],
      analogy: `Two suitcases weigh the same to the gram. That is a hint about the contents, not proof.`,
      wrongCode: `const guestList = ["Kim, Lee", "Ada"];
const otherList = ["Kim", " Lee,Ada"];
console.log(guestList.toString() === otherList.toString());`,
      compilerError: `No compiler error. At runtime:
true`,
      code: `function sameItems<T extends string | number | boolean | null>(
  left: readonly T[],
  right: readonly T[],
): boolean {
  return left.length === right.length && left.every((item, index) => item === right[index]);
}

console.log(sameItems(["Kim, Lee", "Ada"], ["Kim", " Lee,Ada"]));
console.log(sameItems([5, 8], [5, 8]), sameItems([5, 8], [8, 5]));`,
      compilerResult: `No errors.`,
      output: `false
true false`,
      note: `The constraint limits the function to primitives. For arrays of objects === would compare identities, and the function would be lying.`
    }
  ]
};
