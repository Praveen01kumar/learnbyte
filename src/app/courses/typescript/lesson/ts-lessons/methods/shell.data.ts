import { ILessonOutline } from '../../ts-lesson/ts-lesson-outline.interface';

export const lessonPart: ILessonOutline = {
  slug: `methods`,
  course: `TypeScript`,
  module: `Classes`,
  order: 26,
  title: `TypeScript Class Methods: Typing, Overloads and this`,
  subtitle: `Write methods whose signatures tell callers the truth, chain them without losing types, and stop this from going missing in callbacks.`,
  introduction: [
    `TypeScript class methods are functions with a home. They get the same parameter checks and return types as any other function, plus one extra value that arrives without being listed: this. Most trouble with methods comes from that hidden guest. You hand timer.tick to setInterval, it runs without its timer, and you read "Cannot read properties of undefined" in the console.`,
    `The compiler can prevent some of that and it can do a lot more besides. It can tell callers that the result type depends on the argument, that a method may be missing, or that a chain of calls still returns the subclass they started with.`,
    `This lesson deals with the signatures of methods and with this. How a subclass replaces a method is covered in the lessons on inheritance and overriding, and static methods have a lesson of their own.`
  ],
  summary: [
    `A method signature is a contract. The body can change, the types tell callers what to expect.`,
    `Optional methods have the type function or undefined and are called with ?.().`,
    `Overloads link arguments to results, and callers never see the implementation signature.`,
    `The this type keeps chains intact in subclasses, and this is Type narrows the object itself.`,
    `this depends on the call. Arrow function fields fix it per instance and give up sharing on the prototype.`,
    `Type parameters on a method are worked out for each call, and other code can reuse a method's types through indexed access.`
  ],
  metaTitle: `TypeScript Class Methods: Overloads, this and Chaining`,
  metaDescription: `Learn how to type class methods in TypeScript: return types, optional methods, overloads, fluent this types, arrow function fields and generic methods.`,
  keywords: [
    `typescript class methods`,
    `method overloads typescript`,
    `optional methods`,
    `this return type`,
    `arrow function class field`,
    `method chaining typescript`,
    `generic method`,
    `this parameter`
  ],
  level: `intermediate`,
  readTime: 35,
  updated: `2026-12-25`,
  versions: `TypeScript 5.0.4 (strict) · verified on Node.js 20.20.1`,
  prerequisites: [
    `Classes with fields and a constructor.`,
    `Function types, optional parameters and arrow functions.`,
    `A rough idea of how this works in JavaScript.`
  ],
  commonMistakes: [
    `Handing a method to a callback without its object.`,
    `Typing a chainable method with the class name instead of this.`,
    `Using overloads where a union or an optional parameter would be enough.`,
    `Trusting the compiler to verify which overload returns what. It checks the implementation only loosely.`,
    `Declaring all methods as arrow function fields as a precaution.`,
    `Writing generic methods whose type parameter appears only in the result.`,
    `Forgetting that an async method returns a promise and using the result directly.`
  ],
  bestPractices: [
    `Write return types for public methods and include undefined when nothing may be found.`,
    `Pass () => object.method() to callbacks, and use arrow function fields for handlers that are registered and removed.`,
    `Return this from methods meant for chaining and void from all others.`,
    `Order overloads from specific to general, and test each one.`,
    `Turn boolean state checks into this is predicates when they guard an optional field.`,
    `Derive wrapper types from the method with Parameters and ReturnType.`,
    `Enable the unbound-method rule of typescript-eslint.`
  ],
  faq: [
    {
      question: `Can a TypeScript class have optional methods?`,
      answer: `Yes, write a question mark after the name and no body: onFinish?(score: number): void. Calls need a check or optional chaining, and the function is assigned later.`
    },
    {
      question: `Do methods need an explicit return type?`,
      answer: `No, it is inferred. For public methods it is worth writing, because the error then shows up in the method and not at its callers.`
    },
    {
      question: `Can I overload a method with different bodies?`,
      answer: `No. There is one implementation behind all signatures, and it has to distinguish the cases itself. If the bodies have nothing in common, use methods with different names.`
    }
  ],
  furtherReading: [
    {
      label: `TypeScript Handbook: Classes, methods`,
      url: `https://www.typescriptlang.org/docs/handbook/2/classes.html#methods`
    },
    {
      label: `TypeScript Handbook: this at runtime in classes`,
      url: `https://www.typescriptlang.org/docs/handbook/2/classes.html#this-at-runtime-in-classes`
    },
    {
      label: `TypeScript Handbook: Function overloads`,
      url: `https://www.typescriptlang.org/docs/handbook/2/functions.html#function-overloads`
    },
    {
      label: `MDN: Method definitions`,
      url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Functions/Method_definitions`
    },
    {
      label: `typescript-eslint: unbound-method`,
      url: `https://typescript-eslint.io/rules/unbound-method/`
    }
  ],
  related: [
    {
      label: `Classes`,
      path: `/typescript/v1/classes`,
      lessonId: `classes`
    },
    {
      label: `Method Overriding`,
      path: `/typescript/v1/methodsM/methodOverriding`,
      lessonId: `method-overriding`
    },
    {
      label: `Static Methods`,
      path: `/typescript/v1/ooProgramming/staticMethods`,
      lessonId: `static-methods`
    },
    {
      label: `Declaring this in a Function`,
      path: `/typescript/v1/advance/declaringThisInFunction`,
      lessonId: `declaring-this-in-function`
    }
  ],
  previous: {
    label: `Properties`,
    path: `/typescript/v1/classes/properties`,
    lessonId: `properties`
  },
  next: {
    label: `Inheritance`,
    path: `/typescript/v1/classes/inheritance`,
    lessonId: `inheritance`
  },
  topics: [
    {
      heading: `1. Giving a method its signature`,
      level: `beginner`,
      estimatedWords: 470,
      subtopics: [
        {
          heading: `1.1 Written or inferred return types`,
          level: `beginner`
        },
        {
          heading: `1.2 Async methods`,
          level: `beginner`
        }
      ]
    },
    {
      heading: `2. Methods that may be missing`,
      level: `beginner`,
      estimatedWords: 456,
      subtopics: [
        {
          heading: `2.1 Fields that hold a function`,
          level: `beginner`
        },
        {
          heading: `2.2 Asking whether an object has a method`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `3. Overloading a method`,
      level: `intermediate`,
      estimatedWords: 447,
      subtopics: [
        {
          heading: `3.1 Literal arguments that decide the result`,
          level: `intermediate`
        },
        {
          heading: `3.2 When a union is better than overloads`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `4. Chaining and the this type`,
      level: `intermediate`,
      estimatedWords: 463,
      subtopics: [
        {
          heading: `4.1 Collecting types along the chain`,
          level: `intermediate`
        },
        {
          heading: `4.2 Methods that narrow their own object`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `5. Losing this, and arrow function fields`,
      level: `intermediate`,
      estimatedWords: 507,
      subtopics: [
        {
          heading: `5.1 Arrow function fields and their price`,
          level: `intermediate`
        },
        {
          heading: `5.2 Declaring this to catch detached methods`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `6. Generic methods and types derived from methods`,
      level: `advanced`,
      estimatedWords: 449,
      subtopics: [
        {
          heading: `6.1 Making a class iterable with a generator method`,
          level: `intermediate`
        },
        {
          heading: `6.2 Reusing a method's types elsewhere`,
          level: `advanced`
        }
      ]
    }
  ],
  miniProjectTitle: `Search query for a second-hand shop`,
  exerciseCount: 4,
  interviewCount: 4
};
