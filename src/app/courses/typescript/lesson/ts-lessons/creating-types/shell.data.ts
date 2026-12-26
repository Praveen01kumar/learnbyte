import { ILessonOutline } from '../../ts-lesson/ts-lesson-outline.interface';

export const lessonPart: ILessonOutline = {
  slug: `creating-types`,
  course: `TypeScript`,
  module: `Utility Type`,
  order: 91,
  title: `Creating Types from Utility Types in TypeScript: Build Your Own Helpers`,
  subtitle: `Go from one entity to a whole family of types, and write the handful of custom helpers that real projects end up needing.`,
  introduction: [
    `Creating types from utility types starts the day the built-in ones are almost right. Partial makes everything optional, but you need one optional field. Omit removes a key and says nothing if you misspell it. Readonly stops at the first level. Each time the missing piece is one or two lines, and those lines are worth knowing by heart.`,
    `There is a second reason to build your own. A server for scooter rentals does not have one Scooter type. It has the stored row, the input for creating one, the patch for editing, the version customers see. Written by hand those four drift apart. Derived from one source they stay together, and the way you derive them deserves a name.`,
    `Below you will build both: the families and the helpers. Every helper comes with the point at which it stops working, because a custom type nobody understands is worse than a bit of repetition.`
  ],
  summary: [
    `Most custom helpers are two or three built-ins combined, usually Omit and Pick with an intersection.`,
    `A family of types derived from one entity stays in step when the entity changes.`,
    `PartialBy, RequiredBy and Mutable adjust modifiers precisely, StrictOmit catches typos.`,
    `Prettify is for readers, and does not change what fits.`,
    `Recursive helpers need exits for functions and for special objects.`,
    `Types can be tested by the compiler, with positive and negative examples.`
  ],
  metaTitle: `Creating Types from Utility Types in TypeScript`,
  metaDescription: `Creating types from utility types: derive DTO families and write your own PartialBy, StrictOmit, Prettify and DeepReadonly helpers, with tests for each.`,
  keywords: [
    `creating types from utility types`,
    `custom utility types typescript`,
    `partialby`,
    `strictomit`,
    `prettify typescript`,
    `deepreadonly`,
    `dto types typescript`,
    `require at least one`,
    `mapped types`
  ],
  level: `advanced`,
  readTime: 40,
  updated: `2026-12-25`,
  versions: `TypeScript 5.0.4 (strict) · verified on Node.js 20.20.1 · satisfies needs 4.9+`,
  prerequisites: [
    `Partial, Required, Readonly, Pick and Omit, each used at least once.`,
    `Mapped types: reading { [K in keyof T]: T[K] } without fear.`,
    `Conditional types and infer on a basic level.`
  ],
  commonMistakes: [
    `Intersecting T with Partial<Pick<T, K>> and forgetting the Omit.`,
    `Applying Omit, Pick or PartialBy to a union and losing the members' own fields.`,
    `Writing a recursive helper without a branch for functions.`,
    `Wrapping every type in Prettify, including plain interfaces.`,
    `Building a generic for a single use.`,
    `Deriving an external format from an entity and changing the format by accident.`,
    `Skipping the negative test, so a helper that accepts everything looks healthy.`
  ],
  bestPractices: [
    `Begin with the complete stored entity and name each derived view after its purpose.`,
    `Constrain key parameters with keyof T unless the helper is itself used in generic code.`,
    `Collect helpers in one place, with one name per idea.`,
    `Apply Prettify last, on types that people will read.`,
    `Add branches for Date, Map and Set only if your data contains them.`,
    `Write an Equal check and a @ts-expect-error line for each helper.`,
    `Go back to a plain interface as soon as the derivation is harder to read than the result.`
  ],
  faq: [
    {
      question: `Should I install a library of utility types instead?`,
      answer: `Packages such as type-fest contain well tested versions of everything here. For two or three helpers, your own file is enough. If you need many, or the deep ones, a maintained package is the better deal.`
    },
    {
      question: `Where should custom utility types live?`,
      answer: `In one file or folder that the whole project imports with import type. Helpers for a single entity stay next to the entity.`
    },
    {
      question: `Do nested utility types make compilation slow?`,
      answer: `A few levels do not matter. Deep recursion over large types, long unions multiplied with each other, and helpers wrapped in helpers are what you notice. Naming intermediate results allows the compiler to reuse them.`
    }
  ],
  furtherReading: [
    {
      label: `TypeScript Handbook: Utility Types`,
      url: `https://www.typescriptlang.org/docs/handbook/utility-types.html`
    },
    {
      label: `TypeScript Handbook: Mapped Types`,
      url: `https://www.typescriptlang.org/docs/handbook/2/mapped-types.html`
    },
    {
      label: `TypeScript Handbook: Creating Types from Types`,
      url: `https://www.typescriptlang.org/docs/handbook/2/types-from-types.html`
    },
    {
      label: `TypeScript 3.9 release notes: @ts-expect-error`,
      url: `https://www.typescriptlang.org/docs/handbook/release-notes/typescript-3-9.html`
    }
  ],
  related: [
    {
      label: `Omit<Type, Keys>`,
      path: `/typescript/v1/utilityType/omitType`,
      lessonId: `omit-type`
    },
    {
      label: `Pick<Type, Keys>`,
      path: `/typescript/v1/utilityType/pickType`,
      lessonId: `pick-type`
    },
    {
      label: `Mapped types`,
      path: `/typescript/v1/advancedTypes/mappedTypes`,
      lessonId: `mapped-types`
    },
    {
      label: `Conditional types`,
      path: `/typescript/v1/advancedTypes/conditionalTypes`,
      lessonId: `conditional-types`
    }
  ],
  previous: {
    label: `ReturnType <Type>`,
    path: `/typescript/v1/utilityType/returntype`,
    lessonId: `returntype`
  },
  next: {
    label: `Exclude<UnionType, ExcludedMembers>`,
    path: `/typescript/v1/utilityType/utExcludeType`,
    lessonId: `ut-exclude-type`
  },
  topics: [
    {
      heading: `1. One entity, a family of types`,
      level: `beginner`,
      estimatedWords: 457,
      subtopics: [
        {
          heading: `1.1 A generic recipe for the family`,
          level: `intermediate`
        },
        {
          heading: `1.2 Different types for reading and writing`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `2. Making the result readable with Prettify`,
      level: `intermediate`,
      estimatedWords: 476,
      subtopics: [
        {
          heading: `2.1 Prettify and unions`,
          level: `intermediate`
        },
        {
          heading: `2.2 Merging two types like a spread`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `3. Changing modifiers for some keys only`,
      level: `intermediate`,
      estimatedWords: 422,
      subtopics: [
        {
          heading: `3.1 RequiredBy for later stages`,
          level: `intermediate`
        },
        {
          heading: `3.2 Mutable, the reverse of Readonly`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `4. Stricter versions of built-in types`,
      level: `intermediate`,
      estimatedWords: 477,
      subtopics: [
        {
          heading: `4.1 Keeping unions intact`,
          level: `advanced`
        },
        {
          heading: `4.2 At least one of these fields`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `5. Going deep: DeepReadonly`,
      level: `advanced`,
      estimatedWords: 486,
      subtopics: [
        {
          heading: `5.1 Special cases: Date, Map and Set`,
          level: `advanced`
        },
        {
          heading: `5.2 DeepPartial for overrides in tests`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `6. Testing types and knowing when to stop`,
      level: `advanced`,
      estimatedWords: 490,
      subtopics: [
        {
          heading: `6.1 Comparing with Equal`,
          level: `advanced`
        },
        {
          heading: `6.2 When repeating is better`,
          level: `intermediate`
        }
      ]
    }
  ],
  miniProjectTitle: `A typed repository for a makerspace`,
  exerciseCount: 4,
  interviewCount: 4
};
