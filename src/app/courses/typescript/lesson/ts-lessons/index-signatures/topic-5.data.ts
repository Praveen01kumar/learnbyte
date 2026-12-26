import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `5. Assignability, readonly and classes`,
  level: `advanced`,
  paragraphs: [
    `Which objects may be passed where an index signature is required? Object literals and values whose type is a type alias are accepted if all known properties fit. TypeScript calls this an implicit index signature. Values whose type is an interface are rejected, even with the same properties, and the message says that the index signature is missing.`,
    `The reason is that interfaces are open. Another file could add a property through declaration merging, and that property might not fit. An alias is closed, so the compiler can check all properties once and be done.`,
    `In practice you meet this when you hand a nicely declared interface to a function that takes a dictionary. Change the interface to a type, spread it into a new object, or make the function generic.`
  ],
  analogy: `A bouncer lets in a group whose list is complete and signed. A group with a list that says "and possibly others" has to wait, even if everyone standing there is fine.`,
  wrongCode: `interface MarathonSplits {
  first: number;
  second: number;
}

function total(times: { [part: string]: number }): number {
  return Object.values(times).reduce((sum, time) => sum + time, 0);
}

const splits: MarathonSplits = { first: 95, second: 101 };
console.log(total(splits));`,
  compilerError: `index.ts(11,19): error TS2345: Argument of type 'MarathonSplits' is not assignable to parameter of type '{ [part: string]: number; }'.
  Index signature for type 'string' is missing in type 'MarathonSplits'.`,
  code: `type MarathonSplits = {
  first: number;
  second: number;
};

interface RelayTimes {
  opener: number;
  closer: number;
}

function total(times: { [part: string]: number }): number {
  return Object.values(times).reduce((sum, time) => sum + time, 0);
}

const splits: MarathonSplits = { first: 95, second: 101 };
const relay: RelayTimes = { opener: 48, closer: 51 };

console.log(total(splits));
console.log(total({ ...relay }));`,
  compilerResult: `No errors.`,
  output: `196
99`,
  note: `The spread helps because the new object has an anonymous object type and no interface behind it.`,
  mistakes: [
    `Adding an index signature to the interface to make the call compile. It weakens the type everywhere else.`,
    `Casting with as. The spread is just as short and stays checked.`
  ],
  edgeCases: [
    `keyof applied to a type with a string signature gives string | number, because numeric keys are accepted as well.`
  ],
  subsections: [
    {
      heading: `5.1 Read-only dictionaries`,
      level: `intermediate`,
      paragraphs: [
        `Put readonly in front of the signature and entries can be read but neither assigned nor deleted through this type. The compiler answers with TS2542. It is the dictionary counterpart of a readonly array, and it suits lookup tables and parameters that a function promises not to change.`,
        `As always with readonly, it restricts this view of the object. Somebody with a writable reference can still change the contents.`
      ],
      analogy: `The price list behind glass at the ferry terminal is for reading. The person with the key to the case can change it, and you will see the new prices.`,
      wrongCode: `interface Tariff {
  readonly [zone: string]: number;
}

function discount(tariff: Tariff): void {
  tariff.harbour = 0;
  delete tariff.island;
}`,
      compilerError: `index.ts(6,3): error TS2542: Index signature in type 'Tariff' only permits reading.
index.ts(7,10): error TS2542: Index signature in type 'Tariff' only permits reading.`,
      code: `interface Tariff {
  readonly [zone: string]: number;
}

function withDiscount(tariff: Tariff, percent: number): Tariff {
  const entries = Object.entries(tariff).map(
    ([zone, price]): [string, number] => [zone, price * (1 - percent / 100)],
  );
  return Object.fromEntries(entries);
}

const winter: Tariff = { harbour: 40, island: 90 };
const spring = withDiscount(winter, 10);
console.log(spring);
console.log(winter);`,
      compilerResult: `No errors.`,
      output: `{ harbour: 36, island: 81 }
{ harbour: 40, island: 90 }`,
      note: `For a table that must not change at runtime either, wrap the literal in Object.freeze.`
    },
    {
      heading: `5.2 Index signatures in classes`,
      level: `advanced`,
      paragraphs: [
        `A class can declare a signature too. All its members then have to fit, methods included, so a class with [key: string]: number cannot even have a method. That makes the feature awkward for instances, and a private Map inside the class is nearly always nicer.`,
        `Static index signatures (4.3) are allowed as well. They describe a class whose static properties are added dynamically, which is unusual outside of older libraries.`
      ],
      analogy: `If a club rule says "everything in this cupboard is a trophy", the broom has to go. Even the shelf would be a violation if you took the sign literally.`,
      wrongCode: `class Glossary {
  [term: string]: string;

  size(): number {
    return Object.keys(this).length;
  }
}`,
      compilerError: `index.ts(4,3): error TS2411: Property 'size' of type '() => number' is not assignable to 'string' index type 'string'.`,
      code: `class Glossary {
  private readonly terms = new Map<string, string>();

  define(term: string, meaning: string): this {
    this.terms.set(term.toLowerCase(), meaning);
    return this;
  }

  explain(term: string): string {
    return this.terms.get(term.toLowerCase()) ?? \`no entry for \${term}\`;
  }

  toObject(): { readonly [term: string]: string } {
    return Object.fromEntries(this.terms);
  }
}

const sailing = new Glossary().define("Leeward", "away from the wind").define("Tack", "to turn into the wind");
console.log(sailing.explain("LEEWARD"));
console.log(sailing.explain("anchor"));
console.log(sailing.toObject());`,
      compilerResult: `No errors.`,
      output: `away from the wind
no entry for anchor
{ leeward: 'away from the wind', tack: 'to turn into the wind' }`,
      note: `The class offers a dictionary view through toObject, and its own methods never compete with the terms.`
    },
    {
      heading: `5.3 Generic helpers for dictionaries`,
      level: `advanced`,
      paragraphs: [
        `Helpers such as "transform all values" should work for every value type. Write the signature with a type parameter, and let the compiler infer it from the argument.`,
        `If the helper should remember the exact keys of its argument, an index signature is too weak, because it forgets names. Use a type parameter for the key and a mapped type for the result.`
      ],
      analogy: `A photo shop that enlarges pictures does not care what is on them. A good one also gives them back in the same labelled envelopes.`,
      wrongCode: `function mapValues<V, R>(
  source: { [key: string]: V },
  change: (value: V) => R,
): { [key: string]: R } {
  const entries = Object.entries(source).map(([key, value]): [string, R] => [key, change(value)]);
  return Object.fromEntries(entries);
}

const heights = mapValues({ oak: 21, birch: 14 }, (metres) => \`\${metres} m\`);
const lengths: number = heights.oak;`,
      compilerError: `index.ts(10,7): error TS2322: Type 'string' is not assignable to type 'number'.`,
      code: `function mapValues<V, R>(
  source: { [key: string]: V },
  change: (value: V) => R,
): { [key: string]: R } {
  const entries = Object.entries(source).map(([key, value]): [string, R] => [key, change(value)]);
  return Object.fromEntries(entries);
}

function mapKnown<K extends string, V, R>(
  source: { [key in K]: V },
  change: (value: V) => R,
): { [key in K]: R } {
  return mapValues<V, R>(source, change) as { [key in K]: R };
}

const loose = mapValues({ oak: 21, birch: 14 }, (metres) => \`\${metres} m\`);
const exact = mapKnown({ oak: 21, birch: 14 }, (metres) => metres * 3.28);

console.log(loose.oak, loose.willow);
console.log(exact.birch.toFixed(1));`,
      compilerResult: `No errors.`,
      output: `21 m undefined
45.9`,
      note: `loose.willow compiles and prints undefined. exact.willow would be a compile error, because mapKnown kept the names.`
    }
  ]
};
