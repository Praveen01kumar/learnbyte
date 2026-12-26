import { ILessonOutline } from '../../ts-lesson/ts-lesson-outline.interface';

export const lessonPart: ILessonOutline = {
  slug: `literal-inference-type`,
  course: `TypeScript`,
  module: `Advance`,
  order: 125,
  title: `TypeScript Literal Inference: Keeping Exact Values in Your Types`,
  subtitle: `Carry precise literal types through objects, arrays and functions with as const, satisfies, constraints and const type parameters.`,
  introduction: [
    `Literal inference decides whether TypeScript remembers "asc" or merely string. You have met the wrong side of that decision if you ever built an options object, passed it on, and read that type 'string' is not assignable to type '"asc" | "desc"'. The value was right. It was even written two lines above. The compiler had thrown away the detail on the way.`,
    `It does so for a reason. A property can be changed, so promising that it will always be "asc" would be bold. But there are many values that nobody intends to change: route tables, column definitions, lists of permitted words. For these the exact text is the most useful information there is, since other types can be derived from it.`,
    `This lesson follows a literal on its way through a program. It starts in a variable, moves into objects and arrays, passes through function calls and comes out at the other end. At each station you will see what gets lost, and which tool preserves it with the least side effects.`
  ],
  summary: [
    `Literals keep their exact type in const variables and readonly fields, and are widened in changeable places.`,
    `An expected literal type prevents widening everywhere.`,
    `as const makes a whole literal exact and readonly, without checking it.`,
    `satisfies checks and keeps the literals the target type is interested in.`,
    `Constraints with primitives and const type parameters keep literals in generic calls.`,
    `Exact types are for values in the source code, and too much precision makes types hard to use.`
  ],
  metaTitle: `Literal Inference in TypeScript: as const and More`,
  metaDescription: `Learn TypeScript literal inference: why "GET" becomes string, how as const and satisfies keep exact types, and how const type parameters help callers.`,
  keywords: [
    `typescript literal inference`,
    `as const typescript`,
    `const type parameters`,
    `satisfies as const`,
    `literal types`,
    `string is not assignable to type`,
    `readonly tuple inference`
  ],
  level: `advanced`,
  readTime: 37,
  updated: `2026-12-25`,
  versions: `TypeScript 5.0.4 (strict) · verified on Node.js 20.20.1 · satisfies needs 4.9+, const type parameters need 5.0+`,
  prerequisites: [
    `Union types and literal types such as "asc" | "desc".`,
    `Generic functions with a constraint, for example <T extends string>.`,
    `The Type Inference lesson, and keyof and typeof in type positions.`
  ],
  commonMistakes: [
    `Relying on const for an object and expecting exact property types.`,
    `Putting as const on a variable or a call instead of on the literal.`,
    `Giving a const type parameter a changeable array as its constraint.`,
    `Moving a literal into a variable before a call that wanted to infer it.`,
    `Expecting satisfies with string values to preserve the words.`,
    `Taking as const for protection at run time.`,
    `Passing a readonly tuple to functions that ask for a changeable array.`
  ],
  bestPractices: [
    `Write a list of permitted values once with as const and derive the union.`,
    `Combine as const with satisfies for tables that must have a certain shape.`,
    `Let your helper functions keep literals through constraints or const type parameters.`,
    `Accept readonly arrays wherever you only read.`,
    `Declare the return type of callbacks that create tagged objects.`,
    `Widen deliberately with an annotation if a value is only a starting point.`,
    `Check external text with a type guard over the literal list.`
  ],
  faq: [
    {
      question: `Is as const the same as Object.freeze?`,
      answer: `No. as const exists only for the type checker and covers the whole literal. Object.freeze works at run time and covers one level. You can use both if other code might modify the object.`
    },
    {
      question: `Can I use const type parameters in an Angular 16 project?`,
      answer: `Yes, if the project has TypeScript 5.0 or newer installed. Angular 16 supports 5.0 but also still runs with 4.9. With the older compiler, use a constraint on the values or as const at the call.`
    },
    {
      question: `Should I use an enum or an as const object?`,
      answer: `Both give you named constants with a run-time object. An as const object accepts the plain text as well and adds no generated code, an enum insists on its members. The Enums lesson compares them in more detail.`
    }
  ],
  furtherReading: [
    {
      label: `TypeScript Handbook: Literal types and inference`,
      url: `https://www.typescriptlang.org/docs/handbook/2/everyday-types.html#literal-inference`
    },
    {
      label: `TypeScript 3.4 release notes: const assertions`,
      url: `https://www.typescriptlang.org/docs/handbook/release-notes/typescript-3-4.html#const-assertions`
    },
    {
      label: `TypeScript 4.9 release notes: satisfies`,
      url: `https://www.typescriptlang.org/docs/handbook/release-notes/typescript-4-9.html`
    },
    {
      label: `TypeScript 5.0 release notes: const type parameters`,
      url: `https://www.typescriptlang.org/docs/handbook/release-notes/typescript-5-0.html#const-type-parameters`
    },
    {
      label: `MDN: Object.freeze`,
      url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/freeze`
    }
  ],
  related: [
    {
      label: `Type widening and narrowing`,
      path: `/typescript/v1/typeInference/typeWideningAndNarrowing`,
      lessonId: `type-widening-and-narrowing`
    },
    {
      label: `Type inference with generics`,
      path: `/typescript/v1/generics/typeInferenceWithGenerics`,
      lessonId: `type-inference-with-generics`
    },
    {
      label: `Typeof`,
      path: `/typescript/v1/advancedTypes/typeof`,
      lessonId: `typeof`
    },
    {
      label: `String enums`,
      path: `/typescript/v1/enums/stringEnums`,
      lessonId: `string-enums`
    }
  ],
  previous: {
    label: `Specifying Type Arguments`,
    path: `/typescript/v1/advance/specifyingTypeArguments`,
    lessonId: `specifying-type-arguments`
  },
  next: {
    label: `Return type void`,
    path: `/typescript/v1/advance/returnTypeVoid`,
    lessonId: `return-type-void`
  },
  topics: [
    {
      heading: `1. Where a literal keeps its type`,
      level: `intermediate`,
      estimatedWords: 466,
      subtopics: [
        {
          heading: `1.1 Copying a constant into a variable`,
          level: `intermediate`
        },
        {
          heading: `1.2 Class fields and readonly`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `2. as const on objects and arrays`,
      level: `intermediate`,
      estimatedWords: 440,
      subtopics: [
        {
          heading: `2.1 How deep it goes, and what it does not freeze`,
          level: `intermediate`
        },
        {
          heading: `2.2 Where as const is not allowed`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `3. Literals as function arguments`,
      level: `advanced`,
      estimatedWords: 474,
      subtopics: [
        {
          heading: `3.1 Lists of literals`,
          level: `advanced`
        },
        {
          heading: `3.2 Literals inside an object argument`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `4. Const type parameters`,
      level: `advanced`,
      estimatedWords: 462,
      subtopics: [
        {
          heading: `4.1 The constraint has to allow readonly`,
          level: `advanced`
        },
        {
          heading: `4.2 Variables passed from outside`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `5. satisfies as a precise context`,
      level: `advanced`,
      estimatedWords: 489,
      subtopics: [
        {
          heading: `5.1 as const satisfies`,
          level: `advanced`
        },
        {
          heading: `5.2 Choosing between the tools`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `6. Literals that come out of functions`,
      level: `advanced`,
      estimatedWords: 443,
      subtopics: [
        {
          heading: `6.1 Factories for actions and messages`,
          level: `advanced`
        },
        {
          heading: `6.2 Building text types from parts`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `7. Precision has a price`,
      level: `advanced`,
      estimatedWords: 498,
      subtopics: [
        {
          heading: `7.1 readonly meets existing functions`,
          level: `advanced`
        },
        {
          heading: `7.2 Asking a literal list about unknown text`,
          level: `advanced`
        }
      ]
    }
  ],
  miniProjectTitle: `Typed navigation from one table`,
  exerciseCount: 4,
  interviewCount: 5
};
