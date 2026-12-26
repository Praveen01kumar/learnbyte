import { ILessonOutline } from '../../ts-lesson/ts-lesson-outline.interface';

export const lessonPart: ILessonOutline = {
  slug: `async-typing`,
  course: `TypeScript`,
  module: `Async, Iterators and Errors`,
  order: 127,
  title: `Typing Promises and async/await in TypeScript`,
  subtitle: `Give asynchronous functions honest types, choose between waiting in line and running side by side, and stop work that nobody needs any more.`,
  introduction: [
    `Asynchronous code in TypeScript goes wrong in a quiet way. The compiler knows that async/await produces a Promise<T>, and it will stop you from adding a promise to a number. It will not stop you from starting a save and never waiting for it, from filtering a list with a callback that always says yes, or from firing four hundred requests in the same millisecond.`,
    `This lesson is about both halves. You will write types that let the compiler catch what it can catch, and learn to recognise by eye the places where it stays silent. Every example prints a log of what happened in which order, since order is what asynchronous bugs are made of.`,
    `One boundary up front: the utility type Awaited, which names the value inside a promise, has its own lesson. Here you work with the promises themselves, from a single async function up to a queue that feeds three workers.`
  ],
  summary: [
    `Promise<T> types the success value only, and the promise itself is an ordinary value you can store and pass on.`,
    `The compiler catches promises used as values. It does not catch promises that are ignored or land in a place that accepts anything.`,
    `new Promise is for timers, events and callbacks. Give it a type argument or a return type to infer from.`,
    `The place of await decides between waiting in line and overlapping, and the types look identical in both cases.`,
    `all, allSettled, any and race answer four different questions, and none of them cancels anything.`,
    `AbortSignal is a request to stop that every layer has to pass on and check.`,
    `AsyncIterable, a small pool and a queue cover most cases with many values over time.`
  ],
  metaTitle: `TypeScript async/await: Typing Promises in Practice`,
  metaDescription: `Learn to type promises and async/await in TypeScript: return types, forgotten awaits, callbacks, Promise.all and any, AbortSignal, async queues and pools.`,
  keywords: [
    `typescript async await`,
    `typescript promise type`,
    `async function return type`,
    `promise.all typescript`,
    `abortsignal typescript`,
    `async iterable`,
    `promisify callback`,
    `concurrency limit`
  ],
  level: `intermediate`,
  readTime: 42,
  updated: `2026-12-26`,
  versions: `TypeScript 5.0.4 (strict) · verified on Node.js 20.20.1 · AbortSignal.any needs Node 20.3+, Promise.withResolvers needs newer versions of both Node and TypeScript`,
  prerequisites: [
    `Promises, async and await in plain JavaScript, and roughly how the event loop orders callbacks.`,
    `Function types and generics with one type parameter.`,
    `The Awaited Type lesson, if names like Awaited<ReturnType<typeof load>> are new to you.`
  ],
  commonMistakes: [
    `Calling an async function as a statement and reading its effects on the next line.`,
    `Declaring an async function with a return type that is not a promise.`,
    `Passing async callbacks to filter, some, every or forEach.`,
    `Starting several promises and awaiting them one by one, so that an early failure has no handler.`,
    `Expecting Promise.all to stop the remaining work when one part fails.`,
    `Wrapping promises in new Promise although an async function would do.`,
    `Accepting an AbortSignal and not handing it to the calls inside.`
  ],
  bestPractices: [
    `Annotate the return type of exported async functions, so that a missing branch is reported in the right file.`,
    `Ask before each await whether the next step needs this result. If not, start both and combine them.`,
    `Give every promise an owner: await it, return it, or attach a handler.`,
    `Take an optional signal in the options object of everything that may take long.`,
    `Limit concurrency when the number of items comes from outside.`,
    `Accept AsyncIterable<T> as a parameter and leave the choice of the source to the caller.`,
    `Turn on no-floating-promises and no-misused-promises in the linter.`
  ],
  faq: [
    {
      question: `Should I write return await or just return in an async function?`,
      answer: `Outside of try both give the caller the same result. Inside a try block you need return await, otherwise the function leaves the block before the promise fails and your catch never sees the error.`
    },
    {
      question: `Can I use await outside of a function?`,
      answer: `Yes, in ES modules. TypeScript needs target ES2017 or higher and a module setting that supports it, such as ES2022 or NodeNext, and the file has to be a module. All examples in this lesson use it.`
    },
    {
      question: `Can a promise type say which errors may occur?`,
      answer: `No. Promise has one type parameter, for the value. If callers should react to particular failures, return them as part of the value, for example as a tagged union, and leave rejections for the unexpected.`
    },
    {
      question: `Is async/await slower than calling then?`,
      answer: `Not in a way you would notice. With a target of ES2017 or newer the keywords are emitted unchanged and the engine runs them natively. What costs time is waiting in line for things that could overlap.`
    }
  ],
  furtherReading: [
    {
      label: `MDN: async function`,
      url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/async_function`
    },
    {
      label: `MDN: Promise`,
      url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise`
    },
    {
      label: `MDN: AbortSignal`,
      url: `https://developer.mozilla.org/en-US/docs/Web/API/AbortSignal`
    },
    {
      label: `MDN: for await...of`,
      url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/for-await...of`
    },
    {
      label: `TypeScript 4.5 release notes: Awaited and Promise improvements`,
      url: `https://www.typescriptlang.org/docs/handbook/release-notes/typescript-4-5.html`
    },
    {
      label: `Node.js: util.promisify`,
      url: `https://nodejs.org/docs/latest-v20.x/api/util.html#utilpromisifyoriginal`
    }
  ],
  related: [
    {
      label: `Awaited<Type>`,
      path: `/typescript/v1/utilityType/awaitedType`,
      lessonId: `awaited-type`
    },
    {
      label: `Error handling patterns`,
      path: `/typescript/v1/asyncAndErrors/errorHandlingPatterns`,
      lessonId: `error-handling-patterns`
    },
    {
      label: `Iterators and generators`,
      path: `/typescript/v1/asyncAndErrors/iteratorsAndGenerators`,
      lessonId: `iterators-and-generators`
    },
    {
      label: `Return type void`,
      path: `/typescript/v1/advance/returnTypeVoid`,
      lessonId: `return-type-void`
    }
  ],
  previous: {
    label: `Return type void`,
    path: `/typescript/v1/advance/returnTypeVoid`,
    lessonId: `return-type-void`
  },
  next: {
    label: `Iterators and generators`,
    path: `/typescript/v1/asyncAndErrors/iteratorsAndGenerators`,
    lessonId: `iterators-and-generators`
  },
  topics: [
    {
      heading: `1. A promise is a value you can hold`,
      level: `beginner`,
      estimatedWords: 579,
      subtopics: [
        {
          heading: `1.1 What the return annotation checks`,
          level: `beginner`
        },
        {
          heading: `1.2 Where a missing await stays silent`,
          level: `beginner`
        }
      ]
    },
    {
      heading: `2. Building a promise yourself`,
      level: `beginner`,
      estimatedWords: 615,
      subtopics: [
        {
          heading: `2.1 Promise<void> and a sleep helper`,
          level: `beginner`
        },
        {
          heading: `2.2 Turning a callback function into a promise function`,
          level: `intermediate`
        },
        {
          heading: `2.3 A promise that somebody else settles`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `3. One after another or side by side`,
      level: `intermediate`,
      estimatedWords: 484,
      subtopics: [
        {
          heading: `3.1 Array callbacks that return promises`,
          level: `intermediate`
        },
        {
          heading: `3.2 Started early, awaited too late`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `4. Choosing a combinator`,
      level: `intermediate`,
      estimatedWords: 573,
      subtopics: [
        {
          heading: `4.1 Tuples, lists and mixed inputs`,
          level: `intermediate`
        },
        {
          heading: `4.2 Splitting settled results`,
          level: `intermediate`
        },
        {
          heading: `4.3 First success with Promise.any`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `5. Stopping work with AbortSignal`,
      level: `intermediate`,
      estimatedWords: 500,
      subtopics: [
        {
          heading: `5.1 A wait that can be interrupted`,
          level: `intermediate`
        },
        {
          heading: `5.2 Deadlines and more than one reason to stop`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `6. Many values over time`,
      level: `advanced`,
      estimatedWords: 524,
      subtopics: [
        {
          heading: `6.1 At most three at a time`,
          level: `advanced`
        },
        {
          heading: `6.2 A queue between producer and consumer`,
          level: `advanced`
        }
      ]
    }
  ],
  miniProjectTitle: `Star map tiles for a planetarium`,
  exerciseCount: 4,
  interviewCount: 5
};
