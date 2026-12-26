import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `4. Rearranging: sort, splice and reverse`,
  level: `intermediate`,
  paragraphs: [
    `This group works in place. push, pop, shift, unshift, splice, sort, reverse, fill and copyWithin change the array itself, and everyone who holds a reference to it sees the change. In state management or shared data this causes the kind of bug where a list is suddenly in a different order on another page.`,
    `Two habits prevent it. Declare parameters as readonly T[], so that these methods are not even offered. And copy first with spread or slice when you want a changed version.`,
    `ES2023 adds copying relatives: toSorted, toReversed, toSpliced and with. Node 20 has them, the declarations came with TypeScript 5.2. For this site, spread plus sort does the same.`
  ],
  analogy: `Rearranging furniture in a shared flat affects everyone who lives there. Moving little paper cut-outs on a floor plan affects nobody, until you all agree.`,
  wrongCode: `function shortestQueue(queues: readonly number[]): number | undefined {
  return queues.sort((a, b) => a - b)[0];
}`,
  compilerError: `index.ts(2,17): error TS2339: Property 'sort' does not exist on type 'readonly number[]'.
index.ts(2,23): error TS7006: Parameter 'a' implicitly has an 'any' type.
index.ts(2,26): error TS7006: Parameter 'b' implicitly has an 'any' type.`,
  code: `function shortestQueue(queues: readonly number[]): number | undefined {
  return [...queues].sort((a, b) => a - b)[0];
}

const checkouts = [7, 2, 10];
console.log(shortestQueue(checkouts));
console.log(checkouts.join(" "));

const alias = checkouts;
alias.reverse();
console.log(checkouts.join(" "));`,
  compilerResult: `No errors.`,
  output: `2
7 2 10
10 2 7`,
  note: `The last line shows the shared reference: alias was reversed, and checkouts prints in the new order, because both names mean one array.`,
  mistakes: [
    `Declaring an array with const and believing it to be protected. const fixes the variable, not the contents.`,
    `Removing elements with splice while looping forwards over the same array. The next element moves into the gap and is skipped. Use filter.`
  ],
  edgeCases: [
    `shift and unshift move all remaining elements and are slow on long arrays. Queues with many entries need another structure.`
  ],
  subsections: [
    {
      heading: `4.1 Writing comparison functions`,
      level: `intermediate`,
      paragraphs: [
        `sort expects a function that returns a negative number, zero or a positive number. Returning a boolean is a widespread mistake, and TypeScript catches it. For numbers subtract, for text use localeCompare, and for several criteria join the comparisons with ||, because zero is falsy.`,
        `Since ES2019 the sort is stable: elements that compare as equal keep their order. You can rely on it when sorting twice.`
      ],
      analogy: `A judge who only says "yes" or "no" cannot rank three jumpers. She has to say who was ahead, or that it was a draw.`,
      wrongCode: `const cheeses = [{ name: "Brie", weeks: 5 }, { name: "Gouda", weeks: 18 }];
cheeses.sort((a, b) => a.weeks > b.weeks);`,
      compilerError: `index.ts(2,14): error TS2345: Argument of type '(a: { name: string; weeks: number; }, b: { name: string; weeks: number; }) => boolean' is not assignable to parameter of type '(a: { name: string; weeks: number; }, b: { name: string; weeks: number; }) => number'.
  Type 'boolean' is not assignable to type 'number'.`,
      code: `interface Cheese {
  name: string;
  weeks: number;
}

const cheeses: Cheese[] = [
  { name: "Gouda", weeks: 18 },
  { name: "Époisses", weeks: 6 },
  { name: "Feta", weeks: 6 },
];

const byAgeThenName = (a: Cheese, b: Cheese): number =>
  a.weeks - b.weeks || a.name.localeCompare(b.name, "en");

console.log([...cheeses].sort(byAgeThenName).map((cheese) => cheese.name).join(", "));
console.log(cheeses.map((cheese) => cheese.name).sort().join(", "));`,
      compilerResult: `No errors.`,
      output: `Époisses, Feta, Gouda
Feta, Gouda, Époisses`,
      note: `The second line sorts without a comparison function. The accented capital lands at the end, because its character code is higher than all plain letters.`
    },
    {
      heading: `4.2 slice and splice`,
      level: `beginner`,
      paragraphs: [
        `The names differ by one letter and the methods have nothing in common. slice(start, end) copies a part and leaves the original alone. splice(start, count, ...items) cuts out of the original, inserts new elements, and returns what was removed.`,
        `For removing or inserting without side effects, combine slices or use filter with the index.`
      ],
      analogy: `Cutting a picture out of a magazine and photographing it both give you the picture. Afterwards only one of the magazines has a hole.`,
      wrongCode: `const route: readonly string[] = ["mill", "bridge", "chapel"];
route.splice(1, 1);`,
      compilerError: `index.ts(2,7): error TS2551: Property 'splice' does not exist on type 'readonly string[]'. Did you mean 'slice'?`,
      code: `function insertAt<T>(items: readonly T[], position: number, item: T): T[] {
  return [...items.slice(0, position), item, ...items.slice(position)];
}

const route: readonly string[] = ["mill", "bridge", "chapel"];
console.log(insertAt(route, 1, "well").join(" > "));
console.log(route.filter((_, index) => index !== 1).join(" > "));

const working = [...route];
const removed = working.splice(0, 2, "tower");
console.log(removed.join(","), "|", working.join(","));`,
      compilerResult: `No errors.`,
      output: `mill > well > bridge > chapel
mill > chapel
mill,bridge | tower,chapel`,
      note: `Negative positions count from the end in both methods. slice(-2) gives the last two elements.`
    }
  ]
};
