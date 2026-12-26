import { TypeScriptExercise } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptExercise[] = [
  {
    title: `A score with an honest return type`,
    task: `Write a class DartsGame with a method throwDart(points) that adds the points and a method best() that returns the highest single throw, or undefined if nobody has thrown yet. Print best before and after three throws.`,
    hint: `Math.max without arguments gives -Infinity. Handle the empty list before calling it.`,
    solution: `class DartsGame {
  private throws: number[] = [];

  throwDart(points: number): void {
    this.throws.push(points);
  }

  best(): number | undefined {
    return this.throws.length === 0 ? undefined : Math.max(...this.throws);
  }
}

const game = new DartsGame();
console.log(game.best());
for (const points of [20, 57, 5]) {
  game.throwDart(points);
}
console.log(game.best());`,
    expectedOutput: `undefined
57`
  },
  {
    title: `A chain that survives extension`,
    task: `Create a class ShoppingList with an add method that can be chained, and a subclass BudgetList with a method limit(euros) that can be chained as well. Call add, limit and add in one chain and print the result.`,
    hint: `Both methods should have the return type this.`,
    solution: `class ShoppingList {
  protected entries: string[] = [];

  add(entry: string): this {
    this.entries.push(entry);
    return this;
  }

  print(): string {
    return this.entries.join(", ");
  }
}

class BudgetList extends ShoppingList {
  private maximum = Infinity;

  limit(euros: number): this {
    this.maximum = euros;
    return this;
  }

  summary(): string {
    return \`\${this.print()} (max \${this.maximum} euro)\`;
  }
}

console.log(new BudgetList().add("candles").limit(25).add("rice").summary());`,
    expectedOutput: `candles, rice (max 25 euro)`
  },
  {
    title: `Overloads for a lookup`,
    task: `Write a class PhoneBook whose find method returns string | undefined for a name, and a string array of names for a regular expression. Callers should get the exact type without a check.`,
    hint: `Two signatures, one with string and one with RegExp, and an implementation that tells them apart with typeof.`,
    solution: `class PhoneBook {
  private readonly numbers = new Map([
    ["Agnes", "555-0101"],
    ["Agata", "555-0102"],
    ["Bruno", "555-0103"],
  ]);

  find(name: string): string | undefined;
  find(pattern: RegExp): string[];
  find(query: string | RegExp): string | undefined | string[] {
    if (typeof query === "string") {
      return this.numbers.get(query);
    }
    return [...this.numbers.keys()].filter((name) => query.test(name));
  }
}

const phoneBook = new PhoneBook();
console.log(phoneBook.find("Bruno")?.endsWith("03"));
console.log(phoneBook.find(/^Ag/).length);`,
    expectedOutput: `true
2`
  },
  {
    title: `Wrap a method without repeating its types`,
    task: `Write a function logged that takes a SeatWarmer object and returns a function with the same parameters and result as its heat method, which also counts the calls. Derive all types from the class.`,
    hint: `Parameters<SeatWarmer["heat"]> works as the type of a rest parameter.`,
    solution: `class SeatWarmer {
  heat(level: 1 | 2 | 3, minutes: number): string {
    return \`level \${level} for \${minutes} min\`;
  }
}

type Heat = SeatWarmer["heat"];

function logged(warmer: SeatWarmer): { heat: (...args: Parameters<Heat>) => ReturnType<Heat>; calls: () => number } {
  let count = 0;
  return {
    heat: (...args) => {
      count += 1;
      return warmer.heat(...args);
    },
    calls: () => count,
  };
}

const wrapped = logged(new SeatWarmer());
console.log(wrapped.heat(2, 15));
console.log(wrapped.heat(1, 5));
console.log(wrapped.calls());`,
    expectedOutput: `level 2 for 15 min
level 1 for 5 min
2`
  }
];
