import { ILessonOutline } from '../../ts-lesson/ts-lesson-outline.interface';

export const lessonPart: ILessonOutline = {
  slug: `toexponential-method`,
  course: `TypeScript`,
  module: `Methods`,
  order: 105,
  title: `TypeScript toExponential(): Scientific Notation for Very Large and Small Numbers`,
  subtitle: `Write numbers as mantissa and power of ten, take them apart with types, and know when readers are better served by something else.`,
  introduction: [
    `The mass of a dust grain and the mass of a planet do not fit into the same table column. Written out, one has eleven zeros before anything happens and the other has twenty-five digits. The TypeScript toExponential() method writes both in the same compact shape: a number between one and ten, the letter e, and a power of ten.`,
    `You get text back, and you decide how many digits appear behind the point. Unlike toPrecision, this method never changes its mind about the notation. Every finite value comes out in exponent form, which makes the output easy to align, easy to compare and easy to take apart again.`,
    `Along the way you will meet the questions that come up in practice. How do you get at the exponent as a number? What is the right number of digits? Why does a bigint not have this method, and what should you show to people who never liked physics?`
  ],
  summary: [
    `toExponential(n) returns text with one digit before the point, n digits behind it, and a signed power of ten.`,
    `Without an argument it uses as many digits as the value needs and rounds nothing.`,
    `Digit counts from 0 to 100 are allowed, and only the runtime checks that.`,
    `Splitting at the e gives you mantissa and exponent for alignment, grouping and prefixes.`,
    `NaN and the infinities come back as words, and bigint does not have the method.`,
    `Template literal types can describe the format where a strict interface is worth the effort.`
  ],
  metaTitle: `TypeScript toExponential(): Scientific Notation Guide`,
  metaDescription: `Use toExponential() in TypeScript to print numbers in scientific notation: digits argument, rounding, parsing the exponent, bigint and typed helpers.`,
  keywords: [
    `typescript toexponential`,
    `scientific notation typescript`,
    `exponential notation number`,
    `parse exponent javascript`,
    `order of magnitude typescript`,
    `engineering notation`,
    `toexponential fraction digits`
  ],
  level: `intermediate`,
  readTime: 28,
  updated: `2026-12-25`,
  versions: `TypeScript 5.0.4 (strict) · verified on Node.js 20.20.1`,
  prerequisites: [
    `Numbers, strings and type annotations in TypeScript.`,
    `The idea of powers of ten, for example 1000 as ten to the power of 3.`,
    `Destructuring of arrays for the parsing examples.`
  ],
  commonMistakes: [
    `Taking the digits argument for the number of significant digits.`,
    `Using parseInt on exponent text, which stops at the point or the letter.`,
    `Reading the exponent after rounding, so that 9.96 becomes 10.`,
    `Leaving a missing setting as undefined and getting mantissas with sixteen digits.`,
    `Sorting or comparing the texts instead of the numbers.`,
    `Calling the method on a bigint.`,
    `Showing exponent notation to an audience that is not used to it.`
  ],
  bestPractices: [
    `Keep values as numbers and format at the moment of output.`,
    `Use one digit count for a whole table, based on the accuracy of the data.`,
    `Put the splitting into mantissa and exponent into a single typed function.`,
    `Check Number.isFinite before formatting measured or calculated values.`,
    `Validate incoming text with a pattern before handing it to Number.`,
    `Prefer unit prefixes or compact notation for general readers.`,
    `Test with zero, a negative value, a tiny value and one just below a power of ten.`
  ],
  faq: [
    {
      question: `How do I prevent scientific notation in my output?`,
      answer: `For small values use toFixed with enough digits, for example (0.0000005).toFixed(7). For large values toLocaleString or BigInt(value).toString() print all digits. toFixed itself switches to exponents from 1e21.`
    },
    {
      question: `What does e+ mean in the result?`,
      answer: `It separates the mantissa from the power of ten and says that the exponent is positive. 2.5e+4 means 2.5 times 10000, so 25000.`
    },
    {
      question: `Can I use a comma in the mantissa?`,
      answer: `Not with toExponential, it always writes a point. Use toLocaleString with notation: "scientific" and the locale of your readers.`
    }
  ],
  furtherReading: [
    {
      label: `MDN: Number.prototype.toExponential()`,
      url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number/toExponential`
    },
    {
      label: `ECMAScript specification: Number.prototype.toExponential`,
      url: `https://tc39.es/ecma262/#sec-number.prototype.toexponential`
    },
    {
      label: `MDN: Intl.NumberFormat constructor, notation`,
      url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/NumberFormat/NumberFormat`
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
      label: `toFixed() Function`,
      path: `/typescript/v1/functions/tofixedFunction`,
      lessonId: `tofixed-function`
    },
    {
      label: `Methods`,
      path: `/typescript/v1/methodsM`,
      lessonId: `methods-m`
    },
    {
      label: `User-defined type guards`,
      path: `/typescript/v1/typeGuards/userDefinedTypeGuards`,
      lessonId: `user-defined-type-guards`
    }
  ],
  previous: {
    label: `Array toString() Method`,
    path: `/typescript/v1/methodsM/tostringMethod`,
    lessonId: `tostring-method`
  },
  next: {
    label: `Method Overriding`,
    path: `/typescript/v1/methodsM/methodOverriding`,
    lessonId: `method-overriding`
  },
  topics: [
    {
      heading: `1. Reading and writing exponent notation`,
      level: `beginner`,
      estimatedWords: 437,
      subtopics: [
        {
          heading: `1.1 Exponents in your source code`,
          level: `beginner`
        },
        {
          heading: `1.2 From text back to a number`,
          level: `beginner`
        }
      ]
    },
    {
      heading: `2. Controlling the digits`,
      level: `beginner`,
      estimatedWords: 423,
      subtopics: [
        {
          heading: `2.1 What happens without an argument`,
          level: `intermediate`
        },
        {
          heading: `2.2 Rounding and the jump to the next power`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `3. Taking the result apart`,
      level: `intermediate`,
      estimatedWords: 403,
      subtopics: [
        {
          heading: `3.1 A readable form with superscripts`,
          level: `beginner`
        },
        {
          heading: `3.2 Validating input in exponent notation`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `4. Working with orders of magnitude`,
      level: `intermediate`,
      estimatedWords: 443,
      subtopics: [
        {
          heading: `4.1 Grouping by magnitude`,
          level: `intermediate`
        },
        {
          heading: `4.2 Engineering notation in steps of three`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `5. Special values and other number types`,
      level: `intermediate`,
      estimatedWords: 398,
      subtopics: [
        {
          heading: `5.1 bigint has no toExponential`,
          level: `intermediate`
        },
        {
          heading: `5.2 Values that may be missing`,
          level: `beginner`
        }
      ]
    },
    {
      heading: `6. Types and design for scientific output`,
      level: `advanced`,
      estimatedWords: 446,
      subtopics: [
        {
          heading: `6.1 Tables that line up`,
          level: `intermediate`
        },
        {
          heading: `6.2 The Intl way and the choice for readers`,
          level: `advanced`
        }
      ]
    }
  ],
  miniProjectTitle: `Observatory data table`,
  exerciseCount: 4,
  interviewCount: 4
};
