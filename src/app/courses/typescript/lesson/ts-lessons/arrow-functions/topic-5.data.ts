import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `5. Generic arrow functions`,
  level: `advanced`,
  paragraphs: [
    `Type parameters go in front of the parameter list: <Item>(items: Item[]) => ... Otherwise a generic arrow behaves like a generic declaration. The compiler infers the type at each call from the arguments.`,
    `You need this when the arrow lives in a variable and has to work for several element types. If you write the arrow in place as a callback, you never need it, because the type is already known there.`,
    `Constraints work too. <Item extends { id: string }> accepts anything with an id and still returns the full type you put in. The lessons on generics explain the reasoning in detail. What follows here are the parts specific to arrows.`
  ],
  analogy: `A moving box has no opinion about its contents. Write "kitchen" on it as you pack, and the person who unpacks knows what to expect.`,
  wrongCode: `const indexById = <Item>(items: Item[]): Map<string, Item> =>
  new Map(items.map((item) => [item.id, item]));`,
  compilerError: `index.ts(2,37): error TS2339: Property 'id' does not exist on type 'Item'.`,
  code: `const indexById = <Item extends { id: string }>(items: readonly Item[]): Map<string, Item> =>
  new Map(items.map((item) => [item.id, item] as const));

const plants = indexById([
  { id: "p1", species: "Fern", waterMl: 200 },
  { id: "p2", species: "Aloe", waterMl: 50 },
]);

console.log(plants.get("p2")?.species);
console.log(plants.get("p1")?.waterMl ?? 0);
console.log(plants.has("p9"));`,
  compilerResult: `No errors.`,
  output: `Aloe
200
false`,
  note: `The constraint asks for an id, and yet species is available afterwards. The type parameter stands for the entire object type, not for the constraint.`,
  mistakes: [
    `Writing (items: unknown[]) => unknown and casting at each call. A type parameter does that work without casts.`,
    `Declaring the type parameter on the type alias when it belongs on the function. type Pick1<T> = (items: T[]) => T fixes T for the variable, type Pick2 = <T>(items: T[]) => T leaves it open for each call.`
  ],
  edgeCases: [
    `Type parameters vanish at compile time. A generic arrow emits precisely the same JavaScript as an untyped one.`
  ],
  subsections: [
    {
      heading: `5.1 The angle bracket problem in .tsx files`,
      level: `advanced`,
      paragraphs: [
        `In a .tsx file <Item> could be the start of a JSX element, and the parser decides for JSX. A generic arrow with a single bare type parameter then produces a heap of confusing syntax errors, none of which mentions generics.`,
        `Two spellings avoid it: a trailing comma, <Item,>, or a constraint, <Item extends unknown>. In .ts files the plain form is fine. Formatters such as Prettier know about this and keep the comma.`
      ],
      analogy: `"Lead the way" and "lead pipe" start with the same four letters. A reader uses the next word to decide, so give him a next word that leaves no doubt.`,
      wrongCode: `// file: helpers.tsx
export const firstOf = <Item>(items: Item[]): Item | undefined => items[0];
// file: index.ts
import { firstOf } from "./helpers.js";

console.log(firstOf(["map", "torch"]));`,
      compilerError: `helpers.tsx(1,25): error TS2304: Cannot find name 'Item'.
helpers.tsx(1,25): error TS17008: JSX element 'Item' has no corresponding closing tag.
helpers.tsx(1,65): error TS1382: Unexpected token. Did you mean \`{'>'}\` or \`&gt;\`?
helpers.tsx(2,1): error TS1005: '</' expected.`,
      code: `// file: helpers.tsx
export const firstOf = <Item,>(items: readonly Item[]): Item | undefined => items[0];
export const restOf = <Item extends unknown>(items: readonly Item[]): Item[] => items.slice(1);
// file: index.ts
import { firstOf, restOf } from "./helpers.js";

const packing = ["map", "torch", "rope"];
console.log(firstOf(packing));
console.log(restOf(packing).join(" + "));`,
      compilerResult: `No errors.`,
      output: `map
torch + rope`,
      note: `If a .tsx file explodes with dozens of errors after you added one small helper, look for a generic arrow.`
    },
    {
      heading: `5.2 Arrows that return arrows`,
      level: `advanced`,
      paragraphs: [
        `An arrow whose body is another arrow gives you a function with a memory. You supply the settings first and the data later. The syntax is compact enough to be pleasant with two levels and unreadable with four.`,
        `Combined with a type parameter you can build small tools for sort and filter. In the example, by takes a function that reads a value from an item and returns a comparison function for exactly that item type. Look at how the array gives the inner arrow its types.`
      ],
      analogy: `You tell the bookshop once that you want everything sorted by author. From then on you hand over boxes and no longer have to explain the order.`,
      wrongCode: `const by = <Item>(read: (item: Item) => number) => (a: Item, b: Item): number =>
  read(a) - read(b);

const kayaks = [{ model: "Otter", cm: 420 }];
kayaks.sort(by((kayak) => kayak.model));`,
      compilerError: `index.ts(5,27): error TS2322: Type 'string' is not assignable to type 'number'.`,
      code: `const by = <Item>(read: (item: Item) => number) => (a: Item, b: Item): number =>
  read(a) - read(b);
const reversed = <Item>(compare: (a: Item, b: Item) => number) => (a: Item, b: Item): number =>
  compare(b, a);

const kayaks = [
  { model: "Otter", cm: 420, kg: 24 },
  { model: "Pike", cm: 520, kg: 21 },
  { model: "Newt", cm: 310, kg: 17 },
];

console.log([...kayaks].sort(by((kayak) => kayak.kg)).map(({ model }) => model));
const byLength = by((kayak: { cm: number }) => kayak.cm);
console.log([...kayaks].sort(reversed(byLength))[0].model);`,
      compilerResult: `No errors.`,
      output: `[ 'Newt', 'Pike', 'Otter' ]
Pike`,
      note: `byLength is created on its own line, away from the array, so its parameter needs an annotation. The inline version one line above gets by without.`
    }
  ]
};
