import { TypeScriptExercise } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptExercise[] = [
  {
    title: `Count the classes`,
    task: `Write a standard class decorator named tally that counts decorated classes per first letter of their name in a Map. Decorate three empty classes and print the entries.`,
    hint: `context.name is typed as string or undefined for classes, because class expressions can be anonymous.`,
    solution: `const perLetter = new Map<string, number>();

function tally(_value: Function, context: ClassDecoratorContext): void {
  const letter = (context.name ?? "?").charAt(0);
  perLetter.set(letter, (perLetter.get(letter) ?? 0) + 1);
}

@tally
class Maple {}
@tally
class Mahogany {}
@tally
class Birch {}

console.log([...perLetter].map(([letter, count]) => \`\${letter}:\${count}\`).join(" "));
console.log([Maple, Mahogany, Birch].length);`,
    expectedOutput: `M:2 B:1
3`
  },
  {
    title: `Freeze what comes out`,
    task: `Create a replacing decorator named immutable that freezes each instance after its constructor ran, and give the replacement the original name. Show the name, and that a write through Reflect.set fails.`,
    hint: `Extend the class, call super with all arguments, then Object.freeze(this).`,
    solution: `function immutable<T extends new (...args: any[]) => object>(value: T, context: ClassDecoratorContext<T>) {
  const Frozen = class extends value {
    constructor(...args: any[]) {
      super(...args);
      Object.freeze(this);
    }
  };
  Object.defineProperty(Frozen, "name", { value: context.name, configurable: true });
  return Frozen;
}

@immutable
class Coordinates {
  constructor(public lat: number, public lon: number) {}
}

const harbour = new Coordinates(53.5, 9.9);
console.log(Coordinates.name, Reflect.set(harbour, "lat", 0), harbour.lat);`,
    expectedOutput: `Coordinates false 53.5`
  },
  {
    title: `Table names for entities`,
    task: `With the legacy system, write Table(name) that stores a table name for a class, and tableOf(target) that returns it or throws an error naming the class. Print the table of a decorated class and the message for an undecorated one.`,
    hint: `Use a WeakMap with Function as the key type, and constructor.name for the message.`,
    solution: `const tables = new WeakMap<Function, string>();

function Table(name: string) {
  return (constructor: Function): void => {
    tables.set(constructor, name);
  };
}

function tableOf(target: Function): string {
  const table = tables.get(target);
  if (table === undefined) {
    throw new Error(\`\${target.name} has no @Table\`);
  }
  return table;
}

@Table("harvest_log")
class Harvest {}
class Weather {}

console.log(tableOf(Harvest));
try {
  tableOf(Weather);
} catch (error) {
  console.log(error instanceof Error ? error.message : error);
}`,
    expectedOutput: `harvest_log
Weather has no @Table`
  }
];
