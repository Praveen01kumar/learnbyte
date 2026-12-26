import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `5. The instance side and the static side`,
  level: `intermediate`,
  paragraphs: [
    `Now for the idea that clears up most confusing class errors. A class has two sides, each with its own type. The instance side is what new gives you: fields, getters and methods. The static side is the constructor function itself: how to call it, plus anything marked static.`,
    `The class name used as a type always means the instance side. If you want the type of the class as a value, write typeof in front of it. So Locker is one locker, while typeof Locker is the thing that makes lockers.`,
    `Members do not cross over. A static counter is not visible on an instance, and an instance field is not visible on the class. The compiler reports it in both directions, and for a static member accessed through an instance it suggests the correct spelling.`
  ],
  analogy: `The locksmith's shop and the locks it sells are different things. The shop has opening hours, a lock does not. A lock has a serial number, and it makes no sense to ask the shop for "its" serial number.`,
  diagram: `type Locker                 type typeof Locker
(one instance)              (the class itself)
-----------------           -----------------------
owner: string               new (owner: string): Locker
open(): string              made: number`,
  wrongCode: `class Locker {
  static made = 0;

  constructor(readonly owner: string) {
    Locker.made += 1;
  }
}

const gymLocker = new Locker("Farid");
console.log(gymLocker.made);`,
  compilerError: `index.ts(10,23): error TS2576: Property 'made' does not exist on type 'Locker'. Did you mean to access the static member 'Locker.made' instead?`,
  code: `class Locker {
  static made = 0;

  constructor(readonly owner: string) {
    Locker.made += 1;
  }

  open(): string {
    return \`\${this.owner}'s locker is open\`;
  }
}

const first = new Locker("Farid");
new Locker("Greta");
console.log(first.open());
console.log(Locker.made);`,
  compilerResult: `No errors.`,
  output: `Farid's locker is open
2`,
  note: `When an error says a property does not exist on type 'typeof Something', you are holding the class where an instance was needed.`,
  mistakes: [
    `Annotating a parameter with the class name when callers should pass the class itself. That parameter needs typeof Locker or a constructor type.`,
    `Using static fields as a convenient global store. Tests that share them influence each other, and the order of the tests starts to matter.`
  ],
  edgeCases: [
    `Static fields are initialised once, when the class definition is evaluated. That happens on import, even if nobody ever creates an instance.`
  ],
  subsections: [
    {
      heading: `5.1 Static members for things that belong to the class`,
      level: `intermediate`,
      paragraphs: [
        `Reach for static when the value or function concerns the whole kind and no particular instance. Limits, counters and conversions are the usual candidates. Inside a static method this is the class, so instance fields are out of reach.`,
        `If you catch yourself writing a class with static methods only, stop. A module with exported functions does the same job without the wrapper.`
      ],
      analogy: `The rule "no more than eight people per raft" is painted on the wall of the rental office. It is not a property of raft number 5.`,
      wrongCode: `class Tempo {
  constructor(readonly msPerBeat: number) {}

  static describe(): string {
    return \`\${this.msPerBeat} ms\`;
  }
}`,
      compilerError: `index.ts(5,20): error TS2339: Property 'msPerBeat' does not exist on type 'typeof Tempo'.`,
      code: `class Tempo {
  static readonly slowest = 20;

  constructor(readonly msPerBeat: number) {}

  static fromBeats(perMinute: number): Tempo {
    const safe = Math.max(perMinute, Tempo.slowest);
    return new Tempo(60_000 / safe);
  }
}

console.log(Tempo.fromBeats(120).msPerBeat);
console.log(Tempo.fromBeats(5).msPerBeat);`,
      compilerResult: `No errors.`,
      output: `500
3000`,
      note: `Tempo.fromBeats(120) explains itself in a way that new Tempo(500) does not. The Constructors lesson builds on this idea.`
    },
    {
      heading: `5.2 typeof ClassName and constructor types`,
      level: `intermediate`,
      paragraphs: [
        `Sometimes a function receives a class and creates the objects itself. Its parameter is the static side. With typeof Badge you accept exactly that class or something compatible with it. With a constructor type, written new (text: string) => Badge, you describe only how it must be constructed.`,
        `Going the other way, InstanceType turns the static side back into the instance type. It helps when all you have is a class value inside a map or another object.`
      ],
      analogy: `Handing someone a cake is one thing. Handing them the recipe and saying "make three of these" is another, and a person who expected cake will look puzzled at the paper.`,
      wrongCode: `class Badge {
  constructor(readonly text: string) {}
}

function printTwo(kind: typeof Badge): Badge[] {
  return [new kind("A"), new kind("B")];
}

printTwo(new Badge("Staff"));`,
      compilerError: `index.ts(9,10): error TS2345: Argument of type 'Badge' is not assignable to parameter of type 'typeof Badge'.
  Property 'prototype' is missing in type 'Badge' but required in type 'typeof Badge'.`,
      code: `class Badge {
  constructor(readonly text: string) {}
}

type BadgeMaker = new (text: string) => Badge;

function printAll(maker: BadgeMaker, names: string[]): Badge[] {
  return names.map((name) => new maker(name));
}

const factories = { visitor: Badge };
type Visitor = InstanceType<typeof factories.visitor>;

const batch: Visitor[] = printAll(factories.visitor, ["Ilse", "Tariq"]);
console.log(batch.map((badge) => badge.text).join(" / "));`,
      compilerResult: `No errors.`,
      output: `Ilse / Tariq`,
      note: `Dependency injection containers work on this principle. You hand over the class, they call new when an instance is needed.`
    },
    {
      heading: `5.3 Class expressions`,
      level: `advanced`,
      paragraphs: [
        `A class is a value, so you can create one inside an expression and store it in a variable. TypeScript infers a full type for it, both sides included. Mixins are built this way.`,
        `One thing differs from a declaration. The const that holds the class is only a value, so its name does not work as an instance type. You bridge that gap with InstanceType<typeof Name>, or you use a declaration when you need the type often.`
      ],
      analogy: `Most people buy a rubber stamp with fixed text. A kit with loose letters lets you assemble one on the spot, handy now and then, fiddly if one fixed stamp would have done.`,
      wrongCode: `const Ruler = class {
  constructor(readonly length: number) {}
};

function longer(a: Ruler, b: Ruler): number {
  return Math.max(a.length, b.length);
}`,
      compilerError: `index.ts(5,20): error TS2749: 'Ruler' refers to a value, but is being used as a type here. Did you mean 'typeof Ruler'?
index.ts(5,30): error TS2749: 'Ruler' refers to a value, but is being used as a type here. Did you mean 'typeof Ruler'?`,
      code: `const Ruler = class {
  constructor(readonly length: number) {}
};
type Ruler = InstanceType<typeof Ruler>;

function longer(a: Ruler, b: Ruler): number {
  return Math.max(a.length, b.length);
}

console.log(longer(new Ruler(15), new Ruler(30)));
console.log(Ruler.name);`,
      compilerResult: `No errors.`,
      output: `30
Ruler`,
      note: `A type alias and a const may share a name, because types and values live in separate spaces. A class declaration sets up both for you.`
    }
  ]
};
