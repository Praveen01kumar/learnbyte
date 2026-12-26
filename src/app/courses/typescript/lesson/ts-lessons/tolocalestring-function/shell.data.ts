import { ILessonOutline } from '../../ts-lesson/ts-lesson-outline.interface';

export const lessonPart: ILessonOutline = {
  slug: `tolocalestring-function`,
  course: `TypeScript`,
  module: `Functions`,
  order: 18,
  title: `TypeScript toLocaleString(): Format Numbers, Currency and Dates by Locale`,
  subtitle: `Write numbers and dates the way your readers expect them, with typed options, explicit locales and formatters you can reuse.`,
  introduction: [
    `A guest in Munich books a hotel room for 1.250 euros. Her colleague in Chicago reads the same page and wonders who sells rooms for one euro and a quarter. The TypeScript toLocaleString() method exists for exactly this gap: one value in memory, many correct ways to write it, depending on who is reading.`,
    `You will find it on numbers, bigints, dates and arrays. It takes a locale, which says whose habits to follow, and an options object, which says what kind of thing you are printing. The formatting rules themselves come from a large database that ships inside Node and the browser, so you do not maintain any tables of commas and month names.`,
    `TypeScript checks a good part of those options and stays silent about the rest. Knowing where that line runs saves you from a page that compiles and then stops with a RangeError for customers in one country only.`
  ],
  summary: [
    `toLocaleString turns numbers, bigints and dates into text that follows the habits of a locale.`,
    `The options object selects digits, currency, percent, unit, notation or date fields.`,
    `Names and literal unions are checked by TypeScript, combinations and free strings only by the runtime.`,
    `Dates need a time zone, because a Date stores an instant and not a calendar day.`,
    `Shared option objects need an annotation, as const or satisfies to keep their literal types.`,
    `For heavy use, create an Intl formatter once and call its format method.`
  ],
  metaTitle: `TypeScript toLocaleString(): Numbers, Money and Dates`,
  metaDescription: `Use toLocaleString() in TypeScript to format numbers, currency, percentages, units and dates per locale. Covers typed options, time zones and speed.`,
  keywords: [
    `typescript tolocalestring`,
    `tolocalestring currency`,
    `format number with commas typescript`,
    `intl numberformat typescript`,
    `tolocalestring options type`,
    `tolocalestring date timezone`,
    `locale formatting`
  ],
  level: `intermediate`,
  readTime: 28,
  updated: `2026-12-25`,
  versions: `TypeScript 5.0.4 (strict) · verified on Node.js 20.20.1`,
  prerequisites: [
    `Calling functions with optional parameters and option objects.`,
    `Literal types and unions such as "short" | "long".`,
    `Knowing what a Date object holds.`
  ],
  commonMistakes: [
    `Omitting the locale and getting different output on the laptop, in CI and on the server.`,
    `Omitting timeZone for dates and showing the wrong day to half the readers.`,
    `Writing the style currency without a currency code, which only fails at runtime.`,
    `Passing 25 instead of 0.25 to the percent style.`,
    `Feeding formatted text back into Number() or into a calculation.`,
    `Combining dateStyle with single fields such as weekday.`,
    `Building a new formatter for each cell of a large table.`
  ],
  bestPractices: [
    `Pass an explicit locale, and for dates an explicit time zone.`,
    `Keep raw numbers and ISO dates in state and storage, and format at the last moment.`,
    `Restrict locales, currencies and presets to unions, so typos fail at compile time.`,
    `Check option objects with satisfies Intl.NumberFormatOptions.`,
    `Create formatters once and share them.`,
    `Leave years, ids and phone numbers out of number formatting.`,
    `Normalise special spaces in tests and in plain text exports.`
  ],
  faq: [
    {
      question: `How do I add commas to a number in TypeScript?`,
      answer: `Call value.toLocaleString("en-US"). It returns a string with commas as thousands separators and keeps up to three decimals. Add minimumFractionDigits and maximumFractionDigits if you need a fixed count.`
    },
    {
      question: `Does toLocaleString convert currencies?`,
      answer: `No. It only decides how an amount is written. Converting needs an exchange rate and is your own multiplication, done before formatting.`
    },
    {
      question: `Why does my snapshot test fail although the strings look the same?`,
      answer: `There is probably a non-breaking space in the output. Replace whitespace matched by \\s with an ordinary space before comparing, or compare the parts from formatToParts. Updates of the runtime can also change locale data slightly, so avoid testing exact text for many locales.`
    }
  ],
  furtherReading: [
    {
      label: `MDN: Number.prototype.toLocaleString()`,
      url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number/toLocaleString`
    },
    {
      label: `MDN: Date.prototype.toLocaleString()`,
      url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Date/toLocaleString`
    },
    {
      label: `MDN: Intl.NumberFormat`,
      url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/NumberFormat`
    },
    {
      label: `ECMAScript Internationalization API specification`,
      url: `https://tc39.es/ecma402/`
    },
    {
      label: `TypeScript 4.9 release notes: satisfies`,
      url: `https://www.typescriptlang.org/docs/handbook/release-notes/typescript-4-9.html`
    }
  ],
  related: [
    {
      label: `toFixed() Function`,
      path: `/typescript/v1/functions/tofixedFunction`,
      lessonId: `tofixed-function`
    },
    {
      label: `toPrecision() Function`,
      path: `/typescript/v1/functions/toprecisionFunction`,
      lessonId: `toprecision-function`
    },
    {
      label: `Literal Inference Type`,
      path: `/typescript/v1/advance/literalInferenceType`,
      lessonId: `literal-inference-type`
    },
    {
      label: `Methods`,
      path: `/typescript/v1/methodsM`,
      lessonId: `methods-m`
    }
  ],
  previous: {
    label: `toFixed() Function`,
    path: `/typescript/v1/functions/tofixedFunction`,
    lessonId: `tofixed-function`
  },
  next: {
    label: `toPrecision() Function`,
    path: `/typescript/v1/functions/toprecisionFunction`,
    lessonId: `toprecision-function`
  },
  topics: [
    {
      heading: `1. One value, many spellings`,
      level: `beginner`,
      estimatedWords: 514,
      subtopics: [
        {
          heading: `1.1 What a locale tag consists of`,
          level: `beginner`
        },
        {
          heading: `1.2 Fallback lists and unsupported languages`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `2. Digits, grouping and rounding`,
      level: `beginner`,
      estimatedWords: 462,
      subtopics: [
        {
          heading: `2.1 Significant digits and compact numbers`,
          level: `intermediate`
        },
        {
          heading: `2.2 Turning the grouping off`,
          level: `beginner`
        }
      ]
    },
    {
      heading: `3. Currency, percent and units`,
      level: `intermediate`,
      estimatedWords: 452,
      subtopics: [
        {
          heading: `3.1 Signs, codes and accounting style`,
          level: `intermediate`
        },
        {
          heading: `3.2 Percentages and measuring units`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `4. Dates and time zones`,
      level: `intermediate`,
      estimatedWords: 472,
      subtopics: [
        {
          heading: `4.1 Styles or single fields, not both`,
          level: `beginner`
        },
        {
          heading: `4.2 Invalid dates`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `5. What the TypeScript signatures tell you`,
      level: `intermediate`,
      estimatedWords: 448,
      subtopics: [
        {
          heading: `5.1 When shared options lose their literal types`,
          level: `intermediate`
        },
        {
          heading: `5.2 Arrays pass the call on to their elements`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `6. Reusing formatters with Intl`,
      level: `advanced`,
      estimatedWords: 462,
      subtopics: [
        {
          heading: `6.1 A typed formatter cache`,
          level: `advanced`
        },
        {
          heading: `6.2 formatToParts and invisible spaces`,
          level: `advanced`
        }
      ]
    }
  ],
  miniProjectTitle: `Conference badge desk in three languages`,
  exerciseCount: 4,
  interviewCount: 4
};
