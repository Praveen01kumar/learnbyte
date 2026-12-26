import { ILessonOutline } from '../../ts-lesson/ts-lesson-outline.interface';

export const lessonPart: ILessonOutline = {
  slug: `uncapitalize-type`,
  course: `TypeScript`,
  module: `Utility Type`,
  order: 92,
  title: `Uncapitalize<StringType> in TypeScript: Reading Field Names Out of Method Names`,
  subtitle: `Take a name like getArrivalTime apart with a template literal type, lower its first letter again, and rebuild the data type hiding behind the methods.`,
  introduction: [
    `Somebody hands you a library whose objects have only methods: getDeparture, getPlatform, getDelayMinutes. You want the plain record behind them, with departure, platform and delayMinutes, so you can log it or send it as JSON. Typing that record by hand means copying the names, dropping three letters and lowering a fourth, again and again. The TypeScript Uncapitalize type does the last of those steps for you, and a template literal type does the rest.`,
    `Uncapitalize<"Platform"> is "platform". It is the mirror image of Capitalize. Where Capitalize is used when you build a name, Uncapitalize is used when you take one apart. That difference in direction gives this lesson its shape: most of it is about pulling text out of an existing name with infer and turning what is left into a usable key.`,
    `You will also meet the places where this reading backwards goes wrong. An acronym such as getURL becomes uRL, a word like gettysburg looks as if it had a get prefix, and some names simply cannot be restored.`
  ],
  summary: [
    `Uncapitalize<S> lowers the first character of a string literal type and leaves the rest.`,
    `Combined with infer in a template literal type it turns method names back into field names.`,
    `An as clause that returns never filters members while it renames the others.`,
    `Text patterns know nothing about words, so check for a capital after the prefix.`,
    `Capitalising is lossy at the first letter, which means some names cannot be restored.`,
    `Runtime code has to repeat the conversion, and class methods must be looked up on the prototype.`
  ],
  metaTitle: `TypeScript Uncapitalize and Template Literal Types`,
  metaDescription: `Learn the TypeScript Uncapitalize type with template literal types: strip prefixes with infer, map getters back to fields, and avoid acronym surprises.`,
  keywords: [
    `typescript uncapitalize`,
    `template literal types`,
    `infer in template literals`,
    `getter names to fields`,
    `key remapping`,
    `string parsing types`,
    `intrinsic string types`,
    `typescript utility types`
  ],
  level: `advanced`,
  readTime: 33,
  updated: `2026-12-26`,
  versions: `TypeScript 5.0.4 (strict) · verified on Node.js 20.20.1 · Uncapitalize needs 4.1+, Uncapitalize<string> as a pattern needs 4.8+`,
  prerequisites: [
    `Template literal types and string unions.`,
    `Conditional types in their simple form: A extends B ? X : Y.`,
    `Mapped types over keyof T.`
  ],
  commonMistakes: [
    `Lowering a complete PascalCase name with Lowercase and losing the word boundaries.`,
    `Forgetting that acronyms produce keys like uRL and iSBN.`,
    `Treating a textual prefix as a word, so that gettysburg yields a field called tysburg.`,
    `Assuming that names survive a round trip through Capitalize and Uncapitalize.`,
    `Looping over Object.keys of a class instance and wondering why no getters show up.`,
    `Using constructor.name as a key in minified code.`,
    `Building a parser out of types for names that could have been stored as structured data.`
  ],
  bestPractices: [
    `Write acronyms as words in names that will be converted: getUrl, PdfExport.`,
    `Check that a capital follows the prefix before you strip it.`,
    `Return never for members that do not match, and let the as clause drop them.`,
    `Mirror every type-level conversion with a function that follows the same steps, and test both with literal annotations.`,
    `Give each parsing type a name and an example in a comment, so that readers need not run it in their heads.`,
    `Stop when the type needs more than two or three steps, and consider a lookup table.`
  ],
  faq: [
    {
      question: `When should I use Lowercase instead?`,
      answer: `When the entire text should be in small letters, for example header names or file extensions. Uncapitalize is for converting PascalCase names to camelCase, where the inner capitals mark word boundaries.`
    },
    {
      question: `Does this kind of type slow down my build?`,
      answer: `For a few dozen names you will not notice. Recursive types that walk through characters, applied to large unions or to generated API types with hundreds of members, can make the editor lag. Move the names into data or a generated file in that case.`
    },
    {
      question: `Can I use template literal types with regular expressions?`,
      answer: `No. Patterns consist of fixed text, unions and placeholders. There are no quantifiers and no character classes. For complex formats check the value at runtime and give the function a named result type.`
    }
  ],
  furtherReading: [
    {
      label: `TypeScript Handbook: Template Literal Types`,
      url: `https://www.typescriptlang.org/docs/handbook/2/template-literal-types.html`
    },
    {
      label: `TypeScript Handbook: Utility Types, Uncapitalize`,
      url: `https://www.typescriptlang.org/docs/handbook/utility-types.html#uncapitalizestringtype`
    },
    {
      label: `TypeScript Handbook: Inferring Within Conditional Types`,
      url: `https://www.typescriptlang.org/docs/handbook/2/conditional-types.html#inferring-within-conditional-types`
    },
    {
      label: `TypeScript Handbook: Key Remapping via as`,
      url: `https://www.typescriptlang.org/docs/handbook/2/mapped-types.html#key-remapping-via-as`
    },
    {
      label: `MDN: Object.getOwnPropertyNames`,
      url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/getOwnPropertyNames`
    }
  ],
  related: [
    {
      label: `Capitalize <StringType>`,
      path: `/typescript/v1/utilityType/capitalizeType`,
      lessonId: `capitalize-type`
    },
    {
      label: `Infer type`,
      path: `/typescript/v1/advancedTypes/inferType`,
      lessonId: `infer-type`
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
    }
  ],
  previous: {
    label: `Exclude<UnionType, ExcludedMembers>`,
    path: `/typescript/v1/utilityType/utExcludeType`,
    lessonId: `ut-exclude-type`
  },
  next: {
    label: `Parameters, NonNullable and InstanceType`,
    path: `/typescript/v1/utilityType/parametersNonnullableInstancetype`,
    lessonId: `parameters-nonnullable-instancetype`
  },
  topics: [
    {
      heading: `1. What Uncapitalize changes`,
      level: `beginner`,
      estimatedWords: 461,
      subtopics: [
        {
          heading: `1.1 Acronyms look odd`,
          level: `beginner`
        },
        {
          heading: `1.2 Uncapitalize<string> as a rule for names`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `2. The matching JavaScript function`,
      level: `intermediate`,
      estimatedWords: 505,
      subtopics: [
        {
          heading: `2.1 Type names from an API as keys`,
          level: `intermediate`
        },
        {
          heading: `2.2 Agreeing on odd input`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `3. Taking a name apart with infer`,
      level: `intermediate`,
      estimatedWords: 553,
      subtopics: [
        {
          heading: `3.1 Words that only look like a prefix`,
          level: `advanced`
        },
        {
          heading: `3.2 Several prefixes in one pattern`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `4. From an object of getters to a plain record`,
      level: `advanced`,
      estimatedWords: 559,
      subtopics: [
        {
          heading: `4.1 Building the snapshot at runtime`,
          level: `advanced`
        },
        {
          heading: `4.2 The reverse trip loses information`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `5. Longer names and dynamic access`,
      level: `advanced`,
      estimatedWords: 523,
      subtopics: [
        {
          heading: `5.1 Splitting PascalCase into words`,
          level: `advanced`
        },
        {
          heading: `5.2 A proxy that answers to getter names`,
          level: `advanced`
        }
      ]
    }
  ],
  miniProjectTitle: `Event log reader for a train operator`,
  exerciseCount: 4,
  interviewCount: 4
};
