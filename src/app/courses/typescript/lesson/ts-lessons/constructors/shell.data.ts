import { ILessonOutline } from '../../ts-lesson/ts-lesson-outline.interface';

export const lessonPart: ILessonOutline = {
  slug: `constructors`,
  course: `TypeScript`,
  module: `Classes`,
  order: 24,
  title: `TypeScript Constructors: Initialisation, Overloads and Factories`,
  subtitle: `How a constructor fills an object, in which order things run, what super demands, and how to take control of who may create an instance.`,
  introduction: [
    `A TypeScript constructor has one job: make sure that a new object is complete before anyone else can touch it. When it does that job, the rest of the class can rely on its own fields. When it does not, you find undefined in places where the type promised a value, and the crash happens far from the cause.`,
    `The compiler helps more than you might expect. It checks that every field gets a value, that a subclass calls its parent first, and that callers pass the right arguments. It cannot judge whether the values make sense, though, and it does not stop you from putting network calls in a constructor. Those decisions are yours.`,
    `We start with parameters and field checks, move on to the exact order in which JavaScript fills an object, and end with patterns that control creation: overloads, private constructors, static factories and constructor injection.`
  ],
  summary: [
    `A constructor completes an object, and strict mode verifies that no declared field is forgotten.`,
    `Initialisers run top to bottom before the body, and a base class is finished before its subclass begins.`,
    `Subclass constructors call super first, though code that does not use this may come earlier.`,
    `Overloads describe several ways to call the single constructor. An options object or factories are frequently clearer.`,
    `Private constructors direct creation through one place, which makes validation unavoidable at compile time.`,
    `Constructor injection keeps a class independent of clocks, networks and other hard-to-test helpers.`
  ],
  metaTitle: `TypeScript Constructors: Order, Overloads, Factories`,
  metaDescription: `Master TypeScript constructors: parameters, strictPropertyInitialization, initialisation order, super calls, overloads, private constructors and injection.`,
  keywords: [
    `typescript constructor`,
    `constructor overloads`,
    `strictPropertyInitialization`,
    `super call typescript`,
    `private constructor`,
    `static factory method`,
    `constructor injection`,
    `field initialisation order`
  ],
  level: `intermediate`,
  readTime: 35,
  updated: `2026-12-25`,
  versions: `TypeScript 5.0.4 (strict) · verified on Node.js 20.20.1 · code before super() needs 4.6+`,
  prerequisites: [
    `The Classes lesson, or a working knowledge of fields, methods and new.`,
    `Optional and default parameters in functions.`,
    `Union types and simple narrowing with typeof.`
  ],
  commonMistakes: [
    `Using this before super, or leaving out super in a subclass constructor.`,
    `Assigning a field in only one branch of an if.`,
    `Initialising fields through a helper method and then wondering about TS2564.`,
    `Reading a parameter property in a field initialiser while targeting ES2022.`,
    `Calling an overridable method from the base constructor.`,
    `Treating types as validation. A number can still be negative or NaN.`,
    `Starting requests, timers or subscriptions as a side effect of new.`
  ],
  bestPractices: [
    `Keep constructors short: check, assign, done.`,
    `Give constants an initialiser and compute argument-based values in the body.`,
    `Switch to an options object once you have three or more parameters.`,
    `Put parsing and validation in static factories with clear names.`,
    `Use an async factory whenever creation has to wait for something.`,
    `Ask for dependencies as interfaces in the constructor instead of creating them inside.`,
    `Drop constructors that only forward their arguments to super.`
  ],
  faq: [
    {
      question: `Can a TypeScript constructor be async?`,
      answer: `No. A constructor has to return the instance, not a promise. Write a static async method that awaits the data and then calls the constructor with the finished values.`
    },
    {
      question: `Can I have two constructors in one class?`,
      answer: `Not two bodies. You can declare overload signatures above one implementation, use default parameters or an options object, or write several static factory methods.`
    },
    {
      question: `Do I have to write a constructor at all?`,
      answer: `No. If all fields have initial values, or the class inherits everything it needs, leave it out. JavaScript then supplies a default one.`
    },
    {
      question: `What is a parameter property?`,
      answer: `A constructor parameter with public, private, protected or readonly in front of it. TypeScript declares the field and writes the assignment for you.`
    }
  ],
  furtherReading: [
    {
      label: `TypeScript Handbook: Classes, constructors`,
      url: `https://www.typescriptlang.org/docs/handbook/2/classes.html#constructors`
    },
    {
      label: `TSConfig reference: strictPropertyInitialization`,
      url: `https://www.typescriptlang.org/tsconfig#strictPropertyInitialization`
    },
    {
      label: `TypeScript 4.6 release notes`,
      url: `https://www.typescriptlang.org/docs/handbook/release-notes/typescript-4-6.html`
    },
    {
      label: `MDN: constructor`,
      url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes/constructor`
    },
    {
      label: `MDN: super`,
      url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/super`
    }
  ],
  related: [
    {
      label: `Classes`,
      path: `/typescript/v1/classes`,
      lessonId: `classes`
    },
    {
      label: `Parameter Properties`,
      path: `/typescript/v1/ooProgramming/parameterProperties`,
      lessonId: `parameter-properties`
    },
    {
      label: `Definite assignment assertions`,
      path: `/typescript/v1/typeInference/definiteAssignmentAssertions`,
      lessonId: `definite-assignment-assertions`
    },
    {
      label: `Construct Signatures`,
      path: `/typescript/v1/advance/constructSignatures`,
      lessonId: `construct-signatures`
    }
  ],
  previous: {
    label: `Classes`,
    path: `/typescript/v1/classes`,
    lessonId: `classes`
  },
  next: {
    label: `Properties`,
    path: `/typescript/v1/classes/properties`,
    lessonId: `properties`
  },
  topics: [
    {
      heading: `1. Constructor syntax and parameters`,
      level: `beginner`,
      estimatedWords: 482,
      subtopics: [
        {
          heading: `1.1 Default and optional constructor parameters`,
          level: `beginner`
        },
        {
          heading: `1.2 Shorthand with parameter properties`,
          level: `beginner`
        }
      ]
    },
    {
      heading: `2. Making sure every field gets a value`,
      level: `beginner`,
      estimatedWords: 427,
      subtopics: [
        {
          heading: `2.1 Assigning on every path`,
          level: `intermediate`
        },
        {
          heading: `2.2 Why a setup method does not count`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `3. The order in which an object is filled`,
      level: `intermediate`,
      estimatedWords: 496,
      subtopics: [
        {
          heading: `3.1 Initialisers that need constructor arguments`,
          level: `intermediate`
        },
        {
          heading: `3.2 Base class first, then the subclass`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `4. Constructors in subclasses and super`,
      level: `intermediate`,
      estimatedWords: 443,
      subtopics: [
        {
          heading: `4.1 Inheriting a constructor`,
          level: `beginner`
        },
        {
          heading: `4.2 Extending built-in classes such as Error`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `5. Accepting different arguments with overloads`,
      level: `intermediate`,
      estimatedWords: 462,
      subtopics: [
        {
          heading: `5.1 An options object instead of overloads`,
          level: `intermediate`
        },
        {
          heading: `5.2 Typing the call with a tuple union`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `6. Controlling who creates instances`,
      level: `advanced`,
      estimatedWords: 623,
      subtopics: [
        {
          heading: `6.1 Named static factories`,
          level: `intermediate`
        },
        {
          heading: `6.2 Asynchronous creation`,
          level: `advanced`
        },
        {
          heading: `6.3 Constructor injection`,
          level: `advanced`
        }
      ]
    }
  ],
  miniProjectTitle: `Boarding pass desk`,
  exerciseCount: 4,
  interviewCount: 4
};
