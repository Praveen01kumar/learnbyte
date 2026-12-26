import { ILessonOutline } from '../../ts-lesson/ts-lesson-outline.interface';

export const lessonPart: ILessonOutline = {
  slug: `non-null-assertion`,
  course: `TypeScript`,
  module: `Advance`,
  order: 117,
  title: `The Non-null Assertion Operator in TypeScript: What Postfix ! Does and What to Use Instead`,
  subtitle: `One character removes null and undefined from a type and checks nothing. Learn to read it, to replace it, and to recognise the few places where it is fine.`,
  introduction: [
    `The non-null assertion operator is a single exclamation mark after an expression: order.customer!.name. You meet it in the moment when the compiler says "possibly undefined", you are sure that it is wrong, and there is a meeting in five minutes. One keystroke and the build is green.`,
    `Sometimes you really are right. The compiler does not know your data, and it can miss facts that you can prove in a sentence. At other times you were right in March, and somebody changed the code in June. The operator does not tell the two apart, because it leaves nothing in the running program that could.`,
    `So it is worth knowing precisely what this character does to a type, how it reads next to its lookalikes, which situations tempt people into it, and which replacement fits each of them. Usually the replacement is not longer, just more honest.`
  ],
  summary: [
    `Postfix ! removes null and undefined from the type of one expression and vanishes from the output.`,
    `If the claim is wrong, the program crashes later or continues with NaN and the word undefined.`,
    `Within an optional chain the mark leaves the short circuit intact, at the end of the chain it cancels the protection.`,
    `Map lookups, find, DOM queries and regular expressions are the usual temptations, and each has a clean alternative.`,
    `Defaults, early returns, throwing helpers and assertion functions let the code show what the mark only claims.`,
    `Better types remove the need altogether, and a lint rule keeps the rest visible.`
  ],
  metaTitle: `Non-null Assertion Operator (!) in TypeScript Explained`,
  metaDescription: `Learn what the TypeScript non-null assertion operator does, why postfix ! fails at runtime, how it mixes with optional chaining, and safer replacements.`,
  keywords: [
    `non-null assertion operator`,
    `typescript exclamation mark`,
    `postfix ! typescript`,
    `object is possibly undefined`,
    `TS2532`,
    `no-non-null-assertion`,
    `assertion function`,
    `optional chaining vs non-null`
  ],
  level: `intermediate`,
  readTime: 35,
  updated: `2026-12-25`,
  versions: `TypeScript 5.0.4 (strict) · verified on Node.js 20.20.1 · NonNullable result for generics as described from 4.8+, optional chaining behaviour from 3.9+`,
  prerequisites: [
    `strictNullChecks, and what string | undefined means.`,
    `Optional chaining (?.) and nullish coalescing (??).`,
    `Functions with generic parameters, at a basic level.`
  ],
  commonMistakes: [
    `Using the mark as the standard reaction to "possibly undefined".`,
    `Taking it for a runtime check or a default value.`,
    `Writing it at the end of an optional chain.`,
    `Asserting on results of find, get or querySelector whose content depends on data.`,
    `Leaving marks in calculations, where the result is a silent NaN.`,
    `Replacing marks by ?. everywhere and turning crashes into buttons that do nothing.`,
    `Keeping marks after the type has been corrected, where they hide future errors.`
  ],
  bestPractices: [
    `Decide first what should happen when the value is missing, then pick ??, ?., an early return or throw.`,
    `Look a value up once, store it in a const, and test the const.`,
    `Keep one tested helper that throws with a meaningful message.`,
    `Give filter a type predicate when you remove gaps from a list.`,
    `Express certainty in the type: tagged unions, tuples with a first element, required fields.`,
    `Switch on no-non-null-assertion and demand a reason for every exception.`,
    `Clear up old marks where a wrong value would do the most damage.`
  ],
  faq: [
    {
      question: `Is the non-null assertion the same as casting with as?`,
      answer: `It is a special case. value! has the same effect as asserting the type without null and undefined, but you do not have to repeat the type, and you cannot accidentally change another part of it. Neither of them checks anything.`
    },
    {
      question: `Why does TypeScript not see that my value cannot be null?`,
      answer: `The compiler considers types and control flow within a function. It does not know what your database contains, that has and get are related, or what another function checked. Put the knowledge into a type or a check it can see, and the message goes away.`
    },
    {
      question: `Does ! make the code faster than a check?`,
      answer: `You save one comparison, which you will not be able to measure. A check at the edge of the program is free for practical purposes, and the time you spend looking for a wrong undefined is not.`
    }
  ],
  furtherReading: [
    {
      label: `TypeScript Handbook: Non-null assertion operator`,
      url: `https://www.typescriptlang.org/docs/handbook/2/everyday-types.html#non-null-assertion-operator-postfix-`
    },
    {
      label: `TypeScript 2.0 release notes`,
      url: `https://www.typescriptlang.org/docs/handbook/release-notes/typescript-2-0.html`
    },
    {
      label: `TypeScript 3.7 release notes: assertion functions`,
      url: `https://www.typescriptlang.org/docs/handbook/release-notes/typescript-3-7.html`
    },
    {
      label: `typescript-eslint: no-non-null-assertion`,
      url: `https://typescript-eslint.io/rules/no-non-null-assertion/`
    },
    {
      label: `MDN: Optional chaining`,
      url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Optional_chaining`
    }
  ],
  related: [
    {
      label: `Definite assignment assertions`,
      path: `/typescript/v1/typeInference/definiteAssignmentAssertions`,
      lessonId: `definite-assignment-assertions`
    },
    {
      label: `strictNullChecks on Type`,
      path: `/typescript/v1/advance/strictnullchecksOnType`,
      lessonId: `strictnullchecks-on-type`
    },
    {
      label: `Type widening and narrowing`,
      path: `/typescript/v1/typeInference/typeWideningAndNarrowing`,
      lessonId: `type-widening-and-narrowing`
    },
    {
      label: `User-defined type guards`,
      path: `/typescript/v1/typeGuards/userDefinedTypeGuards`,
      lessonId: `user-defined-type-guards`
    }
  ],
  previous: {
    label: `Unknown Function`,
    path: `/typescript/v1/advance/unknownFunction`,
    lessonId: `unknown-function`
  },
  next: {
    label: `strictNullChecks on Type`,
    path: `/typescript/v1/advance/strictnullchecksOnType`,
    lessonId: `strictnullchecks-on-type`
  },
  topics: [
    {
      heading: `1. What the postfix exclamation mark does`,
      level: `beginner`,
      estimatedWords: 460,
      subtopics: [
        {
          heading: `1.1 Only null and undefined are removed`,
          level: `beginner`
        },
        {
          heading: `1.2 Nothing is checked at runtime`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `2. Typical places where people reach for it`,
      level: `beginner`,
      estimatedWords: 601,
      subtopics: [
        {
          heading: `2.1 Map lookups after has`,
          level: `beginner`
        },
        {
          heading: `2.2 Elements on a page`,
          level: `intermediate`
        },
        {
          heading: `2.3 Regular expression groups`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `3. Reading it next to its lookalikes`,
      level: `intermediate`,
      estimatedWords: 474,
      subtopics: [
        {
          heading: `3.1 Mixed with optional chaining`,
          level: `advanced`
        },
        {
          heading: `3.2 On the left side of an assignment`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `4. How an assertion goes bad`,
      level: `intermediate`,
      estimatedWords: 402,
      subtopics: [
        {
          heading: `4.1 Quiet failures without an exception`,
          level: `intermediate`
        },
        {
          heading: `4.2 Marks that are no longer needed`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `5. Replacing the mark with code that knows`,
      level: `intermediate`,
      estimatedWords: 549,
      subtopics: [
        {
          heading: `5.1 A helper that insists`,
          level: `intermediate`
        },
        {
          heading: `5.2 An assertion function for the lines below`,
          level: `advanced`
        },
        {
          heading: `5.3 Filtering out the gaps`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `6. When the mark is acceptable, and keeping it under control`,
      level: `advanced`,
      estimatedWords: 480,
      subtopics: [
        {
          heading: `6.1 Types that make it superfluous`,
          level: `advanced`
        },
        {
          heading: `6.2 Cleaning up an existing code base`,
          level: `intermediate`
        }
      ]
    }
  ],
  miniProjectTitle: `Luggage locker desk`,
  exerciseCount: 4,
  interviewCount: 4
};
