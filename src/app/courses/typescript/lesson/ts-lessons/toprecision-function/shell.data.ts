import { ILessonOutline } from '../../ts-lesson/ts-lesson-outline.interface';

export const lessonPart: ILessonOutline = {
  slug: `toprecision-function`,
  course: `TypeScript`,
  module: `Functions`,
  order: 19,
  title: `TypeScript toPrecision(): Significant Digits, Exponents and Clean Numbers`,
  subtitle: `Keep the digits that mean something, predict when exponent notation appears, and wipe floating-point noise off your results.`,
  introduction: [
    `A lab scale reports 0.00048213 grams for one sample and 48213 grams for a crate. Fix the output at two decimals and the first value becomes 0.00, while the second shows two decimals the scale never measured. The TypeScript toPrecision() method solves this by counting something else: not places after the point, but digits that carry information.`,
    `It returns text, as its sibling toFixed does. What makes it trickier is a second behaviour that nobody expects the first time. When the number is large compared to the precision you asked for, the result switches to exponent notation, and a perfectly normal price list suddenly contains 1.3e+3.`,
    `The switch follows a simple rule that you can learn in a minute. Once you have it, the method becomes useful for two jobs: presenting measurements of very different size, and removing the trailing noise that binary arithmetic leaves behind.`
  ],
  summary: [
    `toPrecision(n) keeps n significant digits, counted from the first digit that is not zero.`,
    `It returns a string and pads with zeros up to the requested count.`,
    `Allowed precisions run from 1 to 100, and omitting the argument means no rounding.`,
    `Exponent notation appears below one millionth and when the integer part has more digits than the precision.`,
    `Number(value.toPrecision(15)) removes ordinary floating-point noise from fractions.`,
    `Units, digits and values belong together in a type, which keeps reports honest.`
  ],
  metaTitle: `TypeScript toPrecision(): Significant Digits Explained`,
  metaDescription: `Understand toPrecision() in TypeScript: how significant digits are counted, when exponent notation kicks in, valid arguments and typed helper functions.`,
  keywords: [
    `typescript toprecision`,
    `significant digits typescript`,
    `toprecision vs tofixed`,
    `toprecision exponent notation`,
    `floating point noise`,
    `number formatting typescript`,
    `toprecision rangeerror`
  ],
  level: `intermediate`,
  readTime: 29,
  updated: `2026-12-25`,
  versions: `TypeScript 5.0.4 (strict) · verified on Node.js 20.20.1`,
  prerequisites: [
    `Numbers and strings in TypeScript, and converting with Number().`,
    `The toFixed() method, at least in its basic form.`,
    `Union types and simple generic functions for the last topic.`
  ],
  commonMistakes: [
    `Counting digits after the point and getting fewer decimals than expected.`,
    `Carrying the 0 over from toFixed, which throws a RangeError here.`,
    `Being caught by exponent notation as soon as the data contains larger values.`,
    `Skipping the case where rounding lifts 999.6 to the next power of ten.`,
    `Passing an undefined precision and not noticing that nothing was rounded.`,
    `Cleaning sixteen-digit identifiers with toPrecision(15) and changing them.`,
    `Comparing the rounded text against a limit instead of the original number.`
  ],
  bestPractices: [
    `Choose the digits from the accuracy of the source, not from the space on the screen.`,
    `Scale to a fitting unit first, then apply the precision.`,
    `Wrap the call with Number() when you need rounding without exponent or padding.`,
    `Test with a tiny value, a huge value, zero, NaN and a value just below a power of ten.`,
    `Restrict the argument with a union when only a few precisions make sense.`,
    `Compare and calculate with raw numbers, and use the text for display only.`,
    `Prefer Intl.NumberFormat with significant digits for text read by the general public.`
  ],
  faq: [
    {
      question: `Does toPrecision change the original number?`,
      answer: `No. Numbers cannot be changed by a method. You get a new string, and the variable keeps its full value until you assign something else to it.`
    },
    {
      question: `How do I round to significant digits and keep a number?`,
      answer: `Use Number(value.toPrecision(digits)). The exponent form is valid input for Number, so large values are handled correctly, and padding zeros disappear.`
    },
    {
      question: `Is toPrecision good for prices?`,
      answer: `Rarely. The number of decimals would change with the size of the amount, and larger prices would switch to exponent form. Use toFixed for technical output and toLocaleString with the currency style for customers.`
    }
  ],
  furtherReading: [
    {
      label: `MDN: Number.prototype.toPrecision()`,
      url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number/toPrecision`
    },
    {
      label: `ECMAScript specification: Number.prototype.toPrecision`,
      url: `https://tc39.es/ecma262/#sec-number.prototype.toprecision`
    },
    {
      label: `MDN: Intl.NumberFormat constructor, digit options`,
      url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/NumberFormat/NumberFormat`
    },
    {
      label: `TypeScript Handbook: Mapped Types`,
      url: `https://www.typescriptlang.org/docs/handbook/2/mapped-types.html`
    }
  ],
  related: [
    {
      label: `toFixed() Function`,
      path: `/typescript/v1/functions/tofixedFunction`,
      lessonId: `tofixed-function`
    },
    {
      label: `toExponential() Method`,
      path: `/typescript/v1/methodsM/toexponentialMethod`,
      lessonId: `toexponential-method`
    },
    {
      label: `toLocaleString() Function`,
      path: `/typescript/v1/functions/tolocalestringFunction`,
      lessonId: `tolocalestring-function`
    },
    {
      label: `Mapped types`,
      path: `/typescript/v1/advancedTypes/mappedTypes`,
      lessonId: `mapped-types`
    }
  ],
  previous: {
    label: `toLocaleString() Function`,
    path: `/typescript/v1/functions/tolocalestringFunction`,
    lessonId: `tolocalestring-function`
  },
  next: {
    label: `Interfaces`,
    path: `/typescript/v1/interfaces`,
    lessonId: `interfaces`
  },
  topics: [
    {
      heading: `1. Counting digits that matter`,
      level: `beginner`,
      estimatedWords: 485,
      subtopics: [
        {
          heading: `1.1 Zeros at the front, zeros at the end`,
          level: `beginner`
        },
        {
          heading: `1.2 Calling it without an argument`,
          level: `beginner`
        }
      ]
    },
    {
      heading: `2. Which precisions are allowed`,
      level: `beginner`,
      estimatedWords: 433,
      subtopics: [
        {
          heading: `2.1 A union for the precisions you really use`,
          level: `intermediate`
        },
        {
          heading: `2.2 Checking optional and unusual input`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `3. When exponent notation appears`,
      level: `intermediate`,
      estimatedWords: 460,
      subtopics: [
        {
          heading: `3.1 Getting ordinary digits back`,
          level: `intermediate`
        },
        {
          heading: `3.2 Rounding that crosses a power of ten`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `4. Removing floating-point noise`,
      level: `intermediate`,
      estimatedWords: 464,
      subtopics: [
        {
          heading: `4.1 Comparing measurements`,
          level: `intermediate`
        },
        {
          heading: `4.2 Large integers are not noise`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `5. Showing measurements with units`,
      level: `intermediate`,
      estimatedWords: 464,
      subtopics: [
        {
          heading: `5.1 Choosing the precision from the uncertainty`,
          level: `intermediate`
        },
        {
          heading: `5.2 Keeping value, unit and digits together`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `6. Choosing between the formatting methods`,
      level: `advanced`,
      estimatedWords: 472,
      subtopics: [
        {
          heading: `6.1 The locale-aware alternative`,
          level: `intermediate`
        },
        {
          heading: `6.2 Rounding every number in a typed record`,
          level: `advanced`
        }
      ]
    }
  ],
  miniProjectTitle: `Water quality lab sheet`,
  exerciseCount: 4,
  interviewCount: 4
};
