import { ILessonOutline } from '../../ts-lesson/ts-lesson-outline.interface';

export const lessonPart: ILessonOutline = {
  slug: `return-type-void`,
  course: `TypeScript`,
  module: `Advance`,
  order: 126,
  title: `The void Return Type in TypeScript: Callbacks, Promises and Surprises`,
  subtitle: `Understand why a void callback may return a number, why your own void function may not, and what Promise<void> does and does not promise.`,
  introduction: [
    `The void return type looks like the simplest thing in TypeScript. A function that returns nothing is void, end of story. Then you pass (item) => list.push(item) to a parameter that wants a void function, and it compiles, although push clearly returns a number. An hour later you write : void on your own arrow function with the very same body, and that one is refused.`,
    `Both decisions are right, and they follow from one idea. void does not mean "returns undefined". It means "do not look at what comes back". Read it that way and the odd cases line up, including the ones that cause real damage, such as an async callback whose errors disappear.`,
    `You will see what the checker allows inside a void function, how the rule for callbacks works and where it ends, what changes with Promise<void>, and how to choose return types for callbacks in your own functions.`
  ],
  summary: [
    `void means that a result must be ignored. It makes no claim about the actual value.`,
    `A function type returning void accepts functions with any return type, while a : void annotation on a function checks its body.`,
    `The tolerance ends with unions and with Promise<void>, where normal comparison applies.`,
    `Promise<void> carries timing and errors, so dropping it has consequences that dropping void has not.`,
    `As a type argument, void lets you leave out the matching parameter, as in resolve().`,
    `Callback return types are part of your API: void for "I do not look", anything else for "your answer counts".`
  ],
  metaTitle: `TypeScript void Return Type: Callbacks and Promise<void>`,
  metaDescription: `Learn the TypeScript void return type: void vs undefined, why void callbacks may return values, Promise<void>, lost async errors and callback design tips.`,
  keywords: [
    `typescript void`,
    `void return type`,
    `void vs undefined`,
    `typescript callback type`,
    `Promise<void>`,
    `typescript void function`,
    `TS1345`,
    `void vs never`
  ],
  level: `intermediate`,
  readTime: 33,
  updated: `2026-12-26`,
  versions: `TypeScript 5.0.4 (strict) · verified on Node.js 20.20.1`,
  prerequisites: [
    `Writing typed functions and arrow functions.`,
    `Passing callbacks to methods such as forEach and map.`,
    `Basic use of promises and async functions.`
  ],
  commonMistakes: [
    `Reading void as "returns undefined" and comparing the result of a callback with undefined.`,
    `Typing callbacks as () => undefined, which rejects harmless one-line functions.`,
    `Passing async functions where void is expected and losing errors and order.`,
    `Expecting return false to end a forEach loop.`,
    `Forgetting the type argument in new Promise and then passing dummy values to resolve.`,
    `Believing that () => void | Promise<void> is as tolerant as () => void.`,
    `Making a function void although its failure is something the caller must know about.`
  ],
  bestPractices: [
    `Use void for callback results you will not read, and a precise type for results you will.`,
    `Annotate exported functions with effects as : void or Promise<void>.`,
    `Await each Promise<void>, or attach a catch if you deliberately do not wait.`,
    `Put void | Promise<void> in the type when you support async callbacks, and await the result.`,
    `Annotate functions that always throw with never.`,
    `Give callbacks named results such as "stop" when they control the flow.`,
    `Turn on the no-floating-promises rule from typescript-eslint in projects with async code.`
  ],
  faq: [
    {
      question: `Should I always write : void on functions that return nothing?`,
      answer: `On exported functions and class methods, yes. It keeps accidental return values out of your API. For short local callbacks inference is enough.`
    },
    {
      question: `Is TypeScript's void related to the void operator in JavaScript?`,
      answer: `Only by name. The operator evaluates an expression and gives undefined. The type exists during compilation and is erased. You may see both in one line, for example when void in front of a call marks a promise as ignored on purpose.`
    },
    {
      question: `Can I have a variable of type void?`,
      answer: `You can, and it accepts only undefined under strict settings. There is hardly any use for it outside of generic type arguments.`
    }
  ],
  furtherReading: [
    {
      label: `TypeScript Handbook: void and return type void`,
      url: `https://www.typescriptlang.org/docs/handbook/2/functions.html#void`
    },
    {
      label: `TypeScript Handbook: Do's and Don'ts`,
      url: `https://www.typescriptlang.org/docs/handbook/declaration-files/do-s-and-don-ts.html`
    },
    {
      label: `TypeScript 5.1 release notes`,
      url: `https://www.typescriptlang.org/docs/handbook/release-notes/typescript-5-1.html`
    },
    {
      label: `MDN: void operator`,
      url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/void`
    },
    {
      label: `typescript-eslint: no-floating-promises`,
      url: `https://typescript-eslint.io/rules/no-floating-promises/`
    }
  ],
  related: [
    {
      label: `Functions`,
      path: `/typescript/v1/functions`,
      lessonId: `functions`
    },
    {
      label: `Arrow functions`,
      path: `/typescript/v1/functions/arrowFunctions`,
      lessonId: `arrow-functions`
    },
    {
      label: `any, unknown, never and void`,
      path: `/typescript/v1/fundamentals/any-unknown-never-void`,
      lessonId: `any-unknown-never-void`
    },
    {
      label: `Awaited<Type>`,
      path: `/typescript/v1/utilityType/awaitedType`,
      lessonId: `awaited-type`
    }
  ],
  previous: {
    label: `Literal Inference Type`,
    path: `/typescript/v1/advance/literalInferenceType`,
    lessonId: `literal-inference-type`
  },
  next: {
    label: `Typing promises and async/await`,
    path: `/typescript/v1/asyncAndErrors/asyncTyping`,
    lessonId: `async-typing`
  },
  topics: [
    {
      heading: `1. A return type for functions that act`,
      level: `beginner`,
      estimatedWords: 533,
      subtopics: [
        {
          heading: `1.1 What you may write inside`,
          level: `beginner`
        },
        {
          heading: `1.2 void and undefined are not the same type`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `2. Where void appears without being written`,
      level: `beginner`,
      estimatedWords: 478,
      subtopics: [
        {
          heading: `2.1 Using a result that is not there`,
          level: `beginner`
        },
        {
          heading: `2.2 void against never`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `3. Why a void callback may return something`,
      level: `intermediate`,
      estimatedWords: 538,
      subtopics: [
        {
          heading: `3.1 Your own annotation is stricter`,
          level: `intermediate`
        },
        {
          heading: `3.2 Where the tolerance ends`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `4. Designing callbacks: void or something better`,
      level: `intermediate`,
      estimatedWords: 484,
      subtopics: [
        {
          heading: `4.1 Letting the callback stop the loop`,
          level: `intermediate`
        },
        {
          heading: `4.2 Callbacks that may return a cleanup`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `5. Promise<void>: finished, with nothing to say`,
      level: `intermediate`,
      estimatedWords: 495,
      subtopics: [
        {
          heading: `5.1 Async functions in void positions`,
          level: `intermediate`
        },
        {
          heading: `5.2 Errors that escape through void`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `6. void in classes, constructors of promises and generics`,
      level: `advanced`,
      estimatedWords: 508,
      subtopics: [
        {
          heading: `6.1 Messages with and without a payload`,
          level: `advanced`
        },
        {
          heading: `6.2 Overriding a void method`,
          level: `advanced`
        }
      ]
    }
  ],
  miniProjectTitle: `Closing time at the lighthouse museum`,
  exerciseCount: 3,
  interviewCount: 4
};
