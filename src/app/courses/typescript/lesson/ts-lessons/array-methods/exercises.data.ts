import { TypeScriptExercise } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptExercise[] = [
  {
    title: `Names of the cheap ones`,
    task: `Given products with name and price, write cheapNames(products, limit) that returns the names of all products below the limit in alphabetical order. The input must stay unchanged.`,
    hint: `filter and map already create new arrays, so sorting their result is safe.`,
    solution: `interface Product {
  name: string;
  price: number;
}

function cheapNames(products: readonly Product[], limit: number): string[] {
  return products
    .filter((product) => product.price < limit)
    .map((product) => product.name)
    .sort((a, b) => a.localeCompare(b, "en"));
}

console.log(cheapNames([{ name: "twine", price: 3 }, { name: "gloves", price: 8 }, { name: "seed", price: 2 }], 5).join(", "));`,
    expectedOutput: `seed, twine`
  },
  {
    title: `Split a list in two`,
    task: `Write partition(items, test) that returns a tuple: first the elements that pass the test, then the others. Go through the list only once.`,
    hint: `Two arrays and a for...of loop. The return type is [T[], T[]].`,
    solution: `function partition<T>(items: readonly T[], test: (item: T) => boolean): [T[], T[]] {
  const passed: T[] = [];
  const failed: T[] = [];
  for (const item of items) {
    (test(item) ? passed : failed).push(item);
  }
  return [passed, failed];
}

const [ripe, green] = partition([3, 8, 5, 9], (days) => days > 4);
console.log(ripe.join(" "), "|", green.join(" "));`,
    expectedOutput: `8 5 9 | 3`
  },
  {
    title: `Pages of a list`,
    task: `Write chunk(items, size) that cuts a list into parts of at most size elements. Throw a RangeError for sizes below 1.`,
    hint: `Array.from with a length of Math.ceil(items.length / size), and slice in the callback.`,
    solution: `function chunk<T>(items: readonly T[], size: number): T[][] {
  if (!Number.isInteger(size) || size < 1) {
    throw new RangeError(\`Invalid size \${size}\`);
  }
  return Array.from({ length: Math.ceil(items.length / size) }, (_, page) =>
    items.slice(page * size, (page + 1) * size),
  );
}

console.log(JSON.stringify(chunk(["a", "b", "c", "d", "e"], 2)));
console.log(chunk([], 3).length);`,
    expectedOutput: `[["a","b"],["c","d"],["e"]]
0`
  },
  {
    title: `Sort by any property`,
    task: `Write sortedBy(items, key) that returns a sorted copy. Only keys whose values are strings or numbers should be accepted by the compiler.`,
    hint: `Constrain the items: T extends Record<K, string | number>, with K extends PropertyKey as a second parameter.`,
    solution: `function sortedBy<K extends PropertyKey, T extends Record<K, string | number>>(items: readonly T[], key: K): T[] {
  return [...items].sort((a, b) => {
    const left: string | number = a[key];
    const right: string | number = b[key];
    return left < right ? -1 : left > right ? 1 : 0;
  });
}

const tools = [{ name: "rake", age: 4 }, { name: "hoe", age: 9 }, { name: "spade", age: 1 }];
console.log(sortedBy(tools, "age").map((tool) => tool.name).join(" "));
console.log(sortedBy(tools, "name").map((tool) => tool.name).join(" "));`,
    expectedOutput: `spade rake hoe
hoe rake spade`
  }
];
