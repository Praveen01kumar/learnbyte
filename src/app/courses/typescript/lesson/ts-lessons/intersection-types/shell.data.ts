import { ILessonOutline } from '../../ts-lesson/ts-lesson-outline.interface';

export const lessonPart: ILessonOutline = {
  slug: `intersection-types`,
  course: `TypeScript`,
  module: `Union and Intersection Types`,
  order: 68,
  title: `Intersection Types in TypeScript: Building One Type from Several Parts`,
  subtitle: `How the & operator adds requirements, what happens to conflicting, optional and nested properties, and where intersections earn their place.`,
  introduction: [
    `A theatre has a type for a performance. The ticket shop needs the same thing plus a price. The archive needs it plus the date it was filed. The admin screen needs all three. You could write four interfaces and copy the fields, or you could describe each concern once and combine them where they are needed. Intersection types are the second option.`,
    `The operator is a single ampersand: Performance & Priced. The result demands everything both sides demand. For distinct properties that is the whole story, and you could stop reading here.`,
    `The interesting part begins when the sides overlap. One says a property is optional, the other says it is required. One says number, the other string. Both describe a nested object, each a different half. TypeScript has clear rules for all of this, and they differ from what object spread does at runtime. Knowing the rules saves you from types that look fine and cannot be satisfied.`
  ],
  summary: [
    `A & B requires a value to satisfy both types, so properties accumulate.`,
    `Overlapping properties are intersected, which narrows them, merges them or makes them never.`,
    `Required beats optional, and writable beats readonly.`,
    `Intersected primitives give you brands, and & {} strips null and undefined.`,
    `Functions can carry properties or several signatures through an intersection.`,
    `With type parameters, objects can grow step by step without losing type information.`
  ],
  metaTitle: `TypeScript Intersection Types: The & Operator in Depth`,
  metaDescription: `Master TypeScript intersection types: merge object types, resolve property conflicts, brand primitives, type functions with properties, and keep them readable.`,
  keywords: [
    `typescript intersection types`,
    `intersection type`,
    `ampersand typescript`,
    `branded types`,
    `merge types typescript`,
    `intersection vs interface extends`,
    `nonnullable`,
    `flatten intersection`
  ],
  level: `intermediate`,
  readTime: 42,
  updated: `2026-12-25`,
  versions: `TypeScript 5.0.4 (strict) · verified on Node.js 20.20.1 · T & {} as a non-null filter works as described from 4.8+`,
  prerequisites: [
    `Interfaces and type aliases for objects.`,
    `Object spread, as in { ...first, ...second }.`,
    `Generic functions with a constraint.`
  ],
  commonMistakes: [
    `Trying to override a property with & and wondering about never.`,
    `Relying on readonly in one part although another part is writable.`,
    `Spreading two objects with the same nested key and losing half of the content.`,
    `Creating branded values with as all over the code.`,
    `Writing implements A & B in place of implements A, B.`,
    `Stacking many intersections where an interface would do.`,
    `Assigning a property called name to a function with Object.assign.`
  ],
  bestPractices: [
    `Describe one concern per type and combine them at the point of use.`,
    `Let functions ask for the smallest part they need.`,
    `Use Omit before you change a property's type.`,
    `Create branded values in one function that validates.`,
    `Keep T in generic helpers and return T & Added.`,
    `Prefer extends for permanent combinations of object types.`,
    `Flatten the types you publish if their hover text has become a riddle.`
  ],
  faq: [
    {
      question: `Are intersection types the same as multiple inheritance?`,
      answer: `No. They combine descriptions and not implementations. No methods are copied and no constructor is called. For shared behaviour in classes, look at mixins or composition.`
    },
    {
      question: `Can I intersect a class with an object type?`,
      answer: `Yes, as a type. The value must then be an instance with the additional properties, which you usually create with Object.assign(instance, extra).`
    },
    {
      question: `Why does my editor show a chain of names and not the properties?`,
      answer: `Because the compiler keeps the parts. A mapped type such as Flatten makes it list the properties. For everyday use, jumping to the definitions is usually enough.`
    }
  ],
  furtherReading: [
    {
      label: `TypeScript Handbook: Intersection types`,
      url: `https://www.typescriptlang.org/docs/handbook/2/objects.html#intersection-types`
    },
    {
      label: `TypeScript Handbook: Interface extension vs. intersection`,
      url: `https://www.typescriptlang.org/docs/handbook/2/objects.html#interface-extension-vs-intersection`
    },
    {
      label: `TypeScript 4.8: improved intersection reduction and {}`,
      url: `https://www.typescriptlang.org/docs/handbook/release-notes/typescript-4-8.html`
    },
    {
      label: `TypeScript wiki: Performance`,
      url: `https://github.com/microsoft/TypeScript/wiki/Performance#preferring-interfaces-over-intersections`
    },
    {
      label: `MDN: Object.assign()`,
      url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/assign`
    }
  ],
  related: [
    {
      label: `Union and Intersection Types`,
      path: `/typescript/v1/unionAndIntersectionTypes`,
      lessonId: `union-and-intersection-types`
    },
    {
      label: `Extending interfaces`,
      path: `/typescript/v1/interfaces/extendingInterfaces`,
      lessonId: `extending-interfaces`
    },
    {
      label: `Omit<Type, Keys>`,
      path: `/typescript/v1/utilityType/omitType`,
      lessonId: `omit-type`
    },
    {
      label: `Mixins`,
      path: `/typescript/v1/mixins`,
      lessonId: `mixins`
    }
  ],
  previous: {
    label: `Union types`,
    path: `/typescript/v1/unionAndIntersectionTypes/unionTypes`,
    lessonId: `union-types`
  },
  next: {
    label: `Discriminated unions`,
    path: `/typescript/v1/unionAndIntersectionTypes/discriminatedUnions`,
    lessonId: `discriminated-unions`
  },
  topics: [
    {
      heading: `1. Adding requirements with &`,
      level: `beginner`,
      estimatedWords: 492,
      subtopics: [
        {
          heading: `1.1 Building the value with spread`,
          level: `beginner`
        },
        {
          heading: `1.2 One value, several views`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `2. What happens when properties overlap`,
      level: `intermediate`,
      estimatedWords: 488,
      subtopics: [
        {
          heading: `2.1 Optional and readonly`,
          level: `intermediate`
        },
        {
          heading: `2.2 Nested objects are combined, not replaced`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `3. Replacing a property properly`,
      level: `intermediate`,
      estimatedWords: 443,
      subtopics: [
        {
          heading: `3.1 Making selected properties required`,
          level: `beginner`
        },
        {
          heading: `3.2 Contradictions that wipe out the object`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `4. Intersections with primitive types`,
      level: `intermediate`,
      estimatedWords: 458,
      subtopics: [
        {
          heading: `4.1 Filtering out null with & {}`,
          level: `intermediate`
        },
        {
          heading: `4.2 Picking the string keys`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `5. Functions in intersections`,
      level: `advanced`,
      estimatedWords: 459,
      subtopics: [
        {
          heading: `5.1 Overloads through intersection`,
          level: `advanced`
        },
        {
          heading: `5.2 Extending props and options of others`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `6. Generic building blocks`,
      level: `advanced`,
      estimatedWords: 520,
      subtopics: [
        {
          heading: `6.1 Classes and interfaces built on intersections`,
          level: `intermediate`
        },
        {
          heading: `6.2 An envelope for every record`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `7. Keeping intersections readable and fast`,
      level: `advanced`,
      estimatedWords: 493,
      subtopics: [
        {
          heading: `7.1 When to choose extends`,
          level: `intermediate`
        },
        {
          heading: `7.2 Extra properties and exactness`,
          level: `advanced`
        }
      ]
    }
  ],
  miniProjectTitle: `A stage plan assembled from departments`,
  exerciseCount: 4,
  interviewCount: 5
};
