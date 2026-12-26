import { ILessonOutline } from '../../ts-lesson/ts-lesson-outline.interface';

export const lessonPart: ILessonOutline = {
  slug: `user-defined-type-guards`,
  course: `TypeScript`,
  module: `Type Guards`,
  order: 65,
  title: `User-Defined Type Guards in TypeScript: Predicates and Assertion Functions`,
  subtitle: `Teach the compiler your own checks, combine small guards into large ones, and let nothing unverified into your program.`,
  introduction: [
    `The built-in checks know about strings, classes and property names. They do not know what a valid booking is, or that a product code has two letters followed by four digits. A user-defined type guard is a function in which you write that knowledge down once, together with a promise to the compiler about what a positive answer means.`,
    `The syntax is a single line. Instead of boolean you write value is Booking as the return type. From then on, every if that calls the function narrows the value, in any file that imports it.`,
    `That small line carries a responsibility, because TypeScript takes your word for it. Good guards are short, honest and easy to test. This lesson starts with one-line predicates, moves on to functions that throw, then builds a tiny toolkit of guards that you can combine to check whole JSON documents without a library.`
  ],
  summary: [
    `A predicate connects a boolean function with a type, and the compiler trusts it completely.`,
    `Both answers count: true narrows to the type and false removes it.`,
    `Assertion functions narrow by throwing, and they need an explicitly typed name.`,
    `Guards can be combined, and the type of the combination follows from its parts.`,
    `Methods can narrow their own object with this is.`,
    `Parsers go one step further, since they convert, collect problems and build a clean value.`
  ],
  metaTitle: `User-Defined Type Guards in TypeScript: x is T`,
  metaDescription: `Write TypeScript user-defined type guards with x is T and asserts, avoid predicates that lie, compose small guards, and validate outside data with real types.`,
  keywords: [
    `user-defined type guard`,
    `type predicate`,
    `value is type`,
    `asserts typescript`,
    `assertion function`,
    `validate json typescript`,
    `composing type guards`,
    `this is type`
  ],
  level: `intermediate`,
  readTime: 39,
  updated: `2026-12-25`,
  versions: `TypeScript 5.0.4 (strict) · verified on Node.js 20.20.1 · assertion functions need 3.7+, inferred predicates arrive only in 5.5`,
  prerequisites: [
    `Narrowing with typeof, in and equality checks.`,
    `Interfaces, literal types and unions.`,
    `Generic functions at the level of function first<T>(items: T[]): T.`,
    `JSON.parse and try/catch.`
  ],
  commonMistakes: [
    `Returning boolean where a predicate is needed.`,
    `Claiming more in the predicate than the body tests.`,
    `Mixing a rule about the value, such as a length, with a claim about its type.`,
    `Writing an assertion function that forgets to throw.`,
    `Calling an assertion function through a const without a type annotation.`,
    `Updating an interface and leaving its guard as it was.`,
    `Checking the container and not the elements in it.`
  ],
  bestPractices: [
    `Take unknown for data from outside and a narrow union for internal guards.`,
    `Keep each guard small and build the large ones from them.`,
    `Derive the type from the guard, or annotate the guard with the type, so that the two cannot drift.`,
    `Test every guard with values that must be rejected, one per property.`,
    `Use a brand when the check is about content and not about structure.`,
    `Return reasons, not only false, when a person has to correct the data.`,
    `Validate once at the boundary and pass typed values inwards.`
  ],
  faq: [
    {
      question: `Should I write my own guards or use a validation library?`,
      answer: `For a handful of shapes your own guards are fine and add no dependency. When you have dozens of formats, need detailed messages or conversions, a schema library saves work. The principle is the same: check at the edge and derive the type from the check.`
    },
    {
      question: `Can a type guard be asynchronous?`,
      answer: `No. A predicate cannot be wrapped in a Promise. Load the data first, then call a synchronous guard on the result.`
    },
    {
      question: `Can one function guard two parameters at once?`,
      answer: `A predicate names exactly one parameter, or this. If two values belong together, put them into one object or tuple and guard that.`
    }
  ],
  furtherReading: [
    {
      label: `TypeScript Handbook: using type predicates`,
      url: `https://www.typescriptlang.org/docs/handbook/2/narrowing.html#using-type-predicates`
    },
    {
      label: `TypeScript 3.7: assertion functions`,
      url: `https://www.typescriptlang.org/docs/handbook/release-notes/typescript-3-7.html`
    },
    {
      label: `TypeScript Handbook: this-based type guards`,
      url: `https://www.typescriptlang.org/docs/handbook/2/classes.html#this-based-type-guards`
    },
    {
      label: `TypeScript 5.5: inferred type predicates`,
      url: `https://www.typescriptlang.org/docs/handbook/release-notes/typescript-5-5.html`
    },
    {
      label: `MDN: Object.hasOwn()`,
      url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/hasOwn`
    }
  ],
  related: [
    {
      label: `Type Guards`,
      path: `/typescript/v1/typeGuards`,
      lessonId: `type-guards`
    },
    {
      label: `typeof type guards`,
      path: `/typescript/v1/typeGuards/typeofTypeGuards`,
      lessonId: `typeof-type-guards`
    },
    {
      label: `Unknown Function`,
      path: `/typescript/v1/advance/unknownFunction`,
      lessonId: `unknown-function`
    },
    {
      label: `Discriminated unions`,
      path: `/typescript/v1/unionAndIntersectionTypes/discriminatedUnions`,
      lessonId: `discriminated-unions`
    }
  ],
  previous: {
    label: `instanceof type guards`,
    path: `/typescript/v1/typeGuards/instanceofTypeGuards`,
    lessonId: `instanceof-type-guards`
  },
  next: {
    label: `Union and Intersection Types`,
    path: `/typescript/v1/unionAndIntersectionTypes`,
    lessonId: `union-and-intersection-types`
  },
  topics: [
    {
      heading: `1. Writing a type predicate`,
      level: `beginner`,
      estimatedWords: 482,
      subtopics: [
        {
          heading: `1.1 The predicate must fit the parameter`,
          level: `beginner`
        },
        {
          heading: `1.2 A guard can lie`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `2. What the false branch promises`,
      level: `intermediate`,
      estimatedWords: 490,
      subtopics: [
        {
          heading: `2.1 Validated strings with a brand`,
          level: `intermediate`
        },
        {
          heading: `2.2 Removing undefined with a generic guard`,
          level: `beginner`
        }
      ]
    },
    {
      heading: `3. Assertion functions`,
      level: `intermediate`,
      estimatedWords: 496,
      subtopics: [
        {
          heading: `3.1 Asserting any condition`,
          level: `intermediate`
        },
        {
          heading: `3.2 Why TS2775 appears`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `4. Composing guards from small ones`,
      level: `advanced`,
      estimatedWords: 485,
      subtopics: [
        {
          heading: `4.1 A guard for objects`,
          level: `advanced`
        },
        {
          heading: `4.2 Getting the type out of the guard`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `5. Guards as methods`,
      level: `advanced`,
      estimatedWords: 419,
      subtopics: [
        {
          heading: `5.1 Methods that assert something about this`,
          level: `advanced`
        },
        {
          heading: `5.2 Guards that check for a key`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `6. Validating data from outside`,
      level: `advanced`,
      estimatedWords: 496,
      subtopics: [
        {
          heading: `6.1 Reporting what is wrong`,
          level: `advanced`
        },
        {
          heading: `6.2 A list as the source for a literal union`,
          level: `intermediate`
        }
      ]
    }
  ],
  miniProjectTitle: `A guard toolkit for a seed exchange`,
  exerciseCount: 4,
  interviewCount: 4
};
