import { TypeScriptExercise } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptExercise[] = [
  {
    title: `Make the return type honest`,
    task: `In a loose project someone wrote function lastStop(route: string[]): string { return route[route.length - 1]; } and it is called with an empty route now and then. Rewrite it so that the type tells the truth, and print the last stop for a full route and "no stops" for an empty one.`,
    hint: `at(-1) is declared as returning the element or undefined, so the compiler will help you once the flag is on.`,
    solution: `function lastStop(route: string[]): string | undefined {
  return route.at(-1);
}

console.log(lastStop(["Mill", "Church", "Station"]) ?? "no stops");
console.log(lastStop([]) ?? "no stops");`,
    expectedOutput: `Station
no stops`
  },
  {
    title: `Average without the leak`,
    task: `Given measurements of type { sensor: string; value: number | null }, write average(list) that ignores null values and returns null when none are left. Print both outcomes. Explain to yourself what the loose version, which simply adds everything up, would have returned.`,
    hint: `null counts as 0 in an addition, so the naive version gives a number that is too low and looks normal.`,
    solution: `interface Measurement {
  sensor: string;
  value: number | null;
}

function average(list: Measurement[]): number | null {
  let sum = 0;
  let count = 0;
  for (const { value } of list) {
    if (value !== null) {
      sum += value;
      count += 1;
    }
  }
  return count === 0 ? null : sum / count;
}

console.log(average([{ sensor: "n", value: 10 }, { sensor: "s", value: null }, { sensor: "e", value: 20 }]));
console.log(average([{ sensor: "n", value: null }]));`,
    expectedOutput: `15
null`
  },
  {
    title: `Migration order from an import graph`,
    task: `Write migrationOrder(imports), where imports maps each file to the files it imports. Return the files so that each comes after everything it imports, which is the order for your strict file list. Throw if a file imports one that is not in the map. You may assume that there are no cycles.`,
    hint: `Visit a file by visiting its imports first and then adding the file itself. A Set remembers what is done and keeps insertion order.`,
    solution: `function migrationOrder(imports: Map<string, string[]>): string[] {
  const done = new Set<string>();
  const visit = (file: string): void => {
    if (done.has(file)) return;
    const needed = imports.get(file);
    if (needed === undefined) {
      throw new Error(\`\${file} is missing from the graph\`);
    }
    needed.forEach(visit);
    done.add(file);
  };
  [...imports.keys()].forEach(visit);
  return [...done];
}

const graph = new Map([
  ["page.ts", ["cart.ts", "money.ts"]],
  ["cart.ts", ["money.ts", "item.ts"]],
  ["money.ts", []],
  ["item.ts", []],
]);

console.log(migrationOrder(graph).join(" -> "));
try {
  migrationOrder(new Map([["app.ts", ["ghost.ts"]]]));
} catch (error) {
  console.log(error instanceof Error ? error.message : "failed");
}`,
    expectedOutput: `money.ts -> item.ts -> cart.ts -> page.ts
ghost.ts is missing from the graph`
  }
];
