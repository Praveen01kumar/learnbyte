import { ILessonOutline } from '../../ts-lesson/ts-lesson-outline.interface';

export const lessonPart: ILessonOutline = {
  slug: `oo-programming`,
  course: `TypeScript`,
  module: `Object Oriented Programming`,
  order: 94,
  title: `Object Oriented Programming in TypeScript: The Ideas Behind Classes`,
  subtitle: `Use encapsulation, abstraction, inheritance and polymorphism as design tools, and see where TypeScript behaves differently from Java or C#.`,
  introduction: [
    `Object oriented programming in TypeScript usually enters a project the day a plain object gets out of hand. You have a booking object, nine functions in four files change it, and one of them sets the status to "paid" without recording the payment. Every line looks reasonable by itself. The trouble is that no single place owns the rules.`,
    `OO answers with a simple arrangement: put the data and the code that is allowed to change it in the same unit, then let the rest of the program talk to that unit through a small set of methods. The four famous words, encapsulation, abstraction, inheritance and polymorphism, are all consequences of that arrangement.`,
    `This lesson is the map, not the territory. It explains what each idea is for, how to recognise when you need it, and how to choose between the options. The syntax details of constructors, access modifiers, overriding and so on have their own lessons, linked at the end.`
  ],
  summary: [
    `An object joins state with the operations that keep that state valid, and callers tell it what to do.`,
    `Encapsulation gives each rule one home, which shortens every search for a bug.`,
    `Abstraction lets code depend on a small role and leaves the choice of implementation to the outside.`,
    `extends is a promise that the subclass works everywhere the parent does, and the compiler checks only the signatures.`,
    `Polymorphism in TypeScript needs matching shapes, not a common ancestor.`,
    `Classes make new variants cheap, discriminated unions make new operations cheap.`,
    `Class instances turn into plain data when they pass through JSON, so convert them back on purpose.`
  ],
  metaTitle: `Object Oriented Programming in TypeScript Explained`,
  metaDescription: `Learn object oriented programming in TypeScript: encapsulation, abstraction, inheritance and polymorphism as design choices, with real compiler errors.`,
  keywords: [
    `object oriented programming typescript`,
    `typescript oop`,
    `encapsulation typescript`,
    `polymorphism typescript`,
    `abstraction typescript`,
    `oop design typescript`,
    `entity vs value object`,
    `typescript classes`
  ],
  level: `intermediate`,
  readTime: 38,
  updated: `2026-12-26`,
  versions: `TypeScript 5.0.4 (strict) · verified on Node.js 20.20.1`,
  prerequisites: [
    `Basic class syntax: fields, constructors, methods and new.`,
    `Interfaces, function types and union types.`,
    `Reading a compiler error and finding the line it points to.`
  ],
  commonMistakes: [
    `Exposing state through public fields and hoping callers respect the rules.`,
    `Offering a generic setStatus method where the domain only allows certain steps.`,
    `Building a deep class tree before there are two real variants to compare.`,
    `Overriding a method so that it throws, which compiles and still breaks every caller of the parent type.`,
    `Casting parsed JSON to a class and then calling its methods.`,
    `Assuming that class names make types different when the classes have the same public members.`,
    `Adding an interface to every class although nothing ever uses it.`
  ],
  bestPractices: [
    `Decide which invariant a class protects before you write its first method.`,
    `Name methods after things that happen in the domain, such as submit or approve.`,
    `Type parameters with the smallest interface that does the job.`,
    `Pass in clocks, random sources and network access so that tests can replace them.`,
    `Keep hierarchies to one or two levels and use parts for everything that varies independently.`,
    `Use plain types for data that travels, and classes for things that guard state.`,
    `Make value objects readonly and return new ones from their methods.`
  ],
  faq: [
    {
      question: `Do I have to use classes in TypeScript?`,
      answer: `No. Functions, modules and plain typed objects cover a great deal of code, and many projects use classes only for things with a lifecycle and private state. Frameworks such as Angular and NestJS do expect classes for services and components, so it pays to be comfortable with them.`
    },
    {
      question: `Are OO and functional programming opposites?`,
      answer: `Not in practice. The value object in this lesson never changes and returns new objects, which is a functional habit inside a class. Use pure functions for calculations and objects for state that needs a guard.`
    },
    {
      question: `Does TypeScript support multiple inheritance?`,
      answer: `Not with extends, which takes one class. A class can implement any number of interfaces, and you can combine behaviour with mixins or by holding other objects as fields.`
    }
  ],
  furtherReading: [
    {
      label: `TypeScript Handbook: Classes`,
      url: `https://www.typescriptlang.org/docs/handbook/2/classes.html`
    },
    {
      label: `TypeScript Handbook: Type Compatibility`,
      url: `https://www.typescriptlang.org/docs/handbook/type-compatibility.html`
    },
    {
      label: `TypeScript for Java/C# Programmers`,
      url: `https://www.typescriptlang.org/docs/handbook/typescript-in-5-minutes-oop.html`
    },
    {
      label: `MDN: Classes`,
      url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes`
    }
  ],
  related: [
    {
      label: `Classes`,
      path: `/typescript/v1/classes`,
      lessonId: `classes`
    },
    {
      label: `Access modifiers`,
      path: `/typescript/v1/classes/accessModifiers`,
      lessonId: `access-modifiers`
    },
    {
      label: `Inheritance`,
      path: `/typescript/v1/classes/inheritance`,
      lessonId: `inheritance`
    },
    {
      label: `Composition over Inheritance`,
      path: `/typescript/v1/mixins/compositionOverInheritance`,
      lessonId: `composition-over-inheritance`
    }
  ],
  previous: {
    label: `Parameters, NonNullable and InstanceType`,
    path: `/typescript/v1/utilityType/parametersNonnullableInstancetype`,
    lessonId: `parameters-nonnullable-instancetype`
  },
  next: {
    label: `Standalone Objects`,
    path: `/typescript/v1/ooProgramming/standaloneObjects`,
    lessonId: `standalone-objects`
  },
  topics: [
    {
      heading: `1. Objects that own their data and behaviour`,
      level: `beginner`,
      estimatedWords: 546,
      subtopics: [
        {
          heading: `1.1 Record, function or object?`,
          level: `beginner`
        },
        {
          heading: `1.2 Tell the object, do not interrogate it`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `2. Encapsulation: one place owns the rules`,
      level: `beginner`,
      estimatedWords: 525,
      subtopics: [
        {
          heading: `2.1 Do not hand out your internals`,
          level: `intermediate`
        },
        {
          heading: `2.2 Methods as the list of legal moves`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `3. Abstraction: depend on what, not on how`,
      level: `intermediate`,
      estimatedWords: 531,
      subtopics: [
        {
          heading: `3.1 Small roles beat large interfaces`,
          level: `intermediate`
        },
        {
          heading: `3.2 Let the outside supply the awkward parts`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `4. Inheritance: a promise to stand in for the parent`,
      level: `intermediate`,
      estimatedWords: 503,
      subtopics: [
        {
          heading: `4.1 A subclass that breaks the promise`,
          level: `intermediate`
        },
        {
          heading: `4.2 Two dimensions call for parts, not subclasses`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `5. Polymorphism: one call, many behaviours`,
      level: `intermediate`,
      estimatedWords: 497,
      subtopics: [
        {
          heading: `5.1 No common ancestor needed`,
          level: `intermediate`
        },
        {
          heading: `5.2 Methods or a discriminated union?`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `6. Where TypeScript's OO differs from Java and C#`,
      level: `advanced`,
      estimatedWords: 509,
      subtopics: [
        {
          heading: `6.1 Objects lose their class on the wire`,
          level: `intermediate`
        },
        {
          heading: `6.2 Entities and values`,
          level: `advanced`
        }
      ]
    }
  ],
  miniProjectTitle: `Repair workshop job board`,
  exerciseCount: 3,
  interviewCount: 4
};
