import { TypeScriptExercise } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptExercise[] = [
  {
    title: `Interleave two lists`,
    task: `Write interleave(first, second) that alternates the elements of two arrays of the same type and appends what is left of the longer one. Print the result for two lists of song titles with different lengths.`,
    hint: `One type parameter is enough. Loop up to the greater length and check the index against each array.`,
    solution: `function interleave<Item>(first: readonly Item[], second: readonly Item[]): Item[] {
  const mixed: Item[] = [];
  for (let i = 0; i < Math.max(first.length, second.length); i++) {
    if (i < first.length) mixed.push(first[i]);
    if (i < second.length) mixed.push(second[i]);
  }
  return mixed;
}

console.log(interleave(["Glass", "Overnight", "Tides"], ["Slow Ferry"]).join(", "));`,
    expectedOutput: `Glass, Slow Ferry, Overnight, Tides`
  },
  {
    title: `Find the extreme`,
    task: `Write maxBy(items, score) that returns the element with the highest score, or undefined for an empty list. Elements can be anything, the score is a number. Use it to find the windiest day.`,
    hint: `Keep the best element and its score in two variables, starting with undefined and -Infinity.`,
    solution: `function maxBy<Item>(items: readonly Item[], score: (item: Item) => number): Item | undefined {
  let best: Item | undefined;
  let bestScore = -Infinity;
  for (const item of items) {
    const current = score(item);
    if (current > bestScore) {
      best = item;
      bestScore = current;
    }
  }
  return best;
}

const week = [{ day: "Mon", knots: 9 }, { day: "Tue", knots: 27 }, { day: "Wed", knots: 14 }];
console.log(maxBy(week, (entry) => entry.knots)?.day);
console.log(maxBy([] as number[], (value) => value));`,
    expectedOutput: `Tue
undefined`
  },
  {
    title: `Run once`,
    task: `Write once(work) that takes any function and returns a function with the same signature. The first call runs the original, later calls return the first result again without running it.`,
    hint: `Capture Args and Result. Store the result in an object or a flag plus a variable, because undefined might be a valid result.`,
    solution: `function once<Args extends unknown[], Result>(work: (...args: Args) => Result): (...args: Args) => Result {
  let saved: { result: Result } | undefined;
  return (...args) => {
    saved ??= { result: work(...args) };
    return saved.result;
  };
}

const openDoors = once((hour: number) => {
  console.log("unlocking");
  return \`doors open at \${hour}:00\`;
});

console.log(openDoors(18));
console.log(openDoors(20));`,
    expectedOutput: `unlocking
doors open at 18:00
doors open at 18:00`
  },
  {
    title: `Load a list with limited parallelism`,
    task: `Write mapAsync(items, limit, load) that calls an async loader for every item, never more than limit at a time, and returns the results in the original order. Prove the limit by recording the highest number of loads that were active together.`,
    hint: `Start limit workers. Each takes the next index from a shared counter until none is left, and stores its result at that index.`,
    solution: `async function mapAsync<Item, Result>(
  items: readonly Item[],
  limit: number,
  load: (item: Item) => Promise<Result>,
): Promise<Result[]> {
  const results: Result[] = new Array(items.length);
  let next = 0;
  async function worker(): Promise<void> {
    while (next < items.length) {
      const index = next++;
      results[index] = await load(items[index]);
    }
  }
  await Promise.all(Array.from({ length: limit }, worker));
  return results;
}

let active = 0;
let peak = 0;
const lengths = await mapAsync(["Glass", "Tides", "Overnight", "Ferry"], 2, async (song) => {
  active += 1;
  peak = Math.max(peak, active);
  await Promise.resolve();
  active -= 1;
  return song.length;
});

console.log(lengths, "peak", peak);`,
    expectedOutput: `[ 5, 5, 9, 5 ] peak 2`
  }
];
