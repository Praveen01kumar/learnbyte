import { TypeScriptExercise } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptExercise[] = [
  {
    title: `Name an anonymous result`,
    task: `Write a function analyse(text) without a return annotation that returns the number of words and the longest word. Derive a type for the result and write a second function that formats it.`,
    hint: `type Analysis = ReturnType<typeof analyse>. Use the alias for the parameter of the formatter.`,
    solution: `function analyse(text: string) {
  const words = text.split(/\\s+/);
  const longest = words.reduce((best, word) => (word.length > best.length ? word : best), "");
  return { words: words.length, longest };
}

type Analysis = ReturnType<typeof analyse>;

const format = ({ words, longest }: Analysis): string => \`\${words} words, longest "\${longest}"\`;
console.log(format(analyse("the ferry leaves before breakfast")));`,
    expectedOutput: `5 words, longest "breakfast"`
  },
  {
    title: `Unwrap an async list`,
    task: `An async function loadBerths returns an array of objects with a number and a free flag. Derive the type of a single berth and write a function that lists the numbers of the free ones.`,
    hint: `Awaited, then ReturnType, then the index [number].`,
    solution: `async function loadBerths(pier: string) {
  return [
    { id: \`\${pier}1\`, free: false },
    { id: \`\${pier}2\`, free: true },
    { id: \`\${pier}3\`, free: true },
  ];
}

type Berth = Awaited<ReturnType<typeof loadBerths>>[number];

const freeIds = (berths: Berth[]): string[] => berths.filter((berth) => berth.free).map(({ id }) => id);
console.log(freeIds(await loadBerths("C")));`,
    expectedOutput: `[ 'C2', 'C3' ]`
  },
  {
    title: `Retry with the right types`,
    task: `Write retry(times, fn) that returns a function with the same arguments and the same result as fn, trying again when it throws. Use it on a function that fails twice.`,
    hint: `Type parameters A extends unknown[] and R avoid a conditional type in the body.`,
    solution: `function retry<A extends unknown[], R>(times: number, fn: (...args: A) => R) {
  return (...args: A): R => {
    for (let attempt = 1; attempt < times; attempt += 1) {
      try {
        return fn(...args);
      } catch {
        console.log("attempt", attempt, "failed");
      }
    }
    return fn(...args);
  };
}

let calls = 0;
const dial = retry(3, (number: string) => {
  calls += 1;
  if (calls < 3) throw new Error("busy");
  return { number, connected: true };
});

type Connection = ReturnType<typeof dial>;
const connection: Connection = dial("555-0177");
console.log(connection);`,
    expectedOutput: `attempt 1 failed
attempt 2 failed
{ number: '555-0177', connected: true }`
  },
  {
    title: `Combine several stores`,
    task: `Given an object of functions that each create an initial state, write a type CombinedState and a function initAll that returns all states under their names. Change one value in the result and print it.`,
    hint: `A mapped type over the keys with ReturnType<T[K]> as the value type. Object.fromEntries needs one assertion.`,
    solution: `const creators = {
  player: () => ({ track: "Intro", playing: false }),
  volume: () => 0.5,
  queue: () => [] as string[],
};

type CombinedState<T extends Record<string, () => unknown>> = { [K in keyof T]: ReturnType<T[K]> };

function initAll<T extends Record<string, () => unknown>>(parts: T): CombinedState<T> {
  return Object.fromEntries(
    Object.entries(parts).map(([name, create]) => [name, create()]),
  ) as CombinedState<T>;
}

const state = initAll(creators);
state.queue.push("Second Song");
state.volume += 0.25;
console.log(state);`,
    expectedOutput: `{
  player: { track: 'Intro', playing: false },
  volume: 0.75,
  queue: [ 'Second Song' ]
}`
  }
];
