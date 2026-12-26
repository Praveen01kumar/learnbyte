import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `6. Construct signatures in mixins and containers`,
  level: `advanced`,
  paragraphs: [
    `Two larger patterns depend on what you have seen so far. A mixin is a function that takes a class and returns a new class that extends it. Its parameter type is a construct signature with a rest parameter of any[], and TypeScript insists on this form: with anything else it reports TS2545.`,
    `The reason is that the returned class must accept all the arguments of the unknown base and pass them on. any[] is a requirement of the language here, not laziness. The lesson on mixins goes into the details. What interests us now is the type.`,
    `The second pattern is a container that uses classes as keys. The construct signature gives you the type of the value that belongs to the key. Because the map itself cannot express that relation, one assertion sits inside, and everything outside is typed.`
  ],
  analogy: `A shop that engraves things takes a watch, a cup or a pen and returns the same object with a name on it. Its only condition is that the item can be put into the machine.`,
  wrongCode: `type Creatable = new () => object;

function WithSerial<Base extends Creatable>(BaseClass: Base) {
  return class extends BaseClass {
    serial = "SN-001";
  };
}`,
  compilerError: `index.ts(4,10): error TS2545: A mixin class must have a constructor with a single rest parameter of type 'any[]'.`,
  code: `type Creatable = new (...args: any[]) => object;

let nextSerial = 100;
function WithSerial<Base extends Creatable>(BaseClass: Base) {
  return class extends BaseClass {
    readonly serial = \`SN-\${nextSerial++}\`;
  };
}

class Drill {
  constructor(readonly watts: number) {}
}

const TrackedDrill = WithSerial(Drill);
const drill = new TrackedDrill(750);
console.log(drill.watts, drill.serial, drill instanceof Drill);
console.log(new TrackedDrill(500).serial);`,
  compilerResult: `No errors.`,
  output: `750 SN-100 true
SN-101`,
  note: `TrackedDrill keeps the constructor of Drill: new TrackedDrill("750") is an error. The any[] in the constraint does not weaken the result.`,
  mistakes: [
    `Replacing any[] by unknown[] in the mixin constraint. TypeScript accepts only any[] in this place.`,
    `Exporting the class returned by a mixin when it has private members and declaration files are switched on. The compiler cannot write that type down.`
  ],
  edgeCases: [
    `Every call of the mixin function creates a new class. Call it once at the top of the module, not for each instance.`
  ],
  subsections: [
    {
      heading: `6.1 Classes as keys of a container`,
      level: `advanced`,
      paragraphs: [
        `Using the class itself as the key avoids string names, typos and a separate map of types. The signature get<T>(Key: abstract new (...args: never[]) => T): T reads the instance type from the key. Abstract classes work as keys too, and serve as an interface that exists at runtime.`,
        `That last idea is well known from Angular and NestJS: you ask for an abstract class and get some concrete implementation.`
      ],
      analogy: `In a well-run workshop, you hold up an empty screw box, and the person at the store hands you a full one of the same kind.`,
      wrongCode: `class Container {
  get<T>(Key: new () => T): T {
    return new Key();
  }
}

abstract class Mailer {
  abstract send(to: string): string;
}

new Container().get(Mailer);`,
      compilerError: `index.ts(11,21): error TS2345: Argument of type 'typeof Mailer' is not assignable to parameter of type 'new () => Mailer'.
  Cannot assign an abstract constructor type to a non-abstract constructor type.`,
      code: `type Token<T> = abstract new (...args: never[]) => T;

class Container {
  private readonly values = new Map<Token<object>, object>();

  provide<T extends object>(Key: Token<T>, value: T): this {
    this.values.set(Key, value);
    return this;
  }

  get<T extends object>(Key: Token<T>): T {
    const value = this.values.get(Key);
    if (value === undefined) throw new Error(\`nothing provided for \${Key.name}\`);
    return value as T;
  }
}

abstract class Mailer {
  abstract send(to: string): string;
}
class Journal {
  readonly lines: string[] = [];
}

const container = new Container().provide(Mailer, { send: (to) => \`queued for \${to}\` });
console.log(container.get(Mailer).send("crew"));
try {
  container.get(Journal);
} catch (error) {
  console.log(error instanceof Error ? error.message : "failed");
}`,
      compilerResult: `No errors.`,
      output: `queued for crew
nothing provided for Journal`,
      note: `An object literal was provided for Mailer. Structural typing allows it, as the abstract class has no private members.`
    },
    {
      heading: `6.2 Reading types back out of a constructor`,
      level: `advanced`,
      paragraphs: [
        `If you have a constructor type, two built-in helpers take it apart: InstanceType gives what new returns, ConstructorParameters what it takes. That lets you compute types for a whole table of classes, for example the instances you get after creating each of them once.`,
        `The combination with a mapped type is typical for frameworks. You pass in an object with classes and get back an object with instances, under the same names.`
      ],
      analogy: `On the shelf stands a row of seed packets. The gardener can tell you what will grow in each pot, in the same order, before a single seed is in the ground.`,
      wrongCode: `class Lamp { on = false; }
class Heater { degrees = 19; }

const parts = { light: Lamp, warmth: Heater };
type Room = { [K in keyof typeof parts]: InstanceType<(typeof parts)[K]> };

const room: Room = { light: Lamp, warmth: new Heater() };`,
      compilerError: `index.ts(7,29): error TS2741: Property 'on' is missing in type 'typeof Lamp' but required in type 'Lamp'.`,
      code: `class Lamp { on = false; }
class Heater { degrees = 19; }

type Classes = Record<string, new () => object>;
type Instances<C extends Classes> = { [K in keyof C]: InstanceType<C[K]> };

function assemble<C extends Classes>(classes: C): Instances<C> {
  const pairs = Object.entries(classes).map(([name, Part]) => [name, new Part()]);
  return Object.fromEntries(pairs) as Instances<C>;
}

const room = assemble({ light: Lamp, warmth: Heater });
room.light.on = true;
room.warmth.degrees += 2;
console.log(room);`,
      compilerResult: `No errors.`,
      output: `{ light: Lamp { on: true }, warmth: Heater { degrees: 21 } }`,
      note: `The wrong version passes the class Lamp where an instance is wanted. The message mentions typeof Lamp, which is your cue that a new is missing.`
    }
  ]
};
