import { ILessonOutline } from '../../ts-lesson/ts-lesson-outline.interface';

export const lessonPart: ILessonOutline = {
  slug: `writing-good-overloads`,
  course: `TypeScript`,
  module: `Advance`,
  order: 122,
  title: `Writing Good Function Overloads in TypeScript`,
  subtitle: `Decide when overloads are worth it, put them in the right order, keep the implementation honest, and know what they cost the people who call you.`,
  introduction: [
    `TypeScript function overloads let one function present several signatures, so that the type of the result depends on how it is called. That is the good part. The bad part is familiar to anyone who has read "No overload matches this call" followed by thirty indented lines, about a function which only wanted an optional second argument.`,
    `Overloads are easy to write and easy to write badly. The compiler accepts lists in the wrong order, signatures that nobody can reach, and implementations that return the wrong thing for half of the calls. None of this is reported.`,
    `What follows is a set of judgements more than a piece of syntax. When does a second signature help a caller? In what order should they stand? Which parts does the compiler verify, and which parts are left to you? You will write a fair number of overloads here, and delete a few in favour of something shorter.`
  ],
  summary: [
    `Overloads describe how the form of a call determines the type of its result, and only that.`,
    `The first matching signature wins, so order is part of the design.`,
    `The implementation signature is hidden from callers and only loosely compared with the list.`,
    `Optional parameters, unions and generics solve many cases with one signature and better error messages.`,
    `Literal arguments and option flags are where overloads do their best work.`,
    `Utility types and generic callbacks see the last signature, which should therefore be the most general one.`
  ],
  metaTitle: `TypeScript Function Overloads: How to Write Good Ones`,
  metaDescription: `Write TypeScript function overloads that help callers: signature order, the hidden implementation, literal options, simpler alternatives and tooling limits.`,
  keywords: [
    `typescript function overloads`,
    `overload signatures`,
    `implementation signature`,
    `No overload matches this call`,
    `TS2769`,
    `TS2394`,
    `overload vs union`,
    `overload vs generics`
  ],
  level: `advanced`,
  readTime: 38,
  updated: `2026-12-25`,
  versions: `TypeScript 5.0.4 (strict) · verified on Node.js 20.20.1`,
  prerequisites: [
    `Typing function parameters, return values and optional parameters.`,
    `Union types and narrowing with typeof and Array.isArray.`,
    `Basic generics, since several overloads turn out to be a generic in disguise.`
  ],
  commonMistakes: [
    `Writing overloads that all return the same type.`,
    `Putting the general signature first, which makes the others unreachable.`,
    `Treating the implementation signature as something callers can use.`,
    `Assuming that the body was checked against every overload.`,
    `Forgetting callers who hold a union or a plain boolean.`,
    `Passing an overloaded function straight to map or another generic callback.`,
    `Letting a list grow to ten signatures that differ in one type name.`
  ],
  bestPractices: [
    `Ask first whether the return type changes with the call. If it does not, use one signature.`,
    `Order from specific to general and end with the widest form.`,
    `Offer a union signature at the end when callers may not know which form they have.`,
    `Keep the body to a choice between small, fully typed functions.`,
    `Write one typed assignment and one value check for each signature.`,
    `Replace long lists with an interface and an indexed return type.`,
    `Consider two function names before two signatures.`
  ],
  faq: [
    {
      question: `Can arrow functions be overloaded in TypeScript?`,
      answer: `Not with a list of signatures in front of a body. You can declare a type with several call signatures and assign an arrow function to it, but the function's own type has to satisfy each signature, which often forces an assertion. The function keyword is simpler.`
    },
    {
      question: `How many overloads are too many?`,
      answer: `There is no limit in the compiler. If you need more than three or four, look for a pattern: a generic, a lookup interface or two separate functions usually replaces the list.`
    },
    {
      question: `Do overloads affect runtime performance?`,
      answer: `No. The signatures are erased and one function remains. The only cost at runtime is the checks you write yourself to distinguish the calls.`
    }
  ],
  furtherReading: [
    {
      label: `TypeScript Handbook: Function Overloads`,
      url: `https://www.typescriptlang.org/docs/handbook/2/functions.html#function-overloads`
    },
    {
      label: `TypeScript Handbook: Do's and Don'ts`,
      url: `https://www.typescriptlang.org/docs/handbook/declaration-files/do-s-and-don-ts.html`
    },
    {
      label: `TypeScript Handbook: Conditional Types`,
      url: `https://www.typescriptlang.org/docs/handbook/2/conditional-types.html`
    },
    {
      label: `TypeScript 4.6 release notes`,
      url: `https://www.typescriptlang.org/docs/handbook/release-notes/typescript-4-6.html`
    }
  ],
  related: [
    {
      label: `Call Signatures`,
      path: `/typescript/v1/advance/callSignatures`,
      lessonId: `call-signatures`
    },
    {
      label: `Generic functions`,
      path: `/typescript/v1/generics/genericFunctions`,
      lessonId: `generic-functions`
    },
    {
      label: `ReturnType <Type>`,
      path: `/typescript/v1/utilityType/returntype`,
      lessonId: `returntype`
    },
    {
      label: `Literal Inference Type`,
      path: `/typescript/v1/advance/literalInferenceType`,
      lessonId: `literal-inference-type`
    }
  ],
  previous: {
    label: `Exhaustiveness checking`,
    path: `/typescript/v1/advance/exhaustivenessChecking`,
    lessonId: `exhaustiveness-checking`
  },
  next: {
    label: `Aliases Type`,
    path: `/typescript/v1/advance/aliasesType`,
    lessonId: `aliases-type`
  },
  topics: [
    {
      heading: `1. What an overload promises`,
      level: `intermediate`,
      estimatedWords: 563,
      subtopics: [
        {
          heading: `1.1 The implementation is not on the list`,
          level: `intermediate`
        },
        {
          heading: `1.2 How far the implementation is checked`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `2. Order decides which signature wins`,
      level: `intermediate`,
      estimatedWords: 531,
      subtopics: [
        {
          heading: `2.1 Overlap between a general and a special object`,
          level: `advanced`
        },
        {
          heading: `2.2 What happens with any and with unions`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `3. Simpler tools that often win`,
      level: `intermediate`,
      estimatedWords: 499,
      subtopics: [
        {
          heading: `3.1 A generic that replaces a family`,
          level: `intermediate`
        },
        {
          heading: `3.2 Overloads or a conditional return type`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `4. Overloads driven by literals`,
      level: `advanced`,
      estimatedWords: 511,
      subtopics: [
        {
          heading: `4.1 Option flags that change the result`,
          level: `advanced`
        },
        {
          heading: `4.2 One map instead of ten signatures`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `5. Keeping the implementation honest`,
      level: `advanced`,
      estimatedWords: 504,
      subtopics: [
        {
          heading: `5.1 Linked arguments with a tuple union`,
          level: `advanced`
        },
        {
          heading: `5.2 Proving each signature with a check`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `6. What overloads cost your callers`,
      level: `advanced`,
      estimatedWords: 528,
      subtopics: [
        {
          heading: `6.1 ReturnType only sees the last signature`,
          level: `advanced`
        },
        {
          heading: `6.2 Splitting one overload into named functions`,
          level: `intermediate`
        }
      ]
    }
  ],
  miniProjectTitle: `A query function for a seed catalogue`,
  exerciseCount: 3,
  interviewCount: 4
};
