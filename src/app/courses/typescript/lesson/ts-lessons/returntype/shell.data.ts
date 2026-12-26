import { ILessonOutline } from '../../ts-lesson/ts-lesson-outline.interface';

export const lessonPart: ILessonOutline = {
  slug: `returntype`,
  course: `TypeScript`,
  module: `Utility Type`,
  order: 90,
  title: `ReturnType<Type> in TypeScript: Let Functions Define Your Types`,
  subtitle: `Name what a function gives back without writing it twice, handle promises, overloads and generics, and learn when a handwritten type is the better choice.`,
  introduction: [
    `You have a function that builds an auction summary: highest bid, number of bidders, minutes left. Another function should print that summary, and it needs a type for its parameter. You could write an interface with the three fields. Next week the summary gets a fourth, and you edit two places, or forget one. ReturnType in TypeScript saves you the second place. It takes the type of a function and gives you the type of what the function returns.`,
    `ReturnType<typeof buildSummary> reads almost like a sentence: the return type of that function there. The function stays the single source, and every type derived from it moves along when it changes.`,
    `That convenience has limits you should know before you spread it over a codebase. Async functions hand you a promise. Overloaded functions show one face only. Generic functions lose their type parameters. And sometimes, tying your types to the body of a function is the wrong decision altogether. All of that is covered here with code you can run.`
  ],
  summary: [
    `ReturnType<typeof fn> names what fn returns, inferred or annotated, and follows every change.`,
    `Function types and method types are used directly, functions that exist as values need typeof.`,
    `Async results need Awaited around it, arrays an additional [number] for the element.`,
    `Overloads yield the last signature, generics their constraint or unknown unless you supply the type argument.`,
    `Inside generic code the type stays unresolved, so wrappers are easier with separate parameters for arguments and result.`,
    `Derived types suit internal code. Contracts deserve a type written on purpose.`
  ],
  metaTitle: `TypeScript ReturnType: Derive Types From Functions`,
  metaDescription: `Learn how TypeScript ReturnType works, why typeof is needed, how to unwrap async results with Awaited, and what happens with overloads and generic functions.`,
  keywords: [
    `typescript returntype`,
    `returntype typeof function`,
    `awaited returntype`,
    `infer return type`,
    `utility types`,
    `typescript overloads`,
    `generic function return type`,
    `derive types from functions`
  ],
  level: `intermediate`,
  readTime: 37,
  updated: `2026-12-25`,
  versions: `TypeScript 5.0.4 (strict) · verified on Node.js 20.20.1 · Awaited needs 4.5+, instantiation expressions such as typeof fn<string> need 4.7+`,
  prerequisites: [
    `Function types and type aliases.`,
    `What TypeScript infers for a function without a return annotation.`,
    `Promises and async functions, for the part about Awaited.`
  ],
  commonMistakes: [
    `Leaving out typeof for a function that is a value.`,
    `Forgetting Awaited for async functions.`,
    `Expecting all overloads, or a useful type for an uninstantiated generic function.`,
    `Deriving from a factory that returns empty arrays and undefined fields without annotations.`,
    `Letting a function depend on its own return type and running into a circularity error.`,
    `Publishing derived types from a library and freezing internal details by accident.`,
    `Assuming a derived type makes unvalidated JSON trustworthy.`
  ],
  bestPractices: [
    `Give the derived type a name directly below the function.`,
    `Annotate inside the factory where inference has too little to go on.`,
    `Write interfaces for contracts and derive types for internal plumbing.`,
    `Use type parameters for arguments and result in wrappers, and keep ReturnType for lookups by key.`,
    `Define a Loaded alias if your project has many async loaders.`,
    `Check the hover once for overloaded, generic and third-party functions.`
  ],
  faq: [
    {
      question: `Can I use ReturnType with a class?`,
      answer: `Not with the class itself, since a class is called with new and has no call signature. Use InstanceType<typeof MyClass> for the instance type, and ReturnType<MyClass["method"]> for the result of a method.`
    },
    {
      question: `Does ReturnType run my function?`,
      answer: `No. It works on types during compilation and vanishes from the output. The function does not even need an implementation, a declared signature is enough.`
    },
    {
      question: `Why do I get any?`,
      answer: `Either the function returns any, for example because it passes on the result of JSON.parse, or the argument of ReturnType was already any. Fix the function with an annotation and the derived type improves with it.`
    }
  ],
  furtherReading: [
    {
      label: `TypeScript Handbook: ReturnType`,
      url: `https://www.typescriptlang.org/docs/handbook/utility-types.html#returntypetype`
    },
    {
      label: `TypeScript Handbook: Awaited`,
      url: `https://www.typescriptlang.org/docs/handbook/utility-types.html#awaitedtype`
    },
    {
      label: `TypeScript Handbook: Typeof Type Operator`,
      url: `https://www.typescriptlang.org/docs/handbook/2/typeof-types.html`
    },
    {
      label: `TypeScript Handbook: Inferring Within Conditional Types`,
      url: `https://www.typescriptlang.org/docs/handbook/2/conditional-types.html#inferring-within-conditional-types`
    },
    {
      label: `TypeScript 4.7 release notes: Instantiation Expressions`,
      url: `https://www.typescriptlang.org/docs/handbook/release-notes/typescript-4-7.html#instantiation-expressions`
    }
  ],
  related: [
    {
      label: `ConstructorParameters<Type>`,
      path: `/typescript/v1/utilityType/constructorParametersType`,
      lessonId: `constructor-parameters-type`
    },
    {
      label: `Awaited<Type>`,
      path: `/typescript/v1/utilityType/awaitedType`,
      lessonId: `awaited-type`
    },
    {
      label: `Infer type`,
      path: `/typescript/v1/advancedTypes/inferType`,
      lessonId: `infer-type`
    },
    {
      label: `Typeof`,
      path: `/typescript/v1/advancedTypes/typeof`,
      lessonId: `typeof`
    }
  ],
  previous: {
    label: `ConstructorParameters<Type>`,
    path: `/typescript/v1/utilityType/constructorParametersType`,
    lessonId: `constructor-parameters-type`
  },
  next: {
    label: `Creating Types from Utility Type`,
    path: `/typescript/v1/utilityType/creatingTypes`,
    lessonId: `creating-types`
  },
  topics: [
    {
      heading: `1. Getting a type out of a function`,
      level: `beginner`,
      estimatedWords: 513,
      subtopics: [
        {
          heading: `1.1 typeof bridges values and types`,
          level: `beginner`
        },
        {
          heading: `1.2 What functions without a result give you`,
          level: `beginner`
        }
      ]
    },
    {
      heading: `2. One source for the shape of your data`,
      level: `beginner`,
      estimatedWords: 477,
      subtopics: [
        {
          heading: `2.1 Functions stored in an object`,
          level: `intermediate`
        },
        {
          heading: `2.2 Methods of classes and interfaces`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `3. Async functions and other wrappers`,
      level: `intermediate`,
      estimatedWords: 471,
      subtopics: [
        {
          heading: `3.1 An alias for the whole combination`,
          level: `intermediate`
        },
        {
          heading: `3.2 Generators, tuples and curried functions`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `4. Overloads and generic functions`,
      level: `intermediate`,
      estimatedWords: 460,
      subtopics: [
        {
          heading: `4.1 Fixing the type argument first`,
          level: `intermediate`
        },
        {
          heading: `4.2 A union of results from several creators`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `5. ReturnType inside generic wrappers`,
      level: `advanced`,
      estimatedWords: 535,
      subtopics: [
        {
          heading: `5.1 A cache keyed by argument`,
          level: `advanced`
        },
        {
          heading: `5.2 A container of factories`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `6. How it works and when to avoid it`,
      level: `advanced`,
      estimatedWords: 541,
      subtopics: [
        {
          heading: `6.1 When ReturnType refers to itself`,
          level: `advanced`
        },
        {
          heading: `6.2 Checking the derived type in a test`,
          level: `advanced`
        }
      ]
    }
  ],
  miniProjectTitle: `Report pipeline for a bike repair shop`,
  exerciseCount: 4,
  interviewCount: 5
};
