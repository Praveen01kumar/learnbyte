import { ILessonOutline } from '../../ts-lesson/ts-lesson-outline.interface';

export const lessonPart: ILessonOutline = {
  slug: `string-enums`,
  course: `TypeScript`,
  module: `Enums`,
  order: 37,
  title: `TypeScript String Enums: Readable Values That Survive Logs, JSON and Refactoring`,
  subtitle: `Give every enum member a text value, understand why raw strings are refused, and move safely between your code and stored data.`,
  introduction: [
    `TypeScript string enums exist because of a moment every developer knows. It is late, something is broken, and the log says: job 8812 changed from 2 to 4. You now need the source code, in the version that was running, to find out what happened. With a string enum the same line says: job 8812 changed from "printing" to "jammed".`,
    `The value of each member is text that you write down yourself. It reads well in logs, in databases and in network tabs, and it does not depend on the order of the members. In exchange you type a little more, and you give up counting and comparing by size.`,
    `String enums are also stricter than their numeric relatives. A plain string is never accepted in place of a member, not even when the text is identical. That rule annoys people until they see what it protects, so a good part of this lesson is about living with it: at the borders of your program, in tests, and when values need to change.`
  ],
  summary: [
    `Each member has a text value that you write yourself, independent of its position.`,
    `Members can be used as strings, while strings are not accepted as members.`,
    `Object.values gives a clean, typed list that serves menus and validation.`,
    `A template literal type over the enum yields the union of its values.`,
    `Renaming a member is harmless. Changing a value is a data migration.`,
    `Literal unions cover the simple cases with less machinery.`
  ],
  metaTitle: `String Enums in TypeScript: Values, JSON, Parsing`,
  metaDescription: `Master TypeScript string enums: readable values, why plain strings are rejected, parsing JSON input, iterating members, subsets and safe value migrations.`,
  keywords: [
    `typescript string enums`,
    `string enum to union`,
    `convert string to enum`,
    `enum json typescript`,
    `string enum vs union`,
    `iterate string enum`,
    `enum template literal`
  ],
  level: `beginner`,
  readTime: 32,
  updated: `2026-12-25`,
  versions: `TypeScript 5.0.4 (strict) · verified on Node.js 20.20.1 · template literal types over enums need 4.1+`,
  prerequisites: [
    `The Enums lesson, for the basic syntax and the difference between type and object.`,
    `Union types and literal types at reading level.`,
    `JSON.parse and JSON.stringify.`
  ],
  commonMistakes: [
    `Confusing names with values when parsing. The outside world sends the value.`,
    `Asserting raw text into the enum type without a check.`,
    `Changing a value during a clean-up, although data with the old text exists.`,
    `Using text for users as the value of a member.`,
    `Giving two members the same value through copy and paste.`,
    `Adding an artificial Unknown member that ends up in the database.`,
    `Repeating the list of members by hand for menus and validation.`
  ],
  bestPractices: [
    `Choose one style for values and check it in a test if many people edit the enum.`,
    `Read values with one parser per enum, or with one generic parser for all.`,
    `Use members and not raw text in application code and tests.`,
    `Keep labels, colours and icons in Records keyed by the enum.`,
    `Accept former values in the parser and write only the current ones.`,
    `Include the allowed values in error messages.`,
    `Use a literal union when names, a runtime list and a central declaration bring you nothing.`
  ],
  faq: [
    {
      question: `Are string enums better than numeric enums?`,
      answer: `For anything that is stored, logged or sent, usually yes, since the value explains itself and does not depend on order. Numeric enums keep their place for ordered scales, bit flags and codes defined by others.`
    },
    {
      question: `Can string enum values be computed?`,
      answer: `They can be built from constants, for example with a template string over other constants, since TypeScript 5.0. A function call that returns a string is not allowed.`
    },
    {
      question: `How do I use a string enum in an Angular template?`,
      answer: `Templates only see members of the component class. Assign the enum object to a class field, for example readonly role = Role, and refer to that field in the template.`
    }
  ],
  furtherReading: [
    {
      label: `TypeScript Handbook: String enums`,
      url: `https://www.typescriptlang.org/docs/handbook/enums.html#string-enums`
    },
    {
      label: `TypeScript Handbook: Template literal types`,
      url: `https://www.typescriptlang.org/docs/handbook/2/template-literal-types.html`
    },
    {
      label: `TypeScript Handbook: Objects vs enums`,
      url: `https://www.typescriptlang.org/docs/handbook/enums.html#objects-vs-enums`
    },
    {
      label: `MDN: Object.entries`,
      url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/entries`
    },
    {
      label: `MDN: JSON.parse`,
      url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/JSON/parse`
    }
  ],
  related: [
    {
      label: `Enums`,
      path: `/typescript/v1/enums`,
      lessonId: `enums`
    },
    {
      label: `Numeric enums`,
      path: `/typescript/v1/enums/numericEnums`,
      lessonId: `numeric-enums`
    },
    {
      label: `User-defined type guards`,
      path: `/typescript/v1/typeGuards/userDefinedTypeGuards`,
      lessonId: `user-defined-type-guards`
    },
    {
      label: `Union types`,
      path: `/typescript/v1/unionAndIntersectionTypes/unionTypes`,
      lessonId: `union-types`
    }
  ],
  previous: {
    label: `Numeric enums`,
    path: `/typescript/v1/enums/numericEnums`,
    lessonId: `numeric-enums`
  },
  next: {
    label: `Computed and constant members`,
    path: `/typescript/v1/enums/computedAndConstantMembers`,
    lessonId: `computed-and-constant-members`
  },
  topics: [
    {
      heading: `1. Every member carries its own text`,
      level: `beginner`,
      estimatedWords: 509,
      subtopics: [
        {
          heading: `1.1 Picking a value style and keeping it`,
          level: `beginner`
        },
        {
          heading: `1.2 Comparing and switching`,
          level: `beginner`
        }
      ]
    },
    {
      heading: `2. Why a plain string is refused`,
      level: `beginner`,
      estimatedWords: 554,
      subtopics: [
        {
          heading: `2.1 Letting callers pass the text`,
          level: `intermediate`
        },
        {
          heading: `2.2 Two enums with the same text`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `3. JSON, databases and the way back`,
      level: `intermediate`,
      estimatedWords: 449,
      subtopics: [
        {
          heading: `3.1 A guard for lists and objects`,
          level: `intermediate`
        },
        {
          heading: `3.2 Tolerant input`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `4. Members as keys, lists and subsets`,
      level: `intermediate`,
      estimatedWords: 421,
      subtopics: [
        {
          heading: `4.1 Working with part of an enum`,
          level: `intermediate`
        },
        {
          heading: `4.2 Building other strings from members`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `5. Changing values that are already out there`,
      level: `advanced`,
      estimatedWords: 467,
      subtopics: [
        {
          heading: `5.1 From numeric to string`,
          level: `advanced`
        },
        {
          heading: `5.2 Handling values from the future`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `6. String enum, literal union or both`,
      level: `advanced`,
      estimatedWords: 476,
      subtopics: [
        {
          heading: `6.1 What the compiler writes`,
          level: `intermediate`
        },
        {
          heading: `6.2 A generic reader for all your enums`,
          level: `advanced`
        }
      ]
    }
  ],
  miniProjectTitle: `Radio schedule importer`,
  exerciseCount: 3,
  interviewCount: 4
};
