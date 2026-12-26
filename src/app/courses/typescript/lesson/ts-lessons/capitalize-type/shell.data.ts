import { ILessonOutline } from '../../ts-lesson/ts-lesson-outline.interface';

export const lessonPart: ILessonOutline = {
  slug: `capitalize-type`,
  course: `TypeScript`,
  module: `Utility Type`,
  order: 87,
  title: `Capitalize<StringType> in TypeScript: Handler Names, Mapped Keys and a Typed Runtime Twin`,
  subtitle: `Turn "click" into "Click" at the type level, build handler names from event names, and keep the JavaScript that does the same job in step.`,
  introduction: [
    `The TypeScript Capitalize type takes a string literal type and gives you the same text with its first letter in upper case. Capitalize<"volume"> is "Volume". On its own that looks like a party trick. It starts to pay when names in your program are derived from other names: an event called change and a handler called onChange, a setting called theme and a method called setTheme.`,
    `Without it you write both lists by hand. Somebody adds a fourth event, forgets the fourth handler, and the component silently ignores it. With Capitalize the second list is computed from the first, so there is only one list to maintain and the compiler notices when the code around it falls behind.`,
    `There is a catch that trips up almost everyone the first time: Capitalize works on types only. No string in your running program changes because of it. You will write a small function that does the runtime half, and learn how to give it a type that tells the truth.`
  ],
  summary: [
    `Capitalize<S> upper-cases the first character of a string literal type and distributes over unions.`,
    `It is an intrinsic, computed by the compiler with JavaScript's own case conversion, and it leaves no trace at runtime.`,
    `A generic helper returning Capitalize<T> connects the type to a real string, with one assertion inside.`,
    `Template literal types plus Capitalize produce names such as onPlay and beforeSave from existing unions.`,
    `An as clause in a mapped type renames keys while each property keeps the type that belongs to its original key.`,
    `Capitalize<string> is a checkable pattern since 4.8, useful when the names are open-ended.`
  ],
  metaTitle: `TypeScript Capitalize Type: Handlers and Mapped Keys`,
  metaDescription: `Learn the TypeScript Capitalize type: how the intrinsic works, how to build onClick style names, remap object keys, and write a matching runtime helper.`,
  keywords: [
    `typescript capitalize`,
    `capitalize type`,
    `intrinsic string types`,
    `template literal types`,
    `key remapping`,
    `event handler types`,
    `mapped types`,
    `typescript utility types`
  ],
  level: `intermediate`,
  readTime: 32,
  updated: `2026-12-25`,
  versions: `TypeScript 5.0.4 (strict) · verified on Node.js 20.20.1 · Capitalize needs 4.1+, pattern checks such as Capitalize<string> need 4.8+`,
  prerequisites: [
    `String literal types and unions, for example "open" | "closed".`,
    `Basic generics: a function or alias with a type parameter.`,
    `Having seen a mapped type once. The syntax is explained again where it is used.`
  ],
  commonMistakes: [
    `Treating Capitalize as something that runs. It describes text and changes none.`,
    `Widening the name to string before it reaches the helper, which turns an exact key into a vague pattern.`,
    `Leaving out string & K in generic mapped types.`,
    `Writing a runtime helper that lower-cases the tail, so that values and types disagree for names like userID.`,
    `Capitalising after adding the prefix and getting Onsave instead of onSave.`,
    `Generating thousands of names from several large unions and wondering why the editor hangs.`,
    `Ignoring two source keys that differ only in the case of the first letter.`
  ],
  bestPractices: [
    `Keep one source of names, ideally an interface or an as const array, and derive the rest.`,
    `Put the runtime conversion and its single assertion into one helper with a unit test.`,
    `Give derived name unions an alias, so that errors mention HandlerName and not a long expression.`,
    `Prefer a mapped type over a separate union of names when each name has its own value type.`,
    `Use a plain lookup table for a small fixed set. It is easier to read and fully checked.`,
    `Make handlers optional or required on purpose. Optional hides a forgotten handler, required forces a decision.`
  ],
  faq: [
    {
      question: `Is there a built-in JavaScript function that capitalises a word?`,
      answer: `No. JavaScript offers toUpperCase for whole strings, and CSS has text-transform for display. For program logic, combine charAt(0).toUpperCase() with slice(1).`
    },
    {
      question: `Does Capitalize handle accents and other alphabets?`,
      answer: `Yes, as far as JavaScript's toUpperCase does, because the compiler uses the same conversion. "élan" becomes "Élan". It applies no language-specific rules, so Turkish dotted i is not treated specially.`
    },
    {
      question: `Can I capitalise every word in one step?`,
      answer: `Not with Capitalize alone, since it only looks at the first character of the whole text. You write a small recursive type that splits at the separator, as in the title case exercise.`
    }
  ],
  furtherReading: [
    {
      label: `TypeScript Handbook: Template Literal Types`,
      url: `https://www.typescriptlang.org/docs/handbook/2/template-literal-types.html`
    },
    {
      label: `TypeScript Handbook: Utility Types, Capitalize`,
      url: `https://www.typescriptlang.org/docs/handbook/utility-types.html#capitalizestringtype`
    },
    {
      label: `TypeScript Handbook: Key Remapping via as`,
      url: `https://www.typescriptlang.org/docs/handbook/2/mapped-types.html#key-remapping-via-as`
    },
    {
      label: `TypeScript 4.1 release notes`,
      url: `https://www.typescriptlang.org/docs/handbook/release-notes/typescript-4-1.html`
    },
    {
      label: `MDN: String.prototype.toUpperCase`,
      url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/toUpperCase`
    }
  ],
  related: [
    {
      label: `Uncapitalize<StringType> Template Literal Type`,
      path: `/typescript/v1/utilityType/uncapitalizeType`,
      lessonId: `uncapitalize-type`
    },
    {
      label: `Lowercase <StringType>`,
      path: `/typescript/v1/utilityType/lowercaseType`,
      lessonId: `lowercase-type`
    },
    {
      label: `Mapped types`,
      path: `/typescript/v1/advancedTypes/mappedTypes`,
      lessonId: `mapped-types`
    },
    {
      label: `Utility Type`,
      path: `/typescript/v1/utilityType`,
      lessonId: `utility-type`
    }
  ],
  previous: {
    label: `Extract<Type, Union>`,
    path: `/typescript/v1/utilityType/utExtractType`,
    lessonId: `ut-extract-type`
  },
  next: {
    label: `Lowercase <StringType>`,
    path: `/typescript/v1/utilityType/lowercaseType`,
    lessonId: `lowercase-type`
  },
  topics: [
    {
      heading: `1. What Capitalize does to a string type`,
      level: `beginner`,
      estimatedWords: 533,
      subtopics: [
        {
          heading: `1.1 Unions are handled member by member`,
          level: `beginner`
        },
        {
          heading: `1.2 Text that does not start with a letter`,
          level: `beginner`
        }
      ]
    },
    {
      heading: `2. A runtime function to match the type`,
      level: `beginner`,
      estimatedWords: 559,
      subtopics: [
        {
          heading: `2.1 Literals must survive until the call`,
          level: `intermediate`
        },
        {
          heading: `2.2 Capitalize<string> as a pattern`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `3. Handler names from event names`,
      level: `intermediate`,
      estimatedWords: 508,
      subtopics: [
        {
          heading: `3.1 One runtime list, two types`,
          level: `intermediate`
        },
        {
          heading: `3.2 Two unions in one template`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `4. Renaming keys in mapped types`,
      level: `intermediate`,
      estimatedWords: 521,
      subtopics: [
        {
          heading: `4.1 Setter methods from a settings object`,
          level: `intermediate`
        },
        {
          heading: `4.2 Keys that vanish and keys that collide`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `5. Functions that accept derived names`,
      level: `advanced`,
      estimatedWords: 514,
      subtopics: [
        {
          heading: `5.1 From snake_case to camelCase`,
          level: `advanced`
        },
        {
          heading: `5.2 Inside a generic function the result is deferred`,
          level: `advanced`
        }
      ]
    }
  ],
  miniProjectTitle: `Typed wiring for a greenhouse controller`,
  exerciseCount: 4,
  interviewCount: 4
};
