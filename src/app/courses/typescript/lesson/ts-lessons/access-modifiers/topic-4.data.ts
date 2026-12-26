import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `4. private or #private`,
  level: `intermediate`,
  paragraphs: [
    `TypeScript's private and JavaScript's #private pursue the same goal at different times. private is checked when you compile. # is enforced by the engine whenever the program runs, no matter whether the caller is written in TypeScript.`,
    `In daily work both prevent the accidental use. The differences become visible at the edges: JSON output, debugging, tests, proxies, old targets. A # field cannot be reached from outside at all, while a private field can be reached by anyone who is determined.`,
    `Neither is "right". For application code within a team private is usually sufficient and more convenient. For libraries, and wherever people might come to depend on internals, # keeps the door closed. Mixing them within one class only confuses readers.`
  ],
  analogy: `A rope in front of a museum room says that you should not go in. A locked door says that you cannot. For most visitors the rope will do.`,
  diagram: `                          private name     #name
checked by the compiler   yes              yes
enforced at runtime       no               yes
in Object.keys / JSON     yes              no
obj["name"] works         yes              no
works through a Proxy     yes              no
readable in subclasses    no               no
own name per class        no               yes`,
  wrongCode: `class MedicineCabinet {
  private #pin = "9035";
}`,
  compilerError: `index.ts(2,3): error TS18010: An accessibility modifier cannot be used with a private identifier.`,
  code: `class MedicineCabinet {
  private inventory = ["plasters"];
  #pin = "9035";

  open(pin: string): string {
    return pin === this.#pin ? this.inventory.join(", ") : "locked";
  }
}

const cabinet = new MedicineCabinet();
console.log(Object.keys(cabinet));
console.log("inventory" in cabinet, "#pin" in cabinet);
console.log(cabinet.open("9035"));`,
  compilerResult: `No errors.`,
  output: `[ 'inventory' ]
true false
plasters`,
  note: `private and # cannot be combined. The hash already says everything, and the compiler rejects an additional modifier.`,
  mistakes: [
    `Converting a whole code base from private to # without looking at proxies. Libraries that wrap your objects, for example for change tracking or mocking, may then fail.`,
    `Relying on # to hide a secret in the browser. The code and its data are on the user's machine, whatever you call the field.`
  ],
  edgeCases: [
    `With a target below ES2022, # fields are implemented with a WeakMap, which is noticeably slower in tight loops than an ordinary property.`
  ],
  subsections: [
    {
      heading: `4.1 The bracket loophole`,
      level: `intermediate`,
      paragraphs: [
        `Access to a private member with a dot is an error. With brackets and a string literal it is allowed: garage["free"]. This is intentional and gives tests and tools a way out, and the type is still known.`,
        `In normal code such a line is a warning sign. It works only until the next rename, and unlike as any at least that rename is then reported.`
      ],
      analogy: `There is a spare key under the flowerpot for emergencies. If the whole neighbourhood uses it daily, you may as well leave the door open.`,
      wrongCode: `class CoffeeGrinder {
  private turns = 0;
  #blade = "steel";
  grind(): void {
    this.turns += 1;
  }
}

const grinder = new CoffeeGrinder();
console.log(grinder["turns"]);
console.log(grinder["#blade"]);`,
      compilerError: `index.ts(11,13): error TS7053: Element implicitly has an 'any' type because expression of type '"#blade"' can't be used to index type 'CoffeeGrinder'.
  Property '#blade' does not exist on type 'CoffeeGrinder'.`,
      code: `class CoffeeGrinder {
  private turns = 0;
  grind(): void {
    this.turns += 1;
  }
}

const grinder = new CoffeeGrinder();
grinder.grind();
grinder.grind();
const turns: number = grinder["turns"];
console.log(turns);`,
      compilerResult: `No errors.`,
      output: `2`,
      note: `In the first version only the # line fails. For private members the brackets are an official emergency exit, for # there is none.`
    },
    {
      heading: `4.2 Private methods and accessors with a hash`,
      level: `intermediate`,
      paragraphs: [
        `The hash works for methods, getters, setters and static members too. A # method is not on the prototype and does not show up when you list the methods. Subclasses cannot override it, not even unintentionally.`,
        `That last point is important for base classes. With a private method written with the keyword, JavaScript subclasses can shadow it. With # the base class always calls its own version.`
      ],
      analogy: `A chef who adds the secret spice himself, behind closed doors, need not fear that the new assistant has swapped the jar.`,
      wrongCode: `class Invoice {
  constructor(private readonly net: number) {}
  #tax(): number {
    return this.net * 0.2;
  }
  total(): number {
    return this.net + this.#tax();
  }
}

console.log(new Invoice(50).#tax());`,
      compilerError: `index.ts(11,29): error TS18013: Property '#tax' is not accessible outside class 'Invoice' because it has a private identifier.`,
      code: `class Invoice {
  constructor(private readonly net: number) {}

  #tax(): number {
    return this.net * 0.2;
  }
  get #label(): string {
    return this.net > 1000 ? "large" : "normal";
  }
  summary(): string {
    return \`\${this.#label}: \${this.net + this.#tax()}\`;
  }
}

console.log(new Invoice(50).summary());
console.log(new Invoice(4000).summary());
console.log(Object.getOwnPropertyNames(Invoice.prototype));`,
      compilerResult: `No errors.`,
      output: `normal: 60
large: 4800
[ 'constructor', 'summary' ]`,
      note: `The list contains only constructor and summary. The tax calculation leaves no visible trace.`
    }
  ]
};
