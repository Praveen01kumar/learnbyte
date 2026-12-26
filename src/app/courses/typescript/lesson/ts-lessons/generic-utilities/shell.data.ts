import { ILessonOutline } from '../../ts-lesson/ts-lesson-outline.interface';

export const lessonPart: ILessonOutline = {
  slug: `generic-utilities`,
  course: `TypeScript`,
  module: `Generics`,
  order: 34,
  title: `Generic Utilities in TypeScript: Build Your Own Typed Helper Library`,
  subtitle: `Write the helpers every project ends up needing, from groupBy and Result to a typed event bus, and prove that their types hold.`,
  introduction: [
    `Generic utilities in TypeScript are the drawer with the good tools. Every project has a file called utils.ts, and too often it contains functions that take any and return any, copied from an earlier project together with their bugs. The types stop at the door of that file, and everything that comes out has to be cast back into shape.`,
    `This lesson replaces that drawer. You will write five small families of helpers: for lists, for objects, for results that may fail, for events and for caching. Each one takes a few dozen lines at most, and each shows a different way of carrying types from the input to the output.`,
    `The built-in utility types such as Partial and Pick are a different subject with their own lessons. Here you write functions, and the last topic is about how to test and package them so that others trust them.`
  ],
  summary: [
    `A good utility disappears at the call site: types flow in through arguments and callbacks and come out unchanged or precisely transformed.`,
    `Maps are suited for grouped data, mapped types for objects with known keys.`,
    `Result with separate types for value and problem puts failure into the signature, and small helpers make it pleasant to use.`,
    `An event map plus Name extends keyof Events ties event names to their payloads.`,
    `Caches need a key function, a place for undefined and a plan for expiry.`,
    `Types deserve tests too: Equal, Expect and // @ts-expect-error are sufficient.`
  ],
  metaTitle: `Generic Utilities in TypeScript: Your Own Helpers`,
  metaDescription: `Build generic utilities in TypeScript: groupBy, mapValues, a Result toolkit, a typed event bus and caching helpers, plus tests that check the types.`,
  keywords: [
    `generic utilities typescript`,
    `typescript groupby`,
    `typed event emitter`,
    `result type typescript`,
    `memoize typescript`,
    `typescript helper functions`,
    `testing types`,
    `mapvalues typescript`
  ],
  level: `advanced`,
  readTime: 45,
  updated: `2026-12-25`,
  versions: `TypeScript 5.0.4 (strict) · verified on Node.js 20.20.1`,
  prerequisites: [
    `Generic functions, constraints and keyof links.`,
    `How the compiler infers type arguments from values and callbacks.`,
    `Mapped types at reading level.`
  ],
  commonMistakes: [
    `Typing helpers with any "because they are only utilities", which takes the types away from all callers.`,
    `Converting keys to strings unintentionally by collecting into an object.`,
    `Trusting Object.keys casts for objects that come from outside.`,
    `Overwriting defaults with undefined from a spread.`,
    `Merging all error cases into string.`,
    `Caching without a limit, or using an object as key and never getting a hit.`,
    `Publishing a helper whose types have been checked by eye only.`
  ],
  bestPractices: [
    `Let the caller pass functions for keys, amounts and comparisons, then the helper does not need to know the data.`,
    `Accept readonly input and return new collections.`,
    `Keep unavoidable casts inside the helper, with one line on why they are justified.`,
    `Give error types as unions of literals or tagged objects.`,
    `Inject clocks and other sources of surprise, with a sensible default.`,
    `Write type tests for exported helpers, including at least one call that must be refused.`,
    `Delete a home-made helper as soon as the platform offers the same.`
  ],
  faq: [
    {
      question: `Should I write these helpers or install a library?`,
      answer: `For two or three helpers your own are quicker to read and have no version to maintain. If you find yourself rebuilding a whole library, install one with good types. The knowledge from this lesson then helps you to read its signatures and its error messages.`
    },
    {
      question: `Are casts in utilities bad style?`,
      answer: `They are debts that should be kept in one place. A cast inside a tested helper, with a reason next to it, is better than ten casts at the callers. If the cast could be replaced by a loop or a different signature without much effort, prefer that.`
    },
    {
      question: `Do generic utilities slow down compilation?`,
      answer: `Hardly, if they are written like the ones here. Noticeable costs come from deeply recursive types and from very large unions. Written return types on exported helpers save the compiler from inferring them again and again.`
    }
  ],
  furtherReading: [
    {
      label: `TypeScript Handbook: Mapped Types`,
      url: `https://www.typescriptlang.org/docs/handbook/2/mapped-types.html`
    },
    {
      label: `TypeScript Handbook: Generics`,
      url: `https://www.typescriptlang.org/docs/handbook/2/generics.html`
    },
    {
      label: `TypeScript 3.9: ts-expect-error comments`,
      url: `https://www.typescriptlang.org/docs/handbook/release-notes/typescript-3-9.html`
    },
    {
      label: `MDN: Object.entries`,
      url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/entries`
    },
    {
      label: `MDN: Map`,
      url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Map`
    }
  ],
  related: [
    {
      label: `Generic functions`,
      path: `/typescript/v1/generics/genericFunctions`,
      lessonId: `generic-functions`
    },
    {
      label: `Generic constraints`,
      path: `/typescript/v1/generics/genericConstraints`,
      lessonId: `generic-constraints`
    },
    {
      label: `Mapped types`,
      path: `/typescript/v1/advancedTypes/mappedTypes`,
      lessonId: `mapped-types`
    },
    {
      label: `Creating Types from Utility Type`,
      path: `/typescript/v1/utilityType/creatingTypes`,
      lessonId: `creating-types`
    }
  ],
  previous: {
    label: `Type inference with generics`,
    path: `/typescript/v1/generics/typeInferenceWithGenerics`,
    lessonId: `type-inference-with-generics`
  },
  next: {
    label: `Enums`,
    path: `/typescript/v1/enums`,
    lessonId: `enums`
  },
  topics: [
    {
      heading: `1. List helpers that keep their element type`,
      level: `beginner`,
      estimatedWords: 480,
      subtopics: [
        {
          heading: `1.1 Totals and counts per group`,
          level: `beginner`
        },
        {
          heading: `1.2 Pluck by name or by function`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `2. Object helpers built on mapped types`,
      level: `intermediate`,
      estimatedWords: 469,
      subtopics: [
        {
          heading: `2.1 Entries with matching pairs`,
          level: `intermediate`
        },
        {
          heading: `2.2 Defaults that ignore undefined`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `3. A small Result toolkit`,
      level: `intermediate`,
      estimatedWords: 475,
      subtopics: [
        {
          heading: `3.1 Chaining steps that can each fail`,
          level: `intermediate`
        },
        {
          heading: `3.2 From a list of results to a result of a list`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `4. A typed event bus`,
      level: `intermediate`,
      estimatedWords: 495,
      subtopics: [
        {
          heading: `4.1 Events without a payload`,
          level: `advanced`
        },
        {
          heading: `4.2 Waiting for one event`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `5. Caching with types intact`,
      level: `advanced`,
      estimatedWords: 434,
      subtopics: [
        {
          heading: `5.1 A value computed at most once`,
          level: `intermediate`
        },
        {
          heading: `5.2 Expiry with a clock you can control`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `6. Turning helpers into something others trust`,
      level: `advanced`,
      estimatedWords: 445,
      subtopics: [
        {
          heading: `6.1 Calls that must not compile`,
          level: `advanced`
        },
        {
          heading: `6.2 One family per file`,
          level: `intermediate`
        }
      ]
    }
  ],
  miniProjectTitle: `Delivery day report`,
  exerciseCount: 4,
  interviewCount: 4
};
