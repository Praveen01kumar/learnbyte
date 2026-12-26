import { TypeScriptExercise } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptExercise[] = [
  {
    title: `Callable counter with a reset`,
    task: `Describe an interface Stamp that can be called with no arguments to get the next number and has a reset method. Write createStamp() that returns one, call it three times, reset it, and print the next number.`,
    hint: `Build the function first, then attach reset with Object.assign. Both close over the same variable.`,
    solution: `interface Stamp {
  (): number;
  reset(): void;
}

function createStamp(): Stamp {
  let current = 0;
  return Object.assign(() => ++current, {
    reset: () => {
      current = 0;
    },
  });
}

const stamp = createStamp();
stamp();
stamp();
console.log(stamp());
stamp.reset();
console.log(stamp());`,
    expectedOutput: `3
1`
  },
  {
    title: `Look up by a key that must exist`,
    task: `Write indexBy(items, key) which turns an array into a Map keyed by one of the item's properties. The key must be checked against the item type, and the values in the map must keep their full type. Use it on a list of plants and print the watering interval of one of them, or "unknown plant".`,
    hint: `You need two type parameters, and the second extends keyof the first.`,
    solution: `function indexBy<T, K extends keyof T>(items: readonly T[], key: K): Map<T[K], T> {
  const index = new Map<T[K], T>();
  for (const item of items) {
    index.set(item[key], item);
  }
  return index;
}

const plants = [
  { name: "fern", waterEveryDays: 3 },
  { name: "cactus", waterEveryDays: 21 },
];

const byName = indexBy(plants, "name");
console.log(byName.get("cactus")?.waterEveryDays ?? "unknown plant");
console.log(byName.get("orchid")?.waterEveryDays ?? "unknown plant");`,
    expectedOutput: `21
unknown plant`
  },
  {
    title: `Exhaustive converter with overloads`,
    task: `Model a duration as either { unit: "minutes"; value: number } or { unit: "hours"; value: number }. Write toMinutes with two overloads: one duration gives a number, an array gives an array of numbers. Handle the units with a switch that fails to compile when a unit is added.`,
    hint: `Put the switch in a small helper that handles a single duration. The overloaded function then only decides between one and many.`,
    solution: `type Duration = { unit: "minutes"; value: number } | { unit: "hours"; value: number };

function single(duration: Duration): number {
  switch (duration.unit) {
    case "minutes":
      return duration.value;
    case "hours":
      return duration.value * 60;
    default: {
      const missing: never = duration;
      return missing;
    }
  }
}

function toMinutes(input: Duration): number;
function toMinutes(input: Duration[]): number[];
function toMinutes(input: Duration | Duration[]): number | number[] {
  return Array.isArray(input) ? input.map(single) : single(input);
}

console.log(toMinutes({ unit: "hours", value: 2 }));
console.log(toMinutes([{ unit: "minutes", value: 45 }, { unit: "hours", value: 1.5 }]));`,
    expectedOutput: `120
[ 45, 90 ]`
  }
];
