import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `5. Index signatures and records`,
  level: `advanced`,
  paragraphs: [
    `Types with an index signature can be looked up with the key type itself: Stock[string] is the type of any entry. For a Record with a union of keys you use the union or one of its members.`,
    `If an interface has named properties besides the index signature, a literal name finds the named one and string finds the general one. All named properties have to be compatible with the index signature, so the general lookup covers them.`,
    `As with arrays, the lookup says nothing about whether an entry is there. Stock["bolts"] is number even if the object is empty. The type describes entries that exist.`
  ],
  analogy: `"What is in the pigeonholes?" "Letters." That is a correct answer, and it does not promise that yours has one.`,
  wrongCode: `interface Stock {
  [article: string]: { pieces: number; shelf: string };
}

type StockEntry = Stock[string];

const bolts: StockEntry = { pieces: 400 };`,
  compilerError: `index.ts(7,7): error TS2741: Property 'shelf' is missing in type '{ pieces: number; }' but required in type '{ pieces: number; shelf: string; }'.`,
  code: `interface Stock {
  [article: string]: { pieces: number; shelf: string };
}

type StockEntry = Stock[string];

function isLow(entry: StockEntry, minimum = 50): boolean {
  return entry.pieces < minimum;
}

const stock: Stock = {
  bolts: { pieces: 400, shelf: "A3" },
  washers: { pieces: 12, shelf: "A4" },
};
const low = Object.entries(stock).filter(([, entry]) => isLow(entry));
console.log(low.map(([article, entry]) => \`\${article} on \${entry.shelf}\`));`,
  compilerResult: `No errors.`,
  output: `[ 'washers on A4' ]`,
  note: `If you find yourself writing Stock[string] more than twice, declare StockEntry as its own interface and build Stock from it.`,
  mistakes: [
    `Looking up a Record<"a" | "b", X> with string. The keys are a closed set, so string is refused.`,
    `Taking the entry type as proof that the entry exists.`
  ],
  edgeCases: [
    `An interface with only a number index signature can be looked up with number but not with string.`
  ],
  subsections: [
    {
      heading: `5.1 Lookups and noUncheckedIndexedAccess`,
      level: `advanced`,
      paragraphs: [
        `The option noUncheckedIndexedAccess adds undefined to expressions that read through an index signature or an array position. It does not touch indexed access types. With the option on, prices["tea"] is number | undefined in code, while Prices[string] in a type is still number.`,
        `That is useful. The type names what a present entry looks like, and the code has to prove that one is present.`
      ],
      analogy: `The label on a jar says "jam". Whether there is any left is something you find out by opening it.`,
      tsconfig: `{
  "compilerOptions": {
    "strict": true,
    "noUncheckedIndexedAccess": true
  }
}`,
      wrongCode: `type Prices = Record<string, number>;
type Price = Prices[string];

const prices: Prices = { tea: 2.8 };
const cocoa: Price = prices["cocoa"];`,
      compilerError: `index.ts(5,7): error TS2322: Type 'number | undefined' is not assignable to type 'number'.
  Type 'undefined' is not assignable to type 'number'.`,
      code: `type Prices = Record<string, number>;
type Price = Prices[string];

const prices: Prices = { tea: 2.8 };

function priceOrDefault(name: string, fallback: Price): Price {
  return prices[name] ?? fallback;
}

console.log(priceOrDefault("tea", 3));
console.log(priceOrDefault("cocoa", 3));`,
      compilerResult: `No errors.`,
      output: `2.8
3`,
      note: `Code that has to compile with and without the option should always handle the missing case. The check is harmless where the option is off.`
    },
    {
      heading: `5.2 All values of an object type`,
      level: `advanced`,
      paragraphs: [
        `Index a type with its own keys, T[keyof T], and you get the union of its property types. For an interface of settings that is rarely interesting. For an object of constants it is, because it gives you the union of all values.`,
        `Together with a mapped type it is the standard way to collect a result per key, which the overview lesson on advanced types explains. Here the direct use is enough.`
      ],
      analogy: `Empty all the drawers onto the table. You no longer know what came from where, but you see everything there is.`,
      wrongCode: `const statusCodes = { ok: 200, moved: 301, gone: 410 } as const;

type StatusCode = (typeof statusCodes)[keyof typeof statusCodes];

const code: StatusCode = 404;`,
      compilerError: `index.ts(5,7): error TS2322: Type '404' is not assignable to type 'StatusCode'.`,
      code: `const statusCodes = { ok: 200, moved: 301, gone: 410 } as const;

type StatusCode = (typeof statusCodes)[keyof typeof statusCodes];

function isKnown(code: number): code is StatusCode {
  return Object.values<number>(statusCodes).includes(code);
}

for (const code of [301, 404]) {
  console.log(code, isKnown(code) ? "known" : "not in the table");
}`,
      compilerResult: `No errors.`,
      output: `301 known
404 not in the table`,
      note: `Name the helper if you use it often: type ValueOf<T> = T[keyof T]. It reads better than repeating the long name twice.`
    }
  ]
};
