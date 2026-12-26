import { ILessonOutline } from '../../ts-lesson/ts-lesson-outline.interface';

export const lessonPart: ILessonOutline = {
  slug: `tofixed-function`,
  course: `TypeScript`,
  module: `Functions`,
  order: 17,
  title: `TypeScript toFixed(): Decimal Places, Rounding and the String It Returns`,
  subtitle: `Format numbers to a set number of decimals, understand why some halves round down, and keep strings out of your arithmetic.`,
  introduction: [
    `You multiply 3 litres by 1.1 and the receipt says 3.3000000000000003. The TypeScript toFixed() method is what most people reach for next, and it does the job: give it a count of decimals, get back text with exactly that many. Then a second problem shows up. You add a 2 dollar tip to the text, and the total on the screen reads 3.302 instead of 5.30.`,
    `That second bug is one TypeScript is very good at catching, as long as you know what the method hands back. A few others it cannot see at all. The type checker has no opinion on whether 1.005 should become 1.00 or 1.01, and it will happily let you ask for 101 decimals.`,
    `Below you will work through both halves: what the signature promises, and what happens to the digits underneath it. The later topics deal with money, with values such as NaN, and with a small typed wrapper you can reuse.`
  ],
  summary: [
    `toFixed(digits) returns text with exactly that many decimals, padded with zeros when necessary.`,
    `The digits argument defaults to 0 and must lie between 0 and 100, a rule only the runtime checks.`,
    `Rounding uses the stored binary value, which explains 1.005 becoming 1.00.`,
    `NaN, Infinity and numbers from 1e21 upwards come back in forms without fixed decimals.`,
    `Optional numbers need ?. or a check, and bigint has no toFixed at all.`,
    `Calculate first, format last. Most bugs with this method are violations of that order.`
  ],
  metaTitle: `TypeScript toFixed(): Decimals, Rounding and Types`,
  metaDescription: `Learn how toFixed() works in TypeScript: the string return type, digits from 0 to 100, surprising rounding, money totals, NaN and safe typed wrappers.`,
  keywords: [
    `typescript tofixed`,
    `number tofixed`,
    `round to 2 decimals typescript`,
    `tofixed returns string`,
    `tofixed rounding error`,
    `format decimal places`,
    `tofixed rangeerror`
  ],
  level: `beginner`,
  readTime: 29,
  updated: `2026-12-25`,
  versions: `TypeScript 5.0.4 (strict) · verified on Node.js 20.20.1`,
  prerequisites: [
    `Functions with typed parameters and return values.`,
    `The number and string primitives, and converting between them with Number().`,
    `Template strings.`
  ],
  commonMistakes: [
    `Assigning the result to a number variable, or converting it back and wondering where the zeros went.`,
    `Formatting early and then adding, which joins text instead of summing.`,
    `Trusting that every five rounds up. The stored value decides.`,
    `Passing an unchecked digit count from configuration and meeting a RangeError in production.`,
    `Printing NaN or Infinity to users because a divisor was zero.`,
    `Comparing two amounts by comparing their formatted strings. As text, 9.50 is greater than 10.00.`,
    `Using toFixed(2) for every currency in the world.`
  ],
  bestPractices: [
    `Keep numbers as numbers until the last line before output.`,
    `Annotate return types, so an accidental string from toFixed is reported where it is created.`,
    `Store money in whole cents and divide only when formatting.`,
    `Limit digit counts with a union of literals instead of a bare number.`,
    `Test Number.isFinite before formatting results of a division.`,
    `Put formatting into a few small named functions, so a change in precision is a change in one file.`,
    `Switch to toLocaleString or Intl.NumberFormat for text meant for people, and keep toFixed for files and code.`
  ],
  faq: [
    {
      question: `How do I round to 2 decimals and keep a number?`,
      answer: `Wrap the call: Number(value.toFixed(2)). You get the closest number to the rounded text. It will not show trailing zeros, and later arithmetic on it can produce long fractions again, so format once more when you display it.`
    },
    {
      question: `Does toFixed round or cut off?`,
      answer: `It rounds to the nearest value. To cut off without rounding, scale, use Math.trunc and scale back, for example Math.trunc(value * 100) / 100. Be aware that the multiplication can land just below the integer you expect.`
    },
    {
      question: `Can toFixed show a comma instead of a dot?`,
      answer: `No, it always writes a dot and never inserts thousands separators. Use toLocaleString with a locale such as de-DE when readers expect a comma. Replacing the dot by hand works for one country and breaks as soon as you need grouping.`
    }
  ],
  furtherReading: [
    {
      label: `MDN: Number.prototype.toFixed()`,
      url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number/toFixed`
    },
    {
      label: `ECMAScript specification: Number.prototype.toFixed`,
      url: `https://tc39.es/ecma262/#sec-number.prototype.tofixed`
    },
    {
      label: `MDN: Number.isFinite()`,
      url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number/isFinite`
    },
    {
      label: `TypeScript Handbook: Template Literal Types`,
      url: `https://www.typescriptlang.org/docs/handbook/2/template-literal-types.html`
    }
  ],
  related: [
    {
      label: `toPrecision() Function`,
      path: `/typescript/v1/functions/toprecisionFunction`,
      lessonId: `toprecision-function`
    },
    {
      label: `toLocaleString() Function`,
      path: `/typescript/v1/functions/tolocalestringFunction`,
      lessonId: `tolocalestring-function`
    },
    {
      label: `toExponential() Method`,
      path: `/typescript/v1/methodsM/toexponentialMethod`,
      lessonId: `toexponential-method`
    },
    {
      label: `Primitive types`,
      path: `/typescript/v1/fundamentals/primitive-types`,
      lessonId: `primitive-types`
    }
  ],
  previous: {
    label: `Rest parameters`,
    path: `/typescript/v1/functions/restParameters`,
    lessonId: `rest-parameters`
  },
  next: {
    label: `toLocaleString() Function`,
    path: `/typescript/v1/functions/tolocalestringFunction`,
    lessonId: `tolocalestring-function`
  },
  topics: [
    {
      heading: `1. What toFixed gives you back`,
      level: `beginner`,
      estimatedWords: 510,
      subtopics: [
        {
          heading: `1.1 Padding: the zeros people forget about`,
          level: `beginner`
        },
        {
          heading: `1.2 Adding a formatted number to another number`,
          level: `beginner`
        }
      ]
    },
    {
      heading: `2. Choosing the number of digits`,
      level: `beginner`,
      estimatedWords: 499,
      subtopics: [
        {
          heading: `2.1 When the digit count comes from settings`,
          level: `intermediate`
        },
        {
          heading: `2.2 More digits do not mean more accuracy`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `3. How rounding really behaves`,
      level: `intermediate`,
      estimatedWords: 507,
      subtopics: [
        {
          heading: `3.1 A rounding helper that follows the decimal you typed`,
          level: `intermediate`
        },
        {
          heading: `3.2 Negative numbers and the odd -0.00`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `4. Money, totals and percentages`,
      level: `intermediate`,
      estimatedWords: 450,
      subtopics: [
        {
          heading: `4.1 Cents in, text out`,
          level: `intermediate`
        },
        {
          heading: `4.2 Percentages that do not add up to 100`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `5. Values toFixed cannot format nicely`,
      level: `intermediate`,
      estimatedWords: 437,
      subtopics: [
        {
          heading: `5.1 Optional numbers`,
          level: `beginner`
        },
        {
          heading: `5.2 Numbers that are really strings`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `6. Typed wrappers and better alternatives`,
      level: `advanced`,
      estimatedWords: 470,
      subtopics: [
        {
          heading: `6.1 There is no toFixed on bigint`,
          level: `advanced`
        },
        {
          heading: `6.2 toFixed, toPrecision or Intl`,
          level: `intermediate`
        }
      ]
    }
  ],
  miniProjectTitle: `Fuel log report`,
  exerciseCount: 4,
  interviewCount: 4
};
