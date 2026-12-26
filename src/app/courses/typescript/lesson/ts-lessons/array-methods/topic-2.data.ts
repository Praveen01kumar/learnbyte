import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `2. Searching and testing`,
  level: `beginner`,
  paragraphs: [
    `Four questions, four methods. Which element? find. At which position? findIndex or indexOf. Is there any? some. Do all? every. For a plain value, includes tells you whether it occurs.`,
    `They stop as soon as the answer is known. find on a list of ten thousand entries looks at three if the third one matches. That is why orders.filter(...)[0] is the poorer choice: it checks everything and builds an array that nobody needs.`,
    `find returns T | undefined, since there may be no match. Under strict you have to deal with it before using a property. findIndex returns -1 instead, which the type number does not reveal.`
  ],
  analogy: `You ask at the lost property office for a red umbrella. The clerk walks along the shelf and stops at the first one. He does not first fetch every red umbrella so that you can choose.`,
  wrongCode: `const stalls = [{ id: 4, owner: "Petra" }, { id: 9, owner: "Yusuf" }];
const owner: string = stalls.find((stall) => stall.id === 7).owner;`,
  compilerError: `index.ts(2,23): error TS2532: Object is possibly 'undefined'.`,
  code: `const stalls = [{ id: 4, owner: "Petra" }, { id: 9, owner: "Yusuf" }];

function ownerOf(id: number): string {
  return stalls.find((stall) => stall.id === id)?.owner ?? "free";
}

console.log(ownerOf(9), ownerOf(7));
console.log(stalls.findIndex((stall) => stall.id === 7));
console.log(stalls.some((stall) => stall.owner === "Petra"), stalls.every((stall) => stall.id < 5));`,
  compilerResult: `No errors.`,
  output: `Yusuf free
-1
true false`,
  note: `If you search the same list by id again and again, build a Map once. Its get method has the same T | undefined in the result, and no search takes place.`,
  mistakes: [
    `Writing find(...)! to get rid of undefined. The assertion turns a clear compile error into a crash later.`,
    `Using indexOf for objects. It compares identities, so an equal looking literal is never found.`
  ],
  edgeCases: [
    `includes finds NaN and indexOf does not, because they use different rules for equality.`
  ],
  subsections: [
    {
      heading: `2.1 every on an empty list`,
      level: `beginner`,
      paragraphs: [
        `every returns true for an empty array and some returns false. In logic this is sound: there is no counterexample, and there is no example. In a program it can release an order without items for shipping.`,
        `Whenever an empty list has a meaning of its own, test the length explicitly.`
      ],
      analogy: `"All my yachts are paid off." The sentence is true for anyone who owns none.`,
      wrongCode: `const packedFlags: boolean[] = [];
if (packedFlags.every((packed) => packed)) {
  console.log("order complete, print the label");
}`,
      compilerError: `No compiler error. At runtime:
order complete, print the label`,
      code: `function shippingState(packedFlags: readonly boolean[]): string {
  if (packedFlags.length === 0) {
    return "nothing ordered";
  }
  return packedFlags.every((packed) => packed) ? "ready" : "still packing";
}

console.log(shippingState([]));
console.log(shippingState([true, true]), "/", shippingState([true, false]));`,
      compilerResult: `No errors.`,
      output: `nothing ordered
ready / still packing`,
      note: `The same applies to calculated values: Math.max() without arguments is -Infinity. Empty input deserves its own line in every test.`
    },
    {
      heading: `2.2 includes and literal types`,
      level: `intermediate`,
      paragraphs: [
        `An array declared with as const has a narrow element type. includes then accepts only values of that type, and a plain string is refused with TS2345. That feels backwards, as testing an unknown string is precisely the point.`,
        `Widen the array for the test, inside a small predicate. The function takes a string and tells the compiler afterwards that it is one of the listed words.`
      ],
      analogy: `The doorman has a list with three names. He should be allowed to compare any visitor with it, not only those already on it.`,
      wrongCode: `const seasons = ["spring", "autumn"] as const;

function hasMarket(season: string): boolean {
  return seasons.includes(season);
}`,
      compilerError: `index.ts(4,27): error TS2345: Argument of type 'string' is not assignable to parameter of type '"spring" | "autumn"'.`,
      code: `const seasons = ["spring", "autumn"] as const;
type MarketSeason = (typeof seasons)[number];

function isMarketSeason(season: string): season is MarketSeason {
  return (seasons as readonly string[]).includes(season);
}

const openingHours: Record<MarketSeason, string> = { spring: "9-13", autumn: "10-16" };

for (const season of ["autumn", "winter"]) {
  console.log(season, isMarketSeason(season) ? openingHours[season] : "closed");
}`,
      compilerResult: `No errors.`,
      output: `autumn 10-16
winter closed`,
      note: `This widening assertion is harmless: every array of those two literals is also a readonly array of strings.`
    }
  ]
};
