import { ILessonOutline } from '../../ts-lesson/ts-lesson-outline.interface';

export const lessonPart: ILessonOutline = {
  slug: `extending-interfaces`,
  course: `TypeScript`,
  module: `Interfaces`,
  order: 21,
  title: `Extending Interfaces in TypeScript: Reuse Members Without Copying Them`,
  subtitle: `Grow one interface out of another, change inherited members safely, combine several parents and know when a hierarchy has gone too far.`,
  introduction: [
    `Extending interfaces is how you say "like that one, but with more". A clinic app starts with a Visit that has a date and a patient. Then come lab visits with a sample code and video visits with a link. You could paste date and patient into both. Six months later somebody changes date from a string to a number in two of the three places, and the bug hides in the third.`,
    `With extends, the shared part exists once. The derived interface lists only what is different, and the compiler guarantees that every lab visit can still be handled by code that knows nothing except Visit. That guarantee is the interesting bit. It explains each error message you will meet on the way, including the ones that look unfair at first.`,
    `You will start with one parent, move on to changing inherited members, then several parents, bases that are not interfaces at all, and generic bases. The final topic is about restraint, because a hierarchy is easy to grow and tedious to prune.`
  ],
  summary: [
    `extends copies the members of one or more parents into a new interface, purely at the type level.`,
    `A derived type fits wherever a parent is expected, and every override must keep that true.`,
    `Conflicting parents have to be reconciled in the child with a type that suits both.`,
    `Aliases, utility types and classes can be bases as long as their members are known.`,
    `Generic parents are filled in or passed on, and a child may demand more of its parameter.`,
    `Good hierarchies are shallow, made of small traits, and combined with unions where variants need different handling.`
  ],
  metaTitle: `Extending Interfaces in TypeScript: extends in Practice`,
  metaDescription: `See how extending interfaces works in TypeScript: single and multiple extends, narrowing members, TS2430 conflicts, generic bases and Omit tricks.`,
  keywords: [
    `extending interfaces`,
    `typescript interface extends`,
    `extend multiple interfaces`,
    `override interface property typescript`,
    `ts2430`,
    `interface extends type`,
    `generic interface extends`
  ],
  level: `intermediate`,
  readTime: 39,
  updated: `2026-12-25`,
  versions: `TypeScript 5.0.4 (strict) · verified on Node.js 20.20.1`,
  prerequisites: [
    `Declaring interfaces and using them for parameters and return values.`,
    `Optional properties and readonly properties.`,
    `Generic interfaces such as Page<T>, for the fifth topic.`
  ],
  commonMistakes: [
    `Repeating inherited members in the child instead of trusting the base.`,
    `Loosening a member in the child, by adding null or making it optional, and being surprised by TS2430.`,
    `Assuming that one parent wins when two of them conflict. The compiler asks you to decide.`,
    `Trying to extend a union or an inline object type.`,
    `Collecting everything in a BaseEntity that half of the children do not need.`,
    `Using extends for a "has a" relation, so that two of the same part can never exist.`,
    `Expecting to narrow from a base interface to one of its children by checking kind.`
  ],
  bestPractices: [
    `Extend when every child can stand in for the base, and use a member otherwise.`,
    `Keep traits small and named after what they provide, then combine them.`,
    `Take the highest interface in the hierarchy that covers what a function reads.`,
    `Override members to make them more precise, for example with literal unions.`,
    `Use Omit deliberately when a wire format and a domain type differ in one or two members.`,
    `Stop at two or three levels, and flatten a chain when a level no longer adds a concept.`,
    `Prefer extends over long intersections for plain object types, both for clearer errors and for faster checking.`
  ],
  faq: [
    {
      question: `How many interfaces can one interface extend?`,
      answer: `As many as you like. List them after extends, separated by commas. The practical limit is readability: when a declaration line lists six parents, somebody will have to look up all six.`
    },
    {
      question: `Can an interface extend a type alias?`,
      answer: `Yes, provided the alias stands for an object type or an intersection of object types. A type alias for a union cannot be extended. In that case use an intersection in a new alias.`
    },
    {
      question: `Does extending an interface affect the generated JavaScript?`,
      answer: `No. Interfaces and their extends clauses are removed during compilation. The extends of a class is something else: it stays in the output and sets up the prototype chain.`
    }
  ],
  furtherReading: [
    {
      label: `TypeScript Handbook: Extending Types`,
      url: `https://www.typescriptlang.org/docs/handbook/2/objects.html#extending-types`
    },
    {
      label: `TypeScript Handbook: Interfaces Extending Classes`,
      url: `https://www.typescriptlang.org/docs/handbook/interfaces.html#interfaces-extending-classes`
    },
    {
      label: `TypeScript Handbook: Utility Types, Omit`,
      url: `https://www.typescriptlang.org/docs/handbook/utility-types.html#omittype-keys`
    },
    {
      label: `TypeScript Handbook: Type Compatibility`,
      url: `https://www.typescriptlang.org/docs/handbook/type-compatibility.html`
    },
    {
      label: `TypeScript wiki: Performance, preferring interfaces`,
      url: `https://github.com/microsoft/TypeScript/wiki/Performance#preferring-interfaces-over-intersections`
    }
  ],
  related: [
    {
      label: `Interfaces`,
      path: `/typescript/v1/interfaces`,
      lessonId: `interfaces`
    },
    {
      label: `Interface vs. type alias`,
      path: `/typescript/v1/interfaces/interfaceVsTypeAlias`,
      lessonId: `interface-vs-type-alias`
    },
    {
      label: `Intersection types`,
      path: `/typescript/v1/unionAndIntersectionTypes/intersectionTypes`,
      lessonId: `intersection-types`
    },
    {
      label: `Omit<Type, Keys>`,
      path: `/typescript/v1/utilityType/omitType`,
      lessonId: `omit-type`
    }
  ],
  previous: {
    label: `Interfaces`,
    path: `/typescript/v1/interfaces`,
    lessonId: `interfaces`
  },
  next: {
    label: `Interface vs. type alias`,
    path: `/typescript/v1/interfaces/interfaceVsTypeAlias`,
    lessonId: `interface-vs-type-alias`
  },
  topics: [
    {
      heading: `1. How extends builds on a base interface`,
      level: `beginner`,
      estimatedWords: 519,
      subtopics: [
        {
          heading: `1.1 Chains of interfaces`,
          level: `beginner`
        },
        {
          heading: `1.2 One-way compatibility`,
          level: `beginner`
        }
      ]
    },
    {
      heading: `2. Changing an inherited member`,
      level: `intermediate`,
      estimatedWords: 540,
      subtopics: [
        {
          heading: `2.1 Required, optional and readonly in the child`,
          level: `intermediate`
        },
        {
          heading: `2.2 Redeclaring methods`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `3. Extending several interfaces at once`,
      level: `intermediate`,
      estimatedWords: 516,
      subtopics: [
        {
          heading: `3.1 When two parents disagree`,
          level: `intermediate`
        },
        {
          heading: `3.2 Traits as parameter types`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `4. Bases that are not interfaces`,
      level: `intermediate`,
      estimatedWords: 537,
      subtopics: [
        {
          heading: `4.1 Swapping a member with Omit`,
          level: `intermediate`
        },
        {
          heading: `4.2 An interface that extends a class`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `5. Generic interfaces as parents`,
      level: `advanced`,
      estimatedWords: 503,
      subtopics: [
        {
          heading: `5.1 Tightening the parameter in the child`,
          level: `advanced`
        },
        {
          heading: `5.2 Self-referencing parents`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `6. Designing hierarchies that stay useful`,
      level: `advanced`,
      estimatedWords: 556,
      subtopics: [
        {
          heading: `6.1 Members instead of parents`,
          level: `intermediate`
        },
        {
          heading: `6.2 A shared base under a discriminated union`,
          level: `advanced`
        }
      ]
    }
  ],
  miniProjectTitle: `Fleet maintenance planner`,
  exerciseCount: 4,
  interviewCount: 4
};
