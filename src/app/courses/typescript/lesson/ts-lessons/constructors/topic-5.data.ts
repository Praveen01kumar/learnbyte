import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `5. Accepting different arguments with overloads`,
  level: `intermediate`,
  paragraphs: [
    `A class has one constructor, but sometimes a value can sensibly be built in two ways, say from text or from separate parts. Constructor overloads let you list the permitted calls. You write several signatures without a body and then one implementation whose parameters cover them all.`,
    `Only the signatures are visible to callers. The implementation signature is not an option they can choose, which confuses people at first. TypeScript tries the signatures from top to bottom. If several candidates fail you get TS2769, and if only one signature takes that number of arguments, the message is simply about that one.`,
    `At runtime there is a single constructor that has to find out which case it is in. So overloads describe the interface and do not remove any work from the body. With more than two or three variants, look at the alternatives below.`
  ],
  analogy: `A ticket machine takes cards or coins. Two slots are marked on the front, and behind the panel a single mechanism sorts out what arrived.`,
  wrongCode: `class Duration {
  readonly seconds: number;

  constructor(text: string);
  constructor(minutes: number, seconds: number);
  constructor(first: string | number, second = 0) {
    this.seconds = typeof first === "string" ? Number(first) : first * 60 + second;
  }
}

const boil = new Duration(4);`,
  compilerError: `index.ts(11,27): error TS2345: Argument of type 'number' is not assignable to parameter of type 'string'.`,
  code: `class Duration {
  readonly seconds: number;

  constructor(text: string);
  constructor(minutes: number, seconds: number);
  constructor(first: string | number, second = 0) {
    if (typeof first === "string") {
      const [minutes, seconds] = first.split(":").map(Number);
      this.seconds = minutes * 60 + seconds;
    } else {
      this.seconds = first * 60 + second;
    }
  }
}

console.log(new Duration("4:30").seconds);
console.log(new Duration(2, 15).seconds);`,
  compilerResult: `No errors.`,
  output: `270
135`,
  note: `new Duration(4) fits the implementation and is still refused, since no signature allows a single number. That is a feature: the list of signatures is the contract.`,
  mistakes: [
    `Expecting the implementation signature to be callable. Add it as an overload if callers should have it.`,
    `Writing overloads where a default parameter would do. Two signatures that differ only in a missing last argument are one signature with an optional parameter.`
  ],
  edgeCases: [
    `Overload signatures are erased. The emitted class contains one constructor with the implementation's parameters.`
  ],
  subsections: [
    {
      heading: `5.1 An options object instead of overloads`,
      level: `intermediate`,
      paragraphs: [
        `Five parameters in a row, three of them booleans, produce calls nobody can read. An options object names every value at the call site. Callers can leave out what has a default, and the order stops mattering.`,
        `You also get excess property checks on the literal, so a misspelled option is caught. With positional arguments a swapped pair of numbers goes through unnoticed.`
      ],
      analogy: `On the phone "two, one, no, yes" is a terrible hotel booking. "Two adults, one child, no breakfast, with parking" cannot be misheard.`,
      wrongCode: `interface HeaterOptions {
  room: string;
  maxDegrees?: number;
  childLock?: boolean;
}

class PanelHeater {
  constructor(readonly options: HeaterOptions) {}
}

new PanelHeater({ room: "nursery", childlock: true });`,
      compilerError: `index.ts(11,36): error TS2345: Argument of type '{ room: string; childlock: boolean; }' is not assignable to parameter of type 'HeaterOptions'.
  Object literal may only specify known properties, but 'childlock' does not exist in type 'HeaterOptions'. Did you mean to write 'childLock'?`,
      code: `interface HeaterOptions {
  room: string;
  maxDegrees?: number;
  childLock?: boolean;
}

class PanelHeater {
  readonly room: string;
  readonly maxDegrees: number;
  readonly childLock: boolean;

  constructor({ room, maxDegrees = 24, childLock = false }: HeaterOptions) {
    this.room = room;
    this.maxDegrees = maxDegrees;
    this.childLock = childLock;
  }
}

const nursery = new PanelHeater({ room: "nursery", childLock: true });
console.log(nursery.room, nursery.maxDegrees, nursery.childLock);`,
      compilerResult: `No errors.`,
      output: `nursery 24 true`,
      note: `Destructuring in the parameter list keeps the defaults in one visible place. From three parameters upwards I would switch to this form.`
    },
    {
      heading: `5.2 Typing the call with a tuple union`,
      level: `advanced`,
      paragraphs: [
        `When only certain combinations of arguments are valid, a rest parameter typed as a union of tuples can say so without overloads. TypeScript narrows the whole group when you test the first element, which overload implementations cannot do.`,
        `It works well when a tag decides what follows. The tuple elements may be named, and editors show those names as parameter hints.`
      ],
      analogy: `At the post office the first question is "domestic or abroad?". Only for abroad does the clerk ask for a customs form.`,
      wrongCode: `type AlarmArgs = [kind: "daily", hour: number] | [kind: "once", isoDate: string];

class Alarm {
  readonly text: string;
  constructor(...args: AlarmArgs) {
    this.text = args.join(" ");
  }
}

new Alarm("daily", "2026-03-01");`,
      compilerError: `index.ts(10,11): error TS2345: Argument of type '["daily", "2026-03-01"]' is not assignable to parameter of type 'AlarmArgs'.
  Type '["daily", "2026-03-01"]' is not assignable to type '[kind: "daily", hour: number]'.
    Type at position 1 in source is not compatible with type at position 1 in target.
      Type 'string' is not assignable to type 'number'.`,
      code: `type AlarmArgs = [kind: "daily", hour: number] | [kind: "once", isoDate: string];

class Alarm {
  readonly text: string;

  constructor(...args: AlarmArgs) {
    if (args[0] === "daily") {
      this.text = \`every day at \${args[1].toFixed(0)}:00\`;
    } else {
      this.text = \`once on \${args[1].slice(0, 10)}\`;
    }
  }
}

console.log(new Alarm("daily", 7).text);
console.log(new Alarm("once", "2026-03-01T07:00").text);`,
      compilerResult: `No errors.`,
      output: `every day at 7:00
once on 2026-03-01`,
      note: `Clever signatures have a price in readability. If two factories with good names say the same, choose the factories.`
    }
  ]
};
