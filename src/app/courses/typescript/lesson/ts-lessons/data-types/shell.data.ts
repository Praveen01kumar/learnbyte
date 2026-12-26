import { ILessonOutline } from '../../ts-lesson/ts-lesson-outline.interface';

export const lessonPart: ILessonOutline = {
  slug: `data-types`,
  course: `TypeScript`,
  module: `Data types`,
  order: 11,
  title: `TypeScript Data Types: A Map of Every Kind and How to Choose`,
  subtitle: `One overview of primitives, objects, arrays, tuples, enums, unions and the special types, with a clear reason to pick each of them.`,
  introduction: [
    `TypeScript data types are easy to list and harder to choose between. Most tutorials walk you through string, number and boolean, and then leave you alone with the real question. A booking has a status, a guest, some dates and maybe a discount. What type does each of them get, and why that one?`,
    `This lesson is the map. It shows every family of types on one page, how the families relate, and what each is good at. You will not find every detail of strings or arrays here, because primitive types, arrays and tuples, object types, enums and unions each have a lesson of their own. What you get is the overview that tells you which of those lessons you need.`,
    `A good choice pays you back quickly. Describe a status as string and the compiler accepts "cancled". Describe it as three allowed words and the typo never leaves your editor.`
  ],
  summary: [
    `A type is a set of values, and an assignment is safe when the source set fits inside the target set.`,
    `Primitives are for single values, objects for named parts, arrays for open lists, tuples for short fixed groups, Maps for keys that are data.`,
    `Literal unions and enums describe closed lists. The union costs nothing at runtime.`,
    `Unions and intersections combine types, and a union with a shared literal property models variants well.`,
    `unknown is for unchecked data, void for functions without a useful result, never for the impossible, any for emergencies.`,
    `JSON keeps only part of the map, so convert at the edges.`
  ],
  metaTitle: `TypeScript Data Types Explained: How to Choose One`,
  metaDescription: `See all TypeScript data types on one map: primitives, objects, arrays, tuples, enums, unions, any, unknown and never, and how to choose the right one.`,
  keywords: [
    `typescript data types`,
    `typescript types list`,
    `choose typescript type`,
    `enum vs union typescript`,
    `tuple vs array`,
    `object vs record vs map`,
    `unknown vs any`,
    `typescript type hierarchy`
  ],
  level: `beginner`,
  readTime: 35,
  updated: `2026-12-25`,
  versions: `TypeScript 5.0.4 (strict) · verified on Node.js 20.20.1`,
  prerequisites: [
    `JavaScript values: strings, numbers, objects and arrays.`,
    `Declaring variables with const and let, and writing a simple annotation.`,
    `Knowing that types are erased when TypeScript compiles.`
  ],
  commonMistakes: [
    `Typing a closed list of values as string and finding the misspelling in production.`,
    `Describing a record as an array with positions that only the author understands.`,
    `Using several booleans for one state.`,
    `Writing String, Number or Object with a capital letter.`,
    `Assuming that a dictionary has a value for each key because the type says number.`,
    `Reading {} as "empty object".`,
    `Declaring a property as Date although it arrives as JSON text.`
  ],
  bestPractices: [
    `Start with the plainest type that could be right and tighten it when you find a reason.`,
    `Name every closed list once and import it everywhere.`,
    `Prefer a union of variants over an object with many optional properties.`,
    `Use Map for keys that are data and object types for keys you know.`,
    `Give outside data the type unknown until a function has checked it.`,
    `Put the unit or meaning into the name, such as weightKg or priceCents, and add a brand where a mix-up is costly.`
  ],
  faq: [
    {
      question: `Is there an integer type in TypeScript?`,
      answer: `No. number covers whole numbers and decimals, as in JavaScript. Check with Number.isInteger at runtime, or use bigint when you need exact integers beyond nine quadrillion.`
    },
    {
      question: `Is there a date type?`,
      answer: `Date is a class, and the class name works as a type. There is no literal syntax for dates, and JSON turns them into strings, so convert when the data comes in.`
    },
    {
      question: `Should I use Array<string> or string[]?`,
      answer: `They mean the same thing. string[] is shorter and more common. The other form reads better when the element type is a union or a function.`
    }
  ],
  furtherReading: [
    {
      label: `TypeScript Handbook: Everyday Types`,
      url: `https://www.typescriptlang.org/docs/handbook/2/everyday-types.html`
    },
    {
      label: `TypeScript Handbook: Object Types`,
      url: `https://www.typescriptlang.org/docs/handbook/2/objects.html`
    },
    {
      label: `TypeScript Handbook: Enums`,
      url: `https://www.typescriptlang.org/docs/handbook/enums.html`
    },
    {
      label: `TypeScript Handbook: Type Compatibility`,
      url: `https://www.typescriptlang.org/docs/handbook/type-compatibility.html`
    },
    {
      label: `MDN: JavaScript data types and data structures`,
      url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Data_structures`
    }
  ],
  related: [
    {
      label: `Primitive types`,
      path: `/typescript/v1/fundamentals/primitive-types`,
      lessonId: `primitive-types`
    },
    {
      label: `Arrays and tuples`,
      path: `/typescript/v1/fundamentals/arrays-and-tuples`,
      lessonId: `arrays-and-tuples`
    },
    {
      label: `any, unknown, never and void`,
      path: `/typescript/v1/fundamentals/any-unknown-never-void`,
      lessonId: `any-unknown-never-void`
    },
    {
      label: `Union types`,
      path: `/typescript/v1/unionAndIntersectionTypes/unionTypes`,
      lessonId: `union-types`
    }
  ],
  previous: {
    label: `Variables`,
    path: `/typescript/v1/tsintro/variables`,
    lessonId: `variables`
  },
  next: {
    label: `Functions`,
    path: `/typescript/v1/functions`,
    lessonId: `functions`
  },
  topics: [
    {
      heading: `1. The map of TypeScript data types`,
      level: `beginner`,
      estimatedWords: 550,
      subtopics: [
        {
          heading: `1.1 Primitives in one minute`,
          level: `beginner`
        },
        {
          heading: `1.2 What typeof reports and what the type says`,
          level: `beginner`
        }
      ]
    },
    {
      heading: `2. Types for collections and structures`,
      level: `beginner`,
      estimatedWords: 539,
      subtopics: [
        {
          heading: `2.1 Array or tuple`,
          level: `beginner`
        },
        {
          heading: `2.2 Object, Record or Map`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `3. Types for a fixed list of values`,
      level: `beginner`,
      estimatedWords: 527,
      subtopics: [
        {
          heading: `3.1 What an enum adds`,
          level: `intermediate`
        },
        {
          heading: `3.2 Boolean or a named state`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `4. Combining types with unions and intersections`,
      level: `intermediate`,
      estimatedWords: 474,
      subtopics: [
        {
          heading: `4.1 Missing, null or empty`,
          level: `beginner`
        },
        {
          heading: `4.2 Variants of one thing`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `5. The special types: unknown, any, never and void`,
      level: `intermediate`,
      estimatedWords: 561,
      subtopics: [
        {
          heading: `5.1 object, {} and Object`,
          level: `advanced`
        },
        {
          heading: `5.2 Top, bottom and the order between types`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `6. Choosing types for a real model`,
      level: `advanced`,
      estimatedWords: 518,
      subtopics: [
        {
          heading: `6.1 Values that change on the way through JSON`,
          level: `intermediate`
        },
        {
          heading: `6.2 Same primitive, different meaning`,
          level: `advanced`
        }
      ]
    }
  ],
  miniProjectTitle: `Festival programme model`,
  exerciseCount: 3,
  interviewCount: 4
};
