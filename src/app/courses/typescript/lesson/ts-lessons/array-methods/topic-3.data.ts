import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `3. Combining elements with reduce`,
  level: `intermediate`,
  paragraphs: [
    `reduce walks through the array and carries a value along. The callback receives that value, called the accumulator, and the current element, and returns the next accumulator. At the end you hold one result. It can be a number, an object, a Map or another array.`,
    `The type of the accumulator comes from the initial value. Start with 0 and it is number. Start with {} and it is the empty object type, on which nothing can be stored. Then you state the type yourself, as in reduce<Record<string, number>>(...).`,
    `Without an initial value, the first element serves as the start. That works only if result and element have the same type, and an empty array makes the call throw.`
  ],
  analogy: `You walk through the orchard with one basket. At each tree you add apples and go on. What you hold at the gate depends on the trees and on whether the basket was empty when you set off.`,
  wrongCode: `const sales = [{ product: "eggs", euros: 12 }, { product: "milk", euros: 7 }];

const byProduct = sales.reduce((totals, sale) => {
  totals[sale.product] = sale.euros;
  return totals;
}, {});`,
  compilerError: `index.ts(4,3): error TS7053: Element implicitly has an 'any' type because expression of type 'string' can't be used to index type '{}'.
  No index signature with a parameter of type 'string' was found on type '{}'.`,
  code: `const sales = [
  { product: "eggs", euros: 12 },
  { product: "milk", euros: 7 },
  { product: "eggs", euros: 8 },
];

const byProduct = sales.reduce<Record<string, number>>((totals, sale) => {
  totals[sale.product] = (totals[sale.product] ?? 0) + sale.euros;
  return totals;
}, {});

console.log(byProduct);
console.log(sales.reduce((sum, sale) => sum + sale.euros, 0));`,
  compilerResult: `No errors.`,
  output: `{ eggs: 20, milk: 7 }
27`,
  note: `Changing the accumulator is fine here, as the empty object was created for this call and nobody else holds it.`,
  mistakes: [
    `Forgetting to return the accumulator. With a declared type the compiler reports it, without one you may end up with undefined.`,
    `Spreading the accumulator in every step. With n elements that copies up to n times and turns a fast loop into a slow one.`
  ],
  edgeCases: [
    `reduceRight does the same from the end. It is useful for composing functions and for hardly anything else.`
  ],
  subsections: [
    {
      heading: `3.1 Empty arrays and the initial value`,
      level: `beginner`,
      paragraphs: [
        `Without a start value and without elements there is nothing to return, and the engine throws "Reduce of empty array with no initial value". The compiler cannot see it, because the length of an array is not part of its type.`,
        `Always give an initial value for sums. For a maximum, where no neutral start exists, return undefined for the empty case.`
      ],
      analogy: `"Who is the tallest in this room?" has no answer if the room is empty. Better to say so than to point at a chair.`,
      wrongCode: `const temperatures: number[] = [];
console.log(temperatures.reduce((highest, value) => Math.max(highest, value)));`,
      compilerError: `No compiler error. At runtime:
TypeError: Reduce of empty array with no initial value`,
      code: `function highest(values: readonly number[]): number | undefined {
  return values.reduce<number | undefined>(
    (best, value) => (best === undefined || value > best ? value : best),
    undefined,
  );
}

console.log(highest([14, 21, 19]));
console.log(highest([]));`,
      compilerResult: `No errors.`,
      output: `21
undefined`,
      note: `Math.max(...values) is shorter and fine for small lists. With very long arrays, spreading into arguments can exceed the limit of the call stack.`
    },
    {
      heading: `3.2 Grouping into a Map`,
      level: `intermediate`,
      paragraphs: [
        `Grouping is the most frequent use of reduce with a complex result. A generic function takes the list and a function that yields the key. Its types follow from the call: if the key function returns "root" | "leaf", the Map has exactly these key types.`,
        `A loop is often easier to read than reduce here, and it is no worse. The site's compiler does not know Object.groupBy. Its typings came with TypeScript 5.4, so consider it course knowledge only.`
      ],
      analogy: `At the post office, letters go into pigeonholes. The clerk needs a rule for the hole, and an empty hole is set up when the first letter for it arrives.`,
      wrongCode: `const beds = new Map<string, string[]>();
beds.get("north").push("carrot");`,
      compilerError: `index.ts(2,1): error TS2532: Object is possibly 'undefined'.`,
      code: `function groupBy<T, K>(items: readonly T[], keyOf: (item: T) => K): Map<K, T[]> {
  const groups = new Map<K, T[]>();
  for (const item of items) {
    const key = keyOf(item);
    const group = groups.get(key);
    if (group === undefined) {
      groups.set(key, [item]);
    } else {
      group.push(item);
    }
  }
  return groups;
}

const beds = groupBy(["carrot", "kale", "chard", "cress"], (plant) => plant.length);
beds.forEach((plants, length) => console.log(length, plants.join(" ")));`,
      compilerResult: `No errors.`,
      output: `6 carrot
4 kale
5 chard cress`,
      note: `A Map keeps the order of insertion and accepts keys of any type. An object turns number keys into text and sorts them.`
    }
  ]
};
