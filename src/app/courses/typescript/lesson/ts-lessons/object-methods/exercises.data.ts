import { TypeScriptExercise } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptExercise[] = [
  {
    title: `Total a basket`,
    task: `Given an interface Basket with the numeric properties apples, bread and cheese (prices in cents), write total(basket) that sums all values with Object.values. The sum must be calculated on values of type number, not any.`,
    hint: `Object.values on an interface gives any[]. Spread the basket into a fresh object first, then the values are inferred properly.`,
    solution: `interface Basket {
  apples: number;
  bread: number;
  cheese: number;
}

function total(basket: Basket): number {
  const prices: number[] = Object.values({ ...basket });
  return prices.reduce((sum, price) => sum + price, 0);
}

console.log(total({ apples: 240, bread: 310, cheese: 695 }));`,
    expectedOutput: `1245`
  },
  {
    title: `Swap keys and values`,
    task: `Write invert(record) that turns a Record<string, string> into one with keys and values exchanged. If two keys have the same value, throw an error that names the value.`,
    hint: `Collect the result in a null-prototype object or a Map, and check with hasOwn before you write.`,
    solution: `function invert(record: Record<string, string>): Record<string, string> {
  const result: Record<string, string> = {};
  for (const [key, value] of Object.entries(record)) {
    if (Object.hasOwn(result, value)) throw new Error(\`"\${value}" occurs twice\`);
    result[value] = key;
  }
  return result;
}

console.log(invert({ BRU: "Brussels", OSL: "Oslo" }));
try {
  invert({ LHR: "London", LGW: "London" });
} catch (error) {
  console.log(error instanceof Error ? error.message : "failed");
}`,
    expectedOutput: `{ Brussels: 'BRU', Oslo: 'OSL' }
"London" occurs twice`
  },
  {
    title: `Remove empty fields`,
    task: `Write compact(value) that returns a copy without properties whose value is undefined or null, while 0, false and "" are kept. The return type should be Partial of the input type.`,
    hint: `Filter the entries and rebuild the object. One assertion or an annotated return is enough, because fromEntries does not know the keys.`,
    solution: `function compact<T extends object>(value: T): Partial<T> {
  const kept = Object.entries(value).filter(([, item]) => item !== undefined && item !== null);
  return Object.fromEntries(kept) as Partial<T>;
}

const profile = { name: "Tariq", age: 0, phone: undefined, city: null, active: false };
const slim = compact(profile);
console.log(slim);
console.log(slim.name?.length, Object.keys(profile).length);`,
    expectedOutput: `{ name: 'Tariq', age: 0, active: false }
5 5`
  },
  {
    title: `Pick with checked keys`,
    task: `Write pickKeys(source, keys) that returns a new object with only the given keys. Misspelled keys must be compile errors, and the result type must contain exactly the chosen properties.`,
    hint: `You need two type parameters, one for the object and one for the keys. The return type is Pick<T, Key>.`,
    solution: `function pickKeys<T extends object, Key extends keyof T>(source: T, keys: Key[]): Pick<T, Key> {
  return Object.fromEntries(keys.map((key) => [key, source[key]])) as Pick<T, Key>;
}

const member = { id: 81, email: "lena@example.com", city: "Graz", points: 340 };
const card = pickKeys(member, ["id", "points"]);
console.log(card, card.points + 10);
console.log(Object.hasOwn(card, "email"));`,
    expectedOutput: `{ id: 81, points: 340 } 350
false`
  }
];
