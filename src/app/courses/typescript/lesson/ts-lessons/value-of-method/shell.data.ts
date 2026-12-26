import { ILessonOutline } from '../../ts-lesson/ts-lesson-outline.interface';

export const lessonPart: ILessonOutline = {
  slug: `value-of-method`,
  course: `TypeScript`,
  module: `Methods`,
  order: 103,
  title: `Number valueOf() in TypeScript: Primitive Values Behind Objects`,
  subtitle: `Find out who calls valueOf when you never do, why number and Number are not the same type, and how your own objects can act like numbers.`,
  introduction: [
    `You will hardly ever type valueOf() yourself, and yet it runs in your programs every day. Subtract two dates and you get milliseconds. Something had to turn those objects into numbers, and the Number valueOf() method and its relatives on other types are that something.`,
    `TypeScript makes the subject more interesting, because it often refuses what JavaScript would do. Subtracting two dates works in the browser console and is an error in a .ts file. Mixing number with the uppercase Number produces a message that looks like a riddle: number is not assignable to number, almost.`,
    `This lesson clears up both sides. First the method on plain numbers and on wrapper objects, then the conversion rules that call it behind your back, and finally how to give your own classes a numeric value without upsetting the compiler or your colleagues.`
  ],
  summary: [
    `valueOf on a number returns the number, and on a Number object the primitive inside.`,
    `number is the primitive type, Number an interface for wrappers, and only the first belongs in your annotations.`,
    `Operators call valueOf or toString depending on a hint, and Symbol.toPrimitive can replace both.`,
    `TypeScript allows unary plus and comparisons within one class, and rejects other arithmetic on objects.`,
    `Equality between objects never looks at valueOf, so value classes need an equals method.`,
    `Explicit methods are easier to read than silent conversion.`
  ],
  metaTitle: `TypeScript Number valueOf(): Primitives and Wrappers`,
  metaDescription: `Learn what Number valueOf() does in TypeScript, how wrapper objects differ from primitives, when conversions call it, and how to type it in your classes.`,
  keywords: [
    `typescript valueof`,
    `number valueof method`,
    `number vs Number typescript`,
    `wrapper object unwrap`,
    `Symbol.toPrimitive typescript`,
    `type coercion objects`,
    `ts2362 arithmetic operation`
  ],
  level: `intermediate`,
  readTime: 29,
  updated: `2026-12-25`,
  versions: `TypeScript 5.0.4 (strict) · verified on Node.js 20.20.1`,
  prerequisites: [
    `Primitive types, especially number and string.`,
    `Classes with a constructor and methods.`,
    `Interfaces, to describe what a value can do.`
  ],
  commonMistakes: [
    `Annotating with Number and then being refused arithmetic by the compiler.`,
    `Creating wrapper objects with new Number and testing them for truthiness.`,
    `Comparing two objects with === because < and > worked so nicely.`,
    `Expecting "text" + object to use toString.`,
    `Returning formatted text from valueOf, which turns numeric order into alphabetical order.`,
    `Subtracting dates directly instead of their getTime() values.`,
    `Adding valueOf results of different units, since the number no longer knows what it was.`
  ],
  bestPractices: [
    `Use lowercase primitive types everywhere, and unwrap foreign wrapper objects at the boundary.`,
    `Write Number(text) without new for conversions.`,
    `Define valueOf only for classes with exactly one natural quantity.`,
    `Add toString and equals whenever you add valueOf.`,
    `Convert explicitly in formulas, with a named method or valueOf(), so a reader can see it.`,
    `Keep value classes immutable, so order and equality do not change over time.`,
    `Note the unit next to valueOf in the class.`
  ],
  faq: [
    {
      question: `Should I use number or Number as a type?`,
      answer: `number, always. Number describes wrapper objects and cannot be used in arithmetic without unwrapping. The only sensible exception is a function that takes wrapper objects from foreign code and converts them.`
    },
    {
      question: `What is the difference between valueOf and toString on a number?`,
      answer: `valueOf returns a number, toString returns a string and accepts a radix from 2 to 36. For output, use toString, toFixed or a template string. For calculating you need neither.`
    },
    {
      question: `Is unary plus the same as valueOf?`,
      answer: `Not quite. Unary plus converts anything to a number and may use toString as a second choice, so +"12" gives 12. valueOf on a string just returns the string. On an object with a numeric valueOf both give the same result.`
    }
  ],
  furtherReading: [
    {
      label: `MDN: Number.prototype.valueOf()`,
      url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number/valueOf`
    },
    {
      label: `MDN: Symbol.toPrimitive`,
      url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Symbol/toPrimitive`
    },
    {
      label: `ECMAScript specification: ToPrimitive`,
      url: `https://tc39.es/ecma262/#sec-toprimitive`
    },
    {
      label: `TypeScript Handbook: Do's and Don'ts`,
      url: `https://www.typescriptlang.org/docs/handbook/declaration-files/do-s-and-don-ts.html`
    }
  ],
  related: [
    {
      label: `Methods`,
      path: `/typescript/v1/methodsM`,
      lessonId: `methods-m`
    },
    {
      label: `Array toString() Method`,
      path: `/typescript/v1/methodsM/tostringMethod`,
      lessonId: `tostring-method`
    },
    {
      label: `Primitive types`,
      path: `/typescript/v1/fundamentals/primitive-types`,
      lessonId: `primitive-types`
    },
    {
      label: `Classes`,
      path: `/typescript/v1/classes`,
      lessonId: `classes`
    }
  ],
  previous: {
    label: `Methods`,
    path: `/typescript/v1/methodsM`,
    lessonId: `methods-m`
  },
  next: {
    label: `Array toString() Method`,
    path: `/typescript/v1/methodsM/tostringMethod`,
    lessonId: `tostring-method`
  },
  topics: [
    {
      heading: `1. What valueOf returns`,
      level: `beginner`,
      estimatedWords: 433,
      subtopics: [
        {
          heading: `1.1 Calling it on literals and expressions`,
          level: `beginner`
        },
        {
          heading: `1.2 valueOf only works on real numbers`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `2. number and Number are two types`,
      level: `beginner`,
      estimatedWords: 423,
      subtopics: [
        {
          heading: `2.1 Wrapper objects and equality`,
          level: `beginner`
        },
        {
          heading: `2.2 Unwrapping values of mixed origin`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `3. Who calls valueOf without telling you`,
      level: `intermediate`,
      estimatedWords: 479,
      subtopics: [
        {
          heading: `3.1 What TypeScript allows and what not`,
          level: `intermediate`
        },
        {
          heading: `3.2 Every object has a valueOf, but not a useful one`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `4. Giving your own classes a value`,
      level: `intermediate`,
      estimatedWords: 436,
      subtopics: [
        {
          heading: `4.1 Comparing with less than and greater than`,
          level: `beginner`
        },
        {
          heading: `4.2 Equality ignores valueOf`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `5. valueOf on the other built-in types`,
      level: `intermediate`,
      estimatedWords: 398,
      subtopics: [
        {
          heading: `5.1 Dates as numbers`,
          level: `beginner`
        },
        {
          heading: `5.2 bigint has its own value`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `6. Symbol.toPrimitive and design choices`,
      level: `advanced`,
      estimatedWords: 462,
      subtopics: [
        {
          heading: `6.1 When units get lost`,
          level: `advanced`
        },
        {
          heading: `6.2 valueOf, a getter or a named method`,
          level: `intermediate`
        }
      ]
    }
  ],
  miniProjectTitle: `Coin jar with safe amounts`,
  exerciseCount: 4,
  interviewCount: 4
};
