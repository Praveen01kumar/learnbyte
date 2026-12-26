import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `3. Static factory methods`,
  level: `intermediate`,
  paragraphs: [
    `A constructor has limits: it has one name, it must return an instance of its class, and it cannot be async. A static method that returns an instance has none of these. It can be called fromCsv, today or empty, it can return undefined for bad input, and it can return a promise.`,
    `With a private constructor the factories become the only way in. Every instance has then passed through one of a few well-named doors. The constructors lesson goes further into that pattern. What concerns us here is the static side: how such methods are named, typed and used.`,
    `By convention, from and of convert something into an instance, parse deals with text and may fail, and create is for everything else.`
  ],
  analogy: `A bakery sells "a wedding cake for forty" and "a birthday cake for a child". Both come from the same kitchen. Asking for "a cake with parameters 40, 3, true" gets you a puzzled look.`,
  wrongCode: `class PaintMix {
  private constructor(readonly red: number, readonly green: number, readonly blue: number) {}

  static grey(level: number): PaintMix {
    return new PaintMix(level, level, level);
  }
}

const wall = new PaintMix(200, 200, 200);`,
  compilerError: `index.ts(9,14): error TS2673: Constructor of class 'PaintMix' is private and only accessible within the class declaration.`,
  code: `class PaintMix {
  private constructor(readonly red: number, readonly green: number, readonly blue: number) {}

  static grey(level: number): PaintMix {
    return new PaintMix(level, level, level);
  }

  static between(a: PaintMix, b: PaintMix): PaintMix {
    const middle = (x: number, y: number) => Math.round((x + y) / 2);
    return new PaintMix(middle(a.red, b.red), middle(a.green, b.green), middle(a.blue, b.blue));
  }

  toString(): string {
    return \`rgb(\${this.red}, \${this.green}, \${this.blue})\`;
  }
}

const light = PaintMix.grey(220);
const dark = PaintMix.grey(41);
console.log(\`\${light} + \${dark} = \${PaintMix.between(light, dark)}\`);`,
  compilerResult: `No errors.`,
  output: `rgb(220, 220, 220) + rgb(41, 41, 41) = rgb(131, 131, 131)`,
  note: `Annotate the return type of a factory. It is part of the public contract, and it stops an accidental change to the body from leaking out.`,
  mistakes: [
    `Giving a factory a vague name such as getInstance or make when it does something specific.`,
    `Letting a factory silently return a half-valid object. Return undefined, a result object, or throw.`
  ],
  edgeCases: [
    `A constructor cannot await. A static async method can load data first and then construct, so the object is complete from the start.`
  ],
  subsections: [
    {
      heading: `3.1 Parsing that can fail`,
      level: `intermediate`,
      paragraphs: [
        `Text from a file or a form may be wrong, and the caller should be forced to think about it. If the factory returns Flight | undefined, strictNullChecks makes sure that nobody uses the result unchecked.`,
        `When the reason matters, return a small union with either the value or a message. Throwing is right if bad input means a programming error and not a user's typo.`
      ],
      analogy: `The coin tester in a ticket machine drops a washer into the return tray. It does not print a ticket marked "possibly paid".`,
      wrongCode: `class FlightNumber {
  private constructor(readonly airline: string, readonly digits: number) {}

  static parse(text: string): FlightNumber | undefined {
    const match = /^([A-Z]{2})(\\d{1,4})$/.exec(text);
    return match ? new FlightNumber(match[1], Number(match[2])) : undefined;
  }
}

console.log(FlightNumber.parse("SK 4035").airline);`,
      compilerError: `index.ts(10,13): error TS2532: Object is possibly 'undefined'.`,
      code: `class FlightNumber {
  private constructor(readonly airline: string, readonly digits: number) {}

  static parse(text: string): FlightNumber | undefined {
    const match = /^([A-Z]{2})(\\d{1,4})$/.exec(text.replace(/\\s/g, "").toUpperCase());
    return match ? new FlightNumber(match[1], Number(match[2])) : undefined;
  }
}

for (const text of ["sk 4035", "LH9", "gate 12"]) {
  const flight = FlightNumber.parse(text);
  console.log(text, "->", flight === undefined ? "not a flight" : \`\${flight.airline} no. \${flight.digits}\`);
}`,
      compilerResult: `No errors.`,
      output: `sk 4035 -> SK no. 4035
LH9 -> LH no. 9
gate 12 -> not a flight`,
      note: `parse(...) followed by filter gives you an array that still contains undefined in its type. Collect the results in a for...of loop with an if when you need FlightNumber[].`
    },
    {
      heading: `3.2 Async factories`,
      level: `intermediate`,
      paragraphs: [
        `Some objects make no sense before data has arrived. If you load in the constructor, you hand out an object that is not ready, and each method has to check for that. An async static method turns it round: load first, then call the constructor with complete data.`,
        `The return type is Promise<Dictionary>. The compiler rejects code that forgets to await, because a promise has no lookup method.`
      ],
      analogy: `A restaurant opens its doors when the kitchen is ready. Letting guests in at noon and telling every one of them "not yet" is the other option.`,
      wrongCode: `class Dictionary {
  private constructor(private readonly words: ReadonlyMap<string, string>) {}

  static async load(read: () => Promise<string>): Promise<Dictionary> {
    const lines = (await read()).split("\\n");
    return new Dictionary(new Map(lines.map((line) => [line.slice(0, 3), line.slice(4)])));
  }

  lookup(word: string): string {
    return this.words.get(word) ?? "?";
  }
}

const dictionary = Dictionary.load(async () => "hus house");
console.log(dictionary.lookup("hus"));`,
      compilerError: `index.ts(15,24): error TS2339: Property 'lookup' does not exist on type 'Promise<Dictionary>'.`,
      code: `class Dictionary {
  private constructor(private readonly words: ReadonlyMap<string, string>) {}

  static async load(read: () => Promise<string>): Promise<Dictionary> {
    const words = new Map<string, string>();
    for (const line of (await read()).split("\\n")) {
      const [word = "", meaning = "?"] = line.split("=");
      words.set(word, meaning);
    }
    return new Dictionary(words);
  }

  lookup(word: string): string {
    return this.words.get(word) ?? "?";
  }
}

const dictionary = await Dictionary.load(async () => "hus=house\\nfjell=mountain");
console.log(dictionary.lookup("fjell"), dictionary.lookup("sjokolade"));`,
      compilerResult: `No errors.`,
      output: `mountain ?`,
      note: `Passing in the read function keeps file access out of the class. In a test it returns a fixed string, as here.`
    }
  ]
};
