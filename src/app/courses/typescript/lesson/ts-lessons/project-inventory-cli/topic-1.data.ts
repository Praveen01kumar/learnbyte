import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `1. A stock without a terminal`,
  level: `beginner`,
  paragraphs: [
    `Begin with the nouns and verbs of the workshop, before a single argument is parsed. An item has a code, a name, a count and a level at which somebody should order more. A stock is a collection of items that you look up by code, so a Map fits better than an array.`,
    `Make the stock a ReadonlyMap and the properties readonly. A command then cannot quietly change something on the side. Whoever wants a different stock has to create one, and creating one is an event you can see in the code.`,
    `There is no console.log in this layer and no reading of files. It takes values and returns values. The benefit arrives in the last topic, when tests need nothing but a function call.`
  ],
  analogy: `A chess player thinks about the position and not about the wood the pieces are made of. The same position can be played on paper, on a screen or in a park with figures one metre tall.`,
  wrongCode: `interface StockItem {
  readonly code: string;
  readonly name: string;
  readonly count: number;
  readonly orderAt: number;
}

const roller: StockItem = { code: "roller-8", name: "Rubber roller 8 cm", count: "2", orderAt: 1 };`,
  compilerError: `index.ts(8,75): error TS2322: Type 'string' is not assignable to type 'number'.`,
  code: `interface StockItem {
  readonly code: string;
  readonly name: string;
  readonly count: number;
  readonly orderAt: number;
}
type Stock = ReadonlyMap<string, StockItem>;

function stockOf(items: readonly StockItem[]): Stock {
  return new Map(items.map((item) => [item.code, item]));
}

function toOrder(stock: Stock): StockItem[] {
  return [...stock.values()].filter((item) => item.count <= item.orderAt);
}

const shelf = stockOf([
  { code: "roller-8", name: "Rubber roller 8 cm", count: 1, orderAt: 1 },
  { code: "quoin", name: "Steel quoin", count: 14, orderAt: 6 },
]);

console.log(shelf.get("quoin")?.count);
console.log(toOrder(shelf).map((item) => item.name));`,
  compilerResult: `No errors.`,
  output: `14
[ 'Rubber roller 8 cm' ]`,
  note: `ReadonlyMap is a type and not a class. At runtime there is an ordinary Map, and only the compiler hides set and delete.`,
  mistakes: [
    `Starting with the argument parser. You then design the stock around the command line, and the rules end up inside the handlers.`,
    `Storing derived facts such as isLow. They go stale. Compute them from count and orderAt when somebody asks.`
  ],
  edgeCases: [
    `A Map keeps the order of insertion. The list of items therefore looks the same on each run without sorting.`
  ],
  subsections: [
    {
      heading: `1.1 A booking creates a new stock`,
      level: `beginner`,
      paragraphs: [
        `Taking three tins out of the shelf is a function from a stock to a stock. Copy the Map, replace one entry, return the copy. The old value is still intact, which makes it trivial to say what has changed, or to throw the new one away when saving fails.`,
        `Copying sounds expensive. For a few thousand items it takes less time than starting Node does.`
      ],
      analogy: `An accountant does not rub out yesterday's balance. A new line goes below it, and the old one stays legible.`,
      wrongCode: `interface StockItem {
  readonly code: string;
  readonly count: number;
}

function use(item: StockItem, amount: number): StockItem {
  item.count -= amount;
  return item;
}`,
      compilerError: `index.ts(7,8): error TS2540: Cannot assign to 'count' because it is a read-only property.`,
      code: `interface StockItem {
  readonly code: string;
  readonly count: number;
}
type Stock = ReadonlyMap<string, StockItem>;

function withCount(stock: Stock, item: StockItem, count: number): Stock {
  return new Map(stock).set(item.code, { ...item, count });
}

const monday: Stock = new Map([["apron", { code: "apron", count: 5 }]]);
const apron = monday.get("apron");
if (apron) {
  const tuesday = withCount(monday, apron, apron.count - 2);
  console.log("monday:", monday.get("apron")?.count);
  console.log("tuesday:", tuesday.get("apron")?.count);
}`,
      compilerResult: `No errors.`,
      output: `monday: 5
tuesday: 3`,
      note: `set returns the Map itself, so copy and change fit in one expression. The new Map is only visible to the function until it is returned.`
    },
    {
      heading: `1.2 Every booking has an outcome`,
      level: `intermediate`,
      paragraphs: [
        `A booking can go wrong in ways that are perfectly normal. The code does not exist, or there are four sheets and somebody wants ten. These are not exceptions. They are answers, and they belong in the return type.`,
        `Use a discriminated union with one member per outcome, each carrying what the message needs later. The function that turns outcomes into sentences goes through them with a switch. Leave out the default, declare the return type string, and TS2366 tells you when a new outcome has no sentence yet.`
      ],
      analogy: `Ask at the counter for ten sheets and the answer is "here you are", "only four left" or "we do not sell that". The shop does not have to set off the fire alarm for any of them.`,
      wrongCode: `type Booking =
  | { kind: "booked"; left: number }
  | { kind: "unknown-code"; code: string }
  | { kind: "too-few"; have: number; wanted: number };

function sentence(booking: Booking): string {
  switch (booking.kind) {
    case "booked":
      return \`\${booking.left} left\`;
    case "unknown-code":
      return \`no item "\${booking.code}"\`;
  }
}`,
      compilerError: `index.ts(6,38): error TS2366: Function lacks ending return statement and return type does not include 'undefined'.`,
      code: `type Booking =
  | { kind: "booked"; left: number }
  | { kind: "unknown-code"; code: string }
  | { kind: "too-few"; have: number; wanted: number };

function take(counts: ReadonlyMap<string, number>, code: string, wanted: number): Booking {
  const have = counts.get(code);
  if (have === undefined) return { kind: "unknown-code", code };
  if (have < wanted) return { kind: "too-few", have, wanted };
  return { kind: "booked", left: have - wanted };
}

function sentence(booking: Booking): string {
  switch (booking.kind) {
    case "booked":
      return \`\${booking.left} left\`;
    case "unknown-code":
      return \`no item "\${booking.code}"\`;
    case "too-few":
      return \`only \${booking.have} there, \${booking.wanted} wanted\`;
  }
}

const counts = new Map([["blotter", 4]]);
for (const [code, wanted] of [["blotter", 3], ["blotter", 10], ["bloter", 1]] as const) {
  console.log(sentence(take(counts, code, wanted)));
}`,
      compilerResult: `No errors.`,
      output: `1 left
only 4 there, 10 wanted
no item "bloter"`,
      note: `have === undefined and not !have. A count of zero is falsy, and "none left" is a different answer from "never heard of it".`
    }
  ]
};
