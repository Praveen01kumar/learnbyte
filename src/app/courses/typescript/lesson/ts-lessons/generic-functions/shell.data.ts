import { ILessonOutline } from '../../ts-lesson/ts-lesson-outline.interface';

export const lessonPart: ILessonOutline = {
  slug: `generic-functions`,
  course: `TypeScript`,
  module: `Generics`,
  order: 30,
  title: `Generic Functions in TypeScript: Signatures, Callbacks, Wrappers and Async Helpers`,
  subtitle: `Write helpers that keep every type intact, from a two-line array function to wrappers that preserve the signature of what they wrap.`,
  introduction: [
    `Generic functions in TypeScript are where most people get real value out of type parameters. Every codebase has a folder of small helpers: split a list, retry a request, time a call, combine two arrays. Without generics those helpers either work for one type or return something vague that you have to cast back at the call site.`,
    `A well-typed helper disappears. You call it, the result has the right type, and you never think about its signature again. Getting there takes some practice with the details: where the brackets go in an arrow function, how a callback passes its type on, what the compiler lets you return.`,
    `The lesson works through those details with helpers for a festival office, a kitchen, a weather station and a few others. Each is small enough to paste into a project.`
  ],
  summary: [
    `The brackets always stand directly in front of the parameter list, in every form of function.`,
    `Sharing a type parameter demands agreement, separate parameters allow difference.`,
    `Callbacks receive known types through their parameters and contribute new ones through their return value.`,
    `Async helpers take a function that starts the work and return Promise<T>.`,
    `In the body, only a value that came in as T counts as T, and spreading keeps its members.`,
    `Args extends unknown[] together with Result copies any signature, and variadic tuples split one.`
  ],
  metaTitle: `Generic Functions in TypeScript with Practical Examples`,
  metaDescription: `Write generic functions in TypeScript: syntax for every function form, linked parameters, typed callbacks, async retries, wrappers and function pipelines.`,
  keywords: [
    `generic functions typescript`,
    `generic arrow function`,
    `typescript generic callback`,
    `generic async function`,
    `higher order functions typescript`,
    `generic function type`,
    `variadic tuple types`
  ],
  level: `intermediate`,
  readTime: 38,
  updated: `2026-12-25`,
  versions: `TypeScript 5.0.4 (strict) · verified on Node.js 20.20.1 · variadic tuple types need 4.0+`,
  prerequisites: [
    `The idea of a type parameter, covered in the Generics lesson.`,
    `Typed callbacks and function type expressions.`,
    `Promises and async/await for the later topics.`
  ],
  commonMistakes: [
    `Writing the brackets in the wrong place, or forgetting them and getting "Cannot find name".`,
    `Using a plain Item[] parameter in a function that only reads, which locks out readonly arrays.`,
    `Declaring the running value of a fold with the element type although it is something else.`,
    `Passing a started promise where a function that starts one is needed.`,
    `Fixing return errors with as T without asking which members would be missing.`,
    `Typing wrapped functions with Function or any[] and losing the signature.`,
    `Inferring a tuple as an array of a union because the return type was left out.`
  ],
  bestPractices: [
    `Put the data first and the callback last, so a call reads in the order things happen.`,
    `Write explicit return types on exported generic functions.`,
    `Accept readonly arrays or iterables, return fresh mutable arrays.`,
    `Use one type parameter per independent type, and share it where values must agree.`,
    `Test a helper with two very different types. Assumptions about the first one show up quickly.`,
    `Keep an unavoidable assertion inside the helper, next to the check that justifies it.`
  ],
  faq: [
    {
      question: `Should I use an arrow function or a declaration for generic helpers?`,
      answer: `For exported helpers a function declaration is easier to read, is hoisted, and avoids the parsing problem in .tsx files. Arrow functions are fine for short local helpers. The type checking is the same.`
    },
    {
      question: `Can a generic function have overloads?`,
      answer: `Yes. Every overload signature can have its own type parameters, and the implementation signature must be compatible with all of them. Try a single generic signature first, since overloads are harder to pass around as values.`
    },
    {
      question: `How many type parameters are too many?`,
      answer: `There is no fixed limit, but past three most readers slow down. Check whether some of them can be derived from others, or whether an options object with its own generic type would make the call clearer.`
    }
  ],
  furtherReading: [
    {
      label: `TypeScript Handbook: Generic Functions`,
      url: `https://www.typescriptlang.org/docs/handbook/2/functions.html#generic-functions`
    },
    {
      label: `TypeScript 3.4: Higher order type inference`,
      url: `https://www.typescriptlang.org/docs/handbook/release-notes/typescript-3-4.html`
    },
    {
      label: `TypeScript 4.0: Variadic tuple types`,
      url: `https://www.typescriptlang.org/docs/handbook/release-notes/typescript-4-0.html`
    },
    {
      label: `MDN: Iteration protocols`,
      url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Iteration_protocols`
    }
  ],
  related: [
    {
      label: `Generics`,
      path: `/typescript/v1/generics`,
      lessonId: `generics`
    },
    {
      label: `Arrow functions`,
      path: `/typescript/v1/functions/arrowFunctions`,
      lessonId: `arrow-functions`
    },
    {
      label: `Type inference with generics`,
      path: `/typescript/v1/generics/typeInferenceWithGenerics`,
      lessonId: `type-inference-with-generics`
    },
    {
      label: `Writing Good Overloads`,
      path: `/typescript/v1/advance/writingGoodOverloads`,
      lessonId: `writing-good-overloads`
    }
  ],
  previous: {
    label: `Generics`,
    path: `/typescript/v1/generics`,
    lessonId: `generics`
  },
  next: {
    label: `Generic classes`,
    path: `/typescript/v1/generics/genericClasses`,
    lessonId: `generic-classes`
  },
  topics: [
    {
      heading: `1. The syntax in every kind of function`,
      level: `beginner`,
      estimatedWords: 501,
      subtopics: [
        {
          heading: `1.1 Arrow functions and the .tsx trap`,
          level: `beginner`
        },
        {
          heading: `1.2 Methods in object literals`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `2. Linking several parameters`,
      level: `beginner`,
      estimatedWords: 524,
      subtopics: [
        {
          heading: `2.1 A fallback of another type`,
          level: `beginner`
        },
        {
          heading: `2.2 Returning two lists at once`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `3. Callbacks carry types both ways`,
      level: `intermediate`,
      estimatedWords: 504,
      subtopics: [
        {
          heading: `3.1 Folding into another type`,
          level: `intermediate`
        },
        {
          heading: `3.2 Wrapping a function without changing its signature`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `4. Generic async functions`,
      level: `intermediate`,
      estimatedWords: 438,
      subtopics: [
        {
          heading: `4.1 Errors as values`,
          level: `intermediate`
        },
        {
          heading: `4.2 Generators that hand out batches`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `5. Getting the body past the compiler`,
      level: `advanced`,
      estimatedWords: 546,
      subtopics: [
        {
          heading: `5.1 Accept readonly, return mutable`,
          level: `intermediate`
        },
        {
          heading: `5.2 Branches inside a generic body`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `6. Generic functions as values`,
      level: `advanced`,
      estimatedWords: 484,
      subtopics: [
        {
          heading: `6.1 Joining two functions into one`,
          level: `advanced`
        },
        {
          heading: `6.2 Variadic tuples for partial application`,
          level: `advanced`
        }
      ]
    }
  ],
  miniProjectTitle: `A typed work queue for a festival office`,
  exerciseCount: 4,
  interviewCount: 4
};
