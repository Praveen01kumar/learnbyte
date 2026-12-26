import { ILessonOutline } from '../../ts-lesson/ts-lesson-outline.interface';

export const lessonPart: ILessonOutline = {
  slug: `generic-classes`,
  course: `TypeScript`,
  module: `Generics`,
  order: 31,
  title: `Generic Classes in TypeScript: Containers, Repositories and Typed Subclasses`,
  subtitle: `Build classes that store or process any type safely, and learn how type arguments behave in constructors, statics and subclasses.`,
  introduction: [
    `Generic classes in TypeScript are for objects that hold on to something. A function sees its values once and forgets them. A class puts them in a field, and minutes later another method hands them out. In between, somebody has to remember what type they had, and without generics that somebody is you.`,
    `Think of a queue for printing jobs, a pool of reusable connections, a table of records with an id. None of them cares about the details of the content. All of them become unpleasant to use when get returns something the compiler knows nothing about.`,
    `This lesson starts with a container and ends with subclasses and fluent builders. On the way you will see where the type argument comes from, why static members never see it, and why a container of a specific type sometimes cannot be passed where a container of a general type is expected.`
  ],
  summary: [
    `A class type parameter is chosen when an object is created and holds for all its instance members.`,
    `Methods and static factories can declare additional parameters, static members never see the one from the class.`,
    `Subclasses either pass the parameter on or settle it, and abstract generic classes let them fill in the missing step.`,
    `Variance decides whether containers are assignable to each other, and method syntax makes the rule lenient.`,
    `Constructors have to be passed as values if generic code should create instances.`,
    `For a single operation a closure is often lighter than a class.`
  ],
  metaTitle: `Generic Classes in TypeScript: A Hands-On Lesson`,
  metaDescription: `Build generic classes in TypeScript: typed containers, constructor inference, static members, inheritance, fluent builders, variance and runtime limits.`,
  keywords: [
    `generic classes typescript`,
    `generic class constructor`,
    `generic repository typescript`,
    `static members generics`,
    `generic inheritance`,
    `typed container`,
    `generic builder pattern`
  ],
  level: `intermediate`,
  readTime: 40,
  updated: `2026-12-25`,
  versions: `TypeScript 5.0.4 (strict) · verified on Node.js 20.20.1`,
  prerequisites: [
    `Classes with fields, constructors and access modifiers.`,
    `Generic functions with one or two type parameters.`,
    `Map and Set, which several examples use for storage.`
  ],
  commonMistakes: [
    `Creating an empty container without a type argument and working with unknown from then on.`,
    `Declaring a type parameter again on a method and thereby hiding the one from the class.`,
    `Referring to T in a static member.`,
    `Returning Item where Item | undefined would be the truth.`,
    `Putting requirements in the class head that only one method needs.`,
    `Handing a mutable container to a function that is only supposed to read.`,
    `Expecting the type argument to reject bad data at runtime.`
  ],
  bestPractices: [
    `Let the constructor infer the argument if there is initial content, and write it otherwise.`,
    `Expose collections as readonly arrays so nobody bypasses your methods.`,
    `Prefer a compare or key function in the constructor over demands on the stored type.`,
    `Write an interface next to the class if other code only needs a part of it.`,
    `Declare type parameters where they are decided: on the class if fixed at creation, on the method if decided per call.`,
    `Validate at the edge with a predicate stored in the container when data comes from outside.`
  ],
  faq: [
    {
      question: `Can a generic class extend a class that is not generic?`,
      answer: `Yes, and the other way round as well. A generic subclass may add a parameter that its base class knows nothing about, and a normal class may extend a generic one by supplying the argument in the extends clause.`
    },
    {
      question: `Can I check instanceof for a particular type argument?`,
      answer: `No. The emitted code only knows the class Waitlist, so instanceof gives the same answer for every type argument. If you need the distinction, store a tag in the object or check the content.`
    },
    {
      question: `Do I need a generic repository class in every project?`,
      answer: `No. If your ORM already offers one, a second layer often hides useful features. It is a good exercise for generics and useful for in-memory storage in tests.`
    }
  ],
  furtherReading: [
    {
      label: `TypeScript Handbook: Generic Classes`,
      url: `https://www.typescriptlang.org/docs/handbook/2/classes.html#generic-classes`
    },
    {
      label: `TypeScript Handbook: Using Class Types in Generics`,
      url: `https://www.typescriptlang.org/docs/handbook/2/generics.html#using-class-types-in-generics`
    },
    {
      label: `TSConfig reference: strictFunctionTypes`,
      url: `https://www.typescriptlang.org/tsconfig#strictFunctionTypes`
    },
    {
      label: `MDN: Classes`,
      url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes`
    }
  ],
  related: [
    {
      label: `Generics`,
      path: `/typescript/v1/generics`,
      lessonId: `generics`
    },
    {
      label: `Classes`,
      path: `/typescript/v1/classes`,
      lessonId: `classes`
    },
    {
      label: `Generic Object Types`,
      path: `/typescript/v1/advance/genericObjectTypes`,
      lessonId: `generic-object-types`
    },
    {
      label: `Mixins`,
      path: `/typescript/v1/mixins`,
      lessonId: `mixins`
    }
  ],
  previous: {
    label: `Generic functions`,
    path: `/typescript/v1/generics/genericFunctions`,
    lessonId: `generic-functions`
  },
  next: {
    label: `Generic constraints`,
    path: `/typescript/v1/generics/genericConstraints`,
    lessonId: `generic-constraints`
  },
  topics: [
    {
      heading: `1. A container that remembers its type`,
      level: `beginner`,
      estimatedWords: 495,
      subtopics: [
        {
          heading: `1.1 Letting the constructor supply the argument`,
          level: `beginner`
        },
        {
          heading: `1.2 Two parameters that travel together`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `2. Methods, statics and the scope of T`,
      level: `intermediate`,
      estimatedWords: 497,
      subtopics: [
        {
          heading: `2.1 Static factories need their own parameter`,
          level: `intermediate`
        },
        {
          heading: `2.2 Emitted code and what is missing in it`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `3. Conditions on what a class accepts`,
      level: `intermediate`,
      estimatedWords: 535,
      subtopics: [
        {
          heading: `3.1 Ordering without assuming how`,
          level: `intermediate`
        },
        {
          heading: `3.2 Methods available only for some type arguments`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `4. Implementing and extending generic types`,
      level: `intermediate`,
      estimatedWords: 496,
      subtopics: [
        {
          heading: `4.1 A base class that asks for the missing step`,
          level: `intermediate`
        },
        {
          heading: `4.2 Fluent builders that collect types`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `5. When containers are assignable to each other`,
      level: `advanced`,
      estimatedWords: 503,
      subtopics: [
        {
          heading: `5.1 The lenient rule for methods, demonstrated`,
          level: `advanced`
        },
        {
          heading: `5.2 Taking a class as an argument`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `6. Choosing between a class and something lighter`,
      level: `advanced`,
      estimatedWords: 462,
      subtopics: [
        {
          heading: `6.1 Class expressions returned from functions`,
          level: `intermediate`
        },
        {
          heading: `6.2 Subscriptions with typed payloads`,
          level: `intermediate`
        }
      ]
    }
  ],
  miniProjectTitle: `A typed inventory for a tool library`,
  exerciseCount: 4,
  interviewCount: 4
};
