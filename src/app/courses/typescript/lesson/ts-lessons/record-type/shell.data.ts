import { ILessonOutline } from '../../ts-lesson/ts-lesson-outline.interface';

export const lessonPart: ILessonOutline = {
  slug: `record-type`,
  course: `TypeScript`,
  module: `Utility Type`,
  order: 81,
  title: `TypeScript Record Type: Typed Lookup Tables with Record<Keys, Type>`,
  subtitle: `Build lookup tables that cannot have holes, handle dictionaries with open keys safely, and know when a Map or an interface is the better choice.`,
  introduction: [
    `The TypeScript Record type describes an object in which every key maps to the same kind of value. You use such objects constantly: airport codes to city names, error codes to messages, usernames to scores. In JavaScript they are plain objects and nobody checks them. A key gets forgotten, the page shows undefined, and you find out from a screenshot.`,
    `Record<Keys, Type> takes two arguments, the keys and the type of the values. Give it a fixed set of keys and the compiler demands every one of them. Give it string and you get an open dictionary, which is convenient and also has a trap you should know about before it finds you.`,
    `Both uses look almost identical in code and behave very differently. Most confusion about Record comes from mixing them up, so this lesson keeps them apart.`
  ],
  summary: [
    `Record<K, T> is a mapped type: one property of type T for each key in K, and a plain object at runtime.`,
    `Over a literal union it produces complete tables, and a new member breaks the build until it has a row.`,
    `Over string it is an open dictionary whose lookups pretend to succeed, unless you say otherwise.`,
    `Partial<Record<K, T>> covers sparse data without giving up checked keys.`,
    `satisfies checks a table against a Record and keeps the exact value types.`,
    `An interface fits known keys with different types, and a Map fits collections that change.`
  ],
  metaTitle: `TypeScript Record Type: Lookup Tables and Dictionaries`,
  metaDescription: `Use the TypeScript Record type to build complete lookup tables and safe dictionaries, loop over keys, and decide between Record, Map and interfaces.`,
  keywords: [
    `typescript record`,
    `record type`,
    `record keys type`,
    `record vs map`,
    `record vs index signature`,
    `partial record`,
    `typescript dictionary`,
    `exhaustive lookup table`
  ],
  level: `intermediate`,
  readTime: 36,
  updated: `2026-12-25`,
  versions: `TypeScript 5.0.4 (strict) · verified on Node.js 20.20.1 · satisfies needs 4.9+`,
  prerequisites: [
    `Object types and property access with square brackets.`,
    `Union types made of string literals.`,
    `The basics of generics, at least how to read Array<string>.`
  ],
  commonMistakes: [
    `Using Record<string, T> where the keys are known, which throws away completeness, spelling checks and autocomplete.`,
    `Trusting a lookup in an open dictionary without handling undefined.`,
    `Starting a complete table with {} as Record<K, V> and reading it before it is full.`,
    `Checking for a key with the in operator on user input and matching inherited names such as toString.`,
    `Expecting Object.keys to return the literal union.`,
    `Passing an interface to a parameter of type Record<string, unknown> and being puzzled by the missing index signature.`,
    `Serialising a Map and getting {}.`
  ],
  bestPractices: [
    `Key your tables with a literal union, and derive that union from a constant array when you also need to loop.`,
    `Add | undefined to the value type of open dictionaries, or enable noUncheckedIndexedAccess.`,
    `Convert incoming strings with a type predicate before indexing a complete table.`,
    `Give the value type its own interface, so errors stay short.`,
    `Use satisfies for constant tables whose entries you read by name.`,
    `Move to a Map when entries are added and removed all the time or the keys come from users.`
  ],
  faq: [
    {
      question: `Can some keys of a Record be optional?`,
      answer: `Not with Record itself, because every member becomes required. Use Partial<Record<K, V>> to make all of them optional, or intersect two Records, one full and one partial, when only some are.`
    },
    {
      question: `Is Record the same as an index signature?`,
      answer: `Record<string, T> behaves like one. Record over a literal union does not: it has a fixed list of named properties, which is what gives you the completeness check.`
    },
    {
      question: `Can Record values be functions?`,
      answer: `Yes, and it is a clean replacement for a long switch. If all functions have the same signature, Record<Command, () => void> is enough. If the parameter differs per key, use a mapped type.`
    }
  ],
  furtherReading: [
    {
      label: `TypeScript Handbook: Record<Keys, Type>`,
      url: `https://www.typescriptlang.org/docs/handbook/utility-types.html#recordkeys-type`
    },
    {
      label: `TypeScript Handbook: Mapped Types`,
      url: `https://www.typescriptlang.org/docs/handbook/2/mapped-types.html`
    },
    {
      label: `TSConfig reference: noUncheckedIndexedAccess`,
      url: `https://www.typescriptlang.org/tsconfig#noUncheckedIndexedAccess`
    },
    {
      label: `MDN: Map`,
      url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Map`
    },
    {
      label: `MDN: Object.hasOwn()`,
      url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/hasOwn`
    }
  ],
  related: [
    {
      label: `Utility Type`,
      path: `/typescript/v1/utilityType`,
      lessonId: `utility-type`
    },
    {
      label: `Index Signatures`,
      path: `/typescript/v1/ooProgramming/indexSignatures`,
      lessonId: `index-signatures`
    },
    {
      label: `Mapped types`,
      path: `/typescript/v1/advancedTypes/mappedTypes`,
      lessonId: `mapped-types`
    },
    {
      label: `Exhaustiveness checking`,
      path: `/typescript/v1/advance/exhaustivenessChecking`,
      lessonId: `exhaustiveness-checking`
    }
  ],
  previous: {
    label: `Partial<Type>`,
    path: `/typescript/v1/utilityType/utPartialType`,
    lessonId: `ut-partial-type`
  },
  next: {
    label: `Awaited<Type>`,
    path: `/typescript/v1/utilityType/awaitedType`,
    lessonId: `awaited-type`
  },
  topics: [
    {
      heading: `1. What Record describes`,
      level: `beginner`,
      estimatedWords: 533,
      subtopics: [
        {
          heading: `1.1 Values that are objects`,
          level: `beginner`
        },
        {
          heading: `1.2 Number keys are strings underneath`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `2. Tables over a fixed set of keys`,
      level: `beginner`,
      estimatedWords: 487,
      subtopics: [
        {
          heading: `2.1 Growing the union`,
          level: `beginner`
        },
        {
          heading: `2.2 Deriving the keys from data`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `3. Dictionaries with open keys`,
      level: `intermediate`,
      estimatedWords: 535,
      subtopics: [
        {
          heading: `3.1 noUncheckedIndexedAccess`,
          level: `intermediate`
        },
        {
          heading: `3.2 Looping over entries`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `4. Filling a Record at runtime`,
      level: `intermediate`,
      estimatedWords: 516,
      subtopics: [
        {
          heading: `4.1 Grouping items`,
          level: `intermediate`
        },
        {
          heading: `4.2 A generic helper that returns a complete Record`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `5. Record, interface, index signature or Map`,
      level: `intermediate`,
      estimatedWords: 529,
      subtopics: [
        {
          heading: `5.1 Interfaces do not fit into Record<string, unknown>`,
          level: `intermediate`
        },
        {
          heading: `5.2 Partial records for sparse data`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `6. Records that keep precise value types`,
      level: `advanced`,
      estimatedWords: 507,
      subtopics: [
        {
          heading: `6.1 Handler tables where each key has its own payload`,
          level: `advanced`
        },
        {
          heading: `6.2 Nested records and generated keys`,
          level: `advanced`
        }
      ]
    }
  ],
  miniProjectTitle: `Weather station network`,
  exerciseCount: 4,
  interviewCount: 4
};
