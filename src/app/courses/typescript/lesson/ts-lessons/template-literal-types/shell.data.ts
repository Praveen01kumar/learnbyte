import { ILessonOutline } from '../../ts-lesson/ts-lesson-outline.interface';

export const lessonPart: ILessonOutline = {
  slug: `template-literal-types`,
  course: `TypeScript`,
  module: `Advanced Types`,
  order: 77,
  title: `Template Literal Types in TypeScript: Patterns, Unions and Typed Strings`,
  subtitle: `Describe the exact spelling of ids, routes, event names and object keys, and learn where the compiler stops and a runtime check has to take over.`,
  introduction: [
    `Template literal types let you describe how a string is put together. Plenty of strings in a program are not free text: an order code starts with a letter and a dash, a topic name has three parts, a style value ends in a unit. Type all of them as string and the compiler accepts "ordr-17", an empty string and yesterday's weather report with the same calm.`,
    `A union of literals solves the small cases. You write down four allowed words and you are done. It breaks down when the words are built from parts, because then you are typing out combinations by hand, and it cannot work at all when one part is an arbitrary number or name.`,
    `This lesson treats the feature as a subject of its own. You will see how unions multiply, what a hole of type number really accepts (there are surprises), how text travels from a function argument into a type, and how to describe routes, events and object keys. The last topic is about the part people skip: a type says nothing about a string that arrives at runtime, so you need a check that says the same thing as the type.`
  ],
  summary: [
    `A template literal type describes strings made of fixed text and typed holes, and it disappears at compile time.`,
    `Literal holes are expanded into a union with every combination, up to a limit of fewer than 100,000 members.`,
    `number, bigint and string holes stay open and act as a pattern. The number hole follows the rules of Number, the bigint hole wants whole numbers without padding.`,
    `Template expressions are string by default and keep their shape through context or as const.`,
    `Pattern index signatures and mapped types turn templates into typed event tables, routes and column names.`,
    `Strings from outside need a predicate that is at least as strict as the type.`
  ],
  metaTitle: `Template Literal Types in TypeScript: Practical Guide`,
  metaDescription: `Learn template literal types in TypeScript: unions that multiply, number and string patterns, typed routes and events, generated keys and runtime checks.`,
  keywords: [
    `template literal types`,
    `typescript template literal types`,
    `string pattern types`,
    `typed routes typescript`,
    `typed event names`,
    `pattern index signature`,
    `union cross product`,
    `TS2590`
  ],
  level: `advanced`,
  readTime: 40,
  updated: `2026-12-26`,
  versions: `TypeScript 5.0.4 (strict) · verified on Node.js 20.20.1 · template literal types need 4.1+, pattern index signatures 4.4+, narrowing by a patterned tag 4.5+`,
  prerequisites: [
    `Union types and literal types, including the difference between string and "north".`,
    `Generic functions with an extends constraint.`,
    `Mapped types and keyof at a reading level.`,
    `A first contact with infer helps for two of the later examples.`
  ],
  commonMistakes: [
    `Assuming a number hole means digits only. Hexadecimal text, exponents, minus signs and a blank pass too.`,
    `Building strings with + and wondering why they do not match a pattern. Use a template expression.`,
    `Storing a template in an untyped variable before passing it on, which widens it to string.`,
    `Multiplying digits to describe long codes until TS2590 appears.`,
    `Expecting startsWith or includes to narrow a string or a union.`,
    `Claiming a pattern in a predicate that only tests the prefix.`,
    `Forgetting that a string hole matches the empty string and also matches slashes and other separators.`
  ],
  bestPractices: [
    `Use exact unions for strings that people write in code, and loose patterns plus validation for strings that come from outside.`,
    `Keep the parts as constant arrays or keys of an object and derive the template from them.`,
    `Annotate return types with the template when a generic function joins strings.`,
    `Pick a separator that cannot occur inside the parts, and cut at the first one, as the type does.`,
    `Prefer a table with pattern keys to a huge union of event names.`,
    `Give a pattern a name with an alias, so that the intention is visible where it is used.`,
    `Switch to an object as soon as the code splits the same string in more than one place.`
  ],
  faq: [
    {
      question: `Can a template literal type use a regular expression?`,
      answer: `No. TypeScript has no regular expression types. You combine literals, unions and open holes, and that is all. Requirements such as "exactly eight characters" belong in a runtime check, possibly together with a brand on the type.`
    },
    {
      question: `Do template literal types make the program slower?`,
      answer: `Not at runtime, since they are erased. They can slow down the compiler and the editor when unions get large or when recursive string types run over long texts. A few hundred members are harmless.`
    },
    {
      question: `Can I use them with Angular 16?`,
      answer: `Yes. They have been part of TypeScript since 4.1 and Angular 16 needs at least 4.9.3, so all features of this lesson are available in component inputs, services and route helpers.`
    }
  ],
  furtherReading: [
    {
      label: `TypeScript Handbook: Template Literal Types`,
      url: `https://www.typescriptlang.org/docs/handbook/2/template-literal-types.html`
    },
    {
      label: `TypeScript 4.1 release notes`,
      url: `https://www.typescriptlang.org/docs/handbook/release-notes/typescript-4-1.html`
    },
    {
      label: `TypeScript 4.4 release notes: pattern index signatures`,
      url: `https://www.typescriptlang.org/docs/handbook/release-notes/typescript-4-4.html`
    },
    {
      label: `TypeScript 4.5 release notes: template string discriminants`,
      url: `https://www.typescriptlang.org/docs/handbook/release-notes/typescript-4-5.html`
    },
    {
      label: `MDN: Template literals`,
      url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Template_literals`
    }
  ],
  related: [
    {
      label: `Infer type`,
      path: `/typescript/v1/advancedTypes/inferType`,
      lessonId: `infer-type`
    },
    {
      label: `Capitalize <StringType>`,
      path: `/typescript/v1/utilityType/capitalizeType`,
      lessonId: `capitalize-type`
    },
    {
      label: `Index Signatures`,
      path: `/typescript/v1/ooProgramming/indexSignatures`,
      lessonId: `index-signatures`
    },
    {
      label: `Mapped types`,
      path: `/typescript/v1/advancedTypes/mappedTypes`,
      lessonId: `mapped-types`
    }
  ],
  previous: {
    label: `Infer type`,
    path: `/typescript/v1/advancedTypes/inferType`,
    lessonId: `infer-type`
  },
  next: {
    label: `Utility Type`,
    path: `/typescript/v1/utilityType`,
    lessonId: `utility-type`
  },
  topics: [
    {
      heading: `1. Text with holes, written as a type`,
      level: `beginner`,
      estimatedWords: 585,
      subtopics: [
        {
          heading: `1.1 Which types may stand in a hole`,
          level: `beginner`
        },
        {
          heading: `1.2 Reading the text of an enum`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `2. Unions in the holes multiply`,
      level: `beginner`,
      estimatedWords: 578,
      subtopics: [
        {
          heading: `2.1 Only the pairs that exist`,
          level: `intermediate`
        },
        {
          heading: `2.2 The ceiling at one hundred thousand`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `3. Patterns with number, bigint and string holes`,
      level: `intermediate`,
      estimatedWords: 703,
      subtopics: [
        {
          heading: `3.1 Whole numbers through bigint`,
          level: `intermediate`
        },
        {
          heading: `3.2 How patterns relate to each other`,
          level: `intermediate`
        },
        {
          heading: `3.3 Choosing a variant by a patterned tag`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `4. From string values to template types`,
      level: `intermediate`,
      estimatedWords: 565,
      subtopics: [
        {
          heading: `4.1 A call that captures part of its argument`,
          level: `intermediate`
        },
        {
          heading: `4.2 Generic functions that return a template`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `5. Typed events, routes and generated keys`,
      level: `advanced`,
      estimatedWords: 538,
      subtopics: [
        {
          heading: `5.1 A path checked against the route table`,
          level: `advanced`
        },
        {
          heading: `5.2 Object keys put together from two lists`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `6. Runtime checks that agree with the type`,
      level: `advanced`,
      estimatedWords: 609,
      subtopics: [
        {
          heading: `6.1 One list for the type and the check`,
          level: `intermediate`
        },
        {
          heading: `6.2 An exact type or a loose one`,
          level: `advanced`
        }
      ]
    }
  ],
  miniProjectTitle: `Topics for a chain of weather buoys`,
  exerciseCount: 3,
  interviewCount: 4
};
