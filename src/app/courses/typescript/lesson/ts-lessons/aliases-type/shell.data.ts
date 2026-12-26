import { ILessonOutline } from '../../ts-lesson/ts-lesson-outline.interface';

export const lessonPart: ILessonOutline = {
  slug: `aliases-type`,
  course: `TypeScript`,
  module: `Advance`,
  order: 123,
  title: `Type Aliases in TypeScript: Naming, Generic and Recursive Types in Depth`,
  subtitle: `Give any type a name, turn names into small type functions, describe nested data, and understand why errors sometimes show your name and sometimes do not.`,
  introduction: [
    `A TypeScript type alias gives a name to a type. That sounds like a convenience, and for the first few weeks it is: you are tired of writing "draft" | "review" | "published" in nine signatures, so you name it once. Then you notice that an alias can take parameters, refer to itself and be computed from other types, and it turns into the main tool for working with types at all.`,
    `The problems it solves grow along the same line. Without names, a rule about your data is spread over the program and drifts apart. Without parameters, you copy the same wrapper for each payload. Without recursion, you cannot describe a comment thread or a folder tree.`,
    `There are also a few surprises. An alias never creates a new type, so two aliases for string are as interchangeable as string and string. The compiler may show your carefully chosen name in one error and spell out forty characters of structure in the next. Both have simple reasons, and you will be able to predict them.`
  ],
  summary: [
    `An alias labels a type. It adds no identity and leaves no code behind.`,
    `Unions, tuples and function types can only be named by an alias, and one definition keeps all users in step.`,
    `Type parameters make an alias a function on types, with constraints and defaults but without inference.`,
    `Recursion works through properties, arrays and tuples, and in conditional types up to a depth limit that tail calls extend.`,
    `Messages show the alias under which a type was created. Primitives and aliases of aliases have no name of their own to show.`,
    `For type-level work, keep each alias small, derive from values where possible, and test the results in the compiler.`
  ],
  metaTitle: `TypeScript Type Aliases in Depth: Generic and Recursive`,
  metaDescription: `Go deep on TypeScript type aliases: naming unions, tuples and functions, generic and recursive aliases, how errors display them, and testing your own types.`,
  keywords: [
    `typescript type alias`,
    `type aliases typescript`,
    `generic type alias`,
    `recursive type alias`,
    `typescript union alias`,
    `tuple type alias`,
    `function type alias`,
    `type level programming`
  ],
  level: `intermediate`,
  readTime: 42,
  updated: `2026-12-25`,
  versions: `TypeScript 5.0.4 (strict) · verified on Node.js 20.20.1 · labelled tuples need 4.0+, tail recursion in conditional types needs 4.5+`,
  prerequisites: [
    `Object types, unions and arrays in TypeScript.`,
    `Basic generics: a function with a type parameter.`,
    `For the last two topics, a first contact with keyof and mapped types helps.`
  ],
  commonMistakes: [
    `Treating type UserId = string as protection against mixing up ids.`,
    `Looking for the alias at runtime, for example to loop over the members of a union.`,
    `Writing the same list as an array and as a union, and updating only one of them.`,
    `Leaving out the arguments of a generic alias and expecting them to be inferred.`,
    `Writing non-tail recursion in a type and hitting the depth limit with longer input.`,
    `Cramming a complete rule into one conditional type with five nested branches.`,
    `Publishing complicated aliases without a single check of what they produce.`
  ],
  bestPractices: [
    `Name a type when it stands for a decision that appears in more than one place.`,
    `Take names from the domain and leave the structure to the right-hand side.`,
    `Derive types from runtime values with as const and typeof when both are needed.`,
    `Give generic aliases constraints, so that wrong arguments fail at the point of use.`,
    `Split type-level logic into small aliases and hover over the intermediate steps.`,
    `Label tuple positions, and change to an object when there are more than three.`,
    `Add Equal and Expect checks for aliases that several modules depend on.`
  ],
  faq: [
    {
      question: `Should I use type or interface for objects?`,
      answer: `Either works for ordinary shapes. Follow the convention of your code base. Pick the alias when you need a union or a computed type, and the interface when others should be able to extend or augment the shape.`
    },
    {
      question: `Do many type aliases make my program slower?`,
      answer: `Not the program, since they are erased. Simple aliases do not matter to the compiler either. Deep recursion and large mapped or conditional types can slow down checking and the editor.`
    },
    {
      question: `Can I use a type alias with implements?`,
      answer: `Yes, if it resolves to an object type or an intersection of object types. A class cannot implement a union, because it would be unclear which members it has to supply.`
    }
  ],
  furtherReading: [
    {
      label: `TypeScript Handbook: Everyday Types, type aliases`,
      url: `https://www.typescriptlang.org/docs/handbook/2/everyday-types.html#type-aliases`
    },
    {
      label: `TypeScript Handbook: Creating Types from Types`,
      url: `https://www.typescriptlang.org/docs/handbook/2/types-from-types.html`
    },
    {
      label: `TypeScript 3.7 release notes: recursive type aliases`,
      url: `https://www.typescriptlang.org/docs/handbook/release-notes/typescript-3-7.html`
    },
    {
      label: `TypeScript 4.5 release notes: tail recursion`,
      url: `https://www.typescriptlang.org/docs/handbook/release-notes/typescript-4-5.html`
    },
    {
      label: `TypeScript Handbook: Object Types, tuples`,
      url: `https://www.typescriptlang.org/docs/handbook/2/objects.html#tuple-types`
    }
  ],
  related: [
    {
      label: `Interface vs. type alias`,
      path: `/typescript/v1/interfaces/interfaceVsTypeAlias`,
      lessonId: `interface-vs-type-alias`
    },
    {
      label: `Union types`,
      path: `/typescript/v1/unionAndIntersectionTypes/unionTypes`,
      lessonId: `union-types`
    },
    {
      label: `Mapped types`,
      path: `/typescript/v1/advancedTypes/mappedTypes`,
      lessonId: `mapped-types`
    },
    {
      label: `Conditional types`,
      path: `/typescript/v1/advancedTypes/conditionalTypes`,
      lessonId: `conditional-types`
    }
  ],
  previous: {
    label: `Writing Good Overloads`,
    path: `/typescript/v1/advance/writingGoodOverloads`,
    lessonId: `writing-good-overloads`
  },
  next: {
    label: `Specifying Type Arguments`,
    path: `/typescript/v1/advance/specifyingTypeArguments`,
    lessonId: `specifying-type-arguments`
  },
  topics: [
    {
      heading: `1. An alias is a name, not a new type`,
      level: `beginner`,
      estimatedWords: 507,
      subtopics: [
        {
          heading: `1.1 Two aliases for one type are interchangeable`,
          level: `beginner`
        },
        {
          heading: `1.2 Scope and sharing between files`,
          level: `beginner`
        }
      ]
    },
    {
      heading: `2. Naming unions, tuples and functions`,
      level: `beginner`,
      estimatedWords: 462,
      subtopics: [
        {
          heading: `2.1 Tuples with labelled positions`,
          level: `beginner`
        },
        {
          heading: `2.2 Function aliases and contextual parameters`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `3. Generic aliases as functions on types`,
      level: `intermediate`,
      estimatedWords: 461,
      subtopics: [
        {
          heading: `3.1 Constraints and defaults on alias parameters`,
          level: `intermediate`
        },
        {
          heading: `3.2 Fixing some arguments with a second alias`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `4. Recursive aliases for nested data`,
      level: `advanced`,
      estimatedWords: 566,
      subtopics: [
        {
          heading: `4.1 A type for any JSON value`,
          level: `intermediate`
        },
        {
          heading: `4.2 Recursive type functions and their depth limit`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `5. How aliases appear in errors and hovers`,
      level: `advanced`,
      estimatedWords: 546,
      subtopics: [
        {
          heading: `5.1 Reading long expanded types`,
          level: `intermediate`
        },
        {
          heading: `5.2 Interfaces or aliases for readable messages`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `6. Programming with aliases only`,
      level: `advanced`,
      estimatedWords: 525,
      subtopics: [
        {
          heading: `6.1 Deriving aliases from values`,
          level: `intermediate`
        },
        {
          heading: `6.2 Testing aliases without running anything`,
          level: `advanced`
        }
      ]
    }
  ],
  miniProjectTitle: `Order form described by aliases`,
  exerciseCount: 4,
  interviewCount: 4
};
