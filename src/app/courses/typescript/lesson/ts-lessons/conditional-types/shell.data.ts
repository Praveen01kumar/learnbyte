import { ILessonOutline } from '../../ts-lesson/ts-lesson-outline.interface';

export const lessonPart: ILessonOutline = {
  slug: `conditional-types`,
  course: `TypeScript`,
  module: `Advanced Types`,
  order: 71,
  title: `TypeScript Conditional Types: Types That Choose Between Two Answers`,
  subtitle: `Write types that answer a question, understand distribution and deferred resolution, and know when an overload or a lookup map is the better tool.`,
  introduction: [
    `TypeScript conditional types let a type depend on another type. Without them you end up describing a function as returning number | number[], and every caller has to test which one arrived, even though the caller knew the answer the moment they wrote the call.`,
    `The syntax is a ternary: A extends B ? X : Y. If A is assignable to B, the result is X, otherwise Y. That single rule carries NonNullable, Extract, ReturnType and Awaited in the standard library, and a large share of the typings you meet in npm packages.`,
    `Most confusion comes from what happens around the rule. Unions are split up, never vanishes, any gives both answers, and inside a generic function the compiler refuses to answer at all. You will see each of those happen, with the error message that goes with it.`
  ],
  summary: [
    `A conditional type picks one of two types by testing assignability.`,
    `In the true branch the compiler knows that the condition held, in the false branch it knows nothing extra.`,
    `Naked type parameters distribute over unions, which makes filters possible and sometimes surprises you.`,
    `infer names a part of the matched pattern, and since 4.7 it can carry a constraint.`,
    `never, any and boolean need attention because they are respectively empty, unchecked and a hidden union.`,
    `In generic code the answer is deferred, so convert once at the return or choose overloads or a lookup.`
  ],
  metaTitle: `TypeScript Conditional Types Explained with Examples`,
  metaDescription: `Learn TypeScript conditional types from the extends question to distribution, infer, never and any edge cases, deferred resolution and safe recursion limits.`,
  keywords: [
    `typescript conditional types`,
    `extends ternary type`,
    `distributive conditional types`,
    `conditional return type`,
    `infer keyword`,
    `never in conditional types`,
    `deferred conditional type`,
    `recursive conditional types`
  ],
  level: `advanced`,
  readTime: 35,
  updated: `2026-12-25`,
  versions: `TypeScript 5.0.4 (strict) · verified on Node.js 20.20.1 · infer with extends needs 4.7+`,
  prerequisites: [
    `Generics, including constraints such as T extends string.`,
    `Union types and literal types.`,
    `The JavaScript ternary operator, since the syntax is borrowed from it.`
  ],
  commonMistakes: [
    `Reading extends as inheritance instead of assignability.`,
    `Forgetting that a naked type parameter distributes over unions, boolean included.`,
    `Testing for never without brackets.`,
    `Expecting a runtime if to resolve a conditional type inside a generic function.`,
    `Using a chain of conditionals to map literal keys to types, where an interface and an index would do.`,
    `Letting any flow into a helper and trusting the union that comes out.`,
    `Writing recursion that wraps the recursive call and runs into the depth limit.`
  ],
  bestPractices: [
    `Phrase the condition as a question and name the alias after its answer, such as UnitOf or Remaining.`,
    `Order chained cases from specific to general and finish with never when nothing should match.`,
    `Try each helper with a union, boolean, never and any before others depend on it.`,
    `Limit the assertion in an implementation to one line and cover every branch with a test.`,
    `Prefer a lookup interface when the question is only "which key".`,
    `Use infer with extends instead of a second nested conditional.`
  ],
  faq: [
    {
      question: `Is a conditional type the same as an if statement?`,
      answer: `No. It picks a type while compiling and leaves no trace in the JavaScript. If the program has to behave differently you still write an if, and often you need both.`
    },
    {
      question: `Should I use overloads or a conditional return type?`,
      answer: `Overloads are easier to read for two or three separate cases. A conditional type fits better when the result follows a rule, when there are many cases, or when callers pass a union.`
    },
    {
      question: `Why does my conditional type return both branches?`,
      answer: `Either the input is a union and the type distributed, or the input is any. Hover over the argument to find out which. The bracket form fixes the first, and removing the any fixes the second.`
    }
  ],
  furtherReading: [
    {
      label: `TypeScript Handbook: Conditional Types`,
      url: `https://www.typescriptlang.org/docs/handbook/2/conditional-types.html`
    },
    {
      label: `TypeScript 4.7 release notes: extends constraints on infer`,
      url: `https://www.typescriptlang.org/docs/handbook/release-notes/typescript-4-7.html`
    },
    {
      label: `TypeScript 4.5 release notes: tail-recursion elimination`,
      url: `https://www.typescriptlang.org/docs/handbook/release-notes/typescript-4-5.html`
    },
    {
      label: `TypeScript Handbook: Utility Types`,
      url: `https://www.typescriptlang.org/docs/handbook/utility-types.html`
    }
  ],
  related: [
    {
      label: `Infer type`,
      path: `/typescript/v1/advancedTypes/inferType`,
      lessonId: `infer-type`
    },
    {
      label: `Extract<Type, Union>`,
      path: `/typescript/v1/utilityType/utExtractType`,
      lessonId: `ut-extract-type`
    },
    {
      label: `Exclude<UnionType, ExcludedMembers>`,
      path: `/typescript/v1/utilityType/utExcludeType`,
      lessonId: `ut-exclude-type`
    },
    {
      label: `Mapped types`,
      path: `/typescript/v1/advancedTypes/mappedTypes`,
      lessonId: `mapped-types`
    }
  ],
  previous: {
    label: `Advanced Types`,
    path: `/typescript/v1/advancedTypes`,
    lessonId: `advanced-types`
  },
  next: {
    label: `Mapped types`,
    path: `/typescript/v1/advancedTypes/mappedTypes`,
    lessonId: `mapped-types`
  },
  topics: [
    {
      heading: `1. A question with two possible types`,
      level: `beginner`,
      estimatedWords: 662,
      subtopics: [
        {
          heading: `1.1 What extends really tests`,
          level: `beginner`
        },
        {
          heading: `1.2 Chain conditions like else if`,
          level: `intermediate`
        },
        {
          heading: `1.3 What the true branch knows`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `2. Return types that depend on the argument`,
      level: `intermediate`,
      estimatedWords: 521,
      subtopics: [
        {
          heading: `2.1 Why the implementation needs an assertion`,
          level: `advanced`
        },
        {
          heading: `2.2 A lookup interface is often simpler`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `3. Distribution over unions`,
      level: `intermediate`,
      estimatedWords: 478,
      subtopics: [
        {
          heading: `3.1 Filter a union by answering never`,
          level: `intermediate`
        },
        {
          heading: `3.2 Ask about the union as a whole`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `4. Pull a type out with infer`,
      level: `intermediate`,
      estimatedWords: 456,
      subtopics: [
        {
          heading: `4.1 Unwrap a container`,
          level: `intermediate`
        },
        {
          heading: `4.2 Limit what infer may capture`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `5. never, any, boolean and unknown as input`,
      level: `advanced`,
      estimatedWords: 433,
      subtopics: [
        {
          heading: `5.1 Detect never correctly`,
          level: `advanced`
        },
        {
          heading: `5.2 Notice any before it spreads`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `6. Deferred answers and recursion`,
      level: `advanced`,
      estimatedWords: 517,
      subtopics: [
        {
          heading: `6.1 Walk nested data recursively`,
          level: `advanced`
        },
        {
          heading: `6.2 Tail recursion and the depth limit`,
          level: `advanced`
        }
      ]
    }
  ],
  miniProjectTitle: `What JSON gives you back`,
  exerciseCount: 4,
  interviewCount: 4
};
