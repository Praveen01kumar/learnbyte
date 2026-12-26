import { ILessonOutline } from '../../ts-lesson/ts-lesson-outline.interface';

export const lessonPart: ILessonOutline = {
  slug: `functions`,
  course: `TypeScript`,
  module: `Functions`,
  order: 12,
  title: `TypeScript Functions: What the Compiler Checks and How to Pass Them Around`,
  subtitle: `An overview of typed functions as contracts, as values, as callbacks and as building blocks, with pointers to the lessons that go deeper.`,
  introduction: [
    `TypeScript functions are where most of the checking happens. Variables are usually inferred and objects sit still, but a function has two sides that can disagree: the person who wrote it and everybody who calls it. In JavaScript the two meet at runtime. A missing argument becomes undefined, wanders through four more functions, and finally explodes in a place that did nothing wrong.`,
    `A signature settles the matter in one line. It says what goes in and what comes out, and the compiler holds both sides to it. Once functions have types, you can also treat them as ordinary values: store them in tables, pass them around, build new ones from old ones, and still have every call checked.`,
    `This is the overview lesson. Declarations, arrow functions, optional and default parameters, rest parameters and generics each have their own page, so you will only see enough of them here to know when to go there.`
  ],
  summary: [
    `A signature is a contract that is checked at each call and, separately, inside the body.`,
    `The number of arguments is part of the contract, and every path must return what was promised.`,
    `Function types describe functions as values, which makes tables, pipelines and configurable helpers type-safe.`,
    `Callback parameters get their types from the function that receives the callback.`,
    `async functions return a Promise, and the compiler notices a missing await when you use the result.`,
    `Generic functions tie the output type to the input type.`
  ],
  metaTitle: `TypeScript Functions: Contracts, Values and Callbacks`,
  metaDescription: `Understand TypeScript functions as a whole: what is checked at the call and in the body, function types, callbacks, closures and a first look at generics.`,
  keywords: [
    `typescript functions`,
    `typescript function type`,
    `typescript callback type`,
    `functions as values`,
    `higher-order functions typescript`,
    `function signature typescript`,
    `typescript async function`
  ],
  level: `beginner`,
  readTime: 35,
  updated: `2026-12-25`,
  versions: `TypeScript 5.0.4 (strict) · verified on Node.js 20.20.1`,
  prerequisites: [
    `Writing and calling functions in JavaScript, including array methods such as map and filter.`,
    `Basic annotations: string, number, arrays and object types.`,
    `Promises and async functions for the part about callbacks that finish later.`
  ],
  commonMistakes: [
    `Passing the result of a function where the function itself was wanted.`,
    `Typing a callback as Function or with any parameters.`,
    `Forgetting await and working with a Promise as if it were the value.`,
    `Handing a library function with optional parameters straight to map.`,
    `Declaring five positional parameters of the same type.`,
    `Letting a function with several branches return undefined by accident, without a written return type that would expose it.`,
    `Throwing for ordinary outcomes the signature could have shown.`
  ],
  bestPractices: [
    `Annotate all parameters, and add return types to everything you export.`,
    `Ask only for the properties the function reads.`,
    `Use one object parameter from the third or fourth value on, or when neighbours share a type.`,
    `Name function types after their role.`,
    `Return a union with undefined or a reason for failures the caller can handle.`,
    `Keep functions free of hidden changes to their arguments.`,
    `Try an ordinary type before you add a type parameter.`
  ],
  faq: [
    {
      question: `What is the difference between a parameter and an argument?`,
      answer: `A parameter is the name in the function's signature, an argument is the value you pass in a call. Error messages use both words precisely: argument of type X is not assignable to parameter of type Y.`
    },
    {
      question: `Can a TypeScript function return several values?`,
      answer: `It returns one value, which can be an object or a tuple. An object with named properties is easier to read as soon as there are more than two.`
    },
    {
      question: `Does TypeScript support function overloading?`,
      answer: `Yes, at the type level: several signatures in front of one implementation. You will meet it in the lesson on function declarations and in the one on writing good overloads. A union or a generic is often enough.`
    }
  ],
  furtherReading: [
    {
      label: `TypeScript Handbook: More on Functions`,
      url: `https://www.typescriptlang.org/docs/handbook/2/functions.html`
    },
    {
      label: `TypeScript Handbook: Everyday Types`,
      url: `https://www.typescriptlang.org/docs/handbook/2/everyday-types.html`
    },
    {
      label: `TypeScript Handbook: Generics`,
      url: `https://www.typescriptlang.org/docs/handbook/2/generics.html`
    },
    {
      label: `MDN: Functions guide`,
      url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Functions`
    },
    {
      label: `MDN: async function`,
      url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/async_function`
    }
  ],
  related: [
    {
      label: `Typing functions`,
      path: `/typescript/v1/fundamentals/function-types`,
      lessonId: `function-types`
    },
    {
      label: `Function declarations`,
      path: `/typescript/v1/functions/declarations`,
      lessonId: `declarations`
    },
    {
      label: `Arrow functions`,
      path: `/typescript/v1/functions/arrowFunctions`,
      lessonId: `arrow-functions`
    },
    {
      label: `Generic functions`,
      path: `/typescript/v1/generics/genericFunctions`,
      lessonId: `generic-functions`
    }
  ],
  previous: {
    label: `Data types`,
    path: `/typescript/v1/dataTypes`,
    lessonId: `data-types`
  },
  next: {
    label: `Function declarations`,
    path: `/typescript/v1/functions/declarations`,
    lessonId: `declarations`
  },
  topics: [
    {
      heading: `1. What TypeScript checks in a function`,
      level: `beginner`,
      estimatedWords: 536,
      subtopics: [
        {
          heading: `1.1 The number of arguments counts too`,
          level: `beginner`
        },
        {
          heading: `1.2 Every path has to return`,
          level: `beginner`
        }
      ]
    },
    {
      heading: `2. Designing a signature people can read`,
      level: `beginner`,
      estimatedWords: 466,
      subtopics: [
        {
          heading: `2.1 Positions or names`,
          level: `beginner`
        },
        {
          heading: `2.2 Saying that something can fail`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `3. Functions are values, and values have types`,
      level: `beginner`,
      estimatedWords: 517,
      subtopics: [
        {
          heading: `3.1 Naming a function type`,
          level: `beginner`
        },
        {
          heading: `3.2 A table of functions`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `4. Callbacks: handing a function to another function`,
      level: `intermediate`,
      estimatedWords: 516,
      subtopics: [
        {
          heading: `4.1 A callback may ignore parameters`,
          level: `intermediate`
        },
        {
          heading: `4.2 Callbacks and functions that finish later`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `5. Functions that return functions`,
      level: `intermediate`,
      estimatedWords: 467,
      subtopics: [
        {
          heading: `5.1 Combining small functions`,
          level: `intermediate`
        },
        {
          heading: `5.2 State that belongs to a function`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `6. A first look at generic functions`,
      level: `advanced`,
      estimatedWords: 480,
      subtopics: [
        {
          heading: `6.1 Two type parameters and a callback`,
          level: `advanced`
        },
        {
          heading: `6.2 Wrapping any function without losing its type`,
          level: `advanced`
        }
      ]
    }
  ],
  miniProjectTitle: `Ticket pricing engine`,
  exerciseCount: 4,
  interviewCount: 4
};
