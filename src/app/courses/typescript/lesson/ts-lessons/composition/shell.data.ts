import { ILessonOutline } from '../../ts-lesson/ts-lesson-outline.interface';

export const lessonPart: ILessonOutline = {
  slug: `composition`,
  course: `TypeScript`,
  module: `Object Oriented Programming`,
  order: 101,
  title: `Composition in TypeScript: Building Objects and Functions from Typed Parts`,
  subtitle: `Put small typed parts together into larger objects, forward work to them cleanly, and chain functions so the compiler checks every joint.`,
  introduction: [
    `Composition in TypeScript means making something large by holding on to several small things and letting each do its job. You already do it whenever an object has a property that is another object. What this lesson adds is doing it on purpose: choosing where one part ends, describing the joint with a type, and deciding who may touch what.`,
    `The usual starting point is a class that has grown to six hundred lines. It formats dates, retries requests, keeps a cache and computes totals, and you cannot test the totals without a network. Cutting it into parts helps only if the parts meet at clear, checked boundaries. Otherwise you have the same tangle spread over more files.`,
    `You will build objects from parts, forward calls to them, supply them from outside, merge plain objects without losing members, and do the same with functions. The final topic deals with questions that show up once the parts have parts of their own, including who switches them off.`
  ],
  summary: [
    `Composition is a field that holds a part. The part keeps its rules, the whole coordinates.`,
    `Delegation hides the path to the part, which leaves you free to replace it.`,
    `Parts that vary or touch the outside world should come in through the constructor, with a default where one is harmless.`,
    `Plain objects combine with spread and intersections. Spread copies own properties one level deep and the last value wins.`,
    `Functions compose when the output of one fits the input of the next, and generics let the compiler check that joint.`,
    `In larger assemblies, use a type parameter to keep the exact part type, a shared interface to nest groups, and a clear owner for cleanup.`
  ],
  metaTitle: `Composition in TypeScript: Typed Parts and Delegation`,
  metaDescription: `Learn composition in TypeScript: has-a relations, delegation, swappable parts, spread and closures, typed function pipelines and who cleans up each part.`,
  keywords: [
    `typescript composition`,
    `object composition typescript`,
    `delegation typescript`,
    `has-a relationship`,
    `function composition typescript`,
    `typed pipe function`,
    `dependency injection typescript`,
    `composite objects`
  ],
  level: `intermediate`,
  readTime: 40,
  updated: `2026-12-25`,
  versions: `TypeScript 5.0.4 (strict) · verified on Node.js 20.20.1`,
  prerequisites: [
    `Classes with constructors and private fields.`,
    `Interfaces and object types.`,
    `Basic generics, such as a function with one type parameter, for the later topics.`
  ],
  commonMistakes: [
    `Exposing a part publicly, so that callers depend on the internal layout of the whole.`,
    `Copying every method of a part onto the whole without adding any meaning.`,
    `Creating clocks, connections and random sources inside a class and then having no way to test it.`,
    `Spreading a class instance and wondering where the methods went.`,
    `Merging two objects with a shared property name and losing one of the values.`,
    `Closing a part that somebody else created and still uses.`,
    `Passing a method as a pipeline step without binding it, which loses this.`
  ],
  bestPractices: [
    `Give each part one responsibility that you can name with a noun.`,
    `Type slots with the smallest interface the whole can work with.`,
    `Keep parts private and readonly, and offer operations with meaning instead of getters for parts.`,
    `Create and connect the objects of your program in one place.`,
    `Use a do-nothing part as a default in place of optional fields checked everywhere.`,
    `Prefer nesting to merging when two parts have overlapping names.`,
    `Release parts in the reverse order of their creation, and only the ones you created.`
  ],
  faq: [
    {
      question: `Is composition the same as dependency injection?`,
      answer: `No. Composition says that an object is made of parts. Dependency injection says that the parts come from outside. You can compose without injecting, by creating the parts in the class, and that is fine for parts that never vary.`
    },
    {
      question: `Do I need a framework or container for this?`,
      answer: `Not for most programs. Calling constructors in one start-up file is enough and the compiler checks every argument. Containers, such as those in Angular and NestJs, help when an application has hundreds of services with different lifetimes.`
    },
    {
      question: `Should I compose with classes or with functions?`,
      answer: `Use functions and closures for small behaviour and data transformations. Classes suit parts with several methods over shared state, or when you create many instances. Both can sit behind the same interface, so you can change your mind later.`
    }
  ],
  furtherReading: [
    {
      label: `TypeScript Handbook: Object Types`,
      url: `https://www.typescriptlang.org/docs/handbook/2/objects.html`
    },
    {
      label: `TypeScript Handbook: Generics`,
      url: `https://www.typescriptlang.org/docs/handbook/2/generics.html`
    },
    {
      label: `TypeScript Handbook: More on Functions`,
      url: `https://www.typescriptlang.org/docs/handbook/2/functions.html`
    },
    {
      label: `MDN: Spread syntax`,
      url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Spread_syntax`
    },
    {
      label: `MDN: Closures`,
      url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Closures`
    }
  ],
  related: [
    {
      label: `Composition over Inheritance`,
      path: `/typescript/v1/mixins/compositionOverInheritance`,
      lessonId: `composition-over-inheritance`
    },
    {
      label: `Mixins`,
      path: `/typescript/v1/mixins`,
      lessonId: `mixins`
    },
    {
      label: `Interfaces`,
      path: `/typescript/v1/interfaces`,
      lessonId: `interfaces`
    },
    {
      label: `Intersection types`,
      path: `/typescript/v1/unionAndIntersectionTypes/intersectionTypes`,
      lessonId: `intersection-types`
    }
  ],
  previous: {
    label: `Index Signatures`,
    path: `/typescript/v1/ooProgramming/indexSignatures`,
    lessonId: `index-signatures`
  },
  next: {
    label: `Methods`,
    path: `/typescript/v1/methodsM`,
    lessonId: `methods-m`
  },
  topics: [
    {
      heading: `1. Objects that hold other objects`,
      level: `beginner`,
      estimatedWords: 547,
      subtopics: [
        {
          heading: `1.1 Finding the seams of a class`,
          level: `beginner`
        },
        {
          heading: `1.2 Describing a part by what the whole needs`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `2. Delegation: passing the work to a part`,
      level: `beginner`,
      estimatedWords: 480,
      subtopics: [
        {
          heading: `2.1 Handing out a read-only view`,
          level: `beginner`
        },
        {
          heading: `2.2 Borrowing method types from the part`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `3. Supplying parts from outside`,
      level: `intermediate`,
      estimatedWords: 475,
      subtopics: [
        {
          heading: `3.1 Default parts for the common case`,
          level: `beginner`
        },
        {
          heading: `3.2 Optional parts without scattered checks`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `4. Assembling plain objects and closures`,
      level: `intermediate`,
      estimatedWords: 488,
      subtopics: [
        {
          heading: `4.1 When two parts share a property name`,
          level: `intermediate`
        },
        {
          heading: `4.2 Capabilities as closures`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `5. Composing functions into pipelines`,
      level: `intermediate`,
      estimatedWords: 498,
      subtopics: [
        {
          heading: `5.1 A pipe with several typed steps`,
          level: `intermediate`
        },
        {
          heading: `5.2 Wrapping a function to add behaviour`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `6. Larger assemblies: slots, trees and ownership`,
      level: `advanced`,
      estimatedWords: 472,
      subtopics: [
        {
          heading: `6.1 Treating a group like one item`,
          level: `advanced`
        },
        {
          heading: `6.2 Who closes the parts`,
          level: `advanced`
        }
      ]
    }
  ],
  miniProjectTitle: `Greenhouse controller`,
  exerciseCount: 3,
  interviewCount: 4
};
