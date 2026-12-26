import { ILessonOutline } from '../../ts-lesson/ts-lesson-outline.interface';

export const lessonPart: ILessonOutline = {
  slug: `awaited-type`,
  course: `TypeScript`,
  module: `Utility Type`,
  order: 82,
  title: `TypeScript Awaited Type: Unwrapping Promises at the Type Level`,
  subtitle: `Name the value behind a promise, read results out of async functions, and write generic async helpers whose types tell the truth.`,
  introduction: [
    `The TypeScript Awaited type answers a small question: if I await something of this type, what do I get? For Promise<string> the answer is string. You know that without help. It becomes less obvious when the promise comes from a function in another file, when nobody wrote down what is in it, or when the type is a parameter T that may or may not be a promise.`,
    `Before version 4.5 every project had its own helper for this, usually called UnwrapPromise, and most of them got nested promises or objects with a then method wrong. The compiler team built one into the language library and used it to improve the types of await and Promise.all at the same time.`,
    `You will use Awaited mostly in one combination, together with ReturnType. The rest of this lesson is about understanding it well enough that generic async code stops producing errors you cannot explain.`
  ],
  summary: [
    `Awaited<T> is the type you get from awaiting a T. It exists at compile time only.`,
    `It unwraps recursively, distributes over unions and leaves non-promises alone.`,
    `Detection is structural: anything with a suitable then method counts.`,
    `Awaited<ReturnType<typeof fn>> names the result of an async function.`,
    `Promise.all, race and allSettled use it in their own declarations, which is where their precise results come from.`,
    `In generic code Awaited<T> stays unresolved until the call, so decide clearly what T stands for.`
  ],
  metaTitle: `TypeScript Awaited Type: Unwrap Promise Types`,
  metaDescription: `Learn how the TypeScript Awaited type unwraps promises, how to combine it with ReturnType, and how to type Promise.all and your own async helpers.`,
  keywords: [
    `typescript awaited`,
    `awaited type`,
    `unwrap promise type`,
    `awaited returntype`,
    `promise.all types`,
    `async function return type`,
    `generic async function typescript`,
    `thenable`
  ],
  level: `intermediate`,
  readTime: 34,
  updated: `2026-12-25`,
  versions: `TypeScript 5.0.4 (strict) · verified on Node.js 20.20.1 · Awaited needs 4.5+`,
  prerequisites: [
    `Promises and async/await in JavaScript.`,
    `Generic types such as Promise<string>.`,
    `ReturnType, at least by name.`
  ],
  commonMistakes: [
    `Using ReturnType alone on an async function and getting a promise where the finished value was meant.`,
    `Writing the pieces in the wrong order, with ReturnType on the outside.`,
    `Expecting Awaited to do something with Promise<X>[].`,
    `Believing the type covers failures. It describes success only.`,
    `Deriving types from functions that return unchecked JSON, and so spreading any.`,
    `Keeping an old one-layer UnwrapPromise helper next to the built-in type.`,
    `Letting T sometimes mean the promise and sometimes the value in the same generic function.`
  ],
  bestPractices: [
    `Write functions that consume results with plain value parameters, and leave promises at the edges.`,
    `Give exported async functions an explicit Promise<Something> return type.`,
    `Use Awaited<ReturnType<typeof fn>> inside a module, where the shape is obvious and local.`,
    `In generic helpers, let T be the finished value and mention Promise<T> in the parameter.`,
    `Pass literals directly to Promise.all, so that the tuple positions survive.`,
    `Return expected failures as values when callers must react to them.`
  ],
  faq: [
    {
      question: `Do I need Awaited if I use async/await?`,
      answer: `Rarely inside the function, since the compiler infers the type after await. You need it when you want to name the result somewhere else, for example as a parameter type.`
    },
    {
      question: `Can Awaited unwrap an array of promises?`,
      answer: `Not directly. An array has no then method, so it stays as it is. Use Awaited on the element type, or apply it to the result of Promise.all.`
    },
    {
      question: `Does Awaited include the error type of a promise?`,
      answer: `No. Promise has one type parameter, for success. Rejections are untyped, and a caught error should be treated as unknown.`
    }
  ],
  furtherReading: [
    {
      label: `TypeScript Handbook: Awaited<Type>`,
      url: `https://www.typescriptlang.org/docs/handbook/utility-types.html#awaitedtype`
    },
    {
      label: `TypeScript 4.5 release notes`,
      url: `https://www.typescriptlang.org/docs/handbook/release-notes/typescript-4-5.html`
    },
    {
      label: `MDN: await`,
      url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/await`
    },
    {
      label: `MDN: Promise.allSettled()`,
      url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/allSettled`
    }
  ],
  related: [
    {
      label: `ReturnType <Type>`,
      path: `/typescript/v1/utilityType/returntype`,
      lessonId: `returntype`
    },
    {
      label: `Infer type`,
      path: `/typescript/v1/advancedTypes/inferType`,
      lessonId: `infer-type`
    },
    {
      label: `Conditional types`,
      path: `/typescript/v1/advancedTypes/conditionalTypes`,
      lessonId: `conditional-types`
    },
    {
      label: `Utility Type`,
      path: `/typescript/v1/utilityType`,
      lessonId: `utility-type`
    }
  ],
  previous: {
    label: `Record<Keys, Type>`,
    path: `/typescript/v1/utilityType/recordType`,
    lessonId: `record-type`
  },
  next: {
    label: `Required<Type>`,
    path: `/typescript/v1/utilityType/utRequiredType`,
    lessonId: `ut-required-type`
  },
  topics: [
    {
      heading: `1. What Awaited gives you`,
      level: `beginner`,
      estimatedWords: 453,
      subtopics: [
        {
          heading: `1.1 Types that are not promises pass through`,
          level: `beginner`
        },
        {
          heading: `1.2 Nested promises collapse completely`,
          level: `beginner`
        }
      ]
    },
    {
      heading: `2. Getting the result type of an async function`,
      level: `beginner`,
      estimatedWords: 496,
      subtopics: [
        {
          heading: `2.1 Methods and object members`,
          level: `intermediate`
        },
        {
          heading: `2.2 A list of promises is not a promise`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `3. How Awaited works inside`,
      level: `intermediate`,
      estimatedWords: 474,
      subtopics: [
        {
          heading: `3.1 Thenables from libraries`,
          level: `intermediate`
        },
        {
          heading: `3.2 Results that may be missing`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `4. Awaited in Promise.all and its relatives`,
      level: `intermediate`,
      estimatedWords: 458,
      subtopics: [
        {
          heading: `4.1 Naming the result of a combined load`,
          level: `intermediate`
        },
        {
          heading: `4.2 allSettled and its status objects`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `5. Awaited in generic async code`,
      level: `advanced`,
      estimatedWords: 519,
      subtopics: [
        {
          heading: `5.1 Callbacks that may be sync or async`,
          level: `advanced`
        },
        {
          heading: `5.2 Awaiting every property of an object`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `6. What Awaited cannot tell you`,
      level: `intermediate`,
      estimatedWords: 443,
      subtopics: [
        {
          heading: `6.1 Explicit contract or derived type`,
          level: `intermediate`
        },
        {
          heading: `6.2 Typing a cache of promises`,
          level: `advanced`
        }
      ]
    }
  ],
  miniProjectTitle: `Morning briefing from several services`,
  exerciseCount: 3,
  interviewCount: 4
};
