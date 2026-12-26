import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `1. What a subclass inherits`,
  level: `beginner`,
  paragraphs: [
    `Write class B extends A and every instance of B has the fields, accessors and methods of A as well as its own. A is the base class or parent, B the derived class or subclass. A class can extend only one other class, though the parent may itself have a parent.`,
    `For the compiler the result is a subtype. A variable of type A accepts a B, because a B can do everything an A can. The reverse is refused, since an A may lack what B added.`,
    `At runtime the prototypes are linked. A method call looks first at the object, then at B.prototype, then at A.prototype, until it finds the name. Fields are different: they are all placed directly on the one object, the parent's first and then the child's.`
  ],
  analogy: `A hotel suite is a hotel room. It has a door number, a bed and a price like any other, plus a sitting room. If you booked "a room", a suite will do. If you booked a suite, an ordinary room will not.`,
  wrongCode: `class HotelRoom {
  constructor(readonly number: number, readonly rate: number) {}
}

class Suite extends HotelRoom {
  sittingRoom = "sea view";
}

const booked: Suite = new HotelRoom(12, 90);`,
  compilerError: `index.ts(9,7): error TS2741: Property 'sittingRoom' is missing in type 'HotelRoom' but required in type 'Suite'.`,
  code: `class HotelRoom {
  constructor(readonly number: number, readonly rate: number) {}

  priceFor(nights: number): number {
    return this.rate * nights;
  }
}

class Suite extends HotelRoom {
  sittingRoom = "sea view";

  describe(): string {
    return \`suite \${this.number} with \${this.sittingRoom}\`;
  }
}

const suite = new Suite(501, 240);
const anyRoom: HotelRoom = suite;
console.log(suite.describe());
console.log(anyRoom.priceFor(3));`,
  compilerResult: `No errors.`,
  output: `suite 501 with sea view
720`,
  note: `Read extends aloud as "is a kind of". If the sentence sounds wrong, the inheritance probably is too.`,
  mistakes: [
    `Extending a class only to reach two handy methods. Import a function, or hold an instance in a field.`,
    `Hoping for multiple inheritance. class A extends B, C is a syntax error. Interfaces can be combined freely, and mixins cover the rare remaining cases.`
  ],
  edgeCases: [
    `Long chains make reading harder more than they make code slower. After the third level you spend your time finding out which class a method comes from.`
  ],
  subsections: [
    {
      heading: `1.1 Subclass values in a base class variable`,
      level: `beginner`,
      paragraphs: [
        `When a subclass object sits in a variable of the parent type, the object loses nothing. The compiler merely forgets the details. It lets you use what the declared type offers and nothing else.`,
        `To get the details back, test with instanceof. That narrows the type and is checked at runtime, whereas a cast with as is only a claim.`
      ],
      analogy: `In the lost property office everything is recorded as "bag". The rucksack is still a rucksack, but you have to look at the shelf to find that out.`,
      wrongCode: `class MediaItem {
  constructor(readonly title: string) {}
}
class AudioBook extends MediaItem {
  narrator = "S. Okafor";
}

const item: MediaItem = new AudioBook("Salt Roads");
console.log(item.narrator);`,
      compilerError: `index.ts(9,18): error TS2339: Property 'narrator' does not exist on type 'MediaItem'.`,
      code: `class MediaItem {
  constructor(readonly title: string) {}
}
class AudioBook extends MediaItem {
  narrator = "S. Okafor";
}

function creditLine(item: MediaItem): string {
  if (item instanceof AudioBook) {
    return \`\${item.title}, read by \${item.narrator}\`;
  }
  return item.title;
}

console.log(creditLine(new AudioBook("Salt Roads")));
console.log(creditLine(new MediaItem("Tram Atlas")));`,
      compilerResult: `No errors.`,
      output: `Salt Roads, read by S. Okafor
Tram Atlas`,
      note: `A lot of instanceof tests on your own subclasses is a hint. The behaviour that differs could be a method that each class implements itself.`
    },
    {
      heading: `1.2 Static members are inherited too`,
      level: `intermediate`,
      paragraphs: [
        `The classes themselves are linked as well, so a static method of the parent can be called on the child. Inside it, this is the class to the left of the dot. That allows one factory in the base class to serve all subclasses.`,
        `To type such a factory, declare the this parameter as a constructor. The result is then the class it was called on.`
      ],
      analogy: `A franchise handbook contains the rule "every branch opens its own till". Written once, it means the till of whichever branch is reading.`,
      wrongCode: `class Badge {
  level = 1;
  static issue(): Badge {
    return new this();
  }
}
class RangerBadge extends Badge {
  region = "north";
}

console.log(RangerBadge.issue().region);`,
      compilerError: `index.ts(11,33): error TS2339: Property 'region' does not exist on type 'Badge'.`,
      code: `class Badge {
  level = 1;
  static issue<T extends Badge>(this: new () => T): T {
    return new this();
  }
}
class RangerBadge extends Badge {
  region = "north";
}

const ranger = RangerBadge.issue();
console.log(ranger.region, ranger.level);
console.log(ranger instanceof RangerBadge);`,
      compilerResult: `No errors.`,
      output: `north 1
true`,
      note: `Both versions create a RangerBadge at runtime. The difference is only what the compiler knows about it.`
    }
  ]
};
