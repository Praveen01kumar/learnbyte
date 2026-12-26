import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `1. A container that remembers its type`,
  level: `beginner`,
  paragraphs: [
    `Put the type parameter after the class name. It is then in scope for all instance members: field types, constructor parameters, method parameters, return types and getters. Every one of them refers to the same type, and that is what turns a pile of methods into a consistent container.`,
    `When you write new Waitlist<Guest>(), you choose the argument for this object. The compiler treats the resulting type as if you had written out the class with Guest in every spot. A second object with another argument is a separate type.`,
    `The class body itself is compiled once. In the JavaScript, a waitlist for guests and a waitlist for bicycles are instances of the same class, and instanceof cannot tell them apart.`
  ],
  analogy: `A row of numbered pigeonholes at a hotel desk can be built for keys or for letters. The carpenter builds the same thing. The day you label it "keys", nobody puts a letter in it.`,
  wrongCode: `class Waitlist<Entry> {
  private entries: Entry[] = [];

  join(entry: Entry): number {
    return this.entries.push(entry);
  }

  next(): Entry {
    return this.entries.shift();
  }
}`,
  compilerError: `index.ts(9,5): error TS2322: Type 'Entry | undefined' is not assignable to type 'Entry'.
  'Entry' could be instantiated with an arbitrary type which could be unrelated to 'Entry | undefined'.`,
  code: `class Waitlist<Entry> {
  private entries: Entry[] = [];

  join(entry: Entry): number {
    return this.entries.push(entry);
  }

  next(): Entry | undefined {
    return this.entries.shift();
  }

  get length(): number {
    return this.entries.length;
  }
}

const tables = new Waitlist<{ party: string; seats: number }>();
tables.join({ party: "Okafor", seats: 4 });
tables.join({ party: "Lindqvist", seats: 2 });

const served = tables.next();
console.log(served?.party, served?.seats, tables.length);`,
  compilerResult: `No errors.`,
  output: `Okafor 4 1`,
  note: `The first version claims it always has an entry. The compiler objects because shift returns undefined on an empty array. Pass that honesty on to the caller.`,
  mistakes: [
    `Repeating the parameter on the methods, as in join<Entry>(entry: Entry). That declares a new, unrelated Entry which hides the one from the class.`,
    `Leaving out the argument on an empty container. new Waitlist() compiles and gives you a waitlist of unknown.`
  ],
  edgeCases: [
    `The type argument is not stored anywhere. If you need to know at runtime what a container holds, keep a tag or a check function in a field.`
  ],
  subsections: [
    {
      heading: `1.1 Letting the constructor supply the argument`,
      level: `beginner`,
      paragraphs: [
        `If a constructor parameter mentions the type parameter, new can infer it, just like a function call. Passing initial content is the most common way. Then the angle brackets at the call site disappear.`,
        `Inference looks at what you pass today. If the first content is narrower than what you plan to add later, state the argument explicitly, so the container is wide enough from the start.`
      ],
      analogy: `Pour lentils into an unlabelled jar and everybody knows what it is for. Put one red lentil in, and someone may think only red ones are welcome.`,
      wrongCode: `class Playlist<Track> {
  constructor(private tracks: Track[]) {}
  add(track: Track): void {
    this.tracks.push(track);
  }
}

const evening = new Playlist([{ title: "Low Tide", seconds: 201 }]);
evening.add({ title: "Glass", seconds: 188, live: true });`,
      compilerError: `index.ts(9,45): error TS2345: Argument of type '{ title: string; seconds: number; live: boolean; }' is not assignable to parameter of type '{ title: string; seconds: number; }'.
  Object literal may only specify known properties, and 'live' does not exist in type '{ title: string; seconds: number; }'.`,
      code: `class Playlist<Track extends { seconds: number }> {
  constructor(private tracks: Track[]) {}

  add(track: Track): void {
    this.tracks.push(track);
  }

  totalSeconds(): number {
    return this.tracks.reduce((sum, track) => sum + track.seconds, 0);
  }
}

interface Song {
  title: string;
  seconds: number;
  live?: boolean;
}

const evening = new Playlist<Song>([{ title: "Low Tide", seconds: 201 }]);
evening.add({ title: "Glass", seconds: 188, live: true });
console.log(evening.totalSeconds());`,
      compilerResult: `No errors.`,
      output: `389`,
      note: `The explicit <Song> includes the optional live field. Inference from the first track could not have guessed it.`
    },
    {
      heading: `1.2 Two parameters that travel together`,
      level: `intermediate`,
      paragraphs: [
        `A keyed container needs one type for the keys and one for the values. Both are set at creation, and methods combine them: get takes a key and returns a value, entries returns pairs.`,
        `Consider whether the second type can be computed from the first. If the key is always the id field of the record, a function that extracts it lets the compiler find the key type without your help.`
      ],
      analogy: `In a coat check the numbers on the tags and the coats on the hooks are two different things, but one always leads to the other. Hand over a coat where a tag is expected, and the attendant shakes her head.`,
      wrongCode: `class Directory<Key, Entry> {
  private readonly byKey = new Map<Key, Entry>();
  constructor(private readonly keyOf: (entry: Entry) => Key) {}
  add(entry: Entry): void {
    this.byKey.set(entry, this.keyOf(entry));
  }
}`,
      compilerError: `index.ts(5,20): error TS2345: Argument of type 'Entry' is not assignable to parameter of type 'Key'.
  'Key' could be instantiated with an arbitrary type which could be unrelated to 'Entry'.`,
      code: `class Directory<Key, Entry> {
  private readonly byKey = new Map<Key, Entry>();

  constructor(private readonly keyOf: (entry: Entry) => Key, entries: Entry[] = []) {
    for (const entry of entries) this.add(entry);
  }

  add(entry: Entry): void {
    this.byKey.set(this.keyOf(entry), entry);
  }

  find(key: Key): Entry | undefined {
    return this.byKey.get(key);
  }
}

const extensions = new Directory((person: { name: string; phone: number }) => person.phone, [
  { name: "Reception", phone: 100 },
  { name: "Workshop", phone: 214 },
]);

console.log(extensions.find(214)?.name);
console.log(extensions.find(999)?.name ?? "no such extension");`,
      compilerResult: `No errors.`,
      output: `Workshop
no such extension`,
      note: `Key was inferred as number from the return type of the first argument. Calling extensions.find("214") would be an error.`
    }
  ]
};
