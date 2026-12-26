import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `5. Static methods and inheritance`,
  level: `advanced`,
  paragraphs: [
    `Statics are inherited. With class Child extends Parent, JavaScript links not only the prototypes but the constructors too, so Child.create() finds Parent.create. A child can override a static method, and super.create() inside a static method calls the parent's version.`,
    `TypeScript checks that the static side of the child is compatible with the static side of the parent, and reports TS2417 if it is not. People are often surprised by this one, because a static create in the child with other parameters feels unrelated to the parent's create. For the checker it is an override.`,
    `There are no abstract static methods in TypeScript. If each subclass must bring its own static, you express the requirement in the type of a parameter, as the last topic shows.`
  ],
  analogy: `A family recipe book passes to the children, notes in the margin included. A child may rewrite a page. If the rewritten page 12 is no longer a recipe but a phone list, relatives who look up page 12 will complain.`,
  wrongCode: `class Medal {
  constructor(readonly text: string) {}
  static create(place: number): Medal {
    return new Medal(\`place \${place}\`);
  }
}

class TeamMedal extends Medal {
  static create(team: string, place: number): TeamMedal {
    return new TeamMedal(\`\${team}, place \${place}\`);
  }
}`,
  compilerError: `index.ts(8,7): error TS2417: Class static side 'typeof TeamMedal' incorrectly extends base class static side 'typeof Medal'.
  Types of property 'create' are incompatible.
    Type '(team: string, place: number) => TeamMedal' is not assignable to type '(place: number) => Medal'.`,
  code: `class Medal {
  constructor(readonly text: string) {}

  static metalFor(place: number): string {
    return ["gold", "silver", "bronze"][place - 1] ?? "tin";
  }

  static create(place: number): Medal {
    return new Medal(\`\${this.metalFor(place)} medal\`);
  }
}

class ChocolateMedal extends Medal {
  static override metalFor(place: number): string {
    return \`\${super.metalFor(place)} foil\`;
  }
}

console.log(Medal.create(2).text);
console.log(ChocolateMedal.create(2).text);
console.log(ChocolateMedal.create(2) instanceof ChocolateMedal);`,
  compilerResult: `No errors.`,
  output: `silver medal
silver foil medal
false`,
  note: `The last line prints false. create was called on ChocolateMedal but it builds a Medal, because the class name is written into its body.`,
  mistakes: [
    `Reusing the name of a parent's static for something with other parameters. Choose a different name.`,
    `Expecting an inherited factory to return the subclass. It returns whatever class its body names.`
  ],
  edgeCases: [
    `Assigning a static field through the child creates a separate field on the child. Changing the contents of an inherited array or map affects both.`
  ],
  subsections: [
    {
      heading: `5.1 A factory that returns the class it was called on`,
      level: `advanced`,
      paragraphs: [
        `To make an inherited factory build the right type, two things have to change. The body must write new this(...). And the signature must tell TypeScript that the result depends on the class before the dot. A generic this parameter does that: this is described as something that can be constructed and yields T, and the method returns T.`,
        `It reads oddly the first time. At the call site nothing special is needed, because T is inferred from the class you call it on.`
      ],
      analogy: `"Print one of these" at a copy shop gives you a copy of what you put on the glass. The machine does not have the picture built in.`,
      wrongCode: `class Ticker {
  constructor(readonly start: number) {}
  static at(start: number): Ticker {
    return new this(start);
  }
}

class CountdownTicker extends Ticker {
  next(): number {
    return this.start - 1;
  }
}

console.log(CountdownTicker.at(10).next());`,
      compilerError: `index.ts(14,36): error TS2339: Property 'next' does not exist on type 'Ticker'.`,
      code: `class Ticker {
  constructor(readonly start: number) {}

  static at<T>(this: new (start: number) => T, start: number): T {
    return new this(start);
  }
}

class CountdownTicker extends Ticker {
  next(): number {
    return this.start - 1;
  }
}

const launch = CountdownTicker.at(10);
console.log(launch.next(), launch instanceof CountdownTicker);
console.log(Ticker.at(3).start);`,
      compilerResult: `No errors.`,
      output: `9 true
3`,
      note: `A subclass whose constructor needs other arguments no longer fits the this parameter, and calling at on it is a compile error. That is the protection you want.`
    },
    {
      heading: `5.2 Protected statics as hooks`,
      level: `intermediate`,
      paragraphs: [
        `protected works on statics. A parent offers a public static that does the job and a protected one that children may adjust. Outside code sees only the public method.`,
        `Call the hook through this and not through the parent's name, otherwise the child's version is never found.`
      ],
      analogy: `A chain of hair salons has one booking procedure for all branches. Each branch decides how long an appointment lasts, and customers only see free times.`,
      wrongCode: `class Salon {
  protected static slotMinutes(): number {
    return 30;
  }
  static slotsPerDay(): number {
    return (8 * 60) / this.slotMinutes();
  }
}

console.log(Salon.slotMinutes());`,
      compilerError: `index.ts(10,19): error TS2445: Property 'slotMinutes' is protected and only accessible within class 'Salon' and its subclasses.`,
      code: `class Salon {
  protected static slotMinutes(): number {
    return 30;
  }

  static slotsPerDay(): number {
    return Math.floor((8 * 60) / this.slotMinutes());
  }
}

class ColourSalon extends Salon {
  protected static override slotMinutes(): number {
    return super.slotMinutes() * 3;
  }
}

console.log(Salon.slotsPerDay(), ColourSalon.slotsPerDay());`,
      compilerResult: `No errors.`,
      output: `16 5`,
      note: `If you find yourself building tall trees of classes with static hooks and no instances, a function with an options parameter is simpler.`
    }
  ]
};
