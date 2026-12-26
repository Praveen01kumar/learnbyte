import { ILessonOutline } from '../../ts-lesson/ts-lesson-outline.interface';

export const lessonPart: ILessonOutline = {
  slug: `ut-required-type`,
  course: `TypeScript`,
  module: `Utility Type`,
  order: 83,
  title: `TypeScript Required<Type>: From Optional Input to Complete Values`,
  subtitle: `Learn what the -? modifier removes and what it leaves alone, then use Required for resolved settings, validation and multi-step forms.`,
  introduction: [
    `TypeScript Required<Type> takes an object type and removes the question mark from every property. That sounds like a small convenience until you look at where question marks come from. A caller may skip the retry count, so it is optional in the options type. Two lines later you have filled in a default, yet the type still says it might be missing, and every function downstream keeps checking for a hole that is no longer there.`,
    `Required is the type for the far side of that line. Incoming values are loose, resolved values are complete, and the two deserve different names. Once you separate them, a surprising number of ?? operators and ! assertions simply have no reason to exist.`,
    `One warning before the code. Required makes a claim, it does not make the claim true. No default is filled in and nothing is validated. The lesson shows how the utility is made, where its claim stops, and which code patterns earn the right to use it.`
  ],
  summary: [
    `Required is a mapped type with -?, which strips the optional marker and the undefined that came with it.`,
    `null, declared undefined on non-optional properties and nested objects are untouched.`,
    `Loose options outside and a resolved type inside remove most fallback code from an implementation.`,
    `Predicates and assertion functions are how unchecked input earns the complete type.`,
    `An intersection with Required<Pick<T, K>> demands selected keys and leaves the rest alone.`,
    `In generic code a complete value may be used as T, never the reverse.`
  ],
  metaTitle: `TypeScript Required<Type> and the -? Modifier Explained`,
  metaDescription: `See how TypeScript Required<Type> strips optional markers with -?, and use it for resolved config, validation guards, form steps and deep required types.`,
  keywords: [
    `typescript required`,
    `required utility type`,
    `required type typescript`,
    `-? modifier`,
    `mapping modifiers`,
    `resolved config type`,
    `required by key`,
    `deep required typescript`
  ],
  level: `intermediate`,
  readTime: 37,
  updated: `2026-12-25`,
  versions: `TypeScript 5.0.4 (strict) · verified on Node.js 20.20.1 · satisfies needs 4.9+, exactOptionalPropertyTypes needs 4.4+`,
  prerequisites: [
    `Optional properties and what reading one gives you under strict.`,
    `Object spread and the ?? operator.`,
    `Mapped types at a first-look level. The lesson repeats the syntax it needs.`
  ],
  commonMistakes: [
    `Treating Required as something that fills in values at runtime.`,
    `Using an assertion to Required on data nobody has checked.`,
    `Expecting nested objects to become complete as well.`,
    `Expecting null to disappear along with the question mark.`,
    `Inventing fake defaults such as an empty string so that everything can be Required.`,
    `Letting a predicate fall behind when the type gains a property.`,
    `Repeating defaults in several methods because the class stores the unresolved options.`
  ],
  bestPractices: [
    `Keep one interface with optional members and derive the resolved type from it.`,
    `Resolve in a single function whose return type is Required, so a forgotten default fails to compile.`,
    `Use ?? or destructuring defaults, which treat undefined and missing alike.`,
    `Require only the keys a function needs, and name the result after what it permits.`,
    `Drive completeness checks from a table that the compiler verifies.`,
    `Leave options optional when their absence carries meaning.`
  ],
  faq: [
    {
      question: `Should function parameters use Required<Options>?`,
      answer: `Internal functions that run after the defaults were applied, yes. The public function should accept the loose type. Demanding every option from callers defeats the purpose of having defaults.`
    },
    {
      question: `Can I use Required on an interface with optional methods?`,
      answer: `Yes. An optional method is an optional property that holds a function. After Required you can call it without ?. and an object that leaves it out is rejected.`
    },
    {
      question: `Is there a DeepRequired in the standard library?`,
      answer: `There is none. Write a recursive mapped type with -? and stop it at dates, functions and whatever classes your data contains.`
    }
  ],
  furtherReading: [
    {
      label: `Utility Types: Required`,
      url: `https://www.typescriptlang.org/docs/handbook/utility-types.html#requiredtype`
    },
    {
      label: `Mapped Types: Mapping Modifiers`,
      url: `https://www.typescriptlang.org/docs/handbook/2/mapped-types.html#mapping-modifiers`
    },
    {
      label: `Narrowing: Using type predicates`,
      url: `https://www.typescriptlang.org/docs/handbook/2/narrowing.html#using-type-predicates`
    },
    {
      label: `TSConfig reference: exactOptionalPropertyTypes`,
      url: `https://www.typescriptlang.org/tsconfig#exactOptionalPropertyTypes`
    }
  ],
  related: [
    {
      label: `Partial<Type>`,
      path: `/typescript/v1/utilityType/utPartialType`,
      lessonId: `ut-partial-type`
    },
    {
      label: `Pick<Type, Keys>`,
      path: `/typescript/v1/utilityType/pickType`,
      lessonId: `pick-type`
    },
    {
      label: `User-defined type guards`,
      path: `/typescript/v1/typeGuards/userDefinedTypeGuards`,
      lessonId: `user-defined-type-guards`
    },
    {
      label: `Mapped types`,
      path: `/typescript/v1/advancedTypes/mappedTypes`,
      lessonId: `mapped-types`
    }
  ],
  previous: {
    label: `Awaited<Type>`,
    path: `/typescript/v1/utilityType/awaitedType`,
    lessonId: `awaited-type`
  },
  next: {
    label: `Omit<Type, Keys>`,
    path: `/typescript/v1/utilityType/omitType`,
    lessonId: `omit-type`
  },
  topics: [
    {
      heading: `1. What Required<Type> changes`,
      level: `beginner`,
      estimatedWords: 484,
      subtopics: [
        {
          heading: `1.1 null and undefined that Required leaves alone`,
          level: `beginner`
        },
        {
          heading: `1.2 One level and no further`,
          level: `beginner`
        }
      ]
    },
    {
      heading: `2. Building Required with the -? modifier`,
      level: `intermediate`,
      estimatedWords: 517,
      subtopics: [
        {
          heading: `2.1 Combining -? with -readonly`,
          level: `intermediate`
        },
        {
          heading: `2.2 The same type under exactOptionalPropertyTypes`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `3. Resolved settings: optional outside, required inside`,
      level: `intermediate`,
      estimatedWords: 482,
      subtopics: [
        {
          heading: `3.1 A class that stores its options resolved`,
          level: `intermediate`
        },
        {
          heading: `3.2 Options without a sensible default`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `4. Validation that earns the complete type`,
      level: `intermediate`,
      estimatedWords: 485,
      subtopics: [
        {
          heading: `4.1 A check that lists every field`,
          level: `intermediate`
        },
        {
          heading: `4.2 Throwing instead of branching`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `5. Requiring only certain keys`,
      level: `advanced`,
      estimatedWords: 485,
      subtopics: [
        {
          heading: `5.1 Form steps with growing guarantees`,
          level: `intermediate`
        },
        {
          heading: `5.2 At least one of several keys`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `6. Deep required, option tables and generics`,
      level: `advanced`,
      estimatedWords: 536,
      subtopics: [
        {
          heading: `6.1 A handler for every option`,
          level: `advanced`
        },
        {
          heading: `6.2 Required<T> with an unknown T`,
          level: `advanced`
        }
      ]
    }
  ],
  miniProjectTitle: `Newsletter campaign pipeline`,
  exerciseCount: 4,
  interviewCount: 5
};
