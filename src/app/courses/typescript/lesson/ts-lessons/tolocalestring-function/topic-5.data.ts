import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `5. What the TypeScript signatures tell you`,
  level: `intermediate`,
  paragraphs: [
    `There is not one toLocaleString but several, each declared on its own interface. Number takes NumberFormatOptions, Date takes DateTimeFormatOptions, BigInt has its own options type. If you hand date options to a number, the compiler notices.`,
    `The base version on Object takes no arguments at all. Every object has it, which means calling it on some class of yours compiles and gives you whatever toString gives. Useful output appears only when the class defines the method.`,
    `Method declarations live in the lib files, selected by target and lib. That is why an option can be missing for your colleague with an old configuration and present for you.`
  ],
  analogy: `Several shops on one street have a bell on the door. Pressing it does something sensible in each, but the florist and the locksmith expect rather different requests.`,
  wrongCode: `const seats = 420;
seats.toLocaleString("en-US", { dateStyle: "short" });`,
  compilerError: `index.ts(2,33): error TS2769: No overload matches this call.
  Overload 1 of 2, '(locales?: LocalesArgument, options?: NumberFormatOptions | undefined): string', gave the following error.
    Argument of type '{ dateStyle: string; }' is not assignable to parameter of type 'NumberFormatOptions'.
      Object literal may only specify known properties, and 'dateStyle' does not exist in type 'NumberFormatOptions'.
  Overload 2 of 2, '(locales?: string | string[] | undefined, options?: NumberFormatOptions | undefined): string', gave the following error.
    Argument of type '{ dateStyle: string; }' is not assignable to parameter of type 'NumberFormatOptions'.
      Object literal may only specify known properties, and 'dateStyle' does not exist in type 'NumberFormatOptions'.`,
  code: `const ticketsSold = 9_007_199_254_740_993n;
const premiere = new Date(Date.UTC(2025, 1, 14, 19));

console.log(ticketsSold.toLocaleString("en-US"));
console.log(Number(ticketsSold).toLocaleString("en-US"));
console.log(premiere.toLocaleDateString("en-US", { timeZone: "UTC", month: "short", day: "numeric" }));`,
  compilerResult: `No errors.`,
  output: `9,007,199,254,740,993
9,007,199,254,740,992
Feb 14`,
  note: `Compare the last digits of the first two lines. The bigint keeps the exact value, the detour through number loses it.`,
  mistakes: [
    `Declaring one helper parameter as number | Date and passing the same options to both. Narrow first, then call the matching version.`,
    `Using (value: object) => value.toLocaleString() and expecting nicely formatted fields. For ordinary objects you get [object Object].`
  ],
  edgeCases: [
    `Under the ES5 lib, locales is string | string[]. The ES2020 version widens it to Intl.LocalesArgument, which also accepts Intl.Locale objects.`
  ],
  subsections: [
    {
      heading: `5.1 When shared options lose their literal types`,
      level: `intermediate`,
      paragraphs: [
        `Pulling options out into a constant is good practice, and it causes a confusing error the first time. A property in a mutable object literal is widened, so notation: "compact" becomes notation: string, and string does not fit the union that the parameter wants.`,
        `Three fixes exist: annotate the constant, add as const, or write satisfies Intl.NumberFormatOptions. The last one checks the names and keeps the exact values. It needs TypeScript 4.9.`
      ],
      analogy: `You write "oat milk" on a shopping list and your flatmate reports it as "some milk". The information got lost in the retelling, not in the shop.`,
      wrongCode: `const headline = { notation: "compact", maximumFractionDigits: 1 };
(48250).toLocaleString("en-US", headline);`,
      compilerError: `index.ts(2,33): error TS2769: No overload matches this call.
  Overload 1 of 2, '(locales?: LocalesArgument, options?: NumberFormatOptions | undefined): string', gave the following error.
    Argument of type '{ notation: string; maximumFractionDigits: number; }' is not assignable to parameter of type 'NumberFormatOptions'.
      Types of property 'notation' are incompatible.
        Type 'string' is not assignable to type '"compact" | "standard" | "scientific" | "engineering" | undefined'.
  Overload 2 of 2, '(locales?: string | string[] | undefined, options?: NumberFormatOptions | undefined): string', gave the following error.
    Argument of type '{ notation: string; maximumFractionDigits: number; }' is not assignable to parameter of type 'NumberFormatOptions'.`,
      code: `const headline = {
  notation: "compact",
  maximumFractionDigits: 1,
} satisfies Intl.NumberFormatOptions;

console.log((48250).toLocaleString("en-US", headline));
console.log(headline.maximumFractionDigits + 1);`,
      compilerResult: `No errors. With satisfies the property maximumFractionDigits is known to be present, so the addition needs no undefined check.`,
      output: `48.3K
2`,
      note: `With a plain annotation the second line would fail under strict, because every option is declared optional.`
    },
    {
      heading: `5.2 Arrays pass the call on to their elements`,
      level: `intermediate`,
      paragraphs: [
        `Array.prototype.toLocaleString calls the method on each element and joins the results with a comma. Modern engines forward the locale and the options to the elements. The 5.0 type declarations do not know that: they list no parameters, so passing a locale is an error.`,
        `Mapping yourself is clearer anyway. You choose the separator, and you are not left with 1,200,3,400, where nobody can tell the numbers from the list.`
      ],
      analogy: `Asking a group to introduce itself makes everyone speak in turn. If they all talk without a pause, you cannot tell where one name ends and the next begins.`,
      wrongCode: `const nightlyRates = [1200.5, 3400];
console.log(nightlyRates.toLocaleString("de-DE"));`,
      compilerError: `index.ts(2,41): error TS2554: Expected 0 arguments, but got 1.`,
      code: `const nightlyRates = [1200.5, 3400];
const texts = nightlyRates.map((rate) => rate.toLocaleString("de-DE"));
console.log(texts.join(" / "));

const cities = ["Oslo", "Lima", "Hue"];
const list = new Intl.ListFormat("en-GB", { style: "long", type: "conjunction" });
console.log(list.format(cities));`,
      compilerResult: `No errors.`,
      output: `1.200,5 / 3.400
Oslo, Lima and Hue`,
      note: `Intl.ListFormat puts the right word for "and" between the last two items. Its types need the ES2021 lib.`
    }
  ]
};
