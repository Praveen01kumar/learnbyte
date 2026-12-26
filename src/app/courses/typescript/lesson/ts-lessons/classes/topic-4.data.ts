import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `4. Classes versus objects, and what identity means`,
  level: `intermediate`,
  paragraphs: [
    `A class is one thing in your source. Objects are many things in memory, each born when new runs and gone when nothing refers to it any more. The garbage collector does the clearing up, so there is no destructor to write, but anything that keeps a reference, such as a Map or an event listener, keeps the object alive.`,
    `Every object has an identity that has nothing to do with its contents. The === operator compares identity: are these two names for the same object? Two instances with equal fields are still two objects. TypeScript cannot warn you about it, because comparing two values of the same type is perfectly legal.`,
    `Assignment copies the reference, never the object. After const spare = original there is one object with two names, and a change through either name is visible through both. That sentence explains a surprising share of "my data changed by itself" bugs.`
  ],
  analogy: `Two copies of the same novel have equal text, yet writing your name in one leaves the other clean. Two people sharing one copy will find each other's notes in the margin.`,
  wrongCode: `class Playlist {
  constructor(public name: string, readonly songs: string[]) {}
}

const roadTrip = new Playlist("Road trip", ["Low Tide"]);
const party = roadTrip;
party.name = "Party";
party.songs.push("Neon");
console.log(roadTrip.name, roadTrip.songs.length);`,
  compilerError: `No compiler error. At runtime:
Party 2`,
  code: `class Playlist {
  constructor(readonly name: string, readonly songs: readonly string[]) {}

  copyAs(name: string): Playlist {
    return new Playlist(name, [...this.songs]);
  }

  plus(song: string): Playlist {
    return new Playlist(this.name, [...this.songs, song]);
  }
}

const roadTrip = new Playlist("Road trip", ["Low Tide"]);
const party = roadTrip.copyAs("Party").plus("Neon");
console.log(roadTrip.name, roadTrip.songs.length);
console.log(party.name, party.songs.length);
console.log(roadTrip === roadTrip.copyAs("Road trip"));`,
  compilerResult: `No errors.`,
  output: `Road trip 1
Party 2
false`,
  note: `The readonly modifiers turn the accidental edit into a compile error. Methods that return a new object then become the only way to get a changed version.`,
  mistakes: [
    `Looking up an instance with includes or indexOf after rebuilding it from saved data. Those methods compare identity, so the fresh copy is never found.`,
    `Copying an instance with { ...instance } and expecting a working object. Spread copies own fields and leaves the methods behind.`
  ],
  edgeCases: [
    `Using objects as Map keys works by identity as well. If you want lookups by content, use a string or number taken from the object as the key.`
  ],
  subsections: [
    {
      heading: `4.1 When a literal is enough`,
      level: `beginner`,
      paragraphs: [
        `Not every object needs a class. A configuration, an API response or the arguments of a function are only data, and an interface plus a literal describes them with no runtime code. The scale tips when the data comes with rules, when objects change over time, or when you need instanceof.`,
        `A useful habit is to begin with a type and functions. The day three functions all take the same object first and guard the same rule, turn them into a class.`
      ],
      analogy: `For one shopping trip a paper list will do. A warehouse that receives goods every day needs a stock system with rules about who may take what.`,
      wrongCode: `interface SaunaSettings {
  degrees: number;
  minutes: number;
}

const evening = new SaunaSettings();`,
      compilerError: `index.ts(6,21): error TS2693: 'SaunaSettings' only refers to a type, but is being used as a value here.`,
      code: `interface SaunaSettings {
  degrees: number;
  minutes: number;
}

class SaunaSession {
  private remaining: number;

  constructor(private readonly settings: SaunaSettings) {
    this.remaining = settings.minutes;
  }

  pass(minutes: number): string {
    this.remaining = Math.max(this.remaining - minutes, 0);
    return this.remaining === 0 ? "time to cool down" : \`\${this.remaining} min at \${this.settings.degrees}\`;
  }
}

const evening: SaunaSettings = { degrees: 80, minutes: 15 };
const session = new SaunaSession(evening);
console.log(session.pass(10));
console.log(session.pass(10));`,
      compilerResult: `No errors.`,
      output: `5 min at 80
time to cool down`,
      note: `The settings stay plain data and the session, which has a state and a rule, is a class. Most programs contain both kinds.`
    },
    {
      heading: `4.2 Entities and value objects`,
      level: `intermediate`,
      paragraphs: [
        `When you model a domain it helps to sort objects into two groups. An entity is the same thing even when its data changes: a patient stays that patient after moving house. A value object is nothing but its data: any five euro amount equals any other.`,
        `Give entities an id and compare ids. Give value objects an equals method and make them readonly, since changing a value really means using a different value. TypeScript helps in the second case by rejecting assignments to readonly fields.`
      ],
      analogy: `You would notice if someone swapped your neighbour for a lookalike. You would not notice, or care, if someone swapped a coin in your pocket for another of the same kind.`,
      wrongCode: `class Money {
  constructor(readonly cents: number, readonly currency: "EUR" | "SEK") {}
}

const fee = new Money(500, "EUR");
fee.cents = 650;`,
      compilerError: `index.ts(6,5): error TS2540: Cannot assign to 'cents' because it is a read-only property.`,
      code: `class Money {
  constructor(readonly cents: number, readonly currency: "EUR" | "SEK") {}

  equals(other: Money): boolean {
    return this.cents === other.cents && this.currency === other.currency;
  }
}

class Patient {
  constructor(readonly id: string, public address: string) {}

  isSameAs(other: Patient): boolean {
    return this.id === other.id;
  }
}

console.log(new Money(500, "EUR") === new Money(500, "EUR"));
console.log(new Money(500, "EUR").equals(new Money(500, "EUR")));
const before = new Patient("P-7", "Mill Lane 2");
const after = new Patient("P-7", "Harbour Road 9");
console.log(before.isSameAs(after));`,
      compilerResult: `No errors.`,
      output: `false
true
true`,
      note: `Decide for each class which of the two it is. Many confusing equality bugs come from treating an entity as a value or the reverse.`
    }
  ]
};
