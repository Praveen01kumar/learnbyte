import { ILessonOutline } from '../../ts-lesson/ts-lesson-outline.interface';

export const lessonPart: ILessonOutline = {
  slug: `contextual-typing`,
  course: `TypeScript`,
  module: `Type Inference`,
  order: 57,
  title: `TypeScript Contextual Typing: How the Surroundings Give Your Code Its Types`,
  subtitle: `Understand why callback parameters need no annotations, when that comfort disappears, and how to write functions that offer good context.`,
  introduction: [
    `Contextual typing is the name for something you use every day without noticing. You write prices.map((price) => price * 2), and price is a number. Nobody wrote that down. Normal inference looks at a value and finds its type, but a parameter has no value yet. The information comes from the other side: map says what it is going to pass, and the compiler lets this knowledge flow into your function.`,
    `Things get interesting when it stops working. You move the callback into a variable to make the code tidier, and suddenly there is a red line and the message TS7006, although not a single character of the function has changed. The function is the same, its surroundings are not.`,
    `In this lesson you learn to see the surroundings. Which places provide a context, what exactly it influences, where it gets lost, and how to design your own functions in a way that callers get their types for free.`
  ],
  summary: [
    `Context is an expected type that flows into an expression.`,
    `It supplies parameter types to function expressions and keeps literals and tuples precise.`,
    `Annotations, arguments, return types, enclosing objects, as and satisfies create context.`,
    `Moving an expression into an unannotated variable removes it.`,
    `Unions of different function types and overloads can make the context ambiguous.`,
    `Generic calls handle callbacks from left to right, so the order of information counts.`
  ],
  metaTitle: `Contextual Typing in TypeScript With Examples`,
  metaDescription: `Learn how TypeScript contextual typing gives callbacks, object literals and tuples their types from outside, why TS7006 appears, and how to design for it.`,
  keywords: [
    `contextual typing`,
    `typescript callback parameter types`,
    `implicitly has an any type`,
    `TS7006`,
    `contextually typed functions`,
    `typescript event handler types`,
    `typescript inference direction`
  ],
  level: `intermediate`,
  readTime: 31,
  updated: `2026-12-25`,
  versions: `TypeScript 5.0.4 (strict) · verified on Node.js 20.20.1`,
  prerequisites: [
    `The Type Inference lesson, or a feel for what the compiler infers from values.`,
    `Function types such as (value: number) => string.`,
    `Array callbacks: map, filter, sort.`,
    `Reading a generic signature such as <T>(items: T[]) => T helps in one topic.`
  ],
  commonMistakes: [
    `Extracting a callback without giving it a type and then adding any.`,
    `Annotating parameters that the context supplies, with a type that is slightly different.`,
    `Declaring callbacks as Function in your own API.`,
    `Expecting implements to type the parameters of methods.`,
    `Building pairs in map and wondering why they are arrays of a union.`,
    `Placing the consuming callback before the producing one in a generic object.`,
    `Passing functions with several parameters by name to map.`
  ],
  bestPractices: [
    `Write short callbacks inline and let the call type them.`,
    `Name function types that occur more than once and use them on variables.`,
    `Put data before callbacks in the parameter list.`,
    `Describe events, commands and columns with one map or union from which callbacks are derived.`,
    `Use satisfies for tables of functions.`,
    `Try out your own API without annotations before you publish it.`,
    `Keep callback parameters mandatory in the type if you always pass them.`
  ],
  faq: [
    {
      question: `Does contextual typing also work in JavaScript files?`,
      answer: `Yes, when they are checked with checkJs. The context comes from library declarations and from JSDoc types, for example a @type comment with a function type above a variable.`
    },
    {
      question: `Does TypeScript use the context for class methods?`,
      answer: `Not for methods that implement an interface or override a base method. Their parameters must be annotated. Methods in an object literal with an expected type do get the context.`
    },
    {
      question: `Is unknown in a callback a sign that context failed?`,
      answer: `Usually it means that a type parameter could not be determined from the other arguments. Look for data that would settle it, change the order, or pass the type argument explicitly.`
    }
  ],
  furtherReading: [
    {
      label: `TypeScript Handbook: Contextual typing`,
      url: `https://www.typescriptlang.org/docs/handbook/type-inference.html#contextual-typing`
    },
    {
      label: `TypeScript Handbook: More on Functions`,
      url: `https://www.typescriptlang.org/docs/handbook/2/functions.html`
    },
    {
      label: `TypeScript 4.7 release notes: function inference in objects and methods`,
      url: `https://www.typescriptlang.org/docs/handbook/release-notes/typescript-4-7.html`
    },
    {
      label: `TypeScript Handbook: ThisType`,
      url: `https://www.typescriptlang.org/docs/handbook/utility-types.html#thistypetype`
    },
    {
      label: `MDN: EventTarget`,
      url: `https://developer.mozilla.org/en-US/docs/Web/API/EventTarget`
    }
  ],
  related: [
    {
      label: `Type annotations and inference`,
      path: `/typescript/v1/fundamentals/annotations-and-inference`,
      lessonId: `annotations-and-inference`
    },
    {
      label: `Type inference with generics`,
      path: `/typescript/v1/generics/typeInferenceWithGenerics`,
      lessonId: `type-inference-with-generics`
    },
    {
      label: `Return type void`,
      path: `/typescript/v1/advance/returnTypeVoid`,
      lessonId: `return-type-void`
    },
    {
      label: `Best common type`,
      path: `/typescript/v1/typeInference/bestCommonType`,
      lessonId: `best-common-type`
    }
  ],
  previous: {
    label: `Composition over Inheritance`,
    path: `/typescript/v1/mixins/compositionOverInheritance`,
    lessonId: `composition-over-inheritance`
  },
  next: {
    label: `Best common type`,
    path: `/typescript/v1/typeInference/bestCommonType`,
    lessonId: `best-common-type`
  },
  topics: [
    {
      heading: `1. Types that flow inward`,
      level: `beginner`,
      estimatedWords: 522,
      subtopics: [
        {
          heading: `1.1 Leaving parameters out`,
          level: `beginner`
        },
        {
          heading: `1.2 Event handlers`,
          level: `beginner`
        }
      ]
    },
    {
      heading: `2. Where context comes from`,
      level: `intermediate`,
      estimatedWords: 454,
      subtopics: [
        {
          heading: `2.1 From a declared return type`,
          level: `intermediate`
        },
        {
          heading: `2.2 From an assertion or satisfies`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `3. When the context is lost`,
      level: `intermediate`,
      estimatedWords: 482,
      subtopics: [
        {
          heading: `3.1 Class members and interfaces`,
          level: `intermediate`
        },
        {
          heading: `3.2 Unions and overloads as unclear surroundings`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `4. Context and literal values`,
      level: `intermediate`,
      estimatedWords: 474,
      subtopics: [
        {
          heading: `4.1 Pairs and other tuples`,
          level: `intermediate`
        },
        {
          heading: `4.2 Choosing the right member of a union`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `5. Context in generic calls`,
      level: `advanced`,
      estimatedWords: 486,
      subtopics: [
        {
          heading: `5.1 Parameter order in your own functions`,
          level: `advanced`
        },
        {
          heading: `5.2 A context for this`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `6. Designing functions that give good context`,
      level: `advanced`,
      estimatedWords: 446,
      subtopics: [
        {
          heading: `6.1 A void result accepts everything`,
          level: `intermediate`
        },
        {
          heading: `6.2 Built-in callbacks that pass more than you think`,
          level: `advanced`
        }
      ]
    }
  ],
  miniProjectTitle: `Form validator with typed rules`,
  exerciseCount: 3,
  interviewCount: 4
};
