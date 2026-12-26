import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `2. Typing the data an instance holds`,
  level: `beginner`,
  paragraphs: [
    `Fields sit at the top of the class body, one per line, each with a name and usually a type. They tell the compiler which properties an instance has, and they tell the next reader what the object is about before any logic appears.`,
    `A field is written as name: type, name = value, or both together. When there is an initial value the type is inferred from it. When there is none, strict mode wants proof that the constructor assigns something, because otherwise the property would be undefined while its type claims to be a string.`,
    `What happens at runtime depends on the target. With ES2022, the setting used here, a field without an initialiser still creates a property on the object and sets it to undefined until the constructor fills it. Older targets drop such lines from the output. The Properties lesson goes through that difference, and for everyday code you will rarely notice it.`
  ],
  analogy: `A hotel registration card has printed boxes: name, passport, arrival. Staff can see at a glance which boxes exist, and a card with an empty name box is not accepted at the desk.`,
  wrongCode: `class GuestCard {
  name: string;
  nights: number;

  constructor(name: string) {
    this.name = name;
  }
}`,
  compilerError: `index.ts(3,3): error TS2564: Property 'nights' has no initializer and is not definitely assigned in the constructor.`,
  code: `class GuestCard {
  name: string;
  nights: number;
  breakfast = true;

  constructor(name: string, nights: number) {
    this.name = name;
    this.nights = nights;
  }
}

const card = new GuestCard("Oona Berg", 3);
console.log(Object.keys(card).join(", "));
console.log(card.nights * 95);`,
  compilerResult: `No errors.`,
  output: `name, nights, breakfast
285`,
  note: `The complaint is TS2564, and it is about the field, not the constructor. Read it as "you promised a number here and nobody delivers it".`,
  mistakes: [
    `Declaring a field as optional only to make TS2564 go away. Now every reader has to handle undefined for a value that is always present in practice.`,
    `Writing let or const in front of a field. Class bodies are not blocks of statements, so fields are declared by name alone.`
  ],
  edgeCases: [
    `Fields hold per-instance data. A thousand instances with ten fields means ten thousand stored values, while methods are stored once no matter how many objects you make.`
  ],
  subsections: [
    {
      heading: `2.1 Letting TypeScript infer field types`,
      level: `beginner`,
      paragraphs: [
        `An initial value is often enough. A field that starts as 0 becomes number, one that starts as an empty string becomes string, and nothing is gained by repeating it. Two cases do need help: an empty array, which carries no information about its elements, and a value from a small fixed set.`,
        `Without an annotation, a field starting as "idle" is typed string, since fields can be reassigned and TypeScript widens the literal. Write the union yourself when only certain words make sense.`
      ],
      analogy: `If you put one tennis ball in a box, a helper will guess that the box is for balls. An empty box needs a label.`,
      wrongCode: `class Dishwasher {
  mode: "idle" | "washing" | "drying" = "idle";

  start(): void {
    this.mode = "wash";
  }
}`,
      compilerError: `index.ts(5,5): error TS2322: Type '"wash"' is not assignable to type '"idle" | "washing" | "drying"'.`,
      code: `class Dishwasher {
  mode: "idle" | "washing" | "drying" = "idle";
  cycles = 0;
  log: string[] = [];

  start(): void {
    this.mode = "washing";
    this.cycles += 1;
    this.log.push(\`cycle \${this.cycles}\`);
  }
}

const kitchen = new Dishwasher();
kitchen.start();
kitchen.start();
console.log(kitchen.mode, kitchen.log);`,
      compilerResult: `No errors.`,
      output: `washing [ 'cycle 1', 'cycle 2' ]`,
      note: `Give array fields an element type every time. Under strict settings an unannotated empty array in a field is never[], and the first push will fail to compile.`
    },
    {
      heading: `2.2 Fields that are allowed to be empty`,
      level: `beginner`,
      paragraphs: [
        `Some values arrive later: the winner of a match, the date a parcel was delivered. Model that honestly with a union that includes undefined, or with a question mark after the name. Every reader then has to deal with the empty case, and the compiler checks that they did.`,
        `Inside a method you can test the field and use it in the same branch. TypeScript narrows this.winner just as it narrows a local variable.`
      ],
      analogy: `A trophy has a blank plate until the final is played. Nobody engraves "undefined" on it, and the person reading it knows what a blank plate means.`,
      wrongCode: `class ChessMatch {
  winner?: string;

  announce(): string {
    return this.winner.toUpperCase();
  }
}`,
      compilerError: `index.ts(5,12): error TS2532: Object is possibly 'undefined'.`,
      code: `class ChessMatch {
  winner?: string;

  finish(name: string): void {
    this.winner = name;
  }

  announce(): string {
    if (this.winner === undefined) {
      return "still playing";
    }
    return \`\${this.winner.toUpperCase()} wins\`;
  }
}

const final = new ChessMatch();
console.log(final.announce());
final.finish("Judit");
console.log(final.announce());`,
      compilerResult: `No errors.`,
      output: `still playing
JUDIT wins`,
      note: `Narrowing of a property does not reach into callbacks that run later. Copy the value to a const first and use that inside the callback.`
    }
  ]
};
