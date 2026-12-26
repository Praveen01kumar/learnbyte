import { ILessonOutline } from '../../ts-lesson/ts-lesson-outline.interface';

export const lessonPart: ILessonOutline = {
  slug: `declaring-this-in-function`,
  course: `TypeScript`,
  module: `Advance`,
  order: 113,
  title: `Declaring this in a Function in TypeScript: The this Parameter Explained`,
  subtitle: `Tell the compiler what this must be, catch methods that lose their object, and type callbacks, mixable functions and fluent APIs.`,
  introduction: [
    `Declaring this in a TypeScript function answers a question JavaScript leaves open until the last moment. A function that reads this.rate works when it is called as meter.charge(), and fails when someone passes meter.charge to a timer. The function did not change. The call did. Nothing in the source of the function says what it needs, so the mistake is discovered by a user.`,
    `TypeScript lets you write the need down. You put this in the first position of the parameter list, with a type, and the compiler checks every call: is there an object in front of the dot, and does it have what the function wants? The parameter is imaginary. It does not count as an argument, and it is gone in the JavaScript.`,
    `You will not use it every day, because classes and arrow functions cover many cases without it. But it is the right tool for functions shared between objects, for callbacks a library calls with a special this, and for catching methods that get torn off their object. Those are exactly the bugs that are hard to find by reading.`
  ],
  summary: [
    `A this parameter comes first in the list, is checked at each call and leaves no trace in JavaScript.`,
    `TS2683 asks for a declaration, TS2684 reports a call with the wrong object or none.`,
    `call, apply and bind are checked against the declaration, and bind removes it from the resulting type.`,
    `In callback types, this: Something promises an object and this: void excludes one.`,
    `ThisType steers this in object literals, and type parameters keep the exact type of the object.`,
    `The type this in classes stands for the actual receiver and keeps chains and inherited factories precise.`
  ],
  metaTitle: `Declaring this in a TypeScript Function: Full Guide`,
  metaDescription: `Learn declaring this in a TypeScript function: the this parameter, lost methods, bind and call checks, this: void callbacks, ThisType and polymorphic this.`,
  keywords: [
    `declaring this in function`,
    `typescript this parameter`,
    `noimplicitthis`,
    `this void`,
    `thistype`,
    `thisparametertype`,
    `omitthisparameter`,
    `strictbindcallapply`,
    `polymorphic this`
  ],
  level: `advanced`,
  readTime: 36,
  updated: `2026-12-25`,
  versions: `TypeScript 5.0.4 (strict) · verified on Node.js 20.20.1 · the this parameter needs 2.0+, ThisType 2.3+, strictBindCallApply 3.2+, OmitThisParameter 3.3+`,
  prerequisites: [
    `How this gets its value in JavaScript: method calls, plain calls, call, apply and bind.`,
    `Arrow functions and how they take this from their surroundings.`,
    `Function types and basic generics.`
  ],
  commonMistakes: [
    `Passing a method as a callback without binding or wrapping it.`,
    `Assuming that strict finds detached methods without a this declaration.`,
    `Handing the object over as a first argument because this appears in the parameter list.`,
    `Using function expressions inside methods and losing the outer this.`,
    `Writing an arrow function where the caller supplies this.`,
    `Forgetting to forward this in a wrapper around a method.`,
    `Declaring the class name as the return type of chainable methods.`
  ],
  bestPractices: [
    `Describe only the properties the function reads in its this type.`,
    `Declare this on methods that travel, and this: void on callbacks you call without an object.`,
    `Prefer arrow functions inside methods.`,
    `Forward this with call or apply in wrappers, and carry its type in a type parameter.`,
    `Return this from fluent methods.`,
    `Offer an argument in addition to this in new callback APIs.`,
    `Replace a this function by an ordinary parameter if nobody calls it as a method.`
  ],
  faq: [
    {
      question: `Do I need to declare this in every class method?`,
      answer: `No. Inside the class the type is known. Declare it on methods that are often passed around, or in public interfaces whose users you do not know.`
    },
    {
      question: `Can an arrow function have a this parameter?`,
      answer: `No, the compiler reports TS2730. An arrow function takes this from where it is written, so there is nothing to declare.`
    },
    {
      question: `Should I avoid this altogether?`,
      answer: `You can write a lot of TypeScript with plain functions and closures. this remains useful with classes, with the DOM and with libraries that rely on it. Declare it when a standalone function uses it.`
    }
  ],
  furtherReading: [
    {
      label: `TypeScript Handbook: Declaring this in a Function`,
      url: `https://www.typescriptlang.org/docs/handbook/2/functions.html#declaring-this-in-a-function`
    },
    {
      label: `TypeScript Handbook: this at Runtime in Classes`,
      url: `https://www.typescriptlang.org/docs/handbook/2/classes.html#this-at-runtime-in-classes`
    },
    {
      label: `TypeScript Handbook: ThisType`,
      url: `https://www.typescriptlang.org/docs/handbook/utility-types.html#thistypetype`
    },
    {
      label: `TSConfig reference: noImplicitThis`,
      url: `https://www.typescriptlang.org/tsconfig#noImplicitThis`
    },
    {
      label: `MDN: this`,
      url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/this`
    }
  ],
  related: [
    {
      label: `Arrow functions`,
      path: `/typescript/v1/functions/arrowFunctions`,
      lessonId: `arrow-functions`
    },
    {
      label: `Methods`,
      path: `/typescript/v1/classes/methods`,
      lessonId: `methods`
    },
    {
      label: `Call Signatures`,
      path: `/typescript/v1/advance/callSignatures`,
      lessonId: `call-signatures`
    },
    {
      label: `Typing functions`,
      path: `/typescript/v1/fundamentals/function-types`,
      lessonId: `function-types`
    }
  ],
  previous: {
    label: `Call Signatures`,
    path: `/typescript/v1/advance/callSignatures`,
    lessonId: `call-signatures`
  },
  next: {
    label: `Construct Signatures`,
    path: `/typescript/v1/advance/constructSignatures`,
    lessonId: `construct-signatures`
  },
  topics: [
    {
      heading: `1. The this parameter`,
      level: `beginner`,
      estimatedWords: 530,
      subtopics: [
        {
          heading: `1.1 One function shared by several objects`,
          level: `beginner`
        },
        {
          heading: `1.2 Where this is known without a declaration`,
          level: `beginner`
        }
      ]
    },
    {
      heading: `2. Methods that lose their object`,
      level: `intermediate`,
      estimatedWords: 521,
      subtopics: [
        {
          heading: `2.1 Three repairs and what they cost`,
          level: `intermediate`
        },
        {
          heading: `2.2 Interfaces that demand their object`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `3. call, apply and bind`,
      level: `intermediate`,
      estimatedWords: 477,
      subtopics: [
        {
          heading: `3.1 Borrowing a method`,
          level: `intermediate`
        },
        {
          heading: `3.2 ThisParameterType and OmitThisParameter`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `4. Typing this in callbacks`,
      level: `intermediate`,
      estimatedWords: 499,
      subtopics: [
        {
          heading: `4.1 Supplying an object as this`,
          level: `intermediate`
        },
        {
          heading: `4.2 A decorator-free wrapper that keeps this`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `5. this in object literals and ThisType`,
      level: `advanced`,
      estimatedWords: 464,
      subtopics: [
        {
          heading: `5.1 Object literals with a known type`,
          level: `intermediate`
        },
        {
          heading: `5.2 Generic functions that return this object`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `6. this as a type in classes`,
      level: `advanced`,
      estimatedWords: 490,
      subtopics: [
        {
          heading: `6.1 Narrowing with this is`,
          level: `advanced`
        },
        {
          heading: `6.2 Static methods and the class as this`,
          level: `advanced`
        }
      ]
    }
  ],
  miniProjectTitle: `A tiny command bus with bound handlers`,
  exerciseCount: 4,
  interviewCount: 5
};
