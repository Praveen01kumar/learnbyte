import { ILessonOutline } from '../../ts-lesson/ts-lesson-outline.interface';

export const lessonPart: ILessonOutline = {
  slug: `typeof`,
  course: `TypeScript`,
  module: `Advanced Types`,
  order: 76,
  title: `TypeScript typeof: Runtime Checks and Types Taken from Values`,
  subtitle: `One keyword, two jobs. Tell the JavaScript operator from the type query, and use the second to derive types from constants, functions, classes and modules.`,
  introduction: [
    `TypeScript typeof is two operators that share a name. The first belongs to JavaScript: it runs, and returns a string such as "number". The second belongs to the type system: it asks the compiler for the type of a variable and is gone after compilation. Mixing them up leads to errors that make no sense until you see which of the two you wrote.`,
    `The second one saves a great deal of typing. Programs are full of values that already describe a structure completely: a table of prices, a default configuration, a function that builds an object. Writing an interface next to each means saying everything twice. With typeof you take the type from the value.`,
    `You will learn to tell the two apart by position, to get precise types with as const, and to apply typeof to functions, classes and entire modules. The final part is about restraint, since not every type should be derived.`
  ],
  summary: [
    `In expressions typeof is JavaScript and returns a string. In type positions it is a query and returns a type.`,
    `A query returns what the compiler knows at that place, including widening and narrowing.`,
    `as const keeps literals, satisfies checks a value without changing its type.`,
    `typeof on a function feeds ReturnType and Parameters, on a class it gives the constructor side, on import the whole module.`,
    `Only names and paths may follow it. Calls and circular references are refused.`,
    `Choose deliberately whether the value or the type leads.`
  ],
  metaTitle: `TypeScript typeof Operator: Derive Types from Values`,
  metaDescription: `Learn how TypeScript typeof differs from JavaScript typeof, and how to derive types from constants, functions, classes and modules without writing them twice.`,
  keywords: [
    `typescript typeof`,
    `typeof type operator`,
    `type query`,
    `derive type from value`,
    `keyof typeof`,
    `ReturnType typeof`,
    `typeof class typescript`,
    `as const typeof`
  ],
  level: `intermediate`,
  readTime: 34,
  updated: `2026-12-25`,
  versions: `TypeScript 5.0.4 (strict) · verified on Node.js 20.20.1 · instantiation expressions need 4.7+, satisfies needs 4.9+`,
  prerequisites: [
    `JavaScript values, objects and functions, including the typeof operator.`,
    `Type aliases, unions and literal types.`,
    `A rough idea of as const and keyof.`
  ],
  commonMistakes: [
    `Using a value name as a type and forgetting typeof.`,
    `Comparing with a type name at runtime.`,
    `Deriving from an object without as const and expecting literal types.`,
    `Annotating a constant with Record<string, ...> and then asking for its keys.`,
    `Deriving a type from sample data with empty arrays or null.`,
    `Passing a class and typing the parameter as an instance.`,
    `Letting the public types of a package change silently with internal constants.`
  ],
  bestPractices: [
    `Derive when the value has to exist anyway, otherwise declare the type.`,
    `Use as const for tables, and add satisfies if the entries need checking.`,
    `Put an alias on each query, so that readers see a name and not an operator chain.`,
    `Type fakes with typeof the real function or module.`,
    `Write (typeof list)[number] with parentheses.`,
    `State the return type of exported functions, even if ReturnType would cope without it.`
  ],
  faq: [
    {
      question: `Can I check an interface with typeof at runtime?`,
      answer: `No. Interfaces do not exist at runtime, and typeof returns only "object". Check properties, write a type predicate, or use a class together with instanceof.`
    },
    {
      question: `Why can I not write typeof myFunction()?`,
      answer: `A type query accepts only names and property paths. Use ReturnType<typeof myFunction> for the result of a call.`
    },
    {
      question: `Does typeof import(...) load the module?`,
      answer: `Not in a type position. It is resolved during compilation and does not appear in the emitted JavaScript.`
    }
  ],
  furtherReading: [
    {
      label: `TypeScript Handbook: Typeof Type Operator`,
      url: `https://www.typescriptlang.org/docs/handbook/2/typeof-types.html`
    },
    {
      label: `MDN: typeof`,
      url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/typeof`
    },
    {
      label: `TypeScript 4.7 release notes: instantiation expressions`,
      url: `https://www.typescriptlang.org/docs/handbook/release-notes/typescript-4-7.html`
    },
    {
      label: `TypeScript 4.9 release notes: satisfies`,
      url: `https://www.typescriptlang.org/docs/handbook/release-notes/typescript-4-9.html`
    }
  ],
  related: [
    {
      label: `typeof type guards`,
      path: `/typescript/v1/typeGuards/typeofTypeGuards`,
      lessonId: `typeof-type-guards`
    },
    {
      label: `Keyof`,
      path: `/typescript/v1/advancedTypes/keyof`,
      lessonId: `keyof`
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
    label: `Keyof`,
    path: `/typescript/v1/advancedTypes/keyof`,
    lessonId: `keyof`
  },
  next: {
    label: `Infer type`,
    path: `/typescript/v1/advancedTypes/inferType`,
    lessonId: `infer-type`
  },
  topics: [
    {
      heading: `1. Two operators with one name`,
      level: `beginner`,
      estimatedWords: 456,
      subtopics: [
        {
          heading: `1.1 See which one survives`,
          level: `beginner`
        },
        {
          heading: `1.2 The query sees the narrowed type`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `2. Take the type of an object`,
      level: `beginner`,
      estimatedWords: 435,
      subtopics: [
        {
          heading: `2.1 Literals survive with as const`,
          level: `intermediate`
        },
        {
          heading: `2.2 Check the value and still derive from it`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `3. Types from functions`,
      level: `intermediate`,
      estimatedWords: 404,
      subtopics: [
        {
          heading: `3.1 Async functions and fakes for tests`,
          level: `intermediate`
        },
        {
          heading: `3.2 Generic functions and instantiation expressions`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `4. Classes, enums and modules`,
      level: `intermediate`,
      estimatedWords: 477,
      subtopics: [
        {
          heading: `4.1 Names and values of an enum`,
          level: `intermediate`
        },
        {
          heading: `4.2 The type of a whole module`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `5. What a type query accepts and what it refuses`,
      level: `advanced`,
      estimatedWords: 423,
      subtopics: [
        {
          heading: `5.1 Property paths and array elements`,
          level: `intermediate`
        },
        {
          heading: `5.2 Circular references`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `6. Decide which side is the source`,
      level: `advanced`,
      estimatedWords: 461,
      subtopics: [
        {
          heading: `6.1 A handler table as the only source`,
          level: `advanced`
        },
        {
          heading: `6.2 A schema value that yields its type`,
          level: `advanced`
        }
      ]
    }
  ],
  miniProjectTitle: `Reminder templates for a dental practice`,
  exerciseCount: 4,
  interviewCount: 4
};
