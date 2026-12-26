import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `2. Spreading an array into a call`,
  level: `intermediate`,
  paragraphs: [
    `The same three dots work in the other direction. In a call, ...list takes an array apart and passes its elements one after another. Rest collects, spread distributes.`,
    `TypeScript checks whether the number of elements can be right. For a function with a rest parameter any array will do. For a function with a fixed number of parameters it will not, because an array type says nothing about its length. Then you see TS2556, which many people search for in their first month: a spread argument must either have a tuple type or be passed to a rest parameter.`,
    `The message names both solutions. Either the function takes a rest parameter, or you give the array a type with a fixed length.`
  ],
  analogy: `Tipping a bag of screws into a tin always works. Tipping it onto a board with exactly two holes works only if you know that there are exactly two in the bag.`,
  wrongCode: `function boardingPass(name: string, seat: string): string {
  return \`\${name} in \${seat}\`;
}

const passenger = ["Ezra", "14C"];
boardingPass(...passenger);`,
  compilerError: `index.ts(6,14): error TS2556: A spread argument must either have a tuple type or be passed to a rest parameter.`,
  code: `function boardingPass(name: string, seat: string): string {
  return \`\${name} in \${seat}\`;
}

const passenger: [name: string, seat: string] = ["Ezra", "14C"];
console.log(boardingPass(...passenger));

const standby = ["Mina", "2A"] as const;
console.log(boardingPass(...standby));

const group: [string, string][] = [["Paul", "2B"], ["Ruth", "2C"]];
for (const entry of group) {
  console.log(boardingPass(...entry));
}`,
  compilerResult: `No errors.`,
  output: `Ezra in 14C
Mina in 2A
Paul in 2B
Ruth in 2C`,
  note: `as const is the quickest cure when the values are written in the code. For values from elsewhere, annotate with a tuple type and check the length before.`,
  mistakes: [
    `Silencing TS2556 with an assertion to a tuple although the array came from user input. The length is then a guess.`,
    `Spreading an object into a call, as in book(...options). Objects are not iterable. You want to pass the object itself.`
  ],
  edgeCases: [
    `The engine puts spread arguments on the call stack. With a very large array, Math.max(...values) ends in a RangeError, Maximum call stack size exceeded. Use reduce or a loop for data of unknown size.`
  ],
  subsections: [
    {
      heading: `2.1 Mixing spread and single values`,
      level: `beginner`,
      paragraphs: [
        `Spread may appear anywhere in the argument list and more than once. Before, after and between normal arguments, everything is flattened in order. For functions with a rest parameter that is handy for adding a default entry or for joining two lists.`,
        `The compiler checks the element type of each spread array as if you had written its elements by hand.`
      ],
      analogy: `When you load the van, the chairs come in stacks and the piano comes alone. At the other end it is simply a list of furniture.`,
      wrongCode: `function playlist(name: string, ...minutes: number[]): string {
  return \`\${name}: \${minutes.length} tracks\`;
}

const sideA = [3, 4, 5];
const bonus = ["6"];
playlist("Tides", ...sideA, 2, ...bonus);`,
      compilerError: `index.ts(7,32): error TS2345: Argument of type 'string' is not assignable to parameter of type 'number'.`,
      code: `function playlist(name: string, ...minutes: number[]): string {
  const total = minutes.reduce((sum, length) => sum + length, 0);
  return \`\${name}: \${minutes.length} tracks, \${total} min\`;
}

const sideA = [3, 4, 5];
const sideB = [7, 2];
console.log(playlist("Tides", ...sideA));
console.log(playlist("Tides deluxe", ...sideA, 6, ...sideB));`,
      compilerResult: `No errors.`,
      output: `Tides: 3 tracks, 12 min
Tides deluxe: 6 tracks, 27 min`,
      note: `Sets and other iterables can be spread too, so playlist("x", ...new Set(sideA)) removes duplicates on the way.`
    },
    {
      heading: `2.2 The empty list problem with Math.max`,
      level: `intermediate`,
      paragraphs: [
        `Built-in functions with rest parameters accept zero arguments, since the types allow it. Math.max() without arguments returns minus infinity. It is mathematically reasonable and looks terrible on a dashboard.`,
        `The types are no help here, since number is a correct description of -Infinity. Handle the empty list yourself, where you can still say something useful.`
      ],
      analogy: `Asking for the tallest person in an empty room gets you no answer from a sensible person, and a strange one from a very consistent machine.`,
      wrongCode: `const scores: number[] = [];
console.log(\`Best score today: \${Math.max(...scores)}\`);`,
      compilerError: `No compiler error. At runtime:
Best score today: -Infinity`,
      code: `function bestOf(...scores: number[]): number | undefined {
  return scores.length === 0 ? undefined : Math.max(...scores);
}

function headline(scores: readonly number[]): string {
  const best = bestOf(...scores);
  return best === undefined ? "No games played yet" : \`Best score today: \${best}\`;
}

console.log(headline([]));
console.log(headline([310, 455, 290]));`,
      compilerResult: `No errors.`,
      output: `No games played yet
Best score today: 455`,
      note: `Math.min() gives plus infinity for the same reason. Both values turn into null when you send them through JSON.stringify.`
    }
  ]
};
