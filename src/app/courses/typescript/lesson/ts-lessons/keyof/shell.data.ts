import { ILessonOutline } from '../../ts-lesson/ts-lesson-outline.interface';

export const lessonPart: ILessonOutline = {
  slug: `keyof`,
  course: `TypeScript`,
  module: `Advanced Types`,
  order: 75,
  title: `TypeScript keyof Operator: Property Names as a Type`,
  subtitle: `Turn the keys of a type into a union, use it to constrain functions, and handle the awkward cases: unions, classes, index signatures and strings from outside.`,
  introduction: [
    `The TypeScript keyof operator gives you the property names of a type as a union of literals. That sounds modest. In practice it ends a whole class of bugs in which a property name travels through the program as a plain string: the sort column in a table, the field name in a form error, the setting that somebody renamed last week.`,
    `A string parameter accepts "titel" just as willingly as "title". You notice when the column stays empty. With keyof Book as the parameter type, the misspelling is underlined while you type, and the editor offers the valid names.`,
    `The basics fit into one topic. After that the lesson looks at what keyof returns for less obvious types, how it works as a constraint, how unions and intersections change the answer, how to pick keys by the type of their value, and how to check a string that came from a URL.`
  ],
  summary: [
    `keyof T is the union of the property names of T, and it changes along with T.`,
    `With typeof in between it also works for objects that exist as values.`,
    `For dictionaries it is string | number, for classes only the public members count.`,
    `As a constraint it ties a key to an object and drives completion in the editor.`,
    `Unions reduce the keys to the common ones, intersections add them up.`,
    `Strings from outside need a runtime check before they may be called a key.`
  ],
  metaTitle: `TypeScript keyof Operator: From Basics to Edge Cases`,
  metaDescription: `Learn the TypeScript keyof operator: get property names as a union, constrain generic keys, filter keys by value type and check strings from users safely.`,
  keywords: [
    `typescript keyof`,
    `keyof operator`,
    `keyof typeof`,
    `K extends keyof T`,
    `keyof union types`,
    `PropertyKey`,
    `keys by value type`,
    `type guard for keys`
  ],
  level: `intermediate`,
  readTime: 35,
  updated: `2026-12-25`,
  versions: `TypeScript 5.0.4 (strict) · verified on Node.js 20.20.1`,
  prerequisites: [
    `Interfaces, literal types and unions.`,
    `Basic generics, at least a function with one type parameter.`,
    `Knowing what Object.keys and the in operator do in JavaScript.`
  ],
  commonMistakes: [
    `Using string for a parameter that must be a property name.`,
    `Writing keyof someVariable instead of keyof typeof someVariable.`,
    `Looking for a runtime list of names in a type.`,
    `Expecting all keys of all members from a union.`,
    `Calling string methods on a keyof T that may be a number or a symbol.`,
    `Turning user input into a key with an assertion.`,
    `Checking names with in and letting inherited properties through.`
  ],
  bestPractices: [
    `Put the object first and the key second, so that the editor can complete the names.`,
    `Use a separate K only when another type depends on the key.`,
    `Keep a Record over keyof T when the program needs the full list of names.`,
    `Validate names from outside once, with a predicate based on Object.hasOwn.`,
    `Name computed key unions after their purpose, for example EditableField.`,
    `Check the members when a key disappears: a new union variant without the property may be the cause.`
  ],
  faq: [
    {
      question: `What is the difference between keyof and Object.keys?`,
      answer: `keyof produces a type and exists only during compilation. Object.keys runs in the program and returns an array of strings. Neither replaces the other.`
    },
    {
      question: `Why do I need keyof typeof?`,
      answer: `keyof accepts a type. For a variable, typeof first gives the type of the value, and keyof then lists its property names.`
    },
    {
      question: `Why does keyof T include number and symbol in a generic function?`,
      answer: `JavaScript objects may have symbol keys, and TypeScript models array-like and numeric keys as number. The compiler has to allow for these as long as T is open. Use keyof T & string if you need text.`
    },
    {
      question: `Does keyof slow down compilation?`,
      answer: `Not noticeably for normal types. Only very large generated interfaces with thousands of properties make unions that take time to compare.`
    }
  ],
  furtherReading: [
    {
      label: `TypeScript Handbook: Keyof Type Operator`,
      url: `https://www.typescriptlang.org/docs/handbook/2/keyof-types.html`
    },
    {
      label: `TypeScript Handbook: Generics, type parameters in constraints`,
      url: `https://www.typescriptlang.org/docs/handbook/2/generics.html`
    },
    {
      label: `TypeScript 2.9 release notes: number and symbol keys`,
      url: `https://www.typescriptlang.org/docs/handbook/release-notes/typescript-2-9.html`
    },
    {
      label: `MDN: Object.hasOwn`,
      url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/hasOwn`
    }
  ],
  related: [
    {
      label: `Index types`,
      path: `/typescript/v1/advancedTypes/indexTypes`,
      lessonId: `index-types`
    },
    {
      label: `Typeof`,
      path: `/typescript/v1/advancedTypes/typeof`,
      lessonId: `typeof`
    },
    {
      label: `Generic constraints`,
      path: `/typescript/v1/generics/genericConstraints`,
      lessonId: `generic-constraints`
    },
    {
      label: `Mapped types`,
      path: `/typescript/v1/advancedTypes/mappedTypes`,
      lessonId: `mapped-types`
    }
  ],
  previous: {
    label: `Tuple types`,
    path: `/typescript/v1/advancedTypes/tupleTypes`,
    lessonId: `tuple-types`
  },
  next: {
    label: `Typeof`,
    path: `/typescript/v1/advancedTypes/typeof`,
    lessonId: `typeof`
  },
  topics: [
    {
      heading: `1. A union of property names`,
      level: `beginner`,
      estimatedWords: 459,
      subtopics: [
        {
          heading: `1.1 keyof works on types, typeof gets you there from a value`,
          level: `beginner`
        },
        {
          heading: `1.2 There is no list at runtime`,
          level: `beginner`
        }
      ]
    },
    {
      heading: `2. What keyof returns for other types`,
      level: `intermediate`,
      estimatedWords: 432,
      subtopics: [
        {
          heading: `2.1 When only string keys will do`,
          level: `intermediate`
        },
        {
          heading: `2.2 Classes show only their public side`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `3. keyof as a constraint`,
      level: `intermediate`,
      estimatedWords: 466,
      subtopics: [
        {
          heading: `3.1 Accept several keys and leave them out`,
          level: `intermediate`
        },
        {
          heading: `3.2 Keys that two types share`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `4. Unions and intersections turn around`,
      level: `advanced`,
      estimatedWords: 436,
      subtopics: [
        {
          heading: `4.1 All keys from all members`,
          level: `advanced`
        },
        {
          heading: `4.2 Require exactly the common part`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `5. Select keys by what they hold`,
      level: `advanced`,
      estimatedWords: 433,
      subtopics: [
        {
          heading: `5.1 Take names out of the union`,
          level: `intermediate`
        },
        {
          heading: `5.2 Keys that build new names`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `6. From an arbitrary string to a key`,
      level: `advanced`,
      estimatedWords: 448,
      subtopics: [
        {
          heading: `6.1 Parse a list of keys`,
          level: `intermediate`
        },
        {
          heading: `6.2 Compare two objects key by key`,
          level: `advanced`
        }
      ]
    }
  ],
  miniProjectTitle: `Catalogue query from a URL`,
  exerciseCount: 4,
  interviewCount: 4
};
