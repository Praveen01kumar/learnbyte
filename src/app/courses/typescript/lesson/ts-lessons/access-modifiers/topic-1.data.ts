import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `1. The three levels of access`,
  level: `beginner`,
  paragraphs: [
    `Every member of a class has an access level. If you write nothing it is public and can be used from anywhere. private restricts it to the code inside the class body. protected includes the bodies of subclasses as well.`,
    `The modifier stands before the name and before other keywords such as static, readonly or async. It works for fields, methods, accessors, static members and the constructor.`,
    `The compiler checks every use of the form object.member against the place where it is written. It asks in which class body this line stands, not which object is running it. After the check the keyword is deleted, so it has no influence on speed or on the size of the output.`
  ],
  analogy: `In a restaurant guests move freely in the dining room, the kitchen is for the staff, and only the owner has the key to the office. The same door handle, different people allowed to press it.`,
  diagram: `                 same class   subclass   everywhere else
public              yes          yes          yes
protected           yes          yes          no
private             yes          no           no`,
  wrongCode: `class BikeLock {
  public label = "red";
  private code = 482;
}

const lock = new BikeLock();
console.log(lock.label);
console.log(lock.code);`,
  compilerError: `index.ts(8,18): error TS2341: Property 'code' is private and only accessible within class 'BikeLock'.`,
  code: `class BikeLock {
  public label = "red";
  private code = 482;

  public tryOpen(attempt: number): boolean {
    return attempt === this.code;
  }
}

const lock = new BikeLock();
console.log(lock.label, lock.tryOpen(111), lock.tryOpen(482));`,
  compilerResult: `No errors.`,
  emittedJs: `class BikeLock {
    label = "red";
    code = 482;
    tryOpen(attempt) {
        return attempt === this.code;
    }
}
const lock = new BikeLock();
console.log(lock.label, lock.tryOpen(111), lock.tryOpen(482));`,
  output: `red false true`,
  note: `In the emitted JavaScript code is an ordinary field. The rule existed for the compiler and left with it.`,
  mistakes: [
    `Leaving everything public because it is the default. Every public member is something others will rely on.`,
    `Treating private as protection of secrets. Anyone with a debugger, JSON.stringify or plain JavaScript can read the value.`
  ],
  edgeCases: [
    `Modifiers do not make members enumerable or hidden at runtime. A private field appears in Object.keys like any other field.`
  ],
  subsections: [
    {
      heading: `1.1 Writing public or leaving it out`,
      level: `beginner`,
      paragraphs: [
        `public changes nothing, since it is the default. Some teams write it everywhere for symmetry, others forbid it as noise. What matters is that a project follows one style. The typescript-eslint rule explicit-member-accessibility can enforce either.`,
        `In one place the word does have an effect: in front of a constructor parameter it creates a field.`
      ],
      analogy: `Some shops hang up a sign "open", others only one that says "closed". Customers cope with both as long as the street does not mix the systems.`,
      wrongCode: `class TravelMug {
  constructor(colour: string, public millilitres: number) {}
}

const mug = new TravelMug("green", 350);
console.log(mug.colour);`,
      compilerError: `index.ts(6,17): error TS2339: Property 'colour' does not exist on type 'TravelMug'.`,
      code: `class TravelMug {
  constructor(public colour: string, public millilitres: number) {}

  describe(): string {
    return \`\${this.colour} mug, \${this.millilitres} ml\`;
  }
}

const mug = new TravelMug("green", 350);
mug.colour = "blue";
console.log(mug.describe());`,
      compilerResult: `No errors.`,
      output: `blue mug, 350 ml`,
      note: `If the field should be visible but not changed, readonly in front of the parameter is enough. It makes the field public as well.`
    },
    {
      heading: `1.2 Where modifiers are not allowed`,
      level: `beginner`,
      paragraphs: [
        `Access modifiers belong to classes. An interface describes what is visible from outside, so private makes no sense there and is an error. Object literals do not know them either.`,
        `What about hiding something in a plain object? A function that keeps a local variable and returns an object does the job. The variable is out of reach for everybody, at runtime too.`
      ],
      analogy: `A shop window shows what is for sale. Nobody writes "there is something in the storeroom that we are not telling you about" on the glass.`,
      wrongCode: `interface Vending {
  private stock: number;
  buy(): string;
}`,
      compilerError: `index.ts(2,3): error TS1070: 'private' modifier cannot appear on a type member.`,
      code: `interface Vending {
  buy(): string;
}

function createVending(stock: number): Vending {
  let remaining = stock;
  return {
    buy() {
      if (remaining === 0) {
        return "sold out";
      }
      remaining -= 1;
      return \`enjoy, \${remaining} left\`;
    },
  };
}

const machine = createVending(1);
console.log(machine.buy());
console.log(machine.buy());`,
      compilerResult: `No errors.`,
      output: `enjoy, 0 left
sold out`,
      note: `A class that implements an interface has to offer all of its members publicly. private in the class would break the promise.`
    }
  ]
};
