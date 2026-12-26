import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `4. Constructors in subclasses and super`,
  level: `intermediate`,
  paragraphs: [
    `A class that extends another has to let the parent set itself up. If the subclass writes its own constructor, that constructor must call super with the arguments the parent needs. Before that call this does not exist yet, and JavaScript throws a ReferenceError if you touch it.`,
    `TypeScript checks both parts ahead of time. A missing call gives TS2377, using this too early gives TS17009, and the arguments of super are compared with the parent's constructor as for any other call.`,
    `Statements that do not use this may come before super. Since version 4.6 the compiler allows that even when the subclass has initialised fields, so you can validate or convert a value first.`
  ],
  analogy: `An extension is attached to a house that stands. First the foundation, then your new conservatory, and you may well study the drawings before the builders begin.`,
  wrongCode: `class Membership {
  constructor(readonly holder: string) {}
}

class FamilyMembership extends Membership {
  people: number;

  constructor(holder: string, people: number) {
    this.people = people;
    super(holder);
  }
}`,
  compilerError: `index.ts(9,5): error TS17009: 'super' must be called before accessing 'this' in the constructor of a derived class.`,
  code: `class Membership {
  constructor(readonly holder: string) {}
}

class FamilyMembership extends Membership {
  readonly people: number;

  constructor(holder: string, others: string[]) {
    const names = others.filter((name) => name.trim() !== "");
    super(holder);
    this.people = names.length + 1;
  }
}

const family = new FamilyMembership("Dede", ["Runa", " ", "Milo"]);
console.log(family.holder, family.people);`,
  compilerResult: `No errors.`,
  output: `Dede 3`,
  note: `Prefer passing values to super over reaching into parent fields afterwards. The parent then has a chance to validate them.`,
  mistakes: [
    `Repeating the parent's assignments in the child. Pass the arguments on and let the parent do its own work.`,
    `Declaring a parent field again in the subclass. With ES2022 class fields the new declaration resets it to undefined after super has returned.`
  ],
  edgeCases: [
    `A constructor may take different parameters from its parent. The rules for compatible overrides apply to methods, not to constructors.`
  ],
  subsections: [
    {
      heading: `4.1 Inheriting a constructor`,
      level: `beginner`,
      paragraphs: [
        `A subclass without a constructor gets the parent's one. Same parameters, same checks. Write your own only when you have something to add.`,
        `People often leave behind a constructor that does nothing except pass its parameters to super. Delete it. It is one more thing to update when the parent changes.`
      ],
      analogy: `If you take over a shop and change nothing about how deliveries work, you do not have to write a new delivery manual.`,
      wrongCode: `class Thermostat {
  constructor(readonly room: string, readonly target: number) {}
}

class NightThermostat extends Thermostat {}

const attic = new NightThermostat("attic");`,
      compilerError: `index.ts(7,15): error TS2554: Expected 2 arguments, but got 1.`,
      code: `class Thermostat {
  constructor(readonly room: string, readonly target: number) {}
}

class NightThermostat extends Thermostat {
  get lowered(): number {
    return this.target - 4;
  }
}

const attic = new NightThermostat("attic", 20);
console.log(attic.room, attic.target, attic.lowered);`,
      compilerResult: `No errors.`,
      output: `attic 20 16`,
      note: `Default values and validation in the parent apply here as well, since it is literally the same constructor running.`
    },
    {
      heading: `4.2 Extending built-in classes such as Error`,
      level: `intermediate`,
      paragraphs: [
        `Custom errors are the most common subclass in real projects. Call super with the message, set the name, and add the fields a handler would need. After that instanceof separates your error from all the others in a catch block.`,
        `With a modern target this simply works. When compiling to ES5, subclasses of Error and Array lose their prototype and instanceof fails, which is a reason to be careful with old advice found online and with old targets.`
      ],
      analogy: `A parking fine is still an official letter with a date and a sender. It also has a number plate and an amount, and the office handles it at a different counter.`,
      wrongCode: `class QuotaError extends Error {
  constructor(readonly usedMb: number) {
    this.name = "QuotaError";
  }
}`,
      compilerError: `index.ts(2,3): error TS2377: Constructors for derived classes must contain a 'super' call.
index.ts(3,5): error TS17009: 'super' must be called before accessing 'this' in the constructor of a derived class.`,
      code: `class QuotaError extends Error {
  constructor(readonly usedMb: number, readonly limitMb: number) {
    super(\`used \${usedMb} of \${limitMb} MB\`);
    this.name = "QuotaError";
  }
}

function upload(sizeMb: number): void {
  if (sizeMb > 50) {
    throw new QuotaError(sizeMb, 50);
  }
}

try {
  upload(64);
} catch (error) {
  if (error instanceof QuotaError) {
    console.log(error.name, "-", error.message, "- over by", error.usedMb - error.limitMb);
  }
}`,
      compilerResult: `No errors.`,
      output: `QuotaError - used 64 of 50 MB - over by 14`,
      note: `The caught value has type unknown under strict. The instanceof test is what makes usedMb available.`
    }
  ]
};
