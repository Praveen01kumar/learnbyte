import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `5. Caching with types intact`,
  level: `advanced`,
  paragraphs: [
    `A cache remembers the result for a key. Generic code can wrap it around any computation if the caller says how to get a key from the input. That function is worth its own parameter, since objects make bad keys: two equal objects are two different keys in a Map.`,
    `memoizeBy takes the key function and the computation, and returns a function with the signature of the computation. The key type can be anything a Map distinguishes sensibly: a string, a number, a literal union.`,
    `Beware of storing undefined. Checking get(key) !== undefined would run a computation that legitimately returned undefined again and again. has gives the right answer.`
  ],
  analogy: `An experienced librarian no longer walks to the shelf for a question she answered this morning. She recognises it by the subject, not by the coat of the person asking.`,
  wrongCode: `function memoizeBy<Input, Key, Output>(keyOf: (input: Input) => Key, compute: (input: Input) => Output) {
  const cache = new Map<Key, Output>();
  return (input: Input): Output => {
    const key = keyOf(input);
    if (!cache.has(key)) cache.set(key, compute(input));
    return cache.get(key);
  };
}`,
  compilerError: `index.ts(6,5): error TS2322: Type 'Output | undefined' is not assignable to type 'Output'.
  'Output' could be instantiated with an arbitrary type which could be unrelated to 'Output | undefined'.`,
  code: `function memoizeBy<Input, Key, Output>(keyOf: (input: Input) => Key, compute: (input: Input) => Output) {
  const cache = new Map<Key, { output: Output }>();
  return (input: Input): Output => {
    const key = keyOf(input);
    let entry = cache.get(key);
    if (entry === undefined) {
      entry = { output: compute(input) };
      cache.set(key, entry);
    }
    return entry.output;
  };
}

let computed = 0;
const travelTime = memoizeBy(
  (leg: { from: string; to: string }) => \`\${leg.from}>\${leg.to}\`,
  (leg) => {
    computed += 1;
    return (leg.from.length + leg.to.length) * 3;
  },
);

console.log(travelTime({ from: "Dam", to: "Artis" }), travelTime({ from: "Dam", to: "Artis" }));
console.log("computed", computed, "time(s)");`,
  compilerResult: `No errors.`,
  output: `24 24
computed 1 time(s)`,
  note: `Wrapping the value in a small object removes the ambiguity. If there is an entry, there is a value, whatever it is, and no assertion is needed.`,
  mistakes: [
    `Using JSON.stringify as universal key. It is slow for big inputs and depends on the order of properties.`,
    `Caching functions with side effects. The second call silently does nothing.`
  ],
  edgeCases: [
    `A cache without a limit is a memory leak with good intentions. For long-running processes plan a maximum size or an expiry.`
  ],
  subsections: [
    {
      heading: `5.1 A value computed at most once`,
      level: `intermediate`,
      paragraphs: [
        `The smallest cache has no key at all. lazy delays an expensive piece of work until somebody needs it and then keeps the result. Its type is as simple as can be: () => Value in, () => Value out.`,
        `Resist the temptation to return the value instead of a function. The type would then be Value, and the work would be done immediately.`
      ],
      analogy: `The emergency generator only starts when the power fails. Once it runs, nobody starts it again for each lamp.`,
      wrongCode: `function lazy<Value>(create: () => Value): () => Value {
  let saved: { value: Value } | undefined;
  return () => (saved ??= create()).value;
}`,
      compilerError: `index.ts(3,17): error TS2322: Type 'Value' is not assignable to type '{ value: Value; } | undefined'.
index.ts(3,37): error TS2339: Property 'value' does not exist on type 'Value | { value: Value; }'.
  Property 'value' does not exist on type 'Value'.`,
      code: `function lazy<Value>(create: () => Value): () => Value {
  let saved: { value: Value } | undefined;
  return () => (saved ??= { value: create() }).value;
}

const cityMap = lazy(() => {
  console.log("loading map");
  return new Map([["Dam", 1], ["Artis", 2]]);
});

console.log("app started");
console.log(cityMap().get("Artis"));
console.log(cityMap().size);`,
      compilerResult: `No errors.`,
      output: `app started
loading map
2
2`,
      note: `If create throws, nothing is saved, and the next call tries again. That is usually what you want.`
    },
    {
      heading: `5.2 Expiry with a clock you can control`,
      level: `advanced`,
      paragraphs: [
        `A cache with a time limit needs to know the time. If it calls Date.now directly, tests must wait. Pass the clock as an option with a default, and tests can turn it forward by hand.`,
        `The type parameters remain the same as before, key and value. Options go into an object, so that further ones can be added without changing existing calls.`
      ],
      analogy: `Milk cartons have a date on them. To find out whether the check at the till works, you do not wait two weeks. You change the date on the till.`,
      wrongCode: `class ExpiringCache<Key, Value> {
  private readonly entries = new Map<Key, { value: Value; until: number }>();
  constructor(private readonly options: { ttlMs: number; now?: () => number }) {}
  get(key: Key): Value | undefined {
    const entry = this.entries.get(key);
    return entry && entry.until > this.options.now() ? entry.value : undefined;
  }
}`,
      compilerError: `index.ts(6,35): error TS2722: Cannot invoke an object which is possibly 'undefined'.`,
      code: `class ExpiringCache<Key, Value> {
  private readonly entries = new Map<Key, { value: Value; until: number }>();
  private readonly now: () => number;

  constructor(private readonly ttlMs: number, options: { now?: () => number } = {}) {
    this.now = options.now ?? Date.now;
  }

  set(key: Key, value: Value): void {
    this.entries.set(key, { value, until: this.now() + this.ttlMs });
  }

  get(key: Key): Value | undefined {
    const entry = this.entries.get(key);
    if (entry === undefined) return undefined;
    if (entry.until > this.now()) return entry.value;
    this.entries.delete(key);
    return undefined;
  }
}

let time = 0;
const traffic = new ExpiringCache<string, { jamKm: number }>(1000, { now: () => time });
traffic.set("A10", { jamKm: 6 });

time = 900;
console.log(traffic.get("A10")?.jamKm);
time = 1000;
console.log(traffic.get("A10")?.jamKm);`,
      compilerResult: `No errors.`,
      output: `6
undefined`,
      note: `Whether an entry is still valid at exactly 1000 is a decision. Here it is not. Write such boundaries down in a test.`
    }
  ]
};
