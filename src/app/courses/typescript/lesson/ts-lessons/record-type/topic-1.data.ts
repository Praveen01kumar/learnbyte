import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `1. What Record describes`,
  level: `beginner`,
  paragraphs: [
    `Written out, the definition is one line: a mapped type that visits each member P of K and gives it a property of type T. So Record<"north" | "south", number> is just another way to write { north: number; south: number }. It is not a class or a container, and there is no Record object at runtime. You create the value with ordinary braces.`,
    `The first argument may be any union of strings, numbers or symbols. The compiler expresses this with the constraint keyof any, which is a compact way of saying "whatever is allowed as a property key". The second argument can be anything: a primitive, an object, a function, another Record.`,
    `What you gain over writing the object type by hand is the connection to the key type. When the keys already exist as a union somewhere, Record says "one value for each of those" without listing them again.`
  ],
  analogy: `A hotel has a board of hooks behind the desk, one hook per room, one key on each. The board does not care about the names of the guests. It guarantees that there is a hook for each room and that keys hang there, not umbrellas.`,
  wrongCode: `type Terminal = "A" | "B" | "C";

const walkingMinutes: Record<Terminal, number> = {
  A: 4,
  B: 9,
  C: "15 min",
};`,
  compilerError: `index.ts(6,3): error TS2322: Type 'string' is not assignable to type 'number'.`,
  code: `type Terminal = "A" | "B" | "C";

const walkingMinutes: Record<Terminal, number> = { A: 4, B: 9, C: 15 };

function leaveBy(terminal: Terminal, boardingMinute: number): number {
  return boardingMinute - walkingMinutes[terminal];
}

console.log(leaveBy("C", 60));
console.log(leaveBy("A", 60));`,
  compilerResult: `No errors. walkingMinutes[terminal] is a number for every possible terminal, so the subtraction needs no check.`,
  output: `45
56`,
  note: `Read Record<Terminal, number> aloud as "for each Terminal, a number". If that sentence is not what you mean, you want another type.`,
  mistakes: [
    `Swapping the arguments. Record<number, Terminal> compiles happily and describes a table from numbers to terminals.`,
    `Calling new Record() or looking for a set method. The value is a plain object, and Record exists only in the type.`
  ],
  edgeCases: [
    `Property order is that of a normal object. Keys that look like whole numbers come first in ascending order, the rest follow in insertion order.`
  ],
  subsections: [
    {
      heading: `1.1 Values that are objects`,
      level: `beginner`,
      paragraphs: [
        `Real tables seldom hold a single number. The value type can be an interface, and then every row is checked field by field. This is the shape you want for configuration that belongs to a fixed set of things: currencies, plans, warehouses.`,
        `Keep the value interface separate and give it a name. Errors then talk about that name instead of about a long anonymous shape.`
      ],
      analogy: `The board in the train station has one line for each platform, and each line has the same columns: time, destination, delay. A line without a destination would be noticed at once.`,
      wrongCode: `interface Currency {
  symbol: string;
  decimals: number;
}

const currencies: Record<"EUR" | "JPY", Currency> = {
  EUR: { symbol: "€", decimals: 2 },
  JPY: { symbol: "¥" },
};`,
      compilerError: `index.ts(8,3): error TS2741: Property 'decimals' is missing in type '{ symbol: string; }' but required in type 'Currency'.`,
      code: `interface Currency {
  symbol: string;
  decimals: number;
}

type CurrencyCode = "EUR" | "JPY" | "KWD";

const currencies: Record<CurrencyCode, Currency> = {
  EUR: { symbol: "€", decimals: 2 },
  JPY: { symbol: "¥", decimals: 0 },
  KWD: { symbol: "KD", decimals: 3 },
};

function format(amount: number, code: CurrencyCode): string {
  const { symbol, decimals } = currencies[code];
  return \`\${symbol} \${amount.toFixed(decimals)}\`;
}

console.log(format(12.5, "EUR"));
console.log(format(1800, "JPY"));
console.log(format(3.25, "KWD"));`,
      compilerResult: `No errors.`,
      output: `€ 12.50
¥ 1800
KD 3.250`,
      note: `The error points at the row that is incomplete, not at the table. With forty rows you will be glad about that.`
    },
    {
      heading: `1.2 Number keys are strings underneath`,
      level: `intermediate`,
      paragraphs: [
        `Record<number, T> is allowed and useful, for example for a table from HTTP status to text. Keep in mind what JavaScript does with it. Object keys are strings or symbols, so the number is converted on the way in, and Object.keys gives you strings back.`,
        `The compiler hides this well. Lookup by number works, and so does lookup by a numeric string literal. The moment you loop, you hold strings and have to convert them yourself.`
      ],
      analogy: `Lockers at the swimming pool carry numbers, but the numbers are painted labels. Add up all the labels and you get a long row of paint, not a sum.`,
      wrongCode: `const floors: Record<number, string> = { 0: "Lobby", 1: "Offices" };

for (const floor of Object.keys(floors)) {
  const next: number = floor + 1;
  console.log(next);
}`,
      compilerError: `index.ts(4,9): error TS2322: Type 'string' is not assignable to type 'number'.`,
      code: `const floors: Record<number, string> = { 2: "Archive", 0: "Lobby", 1: "Offices" };

for (const [key, name] of Object.entries(floors)) {
  const floor = Number(key);
  console.log(floor + 1, name, typeof key);
}`,
      compilerResult: `No errors.`,
      output: `1 Lobby string
2 Offices string
3 Archive string`,
      note: `The lobby came out first although the archive was written first. If the order matters, keep it in an array and do not rely on the object.`
    }
  ]
};
