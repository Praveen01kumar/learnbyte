import { ILessonOutline } from '../../ts-lesson/ts-lesson-outline.interface';

export const lessonPart: ILessonOutline = {
  slug: `instanceof-type-guards`,
  course: `TypeScript`,
  module: `Type Guards`,
  order: 64,
  title: `instanceof Type Guards in TypeScript: Narrowing Class Instances`,
  subtitle: `How the prototype chain decides the answer, what the compiler concludes from it, and the situations where a perfectly good object fails the test.`,
  introduction: [
    `Suppose a print shop queue holds poster jobs and booklet jobs, each an instance of its own class. When a job reaches the front you need to know which class made it, because only booklets have a page count to fold. The instanceof type guard answers that question at runtime, and TypeScript follows along: after the test you can use every property and method the class defines.`,
    `Where typeof stops at "object", instanceof keeps going. It separates a Date from a Map, a timeout error from a validation error, and your own classes from each other. The price is that it only works for things that were built by a constructor, and it asks where the object came from, not what it looks like.`,
    `That last distinction causes most of the surprises. An object can have every property your class has and still fail the test, while TypeScript was happy to accept it as that class. The second half of the lesson deals with those cases one at a time.`
  ],
  summary: [
    `instanceof searches the prototype chain, so it tests origin and not shape.`,
    `TypeScript narrows to the instance type, keeps subclasses, and removes them in the false branch.`,
    `Errors are its best use, with a small family of classes that carry data.`,
    `Narrowing unknown to a generic class leaves any in the type arguments.`,
    `JSON, duplicate packages, other realms and ES5 targets all produce objects that fail the test.`,
    `A construct signature lets a helper take any class and return its instance type.`
  ],
  metaTitle: `instanceof Type Guards in TypeScript with Examples`,
  metaDescription: `Use the TypeScript instanceof type guard with classes, errors and built-ins, learn how it reads the prototype chain, and avoid JSON, realm and ES5 traps.`,
  keywords: [
    `typescript instanceof`,
    `instanceof type guard`,
    `instanceof error`,
    `prototype chain`,
    `custom error class`,
    `instanceof interface`,
    `instanceof generic`,
    `symbol hasinstance`
  ],
  level: `intermediate`,
  readTime: 37,
  updated: `2026-12-25`,
  versions: `TypeScript 5.0.4 (strict) · verified on Node.js 20.20.1 · narrowing through Symbol.hasInstance predicates needs 5.3+, ergonomic #field in object checks need 4.5+`,
  prerequisites: [
    `Classes, extends and super in JavaScript.`,
    `Union types and basic narrowing with typeof.`,
    `A rough idea of what a prototype is.`
  ],
  commonMistakes: [
    `Using an interface or a type alias on the right side.`,
    `Checking the base class before its subclasses.`,
    `Forgetting the parentheses when negating the test.`,
    `Expecting parsed JSON to be an instance of a class because an assertion said so.`,
    `Extending Error with an ES5 target and not restoring the prototype.`,
    `Relying on element types after narrowing unknown to Map or Set.`,
    `Assuming that the else branch cannot run because the variable is never there.`
  ],
  bestPractices: [
    `Start every catch block with a check for the errors you can handle and rethrow the rest.`,
    `Put data on custom errors instead of encoding it in the message.`,
    `Rebuild instances from plain data in one static method that validates.`,
    `Give classes a private field when only real instances should be accepted.`,
    `Use Array.isArray for arrays and keep instanceof for other built-ins.`,
    `Prefer a method on the class over a chain of checks outside it.`
  ],
  faq: [
    {
      question: `Does instanceof work with strings and numbers?`,
      answer: `No. Primitives are not instances of anything, so "a" instanceof String is false. TypeScript reports an error if the left side can only be primitive. Use typeof.`
    },
    {
      question: `Is instanceof slow?`,
      answer: `No. It follows a few links in memory. If a profile shows many of these checks, the design is usually the issue, and a method on the class would remove them.`
    },
    {
      question: `Can I use instanceof with abstract classes?`,
      answer: `Yes. An abstract class cannot be created with new, but it exists at runtime and its prototype is in the chain of every subclass instance.`
    }
  ],
  furtherReading: [
    {
      label: `TypeScript Handbook: instanceof narrowing`,
      url: `https://www.typescriptlang.org/docs/handbook/2/narrowing.html#instanceof-narrowing`
    },
    {
      label: `TypeScript Handbook: Classes`,
      url: `https://www.typescriptlang.org/docs/handbook/2/classes.html`
    },
    {
      label: `TypeScript 5.3: narrowing through Symbol.hasInstance`,
      url: `https://www.typescriptlang.org/docs/handbook/release-notes/typescript-5-3.html`
    },
    {
      label: `MDN: instanceof`,
      url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/instanceof`
    },
    {
      label: `MDN: Error`,
      url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Error`
    }
  ],
  related: [
    {
      label: `Type Guards`,
      path: `/typescript/v1/typeGuards`,
      lessonId: `type-guards`
    },
    {
      label: `typeof type guards`,
      path: `/typescript/v1/typeGuards/typeofTypeGuards`,
      lessonId: `typeof-type-guards`
    },
    {
      label: `Classes`,
      path: `/typescript/v1/classes`,
      lessonId: `classes`
    },
    {
      label: `Discriminated unions`,
      path: `/typescript/v1/unionAndIntersectionTypes/discriminatedUnions`,
      lessonId: `discriminated-unions`
    }
  ],
  previous: {
    label: `typeof type guards`,
    path: `/typescript/v1/typeGuards/typeofTypeGuards`,
    lessonId: `typeof-type-guards`
  },
  next: {
    label: `User-defined type guards`,
    path: `/typescript/v1/typeGuards/userDefinedTypeGuards`,
    lessonId: `user-defined-type-guards`
  },
  topics: [
    {
      heading: `1. How instanceof decides, and what TypeScript concludes`,
      level: `beginner`,
      estimatedWords: 548,
      subtopics: [
        {
          heading: `1.1 What may stand on the right side`,
          level: `beginner`
        },
        {
          heading: `1.2 Subclasses and the order of checks`,
          level: `beginner`
        }
      ]
    },
    {
      heading: `2. Errors: the most common use`,
      level: `beginner`,
      estimatedWords: 488,
      subtopics: [
        {
          heading: `2.1 A small family of errors`,
          level: `intermediate`
        },
        {
          heading: `2.2 Custom errors compiled to ES5`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `3. Built-in classes: Date, Map, Set and friends`,
      level: `intermediate`,
      estimatedWords: 474,
      subtopics: [
        {
          heading: `3.1 Date or string`,
          level: `beginner`
        },
        {
          heading: `3.2 Collections with their own type arguments`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `4. Shape says yes, instanceof says no`,
      level: `intermediate`,
      estimatedWords: 514,
      subtopics: [
        {
          heading: `4.1 Data from JSON has lost its class`,
          level: `intermediate`
        },
        {
          heading: `4.2 Two copies of the same class`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `5. Generic helpers that take a class as argument`,
      level: `advanced`,
      estimatedWords: 482,
      subtopics: [
        {
          heading: `5.1 Looking up handlers by class`,
          level: `intermediate`
        },
        {
          heading: `5.2 Demanding a class or failing loudly`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `6. Customising the check and safer alternatives`,
      level: `advanced`,
      estimatedWords: 479,
      subtopics: [
        {
          heading: `6.1 Private fields as proof of origin`,
          level: `advanced`
        },
        {
          heading: `6.2 When a tag is the better design`,
          level: `intermediate`
        }
      ]
    }
  ],
  miniProjectTitle: `Error report for a night import`,
  exerciseCount: 4,
  interviewCount: 4
};
