import { TypeScriptExercise } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptExercise[] = [
  {
    title: `Unwrap a legacy value`,
    task: `An old module gives you const legacyAge: Number = new Number(41). Produce a primitive, add one, and print the result together with typeof before and after.`,
    hint: `A single valueOf call is enough. Compare what typeof says for both.`,
    solution: `const legacyAge: Number = new Number(41);
const age: number = legacyAge.valueOf();

console.log(typeof legacyAge, typeof age, age + 1);`,
    expectedOutput: `object number 42`
  },
  {
    title: `A comparable temperature`,
    task: `Write a class Temperature with a private Celsius value, valueOf in Celsius and toString with one decimal and the unit. Find the warmest of three with a loop and the > operator, and print it with a template string.`,
    hint: `Start with the first element as the warmest and replace it whenever a warmer one turns up.`,
    solution: `class Temperature {
  constructor(private readonly celsius: number) {}
  valueOf(): number {
    return this.celsius;
  }
  toString(): string {
    return \`\${this.celsius.toFixed(1)} C\`;
  }
}

let warmest = new Temperature(-3.5);
for (const candidate of [new Temperature(18.25), new Temperature(11)]) {
  if (candidate > warmest) {
    warmest = candidate;
  }
}
console.log(\`warmest: \${warmest}\`);`,
    expectedOutput: `warmest: 18.3 C`
  },
  {
    title: `Generic maximum`,
    task: `Write maxOf(items) for any items with a numeric valueOf. Return the item itself, not its number, and undefined for an empty list. Test it with dates and with numbers.`,
    hint: `Constrain the type parameter: T extends { valueOf(): number }.`,
    solution: `function maxOf<T extends { valueOf(): number }>(items: readonly T[]): T | undefined {
  let best: T | undefined;
  for (const item of items) {
    if (best === undefined || item.valueOf() > best.valueOf()) {
      best = item;
    }
  }
  return best;
}

const deadline = maxOf([new Date(Date.UTC(2024, 2, 1)), new Date(Date.UTC(2024, 5, 9))]);
console.log(deadline?.toISOString());
console.log(maxOf([4, 19, 7]), maxOf<number>([]));`,
    expectedOutput: `2024-06-09T00:00:00.000Z
19 undefined`
  },
  {
    title: `Watch the hints`,
    task: `Build an object with Symbol.toPrimitive that records every hint it receives in an array. Trigger the conversion with unary plus, with a template string and with String concatenation, then print the hints.`,
    hint: `Return a number in all three cases. Type the hint as a union of the three possible strings.`,
    solution: `type Hint = "number" | "string" | "default";
const hints: Hint[] = [];

const recorder = {
  [Symbol.toPrimitive](hint: Hint): number {
    hints.push(hint);
    return 1;
  },
};

const results = [+recorder, \`\${recorder}\`, "value " + recorder];
console.log(results.length, hints.join(", "));`,
    expectedOutput: `3 number, string, default`
  }
];
