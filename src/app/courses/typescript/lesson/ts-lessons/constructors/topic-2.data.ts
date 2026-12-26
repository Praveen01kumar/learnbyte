import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `2. Making sure every field gets a value`,
  level: `beginner`,
  paragraphs: [
    `With strictPropertyInitialization, part of strict, the compiler follows the constructor body and checks each declared field. A field passes if it has an initial value, if its type includes undefined, or if every path through the constructor assigns it. Otherwise you get TS2564.`,
    `Why the fuss? A field typed string that holds undefined is a lie in the type system, and every later check builds on it. The compiler would let you call toUpperCase on it, and Node would throw.`,
    `The analysis is the same control flow analysis that narrows variables. It understands if and else, early throws, switch and loops. It looks only at the constructor itself and does not follow calls into other methods.`
  ],
  analogy: `Before take-off the crew goes through the checklist item by item. "Someone will probably close the door later" is not an accepted answer.`,
  wrongCode: `class Aquarium {
  litres: number;
  species: string[];

  constructor(litres: number) {
    this.litres = litres;
  }
}`,
  compilerError: `index.ts(3,3): error TS2564: Property 'species' has no initializer and is not definitely assigned in the constructor.`,
  code: `class Aquarium {
  litres: number;
  species: string[] = [];
  heater: string | undefined;

  constructor(litres: number) {
    this.litres = litres;
  }

  describe(): string {
    return \`\${this.litres} l, \${this.species.length} species, heater \${this.heater ?? "none"}\`;
  }
}

const tank = new Aquarium(120);
tank.species.push("neon tetra");
console.log(tank.describe());`,
  compilerResult: `No errors.`,
  output: `120 l, 1 species, heater none`,
  note: `For collections the honest starting value is an empty one. An optional array forces everyone to ask whether it is there and whether it is empty.`,
  mistakes: [
    `Typing string and initialising with an empty string only to satisfy the checker. If empty has no meaning in your domain, demand the value as a parameter.`,
    `Setting strictPropertyInitialization to false because of one framework class. Use a definite assignment assertion on that single field and leave the check on.`
  ],
  edgeCases: [
    `strictPropertyInitialization needs strictNullChecks. Without it, undefined belongs to every type and there would be nothing to check.`
  ],
  subsections: [
    {
      heading: `2.1 Assigning on every path`,
      level: `intermediate`,
      paragraphs: [
        `A field assigned in only one branch is not assigned. The compiler takes the pessimistic view and asks what happens when the condition is false. An else, a default before the if, or a throw in the other branch all satisfy it.`,
        `Often the best fix is a conditional expression. One assignment, one place to look.`
      ],
      analogy: `A map that explains the way only for good weather leaves you standing at the fork when it rains.`,
      wrongCode: `class ParcelLabel {
  service: string;

  constructor(grams: number) {
    if (grams > 2000) {
      this.service = "freight";
    }
  }
}`,
      compilerError: `index.ts(2,3): error TS2564: Property 'service' has no initializer and is not definitely assigned in the constructor.`,
      code: `class ParcelLabel {
  readonly service: "letter" | "parcel" | "freight";

  constructor(grams: number) {
    if (grams <= 0) {
      throw new RangeError("weightless parcel");
    }
    if (grams > 2000) {
      this.service = "freight";
    } else {
      this.service = grams > 500 ? "parcel" : "letter";
    }
  }
}

console.log(new ParcelLabel(80).service);
console.log(new ParcelLabel(900).service);
console.log(new ParcelLabel(8000).service);`,
      compilerResult: `No errors.`,
      output: `letter
parcel
freight`,
      note: `A readonly field may be assigned inside the constructor of its own class, even several times. Outside of it, never.`
    },
    {
      heading: `2.2 Why a setup method does not count`,
      level: `intermediate`,
      paragraphs: [
        `Moving assignments into a method such as reset looks tidy, and it brings TS2564 back. The compiler does not analyse the method, partly because a subclass could override it. From its point of view the field may stay empty.`,
        `Let the helper return the value instead. The constructor then does the assignment and everybody can see it, the compiler included.`
      ],
      analogy: `Telling the inspector "my brother locked the back door" does not earn a tick. Showing the locked door does.`,
      wrongCode: `class QuizRound {
  order: number[];

  constructor(size: number) {
    this.prepare(size);
  }

  private prepare(size: number): void {
    this.order = Array.from({ length: size }, (_, index) => index + 1);
  }
}`,
      compilerError: `index.ts(2,3): error TS2564: Property 'order' has no initializer and is not definitely assigned in the constructor.`,
      code: `class QuizRound {
  order: number[];

  constructor(private readonly size: number) {
    this.order = this.freshOrder();
  }

  private freshOrder(): number[] {
    return Array.from({ length: this.size }, (_, index) => index + 1);
  }

  restart(): void {
    this.order = this.freshOrder();
  }
}

const round = new QuizRound(4);
round.order.pop();
console.log(round.order);
round.restart();
console.log(round.order);`,
      compilerResult: `No errors.`,
      output: `[ 1, 2, 3 ]
[ 1, 2, 3, 4 ]`,
      note: `The restart method reuses the same helper, so nothing is duplicated, and the assignment stays where the checker can see it.`
    }
  ]
};
