import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `1. One value, many spellings`,
  level: `beginner`,
  paragraphs: [
    `The simplest call has one argument, a locale tag: value.toLocaleString("en-US"). For a number you get grouping separators and at most three decimals. The return type is string, as with every formatting method.`,
    `Both parameters are optional, and leaving out the first one is the mistake that creates the most confusion. Without a locale the engine uses the default of the machine it runs on. On your laptop that is your own language. On a server it is whatever the container was built with. The same code then prints different text in different places, and no compiler can warn you, because an omitted optional argument is perfectly legal.`,
    `Behind the call sits the Intl API. toLocaleString builds a formatter for your locale and options, feeds the number through it once, and returns the text.`
  ],
  analogy: `A museum prints one audio guide script per language. The painting is the same, the year it was made is the same, and still every visitor hears the date pronounced in a familiar way.`,
  wrongCode: `const visitors = 1284500;
const banner: number = visitors.toLocaleString("en-US");`,
  compilerError: `index.ts(2,7): error TS2322: Type 'string' is not assignable to type 'number'.`,
  code: `const visitors = 1284500.75;

for (const locale of ["en-US", "de-DE", "en-IN"]) {
  console.log(locale.padEnd(6), visitors.toLocaleString(locale));
}`,
  compilerResult: `No errors.`,
  output: `en-US  1,284,500.75
de-DE  1.284.500,75
en-IN  12,84,500.75`,
  note: `Look at the Indian format: after the first three digits, groups have two digits. If you ever wrote a regular expression to insert commas, this is the case it got wrong.`,
  mistakes: [
    `Calling toLocaleString() without a locale in code that runs on a server. The result depends on the environment, and so do your tests.`,
    `Sending formatted text to an API. The receiver cannot tell whether 1.250 means a thousand or a bit more than one.`
  ],
  edgeCases: [
    `Up to three decimals are kept by default, and zeros at the end are dropped. A value of 2.5 prints as 2.5, not as 2.50.`
  ],
  subsections: [
    {
      heading: `1.1 What a locale tag consists of`,
      level: `beginner`,
      paragraphs: [
        `A tag names a language and, usually, a region: pt-BR is Portuguese as written in Brazil, pt-PT is the version from Portugal. The parts are joined with a hyphen. An underscore, common in other ecosystems, is rejected while the program runs.`,
        `For TypeScript the parameter is a plain string or an array of strings, so a malformed tag compiles. If your product supports a fixed set of locales, write them as a union. That turns the typo into a compile error and gives you autocomplete.`
      ],
      analogy: `Post needs a country and a city. With only the country, the letter arrives somewhere plausible. With the two run together in the wrong notation, the sorting machine spits it out.`,
      wrongCode: `const price = 1999;
console.log(price.toLocaleString("en_US"));`,
      compilerError: `No compiler error. At runtime:
RangeError: Incorrect locale information provided`,
      code: `type SupportedLocale = "en-GB" | "de-DE" | "es-ES";

function guestCount(count: number, locale: SupportedLocale): string {
  return count.toLocaleString(locale);
}

console.log(guestCount(12840, "en-GB"));
console.log(guestCount(12840, "de-DE"));
console.log(guestCount(1284, "es-ES"));`,
      compilerResult: `No errors.`,
      output: `12,840
12.840
1284`,
      note: `Spanish leaves four-digit numbers without a separator. That is correct, so do not "repair" it.`
    },
    {
      heading: `1.2 Fallback lists and unsupported languages`,
      level: `intermediate`,
      paragraphs: [
        `You may pass an array of tags in order of preference. The engine takes the first one it has data for. When none matches it silently uses the default locale, and no error tells you that the fallback happened.`,
        `To find out beforehand, ask Intl.NumberFormat.supportedLocalesOf. It filters your list and returns what the runtime can serve.`
      ],
      analogy: `You ask a waiter for the menu in Welsh, or else in English. He brings the English one without comment. If you need to know whether a Welsh one exists, you have to ask that question separately.`,
      code: `const wishList = ["xx", "de-AT", "en-GB"];

const available = Intl.NumberFormat.supportedLocalesOf(wishList);
console.log(available.join(", "));

const [preferred = "en-US"] = available;
console.log(preferred, (0.5).toLocaleString(preferred));`,
      compilerResult: `No errors.`,
      output: `de-AT, en-GB
de-AT 0,5`,
      note: `Give your own default, such as en-US above, when the filtered list is empty. That keeps the result the same on every machine.`
    }
  ]
};
