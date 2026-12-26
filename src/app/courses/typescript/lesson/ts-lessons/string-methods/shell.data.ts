import { ILessonOutline } from '../../ts-lesson/ts-lesson-outline.interface';

export const lessonPart: ILessonOutline = {
  slug: `string-methods`,
  course: `TypeScript`,
  module: `Methods`,
  order: 108,
  title: `TypeScript String Methods: Search, Cut, Clean and Replace Text Safely`,
  subtitle: `Work through the string methods you will use every week, with the types they return and the undefined, null and -1 results that need handling.`,
  introduction: [
    `TypeScript string methods are the JavaScript ones, described in type declaration files that come with the compiler. Nothing about their behaviour changes. What you gain is that the compiler knows what each method accepts and what it may give back, and it reminds you of the cases that normally surface as "Cannot read properties of undefined" in a log file.`,
    `Text is where most programs meet the outside world. File names, postcodes, pasted phone numbers, log lines, search boxes: all of it arrives as a string with stray spaces and inconsistent capitals. You could reach for a regular expression every time. Usually two or three plain methods do the job and can be read by the next person.`,
    `The lesson groups the methods by task and not by alphabet: reading characters, searching, cutting, cleaning and building, replacing with patterns, and finally comparing text from different languages. For every group you will see the return type to watch.`
  ],
  summary: [
    `String methods return new strings, and the original never changes.`,
    `The types tell you about undefined from at and null from match, but not about -1 from indexOf or missing parts after split.`,
    `slice, split and join take text apart and put it together, and pad methods align it.`,
    `replaceAll or a pattern with g changes every match, and a function can calculate the replacement.`,
    `Methods return string, so a literal type has to be recovered by a lookup or a typed wrapper.`,
    `For names and emoji, use normalize, Intl.Segmenter and localeCompare.`
  ],
  metaTitle: `TypeScript String Methods With Typed Examples`,
  metaDescription: `A practical guide to TypeScript string methods: slice, split, includes, trim, padStart, replaceAll, match, matchAll, at, normalize and localeCompare.`,
  keywords: [
    `typescript string methods`,
    `string slice typescript`,
    `typescript split string`,
    `replaceall typescript`,
    `matchall typescript`,
    `string includes`,
    `padstart`,
    `localecompare`
  ],
  level: `beginner`,
  readTime: 31,
  updated: `2026-12-25`,
  versions: `TypeScript 5.0.4 (strict) · verified on Node.js 20.20.1 · at() needs lib ES2022, replaceAll() needs lib ES2021`,
  prerequisites: [
    `Variables, functions and arrays in TypeScript.`,
    `Union types such as string | undefined and how to check for undefined.`,
    `A rough idea of regular expressions, for the fifth topic only.`
  ],
  commonMistakes: [
    `Ignoring the returned string and expecting the original to have changed.`,
    `Using the result of indexOf as a condition, or passing -1 on to slice.`,
    `Expecting replace with a string to change every occurrence.`,
    `Taking the number of parts from split for granted.`,
    `Reading match groups without testing for null.`,
    `Counting visible characters with length when emoji may occur.`,
    `Sorting names with < or with a sort that has no compare function.`,
    `Casting a cleaned string to a union type instead of looking it up.`
  ],
  bestPractices: [
    `Clean text once at the entrance: normalize, trim, and case if it does not matter.`,
    `Prefer includes, startsWith and endsWith over positions when the answer is yes or no.`,
    `Use slice for cutting and forget substring and substr.`,
    `Give destructured parts of a split default values.`,
    `Annotate the parameters of a replacer function, as they are any by default.`,
    `Pass a language tag to localeCompare and the toLocale methods.`,
    `Match the lib option to the runtime you really deploy to.`
  ],
  faq: [
    {
      question: `Does TypeScript add string methods of its own?`,
      answer: `No. All of them come from JavaScript. TypeScript supplies declarations, so that calls are checked and the editor can complete them. The types Uppercase, Lowercase, Capitalize and Uncapitalize are something else: they work on types and do nothing at runtime.`
    },
    {
      question: `Which is better, a regular expression or plain methods?`,
      answer: `Plain methods as long as they express the task directly, for example endsWith or split. Regular expressions are worth it when there is a pattern, such as "digits followed by a unit". If you need more than one line of comment to explain the expression, split the work into steps.`
    },
    {
      question: `How do I check whether a string is empty or blank?`,
      answer: `Compare with an empty string, or with text.trim() === "" if whitespace should count as empty. A truthiness check also treats an empty string as false, but it mixes that case with undefined, which you may want to handle differently.`
    }
  ],
  furtherReading: [
    {
      label: `MDN: String`,
      url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String`
    },
    {
      label: `MDN: String.prototype.matchAll`,
      url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/matchAll`
    },
    {
      label: `MDN: Intl.Segmenter`,
      url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/Segmenter`
    },
    {
      label: `TSConfig reference: lib`,
      url: `https://www.typescriptlang.org/tsconfig#lib`
    },
    {
      label: `TypeScript Handbook: Template Literal Types and string helpers`,
      url: `https://www.typescriptlang.org/docs/handbook/2/template-literal-types.html`
    },
    {
      label: `ECMAScript specification: String objects`,
      url: `https://tc39.es/ecma262/#sec-string-objects`
    }
  ],
  related: [
    {
      label: `Methods`,
      path: `/typescript/v1/methodsM`,
      lessonId: `methods-m`
    },
    {
      label: `Array Methods`,
      path: `/typescript/v1/methodsM/arrayMethods`,
      lessonId: `array-methods`
    },
    {
      label: `Lowercase <StringType>`,
      path: `/typescript/v1/utilityType/lowercaseType`,
      lessonId: `lowercase-type`
    },
    {
      label: `Primitive types`,
      path: `/typescript/v1/fundamentals/primitive-types`,
      lessonId: `primitive-types`
    }
  ],
  previous: {
    label: `Array Methods`,
    path: `/typescript/v1/methodsM/arrayMethods`,
    lessonId: `array-methods`
  },
  next: {
    label: `Object Methods`,
    path: `/typescript/v1/methodsM/objectMethods`,
    lessonId: `object-methods`
  },
  topics: [
    {
      heading: `1. How string methods behave`,
      level: `beginner`,
      estimatedWords: 527,
      subtopics: [
        {
          heading: `1.1 Reading single characters`,
          level: `beginner`
        },
        {
          heading: `1.2 Methods that your lib does not know`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `2. Searching inside text`,
      level: `beginner`,
      estimatedWords: 464,
      subtopics: [
        {
          heading: `2.1 Positions with indexOf and lastIndexOf`,
          level: `beginner`
        },
        {
          heading: `2.2 Counting and finding every match`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `3. Cutting and splitting`,
      level: `beginner`,
      estimatedWords: 473,
      subtopics: [
        {
          heading: `3.1 slice or substring`,
          level: `intermediate`
        },
        {
          heading: `3.2 From text to list and back`,
          level: `beginner`
        }
      ]
    },
    {
      heading: `4. Cleaning and building strings`,
      level: `intermediate`,
      estimatedWords: 612,
      subtopics: [
        {
          heading: `4.1 Columns and codes with padding`,
          level: `beginner`
        },
        {
          heading: `4.2 Case conversion and its limits`,
          level: `intermediate`
        },
        {
          heading: `4.3 Keeping literal types through a method`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `5. Replacing and matching with patterns`,
      level: `intermediate`,
      estimatedWords: 505,
      subtopics: [
        {
          heading: `5.1 match returns null, and groups may be missing`,
          level: `intermediate`
        },
        {
          heading: `5.2 All matches with matchAll`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `6. Text from many languages`,
      level: `advanced`,
      estimatedWords: 510,
      subtopics: [
        {
          heading: `6.1 Equal to the eye, different in memory`,
          level: `advanced`
        },
        {
          heading: `6.2 Sorting with localeCompare`,
          level: `intermediate`
        }
      ]
    }
  ],
  miniProjectTitle: `Contact list importer`,
  exerciseCount: 4,
  interviewCount: 4
};
