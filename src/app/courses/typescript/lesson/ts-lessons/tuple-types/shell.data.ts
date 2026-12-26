import { ILessonOutline } from '../../ts-lesson/ts-lesson-outline.interface';

export const lessonPart: ILessonOutline = {
  slug: `tuple-types`,
  course: `TypeScript`,
  module: `Advanced Types`,
  order: 73,
  title: `TypeScript Tuple Types: Argument Lists, Unions and Variadic Tuples`,
  subtitle: `Take tuples beyond fixed pairs: open-ended formats, typed argument lists, unions told apart by a tag or by length, and tuples computed from other tuples.`,
  introduction: [
    `TypeScript tuple types give each position of an array its own type. Arrays and tuples covered the fixed kind: a pair, a labelled triple, a constant list. This lesson starts where that one stops.`,
    `Real formats are less tidy. A line has a name and then any number of scores. A queue holds calls that will be made later, each with its own argument list. A parser returns a value or a message. All of these can be written as tuples, and the compiler will then check every position.`,
    `You will build open-ended tuples, use them as parameter lists, tell variants apart, and finally compute new tuples from existing ones. On the way you will see where the positions get lost and how to keep them.`
  ],
  summary: [
    `A tuple type fixes the type at each position and usually the length.`,
    `Array literals are inferred as arrays, so tuples need an annotation, a context or as const.`,
    `Optional elements come last, and a single rest element makes the length open.`,
    `Unions of tuples narrow by a literal tag or by an exact length.`,
    `Parameter lists are tuples, which lets wrappers keep the exact signature.`,
    `Variadic tuples and const type parameters preserve positions and literals in generic functions.`
  ],
  metaTitle: `TypeScript Tuple Types: Rest, Unions, Variadic Tuples`,
  metaDescription: `Go further with TypeScript tuple types: optional and rest elements, typed argument lists, unions of tuples, validation and variadic tuples with infer.`,
  keywords: [
    `typescript tuple types`,
    `variadic tuple types`,
    `rest elements in tuples`,
    `tuple as function parameters`,
    `union of tuples`,
    `readonly tuple`,
    `infer tuple`,
    `const type parameters`
  ],
  level: `intermediate`,
  readTime: 27,
  updated: `2026-12-25`,
  versions: `TypeScript 5.0.4 (strict) · verified on Node.js 20.20.1 · const type parameters need 5.0+`,
  prerequisites: [
    `Tuple basics from Arrays and tuples: fixed positions, labels, as const and the push gap.`,
    `TypeScript arrays, literal types and unions.`,
    `Generics for the last topic.`
  ],
  commonMistakes: [
    `Forgetting the annotation and getting an array of a union.`,
    `Spreading an ordinary array into a function with fixed parameters.`,
    `Mapping over a tuple and expecting a tuple back.`,
    `Asserting parsed JSON to a tuple type without checking the length.`,
    `Declaring parameters as mutable tuples and locking out as const values.`,
    `Using a tuple with several elements of the same type, where a swap goes unnoticed.`,
    `Leaving out the [...T] hint in a generic function and losing the positions.`
  ],
  bestPractices: [
    `Use readonly tuples by default and drop the modifier only where you really mutate.`,
    `Label the elements as soon as the types alone do not explain them.`,
    `Stop at three or four elements and switch to an object after that.`,
    `Annotate the return type of functions that return pairs.`,
    `Capture parameter lists as a tuple type parameter in wrappers instead of using any[].`,
    `Validate length and element types for tuples that enter from outside.`
  ],
  faq: [
    {
      question: `Should I use a tuple or an object?`,
      answer: `An object in most cases, because names are clearer than positions. A tuple fits for two or three values with a natural order that are destructured at once, and for argument lists.`
    },
    {
      question: `Do tuple labels change type checking?`,
      answer: `No. They only improve tooltips and generated signatures. In TypeScript 5.0 you must label either all elements or none.`
    },
    {
      question: `How do I turn an array into a tuple type?`,
      answer: `You cannot do it for an array whose length is known only at runtime, except by checking it with a type predicate. For a literal, use an annotation or as const.`
    }
  ],
  furtherReading: [
    {
      label: `TypeScript Handbook: Tuple Types`,
      url: `https://www.typescriptlang.org/docs/handbook/2/objects.html#tuple-types`
    },
    {
      label: `TypeScript 4.0 release notes: variadic and labeled tuples`,
      url: `https://www.typescriptlang.org/docs/handbook/release-notes/typescript-4-0.html`
    },
    {
      label: `TypeScript 5.0 release notes: const type parameters`,
      url: `https://www.typescriptlang.org/docs/handbook/release-notes/typescript-5-0.html`
    },
    {
      label: `MDN: Destructuring assignment`,
      url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Destructuring_assignment`
    }
  ],
  related: [
    {
      label: `Arrays and tuples`,
      path: `/typescript/v1/fundamentals/arrays-and-tuples`,
      lessonId: `arrays-and-tuples`
    },
    {
      label: `Rest parameters`,
      path: `/typescript/v1/functions/restParameters`,
      lessonId: `rest-parameters`
    },
    {
      label: `Index types`,
      path: `/typescript/v1/advancedTypes/indexTypes`,
      lessonId: `index-types`
    },
    {
      label: `Infer type`,
      path: `/typescript/v1/advancedTypes/inferType`,
      lessonId: `infer-type`
    }
  ],
  previous: {
    label: `Index types`,
    path: `/typescript/v1/advancedTypes/indexTypes`,
    lessonId: `index-types`
  },
  next: {
    label: `Keyof`,
    path: `/typescript/v1/advancedTypes/keyof`,
    lessonId: `keyof`
  },
  topics: [
    {
      heading: `1. Optional and rest elements`,
      level: `intermediate`,
      estimatedWords: 455,
      subtopics: [
        {
          heading: `1.1 Optional elements and the length`,
          level: `intermediate`
        },
        {
          heading: `1.2 A rest element at the start or in the middle`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `2. Tuples as argument lists`,
      level: `intermediate`,
      estimatedWords: 393,
      subtopics: [
        {
          heading: `2.1 Wrap a function and keep its parameters`,
          level: `advanced`
        },
        {
          heading: `2.2 A union of tuples for dependent arguments`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `3. Passing tuples on and transforming them`,
      level: `intermediate`,
      estimatedWords: 432,
      subtopics: [
        {
          heading: `3.1 Readonly in parameters`,
          level: `intermediate`
        },
        {
          heading: `3.2 What map, slice and spread do to a tuple`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `4. Unions of tuples as data`,
      level: `intermediate`,
      estimatedWords: 387,
      subtopics: [
        {
          heading: `4.1 Tell variants apart by length`,
          level: `intermediate`
        },
        {
          heading: `4.2 Check a tuple that comes from outside`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `5. Variadic tuples`,
      level: `advanced`,
      estimatedWords: 472,
      subtopics: [
        {
          heading: `5.1 First, last and the rest`,
          level: `advanced`
        },
        {
          heading: `5.2 Const type parameters keep literals`,
          level: `advanced`
        }
      ]
    }
  ],
  miniProjectTitle: `Command queue for a camera slider`,
  exerciseCount: 4,
  interviewCount: 4
};
