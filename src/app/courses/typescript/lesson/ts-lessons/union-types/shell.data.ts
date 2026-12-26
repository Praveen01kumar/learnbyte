import { ILessonOutline } from '../../ts-lesson/ts-lesson-outline.interface';

export const lessonPart: ILessonOutline = {
  slug: `union-types`,
  course: `TypeScript`,
  module: `Union and Intersection Types`,
  order: 67,
  title: `Union Types in TypeScript: Values That Can Be One of Several Types`,
  subtitle: `From string | number to derived literal unions: how to declare them, feed them, narrow them and keep them small enough to understand.`,
  introduction: [
    `A gym lets members pay with a voucher code or with an amount. A sensor reports a temperature or the word "offline". A search gives you a customer or nothing. JavaScript passes such values around without comment, and you keep the possibilities in your head. Union types write the possibilities into the signature, where the compiler can hold you to them.`,
    `The syntax takes a minute: types separated by a vertical bar. The habit takes longer, since a union changes how you design functions. You stop asking "what type is this?" and start asking "which cases are there?". Often the best result is not a cleverer check, but a smaller union.`,
    `In this lesson you will write unions of primitives, literals and objects, deal with null and undefined, and build new unions out of existing ones. Narrowing appears throughout, although its details live in the type guard lessons.`
  ],
  summary: [
    `A union is a list of alternatives, and a value matches exactly as soon as it fits one of them.`,
    `You read only what all members share until a check has narrowed the type.`,
    `Literal unions give you typo protection and suggestions at no runtime cost.`,
    `null and undefined take part as ordinary members under strictNullChecks.`,
    `Unions of objects model alternatives, and ?: never or a tag keeps them apart.`,
    `Unions can be derived, filtered and mapped, which keeps related types in step.`
  ],
  metaTitle: `TypeScript Union Types: Syntax, Literals, Patterns`,
  metaDescription: `Learn TypeScript union types in depth: literal unions, null and undefined, arrays, object unions, either/or props, Exclude and Extract, and common errors.`,
  keywords: [
    `typescript union types`,
    `union type`,
    `literal union`,
    `string literal type`,
    `union of objects`,
    `optional union undefined`,
    `exclude extract`,
    `union array typescript`
  ],
  level: `beginner`,
  readTime: 40,
  updated: `2026-12-25`,
  versions: `TypeScript 5.0.4 (strict) · verified on Node.js 20.20.1`,
  prerequisites: [
    `Basic annotations for variables and parameters.`,
    `Object types and arrays.`,
    `Writing an if with typeof or ===.`
  ],
  commonMistakes: [
    `Writing string | number[] when (string | number)[] was meant.`,
    `Using string where a short list of words is allowed.`,
    `Storing a literal in a let or in an object and losing its literal type.`,
    `Allowing impossible combinations with optional properties in place of a union.`,
    `Forgetting that an object may satisfy two untagged members at the same time.`,
    `Returning a wide union and making every caller sort it out.`,
    `Trusting Exclude to report a misspelled member.`
  ],
  bestPractices: [
    `Prefer literal unions for options, states and modes.`,
    `Convert a union parameter into one form in the first lines of the function.`,
    `Return precise types, and at most one kind of "nothing".`,
    `Use Record tables for lookups by literal, so that gaps are found.`,
    `Keep values and type in one place with as const.`,
    `Add a literal tag as soon as object variants exceed two or three.`,
    `Derive subsets with Exclude and Extract.`
  ],
  faq: [
    {
      question: `Should I use a literal union or an enum?`,
      answer: `For strings, a literal union is usually enough. It needs no import and disappears from the output. An enum has its merits when you want a named object at runtime or need to keep the names apart from the stored values.`
    },
    {
      question: `How many members may a union have?`,
      answer: `There is a limit of 100,000 for unions that the compiler has to compute from templates or intersections. In practice, readability ends much earlier, at a few dozen.`
    },
    {
      question: `Is any | string a useful type?`,
      answer: `No. any absorbs everything else and the result is any. unknown behaves similarly: string | unknown is unknown.`
    }
  ],
  furtherReading: [
    {
      label: `TypeScript Handbook: Union types`,
      url: `https://www.typescriptlang.org/docs/handbook/2/everyday-types.html#union-types`
    },
    {
      label: `TypeScript Handbook: Literal types`,
      url: `https://www.typescriptlang.org/docs/handbook/2/everyday-types.html#literal-types`
    },
    {
      label: `TypeScript Handbook: Template literal types`,
      url: `https://www.typescriptlang.org/docs/handbook/2/template-literal-types.html`
    },
    {
      label: `TypeScript Handbook: Utility types`,
      url: `https://www.typescriptlang.org/docs/handbook/utility-types.html`
    },
    {
      label: `TypeScript 4.6: destructured discriminated unions`,
      url: `https://www.typescriptlang.org/docs/handbook/release-notes/typescript-4-6.html`
    }
  ],
  related: [
    {
      label: `Union and Intersection Types`,
      path: `/typescript/v1/unionAndIntersectionTypes`,
      lessonId: `union-and-intersection-types`
    },
    {
      label: `Discriminated unions`,
      path: `/typescript/v1/unionAndIntersectionTypes/discriminatedUnions`,
      lessonId: `discriminated-unions`
    },
    {
      label: `Type Guards`,
      path: `/typescript/v1/typeGuards`,
      lessonId: `type-guards`
    },
    {
      label: `Exclude<UnionType, ExcludedMembers>`,
      path: `/typescript/v1/utilityType/utExcludeType`,
      lessonId: `ut-exclude-type`
    }
  ],
  previous: {
    label: `Union and Intersection Types`,
    path: `/typescript/v1/unionAndIntersectionTypes`,
    lessonId: `union-and-intersection-types`
  },
  next: {
    label: `Intersection types`,
    path: `/typescript/v1/unionAndIntersectionTypes/intersectionTypes`,
    lessonId: `intersection-types`
  },
  topics: [
    {
      heading: `1. Declaring a union`,
      level: `beginner`,
      estimatedWords: 543,
      subtopics: [
        {
          heading: `1.1 Arrays and parentheses`,
          level: `beginner`
        },
        {
          heading: `1.2 Unions you never wrote`,
          level: `beginner`
        }
      ]
    },
    {
      heading: `2. Literal unions`,
      level: `beginner`,
      estimatedWords: 502,
      subtopics: [
        {
          heading: `2.1 Why a string variable does not fit`,
          level: `intermediate`
        },
        {
          heading: `2.2 Numbers, booleans and patterns`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `3. null and undefined as members`,
      level: `beginner`,
      estimatedWords: 463,
      subtopics: [
        {
          heading: `3.1 Results that may not exist`,
          level: `beginner`
        },
        {
          heading: `3.2 Optional or union with undefined`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `4. Unions of object types`,
      level: `intermediate`,
      estimatedWords: 516,
      subtopics: [
        {
          heading: `4.1 The loophole for extra properties`,
          level: `intermediate`
        },
        {
          heading: `4.2 Either this property or that one`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `5. Writing functions that accept a union`,
      level: `intermediate`,
      estimatedWords: 430,
      subtopics: [
        {
          heading: `5.1 A table instead of a chain of ifs`,
          level: `beginner`
        },
        {
          heading: `5.2 Arguments that belong together`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `6. Building unions from other unions`,
      level: `advanced`,
      estimatedWords: 470,
      subtopics: [
        {
          heading: `6.1 One source for the type and the values`,
          level: `intermediate`
        },
        {
          heading: `6.2 Mapping each member of a union`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `7. Size, simplification and performance`,
      level: `advanced`,
      estimatedWords: 506,
      subtopics: [
        {
          heading: `7.1 Calling methods on a union`,
          level: `intermediate`
        },
        {
          heading: `7.2 Unions and generics`,
          level: `advanced`
        }
      ]
    }
  ],
  miniProjectTitle: `Price list for a climbing hall`,
  exerciseCount: 4,
  interviewCount: 4
};
