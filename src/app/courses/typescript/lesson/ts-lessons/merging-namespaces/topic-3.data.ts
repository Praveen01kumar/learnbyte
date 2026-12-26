import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `3. Adding to a class`,
  level: `intermediate`,
  paragraphs: [
    `A namespace merged with a class adds members to its static side. Exported functions and constants sit next to the static methods. The more interesting effect concerns types: a class body cannot declare an interface or a type alias inside itself, and a merged namespace gives you the dotted name for one.`,
    `So Parcel.Size can be a type that belongs to Parcel. Anyone who imports the class gets the type along with it, and the name explains itself.`,
    `Instances do not change. A namespace never adds anything to the prototype.`
  ],
  analogy: `A chess club has members, and it has a rule book in the cupboard. New rules in the cupboard change what the club can refer to. No member grows an extra arm because of them.`,
  wrongCode: `class Parcel {
  constructor(readonly grams: number) {}
}

namespace Parcel {
  export const maxGrams = 31500;
}

const box = new Parcel(900);
console.log(box.maxGrams);`,
  compilerError: `index.ts(10,17): error TS2339: Property 'maxGrams' does not exist on type 'Parcel'.`,
  code: `class Parcel {
  constructor(readonly grams: number) {}

  size(): Parcel.Size {
    return this.grams > Parcel.smallLimit ? "large" : "small";
  }
}

namespace Parcel {
  export type Size = "small" | "large";
  export const smallLimit = 2000;
}

const size: Parcel.Size = new Parcel(900).size();
console.log(size, new Parcel(5400).size());`,
  compilerResult: `No errors.`,
  emittedJs: `class Parcel {
    grams;
    constructor(grams) {
        this.grams = grams;
    }
    size() {
        return this.grams > Parcel.smallLimit ? "large" : "small";
    }
}
(function (Parcel) {
    Parcel.smallLimit = 2000;
})(Parcel || (Parcel = {}));
const size = new Parcel(900).size();
console.log(size, new Parcel(5400).size());`,
  output: `small large`,
  note: `Look at the emitted code: the class comes first, then the wrapper that adds smallLimit to it. The type Size is nowhere to be seen.`,
  mistakes: [
    `Expecting namespace members on instances.`,
    `Moving ordinary static methods to a namespace. Readers look for them in the class.`
  ],
  edgeCases: [
    `If a subclass extends the class, exported values are found through it as well, since static members are inherited.`
  ],
  subsections: [
    {
      heading: `3.1 Static member or namespace member`,
      level: `intermediate`,
      paragraphs: [
        `Use static for values and behaviour, and the namespace for types. The two share one set of names, so a static property and an exported constant with the same name collide.`,
        `There is a further difference. The namespace is outside the class body, therefore it has no access to private or protected members, not even static ones.`
      ],
      analogy: `A family friend knows the house, has a key to the front door and still does not open the letters on the table. Being close is not the same as living there.`,
      wrongCode: `class Locker {
  private static readonly masterCode = "0000";
  constructor(readonly code: string) {}
}

namespace Locker {
  export function isMaster(code: string): boolean {
    return code === Locker.masterCode;
  }
}`,
      compilerError: `index.ts(8,28): error TS2341: Property 'masterCode' is private and only accessible within class 'Locker'.`,
      code: `class Locker {
  private static readonly masterCode = "0000";

  constructor(readonly code: string) {}

  static check(code: string, locker: Locker): Locker.Result {
    if (code === Locker.masterCode) return "opened by staff";
    return code === locker.code ? "opened" : "refused";
  }
}

namespace Locker {
  export type Result = "opened" | "opened by staff" | "refused";
}

const gym = new Locker("4812");
console.log(Locker.check("4812", gym));
console.log(Locker.check("0000", gym));`,
      compilerResult: `No errors.`,
      output: `opened
opened by staff`,
      note: `If a helper needs a private member, that is your sign that it belongs inside the class.`
    },
    {
      heading: `3.2 Helper classes that belong to a class`,
      level: `advanced`,
      paragraphs: [
        `A namespace may also hold a class. The result reads like an inner class in Java: Playlist.Track says that a track is meaningful in the context of a playlist. It has no hidden link to an outer instance, though. It is a normal class with a longer name.`,
        `Pay attention to the moment of use. Methods and field initialisers of the outer class run when you create an instance, which is late enough. A static field is evaluated while the class is being defined, before the namespace has run.`
      ],
      analogy: `The spare wheel is mounted under the car. You can use it on any trip after the car has left the factory, but not on the assembly line while the bolts are still in a box.`,
      wrongCode: `class Playlist {
  static readonly intro = new Playlist.Track("Welcome", 5);
}

namespace Playlist {
  export class Track {
    constructor(readonly title: string, readonly seconds: number) {}
  }
}`,
      compilerError: `index.ts(2,40): error TS2729: Property 'Track' is used before its initialization.`,
      code: `class Playlist {
  private readonly tracks = [new Playlist.Track("Welcome", 5)];

  add(title: string, seconds: number): this {
    this.tracks.push(new Playlist.Track(title, seconds));
    return this;
  }

  summary(): string {
    const total = this.tracks.reduce((sum, track) => sum + track.seconds, 0);
    return \`\${this.tracks.length} tracks, \${total} s\`;
  }
}

namespace Playlist {
  export class Track {
    constructor(readonly title: string, readonly seconds: number) {}
  }
}

console.log(new Playlist().add("Low Tide", 210).summary());`,
      compilerResult: `No errors.`,
      output: `2 tracks, 215 s`,
      note: `In a module you can get the same clarity with two exported classes. Prefer that unless the dotted name really improves the calling code.`
    }
  ]
};
