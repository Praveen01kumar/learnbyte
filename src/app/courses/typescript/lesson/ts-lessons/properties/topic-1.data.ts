import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `1. Declaring fields in a class`,
  level: `beginner`,
  paragraphs: [
    `A field declaration names a property that every instance will have. You can give it a type, an initial value or both. The declaration is what makes this.temperature legal inside the methods, and it is where the editor takes its suggestions from.`,
    `Unlike an interface, a class creates these properties for real. Each instance stores its own copy of every field, directly on the object. In a debugger you see them as own properties, separate from the methods on the prototype.`,
    `Put the declarations at the top and group them by meaning. Someone opening the file should understand from those lines alone what state the object can be in.`
  ],
  analogy: `The dashboard of a small boat has fixed dials for fuel, depth and heading. The needles move all day, but nobody screws in an additional dial halfway across the bay.`,
  wrongCode: `class SailBoat {
  heading = 90;

  turn(degrees: number): void {
    this.heading = (this.heading + degrees) % 360;
    this.lastTurn = degrees;
  }
}`,
  compilerError: `index.ts(6,10): error TS2339: Property 'lastTurn' does not exist on type 'SailBoat'.`,
  code: `class SailBoat {
  name: string;
  heading = 90;
  lastTurn = 0;

  constructor(name: string) {
    this.name = name;
  }

  turn(degrees: number): void {
    this.heading = (this.heading + degrees + 360) % 360;
    this.lastTurn = degrees;
  }
}

const boat = new SailBoat("Petrel");
boat.turn(-120);
console.log(boat.name, boat.heading, boat.lastTurn);`,
  compilerResult: `No errors.`,
  emittedJs: `class SailBoat {
    name;
    heading = 90;
    lastTurn = 0;
    constructor(name) {
        this.name = name;
    }
    turn(degrees) {
        this.heading = (this.heading + degrees + 360) % 360;
        this.lastTurn = degrees;
    }
}
const boat = new SailBoat("Petrel");
boat.turn(-120);
console.log(boat.name, boat.heading, boat.lastTurn);`,
  output: `Petrel 330 -120`,
  note: `In the emitted class the field name appears without a type and without a value. That bare line is real JavaScript and creates the property.`,
  mistakes: [
    `Creating fields on the fly inside methods. TypeScript reports TS2339 and is right to do so, because nobody reading the top of the class would know about them.`,
    `Storing a value that can be calculated from other fields. Sooner or later one of the two is out of date.`
  ],
  edgeCases: [
    `Engines work best with objects of the same layout. Declaring all fields up front gives every instance the same properties in the same order, which is good for speed as well as for readers.`
  ],
  subsections: [
    {
      heading: `1.1 What type a field gets without an annotation`,
      level: `beginner`,
      paragraphs: [
        `From heading = 90 TypeScript derives number, not 90. The field may change, so the literal is widened. Mark the field readonly and the reasoning changes: it will never hold anything else, so the type stays the literal itself.`,
        `That is handy for tags and version markers, and it explains why the same initial value can have two different types.`
      ],
      analogy: `A whiteboard with "3" on it is a place for numbers. A brass plate engraved with "3" says three and always will.`,
      wrongCode: `class VinylRecord {
  readonly format = "LP";
  speed = 33;
}

const record = new VinylRecord();
const format: "LP" = record.format;
const speed: 33 = record.speed;`,
      compilerError: `index.ts(8,7): error TS2322: Type 'number' is not assignable to type '33'.`,
      code: `class VinylRecord {
  readonly format = "LP";
  speed: 33 | 45 = 33;
  scratches = 0;
}

const record = new VinylRecord();
const format: "LP" = record.format;
record.speed = 45;
record.scratches += 2;
console.log(format, record.speed, record.scratches);`,
      compilerResult: `No errors.`,
      output: `LP 45 2`,
      note: `If a mutable field allows only some values, write the union. Inference will not guess it from a single example.`
    },
    {
      heading: `1.2 Initial values run once per object`,
      level: `beginner`,
      paragraphs: [
        `The expression after the equals sign is evaluated for each new instance. A literal such as [] or {} therefore gives every object its own array or object. That is different from a default stored somewhere outside, which all instances would point to.`,
        `Trouble starts when the initial value is the name of an existing object. Then the field receives a reference, and all instances work on the same list.`
      ],
      analogy: `Every hiker receives a fresh logbook at the start. Tell them all to use "the logbook on the counter" and they write in the same one.`,
      wrongCode: `const startKit = ["map", "whistle"];

class HikingGroup {
  gear = startKit;
}

const north = new HikingGroup();
const south = new HikingGroup();
north.gear.push("rope");
console.log(south.gear);`,
      compilerError: `No compiler error. At runtime:
[ 'map', 'whistle', 'rope' ]`,
      code: `const startKit = ["map", "whistle"] as const;

class HikingGroup {
  gear: string[] = [...startKit];
}

const north = new HikingGroup();
const south = new HikingGroup();
north.gear.push("rope");
console.log(north.gear);
console.log(south.gear);`,
      compilerResult: `No errors.`,
      output: `[ 'map', 'whistle', 'rope' ]
[ 'map', 'whistle' ]`,
      note: `Marking the shared default as const would have caught the first version, because a readonly tuple cannot be assigned to string[].`
    }
  ]
};
