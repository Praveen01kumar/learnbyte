import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `4. Tables that must be complete`,
  level: `intermediate`,
  paragraphs: [
    `Many decisions only map a word to a value. For them an object is better than a switch, and exhaustiveness comes for free: Record<Species, number> requires a key for each member. A missing key is an error at the table, an additional key as well.`,
    `The message is also the best of all the techniques, since it names the missing property. And you can use the table for other things, such as looping over it or passing it to a function.`,
    `There is a limit. In a table every entry sees the same types. If the calculation needs the data of a variant, use a switch or a table of functions as in the lesson on discriminated unions.`
  ],
  analogy: `The key cabinet in the caretaker's office has a hook for each room, with a name above it. An empty hook is visible from the door. Nobody has to go through the rooms to notice.`,
  wrongCode: `type Species = "owl" | "otter" | "lynx";

const feedGrams: Record<Species, number> = {
  owl: 250,
  otter: 1100,
};`,
  compilerError: `index.ts(3,7): error TS2741: Property 'lynx' is missing in type '{ owl: number; otter: number; }' but required in type 'Record<Species, number>'.`,
  code: `type Species = "owl" | "otter" | "lynx";

const feedGrams: Record<Species, number> = {
  owl: 250,
  otter: 1100,
  lynx: 1400,
};

function order(animals: Species[]): string {
  const grams = animals.reduce((sum, species) => sum + feedGrams[species], 0);
  return \`\${(grams / 1000).toFixed(2)} kg\`;
}

console.log(order(["owl", "owl", "lynx"]));`,
  compilerResult: `No errors.`,
  output: `1.90 kg`,
  note: `When you add a member to the union, start with the tables. They tell you in one go what the new member needs.`,
  mistakes: [
    `Typing the table as Record<string, number> or { [key: string]: number }. Everything is allowed then, and nothing is missing.`,
    `Using Partial<Record<...>> and forgetting to deal with undefined. Partial is a decision against completeness.`
  ],
  edgeCases: [
    `Values from outside can miss the table. feedGrams[name] is then undefined at runtime, whatever the type says. Check with Object.hasOwn first.`
  ],
  subsections: [
    {
      heading: `4.1 satisfies keeps the exact values`,
      level: `intermediate`,
      paragraphs: [
        `An annotation with Record<Species, string> makes each value a string and nothing more. With satisfies, the compiler checks for completeness but keeps the inferred type, including which key has which kind of value.`,
        `This helps when the values differ from each other, or if you want to derive another type from the table afterwards.`
      ],
      analogy: `The inspector who checks whether every drawer has a label does not replace your labels with a uniform "drawer". They stay as detailed as you wrote them.`,
      wrongCode: `type Channel = "news" | "sport" | "kids";

const slots = {
  news: { from: 6, live: true },
  sport: { from: 18, live: true },
} satisfies Record<Channel, { from: number; live: boolean }>;`,
      compilerError: `index.ts(6,13): error TS1360: Type '{ news: { from: number; live: true; }; sport: { from: number; live: true; }; }' does not satisfy the expected type 'Record<Channel, { from: number; live: boolean; }>'.
  Property 'kids' is missing in type '{ news: { from: number; live: true; }; sport: { from: number; live: true; }; }' but required in type 'Record<Channel, { from: number; live: boolean; }>'.`,
      code: `type Channel = "news" | "sport" | "kids";

const slots = {
  news: { from: 6, presenter: "Ruth" },
  sport: { from: 18 },
  kids: { from: 15, songs: ["Rain drum", "Seven frogs"] },
} satisfies Record<Channel, { from: number; [extra: string]: string | number | string[] }>;

const channels = Object.keys(slots).length;
console.log(channels, slots.news.presenter.toUpperCase(), slots.kids.songs.length);`,
      compilerResult: `No errors.`,
      output: `3 RUTH 2`,
      note: `With the annotation instead of satisfies, slots.news.presenter would have the type string | number | string[], and toUpperCase would be an error.`
    },
    {
      heading: `4.2 Is my list complete?`,
      level: `advanced`,
      paragraphs: [
        `An array of all members, for example for a select box, is not checked: Species[] accepts an array with a single element. The simplest protection is to turn the direction around and derive the type from the array.`,
        `If the union comes from elsewhere, compare them. Exclude removes the members of the list from the union. The result must be never. An assignment to a type that only accepts true in this case makes the compiler report the missing words.`
      ],
      analogy: `Comparing two guest lists is easy: cross out on the first all who are on the second. If the first list still shows a name, that person has not been invited.`,
      wrongCode: `type Season = "spring" | "summer" | "autumn" | "winter";
const options = ["spring", "summer", "winter"] as const satisfies readonly Season[];

type Missing = Exclude<Season, (typeof options)[number]>;
const complete: [Missing] extends [never] ? true : Missing = true;`,
      compilerError: `index.ts(5,7): error TS2322: Type 'true' is not assignable to type '"autumn"'.`,
      code: `type Season = "spring" | "summer" | "autumn" | "winter";

const options = ["spring", "summer", "autumn", "winter"] as const satisfies readonly Season[];
type Missing = Exclude<Season, (typeof options)[number]>;
const complete: [Missing] extends [never] ? true : Missing = true;

console.log(options.join(" | "), complete);`,
      compilerResult: `No errors.`,
      output: `spring | summer | autumn | winter true`,
      note: `The error names the missing season, since the constant would have to be "autumn" and not true. Put a comment next to it, because the next reader will wonder.`
    }
  ]
};
