import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `3. static: the property belongs to the class`,
  level: `intermediate`,
  paragraphs: [
    `A static property is stored on the class itself, so there is exactly one of it no matter how many instances exist. You reach it through the class name. An instance does not have it, and TypeScript says so with TS2576, including a hint to use the class name.`,
    `In the emitted JavaScript the word is kept. The field is created when the class definition is evaluated, which for a top-level class means when the module loads. Static initialisers run from top to bottom, so a later one can read an earlier one but not the reverse.`,
    `Typical uses are limits, default settings, and counters or registries shared by all instances. The static methods lesson covers the function side of this.`
  ],
  analogy: `The maximum number of passengers is written on a plate in the lift shaft, once. The number of people inside is a matter for each cabin.`,
  wrongCode: `class LiftCabin {
  static maxPassengers = 8;
  passengers = 0;
}

const cabin = new LiftCabin();
console.log(cabin.maxPassengers);`,
  compilerError: `index.ts(7,19): error TS2576: Property 'maxPassengers' does not exist on type 'LiftCabin'. Did you mean to access the static member 'LiftCabin.maxPassengers' instead?`,
  code: `class LiftCabin {
  static maxPassengers = 8;
  passengers = 0;

  board(people: number): string {
    const room = LiftCabin.maxPassengers - this.passengers;
    const boarded = Math.min(people, room);
    this.passengers += boarded;
    return \`\${boarded} boarded, \${people - boarded} wait\`;
  }
}

const left = new LiftCabin();
const right = new LiftCabin();
console.log(left.board(6));
console.log(left.board(5));
console.log(right.board(5));`,
  compilerResult: `No errors.`,
  output: `6 boarded, 0 wait
2 boarded, 3 wait
5 boarded, 0 wait`,
  note: `Writable static fields are global variables with a nicer address. Tests that change them influence each other, so prefer static readonly.`,
  mistakes: [
    `Reading a static through an instance, as in Java. JavaScript has no such lookup.`,
    `Using a type parameter of the class in a static property. There is one static for all instantiations, so the compiler refuses it.`
  ],
  edgeCases: [
    `Subclasses inherit static properties through the prototype chain of the constructors. Assigning Child.limit creates a separate property on Child and leaves the parent's alone.`
  ],
  subsections: [
    {
      heading: `3.1 static readonly for named constants`,
      level: `beginner`,
      paragraphs: [
        `Put together, the two words give you a constant that lives next to the class it describes. Readers find it through autocomplete, and the compiler prevents reassignment. Literal types are kept here as well.`,
        `A module-level const does the same job with less typing. Choose static readonly when the value is part of the class's public vocabulary, and const when it is an internal detail of the file.`
      ],
      analogy: `A board game prints "2 to 5 players" on the box. It is about the game, it is the same for every copy, and nobody edits it with a pen.`,
      wrongCode: `class TeaTimer {
  static readonly maxMinutes = 10;
}

TeaTimer.maxMinutes = 60;`,
      compilerError: `index.ts(5,10): error TS2540: Cannot assign to 'maxMinutes' because it is a read-only property.`,
      code: `class TeaTimer {
  static readonly maxMinutes = 10;
  static readonly presets = { green: 2, black: 4, herbal: 8 } as const;

  static clamp(minutes: number): number {
    return Math.min(minutes, TeaTimer.maxMinutes);
  }
}

console.log(TeaTimer.presets.black);
console.log(TeaTimer.clamp(25));
console.log(Object.keys(TeaTimer.presets).join(", "));`,
      compilerResult: `No errors.`,
      output: `4
10
green, black, herbal`,
      note: `as const makes the inner values readonly too. Without it, TeaTimer.presets.black = 9 would compile.`
    },
    {
      heading: `3.2 private static for shared bookkeeping`,
      level: `intermediate`,
      paragraphs: [
        `Access modifiers combine freely with static. A private static field is visible to every instance and to the static methods of the class, and to nobody else. That suits a counter for ids or a cache.`,
        `Keep in mind that this state lives as long as the module does. In a server process that means across requests and users.`
      ],
      analogy: `The ticket roll at a cheese counter hangs behind the glass. Every customer gets the next number, all of them come from one roll, and no customer can reach over and spin it.`,
      wrongCode: `class SupportCase {
  private static lastId = 0;
  readonly id = ++SupportCase.lastId;
}

SupportCase.lastId = 1000;`,
      compilerError: `index.ts(6,13): error TS2341: Property 'lastId' is private and only accessible within class 'SupportCase'.`,
      code: `class SupportCase {
  private static lastId = 0;
  readonly id = ++SupportCase.lastId;

  constructor(readonly subject: string) {}

  static opened(): number {
    return SupportCase.lastId;
  }
}

const cases = ["No sound", "Lost remote", "Blue tint"].map((text) => new SupportCase(text));
console.log(cases.map((item) => \`\${item.id}:\${item.subject}\`).join(" | "));
console.log("opened so far:", SupportCase.opened());`,
      compilerResult: `No errors.`,
      output: `1:No sound | 2:Lost remote | 3:Blue tint
opened so far: 3`,
      note: `The initialiser of id runs for each instance, while the one for lastId ran once when the class was defined.`
    }
  ]
};
