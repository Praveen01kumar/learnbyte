import { ILessonOutline } from '../../ts-lesson/ts-lesson-outline.interface';

export const lessonPart: ILessonOutline = {
  slug: `unknown-function`,
  course: `TypeScript`,
  module: `Advance`,
  order: 116,
  title: `Unknown in TypeScript Functions: Parameters, Return Values, Catch and Safe Parsers`,
  subtitle: `Write functions that accept or return a value you know nothing about, without letting any spread through the rest of your program.`,
  introduction: [
    `An unknown function parameter is the honest way to say "give me whatever you have, I will look at it first". You need it more often than you might think. A logger takes values of every kind. An error handler receives whatever somebody threw. A function that reads JSON gets data whose shape is decided on another continent.`,
    `The common answer is any, and the common result is that the type system stops working one call further on. any passes through each assignment, and a function that returns any infects all variables that take its result. unknown accepts the same values, yet it lets nobody use them unchecked.`,
    `The type itself is introduced in the lesson on any, unknown, never and void. Here you put it to work in signatures: on the way in, on the way out, in catch, in callbacks, and finally in small parsers that turn an unknown value into a typed one or into a useful error message.`
  ],
  summary: [
    `A parameter of type unknown accepts every value and makes the function test it before use.`,
    `Returning unknown passes the duty to check on to the caller, whereas any passes on nothing but risk.`,
    `In callback positions unknown is a strict demand, so use type parameters if the payload is known.`,
    `Caught values are unknown under strict, and one helper is enough to deal with them.`,
    `A safe parser takes unknown and returns a tagged result, and small parsers combine into large ones.`,
    `An unknown function can be called after a typeof test, but its result has to be checked like any foreign value.`
  ],
  metaTitle: `Unknown in TypeScript Functions: Safe Parameters, Returns`,
  metaDescription: `Use unknown in TypeScript functions: accept any input safely, return unchecked data honestly, handle catch variables and build typed safe parse wrappers.`,
  keywords: [
    `typescript unknown function`,
    `unknown vs any parameter`,
    `function returning unknown`,
    `useUnknownInCatchVariables`,
    `safe json parse typescript`,
    `typescript catch unknown`,
    `parser function type`,
    `call unknown function`
  ],
  level: `advanced`,
  readTime: 38,
  updated: `2026-12-25`,
  versions: `TypeScript 5.0.4 (strict) · verified on Node.js 20.20.1 · unknown needs 3.0+, unknown in catch by default needs 4.4+, in-narrowing of unlisted properties needs 4.9+`,
  prerequisites: [
    `What unknown and any mean, and typeof and in checks.`,
    `Function types and generics with one type parameter.`,
    `try and catch, JSON.parse, and basic promises.`
  ],
  commonMistakes: [
    `Asserting a type in the first line of a function that takes unknown.`,
    `Forgetting null when testing for typeof "object".`,
    `Letting any back in through Array.isArray, a call to Function, or promise.catch.`,
    `Writing parse<T>(text): T and treating the result as checked.`,
    `Annotating callbacks with unknown parameters although the payload type is known.`,
    `Assuming that everything thrown has a message.`,
    `Leaving the return type of a JSON wrapper to inference, which yields any.`
  ],
  bestPractices: [
    `Use unknown at the borders of the program and concrete types everywhere else.`,
    `Wrap JSON.parse once and use only the wrapper.`,
    `Give every function that returns foreign data an explicit unknown return type.`,
    `Keep one helper that turns any thrown value into a message.`,
    `Prefer a result union to exceptions for input that is expected to be wrong now and then.`,
    `Build new objects from checked fields and do not pass the original on.`,
    `Put the path of the faulty field into error messages.`
  ],
  faq: [
    {
      question: `Should library functions return unknown or a generic type?`,
      answer: `Generic if the type can be inferred from an argument, such as a parser or a schema. unknown if there is no such evidence. A type parameter that callers have to fill in by hand is the worst of the three, since it looks checked and is not.`
    },
    {
      question: `Is it bad to use unknown in many places?`,
      answer: `At the edges of a program it is right, in the middle it is a smell. If functions deep inside your code receive unknown, the check at the edge is missing. Parse once and pass on typed values.`
    },
    {
      question: `Does unknown have a cost at runtime?`,
      answer: `The type has none, it is erased. The checks you write because of it are ordinary comparisons and only matter with very large inputs or in very hot loops.`
    }
  ],
  furtherReading: [
    {
      label: `TypeScript Handbook: More on Functions, unknown`,
      url: `https://www.typescriptlang.org/docs/handbook/2/functions.html#unknown`
    },
    {
      label: `TypeScript 3.0 release notes: the unknown type`,
      url: `https://www.typescriptlang.org/docs/handbook/release-notes/typescript-3-0.html`
    },
    {
      label: `TSConfig reference: useUnknownInCatchVariables`,
      url: `https://www.typescriptlang.org/tsconfig#useUnknownInCatchVariables`
    },
    {
      label: `TypeScript 4.9 release notes: in narrowing`,
      url: `https://www.typescriptlang.org/docs/handbook/release-notes/typescript-4-9.html`
    },
    {
      label: `MDN: Error cause`,
      url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Error/cause`
    }
  ],
  related: [
    {
      label: `any, unknown, never and void`,
      path: `/typescript/v1/fundamentals/any-unknown-never-void`,
      lessonId: `any-unknown-never-void`
    },
    {
      label: `User-defined type guards`,
      path: `/typescript/v1/typeGuards/userDefinedTypeGuards`,
      lessonId: `user-defined-type-guards`
    },
    {
      label: `Type Guards`,
      path: `/typescript/v1/typeGuards`,
      lessonId: `type-guards`
    },
    {
      label: `Return type void`,
      path: `/typescript/v1/advance/returnTypeVoid`,
      lessonId: `return-type-void`
    }
  ],
  previous: {
    label: `Generic Parameter Defaults`,
    path: `/typescript/v1/advance/genericParameterDefaults`,
    lessonId: `generic-parameter-defaults`
  },
  next: {
    label: `Non-null Assertion Operator (Postfix !) Type`,
    path: `/typescript/v1/advance/nonNullAssertion`,
    lessonId: `non-null-assertion`
  },
  topics: [
    {
      heading: `1. A parameter that accepts everything`,
      level: `beginner`,
      estimatedWords: 493,
      subtopics: [
        {
          heading: `1.1 What you may do without a test`,
          level: `beginner`
        },
        {
          heading: `1.2 The order of tests for objects`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `2. unknown and any side by side in a signature`,
      level: `intermediate`,
      estimatedWords: 500,
      subtopics: [
        {
          heading: `2.1 Callbacks with unknown parameters`,
          level: `intermediate`
        },
        {
          heading: `2.2 Constraints for functions of every kind`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `3. Returning unknown`,
      level: `intermediate`,
      estimatedWords: 460,
      subtopics: [
        {
          heading: `3.1 The type parameter that promises too much`,
          level: `advanced`
        },
        {
          heading: `3.2 Storing values of different types`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `4. Unknown in catch blocks`,
      level: `intermediate`,
      estimatedWords: 450,
      subtopics: [
        {
          heading: `4.1 One helper for error messages`,
          level: `intermediate`
        },
        {
          heading: `4.2 Rejected promises`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `5. Safe parse wrappers`,
      level: `advanced`,
      estimatedWords: 459,
      subtopics: [
        {
          heading: `5.1 Parsers built from parsers`,
          level: `advanced`
        },
        {
          heading: `5.2 Messages that say where`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `6. Calling a function you know nothing about`,
      level: `advanced`,
      estimatedWords: 456,
      subtopics: [
        {
          heading: `6.1 Checking a plugin before use`,
          level: `advanced`
        },
        {
          heading: `6.2 Running a task without knowing its result`,
          level: `intermediate`
        }
      ]
    }
  ],
  miniProjectTitle: `Import desk for sensor files`,
  exerciseCount: 4,
  interviewCount: 5
};
