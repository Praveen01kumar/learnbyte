import { ILessonOutline } from '../../ts-lesson/ts-lesson-outline.interface';

export const lessonPart: ILessonOutline = {
  slug: `call-signatures`,
  course: `TypeScript`,
  module: `Advance`,
  order: 112,
  title: `Call Signatures in TypeScript: Typing Functions That Are Also Objects`,
  subtitle: `Describe a callable with properties, methods and several ways to be called, and build one without tricking the compiler.`,
  introduction: [
    `Think of a translation helper. You call it like a function, t("cart.empty"), and it also has things attached: t.locale, t.has("cart.empty"). An arrow type can describe the call and has no room for the rest. An ordinary object type has room for the properties and no way to say "you can call me". TypeScript call signatures close that gap. They are a member of an object type that has no name, only parentheses.`,
    `You have used values of this kind for years. expect in a test library is a function with expect.extend on it. Number is a function with Number.parseFloat. Many small tools in a codebase would be nicer that way too, if people were not afraid of typing them.`,
    `The syntax fits on one line. The interesting parts are what follows from it: how you create such a value honestly, what several signatures in one type mean for callers and for implementers, where the type parameter belongs, and when the compiler considers two callables interchangeable.`
  ],
  summary: [
    `A call signature is an unnamed member that makes an object type callable.`,
    `With it you can type functions that carry properties, methods and state.`,
    `Object.assign and assignments to a const function build such values with full checking.`,
    `Several signatures form an overload set that is searched from top to bottom.`,
    `A type parameter on the signature serves every call, one on the interface is fixed in advance.`,
    `Compatibility compares parameters in reverse and results forwards, and void accepts any result.`
  ],
  metaTitle: `TypeScript Call Signatures: Functions With Properties`,
  metaDescription: `Learn TypeScript call signatures: the syntax in object types, functions with properties, overload sets, generic signatures and the rules for assigning them.`,
  keywords: [
    `typescript call signature`,
    `call signatures`,
    `function with properties`,
    `callable object type`,
    `overload signatures`,
    `generic call signature`,
    `hybrid types`,
    `function type expression`
  ],
  level: `intermediate`,
  readTime: 38,
  updated: `2026-12-25`,
  versions: `TypeScript 5.0.4 (strict) · verified on Node.js 20.20.1 · properties assigned to function declarations are recognised since 3.1`,
  prerequisites: [
    `Function type expressions such as (text: string) => number.`,
    `Object types and interfaces.`,
    `Knowing that JavaScript functions are objects and can carry properties.`
  ],
  commonMistakes: [
    `Using an arrow before the return type inside braces.`,
    `Asserting a bare function to a type with properties and forgetting to add them.`,
    `Assigning to name or length on a function, which compiles and throws at runtime.`,
    `Expecting Object.assign to copy a getter as a getter.`,
    `Putting the general overload first, so that the specific one is never reached.`,
    `Fixing a type parameter on the interface when each call should choose its own.`,
    `Making something callable that has no obvious main action.`
  ],
  bestPractices: [
    `Use the arrow form for a single signature and braces for everything beyond it.`,
    `Assemble callables with Object.assign or expando assignments, so missing members are reported.`,
    `Implement overload sets with an overloaded function declaration.`,
    `Return callables from factories and keep their state in a closure.`,
    `Accept the smallest signature a function needs. It simplifies tests and reuse.`,
    `Mark properties of the callable as readonly unless callers are supposed to change them.`
  ],
  faq: [
    {
      question: `Can a class instance be callable?`,
      answer: `Not directly. An instance has no call signature, and calling it is a TypeError in JavaScript. Return a function with properties from a factory if you want that syntax.`
    },
    {
      question: `Should I use interface or type for a callable?`,
      answer: `Both work. An interface shows its name in errors and can be extended, a type alias is shorter for a single arrow signature. Follow the habit of your project.`
    },
    {
      question: `Can a type have a call signature and a construct signature at the same time?`,
      answer: `Yes. Date in the standard library is an example: Date() returns a string, new Date() an object. The lesson on construct signatures covers how to describe that.`
    }
  ],
  furtherReading: [
    {
      label: `TypeScript Handbook: Call Signatures`,
      url: `https://www.typescriptlang.org/docs/handbook/2/functions.html#call-signatures`
    },
    {
      label: `TypeScript Handbook: Function Overloads`,
      url: `https://www.typescriptlang.org/docs/handbook/2/functions.html#function-overloads`
    },
    {
      label: `TypeScript Handbook: Type Compatibility`,
      url: `https://www.typescriptlang.org/docs/handbook/type-compatibility.html`
    },
    {
      label: `TypeScript 3.1 release notes: properties on functions`,
      url: `https://www.typescriptlang.org/docs/handbook/release-notes/typescript-3-1.html`
    },
    {
      label: `MDN: Object.assign`,
      url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/assign`
    },
    {
      label: `MDN: Function.name`,
      url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Function/name`
    }
  ],
  related: [
    {
      label: `Construct Signatures`,
      path: `/typescript/v1/advance/constructSignatures`,
      lessonId: `construct-signatures`
    },
    {
      label: `Typing functions`,
      path: `/typescript/v1/fundamentals/function-types`,
      lessonId: `function-types`
    },
    {
      label: `Writing Good Overloads`,
      path: `/typescript/v1/advance/writingGoodOverloads`,
      lessonId: `writing-good-overloads`
    },
    {
      label: `Interfaces`,
      path: `/typescript/v1/interfaces`,
      lessonId: `interfaces`
    }
  ],
  previous: {
    label: `Generic Object Types`,
    path: `/typescript/v1/advance/genericObjectTypes`,
    lessonId: `generic-object-types`
  },
  next: {
    label: `Declaring this in a Function`,
    path: `/typescript/v1/advance/declaringThisInFunction`,
    lessonId: `declaring-this-in-function`
  },
  topics: [
    {
      heading: `1. A call signature is a member without a name`,
      level: `beginner`,
      estimatedWords: 546,
      subtopics: [
        {
          heading: `1.1 Choosing between the arrow and the braces`,
          level: `beginner`
        },
        {
          heading: `1.2 Not everything with a method is callable`,
          level: `beginner`
        }
      ]
    },
    {
      heading: `2. Building functions with properties`,
      level: `intermediate`,
      estimatedWords: 579,
      subtopics: [
        {
          heading: `2.1 The names a function already uses`,
          level: `intermediate`
        },
        {
          heading: `2.2 Methods and derived values on the function`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `3. Several call signatures in one type`,
      level: `intermediate`,
      estimatedWords: 543,
      subtopics: [
        {
          heading: `3.1 Why an arrow function does not fit an overload set`,
          level: `intermediate`
        },
        {
          heading: `3.2 Unions do not match two signatures at once`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `4. Generic call signatures: type parameter placement`,
      level: `intermediate`,
      estimatedWords: 494,
      subtopics: [
        {
          heading: `4.1 Combining generic signature and properties`,
          level: `advanced`
        },
        {
          heading: `4.2 Type predicates and assertions as signatures`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `5. When two callables are compatible`,
      level: `advanced`,
      estimatedWords: 543,
      subtopics: [
        {
          heading: `5.1 Return type void in a signature`,
          level: `advanced`
        },
        {
          heading: `5.2 Intersections, unions and merged interfaces`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `6. Designing an API around a callable`,
      level: `advanced`,
      estimatedWords: 464,
      subtopics: [
        {
          heading: `6.1 Tagged templates are calls too`,
          level: `advanced`
        },
        {
          heading: `6.2 Swapping a callable in tests`,
          level: `advanced`
        }
      ]
    }
  ],
  miniProjectTitle: `A feature flag client you can call`,
  exerciseCount: 4,
  interviewCount: 4
};
