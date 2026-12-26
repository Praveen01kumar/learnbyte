import { TypeScriptExercise } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptExercise[] = [
  {
    title: `A shared describe function`,
    task: `Write a function describe that needs a title and pages on its object and returns a sentence. Attach it to two different objects and call it on both, then use call with a third object.`,
    hint: `Declare this: { title: string; pages: number } and nothing else in the parameter list.`,
    solution: `function describe(this: { title: string; pages: number }): string {
  return \`"\${this.title}" has \${this.pages} pages\`;
}

const novel = { title: "Saltmarsh", pages: 312, author: "R. Finn", describe };
const manual = { title: "Boiler B4", pages: 28, describe };

console.log(novel.describe());
console.log(manual.describe());
console.log(describe.call({ title: "Leaflet", pages: 2 }));`,
    expectedOutput: `"Saltmarsh" has 312 pages
"Boiler B4" has 28 pages
"Leaflet" has 2 pages`
  },
  {
    title: `Protect a stopwatch`,
    task: `Create a class LapCounter with a method lap that declares its this. Write a function repeat(times, action) whose callback is declared with this: void, and use it with the counter without losing the object.`,
    hint: `counter.lap cannot be passed directly. Wrap it in an arrow function or bind it.`,
    solution: `class LapCounter {
  laps = 0;
  lap(this: LapCounter): void {
    this.laps += 1;
  }
}

function repeat(times: number, action: (this: void) => void): void {
  for (let index = 0; index < times; index += 1) {
    action();
  }
}

const counter = new LapCounter();
repeat(3, () => counter.lap());
repeat(2, counter.lap.bind(counter));
console.log(counter.laps);`,
    expectedOutput: `5`
  },
  {
    title: `A cached method`,
    task: `Write remember(method) that wraps a method with one string parameter and stores its results per object. Two objects must not share their caches.`,
    hint: `Use a WeakMap with this as the key. The type parameter for this must extend object.`,
    solution: `function remember<This extends object, Result>(method: (this: This, key: string) => Result) {
  const caches = new WeakMap<This, Map<string, Result>>();
  return function (this: This, key: string): Result {
    const cache = caches.get(this) ?? new Map<string, Result>();
    caches.set(this, cache);
    if (!cache.has(key)) {
      cache.set(key, method.call(this, key));
    }
    return cache.get(key) as Result;
  };
}

const translate = remember(function (this: { language: string }, word: string): string {
  console.log("looking up", word, "in", this.language);
  return \`\${word}-\${this.language}\`;
});

const danish = { language: "da", translate };
const polish = { language: "pl", translate };
console.log(danish.translate("sea"), danish.translate("sea"));
console.log(polish.translate("sea"));`,
    expectedOutput: `looking up sea in da
sea-da sea-da
looking up sea in pl
sea-pl`
  },
  {
    title: `Fluent query with inheritance`,
    task: `Build a class Filter with a method where that returns this, and a subclass SortedFilter with orderBy. Chain them in any order and run the result on a list of numbers.`,
    hint: `Keep the predicates in a protected array. The return type of both methods must be this.`,
    solution: `class Filter {
  protected tests: ((value: number) => boolean)[] = [];
  where(test: (value: number) => boolean): this {
    this.tests.push(test);
    return this;
  }
  run(values: number[]): number[] {
    return values.filter((value) => this.tests.every((test) => test(value)));
  }
}

class SortedFilter extends Filter {
  private direction = 1;
  orderBy(order: "up" | "down"): this {
    this.direction = order === "up" ? 1 : -1;
    return this;
  }
  override run(values: number[]): number[] {
    return super.run(values).sort((a, b) => (a - b) * this.direction);
  }
}

const query = new SortedFilter().where((n) => n > 3).orderBy("down").where((n) => n % 2 === 1);
console.log(query.run([1, 9, 4, 5, 3, 7]));`,
    expectedOutput: `[ 9, 7, 5 ]`
  }
];
