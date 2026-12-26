import { ILessonOutline } from '../../ts-lesson/ts-lesson-outline.interface';

export const lessonPart: ILessonOutline = {
  slug: `type-guards`,
  course: `TypeScript`,
  module: `Type Guards`,
  order: 62,
  title: `TypeScript Type Guards: Every Way to Narrow a Type`,
  subtitle: `A tour of all the checks the compiler understands, from typeof to assertion functions, and a clear idea of which one to reach for.`,
  introduction: [
    `A parameter typed string | number is honest and annoying at the same time. Honest, because callers really do send both. Annoying, because the moment you type a dot after it the compiler offers only the handful of methods both types share. TypeScript type guards are how you get from "one of these" to "this one": ordinary runtime checks that the compiler also understands.`,
    `No special syntax is involved in most of them. You write the if statement you would have written in JavaScript, and inside the branch the variable has a smaller, more useful type. The checker reads your control flow the way a careful reviewer would, and it remembers what each test proved.`,
    `This lesson walks through every kind of check that narrows, one after another, so you can pick the right one without guessing. The typeof, instanceof and user-defined guards each have a lesson of their own with the finer details. Here you get the whole toolbox, plus the places where narrowing quietly stops working.`
  ],
  summary: [
    `A type guard is a normal condition that also removes members from a union for the compiler.`,
    `The checker follows control flow, so return, throw, && and || all influence the type on the next line.`,
    `typeof suits primitives, instanceof suits classes, in suits plain objects, and === suits literals and null.`,
    `Truthiness removes null and undefined, but it treats 0 and "" as missing too.`,
    `Predicates narrow by returning true, assertion functions narrow by not throwing.`,
    `Narrowing ends where the value might have changed, and a const copy brings it back.`
  ],
  metaTitle: `TypeScript Type Guards Explained: All Narrowing Tools`,
  metaDescription: `Learn how TypeScript type guards narrow unions with typeof, instanceof, in, equality, truthiness, predicates and assertion functions, and when they fail.`,
  keywords: [
    `typescript type guards`,
    `type narrowing`,
    `in operator narrowing`,
    `truthiness narrowing`,
    `equality narrowing`,
    `assertion functions`,
    `control flow analysis`,
    `type predicate`
  ],
  level: `intermediate`,
  readTime: 33,
  updated: `2026-12-25`,
  versions: `TypeScript 5.0.4 (strict) · verified on Node.js 20.20.1 · in on unlisted properties needs 4.9+, aliased conditions need 4.4+`,
  prerequisites: [
    `Union types such as string | number, at least at reading level.`,
    `JavaScript comparison operators, truthy and falsy values.`,
    `Functions with typed parameters and strict mode switched on.`
  ],
  commonMistakes: [
    `Replacing a check with as because it is shorter.`,
    `Using truthiness on numbers and strings, and losing 0 and "" on the way.`,
    `Forgetting that typeof null is "object" before using in or reading a property.`,
    `Extracting a check into a function that returns boolean and expecting callers to benefit.`,
    `Annotating a stored condition with : boolean, which disconnects it from the variable.`,
    `Testing for the null case without leaving the function, so the null flows on.`,
    `Relying on a narrowed let variable inside a callback.`
  ],
  bestPractices: [
    `Handle the odd cases first and return early, so the main path has the precise type.`,
    `Prefer !== undefined and != null over bare truthiness when zero or an empty string is valid.`,
    `Give your own object unions a literal tag and keep in for foreign data.`,
    `Declare predicates and assertion functions once and reuse them, with tests for values that must fail.`,
    `Copy a looked-up value to a const before testing it.`,
    `Put the check next to the use. The further apart they are, the easier it is for a change to come between them.`
  ],
  faq: [
    {
      question: `Do type guards exist in the compiled JavaScript?`,
      answer: `The conditions do, because you wrote them as ordinary code. The type-level parts, such as value is string in a signature, are erased and leave a function that returns a boolean.`
    },
    {
      question: `Which type guard should I use first?`,
      answer: `Match it to the data. Use typeof for primitives, === for null, undefined and literal values, instanceof for class instances, a tag property for your own object unions, in for object types you cannot change, and a predicate when you need the same check in several places.`
    },
    {
      question: `Why does my type guard not narrow in the else branch?`,
      answer: `The false branch only removes types that would certainly have passed. If the condition can be false for other reasons, for example because you also tested a length, the type stays in the union.`
    }
  ],
  furtherReading: [
    {
      label: `TypeScript Handbook: Narrowing`,
      url: `https://www.typescriptlang.org/docs/handbook/2/narrowing.html`
    },
    {
      label: `TypeScript 4.4: control flow analysis of aliased conditions`,
      url: `https://www.typescriptlang.org/docs/handbook/release-notes/typescript-4-4.html`
    },
    {
      label: `TypeScript 4.9: unlisted property narrowing with in`,
      url: `https://www.typescriptlang.org/docs/handbook/release-notes/typescript-4-9.html`
    },
    {
      label: `TypeScript 3.7: assertion functions`,
      url: `https://www.typescriptlang.org/docs/handbook/release-notes/typescript-3-7.html`
    },
    {
      label: `MDN: the in operator`,
      url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/in`
    }
  ],
  related: [
    {
      label: `typeof type guards`,
      path: `/typescript/v1/typeGuards/typeofTypeGuards`,
      lessonId: `typeof-type-guards`
    },
    {
      label: `instanceof type guards`,
      path: `/typescript/v1/typeGuards/instanceofTypeGuards`,
      lessonId: `instanceof-type-guards`
    },
    {
      label: `User-defined type guards`,
      path: `/typescript/v1/typeGuards/userDefinedTypeGuards`,
      lessonId: `user-defined-type-guards`
    },
    {
      label: `Discriminated unions`,
      path: `/typescript/v1/unionAndIntersectionTypes/discriminatedUnions`,
      lessonId: `discriminated-unions`
    }
  ],
  previous: {
    label: `Definite assignment assertions`,
    path: `/typescript/v1/typeInference/definiteAssignmentAssertions`,
    lessonId: `definite-assignment-assertions`
  },
  next: {
    label: `typeof type guards`,
    path: `/typescript/v1/typeGuards/typeofTypeGuards`,
    lessonId: `typeof-type-guards`
  },
  topics: [
    {
      heading: `1. What a type guard is`,
      level: `beginner`,
      estimatedWords: 575,
      subtopics: [
        {
          heading: `1.1 Narrowing follows return, throw and else`,
          level: `beginner`
        },
        {
          heading: `1.2 Assignments narrow too`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `2. Guards built on typeof, instanceof and Array.isArray`,
      level: `beginner`,
      estimatedWords: 457,
      subtopics: [
        {
          heading: `2.1 instanceof for values made by a class`,
          level: `beginner`
        },
        {
          heading: `2.2 Combining checks with && and ||`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `3. Truthiness and equality checks`,
      level: `beginner`,
      estimatedWords: 441,
      subtopics: [
        {
          heading: `3.1 The zero and empty string trap`,
          level: `beginner`
        },
        {
          heading: `3.2 Comparing two variables with each other`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `4. The in operator`,
      level: `intermediate`,
      estimatedWords: 479,
      subtopics: [
        {
          heading: `4.1 Properties the type never mentioned`,
          level: `intermediate`
        },
        {
          heading: `4.2 Why a tag beats a property check`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `5. Writing your own guard functions`,
      level: `intermediate`,
      estimatedWords: 499,
      subtopics: [
        {
          heading: `5.1 Predicates in array methods`,
          level: `intermediate`
        },
        {
          heading: `5.2 Assertion functions that throw`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `6. Where narrowing stops working`,
      level: `advanced`,
      estimatedWords: 479,
      subtopics: [
        {
          heading: `6.1 Checks stored in a constant`,
          level: `intermediate`
        },
        {
          heading: `6.2 Properties reached through a variable key`,
          level: `advanced`
        }
      ]
    }
  ],
  miniProjectTitle: `Customs desk for mixed parcels`,
  exerciseCount: 4,
  interviewCount: 4
};
