import { ILessonOutline } from '../../ts-lesson/ts-lesson-outline.interface';

export const lessonPart: ILessonOutline = {
  slug: `enums`,
  course: `TypeScript`,
  module: `Enums`,
  order: 35,
  title: `TypeScript Enums: Named Constants, Their Runtime Objects and When to Use Them`,
  subtitle: `Learn how enums give a fixed set of values real names, what JavaScript they turn into, and when a union of literals does the job better.`,
  introduction: [
    `TypeScript enums solve a problem you can find in almost any old codebase: a function call such as setStatus(3). What is three? You open the function, find a comment from years ago, and discover that three used to mean cancelled but now means refunded. The number was never the point. The meaning was, and nobody wrote it down in a place the compiler could read.`,
    `An enum gives a fixed set of values one name each and groups those names under a common type. You write TicketStatus.Refunded, the editor lists the other choices, and the compiler objects when somebody passes a value that is not on the list.`,
    `Enums are also one of the few TypeScript features that leave something behind in the JavaScript. That has consequences, good and bad, and it is the reason experienced teams argue about them. This lesson walks through the whole picture. Numeric enums, string enums, computed members and reverse mapping each get a closer look in the lessons that follow.`
  ],
  summary: [
    `An enum declares a type and a runtime object with a single statement.`,
    `Automatic values start at 0 and count up. String values must be written out.`,
    `Every member is also a type, which makes exhaustive switches and discriminated unions possible.`,
    `Two enums never match each other, even with equal values.`,
    `The enum object lets you list and validate values at runtime, with extra care for the reverse entries of numeric enums.`,
    `const enum removes the object, while unions and as const objects avoid enums altogether.`
  ],
  metaTitle: `TypeScript Enums Explained with Runtime Output`,
  metaDescription: `Learn TypeScript enums from first declaration to const enums: numeric and string members, emitted JavaScript, safe parsing, and the alternatives to enums.`,
  keywords: [
    `typescript enums`,
    `enum in typescript`,
    `typescript enum example`,
    `const enum`,
    `enum vs union type`,
    `iterate enum typescript`,
    `enum type guard`
  ],
  level: `beginner`,
  readTime: 31,
  updated: `2026-12-25`,
  versions: `TypeScript 5.0.4 (strict) · verified on Node.js 20.20.1 · all enum members have their own type since 5.0`,
  prerequisites: [
    `Type annotations and basic object types.`,
    `Union types such as "small" | "large", at least by sight.`,
    `JavaScript objects, switch statements and Object.values.`
  ],
  commonMistakes: [
    `Testing an optional numeric enum for truthiness, so that the member with value 0 counts as missing.`,
    `Turning input into an enum with as and calling that validation.`,
    `Iterating over a numeric enum with Object.values and getting the names in the result as well.`,
    `Reordering members whose automatic numbers are already stored somewhere.`,
    `Adding a default branch to a switch that could have been exhaustive.`,
    `Sprinkling the raw string values through the code instead of the member names.`,
    `Publishing const enums in a library's type declarations.`
  ],
  bestPractices: [
    `Prefer string values when the value is stored, sent or logged.`,
    `Give explicit numbers to numeric members that leave the process.`,
    `Convert outside data once, with a guard that checks against the enum object.`,
    `Use Record with the enum as the key for labels, prices and other plain data.`,
    `Leave default out of switches over enums and declare the return type.`,
    `Keep an enum small and about one question. Two concepts in one enum lead to impossible combinations.`,
    `Decide per project whether closed sets are enums or literal unions, and write the decision down.`
  ],
  faq: [
    {
      question: `Should I use enums in new TypeScript code?`,
      answer: `You can. They are stable and supported. Many teams default to unions of string literals because these are lighter and need no import, and pick enums when they want one named, runtime-visible source for a set of values. Consistency within the project matters more than the choice.`
    },
    {
      question: `Can I add methods to an enum?`,
      answer: `Not in the declaration itself. You can write a namespace with the same name to attach functions, but a plain function that takes the enum as a parameter is easier to find and to import.`
    },
    {
      question: `Can an enum extend another enum?`,
      answer: `No, there is no extends for enums. Combine them in a union type if a function should accept members of both, or build a const object by spreading two others.`
    }
  ],
  furtherReading: [
    {
      label: `TypeScript Handbook: Enums`,
      url: `https://www.typescriptlang.org/docs/handbook/enums.html`
    },
    {
      label: `TypeScript 5.0 release notes: enums are union enums`,
      url: `https://www.typescriptlang.org/docs/handbook/release-notes/typescript-5-0.html`
    },
    {
      label: `TSConfig reference: preserveConstEnums`,
      url: `https://www.typescriptlang.org/tsconfig#preserveConstEnums`
    },
    {
      label: `TSConfig reference: isolatedModules`,
      url: `https://www.typescriptlang.org/tsconfig#isolatedModules`
    },
    {
      label: `MDN: Object.values`,
      url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/values`
    }
  ],
  related: [
    {
      label: `Numeric enums`,
      path: `/typescript/v1/enums/numericEnums`,
      lessonId: `numeric-enums`
    },
    {
      label: `String enums`,
      path: `/typescript/v1/enums/stringEnums`,
      lessonId: `string-enums`
    },
    {
      label: `Exhaustiveness checking`,
      path: `/typescript/v1/advance/exhaustivenessChecking`,
      lessonId: `exhaustiveness-checking`
    },
    {
      label: `Union types`,
      path: `/typescript/v1/unionAndIntersectionTypes/unionTypes`,
      lessonId: `union-types`
    }
  ],
  previous: {
    label: `Generic utilities`,
    path: `/typescript/v1/generics/genericUtilities`,
    lessonId: `generic-utilities`
  },
  next: {
    label: `Numeric enums`,
    path: `/typescript/v1/enums/numericEnums`,
    lessonId: `numeric-enums`
  },
  topics: [
    {
      heading: `1. A fixed set of choices with names`,
      level: `beginner`,
      estimatedWords: 549,
      subtopics: [
        {
          heading: `1.1 Reading the members like properties`,
          level: `beginner`
        },
        {
          heading: `1.2 One declaration, a type and a value`,
          level: `beginner`
        }
      ]
    },
    {
      heading: `2. Giving members their values`,
      level: `beginner`,
      estimatedWords: 515,
      subtopics: [
        {
          heading: `2.1 The falsy first member`,
          level: `beginner`
        },
        {
          heading: `2.2 Mixing numbers and strings in one enum`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `3. What an enum becomes in JavaScript`,
      level: `intermediate`,
      estimatedWords: 515,
      subtopics: [
        {
          heading: `3.1 Listing the members`,
          level: `intermediate`
        },
        {
          heading: `3.2 One helper for every enum`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `4. Enums in decisions`,
      level: `intermediate`,
      estimatedWords: 441,
      subtopics: [
        {
          heading: `4.1 A lookup table instead of a switch`,
          level: `intermediate`
        },
        {
          heading: `4.2 A member as a tag`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `5. Values that arrive from outside`,
      level: `intermediate`,
      estimatedWords: 480,
      subtopics: [
        {
          heading: `5.1 Checking numbers`,
          level: `intermediate`
        },
        {
          heading: `5.2 From a member name to a member`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `6. Const enums and the alternatives`,
      level: `advanced`,
      estimatedWords: 523,
      subtopics: [
        {
          heading: `6.1 const enum disappears`,
          level: `advanced`
        },
        {
          heading: `6.2 An object with as const`,
          level: `advanced`
        }
      ]
    }
  ],
  miniProjectTitle: `Kennel booking desk`,
  exerciseCount: 3,
  interviewCount: 4
};
