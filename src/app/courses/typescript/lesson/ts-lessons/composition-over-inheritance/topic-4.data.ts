import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `4. Wrapping objects instead of stacking subclasses`,
  level: `advanced`,
  paragraphs: [
    `Strategies replace one step in the middle. Another family of subclasses adds something before or after the parent's method: caching, logging, measuring, checking permissions. The object-based counterpart is a wrapper. It implements the same interface as the thing it wraps, holds it in a field, does its extra work and forwards the call.`,
    `Books call it the decorator pattern. That has nothing to do with the @decorator syntax, although the intention is related. Here it is only an object holding another of the same type.`,
    `Because the wrapper has the same type outside and inside, you can wrap a wrapper. Three features written once can be combined in any subset at the place where the program is assembled. As subclasses, the same freedom would take seven classes.`
  ],
  analogy: `A letter goes into an envelope, the envelope into a waterproof sleeve. The postman handles the outermost layer as he handles any letter. What is inside has not been altered.`,
  wrongCode: `interface RateLookup {
  rate(currency: string): number;
}

class LoggedLookup implements RateLookup {
  constructor(private readonly inner: RateLookup) {}
  rate(currency: string): string {
    return \`looked up \${this.inner.rate(currency)}\`;
  }
}`,
  compilerError: `index.ts(7,3): error TS2416: Property 'rate' in type 'LoggedLookup' is not assignable to the same property in base type 'RateLookup'.
  Type '(currency: string) => string' is not assignable to type '(currency: string) => number'.
    Type 'string' is not assignable to type 'number'.`,
  code: `interface RateLookup {
  rate(currency: string): number;
}

class TableLookup implements RateLookup {
  reads = 0;
  private readonly table = new Map([["USD", 1.08], ["JPY", 162]]);
  rate(currency: string): number {
    this.reads += 1;
    const found = this.table.get(currency);
    if (found === undefined) throw new Error(\`no rate for \${currency}\`);
    return found;
  }
}

class CachedLookup implements RateLookup {
  private readonly known = new Map<string, number>();
  constructor(private readonly inner: RateLookup) {}
  rate(currency: string): number {
    const hit = this.known.get(currency);
    if (hit !== undefined) return hit;
    const fresh = this.inner.rate(currency);
    this.known.set(currency, fresh);
    return fresh;
  }
}

class FallbackLookup implements RateLookup {
  constructor(private readonly inner: RateLookup, private readonly fallback: number) {}
  rate(currency: string): number {
    try {
      return this.inner.rate(currency);
    } catch {
      return this.fallback;
    }
  }
}

const table = new TableLookup();
const rates: RateLookup = new FallbackLookup(new CachedLookup(table), 1);
console.log(rates.rate("USD"), rates.rate("USD"), rates.rate("XYZ"));
console.log("table reads:", table.reads);`,
  compilerResult: `No errors.`,
  output: `1.08 1.08 1
table reads: 2`,
  note: `CachedLookup caches any RateLookup, including ones that do not exist yet. A CachedTableLookup subclass would cache a single class.`,
  mistakes: [
    `Letting a wrapper change the meaning of the result. Whoever receives a RateLookup has to be able to trust it.`,
    `Wrapping a class with thirty public methods. You would have to forward them all. Extract the two methods callers use into an interface first.`
  ],
  edgeCases: [
    `A wrapper is a different object from what it wraps. Comparisons with === and instanceof checks for the inner class fail on it.`
  ],
  subsections: [
    {
      heading: `4.1 Choosing the order of the layers`,
      level: `intermediate`,
      paragraphs: [
        `The layers run from the outside in, and swapping two of them can change the result. Put a cache outside a counter, and the counter sees only misses. Put the counter outside, and it sees all calls. Neither is wrong, they answer different questions.`,
        `Write the assembly in one function with a telling name. That gives the order a home, and a reader finds the full stack at a glance.`
      ],
      analogy: `Umbrella over raincoat, or raincoat over umbrella? Both consist of the same two items. One of them works.`,
      code: `type Search = (term: string) => string[];

const catalogue: Search = (term) => ["oak table", "oak chair", "pine shelf"].filter((name) => name.includes(term));

function countingCalls(inner: Search, counter: { calls: number }): Search {
  return (term) => {
    counter.calls += 1;
    return inner(term);
  };
}

function caching(inner: Search): Search {
  const known = new Map<string, string[]>();
  return (term) => {
    const result = known.get(term) ?? inner(term);
    known.set(term, result);
    return result;
  };
}

const misses = { calls: 0 };
const cacheOutside = caching(countingCalls(catalogue, misses));
const everything = { calls: 0 };
const cacheInside = countingCalls(caching(catalogue), everything);

for (const term of ["oak", "oak", "pine"]) {
  cacheOutside(term);
  cacheInside(term);
}
console.log("cache outside, counted:", misses.calls);
console.log("cache inside, counted:", everything.calls);`,
      compilerResult: `No errors.`,
      output: `cache outside, counted: 2
cache inside, counted: 3`,
      note: `For an interface with a single method, a function type does the job of the class and the wrapper shrinks to a function that returns a function.`
    },
    {
      heading: `4.2 A wrapper that is only partly different`,
      level: `advanced`,
      paragraphs: [
        `If the interface has five members and you change one, the other four are plain forwarding. For objects made of closures or arrow-function properties, spreading the inner object and overriding one property is a short alternative.`,
        `Be careful with class instances. Their methods are on the prototype and spread leaves them behind. The compiler knows about that: the type of the spread lacks the methods, so an attempt to return it as the interface fails.`
      ],
      analogy: `To correct one line in a contract you can copy the contract and change the line. If half of its content is "see the wall in our office", the copy is worth little.`,
      wrongCode: `interface Thermometer {
  celsius(): number;
  place(): string;
}

class CellarThermometer implements Thermometer {
  celsius(): number {
    return 11;
  }
  place(): string {
    return "cellar";
  }
}

const calibrated: Thermometer = {
  ...new CellarThermometer(),
  celsius: () => 11.4,
};`,
      compilerError: `index.ts(15,7): error TS2741: Property 'place' is missing in type '{ celsius: () => number; }' but required in type 'Thermometer'.`,
      code: `interface Thermometer {
  readonly celsius: () => number;
  readonly place: () => string;
}

const atticThermometer = (): Thermometer => ({
  celsius: () => 27,
  place: () => "attic",
});

function calibrate(inner: Thermometer, offset: number): Thermometer {
  return { ...inner, celsius: () => inner.celsius() + offset };
}

const corrected = calibrate(calibrate(atticThermometer(), 0.5), 0.25);
console.log(\`\${corrected.place()}: \${corrected.celsius()} C\`);`,
      compilerResult: `No errors.`,
      output: `attic: 27.75 C`,
      note: `Declaring the members as function-valued properties signals that implementations carry them on the object itself. It is a hint for readers, since TypeScript treats both notations as compatible.`
    }
  ]
};
