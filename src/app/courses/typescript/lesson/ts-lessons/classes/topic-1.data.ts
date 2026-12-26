import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `1. What a class declaration creates`,
  level: `beginner`,
  paragraphs: [
    `A class describes how to build objects that share the same structure and behaviour. Write it once, call new as often as you like, and each call hands back a fresh object with its own data. The behaviour, meaning the methods, is shared between all of them.`,
    `In TypeScript one class declaration creates two things with the same name. The first is a value: a real JavaScript constructor function that exists while the program runs. The second is a type: a description of the instances, which exists only for the compiler. An interface gives you only the type. A const holding a function gives you only the value. A class gives you both.`,
    `The compiler keeps them apart by position. After a colon it looks for a type, and in an expression it looks for a value. So in the line const mug: Pot = new Pot("mug"), the first Pot is the type and the second one is the function. After compilation only the second survives.`
  ],
  analogy: `A pottery mould is a physical thing you pour clay into, and "a size 3 mug" is the description of whatever comes out. People use the same word for both, and from context you always know which one they mean.`,
  wrongCode: `class Pot {
  label: string;

  constructor(label: string) {
    this.label = label;
  }
}

const mug: Pot = new Pot("mug");
console.log(mug.glaze);`,
  compilerError: `index.ts(10,17): error TS2339: Property 'glaze' does not exist on type 'Pot'.`,
  code: `class Pot {
  label: string;
  firings = 0;

  constructor(label: string) {
    this.label = label;
  }

  fire(): string {
    this.firings += 1;
    return \`\${this.label} fired \${this.firings}x\`;
  }
}

const mug: Pot = new Pot("mug");
mug.fire();
console.log(mug.fire());`,
  compilerResult: `No errors.`,
  emittedJs: `class Pot {
    label;
    firings = 0;
    constructor(label) {
        this.label = label;
    }
    fire() {
        this.firings += 1;
        return \`\${this.label} fired \${this.firings}x\`;
    }
}
const mug = new Pot("mug");
mug.fire();
console.log(mug.fire());`,
  output: `mug fired 2x`,
  note: `Look at the emitted JavaScript. The class is still there with its fields and method, and only the annotations have gone. A class costs you runtime code, an interface does not.`,
  mistakes: [
    `Assigning this.something in the constructor without declaring the field. JavaScript allows it, TypeScript reports that the property does not exist on the type.`,
    `Writing Pot where you mean new Pot(...). The first is the mould, the second is a mug.`
  ],
  edgeCases: [
    `Class declarations are hoisted by name but not usable before their line has run. The compiler reports direct early uses with TS2449, and at runtime you would get a ReferenceError.`
  ],
  subsections: [
    {
      heading: `1.1 Creating instances with new`,
      level: `beginner`,
      paragraphs: [
        `Calling new does three jobs. It makes an empty object linked to the class prototype, runs the field initialisers and the constructor body on it, and returns it. TypeScript checks the arguments against the constructor parameters exactly as it checks an ordinary function call.`,
        `Leave out new and you get a different error, since a class cannot be called like a function. The compiler tells you with TS2348 and even asks whether you meant to include new.`
      ],
      analogy: `Ordering from a menu needs the words "I would like". Reading the name of a dish aloud does not put a plate on the table.`,
      wrongCode: `class TramTicket {
  constructor(readonly zone: number) {}
}

const morning = TramTicket(2);`,
      compilerError: `index.ts(5,17): error TS2348: Value of type 'typeof TramTicket' is not callable. Did you mean to include 'new'?`,
      code: `class TramTicket {
  stamped = false;

  constructor(readonly zone: number) {}
}

const outward = new TramTicket(2);
const homeward = new TramTicket(2);
outward.stamped = true;

console.log(outward.zone, homeward.zone);
console.log(outward.stamped, homeward.stamped);`,
      compilerResult: `No errors.`,
      output: `2 2
true false`,
      note: `The constructor(readonly zone: number) form declares and assigns a field in one go. It is called a parameter property and shows up all over Angular and NestJS code.`
    },
    {
      heading: `1.2 Using the class name as a type`,
      level: `beginner`,
      paragraphs: [
        `Functions can ask for an instance by naming the class. From then on the body has full knowledge of what the object holds, and the editor lists the members after the dot. Arrays, maps, promises and unions accept a class name like any other type.`,
        `Null is not included. A variable of type Beehive cannot hold null or undefined under strict settings, so a function that may come back empty-handed has to say so in its return type.`
      ],
      analogy: `A form with the field "next of kin" expects a person. Writing "none" there is allowed only if the form says "if any".`,
      wrongCode: `class Beehive {
  constructor(readonly code: string, readonly frames: number) {}
}

function largest(hives: Beehive[]): Beehive {
  const sorted = [...hives].sort((a, b) => b.frames - a.frames);
  return sorted.length > 0 ? sorted[0] : null;
}`,
      compilerError: `index.ts(7,3): error TS2322: Type 'Beehive | null' is not assignable to type 'Beehive'.
  Type 'null' is not assignable to type 'Beehive'.`,
      code: `class Beehive {
  constructor(readonly code: string, readonly frames: number) {}
}

function largest(hives: Beehive[]): Beehive | undefined {
  return [...hives].sort((a, b) => b.frames - a.frames).at(0);
}

const apiary = [new Beehive("North", 8), new Beehive("Orchard", 11)];
console.log(largest(apiary)?.code);
console.log(largest([])?.code);`,
      compilerResult: `No errors.`,
      output: `Orchard
undefined`,
      note: `Array.prototype.at is typed as returning the element or undefined, which makes it more honest than square brackets for a list that might be empty.`
    }
  ]
};
