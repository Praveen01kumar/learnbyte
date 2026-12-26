import { TypeScriptExercise } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptExercise[] = [
  {
    title: `A first mixin`,
    task: `Write a mixin Archivable that adds a boolean archived, starting at false, and a method toggleArchive() returning the new value. Apply it to a class Memo that has a text, and print the text and the result of two toggles.`,
    hint: `The constraint is Constructor without a type argument, since you need nothing from the base.`,
    solution: `type Constructor<T = object> = new (...args: any[]) => T;

function Archivable<Base extends Constructor>(BaseClass: Base) {
  return class extends BaseClass {
    archived = false;
    toggleArchive(): boolean {
      this.archived = !this.archived;
      return this.archived;
    }
  };
}

class Memo {
  constructor(readonly text: string) {}
}

class ArchivableMemo extends Archivable(Memo) {}
const memo = new ArchivableMemo("Order toner");
console.log(memo.text, memo.toggleArchive(), memo.toggleArchive());`,
    expectedOutput: `Order toner true false`
  },
  {
    title: `Demand something from the base`,
    task: `Write a mixin Comparable for classes with a method value() returning a number. It adds isAbove(other), where other is anything with a value() method. Apply it to a Thermostat and a Scale and compare one with the other.`,
    hint: `Use one interface both for the constraint and for the parameter of isAbove.`,
    solution: `type Constructor<T = object> = new (...args: any[]) => T;
interface HasValue {
  value(): number;
}

function Comparable<Base extends Constructor<HasValue>>(BaseClass: Base) {
  return class extends BaseClass {
    isAbove(other: HasValue): boolean {
      return this.value() > other.value();
    }
  };
}

class Thermostat extends Comparable(
  class {
    value(): number {
      return 21;
    }
  },
) {}

class Scale extends Comparable(
  class {
    constructor(private readonly kilos: number) {}
    value(): number {
      return this.kilos;
    }
  },
) {}

console.log(new Scale(80).isAbove(new Thermostat()));
console.log(new Thermostat().isAbove(new Scale(80)));`,
    expectedOutput: `true
false`
  },
  {
    title: `Cache with a time limit you control`,
    task: `Write a configured mixin Expiring(maxReads) for classes with a method load(): string. It caches the loaded text and calls super.load() again after the text was read maxReads times. Prove it with a base class that numbers its loads.`,
    hint: `Keep the cached text and the number of reads in two hash fields and override load.`,
    solution: `type Constructor<T = object> = new (...args: any[]) => T;
interface Loads {
  load(): string;
}

const Expiring = (maxReads: number) =>
  <Base extends Constructor<Loads>>(BaseClass: Base) =>
    class extends BaseClass {
      #text: string | undefined;
      #reads = 0;
      load(): string {
        if (this.#text === undefined || this.#reads >= maxReads) {
          this.#text = super.load();
          this.#reads = 0;
        }
        this.#reads += 1;
        return this.#text;
      }
    };

class WeatherText {
  private loads = 0;
  load(): string {
    this.loads += 1;
    return \`forecast #\${this.loads}\`;
  }
}

class CachedWeather extends Expiring(2)(WeatherText) {}
const weather = new CachedWeather();
console.log([weather.load(), weather.load(), weather.load()].join(", "));`,
    expectedOutput: `forecast #1, forecast #1, forecast #2`
  }
];
