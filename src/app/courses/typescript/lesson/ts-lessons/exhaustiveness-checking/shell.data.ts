import { ILessonOutline } from '../../ts-lesson/ts-lesson-outline.interface';

export const lessonPart: ILessonOutline = {
  slug: `exhaustiveness-checking`,
  course: `TypeScript`,
  module: `Advance`,
  order: 121,
  title: `Exhaustiveness Checking in TypeScript: Never Miss a Case Again`,
  subtitle: `Make the compiler list every place that has to change when a union grows, with never, satisfies, Record tables and one lint rule.`,
  introduction: [
    `Six months ago you wrote a radio player with three sources: fm, stream and podcast. Today somebody adds "cassette" for fun. The type changes in one line. The code that depends on it is spread over nine files, and some of these nine switch statements silently do nothing for a word they have never seen.`,
    `Exhaustiveness checking turns that search into a list of errors. You write each decision in such a way that the compiler has to prove that all members of the union are covered. When the union grows, the proof fails exactly where something is missing, before the code runs.`,
    `There are several techniques for it, from an annotated return type to a lint rule for the entire project. They differ in what you have to write, in how good the message is, and in what happens at runtime if an unexpected value does arrive. After this lesson you will know which to use where, and also when a default branch is the right answer.`
  ],
  summary: [
    `After all members have been handled, the variable has the type never, and you can have that checked.`,
    `Return types, assertNever, satisfies never and Record each make a gap visible.`,
    `Only assertNever and explicit throws also protect you at runtime.`,
    `Two unions are checked by nesting, by a grid, or by a joined literal.`,
    `A default is a statement about the future, so use it deliberately.`,
    `The reward comes when the union grows and the compiler writes your task list.`
  ],
  metaTitle: `Exhaustiveness Checking in TypeScript with never`,
  metaDescription: `Learn TypeScript exhaustiveness checking with never, assertNever, satisfies never, Record tables and lint rules, so a new union member can never be forgotten.`,
  keywords: [
    `exhaustiveness checking`,
    `typescript never`,
    `assertNever`,
    `satisfies never`,
    `exhaustive switch typescript`,
    `switch-exhaustiveness-check`,
    `record exhaustive`,
    `noImplicitReturns`
  ],
  level: `advanced`,
  readTime: 44,
  updated: `2026-12-25`,
  versions: `TypeScript 5.0.4 (strict) · verified on Node.js 20.20.1 · satisfies needs 4.9+`,
  prerequisites: [
    `Literal unions and discriminated unions.`,
    `Narrowing in switch and if.`,
    `Record<Keys, Value> as a type for lookup tables.`
  ],
  commonMistakes: [
    `Trusting the compiler to warn about incomplete switches in void functions.`,
    `Adding a default with a harmless value and hiding each new member.`,
    `Writing as never, which forces the check to succeed.`,
    `Expecting satisfies never to do something at runtime.`,
    `Typing tables with string as the key.`,
    `Comparing combinations with && and wondering why something is left over.`,
    `Forgetting the annotated return type and getting undefined in the inferred type.`
  ],
  bestPractices: [
    `Annotate return types of functions with a switch over a union.`,
    `Use Record for each mapping from a literal to a value.`,
    `Keep one assertNever helper in the project and put the value into the message.`,
    `Turn on noImplicitReturns and the lint rule for exhaustive switches.`,
    `Write a default only with a reason that will still hold for new members.`,
    `Narrow parameters with Exclude when a function is not responsible for all members.`,
    `Add the new member first and let the errors guide the rest of the change.`
  ],
  faq: [
    {
      question: `Do I need a library for this?`,
      answer: `No. never, satisfies and Record are part of the language. The lint rule is an optional addition that finds switches in which you forgot the check.`
    },
    {
      question: `What if I use a TypeScript version older than 4.9?`,
      answer: `Then satisfies is not available. A variable of type never or the assertNever function does the same and works in all versions with strict checks.`
    },
    {
      question: `Does the check also work in JavaScript files?`,
      answer: `With checkJs and JSDoc types, yes, for the return type and for a helper with a never parameter. The JSDoc @satisfies tag has been available since TypeScript 5.0.`
    }
  ],
  furtherReading: [
    {
      label: `TypeScript Handbook: Exhaustiveness checking`,
      url: `https://www.typescriptlang.org/docs/handbook/2/narrowing.html#exhaustiveness-checking`
    },
    {
      label: `TypeScript 4.9: the satisfies operator`,
      url: `https://www.typescriptlang.org/docs/handbook/release-notes/typescript-4-9.html`
    },
    {
      label: `TSConfig reference: noImplicitReturns`,
      url: `https://www.typescriptlang.org/tsconfig#noImplicitReturns`
    },
    {
      label: `typescript-eslint: switch-exhaustiveness-check`,
      url: `https://typescript-eslint.io/rules/switch-exhaustiveness-check`
    },
    {
      label: `TypeScript Handbook: Record`,
      url: `https://www.typescriptlang.org/docs/handbook/utility-types.html#recordkeys-type`
    }
  ],
  related: [
    {
      label: `Discriminated unions`,
      path: `/typescript/v1/unionAndIntersectionTypes/discriminatedUnions`,
      lessonId: `discriminated-unions`
    },
    {
      label: `Union types`,
      path: `/typescript/v1/unionAndIntersectionTypes/unionTypes`,
      lessonId: `union-types`
    },
    {
      label: `any, unknown, never and void`,
      path: `/typescript/v1/fundamentals/any-unknown-never-void`,
      lessonId: `any-unknown-never-void`
    },
    {
      label: `Record<Keys, Type>`,
      path: `/typescript/v1/utilityType/recordType`,
      lessonId: `record-type`
    }
  ],
  previous: {
    label: `Ambients Declaration`,
    path: `/typescript/v1/advance/ambientsDeclaration`,
    lessonId: `ambients-declaration`
  },
  next: {
    label: `Writing Good Overloads`,
    path: `/typescript/v1/advance/writingGoodOverloads`,
    lessonId: `writing-good-overloads`
  },
  topics: [
    {
      heading: `1. What is left over is never`,
      level: `beginner`,
      estimatedWords: 522,
      subtopics: [
        {
          heading: `1.1 The return type as a simple check`,
          level: `beginner`
        },
        {
          heading: `1.2 How the checker gets to never`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `2. The assertNever helper`,
      level: `intermediate`,
      estimatedWords: 477,
      subtopics: [
        {
          heading: `2.1 When an impossible value does arrive`,
          level: `intermediate`
        },
        {
          heading: `2.2 Failing softly in the user interface`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `3. satisfies never and other short forms`,
      level: `intermediate`,
      estimatedWords: 437,
      subtopics: [
        {
          heading: `3.1 Throwing and checking in one line`,
          level: `intermediate`
        },
        {
          heading: `3.2 if chains and conditional expressions`,
          level: `beginner`
        }
      ]
    },
    {
      heading: `4. Tables that must be complete`,
      level: `intermediate`,
      estimatedWords: 474,
      subtopics: [
        {
          heading: `4.1 satisfies keeps the exact values`,
          level: `intermediate`
        },
        {
          heading: `4.2 Is my list complete?`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `5. Compiler options and the lint rule`,
      level: `advanced`,
      estimatedWords: 481,
      subtopics: [
        {
          heading: `5.1 Is a default good or bad?`,
          level: `intermediate`
        },
        {
          heading: `5.2 Enums are checked in the same way`,
          level: `beginner`
        }
      ]
    },
    {
      heading: `6. Two unions at once and matching functions`,
      level: `advanced`,
      estimatedWords: 508,
      subtopics: [
        {
          heading: `6.1 A match function`,
          level: `advanced`
        },
        {
          heading: `6.2 Handling only part of a union on purpose`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `7. Making it work in a growing codebase`,
      level: `advanced`,
      estimatedWords: 485,
      subtopics: [
        {
          heading: `7.1 Which technique for which place`,
          level: `advanced`
        },
        {
          heading: `7.2 Exhaustive checks without a tag`,
          level: `intermediate`
        }
      ]
    }
  ],
  miniProjectTitle: `Rules for a museum audio guide`,
  exerciseCount: 4,
  interviewCount: 5
};
