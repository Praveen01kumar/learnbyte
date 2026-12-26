import { TypeScriptExercise } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptExercise[] = [
  {
    title: `Clean a list of tags`,
    task: `Write cleanTags(text) that takes comma separated text, trims each tag, lowercases it and drops empty ones. Return a string array. Test it with " News , ,LOCAL,sports ".`,
    hint: `split, map, filter, in this order. Ask yourself what type you have after each step.`,
    solution: `function cleanTags(text: string): string[] {
  return text
    .split(",")
    .map((tag) => tag.trim().toLowerCase())
    .filter((tag) => tag !== "");
}

console.log(cleanTags(" News , ,LOCAL,sports ").join("|"));`,
    expectedOutput: `news|local|sports`
  },
  {
    title: `Longest title without surprises`,
    task: `Write longestTitle(titles) for a readonly array. Return undefined for an empty list, and do not change the input.`,
    hint: `reduce without a start value throws on an empty array. Check the length first, or start with undefined.`,
    solution: `function longestTitle(titles: readonly string[]): string | undefined {
  return titles.reduce<string | undefined>(
    (best, title) => (best === undefined || title.length > best.length ? title : best),
    undefined,
  );
}

console.log(longestTitle(["Glow", "Paper Boats", "Signal"]));
console.log(longestTitle([]));`,
    expectedOutput: `Paper Boats
undefined`
  },
  {
    title: `Safe event callback`,
    task: `A counter object has a method press() that raises a count stored on this. Write a function twice(action) that calls a callback two times, and pass the counter to it so that the count ends at 2.`,
    hint: `twice(counter.press) loses the object. Wrap the call.`,
    solution: `const counter = {
  count: 0,
  press(): void {
    this.count += 1;
  },
};

function twice(action: () => void): void {
  action();
  action();
}

twice(() => counter.press());
console.log(counter.count);`,
    expectedOutput: `2`
  },
  {
    title: `A chainable query`,
    task: `Create a class SongQuery with the methods longerThan(seconds) and startingWith(letter), both chainable and both returning a new query, plus titles() that ends the chain. The original query must stay usable.`,
    hint: `Store a readonly array in a private field and create a new SongQuery with the filtered array in each step.`,
    solution: `interface Song {
  title: string;
  seconds: number;
}

class SongQuery {
  constructor(private readonly songs: readonly Song[]) {}

  longerThan(seconds: number): SongQuery {
    return new SongQuery(this.songs.filter((song) => song.seconds > seconds));
  }

  startingWith(letter: string): SongQuery {
    return new SongQuery(this.songs.filter((song) => song.title.startsWith(letter)));
  }

  titles(): string {
    return this.songs.map((song) => song.title).join(", ");
  }
}

const all = new SongQuery([
  { title: "Signal", seconds: 201 },
  { title: "Slow Ferry", seconds: 340 },
  { title: "Glow", seconds: 415 },
]);
console.log(all.longerThan(300).startingWith("S").titles());
console.log(all.titles());`,
    expectedOutput: `Slow Ferry
Signal, Slow Ferry, Glow`
  }
];
