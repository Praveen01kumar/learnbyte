import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `2. Transforming objects through entries`,
  level: `intermediate`,
  paragraphs: [
    `Arrays have map and filter, objects have neither. The usual way is a round trip: turn the object into entries, change the array, and build a new object with Object.fromEntries. The original stays as it was.`,
    `fromEntries accepts any iterable of pairs, so a Map works too. It returns an object with string keys: for entries of [string, number][] the result is { [k: string]: number }. The compiler does not remember which keys you had. After the round trip, a check for a specific key is no longer possible unless you state the type yourself.`,
    `The declaration of the pairs matters as well. An array literal such as ["a", 1] inside a callback may be inferred as a list of mixed values and not as a pair. In that case fromEntries falls back to any.`
  ],
  analogy: `To relabel a spice rack you take all jars down, put new labels on, and set them back. Afterwards you have a tidy rack, and the plan on the inside of the door is out of date until you redraw it.`,
  wrongCode: `const centsByDrink = { tea: 250, cocoa: 380 };

const euros = Object.fromEntries(
  Object.entries(centsByDrink).map(([drink, cents]) => [drink, cents / 100]),
);
const teaPrice: string = euros.tea;`,
  compilerError: `index.ts(6,7): error TS2322: Type 'number' is not assignable to type 'string'.`,
  code: `const centsByDrink = { tea: 250, cocoa: 380, water: 0 };

const priced = Object.entries(centsByDrink)
  .filter(([, cents]) => cents > 0)
  .map(([drink, cents]) => [drink.toUpperCase(), (cents / 100).toFixed(2)]);

const menu: Record<string, string> = Object.fromEntries(priced);
console.log(menu);
console.log(centsByDrink);`,
  compilerResult: `No errors.`,
  output: `{ TEA: '2.50', COCOA: '3.80' }
{ tea: 250, cocoa: 380, water: 0 }`,
  note: `Annotate the variable that receives the result. It costs a few characters and documents what the pipeline is supposed to produce.`,
  mistakes: [
    `Modifying the object inside a loop over its keys. Build a new one, so that callers holding the old one are not surprised.`,
    `Expecting duplicates to be merged. If two entries have the same key, the later one wins without a message.`
  ],
  edgeCases: [
    `Entries with symbol keys survive fromEntries, but Object.entries never produces them, so the round trip loses them.`
  ],
  subsections: [
    {
      heading: `2.1 A typed mapValues helper`,
      level: `intermediate`,
      paragraphs: [
        `The most frequent transformation keeps the keys and changes the values. That relation can be expressed with a type: the result has the same keys as the input, and each value is whatever the callback returns. Write it once as a helper and you get autocomplete on the result.`,
        `Inside, the assertion is needed again, because fromEntries cannot know that every key came back. The helper's body guarantees it, and the assertion stays in one place.`
      ],
      analogy: `Exchanging every coin in a sorted tray for a foreign coin leaves the slots where they were. You can still say "the second slot on the left".`,
      wrongCode: `function mapValues<T extends object, Out>(
  source: T,
  change: (value: T[keyof T]) => Out,
): { [Key in keyof T]: Out } {
  const entries = Object.entries(source).map(([key, value]) => [key, change(value)]);
  return Object.fromEntries(entries) as { [Key in keyof T]: Out };
}

const seconds = { swim: 1810, run: 2405 };
mapValues(seconds, (value) => \`\${value}s\`).cycle;`,
      compilerError: `index.ts(10,44): error TS2339: Property 'cycle' does not exist on type '{ swim: string; run: string; }'.`,
      code: `function mapValues<T extends object, Out>(
  source: T,
  change: (value: T[keyof T]) => Out,
): { [Key in keyof T]: Out } {
  const entries = Object.entries(source).map(([key, value]) => [key, change(value)]);
  return Object.fromEntries(entries) as { [Key in keyof T]: Out };
}

const seconds = { swim: 1810, run: 2405 };
const readable = mapValues(seconds, (value) => {
  return \`\${Math.floor(value / 60)}:\${String(value % 60).padStart(2, "0")}\`;
});

console.log(readable.swim, readable.run);`,
      compilerResult: `No errors.`,
      output: `30:10 40:05`,
      note: `If the values have different types, T[keyof T] is their union and the callback has to handle each member. For such objects writing out the new literal is often simpler.`
    },
    {
      heading: `2.2 Between objects and Maps`,
      level: `intermediate`,
      paragraphs: [
        `new Map(Object.entries(record)) gives you a Map, and Object.fromEntries(map) takes you back. Use a Map while you add, delete and count, and convert at the border, for example before JSON.stringify, which writes a Map as an empty object.`,
        `For grouping a list there is Object.groupBy. It was added to the TypeScript declarations in 5.4 and needs Node 21 or later, so treat it as course only, not usable in this site's code. A Map and a loop do the same today.`
      ],
      analogy: `While sorting the post you use open pigeonholes that can be added at will. For the delivery you tie the letters into labelled bundles, because the van has no pigeonholes.`,
      wrongCode: `const guests = [{ name: "Ada", table: "A" }, { name: "Ben", table: "B" }];
const byTable = Object.groupBy(guests, (guest) => guest.table);
console.log(byTable);`,
      compilerError: `index.ts(2,24): error TS2339: Property 'groupBy' does not exist on type 'ObjectConstructor'.
index.ts(2,41): error TS7006: Parameter 'guest' implicitly has an 'any' type.`,
      code: `const guests = [
  { name: "Ada", table: "A" },
  { name: "Ben", table: "B" },
  { name: "Cleo", table: "A" },
];

const byTable = new Map<string, string[]>();
for (const { name, table } of guests) {
  byTable.set(table, [...(byTable.get(table) ?? []), name]);
}

console.log(JSON.stringify(byTable));
console.log(JSON.stringify(Object.fromEntries(byTable)));`,
      compilerResult: `No errors.`,
      output: `{}
{"A":["Ada","Cleo"],"B":["Ben"]}`,
      note: `The first line of output is the classic: an empty object, although the Map has two entries.`
    }
  ]
};
