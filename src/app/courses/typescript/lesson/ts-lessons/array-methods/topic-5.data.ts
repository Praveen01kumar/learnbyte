import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `5. Building and flattening arrays`,
  level: `intermediate`,
  paragraphs: [
    `flatMap is map followed by flattening one level. The callback returns an array for every element, and the results are joined to one list. This makes it a filter and a map in a single step: return an empty array to drop an element, one entry to keep it, several to multiply it.`,
    `For the types this is a gift. As no undefined ever enters the result, no predicate is needed. flat works on arrays that are already nested and takes the depth as an argument.`,
    `concat joins arrays without flattening deeper. Spread does the same, and most teams prefer it because it reads like the result.`
  ],
  analogy: `Every guest brings a bag with nothing, one or five things for the buffet. At the door the bags are emptied onto one table. Nobody puts empty bags on it.`,
  wrongCode: `const crates = [["pear", "plum"], ["fig"]];
const fruits: string[] = crates.map((crate) => crate);`,
  compilerError: `index.ts(2,7): error TS2322: Type 'string[][]' is not assignable to type 'string[]'.
  Type 'string[]' is not assignable to type 'string'.`,
  code: `const lines = ["pear x2", "??", "fig x1", "plum x3"];

const fruits: string[] = lines.flatMap((line) => {
  const match = line.match(/^(\\w+) x(\\d+)$/);
  return match ? Array<string>(Number(match[2])).fill(match[1] ?? "") : [];
});

console.log(fruits.join(" "));
console.log([["pear", "plum"], ["fig"]].flat().length);`,
  compilerResult: `No errors.`,
  output: `pear pear fig plum plum plum
3`,
  note: `When a chain has a filter for undefined directly after a map, try flatMap. The predicate and one pass over the data disappear.`,
  mistakes: [
    `Expecting flat() to remove all levels. It removes one, unless you pass a depth.`,
    `Calling push(otherArray) and getting a nested list. Without spread the whole array becomes one element, and TypeScript complains if the types say otherwise.`
  ],
  edgeCases: [
    `The type of flat is calculated down to the depth you pass as a literal. For recursive data of unknown depth, write a recursive function.`
  ],
  subsections: [
    {
      heading: `5.1 Creating arrays with Array.from`,
      level: `intermediate`,
      paragraphs: [
        `Array.from turns anything iterable, or anything with a length, into an array. Its second argument is a map function. With { length: n } you create n elements and calculate each from its index, and the result type follows from the callback.`,
        `Array(n) alone is less pleasant. It is typed any[] and contains only holes, which map skips. The surprise is a list that stays empty although you mapped over it.`
      ],
      analogy: `You ask the carpenter for "five shelves, each ten centimetres wider than the last". You name the number and the rule, not the shelves.`,
      wrongCode: `const rowLabels = Array(3).map((_, index) => \`row \${index + 1}\`);
console.log(rowLabels);`,
      compilerError: `No compiler error. At runtime:
[ <3 empty items> ]`,
      code: `const rowLabels = Array.from({ length: 3 }, (_, index) => \`row \${index + 1}\`);
const letters = Array.from("hoe");
const unique = Array.from(new Set([4, 4, 8]), (value) => value * 10);

console.log(rowLabels.join(", "));
console.log(letters.length, unique.join(" "));`,
      compilerResult: `No errors.`,
      output: `row 1, row 2, row 3
3 40 80`,
      note: `Array.from({ length: 3 }) without a callback gives real undefined entries, typed as unknown. Pass the callback to get a useful type.`
    },
    {
      heading: `5.2 fill and shared references`,
      level: `intermediate`,
      paragraphs: [
        `fill writes the same value into every slot. With numbers and strings this is harmless. With an object or an array, every slot points to one and the same object, and changing one "row" changes them all.`,
        `The types look right, as string[][] says nothing about whether the rows are separate. Create each row in the callback of Array.from instead.`
      ],
      analogy: `Giving three people a key to one locker is not the same as giving them three lockers. You notice when the first one puts his wet boots in.`,
      wrongCode: `const field: string[][] = Array(2).fill(["-", "-"]);
field[0]![0] = "tomato";
console.log(field.map((row) => row.join(" ")).join(" / "));`,
      compilerError: `No compiler error. At runtime:
tomato - / tomato -`,
      code: `const field = Array.from({ length: 2 }, () => Array<string>(2).fill("-"));
const firstRow = field[0];
if (firstRow) {
  firstRow[0] = "tomato";
}

console.log(field.map((row) => row.join(" ")).join(" / "));`,
      compilerResult: `No errors.`,
      output: `tomato - / - -`,
      note: `The inner fill is fine, since strings cannot be changed. Only the outer level needs a new array for each entry.`
    }
  ]
};
