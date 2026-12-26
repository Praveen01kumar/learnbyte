import { ILessonOutline } from '../../ts-lesson/ts-lesson-outline.interface';

export const lessonPart: ILessonOutline = {
  slug: `any-unknown-never-void`,
  course: `TypeScript`,
  module: `Module 1: Fundamentals`,
  order: 5,
  title: `TypeScript any, unknown, never and void: The Special Types Explained`,
  subtitle: `Four types that do not describe data the way string and number do: the escape hatch, the safe unknown, the function that finishes quietly and the code that cannot be reached.`,
  introduction: [
    `TypeScript any, unknown, never and void look like small details until the day a payload from an API arrives in a shape nobody expected, a switch statement silently skips a new order state, or a callback returns something that a caller then tests for truthiness. These four types are how the language talks about the edges of your program: data you do not control, work that returns nothing, and places that must not be reached. Getting them right is the difference between a compiler that helps you and a compiler that nods along.`,
    `This lesson starts with any, the type that turns checking off, and shows where it creeps in without you writing it. It then moves to unknown, the type that accepts everything but trusts nothing, and to the narrowing tools that earn that trust. After that come void and never: what each means for functions, why a () => void callback accepts functions that return values, and how never powers exhaustive checks over a union. We then put them side by side with a verified assignability table, and finish with real-world patterns: a safe JSON-parsing layer, assertion functions, inferred type predicates and a step-by-step migration from any to unknown.`,
    `Every snippet was compiled with TypeScript 5.0.4 under strict and run on Node.js 20, and the error messages quoted are what the compiler prints. This is the one lesson in the course where any and unknown appear in correct code, and each use is labelled. Everywhere else in the course, they are exceptions to explain, not tools to reach for.`
  ],
  summary: [
    `any switches the checker off for a value, and the result of every operation on it is any again, so one loose value can make a whole module unchecked. Treat it as a labelled exception, never as a default.`,
    `unknown accepts every value but allows nothing until you narrow it with typeof, instanceof, in, equality, Array.isArray or your own type guard. It is the right type for JSON, event payloads and caught errors.`,
    `A type predicate (x is T) or an assertion function (asserts x is T) turns a check into compiler knowledge, but the compiler trusts the body without verifying it. Keep guards short and test the false cases.`,
    `void means "do not use the result". A () => void callback accepts functions that return values, a function annotated : void may not return one, and the result of a void call cannot be tested (TS1345). Prefer T | undefined when callers should check the result.`,
    `never is the bottom type. It is the return type of functions that throw or loop forever, and it is what is left of a union after every member is handled, which is why assertNever turns a missing switch case into a compile error.`,
    `The special types follow set rules: T | never is T, T & never is never, T | unknown is unknown, T & unknown is T, and T | any is any. {} excludes null and undefined, object excludes primitives, and unknown excludes nothing.`,
    `All four are erased from the emitted JavaScript. They cannot be used as values, and they protect you only as far as your guards and exhaustiveness checks actually go, so validate at the boundary.`,
    `Migrate off any in layers: noImplicitAny first, then explicit anys at boundaries to unknown, then flags such as useUnknownInCatchVariables and strictBindCallApply to keep it that way.`
  ],
  metaTitle: `TypeScript any, unknown, never, void: Special Types`,
  metaDescription: `Learn when to use any, unknown, never and void in TypeScript 5: narrowing, exhaustive switch checks, safe JSON parsing and a webhook dispatcher project.`,
  keywords: [
    `typescript any unknown never void`,
    `typescript unknown vs any`,
    `typescript never type`,
    `typescript void type`,
    `typescript type guards`,
    `typescript exhaustive switch`,
    `noImplicitAny`,
    `useUnknownInCatchVariables`,
    `assertNever`
  ],
  level: `intermediate`,
  readTime: 70,
  updated: `2026-12-15`,
  versions: `TypeScript 5.0.4 (strict) · verified on Node.js 20.20.1 · inferred type predicates need 5.5`,
  prerequisites: [
    `Annotations and inference: you should know what a type annotation is and when the compiler infers a type for you.`,
    `Primitive types and arrays and tuples from the earlier lessons in this module, including null and undefined under strict.`,
    `JavaScript functions, try/catch and JSON.parse, as covered in the JavaScript course.`
  ],
  commonMistakes: [
    `Using any to silence the first error you see instead of reading it. The message usually names the exact property or type that is missing, and the fix is a one-line annotation.`,
    `Casting an unknown value with "as" and calling the result validated. A cast changes what the compiler believes, not what the value is.`,
    `Forgetting null when narrowing to object. typeof null is "object", so a missing null check lets the next property access throw.`,
    `Writing a type predicate that returns true for everything, or that checks only some of the fields in the interface. Downstream code trusts it completely.`,
    `Returning a value from a function annotated : void, or testing the result of a () => void callback. The first is TS2322, the second is TS1345.`,
    `Passing an async function where a () => void callback is expected, so rejected promises are dropped and surface later as unhandled rejections.`,
    `Declaring a never-returning function as a function declaration without the : never annotation. It is inferred as void, and the compiler does not treat code after the call as unreachable.`,
    `Switching on a union without an assertNever default, so a new member is silently skipped. The compiler could have refused to build the change.`,
    `Using {} or Object to mean "some object". Both accept strings and numbers; the right types are object, a Record type or a specific interface.`,
    `Using @ts-ignore instead of @ts-expect-error, which leaves a dead suppression behind once the underlying issue is fixed.`,
    `Wrapping JSON.parse in a generic function parse<T>() and treating the return type as validated. It is any with a label on it.`
  ],
  bestPractices: [
    `Keep strict on, and treat noImplicitAny, useUnknownInCatchVariables and strictBindCallApply as non-negotiable parts of it.`,
    `Type anything that crosses a boundary (JSON bodies, queue messages, config files, thrown values) as unknown and validate it once, close to the boundary.`,
    `Write type guards as small functions with a predicate return type, build bigger ones from smaller ones, and test them with at least one failing input.`,
    `Return T | undefined when callers are expected to check the result, and void only when they are not.`,
    `End every switch over a discriminated union with an assertNever default, so adding a member breaks the build until each switch is updated.`,
    `Annotate never-returning helpers explicitly as functions that return never, and declare them with function declarations or annotated constants so control-flow analysis sees them.`,
    `Prefer @ts-expect-error to @ts-ignore, and put a short reason on the same line.`,
    `Turn on the no-explicit-any and no-unsafe lint rules, and require a comment next to every any that remains.`,
    `Use Promise<void> for completion-only async work and Promise<never> for operations that only fail, such as a timeout in Promise.race.`,
    `Turn on noImplicitReturns and, if your style allows it, allowUnreachableCode: false, so forgotten returns and dead statements stop at the compiler.`
  ],
  faq: [
    {
      question: `Should I ever use any in TypeScript?`,
      answer: `Yes, in a few controlled places: during a migration from JavaScript, in test doubles where building a full object would hide the point of the test, and in truly dynamic helpers where no type could describe the input. Keep each any small, add a comment, and do not let it appear in the public types of a module. Turn on the no-explicit-any lint rule so each remaining one is a visible decision.`
    },
    {
      question: `Why is my catch variable of type unknown?`,
      answer: `Since TypeScript 4.4, the flag useUnknownInCatchVariables is part of strict, so the variable in a catch clause is unknown rather than any. You can throw any value in JavaScript, so the compiler cannot promise that it is an Error. Narrow it with err instanceof Error before reading err.message, or handle other shapes separately. You can annotate it as unknown or any, but not as another type.`
    },
    {
      question: `What is the difference between @ts-ignore and @ts-expect-error?`,
      answer: `Both silence the compiler on the next line. @ts-ignore stays silent whether or not there is an error. @ts-expect-error, added in TypeScript 3.9, reports TS2578 if the line has no error, so you notice when the underlying issue is fixed and can remove the comment. Prefer @ts-expect-error, and write the reason on the same line.`
    },
    {
      question: `What is the difference between {}, object and Object in TypeScript?`,
      answer: `Under strictNullChecks, {} accepts every value except null and undefined, including strings and numbers. object accepts only non-primitive values such as objects, arrays and functions. Object, with a capital letter, describes what every value inherits from Object.prototype and accepts nearly everything except null and undefined. Use unknown when you know nothing, object when you mean a structured value, and avoid {} and Object in new code.`
    }
  ],
  furtherReading: [
    {
      label: `TypeScript Handbook: Everyday Types`,
      url: `https://www.typescriptlang.org/docs/handbook/2/everyday-types.html`
    },
    {
      label: `TypeScript Handbook: Narrowing`,
      url: `https://www.typescriptlang.org/docs/handbook/2/narrowing.html`
    },
    {
      label: `TypeScript Handbook: More on Functions (void, unknown, never)`,
      url: `https://www.typescriptlang.org/docs/handbook/2/functions.html`
    },
    {
      label: `TSConfig reference: noImplicitAny`,
      url: `https://www.typescriptlang.org/tsconfig#noImplicitAny`
    },
    {
      label: `TSConfig reference: useUnknownInCatchVariables`,
      url: `https://www.typescriptlang.org/tsconfig#useUnknownInCatchVariables`
    },
    {
      label: `TSConfig reference: allowUnreachableCode`,
      url: `https://www.typescriptlang.org/tsconfig#allowUnreachableCode`
    },
    {
      label: `TypeScript 3.7 release notes: assertion functions`,
      url: `https://www.typescriptlang.org/docs/handbook/release-notes/typescript-3-7.html`
    },
    {
      label: `TypeScript 5.5 release notes: inferred type predicates`,
      url: `https://www.typescriptlang.org/docs/handbook/release-notes/typescript-5-5.html`
    },
    {
      label: `MDN: the void operator`,
      url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/void`
    },
    {
      label: `MDN: try...catch`,
      url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/try...catch`
    }
  ],
  related: [
    {
      label: `Annotations and inference`,
      path: `/typescript/v1/fundamentals/annotations-and-inference`
    },
    {
      label: `Primitive types`,
      path: `/typescript/v1/fundamentals/primitive-types`
    },
    {
      label: `Typing functions`,
      path: `/typescript/v1/fundamentals/function-types`
    },
    {
      label: `Object types`,
      path: `/typescript/v1/fundamentals/object-types`
    }
  ],
  previous: {
    label: `Arrays and tuples`,
    path: `/typescript/v1/fundamentals/arrays-and-tuples`
  },
  next: {
    label: `Typing functions`,
    path: `/typescript/v1/fundamentals/function-types`
  },
  topics: [
    {
      heading: `1. any: the escape hatch that switches the checker off`,
      level: `beginner`,
      estimatedWords: 1803,
      subtopics: [
        {
          heading: `1.1 Explicit any, implicit any and noImplicitAny`,
          level: `beginner`
        },
        {
          heading: `1.2 Where any sneaks in without you typing it`,
          level: `beginner`
        },
        {
          heading: `1.3 Contagion, any[] and the runtime TypeError`,
          level: `intermediate`
        },
        {
          heading: `1.4 Legitimate uses, @ts-ignore and @ts-expect-error`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `2. unknown: the type-safe top type`,
      level: `intermediate`,
      estimatedWords: 1667,
      subtopics: [
        {
          heading: `2.1 What goes in and what comes out`,
          level: `beginner`
        },
        {
          heading: `2.2 Narrowing with typeof, instanceof, in, equality and Array.isArray`,
          level: `intermediate`
        },
        {
          heading: `2.3 Type predicates and assertion functions`,
          level: `intermediate`
        },
        {
          heading: `2.4 unknown in catch clauses and useUnknownInCatchVariables`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `3. void: functions that finish without a useful result`,
      level: `intermediate`,
      estimatedWords: 1636,
      subtopics: [
        {
          heading: `3.1 void versus undefined`,
          level: `beginner`
        },
        {
          heading: `3.2 Callback types: why () => void accepts functions that return values`,
          level: `intermediate`
        },
        {
          heading: `3.3 void in generics, Promise<void> and async functions`,
          level: `intermediate`
        },
        {
          heading: `3.4 return;, falling off the end, noImplicitReturns and the void operator`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `4. never: the type of things that cannot happen`,
      level: `intermediate`,
      estimatedWords: 1752,
      subtopics: [
        {
          heading: `4.1 Functions that never return: never versus void`,
          level: `beginner`
        },
        {
          heading: `4.2 Exhaustiveness checking with switch and assertNever`,
          level: `intermediate`
        },
        {
          heading: `4.3 Where never comes from: narrowing, unions, intersections and empty arrays`,
          level: `intermediate`
        },
        {
          heading: `4.4 Unreachable code and allowUnreachableCode`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `5. The special types side by side: top, bottom and everything near them`,
      level: `advanced`,
      estimatedWords: 1724,
      subtopics: [
        {
          heading: `5.1 Union and intersection algebra: unknown, any and never as identities and absorbers`,
          level: `advanced`
        },
        {
          heading: `5.2 {} versus object versus Object versus unknown`,
          level: `advanced`
        },
        {
          heading: `5.3 never inside conditional types and distribution`,
          level: `advanced`
        },
        {
          heading: `5.4 Choosing the right special type, and what each one emits`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `6. Advanced and real-world: safe parsing layers, assertions and migrating off any`,
      level: `advanced`,
      estimatedWords: 1759,
      subtopics: [
        {
          heading: `6.1 Assertion functions in depth`,
          level: `advanced`
        },
        {
          heading: `6.2 Type predicates, filter and inferred type predicates (TypeScript 5.5)`,
          level: `advanced`
        },
        {
          heading: `6.3 Generic defaults with unknown, Promise<void> and Promise<never>`,
          level: `advanced`
        },
        {
          heading: `6.4 Migrating a code base from any to unknown, and the strictness flags that keep it clean`,
          level: `advanced`
        }
      ]
    }
  ],
  miniProjectTitle: `Webhook dispatcher: unknown payloads in, typed events out`,
  exerciseCount: 5,
  interviewCount: 4
};
