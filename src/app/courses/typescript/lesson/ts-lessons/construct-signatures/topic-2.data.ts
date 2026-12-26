import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `2. Factories that infer the instance type`,
  level: `intermediate`,
  paragraphs: [
    `A function that accepts exactly one class is not worth much. With a type parameter for the instance it accepts any class with a suitable constructor: function create<T>(Item: new () => T): T. You pass a class, TypeScript finds T by looking at what new would return, and the result is typed precisely.`,
    `That is how frameworks can offer calls such as get(MailService) and return a MailService without an assertion. Your class is both the key to look something up and the source of the type.`,
    `If the constructor takes parameters, name them in the signature. When they vary between classes, add a second type parameter for the argument tuple: new (...args: A) => T. Both are inferred in the same call.`
  ],
  analogy: `Give a carpenter a drawing of a stool and you get a stool. Give her the drawing of a bench and it will be a bench. She needs no separate note that says which piece of furniture to expect.`,
  wrongCode: `class SandTimer {
  readonly minutes = 3;
}

function create<T>(Item: new () => T): T {
  return new Item();
}

const timer = create(SandTimer);
console.log(timer.hours);`,
  compilerError: `index.ts(10,19): error TS2339: Property 'hours' does not exist on type 'SandTimer'.`,
  code: `class SandTimer {
  readonly minutes = 3;
}
class ScoreSheet {
  readonly points: number[] = [];
  add(points: number): this {
    this.points.push(points);
    return this;
  }
}

function createMany<T>(Item: new () => T, count: number): T[] {
  return Array.from({ length: count }, () => new Item());
}

const timers = createMany(SandTimer, 2);
const [home, guests] = createMany(ScoreSheet, 2);
home.add(7).add(4);
console.log(timers.map((timer) => timer.minutes), home.points, guests.points);`,
  compilerResult: `No errors.`,
  output: `[ 3, 3 ] [ 7, 4 ] []`,
  note: `Each element is a separate instance. If you had passed an object instead of a class, all entries would share the same array of points.`,
  mistakes: [
    `Declaring the function as create<T>(Item: T): T. That returns the class, not an instance.`,
    `Passing explicit type arguments where inference works. create<SandTimer>(SandTimer) says the same thing twice.`
  ],
  edgeCases: [
    `The constructor runs each time. If creating an instance is expensive, pass a class only when you really need fresh ones.`
  ],
  subsections: [
    {
      heading: `2.1 Forwarding constructor arguments`,
      level: `intermediate`,
      paragraphs: [
        `With A extends unknown[] the factory takes over whatever the constructor wants. The rest parameter ...args: A shows up in the editor with the original names. You write this signature once and use it for every class.`,
        `Restrict T when the factory needs something from the instance. T extends { start(): void } gives you access to start, and classes without it are refused at the call.`
      ],
      analogy: `A shipping agent fills in whatever form the destination country demands. The forms differ, the procedure stays the same, and at the end there is always a parcel with a tracking number.`,
      wrongCode: `function launch<A extends unknown[], T extends { start(): string }>(
  Device: new (...args: A) => T,
  ...args: A
): T {
  const device = new Device(...args);
  console.log(device.start());
  return device;
}

class Kettle {
  constructor(readonly litres: number) {}
}

launch(Kettle, 1.7);`,
      compilerError: `index.ts(14,8): error TS2345: Argument of type 'typeof Kettle' is not assignable to parameter of type 'new (args_0: number) => { start(): string; }'.
  Types of construct signatures are incompatible.
    Type 'new (litres: number) => Kettle' is not assignable to type 'new (args_0: number) => { start(): string; }'.
      Property 'start' is missing in type 'Kettle' but required in type '{ start(): string; }'.`,
      code: `function launch<A extends unknown[], T extends { start(): string }>(
  Device: new (...args: A) => T,
  ...args: A
): T {
  const device = new Device(...args);
  console.log(device.start());
  return device;
}

class Projector {
  constructor(readonly room: string, readonly lumens: number) {}
  start(): string {
    return \`\${this.room}: warming up at \${this.lumens} lm\`;
  }
}

const projector = launch(Projector, "Room 4", 3200);
console.log(projector.lumens > 3000 ? "bright enough" : "close the blinds");`,
      compilerResult: `No errors.`,
      output: `Room 4: warming up at 3200 lm
bright enough`,
      note: `unknown[] is fine as a constraint for A, because A is inferred from the class. It is only a problem when the constraint describes the whole class type.`
    },
    {
      heading: `2.2 Generic classes stay generic`,
      level: `intermediate`,
      paragraphs: [
        `A construct signature can have its own type parameters: new <Item>(items: Item[]) => Stack<Item>. Then the class is still open when you receive it, and you can create a stack of numbers and a stack of texts from the same argument. The class passed in must be generic, too.`,
        `Compare new (items: string[]) => Stack<string>. The generic class fits here as well, since it can do the special case. You decide how much freedom you need.`
      ],
      analogy: `A set of moulds that works for wax, soap and chocolate can be used by the candle maker. The candle maker's own mould may not survive the hot chocolate.`,
      wrongCode: `class Pile<Item> {
  constructor(readonly items: Item[]) {}
}
class WordPile {
  constructor(readonly items: string[]) {}
}

type AnyPile = new <Item>(items: Item[]) => { items: Item[] };
const choice: AnyPile = WordPile;`,
      compilerError: `index.ts(9,7): error TS2322: Type 'typeof WordPile' is not assignable to type 'AnyPile'.
  Types of construct signatures are incompatible.
    Type 'new (items: string[]) => WordPile' is not assignable to type 'new <Item>(items: Item[]) => { items: Item[]; }'.
      Types of parameters 'items' and 'items' are incompatible.
        Type 'Item[]' is not assignable to type 'string[]'.
          Type 'Item' is not assignable to type 'string'.`,
      code: `class Pile<Item> {
  constructor(readonly items: Item[]) {}
  get top(): Item | undefined {
    return this.items[this.items.length - 1];
  }
}

type PileClass = new <Item>(items: Item[]) => Pile<Item>;

function sortOut(Container: PileClass, mixed: (string | number)[]) {
  const words = new Container(mixed.filter((value): value is string => typeof value === "string"));
  const numbers = new Container(mixed.filter((value): value is number => typeof value === "number"));
  return { word: words.top?.toUpperCase(), number: numbers.top?.toFixed(1) };
}

console.log(sortOut(Pile, ["nut", 4, "bolt", 9]));`,
      compilerResult: `No errors.`,
      output: `{ word: 'BOLT', number: '9.0' }`,
      note: `You need this form rarely. A plain generic function that receives T and a class for T covers nearly all cases and is easier to read.`
    }
  ]
};
