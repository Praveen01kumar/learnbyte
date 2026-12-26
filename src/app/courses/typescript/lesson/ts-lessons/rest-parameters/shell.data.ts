import { ILessonOutline } from '../../ts-lesson/ts-lesson-outline.interface';

export const lessonPart: ILessonOutline = {
  slug: `rest-parameters`,
  course: `TypeScript`,
  module: `Functions`,
  order: 16,
  title: `TypeScript Rest Parameters: Typed Argument Lists, Spread and Tuples`,
  subtitle: `Accept any number of arguments without losing their types, from a simple list of numbers to signatures built from tuples and generics.`,
  introduction: [
    `Rest parameters let a TypeScript function take as many arguments as the caller wants to give. You know such functions already. console.log accepts one value or twelve, Math.max compares any number of numbers, and push adds as many elements as you list. In your own code the need shows up in helpers for logging, joining, validating and wrapping other functions.`,
    `JavaScript developers used to reach for the arguments object, which has no types and is not even an array. A rest parameter collects the remaining arguments into a real array, and TypeScript knows the type of its elements. So the caller gets a check on every single argument, and you get map and reduce on the inside.`,
    `There is more in it than a convenient list. A rest parameter can be typed with a tuple, and then it describes a complete argument list, position by position. That is the basis for wrappers, event emitters and typed bind functions. You will build up to those step by step.`
  ],
  summary: [
    `A rest parameter collects the remaining arguments into a typed array that may be empty but is never undefined.`,
    `It comes last, once, without a question mark and without a default.`,
    `Spread does the reverse, and it needs a rest parameter or a tuple type at the receiving end.`,
    `A tuple as rest type describes an entire argument list, including optional positions and alternatives.`,
    `A generic rest parameter remembers the list it was given, which makes typed wrappers and event emitters possible.`,
    `Number of arguments and huge arrays are the two spots where the types do not protect you.`
  ],
  metaTitle: `TypeScript Rest Parameters, Spread and Tuple Types`,
  metaDescription: `Learn TypeScript rest parameters: typing ...args, spread arguments and TS2556, tuple rest types, variadic generics, and when a plain array is the better choice.`,
  keywords: [
    `typescript rest parameters`,
    `typescript spread arguments`,
    `TS2556`,
    `variadic functions typescript`,
    `tuple rest parameter`,
    `generic rest parameters`,
    `arguments object vs rest`
  ],
  level: `beginner`,
  readTime: 30,
  updated: `2026-12-25`,
  versions: `TypeScript 5.0.4 (strict) · verified on Node.js 20.20.1 · labelled and variadic tuples need 4.0+, middle rest elements 4.2+, narrowing destructured rest tuples 4.6+`,
  prerequisites: [
    `Typing required, optional and default parameters.`,
    `Arrays, and roughly what a tuple type is.`,
    `For the last two topics: having seen a generic function before.`
  ],
  commonMistakes: [
    `Typing the rest parameter with the element type instead of an array type.`,
    `Leaving out the parentheses in (string | number)[].`,
    `Passing an array without the dots to a function with a rest parameter.`,
    `Spreading an ordinary array into a function with fixed parameters.`,
    `Forgetting the case of zero arguments, for example with Math.max or a reduce without an initial value.`,
    `Spreading arrays with hundreds of thousands of elements into a call.`,
    `Using any[] in generic wrappers and thereby switching off the checks.`
  ],
  bestPractices: [
    `Use rest parameters when callers write the values out, and an array parameter when they already have a list.`,
    `Put required parameters first, and use one of them to demand at least one value.`,
    `Declare the rest array as readonly if the function only reads it.`,
    `Name the positions in tuple types, since the labels show up as parameter names.`,
    `Keep argument lists for events or commands in one interface and look them up by name.`,
    `Use Args extends unknown[] for wrappers, so that the original signature is preserved.`,
    `Return undefined or a clear message for the empty case instead of -Infinity or NaN.`
  ],
  faq: [
    {
      question: `Can a function have two rest parameters?`,
      answer: `No. There can be only one, and it must be the last one. If you need two lists, take two arrays or an object with two properties.`
    },
    {
      question: `Can a rest parameter have a default value?`,
      answer: `No, that is a compiler error. An omitted rest parameter is an empty array. If you want a fallback, check the length in the body.`
    },
    {
      question: `Is a rest parameter the same as an array parameter?`,
      answer: `Inside the function yes, for the caller no. sum(1, 2, 3) fits a rest parameter, sum([1, 2, 3]) an array parameter. You convert between them with the spread syntax.`
    }
  ],
  furtherReading: [
    {
      label: `TypeScript Handbook: Rest Parameters and Arguments`,
      url: `https://www.typescriptlang.org/docs/handbook/2/functions.html#rest-parameters-and-arguments`
    },
    {
      label: `TypeScript 4.0 release notes: Variadic Tuple Types`,
      url: `https://www.typescriptlang.org/docs/handbook/release-notes/typescript-4-0.html`
    },
    {
      label: `TypeScript 5.0 release notes: const Type Parameters`,
      url: `https://www.typescriptlang.org/docs/handbook/release-notes/typescript-5-0.html`
    },
    {
      label: `MDN: Rest parameters`,
      url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Functions/rest_parameters`
    },
    {
      label: `MDN: Spread syntax`,
      url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Spread_syntax`
    }
  ],
  related: [
    {
      label: `Optional and default parameters`,
      path: `/typescript/v1/functions/parameters`,
      lessonId: `parameters`
    },
    {
      label: `Tuple types`,
      path: `/typescript/v1/advancedTypes/tupleTypes`,
      lessonId: `tuple-types`
    },
    {
      label: `Generic functions`,
      path: `/typescript/v1/generics/genericFunctions`,
      lessonId: `generic-functions`
    },
    {
      label: `ConstructorParameters<Type>`,
      path: `/typescript/v1/utilityType/constructorParametersType`,
      lessonId: `constructor-parameters-type`
    }
  ],
  previous: {
    label: `Optional and default parameters`,
    path: `/typescript/v1/functions/parameters`,
    lessonId: `parameters`
  },
  next: {
    label: `toFixed() Function`,
    path: `/typescript/v1/functions/tofixedFunction`,
    lessonId: `tofixed-function`
  },
  topics: [
    {
      heading: `1. Rest parameter or array parameter`,
      level: `beginner`,
      estimatedWords: 475,
      subtopics: [
        {
          heading: `1.1 Requiring at least one argument`,
          level: `beginner`
        },
        {
          heading: `1.2 readonly rest parameters`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `2. Spreading an array into a call`,
      level: `intermediate`,
      estimatedWords: 461,
      subtopics: [
        {
          heading: `2.1 Mixing spread and single values`,
          level: `beginner`
        },
        {
          heading: `2.2 The empty list problem with Math.max`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `3. Rest parameters typed with a tuple`,
      level: `intermediate`,
      estimatedWords: 518,
      subtopics: [
        {
          heading: `3.1 Several shapes in one signature`,
          level: `intermediate`
        },
        {
          heading: `3.2 A fixed argument at the end`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `4. Generic rest parameters`,
      level: `advanced`,
      estimatedWords: 486,
      subtopics: [
        {
          heading: `4.1 Filling in arguments early`,
          level: `advanced`
        },
        {
          heading: `4.2 A typed event emitter`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `5. Function types, compatibility and emitted code`,
      level: `advanced`,
      estimatedWords: 505,
      subtopics: [
        {
          heading: `5.1 Rest parameters in methods and overrides`,
          level: `intermediate`
        },
        {
          heading: `5.2 Keeping the literal values`,
          level: `advanced`
        }
      ]
    }
  ],
  miniProjectTitle: `Message bus for a stage crew`,
  exerciseCount: 4,
  interviewCount: 4
};
