import { ILessonOutline } from '../../ts-lesson/ts-lesson-outline.interface';

export const lessonPart: ILessonOutline = {
  slug: `construct-signatures`,
  course: `TypeScript`,
  module: `Advance`,
  order: 114,
  title: `Construct Signatures in TypeScript: Typing Values You Call With new`,
  subtitle: `Pass classes around as arguments, demand static members, accept abstract classes, and understand what the compiler means by "not constructable".`,
  introduction: [
    `Sooner or later you want to hand a class to a function instead of an object: "here is the exporter to use, create one whenever you need it". In JavaScript that is trivial, since a class is a value like any other. In TypeScript the parameter needs a type, and writing Exporter there is wrong, because that means an exporter that already exists. TypeScript construct signatures are the way to say what you mean: something I can call with new, and this is what comes out.`,
    `A construct signature looks like a call signature with the word new in front. It describes the class side of a class, not the instance side. Keeping those two apart is most of the work in this topic, and once you see them as two different types the errors become readable.`,
    `From there you get to the useful parts: factories that infer the instance type, functions that require a certain static method, abstract classes as arguments, and mixins. Along the way you will see which constructors cannot be described at all, and how old functions used with new fit in.`
  ],
  summary: [
    `A construct signature describes a value you call with new and what comes out of it.`,
    `A class has an instance type and a class type, and typeof gives you the second.`,
    `Generic factories infer the instance type, and the arguments too if you want.`,
    `Static requirements belong next to the construct signature in an interface for the class side.`,
    `abstract new accepts abstract and concrete classes and forbids creating instances.`,
    `Mixins, containers and tables of classes are built on these types, with at most one assertion inside.`
  ],
  metaTitle: `TypeScript Construct Signatures: new in Type Form`,
  metaDescription: `Understand TypeScript construct signatures: type a class passed as an argument, write generic factories, handle abstract classes and check the static side.`,
  keywords: [
    `typescript construct signature`,
    `constructor type`,
    `new signature in type`,
    `pass class as argument`,
    `abstract constructor type`,
    `static side of a class`,
    `generic factory function`,
    `not constructable error`
  ],
  level: `advanced`,
  readTime: 39,
  updated: `2026-12-25`,
  versions: `TypeScript 5.0.4 (strict) · verified on Node.js 20.20.1 · abstract construct signatures need 4.2+`,
  prerequisites: [
    `Classes, static members and inheritance.`,
    `Call signatures and function types.`,
    `Generic functions with inferred type parameters.`
  ],
  commonMistakes: [
    `Using the class name as the parameter type when the class itself is passed.`,
    `Expecting implements to check static members.`,
    `Putting new into the interface that describes instances.`,
    `Asking for typeof SomeClass although a small construct signature would do.`,
    `Requiring a concrete constructor in helpers that only use instanceof.`,
    `Working around a private constructor with an assertion instead of using its factory method.`,
    `Creating a new mixin class on each call of a function.`
  ],
  bestPractices: [
    `Name constructor types so that they cannot be confused with instances, for instance ExporterConstructor.`,
    `Infer the instance type with T and the arguments with A, and let callers write no type arguments.`,
    `Check the class side right below the class with satisfies.`,
    `Use abstract new wherever nothing is created.`,
    `List only the static members that the receiving code uses.`,
    `Consider a plain factory function first. It covers many cases without any of this.`
  ],
  faq: [
    {
      question: `Can an interface with a construct signature be implemented by a class?`,
      answer: `No. implements checks the instance, and an instance is not constructable. Describe the class side in a separate interface and check the class value against that.`
    },
    {
      question: `Why does new on my function give any or an error?`,
      answer: `TypeScript does not treat ordinary functions as constructors. Under strict you get TS7009. Turn the function into a class, or describe it with an instance interface and a constructor interface.`
    },
    {
      question: `Should I pass a class or a factory function?`,
      answer: `A factory function is more flexible and easier to fake. Pass a class when you also need it for instanceof, for static members or as a key.`
    }
  ],
  furtherReading: [
    {
      label: `TypeScript Handbook: Construct Signatures`,
      url: `https://www.typescriptlang.org/docs/handbook/2/functions.html#construct-signatures`
    },
    {
      label: `TypeScript Handbook: Classes, abstract construct signatures`,
      url: `https://www.typescriptlang.org/docs/handbook/2/classes.html#abstract-construct-signatures`
    },
    {
      label: `TypeScript Handbook: Mixins`,
      url: `https://www.typescriptlang.org/docs/handbook/mixins.html`
    },
    {
      label: `TypeScript 4.2 release notes`,
      url: `https://www.typescriptlang.org/docs/handbook/release-notes/typescript-4-2.html`
    },
    {
      label: `MDN: new.target`,
      url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/new.target`
    }
  ],
  related: [
    {
      label: `Call Signatures`,
      path: `/typescript/v1/advance/callSignatures`,
      lessonId: `call-signatures`
    },
    {
      label: `ConstructorParameters<Type>`,
      path: `/typescript/v1/utilityType/constructorParametersType`,
      lessonId: `constructor-parameters-type`
    },
    {
      label: `Mixins`,
      path: `/typescript/v1/mixins`,
      lessonId: `mixins`
    },
    {
      label: `Constructors`,
      path: `/typescript/v1/classes/constructors`,
      lessonId: `constructors`
    }
  ],
  previous: {
    label: `Declaring this in a Function`,
    path: `/typescript/v1/advance/declaringThisInFunction`,
    lessonId: `declaring-this-in-function`
  },
  next: {
    label: `Generic Parameter Defaults`,
    path: `/typescript/v1/advance/genericParameterDefaults`,
    lessonId: `generic-parameter-defaults`
  },
  topics: [
    {
      heading: `1. Describing something you can call with new`,
      level: `beginner`,
      estimatedWords: 526,
      subtopics: [
        {
          heading: `1.1 Long form and short form`,
          level: `beginner`
        },
        {
          heading: `1.2 What new accepts and what it refuses`,
          level: `beginner`
        }
      ]
    },
    {
      heading: `2. Factories that infer the instance type`,
      level: `intermediate`,
      estimatedWords: 492,
      subtopics: [
        {
          heading: `2.1 Forwarding constructor arguments`,
          level: `intermediate`
        },
        {
          heading: `2.2 Generic classes stay generic`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `3. Requiring static members`,
      level: `intermediate`,
      estimatedWords: 483,
      subtopics: [
        {
          heading: `3.1 Checking at the declaration`,
          level: `intermediate`
        },
        {
          heading: `3.2 typeof Class or a handwritten signature`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `4. Abstract classes and closed constructors`,
      level: `advanced`,
      estimatedWords: 484,
      subtopics: [
        {
          heading: `4.1 Private and protected constructors`,
          level: `advanced`
        },
        {
          heading: `4.2 Which parameter lists fit`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `5. Several signatures and callable constructors`,
      level: `advanced`,
      estimatedWords: 484,
      subtopics: [
        {
          heading: `5.1 Typing an old constructor function`,
          level: `advanced`
        },
        {
          heading: `5.2 Constructor overloads in a type`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `6. Construct signatures in mixins and containers`,
      level: `advanced`,
      estimatedWords: 506,
      subtopics: [
        {
          heading: `6.1 Classes as keys of a container`,
          level: `advanced`
        },
        {
          heading: `6.2 Reading types back out of a constructor`,
          level: `advanced`
        }
      ]
    }
  ],
  miniProjectTitle: `A level loader for a small puzzle game`,
  exerciseCount: 4,
  interviewCount: 5
};
