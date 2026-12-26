import { ILessonOutline } from '../../ts-lesson/ts-lesson-outline.interface';

export const lessonPart: ILessonOutline = {
  slug: `iterators-and-generators`,
  course: `TypeScript`,
  module: `Async, Iterators and Errors`,
  order: 128,
  title: `Iterators and Generators in TypeScript: Typed Sequences, One Value at a Time`,
  subtitle: `Learn what for...of really asks for, write iterators and generators with precise types, and build lazy pipelines that clean up after themselves.`,
  introduction: [
    `Iterators and generators let your code hand out values one at a time, at the moment somebody asks. You already use iterators daily, because for...of, spread, destructuring, Map and Set are built on them. What most people have not done is write one, and the types look unfriendly at first: Iterable, Iterator, IterableIterator, and a Generator with three type parameters.`,
    `The problem they solve is concrete. A function that returns an array has to finish all its work before the caller sees the first element. If the caller only needs three of ten thousand results, or if the sequence never ends, an array is the wrong shape. A generator starts, delivers, pauses, and continues only on request.`,
    `This lesson goes from the protocol behind for...of to pipelines that process data lazily. On the way you will find out which of the four types to put into a signature, why the return value of an iterator is any by default, how a value travels back into a paused function, and who closes the file when a loop stops early.`
  ],
  summary: [
    `for...of needs a Symbol.iterator method that returns an object with next. Everything else is built on this.`,
    `Iterable starts a run, Iterator is a run, IterableIterator and Generator are both.`,
    `Generators write the protocol for you, run on demand and keep their local state between two values.`,
    `yield* delegates to another iterable and evaluates to the return value of a generator.`,
    `next can carry values in, return and throw can end or disturb a run, and finally cleans up once the body has started.`,
    `Pipelines of small generators process one value at a time and stop when the consumer does.`
  ],
  metaTitle: `TypeScript Iterators and Generators Explained`,
  metaDescription: `Learn TypeScript iterators and generators: Iterable and Iterator types, Generator with three type parameters, yield*, two-way next, cleanup, lazy pipelines.`,
  keywords: [
    `typescript iterators`,
    `typescript generators`,
    `Iterable vs Iterator`,
    `IterableIterator`,
    `Generator type`,
    `yield star`,
    `lazy evaluation`,
    `downlevelIteration`
  ],
  level: `advanced`,
  readTime: 40,
  updated: `2026-12-26`,
  versions: `TypeScript 5.0.4 (strict) · verified on Node.js 20.20.1 · Generator with three type parameters needs 3.6+; iterator helper methods need TypeScript 5.6+ and Node 22+ (mentioned only)`,
  prerequisites: [
    `Generic interfaces and functions.`,
    `Discriminated unions, because the result of next() is one.`,
    `JavaScript basics of for...of, spread and Map.`,
    `For the async part at the end: promises and await.`
  ],
  commonMistakes: [
    `Reading value before testing done, which gives an unnoticed any for most iterators.`,
    `Looping twice over a parameter of type Iterable although the caller may pass a generator.`,
    `Forgetting the star after yield and handing out a generator object instead of its values.`,
    `Passing a value with the first next() and wondering where it went.`,
    `Spreading an endless sequence.`,
    `Opening a resource before the generator starts, where finally cannot reach it.`,
    `Driving a source by hand in a pipeline without forwarding return.`
  ],
  bestPractices: [
    `Accept Iterable<T> in parameters when one pass is enough, and a readonly array when you need more.`,
    `Write all three type parameters of Generator in shared code.`,
    `Make classes iterable with a generator method, so that every loop gets its own run.`,
    `Put try and finally around yield when a generator holds a resource.`,
    `Hide two-way generators behind a function that makes the first call to next.`,
    `Put a limit such as take or a break between an endless source and anything that collects.`,
    `Keep pipeline steps small, generic and free of side effects.`
  ],
  faq: [
    {
      question: `Are generators slower than loops?`,
      answer: `Per value, yes. Each step involves a call and a small result object. For most programs that is lost in the noise, and avoiding unnecessary work often more than makes up for it. In a tight numeric loop, use a plain for.`
    },
    {
      question: `Should I write Iterator or IterableIterator as a return type?`,
      answer: `IterableIterator, if you want callers to have next, because a bare Iterator does not work in for...of. If callers only loop, Iterable is the better promise.`
    },
    {
      question: `Can I use generators in Angular templates with ngFor?`,
      answer: `ngFor accepts iterables, but a generator object is used up after one pass, and change detection reads the value repeatedly. Convert to an array with Array.from in the component and bind that.`
    }
  ],
  furtherReading: [
    {
      label: `TypeScript Handbook: Iterators and Generators`,
      url: `https://www.typescriptlang.org/docs/handbook/iterators-and-generators.html`
    },
    {
      label: `TypeScript 3.6 release notes: stricter generators`,
      url: `https://www.typescriptlang.org/docs/handbook/release-notes/typescript-3-6.html`
    },
    {
      label: `TSConfig reference: downlevelIteration`,
      url: `https://www.typescriptlang.org/tsconfig#downlevelIteration`
    },
    {
      label: `MDN: Iteration protocols`,
      url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Iteration_protocols`
    },
    {
      label: `MDN: function*`,
      url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/function*`
    }
  ],
  related: [
    {
      label: `Typing promises and async/await`,
      path: `/typescript/v1/asyncAndErrors/asyncTyping`,
      lessonId: `async-typing`
    },
    {
      label: `Array Methods`,
      path: `/typescript/v1/methodsM/arrayMethods`,
      lessonId: `array-methods`
    },
    {
      label: `Generic functions`,
      path: `/typescript/v1/generics/genericFunctions`,
      lessonId: `generic-functions`
    },
    {
      label: `Discriminated unions`,
      path: `/typescript/v1/unionAndIntersectionTypes/discriminatedUnions`,
      lessonId: `discriminated-unions`
    }
  ],
  previous: {
    label: `Typing promises and async/await`,
    path: `/typescript/v1/asyncAndErrors/asyncTyping`,
    lessonId: `async-typing`
  },
  next: {
    label: `Error handling patterns`,
    path: `/typescript/v1/asyncAndErrors/errorHandlingPatterns`,
    lessonId: `error-handling-patterns`
  },
  topics: [
    {
      heading: `1. What for...of asks of a value`,
      level: `beginner`,
      estimatedWords: 568,
      subtopics: [
        {
          heading: `1.1 Iterable, Iterator and IterableIterator`,
          level: `beginner`
        },
        {
          heading: `1.2 Reading a result object correctly`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `2. Writing an iterator by hand`,
      level: `intermediate`,
      estimatedWords: 546,
      subtopics: [
        {
          heading: `2.1 One run or many`,
          level: `intermediate`
        },
        {
          heading: `2.2 Being told that the loop has stopped`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `3. Generators: functions that pause`,
      level: `intermediate`,
      estimatedWords: 531,
      subtopics: [
        {
          heading: `3.1 The three type parameters of Generator`,
          level: `intermediate`
        },
        {
          heading: `3.2 Which type belongs in the signature`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `4. Handing over with yield*`,
      level: `intermediate`,
      estimatedWords: 523,
      subtopics: [
        {
          heading: `4.1 Walking through nested data`,
          level: `intermediate`
        },
        {
          heading: `4.2 The result of a delegation`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `5. Talking to a paused generator`,
      level: `advanced`,
      estimatedWords: 584,
      subtopics: [
        {
          heading: `5.1 The first answer goes nowhere`,
          level: `advanced`
        },
        {
          heading: `5.2 Ending early: return, throw and finally`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `6. Lazy pipelines`,
      level: `advanced`,
      estimatedWords: 775,
      subtopics: [
        {
          heading: `6.1 Cleaning up along the chain`,
          level: `advanced`
        },
        {
          heading: `6.2 Async generators in brief`,
          level: `advanced`
        },
        {
          heading: `6.3 Older targets and newer helpers`,
          level: `advanced`
        }
      ]
    }
  ],
  miniProjectTitle: `Reading a bird count, line by line`,
  exerciseCount: 3,
  interviewCount: 4
};
