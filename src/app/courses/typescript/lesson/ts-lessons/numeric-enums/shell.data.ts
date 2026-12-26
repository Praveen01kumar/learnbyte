import { ILessonOutline } from '../../ts-lesson/ts-lesson-outline.interface';

export const lessonPart: ILessonOutline = {
  slug: `numeric-enums`,
  course: `TypeScript`,
  module: `Enums`,
  order: 36,
  title: `TypeScript Numeric Enums: Auto-Increment, Ordering and Bit Flags`,
  subtitle: `Work with enum members that are really numbers: how they count, what the compiler lets through, and how to combine several in one value.`,
  introduction: [
    `TypeScript numeric enums are the default kind. Leave out the values and you have one. They look harmless, and for a few months they are. Then somebody inserts a member in the middle, or adds two members together, or loads a 7 from a database into an enum with four choices, and the fact that each member is just a number suddenly matters.`,
    `That fact is also their strength. Numbers have an order, so you can ask whether one level is above another. Numbers have bits, so one value can carry five switches at once. Hardware, file formats and older APIs already speak in numbers, and a numeric enum puts names on them without any translation step.`,
    `This lesson covers both sides. You will see exactly how the values are assigned, where the compiler checks them and where it looks away, and which patterns make good use of the number underneath.`
  ],
  summary: [
    `Members count up from the previous one, starting at 0, with no protection against duplicates.`,
    `Members are assignable to number, and number is assignable to numeric enums. Only literals are checked against the member list, since version 5.0.`,
    `Arithmetic on members yields number, so range checks are your job.`,
    `Numeric enums shine when the values form a scale, when a protocol defines them, or when flags are combined.`,
    `Flags use one bit each and the operators |, & and ~.`,
    `Stored numbers need fixed values that are never renumbered or reused.`
  ],
  metaTitle: `Numeric Enums in TypeScript: Counting, Order, Flags`,
  metaDescription: `TypeScript numeric enums in depth: auto-increment rules, number assignability since 5.0, ordered comparisons, bit flags and stable protocol codes.`,
  keywords: [
    `typescript numeric enums`,
    `enum auto increment`,
    `enum starting value`,
    `enum bit flags typescript`,
    `enum to number`,
    `number to enum typescript`,
    `enum comparison`
  ],
  level: `beginner`,
  readTime: 31,
  updated: `2026-12-25`,
  versions: `TypeScript 5.0.4 (strict) · verified on Node.js 20.20.1 · out-of-range number literals are rejected since 5.0`,
  prerequisites: [
    `The Enums lesson, or knowing how to declare an enum and read a member.`,
    `Number basics in JavaScript, including the % operator.`,
    `For the flags topic: a rough idea that numbers are stored as bits. The rest is explained.`
  ],
  commonMistakes: [
    `Inserting a member in the middle of an enum that relies on automatic values.`,
    `Trusting that a variable of enum type holds a member when it was filled from a plain number.`,
    `Adding 1 to get the next member without looking at the end of the range.`,
    `Numbering flags 1, 2, 3 instead of using powers of two.`,
    `Forgetting the brackets in (value & flag) === flag.`,
    `Treating Object.keys of a Record with a numeric enum key as an array of members.`,
    `Sending bare numbers through a public API where a word would have explained itself.`
  ],
  bestPractices: [
    `Write explicit values as soon as a number is stored, sent or defined elsewhere.`,
    `Convert incoming numbers with a guard and keep the raw type number until then.`,
    `Use comparisons only on enums that really are a scale, and name the function that compares.`,
    `Define flags with shifts and include None = 0.`,
    `Log the name of a member together with its number.`,
    `Retire numbers together with their members and leave a comment behind.`,
    `Consider a Set or a string union before you reach for bit operations.`
  ],
  faq: [
    {
      question: `Should numeric enums start at 0 or 1?`,
      answer: `Start at 1 when "no value" is possible and somebody might test for truthiness. Start at 0 when the numbers come from a specification that does so, or when they are used as an index. For flags, reserve 0 for None.`
    },
    {
      question: `Are numeric enums faster than string enums?`,
      answer: `Not in a way you will notice. Engines compare short constant strings very quickly. Choose according to readability, storage and ordering.`
    },
    {
      question: `How do I convert a string such as "2" to a numeric enum?`,
      answer: `Convert it with Number, check that the result is one of the enum values, and return the member or an error. A direct assertion from the string is rejected, and skipping the check brings invalid values into the program.`
    }
  ],
  furtherReading: [
    {
      label: `TypeScript Handbook: Numeric enums`,
      url: `https://www.typescriptlang.org/docs/handbook/enums.html#numeric-enums`
    },
    {
      label: `TypeScript 5.0 release notes`,
      url: `https://www.typescriptlang.org/docs/handbook/release-notes/typescript-5-0.html`
    },
    {
      label: `MDN: Bitwise OR`,
      url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Bitwise_OR`
    },
    {
      label: `MDN: Operator precedence`,
      url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Operator_precedence`
    },
    {
      label: `typescript-eslint: no-duplicate-enum-values`,
      url: `https://typescript-eslint.io/rules/no-duplicate-enum-values/`
    }
  ],
  related: [
    {
      label: `Enums`,
      path: `/typescript/v1/enums`,
      lessonId: `enums`
    },
    {
      label: `Reverse mapping`,
      path: `/typescript/v1/enums/reverseMapping`,
      lessonId: `reverse-mapping`
    },
    {
      label: `Computed and constant members`,
      path: `/typescript/v1/enums/computedAndConstantMembers`,
      lessonId: `computed-and-constant-members`
    },
    {
      label: `String enums`,
      path: `/typescript/v1/enums/stringEnums`,
      lessonId: `string-enums`
    }
  ],
  previous: {
    label: `Enums`,
    path: `/typescript/v1/enums`,
    lessonId: `enums`
  },
  next: {
    label: `String enums`,
    path: `/typescript/v1/enums/stringEnums`,
    lessonId: `string-enums`
  },
  topics: [
    {
      heading: `1. How members get their numbers`,
      level: `beginner`,
      estimatedWords: 447,
      subtopics: [
        {
          heading: `1.1 Starting somewhere else`,
          level: `beginner`
        },
        {
          heading: `1.2 Gaps and duplicate values`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `2. Traffic between number and enum`,
      level: `beginner`,
      estimatedWords: 438,
      subtopics: [
        {
          heading: `2.1 A checked conversion`,
          level: `intermediate`
        },
        {
          heading: `2.2 Arithmetic leaves the enum behind`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `3. Order as a feature`,
      level: `intermediate`,
      estimatedWords: 454,
      subtopics: [
        {
          heading: `3.1 Sorting and picking the maximum`,
          level: `intermediate`
        },
        {
          heading: `3.2 Thresholds for measured values`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `4. Bit flags: several choices in one number`,
      level: `advanced`,
      estimatedWords: 485,
      subtopics: [
        {
          heading: `4.1 Testing, adding and removing flags`,
          level: `advanced`
        },
        {
          heading: `4.2 Named combinations and readable output`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `5. Numbers that other systems define`,
      level: `intermediate`,
      estimatedWords: 466,
      subtopics: [
        {
          heading: `5.1 Pin the values you store`,
          level: `intermediate`
        },
        {
          heading: `5.2 Keys that are numbers`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `6. Weighing numeric enums against the rest`,
      level: `advanced`,
      estimatedWords: 410,
      subtopics: [
        {
          heading: `6.1 A Set instead of flags`,
          level: `advanced`
        },
        {
          heading: `6.2 Translating to text at the border`,
          level: `advanced`
        }
      ]
    }
  ],
  miniProjectTitle: `Greenhouse controller`,
  exerciseCount: 3,
  interviewCount: 4
};
