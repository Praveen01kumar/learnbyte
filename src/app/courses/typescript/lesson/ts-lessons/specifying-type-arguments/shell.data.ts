import { ILessonOutline } from '../../ts-lesson/ts-lesson-outline.interface';

export const lessonPart: ILessonOutline = {
  slug: `specifying-type-arguments`,
  course: `TypeScript`,
  module: `Advance`,
  order: 124,
  title: `Specifying Type Arguments in TypeScript: When and How to Fill In T Yourself`,
  subtitle: `Know the few situations where angle brackets at a call are worth writing, work around the all-or-nothing rule, and freeze a generic with instantiation expressions.`,
  introduction: [
    `Specifying type arguments means writing the angle brackets yourself: new Map<string, number>() instead of new Map(). Most of the time you should not. Inference does it for you, and it adapts when your data changes. But there is a handful of situations in which the compiler cannot know what you want, or knows something narrower than you need.`,
    `People tend to err in both directions. Some write the brackets at every call and create work for themselves. Others never do and use as when a type comes out wrong, although a type argument would have been the safe solution.`,
    `You will learn to recognise those situations, to read the errors, and to deal with a rule that surprises nearly everybody: if you write one argument, you have to write them all. At the end there is a feature from version 4.7 that lets you fix type arguments without calling anything.`
  ],
  summary: [
    `An explicit type argument turns the type into a requirement that the values are checked against.`,
    `It is needed when values say nothing or too little, and superfluous otherwise.`,
    `The list is complete or absent, defaults fill gaps, and inference does not take part.`,
    `Splitting a call in two or attaching the type to a value gets around this rule.`,
    `Instantiation expressions fix the arguments of a function or class without calling it and leave no trace at runtime.`,
    `If the type parameter occurs only in the return type, the argument is a mere claim.`
  ],
  metaTitle: `Specifying Type Arguments Explicitly in TypeScript`,
  metaDescription: `Learn when specifying type arguments in TypeScript pays off, why inference is all or nothing, how currying helps, and how instantiation expressions work.`,
  keywords: [
    `specifying type arguments`,
    `explicit type arguments typescript`,
    `partial type argument inference`,
    `instantiation expressions`,
    `typescript currying generics`,
    `expected type arguments`
  ],
  level: `advanced`,
  readTime: 36,
  updated: `2026-12-25`,
  versions: `TypeScript 5.0.4 (strict) · verified on Node.js 20.20.1 · instantiation expressions need 4.7+`,
  prerequisites: [
    `Generic functions and classes.`,
    `A picture of how TypeScript infers type arguments from values.`,
    `Defaults for type parameters.`
  ],
  commonMistakes: [
    `Writing arguments at calls where the values already say everything.`,
    `Leaving out the arguments of an empty Map and working with any.`,
    `Writing only the first of several arguments and hoping that the rest will be inferred.`,
    `Using a default to get around the error about the number of arguments, and losing a precise type.`,
    `Treating load<User>() as a check of the data.`,
    `Correcting a result with as when a type argument could have checked it.`,
    `Building wrapper functions only to fix type arguments, where an instantiation expression is enough.`
  ],
  bestPractices: [
    `Begin without brackets, and add them when hovering shows a type you do not want.`,
    `Annotate empty containers at the place where they are created.`,
    `Give each function at most one type parameter that has to be written.`,
    `Attach types to values, such as decoders, classes or keys, to make brackets unnecessary.`,
    `Use explicit arguments temporarily to find the source of a confusing error.`,
    `Name specialised versions with an instantiation expression.`,
    `Show calls in the documentation the way they should be written, normally without brackets.`
  ],
  faq: [
    {
      question: `Why does new Map() give me any instead of unknown?`,
      answer: `The declaration in the standard library contains an overload without parameters that returns Map<any, any>. Writing the arguments or annotating the variable avoids this. new Set() without evidence gives Set<unknown>.`
    },
    {
      question: `Does an explicit type argument have an effect on the JavaScript?`,
      answer: `None. The brackets are removed, for calls as well as for instantiation expressions. They affect only the check.`
    },
    {
      question: `Is there a placeholder for "infer this one"?`,
      answer: `Not in TypeScript up to now. In type positions infer exists inside conditional types, but not in calls. Until something like that arrives, splitting the call or attaching the type to a value are the ways to do it.`
    }
  ],
  furtherReading: [
    {
      label: `TypeScript Handbook: Specifying Type Arguments`,
      url: `https://www.typescriptlang.org/docs/handbook/2/functions.html#specifying-type-arguments`
    },
    {
      label: `TypeScript 4.7: Instantiation expressions`,
      url: `https://www.typescriptlang.org/docs/handbook/release-notes/typescript-4-7.html`
    },
    {
      label: `TypeScript Handbook: Generics`,
      url: `https://www.typescriptlang.org/docs/handbook/2/generics.html`
    },
    {
      label: `MDN: Tagged templates`,
      url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Template_literals`
    }
  ],
  related: [
    {
      label: `Type inference with generics`,
      path: `/typescript/v1/generics/typeInferenceWithGenerics`,
      lessonId: `type-inference-with-generics`
    },
    {
      label: `Generic Parameter Defaults`,
      path: `/typescript/v1/advance/genericParameterDefaults`,
      lessonId: `generic-parameter-defaults`
    },
    {
      label: `Generic functions`,
      path: `/typescript/v1/generics/genericFunctions`,
      lessonId: `generic-functions`
    },
    {
      label: `ReturnType <Type>`,
      path: `/typescript/v1/utilityType/returntype`,
      lessonId: `returntype`
    }
  ],
  previous: {
    label: `Aliases Type`,
    path: `/typescript/v1/advance/aliasesType`,
    lessonId: `aliases-type`
  },
  next: {
    label: `Literal Inference Type`,
    path: `/typescript/v1/advance/literalInferenceType`,
    lessonId: `literal-inference-type`
  },
  topics: [
    {
      heading: `1. When the brackets are worth writing`,
      level: `beginner`,
      estimatedWords: 483,
      subtopics: [
        {
          heading: `1.1 When the first value is too narrow`,
          level: `beginner`
        },
        {
          heading: `1.2 A type argument instead of an assertion`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `2. Where type arguments can stand`,
      level: `beginner`,
      estimatedWords: 459,
      subtopics: [
        {
          heading: `2.1 On built-in methods`,
          level: `beginner`
        },
        {
          heading: `2.2 On overloads with different numbers`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `3. All or nothing`,
      level: `intermediate`,
      estimatedWords: 489,
      subtopics: [
        {
          heading: `3.1 Splitting the call in two`,
          level: `intermediate`
        },
        {
          heading: `3.2 Letting a value carry the type`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `4. What an explicit argument changes in the check`,
      level: `intermediate`,
      estimatedWords: 456,
      subtopics: [
        {
          heading: `4.1 Finding the wrong argument with it`,
          level: `intermediate`
        },
        {
          heading: `4.2 Arguments that make no promise`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `5. Instantiation expressions`,
      level: `advanced`,
      estimatedWords: 404,
      subtopics: [
        {
          heading: `5.1 Types from a fixed function`,
          level: `advanced`
        },
        {
          heading: `5.2 Which signatures survive`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `6. Designing APIs that need no brackets`,
      level: `advanced`,
      estimatedWords: 458,
      subtopics: [
        {
          heading: `6.1 Builders that ask only once`,
          level: `advanced`
        },
        {
          heading: `6.2 Reminding callers of a missing argument`,
          level: `advanced`
        }
      ]
    }
  ],
  miniProjectTitle: `A typed request client for an observatory`,
  exerciseCount: 4,
  interviewCount: 4
};
