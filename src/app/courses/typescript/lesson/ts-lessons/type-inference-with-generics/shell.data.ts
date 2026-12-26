import { ILessonOutline } from '../../ts-lesson/ts-lesson-outline.interface';

export const lessonPart: ILessonOutline = {
  slug: `type-inference-with-generics`,
  course: `TypeScript`,
  module: `Generics`,
  order: 33,
  title: `Type Inference with Generics: How TypeScript Works Out T`,
  subtitle: `Follow the compiler while it collects candidates, picks a winner and types your callbacks, so that a surprising T stops being a mystery.`,
  introduction: [
    `Type inference with generics is the part of TypeScript you use a hundred times a day without noticing. You call map, a promise helper or a state function, leave out the angle brackets, and the right types appear. Then one day the result is unknown, or a typo in a string is accepted without complaint, and you have no idea where to look.`,
    `The compiler does not guess. It runs a fixed procedure over the arguments of a call, collects evidence for every type parameter, and picks a type from what it found. If you know the steps, you can predict the result, and you can write signatures that lead the procedure where you want it.`,
    `Everything here is about calls to generic functions. How variables and return types are inferred in ordinary code is covered in the lesson on type inference in general.`
  ],
  summary: [
    `Inference compares parameter and argument types and collects a candidate at every spot where T occurs.`,
    `One candidate that covers the others wins, contradictions lead to an error and not to a union.`,
    `Literals survive if T stands alone in the return type or has a primitive constraint.`,
    `The expected type helps where arguments are silent and only reaches the outermost call.`,
    `Callbacks with untyped parameters are examined last, from left to right, and T is fixed as soon as one of them needs it.`,
    `T & {}, a bounded second parameter or a deferred conditional type keep an argument out of inference.`,
    `Without evidence you get the default, the constraint or unknown.`
  ],
  metaTitle: `Type Inference with Generics: How TypeScript Finds T`,
  metaDescription: `See how TypeScript infers type parameters: candidates, literal widening, return types, callback order, blocking inference and debugging a surprising T.`,
  keywords: [
    `type inference with generics`,
    `typescript infer type parameter`,
    `inference candidates`,
    `contextual typing generics`,
    `noinfer pattern`,
    `literal widening generics`,
    `inferred as unknown`
  ],
  level: `advanced`,
  readTime: 37,
  updated: `2026-12-25`,
  versions: `TypeScript 5.0.4 (strict) · verified on Node.js 20.20.1 · improved inference inside object literals needs 4.7+`,
  prerequisites: [
    `Writing and calling generic functions with constraints.`,
    `Literal types and the way let and const infer them.`,
    `Callbacks whose parameters are typed by their context.`
  ],
  commonMistakes: [
    `Writing as after a call when the inferred type is off, instead of asking which evidence led to it.`,
    `Placing the callback that consumes a type before the one that produces it.`,
    `Expecting contradictory arguments to be merged into a union.`,
    `Using an empty array as starting value without a type.`,
    `Losing literal types because the type parameter has no primitive constraint.`,
    `Sharing T between a list and a default value and believing that typos will be caught.`,
    `Moving part of an expression to a variable without an annotation, which cuts it off from the expected type.`
  ],
  bestPractices: [
    `Order parameters so that data comes first, then producers, then consumers.`,
    `Constrain with string or number if the exact literal is meaningful for the result.`,
    `Decide for every type parameter which argument is the source of truth, and protect the others.`,
    `Annotate the target rather than the call if the arguments offer no evidence.`,
    `Look at the inferred signature in the editor before changing anything.`,
    `Write a call that has to fail for every guarantee your signature is supposed to give.`
  ],
  faq: [
    {
      question: `Is it better to write type arguments explicitly?`,
      answer: `Not in general. Inferred arguments follow your data when it changes, written ones have to be maintained. Write them when there is no evidence, or temporarily to find out where an error comes from.`
    },
    {
      question: `Why is my T inferred as unknown although I pass a callback?`,
      answer: `Probably the parameter type of the callback is needed before anything has determined T. Put the argument that produces the value first, annotate the callback's parameter, or supply the type argument.`
    },
    {
      question: `Does TypeScript infer some type arguments if I write the others?`,
      answer: `No. In a call you either write all arguments that have no default or none. The missing ones are filled with their defaults and not inferred. The lesson on specifying type arguments shows how to work around it.`
    }
  ],
  furtherReading: [
    {
      label: `TypeScript Handbook: Type Inference`,
      url: `https://www.typescriptlang.org/docs/handbook/type-inference.html`
    },
    {
      label: `TypeScript Handbook: More on Functions`,
      url: `https://www.typescriptlang.org/docs/handbook/2/functions.html`
    },
    {
      label: `TypeScript 4.7: Improved function inference in objects and methods`,
      url: `https://www.typescriptlang.org/docs/handbook/release-notes/typescript-4-7.html`
    },
    {
      label: `TypeScript 5.4: The NoInfer utility type`,
      url: `https://www.typescriptlang.org/docs/handbook/release-notes/typescript-5-4.html`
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
      label: `Specifying Type Arguments`,
      path: `/typescript/v1/advance/specifyingTypeArguments`,
      lessonId: `specifying-type-arguments`
    },
    {
      label: `Contextual typing`,
      path: `/typescript/v1/typeInference/contextualTyping`,
      lessonId: `contextual-typing`
    }
  ],
  previous: {
    label: `Generic constraints`,
    path: `/typescript/v1/generics/genericConstraints`,
    lessonId: `generic-constraints`
  },
  next: {
    label: `Generic utilities`,
    path: `/typescript/v1/generics/genericUtilities`,
    lessonId: `generic-utilities`
  },
  topics: [
    {
      heading: `1. Matching arguments with parameters`,
      level: `beginner`,
      estimatedWords: 523,
      subtopics: [
        {
          heading: `1.1 Places where a T can be found`,
          level: `beginner`
        },
        {
          heading: `1.2 When there is no evidence`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `2. From several candidates to one type`,
      level: `intermediate`,
      estimatedWords: 541,
      subtopics: [
        {
          heading: `2.1 Literals: kept or widened`,
          level: `intermediate`
        },
        {
          heading: `2.2 Unions of literals from a list`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `3. Evidence from the expected type`,
      level: `intermediate`,
      estimatedWords: 482,
      subtopics: [
        {
          heading: `3.1 Why chaining breaks the connection`,
          level: `intermediate`
        },
        {
          heading: `3.2 Return position in your own functions`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `4. The order in which callbacks are typed`,
      level: `advanced`,
      estimatedWords: 493,
      subtopics: [
        {
          heading: `4.1 Functions inside an object literal`,
          level: `intermediate`
        },
        {
          heading: `4.2 Starting values that are too narrow`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `5. Keeping an argument out of inference`,
      level: `advanced`,
      estimatedWords: 459,
      subtopics: [
        {
          heading: `5.1 A second parameter with a bound`,
          level: `advanced`
        },
        {
          heading: `5.2 A conditional type as a shield`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `6. Inference in the opposite direction`,
      level: `advanced`,
      estimatedWords: 511,
      subtopics: [
        {
          heading: `6.1 Reading a type back through a mapping`,
          level: `advanced`
        },
        {
          heading: `6.2 A routine for debugging a wrong T`,
          level: `advanced`
        }
      ]
    }
  ],
  miniProjectTitle: `A small form builder that infers its result`,
  exerciseCount: 4,
  interviewCount: 4
};
