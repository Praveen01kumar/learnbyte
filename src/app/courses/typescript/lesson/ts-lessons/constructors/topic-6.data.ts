import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `6. Controlling who creates instances`,
  level: `advanced`,
  paragraphs: [
    `Public constructors are an open door: anyone can call new with whatever fits the types. For many classes that is fine. For some you want creation to go through one gate, for instance to check input, to reuse instances or to name the different ways of building.`,
    `Mark the constructor private and new works only inside the class body. Everyone else goes through a static method. With protected, subclasses can call it through super, while outside code still cannot use new.`,
    `The restriction exists at compile time only. The JavaScript output has an ordinary constructor, so do not regard it as a security measure. Its value is that every normal use in your codebase follows the same route.`
  ],
  analogy: `You do not walk into the mint and press your own coin. You go to the counter, where someone checks what you brought and hands you the finished product.`,
  wrongCode: `class PostalCode {
  private constructor(readonly value: string) {}
}

const code = new PostalCode("not a code");`,
  compilerError: `index.ts(5,14): error TS2673: Constructor of class 'PostalCode' is private and only accessible within the class declaration.`,
  code: `class PostalCode {
  private constructor(readonly value: string) {}

  static parse(input: string): PostalCode | undefined {
    const compact = input.replaceAll(" ", "").toUpperCase();
    return /^\\d{4}[A-Z]{2}$/.test(compact) ? new PostalCode(compact) : undefined;
  }
}

console.log(PostalCode.parse("1012 ab")?.value);
console.log(PostalCode.parse("hello")?.value);`,
  compilerResult: `No errors.`,
  output: `1012AB
undefined`,
  note: `From here on, a parameter of type PostalCode is evidence that the check has been done, and no function further inside needs to repeat it.`,
  mistakes: [
    `Making the constructor private and then exposing a create method that only forwards its arguments. That adds a layer and no benefit.`,
    `Building singletons this way in code that needs tests. A shared instance keeps its state from one test to the next.`
  ],
  edgeCases: [
    `A class whose constructors are all private cannot be extended from outside. If you want to allow subclasses but no direct instances, use protected or abstract.`
  ],
  subsections: [
    {
      heading: `6.1 Named static factories`,
      level: `intermediate`,
      paragraphs: [
        `A constructor is always called new Something, so it cannot tell you what the arguments mean. Static factories have names. They can return undefined or a union for expected failures, hand out an instance that already exists, or convert units on the way in.`,
        `Inside a static method, new this(...) would use the subclass when called on one. For a simple class write the name out. It is clearer, and it works with a private constructor.`
      ],
      analogy: `"Fahrenheit or Celsius?" is a question you do not need to ask if the two thermometers are labelled.`,
      wrongCode: `class Temperature {
  private constructor(readonly celsius: number) {}

  static fromCelsius(degrees: number): Temperature {
    return new Temperature(degrees);
  }
}

console.log(Temperature.fromKelvin(300).celsius);`,
      compilerError: `index.ts(9,25): error TS2339: Property 'fromKelvin' does not exist on type 'typeof Temperature'.`,
      code: `class Temperature {
  static readonly freezing = new Temperature(0);

  private constructor(readonly celsius: number) {}

  static fromCelsius(degrees: number): Temperature {
    return degrees === 0 ? Temperature.freezing : new Temperature(degrees);
  }

  static fromFahrenheit(degrees: number): Temperature {
    return Temperature.fromCelsius(((degrees - 32) * 5) / 9);
  }
}

console.log(Temperature.fromFahrenheit(212).celsius);
console.log(Temperature.fromFahrenheit(32) === Temperature.freezing);`,
      compilerResult: `No errors.`,
      output: `100
true`,
      note: `Returning an existing instance is only safe when the object is immutable, as it is here with a single readonly field.`
    },
    {
      heading: `6.2 Asynchronous creation`,
      level: `advanced`,
      paragraphs: [
        `A constructor cannot wait for anything. The usual workaround, an object with an init method that callers must remember, leaves you with a half-finished instance in the meantime. An async static factory solves it: gather the data first, then call the private constructor with everything ready.`,
        `The returned type is a promise of the instance. Nobody can get hold of the object before it is complete, and strictPropertyInitialization stays satisfied without tricks.`
      ],
      analogy: `A bakery does not hand you a cake tin and ask you to come back in an hour for the filling. You wait, and then you receive a cake.`,
      wrongCode: `class PriceList {
  constructor(readonly prices: Map<string, number>) {}

  static async load(): Promise<PriceList> {
    return new PriceList(new Map([["bread", 3]]));
  }
}

const list = PriceList.load();
console.log(list.prices.size);`,
      compilerError: `index.ts(10,18): error TS2339: Property 'prices' does not exist on type 'Promise<PriceList>'.`,
      code: `async function readRows(): Promise<string[]> {
  return ["bread=3.20", "butter=2.75"];
}

class PriceList {
  private constructor(private readonly prices: Map<string, number>) {}

  static async load(source: () => Promise<string[]>): Promise<PriceList> {
    const prices = new Map<string, number>();
    for (const row of await source()) {
      const [name, price] = row.split("=");
      prices.set(name, Number(price));
    }
    return new PriceList(prices);
  }

  priceOf(name: string): string {
    return this.prices.get(name)?.toFixed(2) ?? "not listed";
  }
}

const list = await PriceList.load(readRows);
console.log(list.priceOf("butter"), list.priceOf("jam"));`,
      compilerResult: `No errors.`,
      output: `2.75 not listed`,
      note: `Notice that load receives its source as a function. A test can pass two fixed rows, and no file or network is involved.`
    },
    {
      heading: `6.3 Constructor injection`,
      level: `advanced`,
      paragraphs: [
        `A class that creates its own helpers is tied to them. If a reminder service calls new SmtpMailer() internally, you cannot test it without sending mail. Constructor injection turns that round: the class lists what it needs as constructor parameters, typed as interfaces, and somebody else supplies it.`,
        `Because TypeScript is structural, any object of the right shape will do, including a literal in a test. Angular and NestJS automate the supplying part, but the principle needs no framework. A few lines at the start of the program that connect everything are often enough.`
      ],
      analogy: `A caterer who brings their own oven can only cook where it fits. One who asks for "a power socket and a table" can work in any hall.`,
      wrongCode: `interface Mailer {
  send(to: string, text: string): void;
}

class ReminderService {
  constructor(private readonly mailer: Mailer) {}
}

new ReminderService({ sendMail: () => {} });`,
      compilerError: `index.ts(9,23): error TS2345: Argument of type '{ sendMail: () => void; }' is not assignable to parameter of type 'Mailer'.
  Object literal may only specify known properties, and 'sendMail' does not exist in type 'Mailer'.`,
      code: `interface Mailer {
  send(to: string, text: string): void;
}
interface Clock {
  today(): string;
}

class ReminderService {
  constructor(private readonly mailer: Mailer, private readonly clock: Clock) {}

  remind(to: string, dueDate: string): boolean {
    if (dueDate > this.clock.today()) {
      return false;
    }
    this.mailer.send(to, \`due since \${dueDate}\`);
    return true;
  }
}

const outbox: string[] = [];
const service = new ReminderService(
  { send: (to, text) => outbox.push(\`\${to}: \${text}\`) },
  { today: () => "2026-05-10" },
);
console.log(service.remind("ada@example.com", "2026-05-01"), service.remind("bo@example.com", "2026-06-01"));
console.log(outbox);`,
      compilerResult: `No errors.`,
      output: `true false
[ 'ada@example.com: due since 2026-05-01' ]`,
      note: `Inject what is slow, random or external: clocks, network, storage. Injecting a plain helper that formats a date buys you nothing.`
    }
  ]
};
