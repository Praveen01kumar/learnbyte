import { ILessonOutline } from '../../ts-lesson/ts-lesson-outline.interface';

export const lessonPart: ILessonOutline = {
  slug: `best-common-type`,
  course: `TypeScript`,
  module: `Type Inference`,
  order: 58,
  title: `TypeScript Best Common Type: How Arrays, Ternaries and Returns Get One Type`,
  subtitle: `Learn how the compiler combines several candidate types into one, why it often answers with a union, and how to steer the result.`,
  introduction: [
    `The best common type is TypeScript's answer to a simple question with an awkward side: if one place receives several values of different types, what type does the place have? An array literal with a number and a string is the textbook case. A ternary with two different branches is the same problem, and so is a function with three return statements.`,
    `You rarely think about it until push refuses an element that looks perfectly fine, or the mysterious never[] shows up in a message. Then it helps to know the procedure, because it is short: collect the candidates, drop those that are covered by another one, and join the rest into a union.`,
    `We go through all the places in which this happens, starting with arrays and ending with generic functions, where the rules are stricter. Along the way you will see the one thing the compiler never does, which is to invent a common ancestor for you.`
  ],
  summary: [
    `Several expressions in one place are candidates for one common type.`,
    `Covered candidates disappear and the others form a union. No new supertype is invented.`,
    `Fresh object literals are completed with optional undefined properties.`,
    `Ternaries, ??, || and return statements follow the same idea.`,
    `Empty arrays evolve in local variables and are never[] elsewhere.`,
    `Generic calls want one candidate that covers all others, and otherwise report an error.`
  ],
  metaTitle: `Best Common Type in TypeScript: Arrays and Unions`,
  metaDescription: `How TypeScript picks a best common type for mixed arrays, ternaries, empty lists and return values, when you get a union, and how to guide the outcome.`,
  keywords: [
    `best common type`,
    `typescript array inference`,
    `typescript mixed array type`,
    `never[] typescript`,
    `evolving array type`,
    `union of return types`,
    `typescript ternary type`
  ],
  level: `intermediate`,
  readTime: 37,
  updated: `2026-12-25`,
  versions: `TypeScript 5.0.4 (strict) · verified on Node.js 20.20.1 · satisfies needs 4.9+`,
  prerequisites: [
    `Type inference for single values.`,
    `Union types and narrowing with typeof or in.`,
    `Classes with extends, for one topic.`
  ],
  commonMistakes: [
    `Overlooking a single element of a different type and searching for the error elsewhere.`,
    `Expecting a common base class to be found automatically.`,
    `Leaving empty arrays in properties without an element type.`,
    `Starting reduce with {} or [] and no type argument.`,
    `Returning differently shaped objects from an exported function without declaring the union.`,
    `Using || for a default value and losing 0 or empty text.`,
    `Confusing a list of mixed elements with a choice of two lists.`
  ],
  bestPractices: [
    `Annotate lists whose element type is part of your model.`,
    `Give every empty collection its element type at the declaration.`,
    `Tag the variants of a union with a literal property.`,
    `Keep both branches of a ternary in the same type where that is possible.`,
    `Declare return types for functions with several branches.`,
    `Use satisfies to check constant lists while keeping the details.`,
    `Annotate large data literals, for speed as well as for better messages.`
  ],
  faq: [
    {
      question: `How do I declare an array that holds several types?`,
      answer: `Write the union in brackets followed by square brackets, for example (string | number)[], or use Array<string | number>. If each position has a fixed meaning, use a tuple such as [string, number] instead.`
    },
    {
      question: `Why is the brackets' position in a union array important?`,
      answer: `string | number[] means one string or a list of numbers, since the square brackets bind more tightly. (string | number)[] is a list whose elements may be either.`
    },
    {
      question: `Does the order of the elements influence the result?`,
      answer: `Not in a way you should rely on. The set of candidates is what counts, and the order of the union in messages is an internal detail.`
    }
  ],
  furtherReading: [
    {
      label: `TypeScript Handbook: Best common type`,
      url: `https://www.typescriptlang.org/docs/handbook/type-inference.html#best-common-type`
    },
    {
      label: `TypeScript Handbook: Union types`,
      url: `https://www.typescriptlang.org/docs/handbook/2/everyday-types.html#union-types`
    },
    {
      label: `TypeScript 4.9 release notes: satisfies`,
      url: `https://www.typescriptlang.org/docs/handbook/release-notes/typescript-4-9.html`
    },
    {
      label: `TypeScript wiki: Performance`,
      url: `https://github.com/microsoft/TypeScript/wiki/Performance`
    },
    {
      label: `MDN: Array.prototype.reduce`,
      url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/reduce`
    }
  ],
  related: [
    {
      label: `Type annotations and inference`,
      path: `/typescript/v1/fundamentals/annotations-and-inference`,
      lessonId: `annotations-and-inference`
    },
    {
      label: `Contextual typing`,
      path: `/typescript/v1/typeInference/contextualTyping`,
      lessonId: `contextual-typing`
    },
    {
      label: `Union types`,
      path: `/typescript/v1/unionAndIntersectionTypes/unionTypes`,
      lessonId: `union-types`
    },
    {
      label: `Type widening and narrowing`,
      path: `/typescript/v1/typeInference/typeWideningAndNarrowing`,
      lessonId: `type-widening-and-narrowing`
    }
  ],
  previous: {
    label: `Contextual typing`,
    path: `/typescript/v1/typeInference/contextualTyping`,
    lessonId: `contextual-typing`
  },
  next: {
    label: `Type widening and narrowing`,
    path: `/typescript/v1/typeInference/typeWideningAndNarrowing`,
    lessonId: `type-widening-and-narrowing`
  },
  topics: [
    {
      heading: `1. Many elements, one element type`,
      level: `beginner`,
      estimatedWords: 495,
      subtopics: [
        {
          heading: `1.1 null and undefined among the elements`,
          level: `beginner`
        },
        {
          heading: `1.2 Lists of object literals`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `2. Choosing among the candidates`,
      level: `intermediate`,
      estimatedWords: 469,
      subtopics: [
        {
          heading: `2.1 Same shape, different name`,
          level: `intermediate`
        },
        {
          heading: `2.2 An interface as the common denominator`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `3. Conditional expressions`,
      level: `intermediate`,
      estimatedWords: 482,
      subtopics: [
        {
          heading: `3.1 The operators ?? and ||`,
          level: `intermediate`
        },
        {
          heading: `3.2 Two object shapes in one expression`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `4. Several return statements`,
      level: `intermediate`,
      estimatedWords: 439,
      subtopics: [
        {
          heading: `4.1 Subclasses among the results`,
          level: `intermediate`
        },
        {
          heading: `4.2 Results that share a tag`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `5. Starting with nothing`,
      level: `intermediate`,
      estimatedWords: 482,
      subtopics: [
        {
          heading: `5.1 reduce and its first value`,
          level: `intermediate`
        },
        {
          heading: `5.2 Crossing a function boundary`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `6. When there is no agreement`,
      level: `advanced`,
      estimatedWords: 475,
      subtopics: [
        {
          heading: `6.1 A list of functions`,
          level: `advanced`
        },
        {
          heading: `6.2 Checking the list without flattening it`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `7. Steering the result deliberately`,
      level: `advanced`,
      estimatedWords: 493,
      subtopics: [
        {
          heading: `7.1 Mixed lists as a design signal`,
          level: `intermediate`
        },
        {
          heading: `7.2 Making the inferred type visible`,
          level: `advanced`
        }
      ]
    }
  ],
  miniProjectTitle: `Festival programme from mixed sources`,
  exerciseCount: 3,
  interviewCount: 4
};
