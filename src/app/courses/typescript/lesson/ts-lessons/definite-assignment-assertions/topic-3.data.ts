import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `3. The assertion on a class field`,
  level: `intermediate`,
  paragraphs: [
    `In classes the check has another name and another moment. The option strictPropertyInitialization, part of strict, demands that every field has a value when the constructor ends: from an initialiser, from an assignment in the constructor, or because its type includes undefined. If not, you get TS2564.`,
    `Here too an exclamation mark after the name switches the check off, for this one field. It is more common than the one on variables, since classes are often filled by someone else: a framework that sets properties after construction, an ORM that copies columns, a test runner that calls a hook.`,
    `Every reader of the class pays for it. The type says that the field is always there, but between construction and the assignment it is not, and nothing in the class shows how long that interval lasts.`
  ],
  analogy: `A new flat is handed over with the note "kitchen will be installed on Monday". If you move in on Tuesday, all is well. If you want to cook on Sunday, the contract does not help you.`,
  wrongCode: `class CoffeeMachine {
  beans: string;
  cups = 0;

  brew(): string {
    this.cups += 1;
    return \`cup \${this.cups} from \${this.beans}\`;
  }
}`,
  compilerError: `index.ts(2,3): error TS2564: Property 'beans' has no initializer and is not definitely assigned in the constructor.`,
  code: `class CoffeeMachine {
  cups = 0;

  constructor(readonly beans: string) {}

  brew(): string {
    this.cups += 1;
    return \`cup \${this.cups} from \${this.beans}\`;
  }
}

const machine = new CoffeeMachine("Sidamo");
machine.brew();
console.log(machine.brew());`,
  compilerResult: `No errors.`,
  output: `cup 2 from Sidamo`,
  note: `Start with this solution. If the caller has the value, let the constructor ask for it.`,
  mistakes: [
    `Marking every field of a class to make TS2564 disappear in one go. It is equal to switching the option off, only with more typing.`,
    `Using the mark for a field that is optional in reality. Write a question mark or a union with undefined.`
  ],
  edgeCases: [
    `Static fields are not covered by the check. A static field without a value is accepted silently, and the assertion mark on it is an error, TS1255.`
  ],
  subsections: [
    {
      heading: `3.1 Fields filled by a helper method`,
      level: `intermediate`,
      paragraphs: [
        `A constructor that calls this.reset() to fill the fields is good style, as reset can be used again later. The compiler looks only at the constructor itself and not at the methods it calls, therefore it complains.`,
        `This is a fair use of the assertion: the call is there, in the same class, a few lines away. An alternative is a helper that returns the values, which you assign in the constructor.`
      ],
      analogy: `The stage manager reports "stage is set" because the crew is instructed to do it at each opening. The report is reasonable as long as the instruction is in the plan.`,
      wrongCode: `class QuizRound {
  points: number;

  constructor() {
    this.reset();
  }

  reset(): void {
    this.points = 100;
  }
}`,
      compilerError: `index.ts(2,3): error TS2564: Property 'points' has no initializer and is not definitely assigned in the constructor.`,
      code: `class QuizRound {
  points!: number;
  hints!: string[];

  constructor() {
    this.reset();
  }

  reset(): void {
    this.points = 100;
    this.hints = [];
  }

  useHint(text: string): void {
    this.hints.push(text);
    this.points -= 20;
  }
}

const round = new QuizRound();
round.useHint("It is a river");
console.log(round.points, round.hints.length);
round.reset();
console.log(round.points, round.hints.length);`,
      compilerResult: `No errors.`,
      output: `80 1
100 0`,
      note: `Keep the method non-overridable in spirit. A subclass that overrides reset and forgets one field breaks the promise from a distance.`
    },
    {
      heading: `3.2 Fields filled by a framework`,
      level: `intermediate`,
      paragraphs: [
        `Angular sets inputs after it has created the component, and view queries even later. ORMs and dependency containers do comparable things. The class cannot receive these values in its constructor, and declaring all of them as possibly undefined would mean a pointless test in each line of the template code.`,
        `The assertion documents the contract: the framework fills this before my hook runs. In the example a tiny host imitates that life cycle, without any framework installed.`
      ],
      analogy: `An actor finds the costume in the dressing room. He does not bring it himself, and he does not ask before each performance whether there will be one. He just must not go on stage before he has been in the dressing room.`,
      wrongCode: `class PriceTag {
  amount!: number;
  label = \`EUR \${this.amount.toFixed(2)}\`;
}

const tag = new PriceTag();
tag.amount = 12;
console.log(tag.label);`,
      compilerError: `No compiler error. At runtime:
TypeError: Cannot read properties of undefined (reading 'toFixed')`,
      code: `interface HostedPart {
  onReady(): void;
}

class PriceTag implements HostedPart {
  amount!: number;
  label = "";

  onReady(): void {
    this.label = \`EUR \${this.amount.toFixed(2)}\`;
  }
}

function mount<T extends HostedPart>(part: T, inputs: Partial<T>): T {
  Object.assign(part, inputs);
  part.onReady();
  return part;
}

console.log(mount(new PriceTag(), { amount: 12 }).label);`,
      compilerResult: `No errors.`,
      output: `EUR 12.00`,
      note: `In Angular 16 an input can be declared as required in its decorator options. The template compiler then insists on a value, which turns the bare promise into a checked one. The field still needs the mark.`
    }
  ]
};
