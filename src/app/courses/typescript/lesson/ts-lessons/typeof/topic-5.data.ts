import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `5. What a type query accepts and what it refuses`,
  level: `advanced`,
  paragraphs: [
    `After typeof in a type position there may be a name, a property path like config.server.port, and since 4.7 type arguments. That is all. No call, no arithmetic, no element access with a variable. The compiler does not evaluate expressions for you in this place.`,
    `The remedy is always the same: put the expression into a constant and query that. const first = roll() and then typeof first. Alternatively describe the step at the type level, with ReturnType for a call and an indexed access for an element.`,
    `A query must not lead back to itself either. If the type of a variable depends on its own initialiser through typeof, the compiler reports a circular reference.`
  ],
  analogy: `The information desk answers questions about people who are in the building. "Who would come if I invited someone?" is not a question for the desk.`,
  wrongCode: `function roll(): { eyes: number; lucky: boolean } {
  return { eyes: 6, lucky: true };
}

type Roll = typeof roll();`,
  compilerError: `index.ts(5,24): error TS1005: ';' expected.
index.ts(5,25): error TS1109: Expression expected.`,
  code: `function roll(): { eyes: number; lucky: boolean } {
  return { eyes: 6, lucky: true };
}

const opening = roll();
type Roll = typeof opening;
type SameRoll = ReturnType<typeof roll>;

const second: Roll = { eyes: 2, lucky: false };
const third: SameRoll = second;
console.log(opening.eyes + third.eyes, typeof third.lucky);`,
  compilerResult: `No errors.`,
  output: `8 boolean`,
  note: `Of the two ways, ReturnType is preferable. The constant would exist at runtime only to be asked for its type.`,
  mistakes: [
    `Creating a dummy object at runtime for the sole purpose of a type query.`,
    `Using typeof on something of type any. The result is any, and the alias spreads it under a respectable name.`
  ],
  edgeCases: [
    `Private members can be queried only from inside the class, and a let variable gives the widened type.`
  ],
  subsections: [
    {
      heading: `5.1 Property paths and array elements`,
      level: `intermediate`,
      paragraphs: [
        `A dot path works, because it consists of names: typeof settings.printer. For brackets there is a subtlety: typeof settings["printer"] is parsed as an indexed access on the type of settings. The result is the same for ordinary properties.`,
        `The parentheses in (typeof rows)[number] are not needed by the compiler. They help people, and most formatters leave them in place.`
      ],
      analogy: `"The second drawer of the desk in the hall" is an address. Each word leads to something that exists.`,
      wrongCode: `const settings = {
  printer: { paper: "A4", copies: 1 },
  scanners: [{ dpi: 300 }, { dpi: 600 }],
};

type Scanner = typeof settings.scanners.number;`,
      compilerError: `index.ts(6,41): error TS2339: Property 'number' does not exist on type '{ dpi: number; }[]'.`,
      code: `const settings = {
  printer: { paper: "A4", copies: 1 },
  scanners: [{ dpi: 300 }, { dpi: 600 }],
};

type Printer = typeof settings.printer;
type Scanner = (typeof settings.scanners)[number];

const spare: Printer = { paper: "A3", copies: 2 };
const best = settings.scanners.reduce((a: Scanner, b: Scanner) => (a.dpi > b.dpi ? a : b));
console.log(spare.paper, best.dpi);`,
      compilerResult: `No errors.`,
      output: `A3 600`,
      note: `Mixing the two notations is normal: dots as long as you have names, brackets as soon as you need a type like number.`
    },
    {
      heading: `5.2 Circular references`,
      level: `advanced`,
      paragraphs: [
        `typeof makes types depend on values, and values depend on types. If the chain closes, the compiler cannot start anywhere. The typical case is an object without annotation that uses its own type in a callback parameter.`,
        `The error is TS7022 or a relative of it, and the message says that something is referenced in its own initializer. Break the circle by writing out one link, usually the type.`
      ],
      analogy: `"My address is next to my neighbour's." "And where does he live?" "Next to me." One of the two needs a street name.`,
      wrongCode: `const counter = {
  count: 0,
  copyFrom: (other: typeof counter) => other.count,
};`,
      compilerError: `index.ts(1,7): error TS7022: 'counter' implicitly has type 'any' because it does not have a type annotation and is referenced directly or indirectly in its own initializer.`,
      code: `interface Counter {
  count: number;
  copyFrom(other: Counter): number;
}

const counter: Counter = {
  count: 0,
  copyFrom(other) {
    this.count = other.count;
    return this.count;
  },
};

const source: Counter = { ...counter, count: 12 };
console.log(counter.copyFrom(source), counter.count);`,
      compilerResult: `No errors.`,
      output: `12 12`,
      note: `Recursive structures are a clear signal for an interface. It may refer to itself without problems.`
    }
  ]
};
