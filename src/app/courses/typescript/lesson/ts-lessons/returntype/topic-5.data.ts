import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `5. ReturnType inside generic wrappers`,
  level: `advanced`,
  paragraphs: [
    `Wrappers accept a function and return a new one with extra behaviour: timing, caching, retrying. The obvious signature has one type parameter F for the function, and uses Parameters<F> and ReturnType<F> for the wrapper. For callers this works well. Inside the wrapper you hit a wall.`,
    `While F is open, ReturnType<F> is a conditional type that cannot be evaluated yet. The compiler refuses to accept a concrete value for it, since it cannot prove that the value fits for every possible F. So you see TS2322 for code that is obviously right.`,
    `There is an easier signature. Give the function two parameters, A for the arguments and R for the result, and type the argument as (...args: A) => R. Nothing is conditional any more, and the body checks without assertions. Reach for ReturnType in a wrapper only if you have to keep F itself, for instance to preserve extra properties of the function.`
  ],
  analogy: `If a sealed bid says "whatever the highest offer is, plus one", nobody can check it before all offers are opened. A bid with a number on it can be compared at once.`,
  wrongCode: `function logged<F extends (...args: never[]) => unknown>(fn: F) {
  return (...args: Parameters<F>): ReturnType<F> => {
    const result = fn(...args);
    console.log("result", result);
    return result;
  };
}`,
  compilerError: `index.ts(5,5): error TS2322: Type 'unknown' is not assignable to type 'ReturnType<F>'.`,
  code: `function logged<A extends unknown[], R>(name: string, fn: (...args: A) => R) {
  return (...args: A): R => {
    const result = fn(...args);
    console.log(\`\${name}(\${args.join(", ")}) = \${result}\`);
    return result;
  };
}

const volume = logged("volume", (width: number, height: number, depth: number) => width * height * depth);
const doubled = volume(2, 3, 4) * 2;
console.log(doubled);`,
  compilerResult: `No errors.`,
  output: `volume(2, 3, 4) = 24
48`,
  note: `With any in the constraint, the first version compiles, because calling fn then gives any. That any also passes every other check in the body, so you lose the compiler's help just where you write tricky code.`,
  mistakes: [
    `Asserting as ReturnType<F> on a value that did not come from calling fn. The assertion hides real mistakes.`,
    `Using Function as the constraint. It has no call signature that ReturnType could read, and you get TS2344.`
  ],
  edgeCases: [
    `Generic functions passed to a wrapper may lose their own type parameters when F is replaced by Parameters and ReturnType. The version with A and R keeps them in simple cases.`
  ],
  subsections: [
    {
      heading: `5.1 A cache keyed by argument`,
      level: `advanced`,
      paragraphs: [
        `Caching shows how the parts fit together. The Map stores results of type R under the argument. R is inferred from the wrapped function, which means that the cached value has the right type without any mention of ReturnType.`,
        `ReturnType comes back outside, where you want to name the type of the wrapper itself or of what it returns.`
      ],
      analogy: `A waiter who remembers that table four always drinks still water does not walk to the kitchen to ask. What he remembers is the same thing the kitchen would have said.`,
      wrongCode: `function cached<K, R>(compute: (key: K) => R) {
  const store = new Map<K, R>();
  return (key: K): R => store.get(key) ?? compute(key);
}

const wordCount = cached((text: string) => text.split(" ").length);
const count: string = wordCount("rain in the harbour");`,
      compilerError: `index.ts(7,7): error TS2322: Type 'number' is not assignable to type 'string'.`,
      code: `function cached<K, R>(compute: (key: K) => R) {
  const store = new Map<K, { value: R }>();
  const lookup = (key: K): R => {
    const hit = store.get(key) ?? { value: compute(key) };
    store.set(key, hit);
    return hit.value;
  };
  return Object.assign(lookup, { size: () => store.size });
}

const wordCount = cached((text: string) => {
  console.log("counting...");
  return text.split(" ").length;
});
type WordCount = ReturnType<typeof wordCount>;

const first: WordCount = wordCount("rain in the harbour");
console.log(first, wordCount("rain in the harbour"), "entries:", wordCount.size());`,
      compilerResult: `No errors.`,
      output: `counting...
4 4 entries: 1`,
      note: `Storing { value } and not the bare result keeps undefined and null cacheable. With store.get(key) ?? ... alone, a function that returns undefined would run every time.`
    },
    {
      heading: `5.2 A container of factories`,
      level: `advanced`,
      paragraphs: [
        `Small dependency containers map a name to a factory. Calling get("clock") should return what the clock factory produces. The type parameter N picks the name, and ReturnType<Factories[N]> is the result. Here you cannot switch to A and R, because the relation runs through a key.`,
        `Inside get one assertion is needed. The cache holds values of all kinds, and only the key tells which is which.`
      ],
      analogy: `At a museum cloakroom the number decides what you get back. The attendant does not know your umbrella, but number 31 was an umbrella when it came in.`,
      wrongCode: `const factories = {
  clock: () => ({ now: () => "09:30" }),
  mailer: () => ({ send: (to: string) => \`mail to \${to}\` }),
};
type Factories = typeof factories;

declare function get<N extends keyof Factories>(name: N): ReturnType<Factories[N]>;
get("mailer").now();`,
      compilerError: `index.ts(8,15): error TS2339: Property 'now' does not exist on type '{ send: (to: string) => string; }'.`,
      code: `const factories = {
  clock: () => ({ now: () => "09:30" }),
  mailer: () => ({ send: (to: string) => \`mail to \${to}\` }),
};
type Factories = typeof factories;
type Service<N extends keyof Factories> = ReturnType<Factories[N]>;

const instances = new Map<keyof Factories, Service<keyof Factories>>();

function get<N extends keyof Factories>(name: N): Service<N> {
  const existing = instances.get(name) ?? factories[name]();
  instances.set(name, existing);
  return existing as Service<N>;
}

console.log(get("clock").now());
console.log(get("mailer").send("crew@boat.example"));
console.log(get("clock") === get("clock"));`,
      compilerResult: `No errors.`,
      output: `09:30
mail to crew@boat.example
true`,
      note: `The assertion goes from the union of all services to the one that belongs to N. That is narrowing you can justify, since the key was used for both writing and reading.`
    }
  ]
};
