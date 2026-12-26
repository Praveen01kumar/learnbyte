import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `4. Where accessors live, and what gets lost`,
  level: `intermediate`,
  paragraphs: [
    `A field is stored on the instance. A class accessor is stored on the prototype, once for all instances, and it is not enumerable. Everything that walks over an object's own properties therefore misses it: Object.keys, JSON.stringify, the spread syntax and Object.assign.`,
    `What those tools do see is the backing field, if it is a normal property. TypeScript's private does not hide it. So the JSON for an object with a private field level and an accessor volume contains level. Backends that expect volume will be unhappy.`,
    `The types do not warn you about JSON at all, since JSON.stringify accepts nearly anything and returns a string. For spread, TypeScript is well informed and drops methods and accessors of class instances from the resulting type.`
  ],
  analogy: `The label on a parcel describes what is packed inside. The shop's display screen is not in the parcel. If you post the parcel, the screen stays at the shop.`,
  wrongCode: `class MapPin {
  private raw = "60.39,5.32";
  title = "Bergen";

  get latitude(): number {
    return Number(this.raw.split(",")[0]);
  }
}

const copy = { ...new MapPin() };
console.log(copy.latitude);`,
  compilerError: `index.ts(11,18): error TS2339: Property 'latitude' does not exist on type '{ title: string; }'.`,
  code: `class MapPin {
  private raw = "60.39,5.32";
  title = "Bergen";

  get latitude(): number {
    return Number(this.raw.split(",")[0]);
  }
}

const pin = new MapPin();
console.log(pin.latitude);
console.log(Object.keys(pin));
console.log(JSON.stringify(pin));
console.log("latitude" in pin, Object.hasOwn(pin, "latitude"));`,
  compilerResult: `No errors.`,
  output: `60.39
[ 'raw', 'title' ]
{"raw":"60.39,5.32","title":"Bergen"}
true false`,
  note: `The in operator looks along the prototype chain and says true. Object.hasOwn looks only at the instance and says false.`,
  mistakes: [
    `Sending class instances with accessors straight to an API. Build a plain object with the names the API expects.`,
    `Comparing two instances with a deep equality helper and forgetting that it compares backing fields.`
  ],
  edgeCases: [
    `Reading an accessor costs a function call. Engines usually inline small ones, so do not avoid them for speed. Heavy work inside is another matter.`
  ],
  subsections: [
    {
      heading: `4.1 toJSON decides what is sent`,
      level: `intermediate`,
      paragraphs: [
        `JSON.stringify calls a method named toJSON if the object has one, and serialises whatever it returns. That is the clean place to list the public view of a class, including computed values.`,
        `Give the return type a name. The same type can then describe the parsed value on the other side, where no class exists.`
      ],
      analogy: `For the passport office you do not send your whole wallet. You fill in their form, and the form decides which facts are copied.`,
      wrongCode: `interface TrackJson {
  title: string;
  minutes: number;
}

class Track {
  constructor(private readonly name: string, private readonly seconds: number) {}

  toJSON(): TrackJson {
    return { title: this.name, seconds: this.seconds };
  }
}`,
      compilerError: `index.ts(10,32): error TS2322: Type '{ title: string; seconds: number; }' is not assignable to type 'TrackJson'.
  Object literal may only specify known properties, and 'seconds' does not exist in type 'TrackJson'.`,
      code: `interface TrackJson {
  title: string;
  minutes: number;
}

class Track {
  constructor(private readonly name: string, private readonly seconds: number) {}

  get minutes(): number {
    return Math.round((this.seconds / 60) * 10) / 10;
  }

  toJSON(): TrackJson {
    return { title: this.name, minutes: this.minutes };
  }
}

const text = JSON.stringify({ favourites: [new Track("Undertow", 222)] });
console.log(text);
const parsed = JSON.parse(text) as { favourites: TrackJson[] };
console.log(parsed.favourites[0]?.minutes);`,
      compilerResult: `No errors.`,
      output: `{"favourites":[{"title":"Undertow","minutes":3.7}]}
3.7`,
      note: `toJSON is also called for objects nested somewhere inside the value, as the example shows.`
    },
    {
      heading: `4.2 Calculate once, then remember`,
      level: `advanced`,
      paragraphs: [
        `A getter that sorts ten thousand entries on each read is a trap, because callers think they are reading a field. If the work is heavy, keep the result and clear it when the source changes.`,
        `The pattern needs a private field that can be undefined and the ??= operator, which assigns only when the left side is null or undefined. Every method that changes the source must reset the cache. With one such method this is easy, with seven it is a source of bugs.`
      ],
      analogy: `A receptionist who is asked for the number of guests counts the keys once and writes it on a slip. When someone checks out, she tears up the slip.`,
      wrongCode: `class Leaderboard {
  private cached?: number[];
  constructor(private readonly points: number[]) {}

  get ranking(): readonly number[] {
    return this.cached;
  }
}`,
      compilerError: `index.ts(6,5): error TS2322: Type 'number[] | undefined' is not assignable to type 'readonly number[]'.
  Type 'undefined' is not assignable to type 'readonly number[]'.`,
      code: `class Leaderboard {
  private cached?: readonly number[];
  private sorts = 0;

  constructor(private readonly points: number[]) {}

  get ranking(): readonly number[] {
    return (this.cached ??= this.sort());
  }

  get effort(): string {
    return \`\${this.sorts} sorts\`;
  }

  add(score: number): void {
    this.points.push(score);
    this.cached = undefined;
  }

  private sort(): number[] {
    this.sorts += 1;
    return [...this.points].sort((a, b) => b - a);
  }
}

const board = new Leaderboard([310, 990, 450]);
console.log(board.ranking[0], board.ranking.length, board.effort);
board.add(1200);
console.log(board.ranking[0], board.effort);`,
      compilerResult: `No errors.`,
      output: `990 3 1 sorts
1200 2 sorts`,
      note: `Returning a readonly array is part of the trick. A caller who could sort or push the cached array would damage it for everybody.`
    }
  ]
};
