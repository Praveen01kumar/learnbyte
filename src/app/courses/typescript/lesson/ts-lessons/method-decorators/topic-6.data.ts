import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `6. Building decorators that survive production`,
  level: `advanced`,
  paragraphs: [
    `A decorator that behaves in a demo can still be a nuisance in a real system. Three questions separate the good ones. What happens when the method throws? What happens when it is called while an earlier call is still running? What does somebody see in the debugger?`,
    `For errors the rule is: do not swallow them. If you add context, keep the original as cause, an option of the Error constructor since ES2022. Then a caller can still find out what really happened.`
  ],
  analogy: `A translator who does not understand a word should say so, and repeat the word. Leaving out the sentence is not a service.`,
  code: `function withContext<This, Args extends unknown[], Return>(
  method: (this: This, ...args: Args) => Return,
  context: ClassMethodDecoratorContext,
) {
  return function (this: This, ...args: Args): Return {
    try {
      return method.call(this, ...args);
    } catch (error) {
      throw new Error(\`\${String(context.name)}(\${args.join(", ")}) failed\`, { cause: error });
    }
  };
}

class CurrencyDesk {
  readonly #rates = new Map([["CHF", 0.95]]);

  @withContext
  toEuro(amount: number, currency: string): number {
    const rate = this.#rates.get(currency);
    if (rate === undefined) {
      throw new Error(\`no rate for \${currency}\`);
    }
    return amount / rate;
  }
}

const desk = new CurrencyDesk();
console.log(desk.toEuro(190, "CHF"));
try {
  desk.toEuro(10, "XYZ");
} catch (error) {
  if (error instanceof Error && error.cause instanceof Error) {
    console.log(\`\${error.message} <- \${error.cause.message}\`);
  }
}`,
  compilerResult: `No errors.`,
  output: `200
toEuro(10, XYZ) failed <- no rate for XYZ`,
  note: `This wrapper is for synchronous methods. On an async method the catch block would never see the rejection, so you would need an async version as shown earlier.`,
  mistakes: [
    `Catching every error in a wrapper and returning undefined. The declared return type then lies to all callers.`,
    `Logging all arguments. Sooner or later a password or a token is among them.`
  ],
  edgeCases: [
    `The function name in stack traces is that of your wrapper, usually anonymous. Setting name with Object.defineProperty makes traces readable.`
  ],
  subsections: [
    {
      heading: `6.1 Caching results by argument`,
      level: `advanced`,
      paragraphs: [
        `A cache needs a key, and the key decides whether the cache is correct. For a single string or number argument use the value itself. For several arguments people like JSON.stringify, which works for plain data and fails for objects with methods, for Map and for circular structures.`,
        `The version below restricts itself to one primitive key and keeps one Map per instance. Results are shared between calls, so returning a mutable object means that a caller can alter the cached value.`
      ],
      analogy: `The information desk keeps notes of questions it has answered. That works well for "when does the museum open" and badly for "what is the weather".`,
      code: `function cached<This extends object, Key extends string | number, Value>(
  method: (this: This, key: Key) => Value,
  _context: ClassMethodDecoratorContext<This>,
) {
  const stores = new WeakMap<This, Map<Key, Value>>();
  return function (this: This, key: Key): Value {
    const store = stores.get(this) ?? new Map<Key, Value>();
    stores.set(this, store);
    const known = store.get(key);
    if (known !== undefined || store.has(key)) {
      return known as Value;
    }
    const value = method.call(this, key);
    store.set(key, value);
    return value;
  };
}

class Atlas {
  lookups = 0;

  @cached
  elevation(place: string): number {
    this.lookups += 1;
    return place.length * 111;
  }
}

const atlas = new Atlas();
console.log(atlas.elevation("Bergen"), atlas.elevation("Bergen"), atlas.elevation("Oslo"));
console.log("real lookups:", atlas.lookups);`,
      compilerResult: `No errors.`,
      output: `666 666 444
real lookups: 2`,
      note: `There is no limit and no expiry here. For anything that runs for days, add a maximum size, or the cache becomes a slow memory leak.`
    },
    {
      heading: `6.2 Testing a decorated method`,
      level: `advanced`,
      paragraphs: [
        `You have two things to test: the wrapper and the method. Test the wrapper once, on a tiny class made for the test. Then test your real methods for what they do, and do not repeat the behaviour of the wrapper in each of them.`,
        `Calling the decorator function directly is also possible, but in the standard system you would need to build a context object. A small class with the @ line is shorter and tests what really happens.`
      ],
      analogy: `A lock maker tests a lock on a board on his bench, not on the door of each customer. At the customer's he checks that the door closes.`,
      code: `import { strictEqual } from "node:assert";

function clampedPercent<This, Args extends unknown[]>(
  method: (this: This, ...args: Args) => number,
  _context: ClassMethodDecoratorContext,
) {
  return function (this: This, ...args: Args): number {
    return Math.min(100, Math.max(0, method.call(this, ...args)));
  };
}

class Probe {
  @clampedPercent
  echo(value: number): number {
    return value;
  }
}

const probe = new Probe();
const cases: [number, number][] = [[-5, 0], [0, 0], [42, 42], [100, 100], [250, 100]];
for (const [input, expected] of cases) {
  strictEqual(probe.echo(input), expected);
}
console.log(\`\${cases.length} cases passed\`);`,
      compilerResult: `No errors.`,
      output: `5 cases passed`,
      note: `Include the edges in such a test. A wrapper that clamps, rounds or trims is wrong at the borders first.`
    }
  ]
};
