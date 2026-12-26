import { ILessonOutline } from '../../ts-lesson/ts-lesson-outline.interface';

export const lessonPart: ILessonOutline = {
  slug: `reverse-mapping`,
  course: `TypeScript`,
  module: `Enums`,
  order: 39,
  title: `TypeScript Enum Reverse Mapping: From a Value Back to Its Name`,
  subtitle: `See how numeric enums remember their own names, where that lookup quietly fails, and how to build the same thing for string enums.`,
  introduction: [
    `Enum reverse mapping answers a small question that comes up in every debugging session: I have the number 3, what was that called again? With a numeric enum you write Gear[3] and get the name of the member as a string. No table, no loop, no library.`,
    `It feels like magic the first time and like a bug the second, when Object.values suddenly returns twice as many entries as you declared, or when a lookup prints undefined although TypeScript promised a string. Both come from the same mechanism, and it consists of one line of JavaScript per member.`,
    `This lesson opens that line up. You will learn which enums have the mapping and which do not, how the type of the result can mislead you, how to walk through such an enum without tripping over the extra entries, and how to give string enums a reverse lookup with precise types.`
  ],
  summary: [
    `Numeric members are stored in both directions, string members only from name to value.`,
    `The reverse lookup returns the declared name as text, or undefined for a foreign number.`,
    `The later of two members with equal values owns the reverse entry.`,
    `Iteration sees both directions, so filter by typeof number.`,
    `Const enums cannot be looked up, and flag combinations need to be split first.`,
    `For string enums a search, a Map or an inverted type provides the missing direction.`
  ],
  metaTitle: `Enum Reverse Mapping in TypeScript Explained`,
  metaDescription: `Understand TypeScript enum reverse mapping: how names are found from numbers, why string enums lack it, undefined results, duplicates and typed alternatives.`,
  keywords: [
    `typescript enum reverse mapping`,
    `enum name from value`,
    `get enum key by value`,
    `enum number to string`,
    `string enum reverse lookup`,
    `enum keys typescript`
  ],
  level: `intermediate`,
  readTime: 29,
  updated: `2026-12-25`,
  versions: `TypeScript 5.0.4 (strict) · verified on Node.js 20.20.1`,
  prerequisites: [
    `Numeric and string enums, including automatic numbering.`,
    `Property access with square brackets on JavaScript objects.`,
    `Record and keyof help for the last two topics.`
  ],
  commonMistakes: [
    `Trusting that a lookup with an outside number returns text because the type says string.`,
    `Trying the brackets on a string enum and silencing the error with any.`,
    `Listing values or keys without filtering the reverse entries.`,
    `Forgetting that a duplicate value hides the earlier name.`,
    `Looking up combined flags as if they were single members.`,
    `Using member names as text for users or as a file format.`,
    `Basing decisions on the looked-up name when the member itself is available.`
  ],
  bestPractices: [
    `Print name and number together in logs.`,
    `Put the lookup with its fallback in a small function per enum.`,
    `Use the enum type and not number for the key whenever the value has been checked.`,
    `Turn on noUncheckedIndexedAccess in new projects.`,
    `Convert an enum into an explicit list before it leaves the program.`,
    `Create a Map once for string enums that are looked up often.`,
    `Prefer a label table for anything a customer will read.`
  ],
  faq: [
    {
      question: `How do I get the enum key by value in TypeScript?`,
      answer: `For numeric enums write EnumName[value]. For string enums search Object.entries for the matching value, or keep a Map from value to name. Handle the case of an unknown value in both variants.`
    },
    {
      question: `Does reverse mapping work with const enums?`,
      answer: `No. A const enum may only be accessed with a member name, and there is normally no object at run time. Use a regular enum or a Record with labels.`
    },
    {
      question: `Can I turn reverse mapping off for numeric enums?`,
      answer: `There is no option for it. If the additional entries are in the way, use an object with as const, which contains exactly what you write.`
    }
  ],
  furtherReading: [
    {
      label: `TypeScript Handbook: Reverse mappings`,
      url: `https://www.typescriptlang.org/docs/handbook/enums.html#reverse-mappings`
    },
    {
      label: `TSConfig reference: noUncheckedIndexedAccess`,
      url: `https://www.typescriptlang.org/tsconfig#noUncheckedIndexedAccess`
    },
    {
      label: `TypeScript Handbook: Key remapping via as`,
      url: `https://www.typescriptlang.org/docs/handbook/2/mapped-types.html#key-remapping-via-as`
    },
    {
      label: `MDN: Object.entries`,
      url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/entries`
    },
    {
      label: `MDN: Map`,
      url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Map`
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
      label: `Keyof`,
      path: `/typescript/v1/advancedTypes/keyof`,
      lessonId: `keyof`
    },
    {
      label: `Mapped types`,
      path: `/typescript/v1/advancedTypes/mappedTypes`,
      lessonId: `mapped-types`
    }
  ],
  previous: {
    label: `Computed and constant members`,
    path: `/typescript/v1/enums/computedAndConstantMembers`,
    lessonId: `computed-and-constant-members`
  },
  next: {
    label: `Modules`,
    path: `/typescript/v1/modules`,
    lessonId: `modules`
  },
  topics: [
    {
      heading: `1. Asking an enum for a name`,
      level: `beginner`,
      estimatedWords: 491,
      subtopics: [
        {
          heading: `1.1 One line that writes two entries`,
          level: `beginner`
        },
        {
          heading: `1.2 A name for the log, a number for the machine`,
          level: `beginner`
        }
      ]
    },
    {
      heading: `2. Which enums offer it`,
      level: `beginner`,
      estimatedWords: 483,
      subtopics: [
        {
          heading: `2.1 const enum and the missing object`,
          level: `intermediate`
        },
        {
          heading: `2.2 A mixed enum answers only sometimes`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `3. When the lookup returns undefined`,
      level: `intermediate`,
      estimatedWords: 467,
      subtopics: [
        {
          heading: `3.1 Letting the compiler add undefined`,
          level: `intermediate`
        },
        {
          heading: `3.2 Two members, one number, one name`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `4. Walking through an enum that contains both directions`,
      level: `intermediate`,
      estimatedWords: 467,
      subtopics: [
        {
          heading: `4.1 A typed list of names`,
          level: `intermediate`
        },
        {
          heading: `4.2 What JSON and copies do with it`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `5. Reverse lookup for string enums`,
      level: `intermediate`,
      estimatedWords: 465,
      subtopics: [
        {
          heading: `5.1 A small generic helper`,
          level: `advanced`
        },
        {
          heading: `5.2 Inverting an enum on the type level`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `6. Limits: flags, safety and design`,
      level: `advanced`,
      estimatedWords: 505,
      subtopics: [
        {
          heading: `6.1 Names with a precise type`,
          level: `advanced`
        },
        {
          heading: `6.2 Is this number a member at all?`,
          level: `advanced`
        }
      ]
    }
  ],
  miniProjectTitle: `Lift maintenance log`,
  exerciseCount: 3,
  interviewCount: 4
};
