import { ILessonOutline } from '../../ts-lesson/ts-lesson-outline.interface';

export const lessonPart: ILessonOutline = {
  slug: `lowercase-type`,
  course: `TypeScript`,
  module: `Utility Type`,
  order: 88,
  title: `Lowercase<StringType> and Uppercase in TypeScript: Case-Insensitive Keys Without Guesswork`,
  subtitle: `Normalise names in the type system, describe strings that must already be lower case, and build lookups that do not care how the caller typed the key.`,
  introduction: [
    `Two services agree on everything except the shift key. One sends Content-Type, the other content-type, a third CONTENT-TYPE, and your lookup returns undefined for two of them. The TypeScript Lowercase type, together with its counterpart Uppercase, lets you state in a signature which spelling the code uses internally, so the mismatch shows up in the editor and not in a log file at night.`,
    `Lowercase<"EUR"> is the literal type "eur". Uppercase<"eur"> goes the other way. Both convert the whole text, unlike Capitalize and Uncapitalize, which touch only the first character.`,
    `You will use them for three jobs here: deriving one set of names from another, requiring that a string has already been normalised, and accepting input in any case while still getting an exact result type. Each job needs a bit of ordinary JavaScript next to the type, and that is where most of the bugs are found.`
  ],
  summary: [
    `Lowercase and Uppercase convert complete string literal types and distribute over unions.`,
    `They follow JavaScript's locale-independent conversion, including results that change the length of the text.`,
    `Lowercase<string> and Uppercase<string> are real checks since 4.8 and act as proof that text was normalised.`,
    `toLowerCase returns string, so a generic helper with one assertion connects the method with the type.`,
    `Mapped types with as Lowercase<string & K> convert keys, and colliding keys merge without a warning.`,
    `For case-insensitive input, infer what was typed and compare its lower case form with the known names.`
  ],
  metaTitle: `TypeScript Lowercase and Uppercase Types Explained`,
  metaDescription: `Use the TypeScript Lowercase and Uppercase types for HTTP headers, currency codes and case-insensitive keys, with runtime helpers that match the types.`,
  keywords: [
    `typescript lowercase`,
    `uppercase type`,
    `case insensitive keys`,
    `intrinsic string types`,
    `http header types`,
    `string literal types`,
    `template literal types`,
    `key remapping`
  ],
  level: `intermediate`,
  readTime: 29,
  updated: `2026-12-25`,
  versions: `TypeScript 5.0.4 (strict) · verified on Node.js 20.20.1 · Lowercase and Uppercase need 4.1+, pattern checks such as Lowercase<string> need 4.8+`,
  prerequisites: [
    `String literal types, unions and keyof.`,
    `Generic functions with a constraint such as T extends string.`,
    `The JavaScript methods toLowerCase and toUpperCase.`
  ],
  commonMistakes: [
    `Assuming the type converts the value. Without a call to toLowerCase the text stays as it was.`,
    `Using toLocaleLowerCase for identifiers, which gives different results under Turkish rules.`,
    `Asserting raw input as Lowercase<string> to get rid of an error, without converting it.`,
    `Normalising keys when writing to a map and forgetting it when reading.`,
    `Relying on Record<K, Uppercase<K>> to pair names one-to-one. It only checks membership in the union.`,
    `Lower-casing camelCase names and expecting to be able to restore them later.`,
    `Silently merging keys that differ only in case.`
  ],
  bestPractices: [
    `Choose one internal spelling and convert at the point where text enters.`,
    `Use Lowercase<string> as the key type of internal maps, so forgotten conversions fail to compile.`,
    `Keep the original text next to the normalised key when you need to display it.`,
    `Derive the second spelling from the first with Uppercase or Lowercase instead of typing both lists.`,
    `Hide the assertion in one helper such as lower or normalise, and test that helper with odd input.`,
    `Check for collisions when you convert keys that come from outside.`
  ],
  faq: [
    {
      question: `Is Lowercase the same as Uncapitalize?`,
      answer: `No. Lowercase converts every character, so "dueDate" becomes "duedate". Uncapitalize converts the first character only and would leave "dueDate" unchanged.`
    },
    {
      question: `Should object keys be lower case or upper case internally?`,
      answer: `Pick the form your platform already uses. Node delivers incoming HTTP header names in lower case, ISO currency codes are upper case. What matters is that there is one internal form and that conversion happens at the edge.`
    },
    {
      question: `Can I make any string type case-insensitive with a flag?`,
      answer: `There is no such option. Literal types are compared character by character. Normalise the value, or accept a generic spelling and compare it through Lowercase as shown above.`
    }
  ],
  furtherReading: [
    {
      label: `TypeScript Handbook: Intrinsic String Manipulation Types`,
      url: `https://www.typescriptlang.org/docs/handbook/2/template-literal-types.html#intrinsic-string-manipulation-types`
    },
    {
      label: `TypeScript Handbook: Utility Types, Lowercase`,
      url: `https://www.typescriptlang.org/docs/handbook/utility-types.html#lowercasestringtype`
    },
    {
      label: `MDN: String.prototype.toLowerCase`,
      url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/toLowerCase`
    },
    {
      label: `MDN: HTTP headers`,
      url: `https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers`
    },
    {
      label: `Node.js: message.headers`,
      url: `https://nodejs.org/docs/latest-v20.x/api/http.html#messageheaders`
    }
  ],
  related: [
    {
      label: `Capitalize <StringType>`,
      path: `/typescript/v1/utilityType/capitalizeType`,
      lessonId: `capitalize-type`
    },
    {
      label: `Uncapitalize<StringType> Template Literal Type`,
      path: `/typescript/v1/utilityType/uncapitalizeType`,
      lessonId: `uncapitalize-type`
    },
    {
      label: `Record<Keys, Type>`,
      path: `/typescript/v1/utilityType/recordType`,
      lessonId: `record-type`
    },
    {
      label: `User-defined type guards`,
      path: `/typescript/v1/typeGuards/userDefinedTypeGuards`,
      lessonId: `user-defined-type-guards`
    }
  ],
  previous: {
    label: `Capitalize <StringType>`,
    path: `/typescript/v1/utilityType/capitalizeType`,
    lessonId: `capitalize-type`
  },
  next: {
    label: `ConstructorParameters<Type>`,
    path: `/typescript/v1/utilityType/constructorParametersType`,
    lessonId: `constructor-parameters-type`
  },
  topics: [
    {
      heading: `1. Lowercase and Uppercase on literal types`,
      level: `beginner`,
      estimatedWords: 506,
      subtopics: [
        {
          heading: `1.1 Several spellings become one`,
          level: `beginner`
        },
        {
          heading: `1.2 Characters that change length or language`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `2. Requiring a string that is already lower case`,
      level: `beginner`,
      estimatedWords: 514,
      subtopics: [
        {
          heading: `2.1 A predicate that checks instead of converting`,
          level: `beginner`
        },
        {
          heading: `2.2 Mixing the pattern with fixed parts`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `3. Runtime helpers with exact return types`,
      level: `intermediate`,
      estimatedWords: 462,
      subtopics: [
        {
          heading: `3.1 Converting the keys of a whole object`,
          level: `intermediate`
        },
        {
          heading: `3.2 One-to-one pairs with a mapped type`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `4. Case-insensitive header lookups`,
      level: `intermediate`,
      estimatedWords: 513,
      subtopics: [
        {
          heading: `4.1 A map that normalises its own keys`,
          level: `intermediate`
        },
        {
          heading: `4.2 When two keys fold into one`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `5. Computing with case in conditional types`,
      level: `advanced`,
      estimatedWords: 512,
      subtopics: [
        {
          heading: `5.1 From camelCase to CONSTANT_CASE`,
          level: `advanced`
        },
        {
          heading: `5.2 Overlap with string methods in a chain`,
          level: `advanced`
        }
      ]
    }
  ],
  miniProjectTitle: `A currency desk that accepts any spelling`,
  exerciseCount: 4,
  interviewCount: 4
};
