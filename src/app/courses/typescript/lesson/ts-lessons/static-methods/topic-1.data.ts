import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `1. A method on the class, not on the instance`,
  level: `beginner`,
  paragraphs: [
    `Write static in front of a method and it is attached to the class. You call it as ClassName.method(). No object has to exist, and the method has no access to instance fields, because there is no instance to speak of.`,
    `A class in JavaScript is a function object, so it can carry properties like any other object. Instance methods go to ClassName.prototype, where instances find them. Static methods go directly onto the class. The two places are separate, which is why a static and an instance method may even share a name.`,
    `TypeScript keeps the two sides apart in the same way. Flight as a type describes the instances. The type of the class itself, with its constructor and statics, is written typeof Flight.`
  ],
  analogy: `At a language school you can ask a teacher "how is my pronunciation?" or ask the front desk "which level should I join?". The second question makes sense before you have a teacher at all.`,
  wrongCode: `class ChessClock {
  constructor(readonly seconds: number) {}

  static format(seconds: number): string {
    const rest = String(seconds % 60).padStart(2, "0");
    return \`\${Math.floor(seconds / 60)}:\${rest}\`;
  }
}

const white = new ChessClock(305);
console.log(white.format(white.seconds));`,
  compilerError: `index.ts(11,19): error TS2576: Property 'format' does not exist on type 'ChessClock'. Did you mean to access the static member 'ChessClock.format' instead?`,
  code: `class ChessClock {
  constructor(readonly seconds: number) {}

  static format(seconds: number): string {
    const rest = String(seconds % 60).padStart(2, "0");
    return \`\${Math.floor(seconds / 60)}:\${rest}\`;
  }

  show(): string {
    return ChessClock.format(this.seconds);
  }
}

console.log(ChessClock.format(59));
console.log(new ChessClock(305).show());`,
  compilerResult: `No errors.`,
  emittedJs: `class ChessClock {
    seconds;
    constructor(seconds) {
        this.seconds = seconds;
    }
    static format(seconds) {
        const rest = String(seconds % 60).padStart(2, "0");
        return \`\${Math.floor(seconds / 60)}:\${rest}\`;
    }
    show() {
        return ChessClock.format(this.seconds);
    }
}
console.log(ChessClock.format(59));
console.log(new ChessClock(305).show());`,
  output: `0:59
5:05`,
  note: `The error TS2576 even contains the fix: it suggests the class name in front of the member.`,
  mistakes: [
    `Reading instance fields in a static method. The compiler looks for them on the class and does not find them.`,
    `Creating an object only to call something that does not need one. If a method never mentions this, ask whether it should be static or a function.`
  ],
  edgeCases: [
    `static survives compilation. It is a JavaScript feature, unlike private or readonly.`
  ],
  subsections: [
    {
      heading: `1.1 Statics and the class's private members`,
      level: `beginner`,
      paragraphs: [
        `A static method is written inside the class body, so it may touch private members, of the class and of any instance it gets hold of. This is the main thing it can do that an outside function cannot.`,
        `Comparison is the typical case. Comparing two objects belongs to neither of them, and it may need data that you do not want to publish.`
      ],
      analogy: `A notary may open both sealed envelopes to check whether they match. Neither owner may open the other's.`,
      wrongCode: `class SealedBid {
  constructor(readonly bidder: string, private readonly euros: number) {}
}

function higher(a: SealedBid, b: SealedBid): SealedBid {
  return a.euros >= b.euros ? a : b;
}`,
      compilerError: `index.ts(6,12): error TS2341: Property 'euros' is private and only accessible within class 'SealedBid'.
index.ts(6,23): error TS2341: Property 'euros' is private and only accessible within class 'SealedBid'.`,
      code: `class SealedBid {
  constructor(readonly bidder: string, private readonly euros: number) {}

  static compare(a: SealedBid, b: SealedBid): number {
    return b.euros - a.euros;
  }

  static winner(bids: readonly SealedBid[]): string {
    const [best] = [...bids].sort(SealedBid.compare);
    return best === undefined ? "no bids" : best.bidder;
  }
}

const bids = [new SealedBid("Osei", 410), new SealedBid("Lindqvist", 465), new SealedBid("Tanaka", 440)];
console.log(SealedBid.winner(bids));
console.log(SealedBid.winner([]));`,
      compilerResult: `No errors.`,
      output: `Lindqvist
no bids`,
      note: `compare can be passed to sort directly, because it does not use this.`
    },
    {
      heading: `1.2 Static method or plain function?`,
      level: `intermediate`,
      paragraphs: [
        `In Java and C# a function has to live in a class. In TypeScript it does not, so a class that only has static methods adds a layer without a benefit. A module with exported functions gives you the same grouping. Bundlers can drop unused functions from a module, which is much harder for unused statics.`,
        `Choose static when the function needs private access, creates instances of the class, or is so tied to the type that users will look for it after typing the class name and a dot. Choose a function for everything else.`
      ],
      analogy: `Kitchens keep the bread knife in the kitchen drawer. Nobody builds an empty house around it so that it has an address.`,
      wrongCode: `class TextTools {
  private constructor() {}
  static initials(name: string): string {
    return name.split(" ").map((part) => part.charAt(0)).join("");
  }
}

const tools = new TextTools();`,
      compilerError: `index.ts(8,15): error TS2673: Constructor of class 'TextTools' is private and only accessible within the class declaration.`,
      code: `// file: text-tools.ts
export function initials(name: string): string {
  return name.split(" ").map((part) => part.charAt(0)).join("");
}

export function slug(title: string): string {
  return title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}
// file: index.ts
import { initials, slug } from "./text-tools.js";

console.log(initials("Grace Adaeze Obi"));
console.log(slug("How to Fix a Bike!"));`,
      compilerResult: `No errors.`,
      output: `GAO
how-to-fix-a-bike`,
      note: `A private constructor on a class of helpers is a sure sign: the class exists only because someone felt a function needed one.`
    }
  ]
};
