import { TypeScriptExercise } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptExercise[] = [
  {
    title: `A value after a delay`,
    task: `Write later(ms, value) that returns a promise of the given value after the given time. The type of the result must follow from the argument. Print the upper-case form of a delayed string and a delayed number plus one.`,
    hint: `One type parameter is enough. The executor calls resolve inside setTimeout.`,
    solution: `function later<T>(ms: number, value: T): Promise<T> {
  return new Promise((resolve) => {
    setTimeout(() => resolve(value), ms);
  });
}

console.log((await later(5, "ready")).toUpperCase());
console.log((await later(5, 41)) + 1);`,
    expectedOutput: `READY
42`
  },
  {
    title: `Stop at the first match`,
    task: `Write findAsync(items, test) for an async test. It must return the first matching item or undefined, and it must not test any items after the match. Print which items were tested.`,
    hint: `Promise.all would test everything. A for...of loop with await does not.`,
    solution: `async function findAsync<T>(
  items: readonly T[],
  test: (item: T) => Promise<boolean>,
): Promise<T | undefined> {
  for (const item of items) {
    if (await test(item)) return item;
  }
  return undefined;
}

const tested: string[] = [];
const free = await findAsync(["pitch 1", "pitch 2", "pitch 3"], async (pitch) => {
  tested.push(pitch);
  return pitch.endsWith("2");
});
console.log(free, tested.length);`,
    expectedOutput: `pitch 2 2`
  },
  {
    title: `Named results from a group`,
    task: `Write named(tasks) that takes an object of async functions, runs them side by side and returns an object with the same keys and the finished values. Failing tasks may reject the whole call.`,
    hint: `Awaited<ReturnType<Tasks[K]>> in a mapped type describes the result. Object.fromEntries needs one assertion.`,
    solution: `type Finished<Tasks extends Record<string, () => Promise<unknown>>> = {
  [K in keyof Tasks]: Awaited<ReturnType<Tasks[K]>>;
};

async function named<Tasks extends Record<string, () => Promise<unknown>>>(
  tasks: Tasks,
): Promise<Finished<Tasks>> {
  const pairs = await Promise.all(
    Object.entries(tasks).map(async ([key, run]) => [key, await run()] as const),
  );
  return Object.fromEntries(pairs) as Finished<Tasks>;
}

const gig = await named({
  doors: async () => "19:30",
  tickets: async () => 212,
});
console.log(gig.doors.replace(":", "."), gig.tickets - 12);`,
    expectedOutput: `19.30 200`
  },
  {
    title: `Process in batches`,
    task: `Write batches(items, size) as an async generator that takes any AsyncIterable and yields arrays with up to size elements, including a shorter last one. Test it with seven numbers and a size of three.`,
    hint: `Collect into an array, yield it when it is full, and start a new array. After the loop, yield the rest if there is one.`,
    solution: `async function* batches<T>(items: AsyncIterable<T>, size: number): AsyncGenerator<T[]> {
  let batch: T[] = [];
  for await (const item of items) {
    batch.push(item);
    if (batch.length === size) {
      yield batch;
      batch = [];
    }
  }
  if (batch.length > 0) yield batch;
}

async function* countTo(last: number): AsyncGenerator<number> {
  for (let n = 1; n <= last; n++) yield n;
}

for await (const batch of batches(countTo(7), 3)) console.log(batch.join("+"));`,
    expectedOutput: `1+2+3
4+5+6
7`
  }
];
