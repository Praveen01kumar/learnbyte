import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `6. Typing the static side`,
  level: `advanced`,
  paragraphs: [
    `Two types come out of one class declaration. The name Garment is the instance type. typeof Garment is the type of the class: its constructor and its statics. You need the second whenever a function receives a class and not an object.`,
    `Generic classes have a boundary here. The type parameters of a class belong to instances. There is only one static side for Shelf<Book> and Shelf<Jar>, so a static member cannot mention T, and the compiler says TS2302. A static method can declare type parameters of its own, and that is usually what you wanted.`,
    `interface and implements concern instances only. To check the static side of a class against a contract, compare the class value itself with a type.`
  ],
  analogy: `The word "piano" can mean the instrument in your living room or the model in the catalogue. You tune the first and order the second. A sentence usually makes clear which one is meant, and typeof is how you make it clear to the compiler.`,
  wrongCode: `class Shelf<T> {
  private items: T[] = [];
  static of(items: T[]): Shelf<T> {
    return new Shelf<T>();
  }
}`,
  compilerError: `index.ts(3,20): error TS2302: Static members cannot reference class type parameters.
index.ts(3,32): error TS2302: Static members cannot reference class type parameters.
index.ts(4,22): error TS2302: Static members cannot reference class type parameters.`,
  code: `class Shelf<T> {
  private constructor(private readonly items: readonly T[]) {}

  static of<U>(...items: U[]): Shelf<U> {
    return new Shelf(items);
  }

  map<R>(change: (item: T) => R): Shelf<R> {
    return Shelf.of(...this.items.map(change));
  }

  list(): string {
    return this.items.join(", ");
  }
}

const jars = Shelf.of("plum", "quince");
const lengths: Shelf<number> = jars.map((name) => name.length);
console.log(jars.list(), "|", lengths.list());`,
  compilerResult: `No errors.`,
  output: `plum, quince | 4, 6`,
  note: `The static method uses U to make clear that it has nothing to do with the T of the class. Many codebases reuse T for both, which works and confuses newcomers.`,
  mistakes: [
    `Writing Garment as a parameter type when the function receives the class. The type you need is typeof Garment or a constructor type.`,
    `Hoping that implements checks static methods. It looks at the instance side only.`
  ],
  edgeCases: [
    `typeof Garment includes the exact constructor signature. For functions that accept many classes, a small interface with the statics you use is more flexible.`
  ],
  subsections: [
    {
      heading: `6.1 Requiring certain statics from a class`,
      level: `advanced`,
      paragraphs: [
        `Say a storage function should accept any class that has a key and a static revive method. Describe that as an interface and use it for the parameter. The class is then checked at the call, structurally, with no declaration on the class.`,
        `If you want the error to appear at the class itself, assign the class to a constant of the interface type right after the declaration, or use the satisfies operator on it. The effect is the "implements static" that the language lacks.`
      ],
      analogy: `An exhibition accepts any machine with a plug and an off switch. The rules are on the entrance door. A careful builder reads them in the workshop, not in the queue.`,
      wrongCode: `interface Revivable<T> {
  readonly storageKey: string;
  revive(text: string): T;
}

class DraftLetter {
  static readonly storageKey = "draft";
  static revive(text: string): string {
    return text;
  }
}

const check: Revivable<DraftLetter> = DraftLetter;
class Unsaved {}
const second: Revivable<Unsaved> = Unsaved;`,
      compilerError: `index.ts(15,7): error TS2739: Type 'typeof Unsaved' is missing the following properties from type 'Revivable<Unsaved>': storageKey, revive`,
      code: `interface Revivable<T> {
  readonly storageKey: string;
  revive(text: string): T;
}

class DraftLetter {
  static readonly storageKey = "draft";
  constructor(readonly body: string) {}
  static revive(text: string): DraftLetter {
    return new DraftLetter(text);
  }
}
DraftLetter satisfies Revivable<DraftLetter>;

const storage = new Map([["draft", "Dear Agnes, the boat is repaired."]]);

function restore<T>(type: Revivable<T>): T | undefined {
  const text = storage.get(type.storageKey);
  return text === undefined ? undefined : type.revive(text);
}

console.log(restore(DraftLetter)?.body);`,
      compilerResult: `No errors.`,
      output: `Dear Agnes, the boat is repaired.`,
      note: `satisfies needs TypeScript 4.9. The line leaves a harmless expression in the output and costs nothing noticeable.`
    },
    {
      heading: `6.2 Functions that receive a class`,
      level: `intermediate`,
      paragraphs: [
        `A parameter of type typeof Garment accepts the class and its subclasses with a compatible constructor. Inside, you may call the statics and use new. A typical use is a table that maps a word from a configuration file to a class.`,
        `If you only need to construct, a type such as new (size: number) => Garment says less and accepts more. The construct signatures lesson looks at those in detail.`
      ],
      analogy: `An employment agency sends you "a plumber", not a particular Mr Olsen. What you give the agency is the job title, and what you get at the door is a person.`,
      wrongCode: `class Garment {
  constructor(readonly size: number) {}
  static care(): string {
    return "wash at 40";
  }
}

function sew(type: Garment, size: number): Garment {
  return new type(size);
}`,
      compilerError: `index.ts(9,14): error TS2351: This expression is not constructable.
  Type 'Garment' has no construct signatures.`,
      code: `class Garment {
  constructor(readonly size: number) {}
  static care(): string {
    return "wash at 40";
  }
}

class WoolGarment extends Garment {
  static override care(): string {
    return "wash by hand";
  }
}

const catalogue: Record<string, typeof Garment> = { shirt: Garment, jumper: WoolGarment };

function sew(word: string, size: number): string {
  const type = catalogue[word] ?? Garment;
  const piece = new type(size);
  return \`\${word}, size \${piece.size}: \${type.care()}\`;
}

console.log(sew("shirt", 38));
console.log(sew("jumper", 42));`,
      compilerResult: `No errors.`,
      output: `shirt, size 38: wash at 40
jumper, size 42: wash by hand`,
      note: `Compare the two parameter lists. Garment is a finished piece of clothing, typeof Garment is the pattern you cut it from.`
    }
  ]
};
