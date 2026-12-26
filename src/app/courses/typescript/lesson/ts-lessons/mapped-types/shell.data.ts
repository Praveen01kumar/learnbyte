import { ILessonOutline } from '../../ts-lesson/ts-lesson-outline.interface';

export const lessonPart: ILessonOutline = {
  slug: `mapped-types`,
  course: `TypeScript`,
  module: `Advanced Types`,
  order: 72,
  title: `TypeScript Mapped Types: Build One Object Type from Another`,
  subtitle: `Loop over keys at the type level, change modifiers, rename and filter properties, and connect the result to code that really builds the object.`,
  introduction: [
    `TypeScript mapped types remove a kind of repetition that sneaks into every project. You have a type with nine settings. Then you need a type that says which settings were changed, another with a help text per setting, and a read-only version for the page that only displays them. Written by hand, that is four lists of the same nine names.`,
    `A mapped type writes such a list for you. It loops over a set of keys and produces a property for each, the way Array.prototype.map produces an element for each element. Change the original and the copies follow.`,
    `The syntax takes five minutes. The parts that take longer are the ones this lesson spends its time on: which modifiers are carried over, what happens with tuples and unions, and how you write a function whose return type is mapped.`
  ],
  summary: [
    `A mapped type loops over a union of keys and creates one property for each.`,
    `readonly and ? can be added, or removed with a minus sign. Without either, homomorphic types copy what the source has.`,
    `An as clause renames keys. If it yields never for a key, that property is dropped.`,
    `Arrays, tuples and primitives get special treatment as long as the type is generic and has no as clause.`,
    `Functions that build a mapped result need a single assertion, and inference can run backwards through a mapped parameter.`,
    `Unions, nested objects and index signatures are the inputs worth testing.`
  ],
  metaTitle: `TypeScript Mapped Types: keyof, Modifiers, Remapping`,
  metaDescription: `Learn TypeScript mapped types step by step: loop over keys, add or remove readonly and optional, remap key names, map tuples, and write typed helper functions.`,
  keywords: [
    `typescript mapped types`,
    `key remapping`,
    `homomorphic mapped type`,
    `readonly modifier`,
    `mapped tuple types`,
    `keyof in mapped types`,
    `template literal keys`,
    `remove index signature`
  ],
  level: `advanced`,
  readTime: 37,
  updated: `2026-12-25`,
  versions: `TypeScript 5.0.4 (strict) · verified on Node.js 20.20.1 · key remapping with as needs 4.1+`,
  prerequisites: [
    `Object types, optional and readonly properties.`,
    `Generics and the keyof operator.`,
    `Array methods and Object.entries in JavaScript.`
  ],
  commonMistakes: [
    `Writing a mapped type over a separate list of keys and losing the optional marks of the source.`,
    `Expecting readonly to reach nested objects or to exist at runtime.`,
    `Using T[NewName] after renaming a key with as.`,
    `Applying Omit to a discriminated union without distributing first.`,
    `Filling an empty object in a loop and expecting the compiler to notice when it is complete.`,
    `Treating Object.keys as a reliable list of keyof T for objects of unknown origin.`,
    `Handing a primitive to a helper that was meant for objects and getting the primitive back.`
  ],
  bestPractices: [
    `Derive from keyof T by default, so that modifiers, arrays and tuples are handled for you.`,
    `Use Record for equal value types and a mapped type when the key matters.`,
    `Keep the assertion in one generic builder function and test that function.`,
    `Constrain helpers to T extends object if primitives make no sense.`,
    `Give loop variables a meaningful name when the mapped type is not a generic utility.`,
    `Try a helper with an optional property, a union and a tuple before sharing it.`
  ],
  faq: [
    {
      question: `Can I use a mapped type in an interface?`,
      answer: `Not inside the interface body. Define it as a type alias and let the interface extend the alias, which works as long as the keys are known.`
    },
    {
      question: `Do mapped types change the object at runtime?`,
      answer: `No. They describe a shape. If you want an object with that shape you need code that builds it, as in mapValues.`
    },
    {
      question: `Why does the editor show the alias and not the resulting properties?`,
      answer: `The compiler keeps the alias name for display when it can. Hover over a property of a value instead, or ask for autocomplete after the dot, which lists the final properties.`
    }
  ],
  furtherReading: [
    {
      label: `TypeScript Handbook: Mapped Types`,
      url: `https://www.typescriptlang.org/docs/handbook/2/mapped-types.html`
    },
    {
      label: `TypeScript 4.1 release notes: key remapping`,
      url: `https://www.typescriptlang.org/docs/handbook/release-notes/typescript-4-1.html`
    },
    {
      label: `TypeScript 3.1 release notes: mapped tuple types`,
      url: `https://www.typescriptlang.org/docs/handbook/release-notes/typescript-3-1.html`
    },
    {
      label: `MDN: Object.fromEntries`,
      url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/fromEntries`
    }
  ],
  related: [
    {
      label: `Partial<Type>`,
      path: `/typescript/v1/utilityType/utPartialType`,
      lessonId: `ut-partial-type`
    },
    {
      label: `Keyof`,
      path: `/typescript/v1/advancedTypes/keyof`,
      lessonId: `keyof`
    },
    {
      label: `Record<Keys, Type>`,
      path: `/typescript/v1/utilityType/recordType`,
      lessonId: `record-type`
    },
    {
      label: `Advanced Types`,
      path: `/typescript/v1/advancedTypes`,
      lessonId: `advanced-types`
    }
  ],
  previous: {
    label: `Conditional types`,
    path: `/typescript/v1/advancedTypes/conditionalTypes`,
    lessonId: `conditional-types`
  },
  next: {
    label: `Index types`,
    path: `/typescript/v1/advancedTypes/indexTypes`,
    lessonId: `index-types`
  },
  topics: [
    {
      heading: `1. A loop over keys`,
      level: `beginner`,
      estimatedWords: 476,
      subtopics: [
        {
          heading: `1.1 Looping over a union you wrote yourself`,
          level: `beginner`
        },
        {
          heading: `1.2 Using the key on the right-hand side`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `2. readonly, optional and what gets copied`,
      level: `intermediate`,
      estimatedWords: 468,
      subtopics: [
        {
          heading: `2.1 Taking a modifier away`,
          level: `intermediate`
        },
        {
          heading: `2.2 Homomorphic or not: spot the difference`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `3. Rename and drop keys with as`,
      level: `advanced`,
      estimatedWords: 461,
      subtopics: [
        {
          heading: `3.1 Filter keys by their name`,
          level: `intermediate`
        },
        {
          heading: `3.2 Index a union by one of its fields`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `4. Mapping arrays and tuples`,
      level: `advanced`,
      estimatedWords: 480,
      subtopics: [
        {
          heading: `4.1 A tuple of functions in, a tuple of results out`,
          level: `advanced`
        },
        {
          heading: `4.2 Primitives pass straight through`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `5. Functions that return mapped types`,
      level: `advanced`,
      estimatedWords: 492,
      subtopics: [
        {
          heading: `5.1 Let TypeScript infer the source type`,
          level: `advanced`
        },
        {
          heading: `5.2 Typed keys, and when they lie`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `6. Unions, nesting and index signatures`,
      level: `advanced`,
      estimatedWords: 513,
      subtopics: [
        {
          heading: `6.1 Map nested objects`,
          level: `advanced`
        },
        {
          heading: `6.2 Separate known keys from an index signature`,
          level: `advanced`
        }
      ]
    }
  ],
  miniProjectTitle: `Settings from environment variables`,
  exerciseCount: 4,
  interviewCount: 4
};
