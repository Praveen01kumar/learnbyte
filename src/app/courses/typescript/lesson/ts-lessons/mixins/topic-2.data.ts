import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `2. Typing the constructor a mixin accepts`,
  level: `intermediate`,
  paragraphs: [
    `The parameter of a mixin is a class, so its type needs a construct signature: new, a parameter list, and the type of the instance. The usual helper is type Constructor<T = object> = new (...args: any[]) => T. The default object means "any class at all".`,
    `Why a type parameter for the base? If the function simply took a Constructor, the compiler would forget which class came in. With Base extends Constructor it remembers, and the result type becomes an intersection: the constructor of the new class together with the type of the one you passed. That is where the constructor parameters and static members of the original survive.`,
    `Inside the mixin the picture is reversed. There the base is unknown, so this only has the members promised by the constraint plus the ones you add.`
  ],
  analogy: `A coach builder accepts any chassis that has four mounting bolts in the agreed places. He cannot assume there is a radio, but he hands the chassis back with everything it already had.`,
  wrongCode: `type Constructor<T = object> = new (...args: any[]) => T;

function Discountable<Base extends Constructor>(BaseClass: Base) {
  return class extends BaseClass {
    discounted(percent: number): number {
      return this.price * (1 - percent / 100);
    }
  };
}`,
  compilerError: `index.ts(6,19): error TS2339: Property 'price' does not exist on type '(Anonymous class)'.`,
  code: `type Constructor<T = object> = new (...args: any[]) => T;

function Stamped<Base extends Constructor>(BaseClass: Base) {
  return class extends BaseClass {
    static readonly stampVersion = 2;
    private stamp = "unstamped";
    approve(by: string): string {
      this.stamp = \`approved by \${by}\`;
      return this.stamp;
    }
  };
}

class LeaveRequest {
  static readonly maxDays = 30;
  constructor(readonly employee: string, readonly days: number) {}
}

const StampedLeave = Stamped(LeaveRequest);
const request = new StampedLeave("Ngozi", 5);

console.log(request.employee, request.days, request.approve("Ivo"));
console.log(StampedLeave.maxDays, StampedLeave.stampVersion);`,
  compilerResult: `No errors.`,
  output: `Ngozi 5 approved by Ivo
30 2`,
  note: `Both static members are visible on StampedLeave: one was inherited from the base, one came with the mixin.`,
  mistakes: [
    `Typing the parameter as Function. It has no construct signature, so extends BaseClass is rejected.`,
    `Declaring the result type by hand as Constructor. You throw away the inferred intersection and with it all new members.`
  ],
  edgeCases: [
    `With instantiation expressions (4.7) you can fix a generic base first, as in Stamped(Queue<string>), and the type argument is preserved.`
  ],
  subsections: [
    {
      heading: `2.1 Why any[] and nothing else`,
      level: `intermediate`,
      paragraphs: [
        `This is one of the few places where any is required. A mixin class passes unknown arguments through to an unknown base constructor, and TypeScript only allows that when the constraint has one rest parameter of type any[]. Anything more precise gives TS2545.`,
        `You might expect unknown[] to be the polite version. It does not work, because a constructor taking a string cannot be used where one accepting unknown values is required. The any here does not leak into your program: the finished class has the parameter list of the real base.`
      ],
      analogy: `A courier service carries sealed boxes. If the form insisted on listing the contents, it could not carry boxes for customers it has not met yet. The recipient still knows what was ordered.`,
      wrongCode: `type StrictConstructor = new (...args: unknown[]) => object;

function Archived<Base extends StrictConstructor>(BaseClass: Base) {
  return class extends BaseClass {
    archived = false;
  };
}`,
      compilerError: `index.ts(4,10): error TS2545: A mixin class must have a constructor with a single rest parameter of type 'any[]'.`,
      code: `type AnyConstructor = new (...args: any[]) => object;

function Archivable<Base extends AnyConstructor>(BaseClass: Base) {
  return class extends BaseClass {
    archived = false;
    archive(): string {
      this.archived = true;
      return "archived";
    }
  };
}

class ChatThread {
  constructor(readonly topic: string, readonly members: number) {}
}

const ArchivableThread = Archivable(ChatThread);
type ThreadArguments = ConstructorParameters<typeof ArchivableThread>;

const settings: ThreadArguments = ["Lunch plans", 6];
const thread = new ArchivableThread(...settings);
console.log(thread.topic, thread.members, thread.archive());`,
      compilerResult: `No errors.`,
      output: `Lunch plans 6 archived`,
      note: `If typescript-eslint complains about any in this line, disable the rule for that single line with a comment naming TS2545. It is a requirement of the language, not sloppiness.`
    },
    {
      heading: `2.2 Mixing into abstract classes`,
      level: `advanced`,
      paragraphs: [
        `An abstract class does not fit Constructor, as it cannot be created with new. TypeScript 4.2 added abstract construct signatures for this. Use abstract new in the constraint and both abstract and ordinary classes are accepted.`,
        `One condition follows. The class inside the mixin has to be declared abstract too, since the base may have members nobody has implemented yet. An abstract class cannot be written as an expression, so declare it with a name and return that name.`
      ],
      analogy: `A half-built house can already get solar panels. It remains half-built afterwards, and whoever buys it still has to put in the kitchen.`,
      wrongCode: `type AbstractConstructor<T = object> = abstract new (...args: any[]) => T;

function Audited<Base extends AbstractConstructor>(BaseClass: Base) {
  return class extends BaseClass {
    trail: string[] = [];
  };
}`,
      compilerError: `index.ts(4,10): error TS2797: A mixin class that extends from a type variable containing an abstract construct signature must also be declared 'abstract'.`,
      code: `type AbstractConstructor<T = object> = abstract new (...args: any[]) => T;

function Audited<Base extends AbstractConstructor>(BaseClass: Base) {
  abstract class WithTrail extends BaseClass {
    readonly trail: string[] = [];
    protected log(entry: string): void {
      this.trail.push(entry);
    }
  }
  return WithTrail;
}

abstract class Payout {
  constructor(readonly cents: number) {}
  abstract send(): string;
}

class BankPayout extends Audited(Payout) {
  send(): string {
    this.log(\`bank transfer of \${this.cents}\`);
    return "sent";
  }
}

const payout = new BankPayout(7500);
console.log(payout.send(), payout.trail);`,
      compilerResult: `No errors.`,
      output: `sent [ 'bank transfer of 7500' ]`,
      note: `Leave out send in BankPayout and you get the same error as with a direct abstract parent. The obligation passes through the mixin.`
    }
  ]
};
