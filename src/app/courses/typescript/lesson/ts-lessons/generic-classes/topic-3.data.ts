import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `3. Conditions on what a class accepts`,
  level: `intermediate`,
  paragraphs: [
    `A container that only stores needs no condition. As soon as the class uses the content, for example to find records by id or to compare them, it must require the members it touches. The condition goes in the class head, as in class Repository<Row extends { id: string }>, and applies to every method.`,
    `Compared to a function, there is more at stake. A condition in the class head restricts everyone who wants to create an instance, including those who never call the method that needs it. So put in the head only what the class cannot live without.`,
    `Methods can work with types derived from the parameter as well. Partial<Row> describes a set of changes, Omit<Row, "id"> a record that has not been given an id yet. Users of the class get exact types for their own record without you knowing it.`
  ],
  analogy: `A library accepts any book, as long as it has a barcode. Without one, nothing the library does would work: lending, returning, finding. Requiring a hard cover too would only turn away paperbacks.`,
  wrongCode: `class Repository<Row extends { id: string }> {
  private readonly rows = new Map<string, Row>();
  save(row: Row): void {
    this.rows.set(row.id, row);
  }
}

const boats = new Repository<{ hull: string; berths: number }>();`,
  compilerError: `index.ts(8,30): error TS2344: Type '{ hull: string; berths: number; }' does not satisfy the constraint '{ id: string; }'.
  Property 'id' is missing in type '{ hull: string; berths: number; }' but required in type '{ id: string; }'.`,
  code: `class Repository<Row extends { id: string }> {
  private readonly rows = new Map<string, Row>();

  save(row: Row): void {
    this.rows.set(row.id, row);
  }

  update(id: string, changes: Partial<Row>): Row | undefined {
    const current = this.rows.get(id);
    if (current === undefined) return undefined;
    const updated = { ...current, ...changes, id };
    this.rows.set(id, updated);
    return updated;
  }
}

interface Boat {
  id: string;
  name: string;
  berths: number;
}

const boats = new Repository<Boat>();
boats.save({ id: "b1", name: "Petrel", berths: 4 });
console.log(boats.update("b1", { berths: 6 }));
console.log(boats.update("b7", { name: "Tern" }));`,
  compilerResult: `No errors.`,
  output: `{ id: 'b1', name: 'Petrel', berths: 6 }
undefined`,
  note: `update writes id last. Partial<Row> allows an id among the changes, and without that line a careless call could store a row under the wrong key.`,
  mistakes: [
    `Requiring a base class where an interface or a small object type would do. Callers then have to extend your class to use your container.`,
    `Casting inside the methods because the condition is missing. The cast hides a requirement that should be in the class head.`
  ],
  edgeCases: [
    `The condition is checked when a type argument is chosen, both with new Repository<X>() and in annotations such as let r: Repository<X>.`
  ],
  subsections: [
    {
      heading: `3.1 Ordering without assuming how`,
      level: `intermediate`,
      paragraphs: [
        `Suppose a class must keep its content sorted. You could demand a comparable property. More flexible is a compare function in the constructor. The class then has no condition at all, and callers decide what comes first.`,
        `This is a design choice you will meet often: ask for a property, or ask for a function. The property is convenient when all records have it anyway. The function works for numbers, strings and records from other people's libraries.`
      ],
      analogy: `A race organiser can demand that all runners wear a number on their chest. Or she asks somebody at the finish line to say who came first. The second way works for ducks as well.`,
      wrongCode: `class Leaderboard<Entry> {
  private entries: Entry[] = [];
  add(entry: Entry): void {
    this.entries.push(entry);
    this.entries.sort((a, b) => b - a);
  }
}`,
      compilerError: `index.ts(5,33): error TS2362: The left-hand side of an arithmetic operation must be of type 'any', 'number', 'bigint' or an enum type.
index.ts(5,37): error TS2363: The right-hand side of an arithmetic operation must be of type 'any', 'number', 'bigint' or an enum type.`,
      code: `class Leaderboard<Entry> {
  private entries: Entry[] = [];

  constructor(private readonly compare: (a: Entry, b: Entry) => number) {}

  add(...newcomers: Entry[]): this {
    this.entries = [...this.entries, ...newcomers].sort(this.compare);
    return this;
  }

  top(count: number): Entry[] {
    return this.entries.slice(0, count);
  }
}

const jumps = new Leaderboard<number>((a, b) => b - a).add(6.1, 7.4, 6.8);
const words = new Leaderboard<string>((a, b) => a.localeCompare(b, "en-US")).add("reef", "anchor", "mast");

console.log(jumps.top(2));
console.log(words.top(1));`,
      compilerResult: `No errors.`,
      output: `[ 7.4, 6.8 ]
[ 'anchor' ]`,
      note: `Subtraction on a type parameter fails with TS2362 and TS2363, one for each side, since the compiler cannot assume numbers.`
    },
    {
      heading: `3.2 Methods available only for some type arguments`,
      level: `advanced`,
      paragraphs: [
        `Now and then a method makes sense only for certain contents. A sum exists for numbers, not for strings. You can express that with a this parameter: total(this: Ledger<number>) says that the method may only be called on a ledger of numbers.`,
        `The this parameter is not a real one. It disappears during compilation and callers do not pass it. All it does is to add a check at the call.`
      ],
      analogy: `A multi-tool has a corkscrew. It is part of every copy sold, but trying it on a bottle with a screw cap gets you nowhere, and someone who knows bottles tells you before you start.`,
      wrongCode: `class Ledger<Amount> {
  constructor(private readonly amounts: Amount[]) {}
  total(this: Ledger<number>): number {
    return this.amounts.reduce((sum, amount) => sum + amount, 0);
  }
}

const notes = new Ledger(["paid", "open"]);
notes.total();`,
      compilerError: `index.ts(9,1): error TS2684: The 'this' context of type 'Ledger<string>' is not assignable to method's 'this' of type 'Ledger<number>'.
  Type 'string' is not assignable to type 'number'.`,
      code: `class Ledger<Amount> {
  constructor(private readonly amounts: Amount[]) {}

  total(this: Ledger<number>): number {
    return this.amounts.reduce((sum, amount) => sum + amount, 0);
  }

  last(): Amount | undefined {
    return this.amounts[this.amounts.length - 1];
  }
}

const rent = new Ledger([820, 820, 845]);
const notes = new Ledger(["paid", "open"]);

console.log(rent.total(), rent.last());
console.log(notes.last());`,
      compilerResult: `No errors.`,
      output: `2485 845
open`,
      note: `The editor still suggests total on the ledger of strings. The error only appears when you call it, so describe the restriction in a comment too.`
    }
  ]
};
