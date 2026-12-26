import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `3. Dependency injection from first principles`,
  level: `intermediate`,
  paragraphs: [
    `Dependency injection means that a class does not create its helpers itself. It lists them in the constructor, and somebody else passes them in. That makes classes easy to test. In a large application the "somebody else" is an injector: a function that looks at what a class needs, creates those things first and then calls new.`,
    `The injector has to know what the parameters want. Types cannot tell it, since they are erased. A parameter decorator can: @Inject(token) notes the token under class and position. The injector reads the notes, asks its table of providers for each token and passes the results in the right order.`,
    `Angular and NestJS add scopes, modules and a lot of error checking. The core is the forty lines below.`
  ],
  analogy: `A cook writes on his list what he needs: knife, stock, saffron. The kitchen porter collects the things and sets them in front of him in that order. The cook does not know which shop the saffron came from.`,
  code: `type Constructor<T> = new (...args: any[]) => T;

const wanted = new Map<object, Map<number, string>>();

function Inject(token: string) {
  return (target: object, _key: string | undefined, index: number): void => {
    wanted.set(target, (wanted.get(target) ?? new Map<number, string>()).set(index, token));
  };
}

class Injector {
  readonly #providers = new Map<string, () => unknown>();

  provide(token: string, create: () => unknown): this {
    this.#providers.set(token, create);
    return this;
  }

  create<T>(type: Constructor<T>): T {
    const tokens = [...(wanted.get(type) ?? [])].sort(([a], [b]) => a - b);
    return new type(...tokens.map(([, token]) => this.#resolve(type.name, token)));
  }

  #resolve(owner: string, token: string): unknown {
    const create = this.#providers.get(token);
    if (create === undefined) {
      throw new Error(\`\${owner} needs "\${token}", nobody provides it\`);
    }
    return create();
  }
}

class Kitchen {
  constructor(
    @Inject("chef") private readonly chef: string,
    @Inject("ovens") private readonly ovens: number,
  ) {}

  describe(): string {
    return \`\${this.chef} cooks with \${this.ovens} ovens\`;
  }
}

const injector = new Injector().provide("ovens", () => 3).provide("chef", () => "Marguerite");
console.log(injector.create(Kitchen).describe());
try {
  new Injector().create(Kitchen);
} catch (error) {
  console.log(error instanceof Error ? error.message : error);
}`,
  compilerResult: `No errors.`,
  output: `Marguerite cooks with 3 ovens
Kitchen needs "chef", nobody provides it`,
  note: `The error names the class and the token. Compare that with "Cannot read properties of undefined" ten calls later, and you know why frameworks invest so much in these messages.`,
  mistakes: [
    `Decorating some constructor parameters and forgetting one. In this simple version the arguments after it move up by one place. A real injector checks for gaps.`,
    `Asking the injector for things from inside a class. That hides the dependencies again, which injection was meant to show.`,
    `Importing an injected class with import type. The class is then not available as a value, and the emitted metadata contains the general Function in its place.`
  ],
  edgeCases: [
    `The injector is not checked by types here: provide("ovens", () => "three") compiles. The next subtopic closes this gap.`
  ],
  subsections: [
    {
      heading: `3.1 Typed tokens instead of strings`,
      level: `advanced`,
      paragraphs: [
        `A string token knows nothing about its value. Make the token an object with a type parameter, and provide can check that the value fits. The parameter exists for the compiler only, so the class needs a property that uses it, otherwise all tokens would look the same to the structural type system.`,
        `This is why Angular has the class InjectionToken. It also solves a second problem: two libraries may both choose the string "config", but two token objects are never equal.`
      ],
      analogy: `A cloakroom ticket with only the word "coat" fits every coat. A ticket with a number and a picture of the garment fits one, and the attendant sees at once if you are given the wrong thing.`,
      wrongCode: `class Token<T> {
  declare readonly valueType: T;
  constructor(readonly label: string) {}
}

function provide<T>(token: Token<T>, value: T): string {
  return \`\${token.label} = \${String(value)}\`;
}

const PORT = new Token<number>("port");
console.log(provide(PORT, "8080"));`,
      compilerError: `index.ts(11,27): error TS2345: Argument of type 'string' is not assignable to parameter of type 'number'.`,
      code: `class Token<T> {
  declare readonly valueType: T;
  constructor(readonly label: string) {}
}

const values = new Map<object, unknown>();
const slots = new Map<object, object[]>();

function provide<T>(token: Token<T>, value: T): void {
  values.set(token, value);
}

function Use<T>(token: Token<T>) {
  return (target: object, _key: string | undefined, index: number): void => {
    const list = slots.get(target) ?? [];
    list[index] = token;
    slots.set(target, list);
  };
}

interface Clock {
  hour(): number;
}
const CLOCK = new Token<Clock>("clock");
const GREETING = new Token<string>("greeting");

class Doorman {
  constructor(@Use(CLOCK) private readonly clock: Clock, @Use(GREETING) private readonly text: string) {}

  greet(): string {
    return this.clock.hour() < 12 ? \`\${this.text}, early bird\` : this.text;
  }
}

provide(CLOCK, { hour: () => 8 });
provide(GREETING, "Welcome");

const args = (slots.get(Doorman) ?? []).map((token) => values.get(token));
console.log(Reflect.construct(Doorman, args).greet());`,
      compilerResult: `No errors.`,
      output: `Welcome, early bird`,
      note: `Clock is an interface and still can be injected, because the token stands in for it at runtime. The compiler does not check, though, that the token at the @ sign matches the type of the parameter.`
    },
    {
      heading: `3.2 Letting the compiler write the tokens`,
      level: `advanced`,
      paragraphs: [
        `Often a parameter has a class as its type, and the class could be the token. With emitDecoratorMetadata the compiler emits exactly that: a list of parameter types under the key design:paramtypes. This is why NestJS services need no @Inject for ordinary classes, only a decorator on the class so that the compiler writes something.`,
        `The emitted code calls Reflect.metadata, normally supplied by the reflect-metadata package. A few lines replace it here to show what arrives. Interfaces cannot appear in the list, they come out as Object, and then you need a token again.`
      ],
      analogy: `If every ingredient has its name printed on the packet, the porter does not need a list. For herbs without a label you still have to write one.`,
      code: `type AnyClass = new (...args: any[]) => object;

const paramTypes = new Map<object, AnyClass[]>();
Object.assign(Reflect, {
  metadata: (key: string, value: AnyClass[]) => (target: object): void => {
    if (key === "design:paramtypes") {
      paramTypes.set(target, value);
    }
  },
});

function Service(_target: Function): void {}

function build<T extends object>(type: new (...args: any[]) => T): T {
  const needs = paramTypes.get(type) ?? [];
  console.log(\`\${type.name} needs [\${needs.map((need) => need.name).join(", ")}]\`);
  return new type(...needs.map((need) => build(need)));
}

@Service
class PriceList {
  readonly perKilo = 4;
}

@Service
class Scales {
  weigh(): number {
    return 2.5;
  }
}

@Service
class MarketStall {
  constructor(private readonly prices: PriceList, private readonly scales: Scales) {}

  total(): number {
    return this.prices.perKilo * this.scales.weigh();
  }
}

console.log(build(MarketStall).total());`,
      compilerResult: `No errors.`,
      output: `MarketStall needs [PriceList, Scales]
PriceList needs []
Scales needs []
10`,
      note: `@Service does nothing at all, and removing it breaks the program. The compiler only emits type metadata for decorated classes. That is the whole secret of an empty-looking @Injectable().`
    }
  ]
};
