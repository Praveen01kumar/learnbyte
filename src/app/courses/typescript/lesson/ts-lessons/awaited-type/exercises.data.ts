import { TypeScriptExercise } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptExercise[] = [
  {
    title: `Name the result`,
    task: `Given an async function loadTrain(number) that returns an object with number, platform and delay, declare the type of the finished object without repeating its fields. Write announce(train) and print the text for one train.`,
    hint: `Three nested pieces: typeof, ReturnType, Awaited.`,
    solution: `async function loadTrain(number: string) {
  return { number, platform: 6, delay: 12 };
}

type Train = Awaited<ReturnType<typeof loadTrain>>;

function announce(train: Train): string {
  return \`\${train.number}, platform \${train.platform}, \${train.delay} min late\`;
}

console.log(announce(await loadTrain("IC 204")));`,
    expectedOutput: `IC 204, platform 6, 12 min late`
  },
  {
    title: `A retry helper`,
    task: `Write retry(times, job) that calls an async job until it succeeds, at most the given number of times, and rethrows the last error. The result type must be the type of the finished value. Test it with a job that fails twice.`,
    hint: `Let T stand for the finished value and give job the type () => Promise<T>.`,
    solution: `async function retry<T>(times: number, job: () => Promise<T>): Promise<T> {
  let lastError: unknown = new Error("no attempts made");
  for (let attempt = 1; attempt <= times; attempt++) {
    try {
      return await job();
    } catch (error) {
      lastError = error;
    }
  }
  throw lastError;
}

let calls = 0;
const reply = await retry(5, async () => {
  calls += 1;
  if (calls < 3) throw new Error("busy");
  return { calls, text: "connected" };
});
console.log(reply.text, reply.calls);`,
    expectedOutput: `connected 3`
  },
  {
    title: `Run tasks in sequence`,
    task: `Write inOrder(tasks) that takes an array of functions, each returning either a value or a promise, runs them one after the other and returns all results. The element type of the result must not contain a promise.`,
    hint: `Let T be the finished value and let a task return T | Promise<T>. The await in the loop takes care of both cases.`,
    solution: `async function inOrder<T>(tasks: (() => T | Promise<T>)[]): Promise<T[]> {
  const results: T[] = [];
  for (const task of tasks) {
    results.push(await task());
  }
  return results;
}

const steps = await inOrder([() => 2, async () => 40, () => Promise.resolve(8)]);
console.log(steps.reduce((sum, step) => sum + step, 0));`,
    expectedOutput: `50`
  }
];
