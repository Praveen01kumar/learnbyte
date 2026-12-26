import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `1. Constructor syntax and parameters`,
  level: `beginner`,
  paragraphs: [
    `A constructor is a special method named constructor. It runs once per new, receives the arguments, and usually copies them into fields. Its parameters follow the rules of any function: you annotate them, and callers are checked for number and type of arguments.`,
    `Two things set it apart. A class may have only one constructor body, and you never annotate its return type, because the result of new is always an instance. If you leave the constructor out, JavaScript supplies an empty one that takes no arguments.`,
    `Try to keep the body boring. Copy values, check them, compute something small. Once a constructor opens files or starts timers, merely creating an object in a test has side effects.`
  ],
  analogy: `Moving into a flat begins with an inspection: keys handed over, meters read, contract signed. You do not throw the housewarming party during the inspection.`,
  wrongCode: `class ConcertHall {
  name: string;
  seats: number;

  constructor(name: string, seats: number) {
    this.name = name;
    this.seats = seats;
  }
}

const hall = new ConcertHall("Elbe Hall");`,
  compilerError: `index.ts(11,14): error TS2554: Expected 2 arguments, but got 1.`,
  code: `class ConcertHall {
  name: string;
  seats: number;

  constructor(name: string, seats: number) {
    if (!Number.isInteger(seats) || seats < 1) {
      throw new RangeError(\`\${name} needs at least one seat\`);
    }
    this.name = name;
    this.seats = seats;
  }
}

console.log(new ConcertHall("Elbe Hall", 2100).seats);
try {
  new ConcertHall("Cupboard", 0);
} catch (error) {
  console.log(error instanceof RangeError ? error.message : "other error");
}`,
  compilerResult: `No errors.`,
  output: `2100
Cupboard needs at least one seat`,
  note: `number accepts 0, -5 and NaN. The type checks the kind of value, the constructor checks whether it is a sensible one.`,
  mistakes: [
    `Doing slow or failing work in the constructor. A constructor cannot be async, so a promise started there has nobody waiting for it.`,
    `Accepting a parameter and forgetting to store it. Turn on noUnusedParameters and the compiler points at it.`
  ],
  edgeCases: [
    `Throwing in a constructor means the caller never receives the object. That is the right response to invalid input, provided nothing outside was changed before the throw.`
  ],
  subsections: [
    {
      heading: `1.1 Default and optional constructor parameters`,
      level: `beginner`,
      paragraphs: [
        `Defaults keep simple calls simple. When a parameter has a default value, callers may skip it, and inside the constructor its type does not include undefined. A question mark also makes it skippable, but then you must deal with the missing value yourself.`,
        `Required parameters come first. Putting one after an optional parameter gives TS1016, since a caller could not leave out the middle argument without leaving a gap.`
      ],
      analogy: `A coffee order without details means a normal size with milk on the side. The barista has a standard answer ready and only asks when there is no sensible standard.`,
      wrongCode: `class CoffeeOrder {
  constructor(size?: string, drink: string) {
    console.log(size, drink);
  }
}`,
      compilerError: `index.ts(2,30): error TS1016: A required parameter cannot follow an optional parameter.`,
      code: `class CoffeeOrder {
  readonly drink: string;
  readonly size: "small" | "large";
  readonly note: string;

  constructor(drink: string, size: "small" | "large" = "small", note?: string) {
    this.drink = drink;
    this.size = size;
    this.note = note ?? "no note";
  }
}

const plain = new CoffeeOrder("flat white");
const special = new CoffeeOrder("filter", "large", "extra hot");
console.log(plain.size, "|", plain.note);
console.log(special.size, "|", special.note);`,
      compilerResult: `No errors.`,
      output: `small | no note
large | extra hot`,
      note: `Passing undefined triggers the default value. Passing null would not, and strict mode rejects it anyway.`
    },
    {
      heading: `1.2 Shorthand with parameter properties`,
      level: `beginner`,
      paragraphs: [
        `Declaring a field, naming a parameter and assigning one to the other means writing the same word four times. Put a modifier such as public, private or readonly in front of the parameter and TypeScript generates the field and the assignment.`,
        `This is one of the few places where TypeScript adds code to the output, which you can see below. Without a modifier it is an ordinary parameter and vanishes when the constructor ends.`
      ],
      analogy: `A form that copies your name from page one to page three saves you the writing. A note you only said out loud to the clerk is on no page at all.`,
      wrongCode: `class FerryTicket {
  constructor(readonly route: string, deck: number) {}

  describe(): string {
    return \`\${this.route}, deck \${this.deck}\`;
  }
}`,
      compilerError: `index.ts(5,40): error TS2339: Property 'deck' does not exist on type 'FerryTicket'.`,
      code: `class FerryTicket {
  constructor(readonly route: string, private deck: number) {}

  describe(): string {
    return \`\${this.route}, deck \${this.deck}\`;
  }
}

console.log(new FerryTicket("Turku-Stockholm", 5).describe());`,
      compilerResult: `No errors.`,
      emittedJs: `class FerryTicket {
    route;
    deck;
    constructor(route, deck) {
        this.route = route;
        this.deck = deck;
    }
    describe() {
        return \`\${this.route}, deck \${this.deck}\`;
    }
}
console.log(new FerryTicket("Turku-Stockholm", 5).describe());`,
      output: `Turku-Stockholm, deck 5`,
      note: `Use it when parameters go straight into fields. If values are validated or converted first, explicit fields are easier to follow. There is a separate lesson on parameter properties.`
    }
  ]
};
