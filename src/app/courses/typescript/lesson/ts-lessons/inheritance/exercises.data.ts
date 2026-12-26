import { TypeScriptExercise } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptExercise[] = [
  {
    title: `A discount on top`,
    task: `Create a class Ticket with a base price and a method price(). Derive GroupTicket, which takes the number of people and returns the total for all, minus ten percent from five people upwards. Use super.price() and the override keyword.`,
    hint: `The subclass constructor has to pass the base price to super.`,
    solution: `class Ticket {
  constructor(private readonly basePrice: number) {}

  price(): number {
    return this.basePrice;
  }
}

class GroupTicket extends Ticket {
  constructor(basePrice: number, private readonly people: number) {
    super(basePrice);
  }

  override price(): number {
    const total = super.price() * this.people;
    return this.people >= 5 ? total * 0.9 : total;
  }
}

console.log(new GroupTicket(12, 3).price());
console.log(new GroupTicket(12, 10).price());`,
    expectedOutput: `36
108`
  },
  {
    title: `An abstract exporter`,
    task: `Write an abstract class TableExporter with a public method export(rows) that joins the lines produced by a protected abstract method line(cells). Implement one version for CSV and one for a table with vertical bars.`,
    hint: `The type of rows is string[][]. The base class needs to know nothing about separators.`,
    solution: `abstract class TableExporter {
  export(rows: string[][]): string {
    return rows.map((cells) => this.line(cells)).join("\\n");
  }
  protected abstract line(cells: string[]): string;
}

class CsvExporter extends TableExporter {
  protected override line(cells: string[]): string {
    return cells.join(",");
  }
}

class BarExporter extends TableExporter {
  protected override line(cells: string[]): string {
    return \`| \${cells.join(" | ")} |\`;
  }
}

const rows = [["plant", "cm"], ["fern", "42"]];
console.log(new CsvExporter().export(rows));
console.log(new BarExporter().export(rows));`,
    expectedOutput: `plant,cm
fern,42
| plant | cm |
| fern | 42 |`
  },
  {
    title: `Check the promises of a hierarchy`,
    task: `A storage class promises that load returns the text saved before, or undefined. Write a function keepsPromise(create) that creates a storage object, checks both cases, and returns true or false. Test it with a correct subclass and with one that shortens the text.`,
    hint: `The parameter is a factory of type () => TextStorage, so that every check starts with a new object.`,
    solution: `class TextStorage {
  protected readonly entries = new Map<string, string>();

  save(key: string, text: string): void {
    this.entries.set(key, text);
  }
  load(key: string): string | undefined {
    return this.entries.get(key);
  }
}

class CountingStorage extends TextStorage {
  saves = 0;
  override save(key: string, text: string): void {
    this.saves += 1;
    super.save(key, text);
  }
}

class ShorteningStorage extends TextStorage {
  override save(key: string, text: string): void {
    super.save(key, text.slice(0, 5));
  }
}

function keepsPromise(create: () => TextStorage): boolean {
  const storage = create();
  storage.save("motto", "slow and steady");
  return storage.load("motto") === "slow and steady" && storage.load("missing") === undefined;
}

console.log(keepsPromise(() => new CountingStorage()));
console.log(keepsPromise(() => new ShorteningStorage()));`,
    expectedOutput: `true
false`
  }
];
