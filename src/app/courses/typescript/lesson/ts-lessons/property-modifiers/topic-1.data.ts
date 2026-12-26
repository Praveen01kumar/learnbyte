import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `1. What a modifier is and where it goes`,
  level: `beginner`,
  paragraphs: [
    `A modifier is a keyword placed before the name of a class member. It does not change the value, it changes the rules around it: who may touch it, whether it can be reassigned, whether it sits on the class or on the instance, and how it relates to a parent class.`,
    `You can sort them into four questions. Who may see it: public, protected, private. Where does it live: static, or on the instance if you write nothing. May it change: readonly. How does it relate to other declarations: abstract, override and declare. The accessor keyword stands a little apart, since it changes how the field is stored.`,
    `The compiler reads the words while it builds the syntax tree and stores them as flags on the member. Later the checker consults the flags whenever somebody reads, writes or overrides that member.`
  ],
  analogy: `Labels on a moving box work the same way. "Kitchen", "fragile" and "open first" do not alter the plates inside. They tell each person who handles the box what is allowed.`,
  diagram: `protected  static  override  readonly  limit : number = 5
    |         |        |         |       |       |      |
 who sees  where it  replaces  no re-   name    type   initial
           lives     parent's  assign                  value`,
  wrongCode: `class SeedPacket {
  private readonly species = "Papaver rhoeas";
  protected sown = 0;
}

const packet = new SeedPacket();
packet.sown = 12;
packet.species = "Bellis perennis";`,
  compilerError: `index.ts(7,8): error TS2445: Property 'sown' is protected and only accessible within class 'SeedPacket' and its subclasses.
index.ts(8,8): error TS2341: Property 'species' is private and only accessible within class 'SeedPacket'.
index.ts(8,8): error TS2540: Cannot assign to 'species' because it is a read-only property.`,
  code: `class SeedPacket {
  readonly species: string;
  protected sown = 0;
  private readonly capacity = 50;

  constructor(species: string) {
    this.species = species;
  }

  sow(amount: number): string {
    this.sown = Math.min(this.sown + amount, this.capacity);
    return \`\${this.species}: \${this.sown} of \${this.capacity} sown\`;
  }
}

const packet = new SeedPacket("Papaver rhoeas");
console.log(packet.sow(30));
console.log(packet.sow(45));`,
  compilerResult: `No errors.`,
  output: `Papaver rhoeas: 30 of 50 sown
Papaver rhoeas: 50 of 50 sown`,
  note: `Two of the three fields carry a promise you can read without opening the method: species never changes, and capacity is nobody else's business.`,
  mistakes: [
    `Writing modifiers in front of local variables. Inside a method you use const and let. The words in this lesson belong to class members, and a few of them to constructor parameters.`,
    `Adding public to some members and leaving it off others. It is the default, so mixed usage makes readers look for a difference that is not there.`
  ],
  edgeCases: [
    `On one member you may use at most one of public, protected and private. A second one gives TS1028.`
  ],
  subsections: [
    {
      heading: `1.1 What a bare field already means`,
      level: `beginner`,
      paragraphs: [
        `A field without modifiers is public, writable, stored on each instance, and unrelated to anything in a parent class. Every modifier moves one of these defaults. This is the most open setting on each of the four questions, which is why a bare field is rarely the best final choice.`,
        `It does have its place. In a small internal class that only groups values, extra keywords add noise.`
      ],
      analogy: `A notice board in a hallway with no sign on it is, in effect, free for all. Everyone may read, pin and tear off. If you want something else, you hang up a sign.`,
      wrongCode: `class TrailMarker {
  colour = "yellow";
  metres = 0;
}

const marker = new TrailMarker();
marker.metres = "1200";`,
      compilerError: `index.ts(7,1): error TS2322: Type 'string' is not assignable to type 'number'.`,
      code: `class TrailMarker {
  colour = "yellow";
  metres = 0;
}

const north = new TrailMarker();
const south = new TrailMarker();
north.metres = 1200;
north.colour = "red";

console.log(north);
console.log(south);`,
      compilerResult: `No errors.`,
      output: `TrailMarker { colour: 'red', metres: 1200 }
TrailMarker { colour: 'yellow', metres: 0 }`,
      note: `Open does not mean untyped. The inferred type number still guards metres.`
    },
    {
      heading: `1.2 Which words survive compilation`,
      level: `intermediate`,
      paragraphs: [
        `public, protected, private, readonly, abstract and override are for the checker. They are removed, and the emitted field looks the same with or without them. The word static stays, because JavaScript has static fields. accessor is rewritten into a getter, a setter and a hidden field. A field marked abstract or declare produces no output at all.`,
        `Look at the emitted code below. The abstract line is gone, and private readonly became an ordinary field that any JavaScript code can overwrite.`
      ],
      analogy: `On a building site, notes for the crew are painted on the wall in spray paint and covered by plaster later. The window is different. That one was not a note, it is still there when you move in.`,
      wrongCode: `abstract class Kiln {
  abstract readonly maxCelsius: number;
}

class GlassKiln extends Kiln {
  private readonly maxCelsius = 1100;
}`,
      compilerError: `index.ts(5,7): error TS2415: Class 'GlassKiln' incorrectly extends base class 'Kiln'.
  Property 'maxCelsius' is private in type 'GlassKiln' but not in type 'Kiln'.`,
      code: `abstract class Kiln {
  static count = 0;
  protected readonly room = "cellar";
  abstract readonly maxCelsius: number;

  constructor() {
    Kiln.count += 1;
  }
}

class PotteryKiln extends Kiln {
  override readonly maxCelsius = 1300;
  describe(): string {
    return \`\${this.room}, up to \${this.maxCelsius} C\`;
  }
}

console.log(new PotteryKiln().describe(), Kiln.count);`,
      compilerResult: `No errors.`,
      emittedJs: `class Kiln {
    static count = 0;
    room = "cellar";
    constructor() {
        Kiln.count += 1;
    }
}
class PotteryKiln extends Kiln {
    maxCelsius = 1300;
    describe() {
        return \`\${this.room}, up to \${this.maxCelsius} C\`;
    }
}
console.log(new PotteryKiln().describe(), Kiln.count);`,
      output: `cellar, up to 1300 C 1`,
      note: `If a rule has to hold against plain JavaScript or a determined caller, a TypeScript modifier will not do it. Use a #private field for hiding and Object.freeze for immutability.`
    }
  ]
};
