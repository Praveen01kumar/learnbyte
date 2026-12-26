import { ILessonOutline } from '../../ts-lesson/ts-lesson-outline.interface';

export const lessonPart: ILessonOutline = {
  slug: `function-types`,
  course: `TypeScript`,
  module: `Module 1: Fundamentals`,
  order: 6,
  title: `Typing Functions in TypeScript: Parameters, Return Types, Overloads and Callbacks`,
  subtitle: `Learn how TypeScript checks what goes into a function and what comes out, from a one-line tax helper to overloads, generics, async code and the this parameter.`,
  introduction: [
    `Typing functions in TypeScript is where the type system starts to earn its keep. Nearly every bug you will ship crosses a function boundary: an invoice total computed with the wrong rate, a callback fired with its arguments swapped, a promise that nobody awaited. If you describe the boundary once, with parameter types and a return type, the compiler checks every call site for you and keeps checking after the next refactor.`,
    `We start with the plain stuff: annotating parameters, deciding when to write a return type and when to let inference do it, and what the emitted JavaScript looks like. Then optional, default and rest parameters, function types and call signatures, overloads, generics with async code, and finally the corners that interviewers love: the this parameter, type predicates, assertion signatures, recursion limits and callable objects.`,
    `All snippets in this lesson were compiled with TypeScript 5.0.4 under strict and run on Node.js 20. The error messages you see are copied from the compiler, not paraphrased. A few things arrived in later releases (NoInfer in 5.4, inferred type predicates in 5.5); those are tagged as course-only so you do not paste them into a project that is still on an older compiler.`
  ],
  summary: [
    `Annotate every parameter and, for public functions, the return type. Parameters are the half the compiler cannot guess; under strict an unannotated one is TS7006.`,
    `Call sites are checked for argument count (TS2554) and argument types (TS2345). Optional parameters carry undefined inside the body, and defaults only fire for undefined.`,
    `Rest parameters are real, typed arrays. Spreading into fixed parameters needs a tuple, otherwise TS2556.`,
    `A function type compares parameters contravariantly and return types covariantly. Fewer parameters are always fine, and void callbacks may return anything, but method syntax stays bivariant.`,
    `Overloads publish several call shapes over one hidden implementation. Put the most specific signature first, keep the list short, and prefer a union or a generic when the result type does not change.`,
    `Generics keep input and output types linked, async functions return Promise<T>, and Awaited unwraps it. Const type parameters (5.0) preserve literal arguments.`,
    `this parameters, type predicates and assertion signatures describe things the compiler cannot see, so each of them is a promise you must keep.`,
    `Recursion needs a return annotation, and functions with properties are best described with an interface plus Object.assign.`
  ],
  metaTitle: `TypeScript Function Types: Parameters, Overloads, Generics`,
  metaDescription: `Typing functions in TypeScript: parameter and return types, optional and rest parameters, overloads, generics, async, this and type guards, with tested code.`,
  keywords: [
    `typing functions in typescript`,
    `typescript function types`,
    `typescript optional parameters`,
    `typescript default parameters`,
    `typescript rest parameters`,
    `typescript function overloads`,
    `typescript generic functions`,
    `typescript this parameter`,
    `typescript type predicates`,
    `strictFunctionTypes`
  ],
  level: `beginner`,
  readTime: 75,
  updated: `2026-12-15`,
  versions: `TypeScript 5.0.4 (strict) · verified on Node.js 20.20.1 · const type parameters need 5.0`,
  prerequisites: [
    `Annotations and inference: you know what a type annotation is and when the compiler infers one.`,
    `Primitive types, arrays and tuples, because parameter lists and rest parameters are built from them.`,
    `any, unknown, never and void, the previous lesson, since void and never appear in return types here.`,
    `Plain JavaScript functions: arrow functions, closures, this and async/await.`
  ],
  commonMistakes: [
    `Leaving parameters unannotated and silencing TS7006 with any. The function then accepts anything and the call-site checks vanish.`,
    `Putting a required parameter after an optional one (TS1016), or using || instead of ?? so that 0 and an empty string get replaced by the fallback.`,
    `Using the Function type for callbacks. The result is any and every argument is accepted, so write the actual signature.`,
    `Expecting a method passed as a callback to keep its this. Use an arrow wrapper, bind, or declare a this parameter so the compiler warns you.`,
    `Ordering overloads from broad to narrow. The first matching signature wins, so the specific one is never reached and its more precise return type is lost.`,
    `Adding overloads where a union parameter or a generic does the same job. Each extra signature makes errors longer and the function harder to maintain.`,
    `Annotating an async function with the plain value type (TS1064) instead of Promise<T>.`,
    `Letting a recursive function infer its own return type. Without an annotation the compiler falls back to any and reports TS7023.`,
    `Writing type predicates that are only sometimes true for the narrowed type. The else branch then narrows to the wrong thing, often never.`,
    `Running with strict switched off, which also switches off strictFunctionTypes, strictBindCallApply and noImplicitThis, and hides most of the errors in this lesson.`
  ],
  bestPractices: [
    `Turn on strict and add noImplicitReturns. They cost nothing and catch whole classes of bugs listed in this lesson.`,
    `Annotate parameters always, and annotate return types on exported functions, functions with several return paths, and anything recursive.`,
    `Give callback shapes a type alias so call sites read well and the signature lives in one place.`,
    `Use an options object once a function has more than three parameters, and give the whole argument a default of an empty object.`,
    `Prefer ?? and default parameters over || when providing fallbacks for optional values.`,
    `Declare callback properties with property syntax, not method syntax, so strictFunctionTypes applies to them.`,
    `Order overloads from most specific to least specific, document each signature with JSDoc, and keep the list to a handful.`,
    `Let generics carry the relationship between input and output instead of reaching for any, and constrain them with extends only as far as the body needs.`,
    `Keep type predicates and assertion functions tiny, test them, and place them beside the types they guard.`,
    `Derive types from real functions with typeof, Parameters, ReturnType and Awaited so signatures cannot drift apart.`
  ],
  faq: [
    {
      question: `Why does TypeScript say Expected 2 arguments, but got 1?`,
      answer: `The function has two required parameters and the call supplied only one. JavaScript would pass undefined for the missing one, but TypeScript treats this as an error (TS2554). Either pass the missing argument, or mark the parameter optional with a question mark, or give it a default value if the function can work without it.`
    },
    {
      question: `Should I always write the return type of a function?`,
      answer: `Not for tiny local callbacks, where inference reads fine. Do write it for exported functions, for functions with several return statements, and for recursive functions. An explicit return type is a contract that the compiler checks at every return, and it also keeps generated declaration files small and readable.`
    },
    {
      question: `What is the difference between an optional parameter and a parameter with a default value?`,
      answer: `An optional parameter, written with a question mark, has the type T | undefined inside the function and you have to handle the missing case yourself. A default parameter supplies the fallback in the signature, so the body sees a plain T. Both let callers omit the argument, and in both cases only undefined triggers the fallback.`
    },
    {
      question: `When should I use function overloads instead of a union type?`,
      answer: `Use overloads when the return type depends on which shape of argument the caller passes, such as string in and string out, array in and array out. If the return type is the same for every shape, a union parameter is simpler and also accepts a caller that holds a union value. A generic is the third choice when the output type is just the input type.`
    }
  ],
  furtherReading: [
    {
      label: `TypeScript Handbook: More on Functions`,
      url: `https://www.typescriptlang.org/docs/handbook/2/functions.html`
    },
    {
      label: `TypeScript Handbook: Generics`,
      url: `https://www.typescriptlang.org/docs/handbook/2/generics.html`
    },
    {
      label: `TypeScript Handbook: Narrowing (type predicates)`,
      url: `https://www.typescriptlang.org/docs/handbook/2/narrowing.html`
    },
    {
      label: `TypeScript Handbook: Utility Types`,
      url: `https://www.typescriptlang.org/docs/handbook/utility-types.html`
    },
    {
      label: `TSConfig reference: strictFunctionTypes`,
      url: `https://www.typescriptlang.org/tsconfig#strictFunctionTypes`
    },
    {
      label: `TSConfig reference: noImplicitReturns`,
      url: `https://www.typescriptlang.org/tsconfig#noImplicitReturns`
    },
    {
      label: `TypeScript 5.0 release notes (const type parameters)`,
      url: `https://www.typescriptlang.org/docs/handbook/release-notes/typescript-5-0.html`
    },
    {
      label: `MDN: Functions`,
      url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Functions`
    },
    {
      label: `MDN: Rest parameters`,
      url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Functions/rest_parameters`
    },
    {
      label: `MDN: async function`,
      url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/async_function`
    }
  ],
  related: [
    {
      label: `Annotations and inference`,
      path: `/typescript/v1/fundamentals/annotations-and-inference`
    },
    {
      label: `Arrays and tuples`,
      path: `/typescript/v1/fundamentals/arrays-and-tuples`
    },
    {
      label: `Optional and readonly`,
      path: `/typescript/v1/fundamentals/optional-and-readonly`
    }
  ],
  previous: {
    label: `any, unknown, never and void`,
    path: `/typescript/v1/fundamentals/any-unknown-never-void`
  },
  next: {
    label: `Object types`,
    path: `/typescript/v1/fundamentals/object-types`
  },
  topics: [
    {
      heading: `1. Typing parameters and return values`,
      level: `beginner`,
      estimatedWords: 1512,
      subtopics: [
        {
          heading: `1.1 Function declarations, expressions and arrow functions`,
          level: `beginner`
        },
        {
          heading: `1.2 Parameter annotations and the implicit any error`,
          level: `beginner`
        },
        {
          heading: `1.3 Return types: inference versus annotation`,
          level: `beginner`
        },
        {
          heading: `1.4 void, early returns and noImplicitReturns`,
          level: `beginner`
        }
      ]
    },
    {
      heading: `2. Optional, default and rest parameters`,
      level: `beginner`,
      estimatedWords: 1429,
      subtopics: [
        {
          heading: `2.1 Optional parameters with the question mark`,
          level: `beginner`
        },
        {
          heading: `2.2 Default parameters`,
          level: `beginner`
        },
        {
          heading: `2.3 Destructured object parameters and the options object pattern`,
          level: `intermediate`
        },
        {
          heading: `2.4 Rest parameters, spread arguments and the arguments object`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `3. Function types and call signatures`,
      level: `intermediate`,
      estimatedWords: 1558,
      subtopics: [
        {
          heading: `3.1 Function type expressions and type aliases`,
          level: `intermediate`
        },
        {
          heading: `3.2 Call signatures, construct signatures and typeof`,
          level: `intermediate`
        },
        {
          heading: `3.3 Assignability, contravariance and strictFunctionTypes`,
          level: `advanced`
        },
        {
          heading: `3.4 Callbacks that return void, and the Function type`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `4. Function overloads`,
      level: `intermediate`,
      estimatedWords: 1475,
      subtopics: [
        {
          heading: `4.1 Overload signatures and the hidden implementation`,
          level: `intermediate`
        },
        {
          heading: `4.2 Order matters: how overload resolution picks a signature`,
          level: `intermediate`
        },
        {
          heading: `4.3 The compatible implementation rule (TS2394)`,
          level: `advanced`
        },
        {
          heading: `4.4 When a union or a generic beats overloads`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `5. Generics, higher-order functions and async functions`,
      level: `intermediate`,
      estimatedWords: 1581,
      subtopics: [
        {
          heading: `5.1 Type parameters, inference and constraints`,
          level: `intermediate`
        },
        {
          heading: `5.2 Functions that return functions, Parameters and ReturnType`,
          level: `intermediate`
        },
        {
          heading: `5.3 Async functions, Promise<T>, Awaited and a retry helper`,
          level: `advanced`
        },
        {
          heading: `5.4 Const type parameters, generators and NoInfer`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `6. Advanced function typing: this, type guards, recursion and callable objects`,
      level: `advanced`,
      estimatedWords: 1737,
      subtopics: [
        {
          heading: `6.1 this parameters and noImplicitThis`,
          level: `advanced`
        },
        {
          heading: `6.2 Type predicates and assertion signatures`,
          level: `advanced`
        },
        {
          heading: `6.3 Closures and callable objects`,
          level: `intermediate`
        },
        {
          heading: `6.4 bind, call, apply and readonly tuples as parameter lists`,
          level: `advanced`
        }
      ]
    }
  ],
  miniProjectTitle: `Mini-project: an invoice engine with retry and a total hook`,
  exerciseCount: 5,
  interviewCount: 4
};
