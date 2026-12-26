import { ILessonOutline } from '../../ts-lesson/ts-lesson-outline.interface';

export const lessonPart: ILessonOutline = {
  slug: `error-handling-patterns`,
  course: `TypeScript`,
  module: `Async, Iterators and Errors`,
  order: 129,
  title: `TypeScript Error Handling: Patterns for Failures You Can Trust`,
  subtitle: `Decide which failures belong in a return type and which should be thrown, keep the cause when you wrap an error, and retry only what is worth retrying.`,
  introduction: [
    `TypeScript error handling starts with a disappointment. The type system knows precisely what a function returns, and nothing at all about how it fails. There is no throws clause, a catch variable is unknown, and a Promise has a type for success only. So whatever order there is in your error handling has to come from you.`,
    `Most codebases end up with a mix that nobody planned. One function returns null, the next one throws, a third logs the problem and carries on. When something breaks at night, the log says "Error: failed" and the original message is gone.`,
    `What helps is a small set of decisions, made once and applied everywhere. Which failures are part of the job and which are bugs? Where are errors caught, and where are they only passed on? Who cleans up, and who tries again? You will work through these in order, and at the end put them together in the order desk of a print shop.`
  ],
  summary: [
    `Expected failures belong in the return type, unexpected ones are thrown and handled at the top.`,
    `A catch block handles, enriches or reports. If it does none of these it should not exist.`,
    `Error classes are worth it when code reacts to them. They carry facts, a literal code and the cause.`,
    `Results with early returns stay readable over many steps, and their problem types add up by inference.`,
    `finally is for cleanup only. With several resources, run the steps in reverse and collect what goes wrong.`,
    `A retry policy says which errors, how many attempts and how long to wait, and it keeps the reasons when it gives up.`
  ],
  metaTitle: `TypeScript Error Handling Patterns for Real Projects`,
  metaDescription: `Practical TypeScript error handling: expected vs unexpected failures, narrow catch blocks, error classes with cause, Result types, cleanup and typed retries.`,
  keywords: [
    `typescript error handling`,
    `typescript result type`,
    `typescript try catch`,
    `custom error class typescript`,
    `error cause`,
    `aggregateerror`,
    `retry with backoff`,
    `expected vs unexpected errors`
  ],
  level: `advanced`,
  readTime: 54,
  updated: `2026-12-26`,
  versions: `TypeScript 5.0.4 (strict) · verified on Node.js 20.20.1 · Error cause needs lib ES2022, AggregateError needs lib ES2021`,
  prerequisites: [
    `try, catch, finally and throw in JavaScript, also together with async/await.`,
    `Classes, union types with a tag and narrowing with instanceof.`,
    `unknown in catch clauses, as shown in the Unknown Function lesson.`,
    `Helpful: the Result toolkit from the Generic Utilities lesson. The basics are repeated here in two sentences.`
  ],
  commonMistakes: [
    `Treating all failures alike, so that a sold-out item and a programming error take the same path.`,
    `Wrapping twenty lines in one try block and blaming the first cause that comes to mind.`,
    `Throwing a new error without cause and losing the only useful message.`,
    `Returning a promise from a try block without await.`,
    `Logging an error through JSON.stringify and finding empty braces in the log.`,
    `Dropping a Result on the floor, because nothing forces you to look at it.`,
    `Retrying everything, including errors that will be the same tomorrow.`
  ],
  bestPractices: [
    `Decide for each failure whether it is expected, and express that in the return type or with throw.`,
    `Rethrow in a catch block whatever you did not recognise.`,
    `Wrap errors at the border between layers, with facts as properties and the original as cause.`,
    `Translate exceptions of a library in one function and keep its error classes out of the rest.`,
    `Make the table from problem kinds to messages complete by type.`,
    `Open before try, close in finally, and never return from there.`,
    `Report every failure once, at the place that can decide what happens next.`
  ],
  faq: [
    {
      question: `Should I use a library for Result types?`,
      answer: `You can, and some offer nice chaining. Try the plain union first. With early returns it needs no methods, every developer can read it, and the compiler narrows it without help.`
    },
    {
      question: `Is it bad to throw in TypeScript?`,
      answer: `No. Throwing is the right tool for bugs and for situations no caller can fix. It becomes a problem when ordinary outcomes are thrown, since no type tells the callers about them.`
    },
    {
      question: `Do I still need try and catch when my functions return Results?`,
      answer: `In two places. At the border to code that throws, where you translate, and once at the top of the program or request, where unexpected errors are reported.`
    },
    {
      question: `How do I test that a function throws the right error?`,
      answer: `In node:test use assert.throws or, for promises, assert.rejects, and pass the class or a check function. Compare classes and codes, not whole messages. The lesson on testing shows the details.`
    }
  ],
  furtherReading: [
    {
      label: `MDN: Error`,
      url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Error`
    },
    {
      label: `MDN: AggregateError`,
      url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/AggregateError`
    },
    {
      label: `MDN: try...catch`,
      url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/try...catch`
    },
    {
      label: `TypeScript 4.4 release notes: useUnknownInCatchVariables`,
      url: `https://www.typescriptlang.org/docs/handbook/release-notes/typescript-4-4.html`
    },
    {
      label: `TypeScript 3.7 release notes: assertion functions`,
      url: `https://www.typescriptlang.org/docs/handbook/release-notes/typescript-3-7.html`
    },
    {
      label: `Node.js: Errors`,
      url: `https://nodejs.org/docs/latest-v20.x/api/errors.html`
    }
  ],
  related: [
    {
      label: `Unknown Function`,
      path: `/typescript/v1/advance/unknownFunction`,
      lessonId: `unknown-function`
    },
    {
      label: `Generic utilities`,
      path: `/typescript/v1/generics/genericUtilities`,
      lessonId: `generic-utilities`
    },
    {
      label: `Discriminated unions`,
      path: `/typescript/v1/unionAndIntersectionTypes/discriminatedUnions`,
      lessonId: `discriminated-unions`
    },
    {
      label: `Typing promises and async/await`,
      path: `/typescript/v1/asyncAndErrors/asyncTyping`,
      lessonId: `async-typing`
    }
  ],
  previous: {
    label: `Iterators and generators`,
    path: `/typescript/v1/asyncAndErrors/iteratorsAndGenerators`,
    lessonId: `iterators-and-generators`
  },
  next: {
    label: `tsconfig in depth`,
    path: `/typescript/v1/tooling/tsconfigInDepth`,
    lessonId: `tsconfig-in-depth`
  },
  topics: [
    {
      heading: `1. Expected and unexpected failures`,
      level: `beginner`,
      estimatedWords: 593,
      subtopics: [
        {
          heading: `1.1 What the signature leaves out`,
          level: `beginner`
        },
        {
          heading: `1.2 Stopping early when an assumption is broken`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `2. Catching only what you can handle`,
      level: `beginner`,
      estimatedWords: 503,
      subtopics: [
        {
          heading: `2.1 Keep the try block small`,
          level: `beginner`
        },
        {
          heading: `2.2 Rejections that slip past the catch`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `3. Error classes that carry facts`,
      level: `intermediate`,
      estimatedWords: 636,
      subtopics: [
        {
          heading: `3.1 A closed family of errors`,
          level: `intermediate`
        },
        {
          heading: `3.2 Following the chain of causes`,
          level: `advanced`
        },
        {
          heading: `3.3 Errors that turn into empty objects`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `4. Result types from end to end`,
      level: `intermediate`,
      estimatedWords: 694,
      subtopics: [
        {
          heading: `4.1 The result nobody looked at`,
          level: `intermediate`
        },
        {
          heading: `4.2 Wrapping a throwing library at the edge`,
          level: `advanced`
        },
        {
          heading: `4.3 From problem to message at the outer edge`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `5. Cleanup that always happens`,
      level: `advanced`,
      estimatedWords: 606,
      subtopics: [
        {
          heading: `5.1 No return in finally`,
          level: `intermediate`
        },
        {
          heading: `5.2 A stack of cleanup steps`,
          level: `advanced`
        },
        {
          heading: `5.3 Several failures in one report`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `6. Retrying with a policy`,
      level: `advanced`,
      estimatedWords: 680,
      subtopics: [
        {
          heading: `6.1 Telling transient from permanent`,
          level: `intermediate`
        },
        {
          heading: `6.2 Growing pauses with a ceiling`,
          level: `advanced`
        },
        {
          heading: `6.3 Giving up with a full account`,
          level: `advanced`
        }
      ]
    }
  ],
  miniProjectTitle: `Order desk of a print shop`,
  exerciseCount: 4,
  interviewCount: 5
};
