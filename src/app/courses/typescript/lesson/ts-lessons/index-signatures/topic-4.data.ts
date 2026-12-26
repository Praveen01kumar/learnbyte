import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `4. Index signature, Record or Map?`,
  level: `intermediate`,
  paragraphs: [
    `Three tools do similar work. An index signature says "any key of this kind". Record<Keys, Value> says "exactly these keys" when Keys is a union, and it equals an index signature when Keys is string. Map is a real data structure at runtime, with its own methods.`,
    `If you know the keys, never use an index signature. A union of literals gives you completion, catches typos and tells you when an entry is missing. If the keys come from data and change while the program runs, a Map is usually the better object. Its get method admits that a key may be missing, it accepts keys of any type, it knows its size, and it has no prototype surprises.`,
    `Where do index signatures remain the best choice? Wherever plain objects are given: JSON, configuration files, props and headers, or a library that expects an object.`
  ],
  analogy: `A wall calendar has twelve printed pages. A notebook has as many pages as you fill. Nobody needs a notebook for the months, and nobody can print a calendar for things that have not been thought of.`,
  wrongCode: `type Floor = "cellar" | "ground" | "attic";

interface Heating {
  [floor: Floor]: number;
}`,
  compilerError: `index.ts(4,4): error TS1337: An index signature parameter type cannot be a literal type or generic type. Consider using a mapped object type instead.`,
  code: `type Floor = "cellar" | "ground" | "attic";

type Heating = { [floor in Floor]: number };
const heating: Heating = { cellar: 12, ground: 21, attic: 17 };

const visitors = new Map<string, number>();
visitors.set("Monday", 3);

const labels: { [code: string]: string } = JSON.parse('{"gr":"ground floor"}');

console.log(heating.attic);
console.log(visitors.get("Tuesday") ?? 0, visitors.size);
console.log(labels.gr);`,
  compilerResult: `No errors.`,
  output: `17
0 1
ground floor`,
  note: `The word in turns the signature into a mapped type. That one has a fixed set of keys, and leaving one out is an error.`,
  mistakes: [
    `Declaring { [key: string]: T } when a comment next to it lists the four possible keys. Turn the comment into a union.`,
    `Passing a Map to JSON.stringify. The result is {}, so convert with Object.fromEntries first.`
  ],
  edgeCases: [
    `For dictionaries with frequent adding and removing, a Map tends to be faster than delete on objects. For small, mostly read-only tables the difference does not matter.`
  ],
  subsections: [
    {
      heading: `4.1 Partial tables for known keys`,
      level: `beginner`,
      paragraphs: [
        `Sometimes the keys are known and only some have a value. A union with all keys required is too strict then, and an index signature too loose. Make the mapped type optional: { [day in Day]?: string }, or the same with Partial and Record.`,
        `Lookups then include undefined without any compiler option, and a misspelled key is still an error.`
      ],
      analogy: `A weekly pill box has seven compartments. Some stay empty. What it does not have is an eighth for "Someday".`,
      wrongCode: `type Day = "mon" | "tue" | "wed" | "thu" | "fri";
type Specials = { [day in Day]?: string };

const specials: Specials = { mon: "lentils", fry: "fish" };`,
      compilerError: `index.ts(4,46): error TS2322: Type '{ mon: string; fry: string; }' is not assignable to type 'Specials'.
  Object literal may only specify known properties, and 'fry' does not exist in type 'Specials'.`,
      code: `type Day = "mon" | "tue" | "wed" | "thu" | "fri";
type Specials = { [day in Day]?: string };

const specials: Specials = { mon: "lentils", fri: "fish" };

function special(day: Day): string {
  return specials[day] ?? "ask the cook";
}

console.log(special("fri"));
console.log(special("wed"));`,
      compilerResult: `No errors.`,
      output: `fish
ask the cook`,
      note: `Object.keys(specials) gives string[], not Day[]. TypeScript stays careful here, because the object could have more keys than its type lists.`
    },
    {
      heading: `4.2 Converting between object and Map`,
      level: `intermediate`,
      paragraphs: [
        `Data often arrives as a JSON object, is worked on as a Map, and leaves as an object again. Object.entries and Object.fromEntries are the bridge, and the types follow along.`,
        `Doing the conversion at the border of a module keeps both worlds clean: the outside sees plain data, the inside gets a structure with has, get and delete.`
      ],
      analogy: `Travellers change money at the border and spend local coins inside the country. Nobody pays for a coffee by negotiating an exchange rate.`,
      wrongCode: `const stock: { [item: string]: number } = { bolts: 40 };
const byItem = new Map(stock);`,
      compilerError: `index.ts(2,24): error TS2769: No overload matches this call.
  Overload 1 of 4, '(iterable?: Iterable<readonly [unknown, unknown]> | null | undefined): Map<unknown, unknown>', gave the following error.
    Argument of type '{ [item: string]: number; }' is not assignable to parameter of type 'Iterable<readonly [unknown, unknown]>'.
      Property '[Symbol.iterator]' is missing in type '{ [item: string]: number; }' but required in type 'Iterable<readonly [unknown, unknown]>'.
  Overload 2 of 4, '(entries?: readonly (readonly [unknown, unknown])[] | null | undefined): Map<unknown, unknown>', gave the following error.
    Argument of type '{ [item: string]: number; }' is not assignable to parameter of type 'readonly (readonly [unknown, unknown])[]'.
      Type '{ [item: string]: number; }' is missing the following properties from type 'readonly (readonly [unknown, unknown])[]': length, concat, join, slice, and 20 more.`,
      code: `type StockJson = { [item: string]: number };

function applyDeliveries(json: StockJson, deliveries: readonly [string, number][]): StockJson {
  const stock = new Map(Object.entries(json));
  for (const [item, amount] of deliveries) {
    const next = (stock.get(item) ?? 0) + amount;
    if (next <= 0) {
      stock.delete(item);
    } else {
      stock.set(item, next);
    }
  }
  return Object.fromEntries(stock);
}

const before: StockJson = { bolts: 40, hinges: 6 };
console.log(applyDeliveries(before, [["nails", 100], ["hinges", -6], ["bolts", 10]]));
console.log(before);`,
      compilerResult: `No errors.`,
      output: `{ bolts: 50, nails: 100 }
{ bolts: 40, hinges: 6 }`,
      note: `The original object is untouched, since the Map was a copy. That makes the function easy to test.`
    }
  ]
};
