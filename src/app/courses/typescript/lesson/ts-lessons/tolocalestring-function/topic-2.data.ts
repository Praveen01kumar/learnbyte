import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `2. Digits, grouping and rounding`,
  level: `beginner`,
  paragraphs: [
    `Options come second, as an object of type Intl.NumberFormatOptions. For plain numbers two of them do most of the work: minimumFractionDigits pads with zeros, maximumFractionDigits rounds. Set both to the same value and you get the fixed layout of toFixed, with separators on top.`,
    `The interplay matters. Raising only the minimum raises the maximum along with it. Setting a maximum below an explicit minimum is a contradiction and throws. TypeScript sees two optional numbers and has no way to compare them.`,
    `Unlike toFixed, this rounding starts from the short decimal form of the number, at least in Node 20. The famous 1.005 therefore becomes 1.01 here.`
  ],
  analogy: `A form for a race time has two boxes behind the point. The minimum says how many boxes must be filled, the maximum says how many exist.`,
  wrongCode: `const lapSeconds = 83.4567;
lapSeconds.toLocaleString("en-US", { maxFractionDigits: 2 });`,
  compilerError: `index.ts(2,38): error TS2769: No overload matches this call.
  Overload 1 of 2, '(locales?: LocalesArgument, options?: NumberFormatOptions | undefined): string', gave the following error.
    Argument of type '{ maxFractionDigits: number; }' is not assignable to parameter of type 'NumberFormatOptions'.
      Object literal may only specify known properties, but 'maxFractionDigits' does not exist in type 'NumberFormatOptions'. Did you mean to write 'maximumFractionDigits'?
  Overload 2 of 2, '(locales?: string | string[] | undefined, options?: NumberFormatOptions | undefined): string', gave the following error.
    Argument of type '{ maxFractionDigits: number; }' is not assignable to parameter of type 'NumberFormatOptions'.
      Object literal may only specify known properties, but 'maxFractionDigits' does not exist in type 'NumberFormatOptions'. Did you mean to write 'maximumFractionDigits'?`,
  code: `const twoDigits: Intl.NumberFormatOptions = {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
};

console.log((83.4567).toLocaleString("en-US", twoDigits));
console.log((7).toLocaleString("en-US", twoDigits));
console.log((1.005).toLocaleString("en-US", twoDigits), "vs", (1.005).toFixed(2));`,
  compilerResult: `No errors.`,
  output: `83.46
7.00
1.01 vs 1.00`,
  note: `Annotating the options with Intl.NumberFormatOptions gives you autocomplete for every option name, and a misspelled one is rejected on the spot. The error is a long TS2769 because the library declares the method twice, once per lib version. Read one of the two repeated halves and ignore the other.`,
  mistakes: [
    `Setting only minimumFractionDigits to 2 and expecting two decimals. The maximum stays at three, so 1.2345 prints as 1.235.`,
    `Reading formatted text back with Number(). For anything with a comma in it the result is NaN.`
  ],
  edgeCases: [
    `Very small negative numbers can print as -0. Node 20 understands signDisplay: "negative" for this case, but the 5.0 declarations do not list that value yet, so test for zero yourself.`
  ],
  subsections: [
    {
      heading: `2.1 Significant digits and compact numbers`,
      level: `intermediate`,
      paragraphs: [
        `Counting decimals is wrong for values of very different size. A follower count of 1,284,500 and one of 87 should both be short. Compact notation shortens large values to forms such as 1.3M, and maximumSignificantDigits limits how many meaningful digits you keep.`,
        `The notation option is typed as a union of four literals, so this is one of the options where TypeScript really does protect you.`
      ],
      analogy: `Nobody says the stadium held forty-one thousand three hundred and six people. You say about forty-one thousand, and for the village hall you say eighty-seven.`,
      wrongCode: `const followers = 1284500;
followers.toLocaleString("en-US", { notation: "short" });`,
      compilerError: `index.ts(2,37): error TS2769: No overload matches this call.
  Overload 1 of 2, '(locales?: LocalesArgument, options?: NumberFormatOptions | undefined): string', gave the following error.
    Type '"short"' is not assignable to type '"standard" | "scientific" | "engineering" | "compact" | undefined'.
  Overload 2 of 2, '(locales?: string | string[] | undefined, options?: NumberFormatOptions | undefined): string', gave the following error.
    Type '"short"' is not assignable to type '"standard" | "scientific" | "engineering" | "compact" | undefined'.`,
      code: `const audience: number[] = [87, 4310, 1284500, 2_050_000_000];

for (const count of audience) {
  const compact = count.toLocaleString("en-US", { notation: "compact" });
  const rough = count.toLocaleString("en-US", { maximumSignificantDigits: 2 });
  console.log(compact.padEnd(6), rough);
}`,
      compilerResult: `No errors.`,
      output: `87     87
4.3K   4,300
1.3M   1,300,000
2.1B   2,100,000,000`,
      note: `Offer the exact number somewhere, for example in a tooltip. Compact text is for scanning, not for accounting.`
    },
    {
      heading: `2.2 Turning the grouping off`,
      level: `beginner`,
      paragraphs: [
        `Not every number is an amount. Years, order numbers and room numbers must never be grouped. A sign reading "Founded in 1,987" is a classic, produced by one general formatting function applied to everything.`,
        `With useGrouping: false the separators disappear and the rest of the locale rules stay. Often an even simpler answer is right: identifiers are text, so do not format them at all.`
      ],
      analogy: `You read a phone number in blocks and a price in thousands. Mixing the two habits up makes both hard to understand.`,
      code: `interface HotelFacts {
  readonly foundedIn: number;
  readonly nightsSold: number;
}

const hotel: HotelFacts = { foundedIn: 1987, nightsSold: 212450 };
const year = hotel.foundedIn.toLocaleString("en-US", { useGrouping: false });

console.log("careless:", hotel.foundedIn.toLocaleString("en-US"));
console.log("correct: ", year, "/", hotel.nightsSold.toLocaleString("en-US"));`,
      compilerResult: `No errors.`,
      output: `careless: 1,987
correct:  1987 / 212,450`,
      note: `Use minimumIntegerDigits when you need leading zeros, for instance 2 for a week number shown as 07.`
    }
  ]
};
