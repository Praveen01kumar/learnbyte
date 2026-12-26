import { ILessonOutline } from '../../ts-lesson/ts-lesson-outline.interface';

export const lessonPart: ILessonOutline = {
  slug: `standalone-objects`,
  course: `TypeScript`,
  module: `Object Oriented Programming`,
  order: 95,
  title: `Standalone Objects in TypeScript: Literals, Factories and Prototypes`,
  subtitle: `Build well-typed objects without writing a class: single literals, as const settings, factory functions, safe copies and Object.create.`,
  introduction: [
    `Standalone objects in TypeScript are objects that nobody made with new. You write a pair of braces, or call a function that returns one, and have a complete object with data and methods. JavaScript has always worked like that. Developers who come from Java or C# tend to wrap everything in classes all the same, and end up with a class of which there is exactly one instance.`,
    `TypeScript supports the direct way very well. It infers the type of a literal down to the last property, knows what this means inside its methods, and can derive types from the object, so that you do not have to describe it twice. You only need to know a few rules about widening, copying and this.`,
    `We begin with a single literal and its type, then look at constants, factory functions and copies, and finish with Object.create, where the compiler needs your help.`
  ],
  summary: [
    `An object literal gives you an object and its type in one step, without a class.`,
    `as const creates exact, readonly types from which you can derive unions of keys and values.`,
    `Modules are singletons already, and an exported object is shared by all importers.`,
    `Factories keep private state in closures and need neither new nor this.`,
    `this in a literal has the type of the literal, but only the call decides what it is at runtime.`,
    `Spread copies one level, structuredClone copies nested data, and Object.create links instead of copying.`
  ],
  metaTitle: `Standalone Objects in TypeScript Without Classes`,
  metaDescription: `Create typed objects in TypeScript without classes: object literals with methods, as const singletons, factory functions, this typing and Object.create.`,
  keywords: [
    `standalone objects typescript`,
    `typescript object literal`,
    `factory function typescript`,
    `as const object`,
    `singleton object`,
    `thistype`,
    `object.create typescript`,
    `satisfies`
  ],
  level: `intermediate`,
  readTime: 33,
  updated: `2026-12-25`,
  versions: `TypeScript 5.0.4 (strict) · verified on Node.js 20.20.1 · satisfies needs 4.9+`,
  prerequisites: [
    `Object types, interfaces and type aliases.`,
    `Functions, closures and arrow functions in JavaScript.`,
    `A first look at classes, for comparison.`
  ],
  commonMistakes: [
    `Writing a class for a thing that exists exactly once.`,
    `Adding properties to a literal after it was created instead of declaring them from the beginning.`,
    `Using arrow functions as methods of a literal and expecting this to be the object.`,
    `Taking a spread for a deep copy.`,
    `Returning a state variable by value from a factory and wondering why it never changes.`,
    `Using the result of Object.create without a type.`,
    `Maintaining a union type by hand although the constant object already contains all the keys.`
  ],
  bestPractices: [
    `Begin with a literal, move to a factory for several objects and to a class when you need its features.`,
    `Put as const behind constants and derive types with typeof and keyof.`,
    `Check configuration objects with satisfies so that their exact type is kept.`,
    `Give exported factories an interface as their return type.`,
    `Treat data as readonly and return changed copies.`,
    `Hide any from Object.create or JSON.parse behind one function with a clear signature.`,
    `Use a Map for dictionaries whose keys come from outside.`
  ],
  faq: [
    {
      question: `Can objects in TypeScript have methods without a class?`,
      answer: `Yes. Write the method directly in the literal. The compiler infers its type, and inside the method this refers to the object as long as you call it on the object.`
    },
    {
      question: `What is the difference between satisfies and a type annotation?`,
      answer: `Both check the literal against a type. With an annotation the variable has the annotated type afterwards. With satisfies it keeps its more precise inferred type. satisfies needs TypeScript 4.9 or newer.`
    },
    {
      question: `How do I copy an object in TypeScript?`,
      answer: `Use the spread syntax for one level and structuredClone for nested data. Class instances need a method of their own, because both ways lose the methods from the prototype.`
    }
  ],
  furtherReading: [
    {
      label: `TypeScript Handbook: Object Types`,
      url: `https://www.typescriptlang.org/docs/handbook/2/objects.html`
    },
    {
      label: `TypeScript 4.9 release notes: satisfies`,
      url: `https://www.typescriptlang.org/docs/handbook/release-notes/typescript-4-9.html`
    },
    {
      label: `TypeScript Handbook: ThisType`,
      url: `https://www.typescriptlang.org/docs/handbook/utility-types.html#thistypetype`
    },
    {
      label: `MDN: Object.create`,
      url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/create`
    },
    {
      label: `MDN: structuredClone`,
      url: `https://developer.mozilla.org/en-US/docs/Web/API/Window/structuredClone`
    }
  ],
  related: [
    {
      label: `Classes`,
      path: `/typescript/v1/classes`,
      lessonId: `classes`
    },
    {
      label: `Composition`,
      path: `/typescript/v1/ooProgramming/composition`,
      lessonId: `composition`
    },
    {
      label: `Object Methods`,
      path: `/typescript/v1/methodsM/objectMethods`,
      lessonId: `object-methods`
    },
    {
      label: `Literal Inference Type`,
      path: `/typescript/v1/advance/literalInferenceType`,
      lessonId: `literal-inference-type`
    }
  ],
  previous: {
    label: `Object Oriented Programming`,
    path: `/typescript/v1/ooProgramming`,
    lessonId: `oo-programming`
  },
  next: {
    label: `Property Modifiers`,
    path: `/typescript/v1/ooProgramming/propertyModifiers`,
    lessonId: `property-modifiers`
  },
  topics: [
    {
      heading: `1. One literal, one object`,
      level: `beginner`,
      estimatedWords: 503,
      subtopics: [
        {
          heading: `1.1 Inferred, annotated or checked with satisfies`,
          level: `beginner`
        },
        {
          heading: `1.2 Getters and computed names in a literal`,
          level: `beginner`
        }
      ]
    },
    {
      heading: `2. Constant objects and singletons`,
      level: `beginner`,
      estimatedWords: 412,
      subtopics: [
        {
          heading: `2.1 Deriving unions from the values`,
          level: `intermediate`
        },
        {
          heading: `2.2 A module as a singleton`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `3. Factory functions instead of classes`,
      level: `intermediate`,
      estimatedWords: 467,
      subtopics: [
        {
          heading: `3.1 Naming the type of a factory result`,
          level: `intermediate`
        },
        {
          heading: `3.2 Building factories from other factories`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `4. How this is typed in object literals`,
      level: `intermediate`,
      estimatedWords: 441,
      subtopics: [
        {
          heading: `4.1 Arrow functions do not see the object`,
          level: `intermediate`
        },
        {
          heading: `4.2 Describing this with ThisType`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `5. Copying and changing plain objects`,
      level: `intermediate`,
      estimatedWords: 410,
      subtopics: [
        {
          heading: `5.1 Shallow copies share their inner objects`,
          level: `beginner`
        },
        {
          heading: `5.2 Deep copies with structuredClone`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `6. Object.create and prototypes without classes`,
      level: `advanced`,
      estimatedWords: 479,
      subtopics: [
        {
          heading: `6.1 Defaults through the prototype chain`,
          level: `advanced`
        },
        {
          heading: `6.2 Dictionaries without a prototype`,
          level: `advanced`
        }
      ]
    }
  ],
  miniProjectTitle: `A pocket recipe scaler`,
  exerciseCount: 4,
  interviewCount: 4
};
