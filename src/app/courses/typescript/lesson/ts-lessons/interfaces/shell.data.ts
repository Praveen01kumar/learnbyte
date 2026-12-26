import { ILessonOutline } from '../../ts-lesson/ts-lesson-outline.interface';

export const lessonPart: ILessonOutline = {
  slug: `interfaces`,
  course: `TypeScript`,
  module: `Interfaces`,
  order: 20,
  title: `TypeScript Interfaces: Naming the Contract Between Pieces of Code`,
  subtitle: `Learn what an interface promises, which kinds of members it can hold, how classes implement it, and what happens when two declarations share a name.`,
  introduction: [
    `TypeScript interfaces solve a problem that shows up around the third function you write. The first one takes an object with a sku and a price. The second takes the same object. By the third you are typing out { sku: string; price: number } yet again, and when somebody adds a currency field, one of the copies gets forgotten.`,
    `An interface gives that description a name and one place to live. Functions refer to the name, the compiler holds everybody to the same description, and a change to the contract lights up each place that no longer honours it. That is the main job. Everything else in this lesson is detail about what may go inside the contract and who signs it.`,
    `If you have read the lesson on object types you know how shapes are compared. Here the focus moves from the shape to the agreement: interfaces between modules, interfaces implemented by classes, interfaces you can call or index, generic interfaces, and interfaces that grow because somebody declared them twice.`
  ],
  summary: [
    `An interface names the shape of an object, and the compiler compares members to decide whether a value fits.`,
    `The declaration disappears from the output, so runtime checks need something that really exists in JavaScript.`,
    `Small interfaces owned by the consumer let modules change independently and make test doubles trivial.`,
    `implements is an early check on a class, and one class can take on several roles.`,
    `Call and index signatures describe functions with properties and dictionaries.`,
    `Generic interfaces describe one contract for many kinds of data.`,
    `Interfaces with the same name in the same scope merge, which is useful for extending library types and confusing almost everywhere else.`
  ],
  metaTitle: `TypeScript Interfaces Explained With Practical Examples`,
  metaDescription: `Learn TypeScript interfaces step by step: contracts between modules, implements on classes, callable, indexable and generic interfaces, plus merging.`,
  keywords: [
    `typescript interfaces`,
    `typescript interface example`,
    `interface as contract`,
    `implements typescript`,
    `generic interface`,
    `hybrid interface`,
    `declaration merging`
  ],
  level: `beginner`,
  readTime: 38,
  updated: `2026-12-25`,
  versions: `TypeScript 5.0.4 (strict) · verified on Node.js 20.20.1`,
  prerequisites: [
    `Object types written inline, such as { id: number; title: string }.`,
    `Typed function parameters and return values.`,
    `JavaScript classes, object literals and arrow functions.`
  ],
  commonMistakes: [
    `Treating an interface like a class: trying to create it with new, test it with instanceof or read its keys at runtime.`,
    `Writing = after the interface name, or an arrow in a call signature.`,
    `Expecting implements to add members or to type the parameters of the class methods.`,
    `Mirroring every class with an interface that has the same members, which doubles the maintenance and separates nothing.`,
    `Declaring methods on an interface that describes parsed JSON.`,
    `Leaving a type parameter unused, so that the generic interface accepts any argument without effect.`,
    `Augmenting an interface without providing the matching behaviour at runtime.`
  ],
  bestPractices: [
    `Name interfaces after the role they play in your domain, such as RateSource, and leave out words like Type or Data.`,
    `Define the contract from the side that uses it and list only what that side needs.`,
    `Keep plain data and behaviour in separate interfaces when the data has to be serialised.`,
    `Give a class several small roles instead of one wide interface.`,
    `Add implements to classes that exist to satisfy a contract, so that breakage is reported at the class.`,
    `Add a type parameter when it connects at least two members.`,
    `Reserve declaration merging for types you do not own and for deliberate registries.`
  ],
  faq: [
    {
      question: `Should interface names start with an I?`,
      answer: `In most TypeScript code they do not. The prefix comes from C#, and it distinguishes interfaces from classes, a distinction that rarely matters in a structural type system. Follow your team's convention if it has one, and do not mix both styles in a project.`
    },
    {
      question: `Can an interface contain default values?`,
      answer: `No. It has no runtime existence, so there is nowhere to keep a default. Put defaults in the function that consumes the object, through destructuring defaults or the ?? operator, or in a factory that creates it.`
    },
    {
      question: `When should I name an interface and when is an inline object type enough?`,
      answer: `Use a name as soon as the same description is needed twice, or when it means something in your domain, such as Invoice. A small options object used by exactly one function can stay inline without harm.`
    }
  ],
  furtherReading: [
    {
      label: `TypeScript Handbook: Object Types`,
      url: `https://www.typescriptlang.org/docs/handbook/2/objects.html`
    },
    {
      label: `TypeScript Handbook: Everyday Types, Interfaces`,
      url: `https://www.typescriptlang.org/docs/handbook/2/everyday-types.html#interfaces`
    },
    {
      label: `TypeScript Handbook: Declaration Merging`,
      url: `https://www.typescriptlang.org/docs/handbook/declaration-merging.html`
    },
    {
      label: `TypeScript Handbook: Generics`,
      url: `https://www.typescriptlang.org/docs/handbook/2/generics.html`
    },
    {
      label: `TypeScript Handbook: Classes, implements clauses`,
      url: `https://www.typescriptlang.org/docs/handbook/2/classes.html#implements-clauses`
    }
  ],
  related: [
    {
      label: `Object types`,
      path: `/typescript/v1/fundamentals/object-types`,
      lessonId: `object-types`
    },
    {
      label: `Extending interfaces`,
      path: `/typescript/v1/interfaces/extendingInterfaces`,
      lessonId: `extending-interfaces`
    },
    {
      label: `Interface vs. type alias`,
      path: `/typescript/v1/interfaces/interfaceVsTypeAlias`,
      lessonId: `interface-vs-type-alias`
    },
    {
      label: `Generic Object Types`,
      path: `/typescript/v1/advance/genericObjectTypes`,
      lessonId: `generic-object-types`
    }
  ],
  previous: {
    label: `toPrecision() Function`,
    path: `/typescript/v1/functions/toprecisionFunction`,
    lessonId: `toprecision-function`
  },
  next: {
    label: `Extending interfaces`,
    path: `/typescript/v1/interfaces/extendingInterfaces`,
    lessonId: `extending-interfaces`
  },
  topics: [
    {
      heading: `1. What an interface is`,
      level: `beginner`,
      estimatedWords: 597,
      subtopics: [
        {
          heading: `1.1 Reading the contract from both sides`,
          level: `beginner`
        },
        {
          heading: `1.2 Interfaces vanish from the emitted code`,
          level: `beginner`
        }
      ]
    },
    {
      heading: `2. Data members, behaviour members and what they imply`,
      level: `beginner`,
      estimatedWords: 551,
      subtopics: [
        {
          heading: `2.1 Records that travel and objects that act`,
          level: `intermediate`
        },
        {
          heading: `2.2 Chainable methods that return this`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `3. Interfaces as boundaries, and classes that implement them`,
      level: `intermediate`,
      estimatedWords: 545,
      subtopics: [
        {
          heading: `3.1 Checking a class early with implements`,
          level: `intermediate`
        },
        {
          heading: `3.2 One class, several contracts`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `4. Callable and indexable interfaces`,
      level: `intermediate`,
      estimatedWords: 538,
      subtopics: [
        {
          heading: `4.1 Hybrid objects: a function with properties`,
          level: `intermediate`
        },
        {
          heading: `4.2 Known members next to an index signature`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `5. Generic interfaces`,
      level: `intermediate`,
      estimatedWords: 518,
      subtopics: [
        {
          heading: `5.1 Where the type parameter goes`,
          level: `intermediate`
        },
        {
          heading: `5.2 A generic contract implemented by a class`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `6. Declaration merging: interfaces that grow`,
      level: `advanced`,
      estimatedWords: 562,
      subtopics: [
        {
          heading: `6.1 Adding a member to a global interface`,
          level: `advanced`
        },
        {
          heading: `6.2 A registry that modules fill in`,
          level: `advanced`
        }
      ]
    }
  ],
  miniProjectTitle: `Repair café intake desk`,
  exerciseCount: 3,
  interviewCount: 4
};
