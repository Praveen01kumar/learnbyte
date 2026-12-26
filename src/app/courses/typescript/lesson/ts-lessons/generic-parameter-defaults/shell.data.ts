import { ILessonOutline } from '../../ts-lesson/ts-lesson-outline.interface';

export const lessonPart: ILessonOutline = {
  slug: `generic-parameter-defaults`,
  course: `TypeScript`,
  module: `Advance`,
  order: 115,
  title: `Generic Parameter Defaults in TypeScript: Optional Type Arguments Done Right`,
  subtitle: `Give type parameters a sensible fallback, know when it applies and when it is ignored, and use it to grow an API without breaking its users.`,
  introduction: [
    `Generic parameter defaults solve a small annoyance that grows with every file. You have a type with two parameters, and in nine out of ten places the second one is the same. Everybody types it anyway, or worse, someone creates an alias for it in each module.`,
    `With a default you write the common case once, at the declaration. Whoever needs something else says so. It works like a default value of a function parameter, one level up: the argument may be missing, and then the fallback is used.`,
    `The syntax takes a minute to learn. What takes longer is knowing when the default is really used, since inference often gets there first, and what a good default looks like. Those questions fill most of this lesson.`
  ],
  summary: [
    `= Type after a parameter makes the type argument optional.`,
    `Optional parameters stand at the end, satisfy their constraint and may use earlier parameters.`,
    `In annotations a missing argument means the default. In calls, evidence from values and from the expected type comes first.`,
    `A partly written list of arguments is completed with defaults, not with inference.`,
    `With the old type as default, a public type can become generic without breaking anyone.`,
    `In type-level code, defaults serve as starting values for internal parameters.`
  ],
  metaTitle: `Generic Parameter Defaults in TypeScript Explained`,
  metaDescription: `Learn generic parameter defaults in TypeScript: syntax and order rules, defaults versus inference, never and unknown as fallbacks, and evolving public types.`,
  keywords: [
    `generic parameter defaults`,
    `default type parameter typescript`,
    `optional type argument`,
    `generic default type`,
    `typescript generics default value`,
    `default never vs unknown`
  ],
  level: `intermediate`,
  readTime: 36,
  updated: `2026-12-25`,
  versions: `TypeScript 5.0.4 (strict) · verified on Node.js 20.20.1`,
  prerequisites: [
    `Generic interfaces, aliases, functions and classes.`,
    `Constraints with extends.`,
    `A rough idea of how type arguments are inferred from values.`
  ],
  commonMistakes: [
    `Expecting the default to restrict what callers may pass.`,
    `Writing one type argument and assuming that the others are still inferred.`,
    `Extending a generic class without argument and unknowingly fixing the default.`,
    `Using any as default, which hides the parameter from those who need it.`,
    `Putting two parameters with defaults next to each other whose arguments are easily confused.`,
    `Changing the default of a published type and regarding this as harmless.`
  ],
  bestPractices: [
    `Give a default only to parameters where one case clearly dominates.`,
    `Put the parameter that everybody sets first and leave it without a default.`,
    `Prefer unknown for unknown content and never for "nothing more".`,
    `Let the default refer to earlier parameters if types usually agree.`,
    `Omit defaults on function parameters that are to be inferred from values.`,
    `Hide internal parameters of recursive types behind an alias with the public ones only.`,
    `When extending a public type, use precisely the previous type as default and append the parameter at the end.`
  ],
  faq: [
    {
      question: `What is the difference between a default and a constraint?`,
      answer: `The constraint restricts which types are permitted. The default says which type is used if none is given. They are independent of each other, and if both are present, the default has to meet the constraint.`
    },
    {
      question: `Can I use a default for one parameter and inference for another in the same call?`,
      answer: `Yes, if you write no type arguments at all. Then each parameter is inferred if there is evidence, and gets its default otherwise. As soon as you write one, inference is off for the entire call.`
    },
    {
      question: `Do library types use defaults?`,
      answer: `Many do. In the standard library, Generator has three parameters with defaults, so you can write Generator<number> and leave out the types for the return value and for next. Front-end and HTTP libraries use them for error and options types.`
    }
  ],
  furtherReading: [
    {
      label: `TypeScript Handbook: Generic Parameter Defaults`,
      url: `https://www.typescriptlang.org/docs/handbook/2/generics.html#generic-parameter-defaults`
    },
    {
      label: `TypeScript 2.3: Generic parameter defaults`,
      url: `https://www.typescriptlang.org/docs/handbook/release-notes/typescript-2-3.html`
    },
    {
      label: `TypeScript Handbook: Declaration Merging`,
      url: `https://www.typescriptlang.org/docs/handbook/declaration-merging.html`
    }
  ],
  related: [
    {
      label: `Generics`,
      path: `/typescript/v1/generics`,
      lessonId: `generics`
    },
    {
      label: `Generic Object Types`,
      path: `/typescript/v1/advance/genericObjectTypes`,
      lessonId: `generic-object-types`
    },
    {
      label: `Specifying Type Arguments`,
      path: `/typescript/v1/advance/specifyingTypeArguments`,
      lessonId: `specifying-type-arguments`
    },
    {
      label: `Type inference with generics`,
      path: `/typescript/v1/generics/typeInferenceWithGenerics`,
      lessonId: `type-inference-with-generics`
    }
  ],
  previous: {
    label: `Construct Signatures`,
    path: `/typescript/v1/advance/constructSignatures`,
    lessonId: `construct-signatures`
  },
  next: {
    label: `Unknown Function`,
    path: `/typescript/v1/advance/unknownFunction`,
    lessonId: `unknown-function`
  },
  topics: [
    {
      heading: `1. Leaving out a type argument`,
      level: `beginner`,
      estimatedWords: 449,
      subtopics: [
        {
          heading: `1.1 Defaults on functions with nothing to infer`,
          level: `beginner`
        },
        {
          heading: `1.2 Defaults on classes`,
          level: `beginner`
        }
      ]
    },
    {
      heading: `2. The rules the compiler enforces`,
      level: `beginner`,
      estimatedWords: 437,
      subtopics: [
        {
          heading: `2.1 A default next to a constraint`,
          level: `intermediate`
        },
        {
          heading: `2.2 Defaults that use earlier parameters`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `3. Who wins: written, inferred or default`,
      level: `intermediate`,
      estimatedWords: 484,
      subtopics: [
        {
          heading: `3.1 The expected type comes before the default`,
          level: `intermediate`
        },
        {
          heading: `3.2 One written argument switches off inference`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `4. Choosing a default that helps`,
      level: `intermediate`,
      estimatedWords: 495,
      subtopics: [
        {
          heading: `4.1 A default for the error type`,
          level: `intermediate`
        },
        {
          heading: `4.2 never for something that does not exist`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `5. Growing a type without breaking its users`,
      level: `intermediate`,
      estimatedWords: 470,
      subtopics: [
        {
          heading: `5.1 Names for frequent combinations`,
          level: `intermediate`
        },
        {
          heading: `5.2 Defaults and merged interfaces`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `6. Defaults inside type-level code`,
      level: `advanced`,
      estimatedWords: 516,
      subtopics: [
        {
          heading: `6.1 A single options type instead of five defaults`,
          level: `advanced`
        },
        {
          heading: `6.2 Defaults and generic functions with callbacks`,
          level: `advanced`
        }
      ]
    }
  ],
  miniProjectTitle: `A plugin pipeline for a podcast editor`,
  exerciseCount: 4,
  interviewCount: 4
};
