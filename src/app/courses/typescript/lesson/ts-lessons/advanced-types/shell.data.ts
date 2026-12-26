import { ILessonOutline } from '../../ts-lesson/ts-lesson-outline.interface';

export const lessonPart: ILessonOutline = {
  slug: `advanced-types`,
  course: `TypeScript`,
  module: `Advanced Types`,
  order: 70,
  title: `TypeScript Advanced Types: How the Type Operators Work Together`,
  subtitle: `Learn how keyof, typeof, indexed access, mapped, conditional and template literal types combine, so one declaration can feed the rest of your types.`,
  introduction: [
    `TypeScript advanced types solve one everyday problem: the same fact written down in three places. An interface lists the columns of a table, a union repeats the column names for sorting, and a third type repeats them again for the edit form. Add a column and you have to remember all three. Sooner or later somebody forgets.`,
    `The type operators let you write the fact once and compute the rest. keyof asks for the keys, typeof reads a type off a value, T[K] looks inside, a mapped type rebuilds an object, a conditional type decides, and a template literal type works on strings. Each one is small. The value comes from chaining them.`,
    `This lesson is the overview. It shows what each operator contributes, how to read a chain of them without getting lost, how to test the result, and where to stop. The sibling lessons take the operators apart one at a time.`
  ],
  summary: [
    `Type operators compute types from other types, so renaming a property in one place updates every type built on it.`,
    `typeof, keyof and T[K] read what already exists. Mapped types rebuild it, conditional types decide, template literal types handle names.`,
    `A mapped type indexed by its own keys gives a union with one member for each key.`,
    `Bare type parameters distribute over unions, and square brackets switch that off.`,
    `Recursive types suit small nested data. TS2589 tells you that a runtime check or a plain interface would be the better tool.`,
    `Computed types can be tested in the source file with assignments and an Equal helper.`
  ],
  metaTitle: `TypeScript Advanced Types: Combining Type Operators`,
  metaDescription: `A guided tour of TypeScript advanced types: see how keyof, typeof, mapped, conditional and template literal types combine, and when a plain type is better.`,
  keywords: [
    `typescript advanced types`,
    `type operators`,
    `type-level programming`,
    `mapped and conditional types`,
    `template literal types`,
    `derive types from values`,
    `recursive types`,
    `type instantiation is excessively deep`
  ],
  level: `advanced`,
  readTime: 38,
  updated: `2026-12-25`,
  versions: `TypeScript 5.0.4 (strict) · verified on Node.js 20.20.1 · key remapping and template literal types need 4.1+`,
  prerequisites: [
    `Comfortable use of interfaces, unions, literal types and type aliases.`,
    `Generics with constraints, such as K extends keyof T.`,
    `A first look at as const and narrowing helps, but is not required.`
  ],
  commonMistakes: [
    `Maintaining a hand-written copy of a list that could be derived from one source.`,
    `Leaving out as const and getting string where a union of literals was expected.`,
    `Reading a type chain left to right instead of from the innermost part outward.`,
    `Forgetting distribution and being puzzled by a union of both branches.`,
    `Trusting a template literal type to validate text that arrives at runtime.`,
    `Adding recursion before checking whether the data has a fixed depth.`,
    `Leaving assertions inside generic helpers untested, although the compiler has stopped helping there.`
  ],
  bestPractices: [
    `Choose one source of truth per fact, a type or a value, and derive the other side.`,
    `Name the intermediate steps of a long type and keep each alias short.`,
    `Put a few Equal assertions next to any type that contains a conditional.`,
    `Keep an unavoidable assertion inside one small function with a precise signature.`,
    `Look at the error a caller will see before you publish a clever type.`,
    `Watch the instantiation count with tsc --extendedDiagnostics when the editor starts to lag.`
  ],
  faq: [
    {
      question: `Do advanced types make my program slower?`,
      answer: `Not at runtime, because all of them are erased. They can slow down the compiler and the editor, mostly through deep recursion and very large unions.`
    },
    {
      question: `Do I need these types to write good TypeScript?`,
      answer: `Application code gets a long way with interfaces, unions and simple generics. You will meet the operators when you read library types, and a little keyof and typeof pays off in nearly every project. The recursive machinery belongs mostly in shared libraries.`
    },
    {
      question: `Which operator should I learn first?`,
      answer: `Take keyof, typeof and indexed access together. They are short, you can use them the same day, and mapped and conditional types are built on top of them.`
    }
  ],
  furtherReading: [
    {
      label: `TypeScript Handbook: Creating Types from Types`,
      url: `https://www.typescriptlang.org/docs/handbook/2/types-from-types.html`
    },
    {
      label: `TypeScript Handbook: Template Literal Types`,
      url: `https://www.typescriptlang.org/docs/handbook/2/template-literal-types.html`
    },
    {
      label: `TypeScript 4.1 release notes`,
      url: `https://www.typescriptlang.org/docs/handbook/release-notes/typescript-4-1.html`
    },
    {
      label: `TypeScript wiki: Performance`,
      url: `https://github.com/microsoft/TypeScript/wiki/Performance`
    }
  ],
  related: [
    {
      label: `Keyof`,
      path: `/typescript/v1/advancedTypes/keyof`,
      lessonId: `keyof`
    },
    {
      label: `Conditional types`,
      path: `/typescript/v1/advancedTypes/conditionalTypes`,
      lessonId: `conditional-types`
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
    label: `Discriminated unions`,
    path: `/typescript/v1/unionAndIntersectionTypes/discriminatedUnions`,
    lessonId: `discriminated-unions`
  },
  next: {
    label: `Conditional types`,
    path: `/typescript/v1/advancedTypes/conditionalTypes`,
    lessonId: `conditional-types`
  },
  topics: [
    {
      heading: `1. Types you compute from other types`,
      level: `intermediate`,
      estimatedWords: 637,
      subtopics: [
        {
          heading: `1.1 Read a type chain from the inside out`,
          level: `intermediate`
        },
        {
          heading: `1.2 Test a computed type like you test a function`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `2. Start from what the code already says`,
      level: `intermediate`,
      estimatedWords: 497,
      subtopics: [
        {
          heading: `2.1 Turn a list of values into a union`,
          level: `intermediate`
        },
        {
          heading: `2.2 A return type that follows the argument`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `3. Rebuild objects with mapped types`,
      level: `advanced`,
      estimatedWords: 520,
      subtopics: [
        {
          heading: `3.1 Rename keys while mapping`,
          level: `advanced`
        },
        {
          heading: `3.2 Keep only the keys you want`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `4. Decide and extract with conditional types`,
      level: `advanced`,
      estimatedWords: 528,
      subtopics: [
        {
          heading: `4.1 Unions are processed one member at a time`,
          level: `advanced`
        },
        {
          heading: `4.2 Derive a type from somebody else's function`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `5. Describe strings with template literal types`,
      level: `advanced`,
      estimatedWords: 463,
      subtopics: [
        {
          heading: `5.1 Patterns for open-ended strings`,
          level: `intermediate`
        },
        {
          heading: `5.2 Take a string type apart`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `6. Recursion, limits and knowing when to stop`,
      level: `advanced`,
      estimatedWords: 489,
      subtopics: [
        {
          heading: `6.1 Dot paths through a nested object`,
          level: `advanced`
        },
        {
          heading: `6.2 Hit the depth limit once, on purpose`,
          level: `advanced`
        }
      ]
    }
  ],
  miniProjectTitle: `Typed message catalogue`,
  exerciseCount: 4,
  interviewCount: 4
};
