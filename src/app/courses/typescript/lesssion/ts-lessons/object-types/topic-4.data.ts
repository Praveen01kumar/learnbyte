import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `4. Index signatures, Record and dictionaries`,
  paragraphs: [
    `Not every object has a fixed list of properties. A table of stock levels keyed by ISBN, a map of room rates keyed by room type, a lookup of usernames: here the keys are data, they are only known at runtime, and the shape you want to describe is "any key of this kind maps to a value of that type". TypeScript writes that with an index signature, { [key: string]: number }, and with the Record helper type that is built on top of it.`,
    `Internally an index signature is one more member in the object type, next to the named properties. When you read obj[something], the checker first looks for a named property that matches a literal key, and falls back to the index signature if there is one. When you write, the value must be assignable to the signature's value type. There is no list of keys stored anywhere: the signature says nothing about which keys exist, which is why a read from a plain index signature is typed as a value even though at runtime the key may be absent. We will fix that gap with a compiler flag before the end of the topic.`,
    `You need to know three tools and one alternative. Index signatures describe open key sets. Record<Keys, Value> builds an object type with exactly those keys, or an open dictionary when the key type is string. The keyof and typeof operators let you derive a key union from a value instead of retyping it. And Map is the runtime container to choose when the keys are arbitrary strings coming from users, because a plain object carries inherited keys like toString that a Map does not.`
  ],
  analogy: `A coat check keeps a rack of numbered tickets. The attendant does not know in advance which numbers will arrive, only that each ticket maps to one coat. The index signature is the rule on the rack: any ticket number is allowed, each one holds a coat, never anything else.`,
  wrongCode: `const copiesByIsbn: { [isbn: string]: number } = {};
copiesByIsbn["978-0-00-000001-7"] = 3;
copiesByIsbn["978-0-00-000002-4"] = "one";`,
  compilerError: `index.ts(3,1): error TS2322: Type 'string' is not assignable to type 'number'.`,
  code: `const copiesByIsbn: { [isbn: string]: number } = {};
copiesByIsbn["978-0-00-000001-7"] = 3;
copiesByIsbn["978-0-00-000002-4"] = 1;

let totalCopies = 0;
for (const isbn in copiesByIsbn) {
  totalCopies += copiesByIsbn[isbn];
}
console.log(totalCopies, Object.keys(copiesByIsbn).length);`,
  compilerResult: `No errors.`,
  output: `4 2`,
  note: `The name inside the brackets (isbn here) is only documentation. It never has to match anything, but a meaningful name makes hover tooltips and errors easier to read.`,
  level: `intermediate`,
  mistakes: [
    `Treating a read from an index signature as always present. Without noUncheckedIndexedAccess the compiler types stock["x"] as number, and the program happily does arithmetic on undefined and prints NaN.`,
    `Using for...in over a dictionary that might inherit properties. It visits inherited enumerable keys as well, so prefer Object.keys, Object.entries or a Map.`,
    `Casting Object.keys(obj) to (keyof T)[] without thinking. The cast is fine for an object you built yourself and a lie for one that came from outside, where extra keys can appear.`,
    `Typing a dictionary as {} or object and then being surprised that you cannot index it. Neither has an index signature.`
  ],
  edgeCases: [
    `Numeric keys are strings at runtime. obj[1] and obj["1"] read the same property, and Object.keys returns "1". A numeric index signature just tells the checker that numeric-looking keys are expected.`,
    `Symbol keys have their own signature form, [key: symbol]: T, and since TypeScript 4.4 you can also write pattern signatures over template literal types, for example keys that must start with a fixed prefix. Both are rare outside library code.`,
    `Own-property ordering follows the JavaScript rules, not insertion order alone: integer-like keys come first in ascending order, then strings in insertion order. A Map always keeps insertion order.`,
    `Performance: an object that is constantly gaining and losing keys is a poor fit for the engine's fast paths. A Map is built for that workload, and its size is a property rather than a count you must recompute.`
  ],
  subsections: [
    {
      heading: `4.1 String and numeric index signatures, and computed keys`,
      paragraphs: [
        `A string index signature accepts any string key, and a numeric one accepts number keys. You can declare both in one type, with one restriction: the value type of the numeric signature must be assignable to the value type of the string signature. The rule exists because a numeric key is also a string key at runtime, so the two signatures describe the same slot from different angles. Break the rule and tsc reports TS2413.`,
        `Keys that you compute at runtime are where index signatures earn their keep. An object literal with a computed key such as { [key]: value } gets a named property when the key expression has a literal type, and an index signature when it is a plain string. Reading with a key that does not match the signature kind is an error: with a numeric signature and a string key, tsc reports TS7015 and says the index expression is not of type number.`
      ],
      analogy: `A film festival programme can be searched by year. A year is a number, so a printed index of years is a numeric index: you look up 1994 and find a list of titles. Searching that same printed index for "recent" makes no sense, because the index only holds years.`,
      wrongCode: `const titlesByYear: { [year: number]: string[] } = {};

titlesByYear[1994] = ["Harbour Lights"];
console.log(titlesByYear["recent"]);`,
      compilerError: `index.ts(4,26): error TS7015: Element implicitly has an 'any' type because index expression is not of type 'number'.`,
      code: `const titlesByYear: { [year: number]: string[] } = {};

function addFilm(year: number, title: string): void {
  (titlesByYear[year] ??= []).push(title);
}

addFilm(1994, "Harbour Lights");
addFilm(2008, "Night Ferry");
addFilm(2008, "Salt Road");

const column = "rating";
const scores = { [column]: 4.1 };
console.log(titlesByYear, scores);`,
      compilerResult: `No errors.`,
      output: `{
  '1994': [ 'Harbour Lights' ],
  '2008': [ 'Night Ferry', 'Salt Road' ]
} { rating: 4.1 }`,
      note: `Inside the dictionary the years are stored as the strings "1994" and "2008", which is why node prints them with quotes. The number type exists for the compiler only.`,
      level: `intermediate`
    },
    {
      heading: `4.2 Index signatures next to known properties`,
      paragraphs: [
        `You may want a type that has two named fields and then any number of extra keys, such as a rate table with a currency plus one price per room type. The compiler refuses the obvious spelling. Every named property must be assignable to the index signature's value type, because the index signature promises that every property of the object, named or not, has that type. A string-valued currency next to a number-valued signature is a contradiction, and tsc reports TS2411 on the property.`,
        `There are three ways out, in order of preference. First, nest: keep the named fields at the top and put the dictionary in its own property, so each part has its own honest type. Second, widen the signature to a union such as string | number and narrow when you read. Third, split the type into two and combine them later. The nested form is almost always the cleanest, because it keeps reads simple and gives the keys a clear home.`
      ],
      analogy: `A price board in a hotel lobby has a heading "Currency: EUR" and then rows for each room type. Writing the currency on the same list as the prices would force the board to answer "how many euros is the currency?" The sensible fix is a heading above the list.`,
      wrongCode: `type RateTable = {
  currency: string;
  [roomType: string]: number;
};`,
      compilerError: `index.ts(2,3): error TS2411: Property 'currency' of type 'string' is not assignable to 'string' index type 'number'.`,
      code: `interface RateTable {
  currency: string;
  nightly: { [roomType: string]: number };
}

const table: RateTable = {
  currency: "EUR",
  nightly: { single: 79, double: 112, suite: 240 },
};

function quote(roomType: string, nights: number): string {
  const rate = table.nightly[roomType];
  return nights + " x " + roomType + " = " + rate * nights + " " + table.currency;
}

console.log(quote("double", 3));`,
      compilerResult: `No errors.`,
      output: `3 x double = 336 EUR`,
      note: `The flat version looks convenient for JSON, but the nested version is easier to extend: adding a taxRate field later does not break every price lookup.`,
      level: `intermediate`
    },
    {
      heading: `4.3 Record, keyof typeof and the Object.keys quirk`,
      paragraphs: [
        `Record<K, V> is a shorthand for an object type whose keys are K and whose values are V. When K is string you get an open dictionary identical to an index signature. When K is a union of literals, the result has exactly one required property per member, so a missing key is an error. That makes Record the standard way of writing "one entry for every case", for example one label per movie genre, and the compiler will tell you when a new genre is added and a label is forgotten.`,
        `You rarely want to type a key union twice. The typeof operator in a type position gives you the type of a value, and keyof turns an object type into the union of its keys, so keyof typeof genreCounts is exactly the set of keys of that object. Object.keys, however, returns string[], not an array of those keys. The standard library cannot know that an object has no extra keys at runtime, since width subtyping allows it. Looping with Object.keys and indexing the object with the result therefore fails under noImplicitAny. A cast to the key union is the usual answer when you built the object yourself.`
      ],
      analogy: `A theatre keeps a seating chart with exactly one entry for each section: stalls, circle, balcony. If somebody adds a "gods" section to the building and forgets the chart, an audit would flag the missing line. That is what Record over a union of keys does for your code.`,
      wrongCode: `const genreCounts = { drama: 12, comedy: 7, thriller: 5 };

for (const genre of Object.keys(genreCounts)) {
  console.log(genre, genreCounts[genre]);
}`,
      compilerError: `index.ts(4,22): error TS7053: Element implicitly has an 'any' type because expression of type 'string' can't be used to index type '{ drama: number; comedy: number; thriller: number; }'.
  No index signature with a parameter of type 'string' was found on type '{ drama: number; comedy: number; thriller: number; }'.`,
      code: `const genreCounts = { drama: 12, comedy: 7, thriller: 5 };
type Genre = keyof typeof genreCounts;

const labels: Record<Genre, string> = {
  drama: "Drama",
  comedy: "Comedy",
  thriller: "Thriller",
};

for (const genre of Object.keys(genreCounts) as Genre[]) {
  console.log(labels[genre] + ": " + genreCounts[genre]);
}`,
      compilerResult: `No errors.`,
      output: `Drama: 12
Comedy: 7
Thriller: 5`,
      note: `Leave one key out of the labels object and tsc says: Property 'thriller' is missing in type '{ drama: string; comedy: string; }' but required in type 'Record<Genre, string>'. That error is the point of using Record.`,
      level: `intermediate`
    },
    {
      heading: `4.4 Safe lookups: noUncheckedIndexedAccess, prototype keys, hasOwn and Map`,
      paragraphs: [
        `The flag noUncheckedIndexedAccess changes the type of every index-signature read to include undefined. With it, copies["978-9"] has the type number | undefined, and tsc forces you to test it before arithmetic. It is not part of strict, and you opt in through tsconfig. It is the single most useful flag for dictionary code, because a lookup in a dictionary can fail by definition.`,
        `A plain object has a second trap: it inherits keys. Reading dict["toString"] on a Record<string, number> compiles as a number and returns a function at runtime. Object.hasOwn(obj, key), available in lib ES2022, asks the right question: is this an own property? Object.create(null) makes an object with no prototype, and a Map avoids the problem entirely because its keys are never mixed with methods. If the keys come from users, reach for a Map or a null-prototype object first.`
      ],
      analogy: `A hotel keeps a guest register, and a laminated card at the desk with house rules. If the clerk looks up "Fire exit" in the register and finds the printed rule card instead of a guest, nothing about the register has failed: the card was just lying on the same desk. A separate register that holds only guests avoids the mix-up.`,
      tsconfig: `{
  "compilerOptions": {
    "target": "ES2022",
    "module": "commonjs",
    "strict": true,
    "noUncheckedIndexedAccess": true
  }
}`,
      wrongCode: `const copies: Record<string, number> = { "978-0-00-000001-7": 3 };

const wanted = copies["978-0-00-000009-0"];
console.log(wanted.toFixed(0));`,
      compilerError: `index.ts(4,13): error TS18048: 'wanted' is possibly 'undefined'.`,
      code: `const copies: Record<string, number> = { "978-0-00-000001-7": 3 };

const wanted = copies["978-0-00-000009-0"];
console.log(wanted === undefined ? "not stocked" : wanted + " copies");

console.log(typeof copies["toString"], Object.hasOwn(copies, "toString"));

const bare: Record<string, number> = Object.create(null);
console.log(bare["toString"]);

const stockMap = new Map<string, number>([["978-0-00-000001-7", 3]]);
console.log(stockMap.get("toString"));`,
      compilerResult: `No errors.`,
      output: `not stocked
function false
undefined
undefined`,
      note: `Both Object.hasOwn and noUncheckedIndexedAccess need explicit opt-in: the first a lib of ES2022 or newer, the second a flag. Check your tsconfig before relying on either.`,
      level: `advanced`
    }
  ]
};
