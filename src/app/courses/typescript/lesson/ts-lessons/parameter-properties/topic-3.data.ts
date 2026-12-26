import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `3. Collaborators: where the shorthand shines`,
  level: `intermediate`,
  paragraphs: [
    `Classes in larger programs seldom hold only data. They hold other objects: something that stores orders, something that sends messages, something that knows the time. Those collaborators arrive through the constructor, they are kept for the whole life of the object, and nobody replaces them. That description matches private readonly word for word.`,
    `The constructor signature then doubles as a list of requirements. Anyone who wants to use the class sees at a glance what it needs, and the compiler rejects a call that leaves something out.`,
    `Type the parameters with interfaces when you want to be able to swap the implementation. The shorthand does not care whether the type is a class, an interface or a function type.`
  ],
  analogy: `A surgeon enters the theatre and finds the tools laid out on a tray. She does not run to the storage room mid-operation. A missing instrument is noticed before anyone begins.`,
  wrongCode: `interface SeatStore {
  free(row: string): number;
}

class SeatFinder {
  constructor(
    private readonly store: SeatStore,
    private readonly log: (line: string) => void,
  ) {}
}

const finder = new SeatFinder({ free: () => 4 });`,
  compilerError: `index.ts(12,16): error TS2554: Expected 2 arguments, but got 1.`,
  code: `interface SeatStore {
  free(row: string): number;
}

class SeatFinder {
  constructor(
    private readonly store: SeatStore,
    private readonly log: (line: string) => void,
  ) {}

  find(rows: readonly string[], people: number): string | undefined {
    const row = rows.find((name) => this.store.free(name) >= people);
    this.log(\`asked for \${people}, got \${row ?? "nothing"}\`);
    return row;
  }
}

const seats = new Map([["A", 1], ["B", 5]]);
const finder = new SeatFinder(
  { free: (row) => seats.get(row) ?? 0 },
  (line) => console.log("log:", line),
);
console.log(finder.find(["A", "B"], 3));
console.log(finder.find(["A", "B"], 9));`,
  compilerResult: `No errors.`,
  output: `log: asked for 3, got B
B
log: asked for 9, got nothing
undefined`,
  note: `A constructor with eight collaborators is hard to ignore, and that is useful. It usually tells you that the class does two jobs.`,
  mistakes: [
    `Marking collaborators public so that a test can replace them. Pass a different one to the constructor and leave the field private.`,
    `Doing real work in the constructor with the collaborators, such as loading data. Creating the object then has side effects and cannot be awaited.`
  ],
  edgeCases: [
    `The stored reference is the same object the caller has. If the caller changes a shared settings object afterwards, your class sees the change.`
  ],
  subsections: [
    {
      heading: `3.1 How Angular and NestJS use it`,
      level: `intermediate`,
      paragraphs: [
        `Frameworks with dependency injection create your classes for you. They look at the constructor to find out which services to pass in, and parameter properties are the conventional way to keep them. In Angular 16 a component typically has constructor(private readonly http: HttpClient) {} and nothing else in it.`,
        `An injector needs something that exists at runtime to look services up by. A class qualifies, an interface does not. The miniature container below shows the principle without a framework.`
      ],
      analogy: `In a company canteen you hold out your badge and get the meal that was ordered for you. The badge has to be a real object. "I am the sort of person who eats soup" would not work.`,
      wrongCode: `interface Mailer {
  send(text: string): void;
}

class Container {
  get<T>(token: new () => T): T {
    return new token();
  }
}

const mailer = new Container().get(Mailer);`,
      compilerError: `index.ts(11,36): error TS2693: 'Mailer' only refers to a type, but is being used as a value here.`,
      code: `class PriceList {
  private readonly prices = new Map([["soup", 4.5], ["bread", 1.2]]);
  of(item: string): number {
    return this.prices.get(item) ?? 0;
  }
}

class Container {
  private readonly made = new Map<object, object>();
  get<T extends object>(token: new () => T): T {
    const existing = this.made.get(token);
    if (existing instanceof token) {
      return existing;
    }
    const created = new token();
    this.made.set(token, created);
    return created;
  }
}

class CanteenTill {
  constructor(private readonly prices: PriceList) {}
  total(items: readonly string[]): number {
    return items.reduce((sum, item) => sum + this.prices.of(item), 0);
  }
}

const container = new Container();
const till = new CanteenTill(container.get(PriceList));
console.log(till.total(["soup", "bread", "bread"]).toFixed(2));
console.log(container.get(PriceList) === container.get(PriceList));`,
      compilerResult: `No errors.`,
      output: `6.90
true`,
      note: `For an interface, both frameworks offer tokens: an InjectionToken in Angular, a string or symbol token in NestJS.`
    },
    {
      heading: `3.2 Fakes in tests stay simple`,
      level: `intermediate`,
      paragraphs: [
        `Because the class asks for what it needs, a test hands in something small. No mocking library is involved, only an object literal that fits the interface. If the literal misses a method, you hear about it from the compiler.`,
        `One warning. If the parameter type is a class with private members, an object literal does not fit, since private members make the comparison depend on the declaration. An interface in the constructor avoids that.`
      ],
      analogy: `A flight simulator has no engines. The pilot trains with it because every switch she touches is where it should be.`,
      wrongCode: `class TidalService {
  private readonly cache = new Map<string, number>();
  height(harbour: string): number {
    return this.cache.get(harbour) ?? 0;
  }
}

class BoatPlanner {
  constructor(private readonly tides: TidalService) {}
}

const planner = new BoatPlanner({ height: () => 2.4 });`,
      compilerError: `index.ts(12,33): error TS2345: Argument of type '{ height: () => number; }' is not assignable to parameter of type 'TidalService'.
  Property 'cache' is missing in type '{ height: () => number; }' but required in type 'TidalService'.`,
      code: `interface TideSource {
  height(harbour: string): number;
}

class BoatPlanner {
  constructor(
    private readonly tides: TideSource,
    private readonly draughtMetres: number,
  ) {}

  canEnter(harbour: string): boolean {
    return this.tides.height(harbour) > this.draughtMetres + 0.5;
  }
}

const asked: string[] = [];
const fakeTides: TideSource = {
  height(harbour) {
    asked.push(harbour);
    return harbour === "Whitby" ? 2.4 : 0.9;
  },
};

const planner = new BoatPlanner(fakeTides, 1.5);
console.log(planner.canEnter("Whitby"), planner.canEnter("Staithes"));
console.log(asked);`,
      compilerResult: `No errors.`,
      output: `true false
[ 'Whitby', 'Staithes' ]`,
      note: `The fake doubles as a recorder. Checking asked tells you which harbours the planner looked up.`
    }
  ]
};
