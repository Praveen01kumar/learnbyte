import { TypeScriptExercise } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptExercise[] = [
  {
    title: `Three levels, one leaf`,
    task: `Declare a namespace Campus with a child Canteen and a grandchild Menu, using the dotted shorthand. Menu exports a function today(weekday) that returns "soup" for "Mon" and "curry" for every other day. Print the result for two days.`,
    hint: `The header is a single line. Calls from outside need the full path.`,
    solution: `namespace Campus.Canteen.Menu {
  export function today(weekday: string): string {
    return weekday === "Mon" ? "soup" : "curry";
  }
}

console.log(Campus.Canteen.Menu.today("Mon"));
console.log(Campus.Canteen.Menu.today("Wed"));`,
    expectedOutput: `soup
curry`
  },
  {
    title: `Private branch, public answer`,
    task: `Write a namespace Lottery with a private child Numbers that exports a list of winning numbers, and an exported function wins(ticket) on the parent. Show that wins works and that Numbers is not a property of Lottery at runtime.`,
    hint: `Leave export off the child. Object.keys shows what became public.`,
    solution: `namespace Lottery {
  namespace Numbers {
    export const drawn = [4, 17, 29];
  }

  export function wins(ticket: number[]): boolean {
    return ticket.every((value) => Numbers.drawn.includes(value));
  }
}

console.log(Lottery.wins([4, 29]));
console.log(Lottery.wins([4, 30]));
console.log(Object.keys(Lottery));`,
    expectedOutput: `true
false
[ 'wins' ]`
  },
  {
    title: `Fix the hidden global`,
    task: `A namespace Archive has a child called Map with an exported constant floors. The parent needs a function count(words) that counts words with the built-in Map. Make it compile without renaming the child, and print the count for "ink".`,
    hint: `The built-in constructor is still available through globalThis.`,
    solution: `namespace Archive {
  export namespace Map {
    export const floors = 3;
  }

  export function count(words: string[], word: string): number {
    const totals = new globalThis.Map<string, number>();
    for (const item of words) {
      totals.set(item, (totals.get(item) ?? 0) + 1);
    }
    return totals.get(word) ?? 0;
  }
}

console.log(Archive.count(["ink", "seal", "ink"], "ink"));
console.log(Archive.Map.floors);`,
    expectedOutput: `2
3`
  },
  {
    title: `Flatten without breaking the path`,
    task: `Split a tree Garden.Tools.sharpen and Garden.Plants.water into two modules, and offer both under the old path Garden through a third module.`,
    hint: `export * as Tools from "./tools.js" in the middle file, import * as Garden in the entry file.`,
    solution: `// file: tools.ts
export function sharpen(tool: string): string {
  return \`\${tool} is sharp\`;
}
// file: plants.ts
export function water(plant: string, litres: number): string {
  return \`\${plant} got \${litres} l\`;
}
// file: garden.ts
export * as Tools from "./tools.js";
export * as Plants from "./plants.js";
// file: index.ts
import * as Garden from "./garden.js";

console.log(Garden.Tools.sharpen("axe"));
console.log(Garden.Plants.water("fern", 2));`,
    expectedOutput: `axe is sharp
fern got 2 l`
  }
];
