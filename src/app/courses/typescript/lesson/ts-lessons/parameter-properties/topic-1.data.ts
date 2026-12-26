import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `1. One keyword replaces three lines`,
  level: `beginner`,
  paragraphs: [
    `The long form has three parts: the field declaration, the parameter, and the assignment in the body. A parameter property folds them into the parameter list. Writing private title: string in the constructor means "there is a parameter called title, there is also a private field called title, and the first is stored in the second".`,
    `The trigger is the modifier. Any of public, protected, private or readonly will do, alone or combined as in private readonly. Since TypeScript 4.3 override is accepted as well. Without a modifier it is an ordinary parameter that disappears when the constructor returns.`,
    `From the outside you cannot tell which form was used. Both produce the same type and the same instance.`
  ],
  analogy: `At some hotels you fill in a form, and the clerk then copies your name from the form onto the key card. Other hotels print the card from the form directly. You sleep in the same bed, somebody was spared the copying.`,
  wrongCode: `class FilmScreening {
  constructor(title: string, private seats: number) {}

  describe(): string {
    return \`\${this.title}, \${this.seats} seats\`;
  }
}`,
  compilerError: `index.ts(5,20): error TS2339: Property 'title' does not exist on type 'FilmScreening'.`,
  code: `class LongScreening {
  readonly title: string;
  private seats: number;

  constructor(title: string, seats: number) {
    this.title = title;
    this.seats = seats;
  }

  describe(): string {
    return \`\${this.title}, \${this.seats} seats\`;
  }
}

class ShortScreening {
  constructor(readonly title: string, private seats: number) {}

  describe(): string {
    return \`\${this.title}, \${this.seats} seats\`;
  }
}

console.log(new LongScreening("Low Tide", 80).describe());
console.log(new ShortScreening("Low Tide", 80).describe());`,
  compilerResult: `No errors.`,
  output: `Low Tide, 80 seats
Low Tide, 80 seats`,
  note: `The empty braces after the parameter list are the constructor body. They look like a mistake at first and they are complete.`,
  mistakes: [
    `Forgetting the modifier. The parameter then exists only inside the constructor, and this.title gives TS2339 everywhere else.`,
    `Declaring the field above the constructor as well. The name is then declared twice and the compiler reports a duplicate identifier.`
  ],
  edgeCases: [
    `The shorthand works only in constructors. A modifier on a parameter of a normal method is rejected with TS2369.`
  ],
  subsections: [
    {
      heading: `1.1 Picking the right modifier`,
      level: `beginner`,
      paragraphs: [
        `private readonly is the usual choice for things the class uses internally: services, settings, callbacks. Plain readonly fits data that callers may read. public makes the property writable for everybody, which is rarely what you mean.`,
        `Notice that readonly alone gives you a public property. People sometimes add it expecting something hidden.`
      ],
      analogy: `A hotel safe, a room number on the door and a whiteboard in the lobby all hold information. One is for the owner, one is for everyone to read, and one can be scribbled on by any guest.`,
      wrongCode: `class CourierRoute {
  constructor(
    readonly city: string,
    private readonly driverPhone: string,
  ) {}
}

const route = new CourierRoute("Turin", "555-0134");
route.city = "Milan";
console.log(route.driverPhone);`,
      compilerError: `index.ts(9,7): error TS2540: Cannot assign to 'city' because it is a read-only property.
index.ts(10,19): error TS2341: Property 'driverPhone' is private and only accessible within class 'CourierRoute'.`,
      code: `class CourierRoute {
  constructor(
    readonly city: string,
    private readonly driverPhone: string,
    public stops: number,
  ) {}

  note(): string {
    return \`\${this.city}: \${this.stops} stops, call ...\${this.driverPhone.slice(-4)}\`;
  }
}

const route = new CourierRoute("Turin", "555-0134", 12);
route.stops += 1;
console.log(route.city);
console.log(route.note());`,
      compilerResult: `No errors.`,
      output: `Turin
Turin: 13 stops, call ...0134`,
      note: `With more than two parameters, put each on its own line. The modifiers then line up and the list reads like a table of fields.`
    },
    {
      heading: `1.2 What the compiler writes for you`,
      level: `beginner`,
      paragraphs: [
        `Types normally vanish, so it is worth seeing that this feature leaves code behind. For each parameter property the output contains a field and an assignment at the start of the constructor. The modifiers themselves are gone, and the field called private is a normal property in JavaScript.`,
        `If you have ever wondered why JSON.stringify prints a private value, this is the explanation.`
      ],
      analogy: `You ask the florist for "the usual". What arrives is a full bouquet, not a note saying "the usual". The short order was only short for you.`,
      wrongCode: `class Bouquet {
  constructor(private readonly stems: number) {}
}

const monday = new Bouquet(7);
console.log(monday.stems);`,
      compilerError: `index.ts(6,20): error TS2341: Property 'stems' is private and only accessible within class 'Bouquet'.`,
      code: `class Bouquet {
  constructor(
    readonly flower: string,
    private readonly stems: number,
  ) {}

  label(): string {
    return \`\${this.stems} x \${this.flower}\`;
  }
}

const monday = new Bouquet("tulip", 7);
console.log(monday.label());
console.log(JSON.stringify(monday));`,
      compilerResult: `No errors.`,
      emittedJs: `class Bouquet {
    flower;
    stems;
    constructor(flower, stems) {
        this.flower = flower;
        this.stems = stems;
    }
    label() {
        return \`\${this.stems} x \${this.flower}\`;
    }
}
const monday = new Bouquet("tulip", 7);
console.log(monday.label());
console.log(JSON.stringify(monday));`,
      output: `7 x tulip
{"flower":"tulip","stems":7}`,
      note: `The emitted assignments run in the order of the parameters, before the first line of your own constructor body.`
    }
  ]
};
