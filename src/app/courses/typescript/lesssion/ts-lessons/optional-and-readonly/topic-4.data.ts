import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `4. readonly arrays, tuples, Maps, Sets and as const`,
  level: `intermediate`,
  paragraphs: [
    `A readonly property stops reassignment, but an array stored in it can still grow and shrink. To lock the contents you use a different type. readonly string[] (or the equivalent ReadonlyArray<string>) is an array type with every mutating method removed: no push, pop, shift, splice, sort, reverse and no assignment through an index. Reading, looping, map, filter, slice and the spread operator all work as usual.`,
    `The same idea exists for tuples, readonly [number, number], and for collections, ReadonlyMap<K, V> and ReadonlySet<T>, which expose get, has, forEach and size but not set, add, delete or clear. They are not separate classes. At runtime a ReadonlyMap is a plain Map, so the narrowing is a view on the type level only, exactly as with the property modifier.`,
    `The keyword that ties these together is as const. A const assertion tells the compiler to infer the narrowest, most readonly type for a literal: arrays become readonly tuples, object properties become readonly, and strings and numbers become literal types. It is the quickest way to define a lookup table or a list of allowed values once and derive a union type from it.`
  ],
  analogy: `A printed menu in a restaurant can be read, copied and photographed, but you cannot add a dish by writing on it. The kitchen's order pad is a different object that can grow and shrink. Readonly collections are the printed menu.`,
  wrongCode: `const categories: readonly string[] = ["books", "games", "garden"];
categories.push("toys");`,
  code: `const categories: readonly string[] = ["books", "games", "garden"];

console.log(categories.length, categories[1]);
console.log(categories.map((category) => category.toUpperCase()));
console.log(categories.slice(0, 2));`,
  note: `Both readonly string[] and ReadonlyArray<string> mean the same thing. The bracket form with the keyword is the usual modern choice, and the generic form is handy inside other generics such as ReadonlyArray<Readonly<Product>>.`,
  mistakes: [
    `Declaring a function parameter as string[] when the function never mutates it. Callers with a readonly array cannot pass theirs, and they end up copying for no reason.`,
    `Using Readonly<string[]> and expecting something different from readonly string[]. They are the same type, so either spelling is fine.`,
    `Writing as const on a value that you later want to push to. The result is a readonly tuple, and the push is rejected with TS2339.`
  ],
  edgeCases: [
    `Assigning a readonly array to a mutable array type is an error (TS4104), but the other direction is free: a string[] can be passed wherever a readonly string[] is expected. Mutable is a subtype of readonly here.`,
    `A readonly array literal passed straight to a function that expects string[] fails with TS4104 just like a variable does. When a constant list is only read, type the parameter as readonly string[] and the call site needs no change.`,
    `A big array declared with as const becomes a tuple type with one slot per element, which makes the type itself large. For lists of hundreds of entries, prefer a plain readonly array or derive the type from a smaller source.`
  ],
  subsections: [
    {
      heading: `4.1 Readonly array parameters and converting back`,
      level: `beginner`,
      paragraphs: [
        `Declaring a parameter as readonly number[] is a promise: this function will read your array but never change it. It also widens what callers can pass in, since both mutable and readonly arrays are accepted. That is why library authors prefer it for input parameters.`,
        `Going the other way is where the friction is. If you really need a mutable array, for example to call sort, you must make a copy: [...prices] with the spread operator or prices.slice(). A cast would silence the compiler but leave the original data exposed to mutation, which defeats the whole point. The copy is shallow, so an array of objects still shares its objects with the original.`
      ],
      analogy: `You lend a colleague a printed price list. They may read it and photocopy it, and if they need to cross things out they do it on the photocopy. Handing them the master and trusting them not to scribble is the habit readonly parameters are designed to remove.`,
      wrongCode: `function sortInPlace(prices: number[]): number[] {
  return prices.sort((a, b) => a - b);
}

const shelfPrices: readonly number[] = [12.5, 4, 30];
sortInPlace(shelfPrices);`,
      code: `function cheapest(prices: readonly number[]): number {
  return Math.min(...prices);
}

function sortedCopy(prices: readonly number[]): number[] {
  return [...prices].sort((a, b) => a - b);
}

const shelfPrices = [12.5, 4, 30];
const readOnlyPrices: readonly number[] = shelfPrices;

console.log(cheapest(readOnlyPrices));
console.log(sortedCopy(readOnlyPrices));
console.log(readOnlyPrices);`,
      note: `Array.prototype.sort sorts in place and returns the same array. That is why a mutable parameter plus sort is such a common source of surprise: the caller's array changes order.`,
      compilerError: `index.ts(6,13): error TS2345: Argument of type 'readonly number[]' is not assignable to parameter of type 'number[]'.
  The type 'readonly number[]' is 'readonly' and cannot be assigned to the mutable type 'number[]'.`,
      compilerResult: `No errors.`,
      output: `4
[ 4, 12.5, 30 ]
[ 12.5, 4, 30 ]`
    },
    {
      heading: `4.2 as const, readonly tuples and union types from a list`,
      level: `intermediate`,
      paragraphs: [
        `Without as const, the literal ["S", "M", "L"] is inferred as string[]. The information about which strings are allowed is lost. With as const the type becomes readonly ["S", "M", "L"], a tuple of three literal types, and you can pull out the union of its members with an indexed access: (typeof SIZES)[number]. The runtime list and the compile-time union now come from one source, so they cannot drift apart.`,
        `The same trick builds lookup tables. An array of pairs declared as const keeps both the numbers and the labels as literals, so a function that walks the table can return a precise label type instead of a plain string. Because the whole structure is readonly, nobody can accidentally push a new tier into it.`
      ],
      analogy: `A uniform shop has a printed size chart: S, M, L. The stock room shelves are labelled from the same chart. If somebody invents a size XL on one shelf but not on the chart, the chart and the stock disagree. Generating the labels from the chart keeps them in sync.`,
      wrongCode: `const SIZES = ["S", "M", "L"] as const;
SIZES.push("XL");`,
      code: `const SIZES = ["S", "M", "L"] as const;
type Size = (typeof SIZES)[number];

function isSize(value: string): value is Size {
  return (SIZES as readonly string[]).includes(value);
}

const PRICE_TIERS = [[0, "budget"], [50, "standard"], [200, "premium"]] as const;

function tierFor(price: number): (typeof PRICE_TIERS)[number][1] {
  const match = PRICE_TIERS.filter(([minimum]) => price >= minimum);
  return match[match.length - 1][1];
}

console.log(isSize("M"), isSize("XL"));
console.log(tierFor(20), tierFor(75), tierFor(400));`,
      note: `The extra cast in isSize, SIZES as readonly string[], is there because includes on a tuple of literals only accepts those literals. Widening the array for the lookup is safe, since you are only reading.`,
      compilerError: `index.ts(2,7): error TS2339: Property 'push' does not exist on type 'readonly ["S", "M", "L"]'.`,
      compilerResult: `No errors. The return type of tierFor is "budget" | "standard" | "premium".`,
      output: `true false
budget standard premium`,
      emittedJs: `const SIZES = ["S", "M", "L"];
function isSize(value) {
    return SIZES.includes(value);
}
const PRICE_TIERS = [[0, "budget"], [50, "standard"], [200, "premium"]];
function tierFor(price) {
    const match = PRICE_TIERS.filter(([minimum]) => price >= minimum);
    return match[match.length - 1][1];
}
console.log(isSize("M"), isSize("XL"));
console.log(tierFor(20), tierFor(75), tierFor(400));`
    },
    {
      heading: `4.3 as const on objects: deep readonly configuration`,
      level: `intermediate`,
      paragraphs: [
        `On an object literal, as const does three things at once: every property becomes readonly, every nested object and array becomes readonly as well, and every primitive keeps its literal type. Unlike Readonly<T> it is deep, because it applies to the literal as it is written. That makes it a good fit for static configuration and for enum-like value maps.`,
        `A pattern you will see a lot: define STATUS = { draft: "DRAFT", live: "LIVE" } as const, then derive the value union with (typeof STATUS)[keyof typeof STATUS]. You get autocomplete on STATUS.live, a type that accepts only "DRAFT" | "LIVE", and nothing is emitted beyond the plain object. That is the main reason many teams use it instead of a TypeScript enum.`
      ],
      analogy: `A laminated sign at the shop door that lists opening hours and phone numbers. It has fixed wording, nothing on it can be edited, and the shop assistants know exactly what it says without checking again.`,
      wrongCode: `const STORE = {
  name: "Corner Books",
  features: ["search", "wishlist"],
  limits: { maxItems: 50 }
} as const;

STORE.limits.maxItems = 100;`,
      code: `const STORE = {
  name: "Corner Books",
  features: ["search", "wishlist"],
  limits: { maxItems: 50 }
} as const;

type Feature = (typeof STORE.features)[number];

const STATUS = { draft: "DRAFT", live: "LIVE", retired: "RETIRED" } as const;
type Status = (typeof STATUS)[keyof typeof STATUS];

function canEdit(status: Status): boolean {
  return status !== STATUS.retired;
}

const enabled: Feature = "wishlist";
console.log(enabled, STORE.limits.maxItems);
console.log(canEdit(STATUS.live), canEdit("RETIRED"));`,
      note: `as const is a type-level instruction only. Nothing is frozen at runtime, so combine it with Object.freeze if untrusted code could modify the object.`,
      compilerError: `index.ts(7,14): error TS2540: Cannot assign to 'maxItems' because it is a read-only property.`,
      compilerResult: `No errors. Feature is "search" | "wishlist" and Status is "DRAFT" | "LIVE" | "RETIRED".`,
      output: `wishlist 50
true false`
    },
    {
      heading: `4.4 ReadonlyMap, ReadonlySet and the typing of Object.freeze`,
      level: `advanced`,
      paragraphs: [
        `Maps and sets are mutated through methods, so locking them means narrowing the interface to the read side. Assigning a Map to a variable typed ReadonlyMap<string, number> hides set, delete and clear. The underlying object is still the same Map, so whoever holds the full reference can keep changing it, and the view will show the changes. A read-only view is not a snapshot.`,
        `Object.freeze has typings that match the idea. Given an object it returns Readonly<T>, and given an array it returns a readonly array, so the compiler stops you writing to a frozen value even before the runtime would. The freeze is shallow, like the type: the nested items array in the example is untouched, and pushing to it works. If you want a deep freeze you must write a recursive function, and it should be used mostly for configuration, since walking a large structure on every update is not free.`
      ],
      analogy: `A glass window onto a warehouse lets customers see the stock count, but not touch the shelves. If the warehouse staff move boxes, the window shows the new picture. It is a view, not a photograph.`,
      wrongCode: `const stock = new Map<string, number>([["pen", 12]]);
const stockView: ReadonlyMap<string, number> = stock;
stockView.set("cap", 8);`,
      code: `const stock = new Map<string, number>([["pen", 12], ["ink", 3]]);
const stockView: ReadonlyMap<string, number> = stock;

console.log(stockView.get("pen"), stockView.size, stockView.has("cap"));
stock.set("cap", 8);
console.log(stockView.has("cap"));

const tags = Object.freeze(["new", "sale"]);
const bay = Object.freeze({ code: "A1", items: ["pen"] });
bay.items.push("ink");
console.log(bay, tags);`,
      note: `Because the view tracks the original Map, passing a ReadonlyMap out of a class is cheap but not safe against later mutation by the owner. If callers need a stable picture, give them a copy: new Map(stock).`,
      compilerError: `index.ts(3,11): error TS2339: Property 'set' does not exist on type 'ReadonlyMap<string, number>'.`,
      compilerResult: `No errors. The type of tags is readonly string[], and bay is Readonly<{ code: "A1"; items: string[]; }>.`,
      output: `12 2 false
true
{ code: 'A1', items: [ 'pen', 'ink' ] } [ 'new', 'sale' ]`
    }
  ],
  compilerError: `index.ts(2,12): error TS2339: Property 'push' does not exist on type 'readonly string[]'.`,
  compilerResult: `No errors.`,
  output: `3 games
[ 'BOOKS', 'GAMES', 'GARDEN' ]
[ 'books', 'games' ]`
};
