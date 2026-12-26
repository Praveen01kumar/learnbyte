import { ILessonOutline } from '../../ts-lesson/ts-lesson-outline.interface';

export const lessonPart: ILessonOutline = {
  slug: `omit-type`,
  course: `TypeScript`,
  module: `Utility Type`,
  order: 84,
  title: `TypeScript Omit Type: Remove Properties with Omit<Type, Keys>`,
  subtitle: `Drop generated ids, replace a property's type and hide internals, without falling for the two silent failures of Omit.`,
  introduction: [
    `The TypeScript Omit type creates a copy of an object type with some properties left out. The classic case shows up in the first week of any project. A Painting has an id, but the function that creates a painting must not receive one, because the database hands it out. You want "a Painting, minus the id", and you want it to follow along when Painting changes.`,
    `Omit<Painting, "id"> says exactly that. Two minutes later you are using it everywhere, and it works well enough that few people look any closer.`,
    `Looking closer pays off. Omit does not complain when you misspell a key. It flattens unions. And it has no effect on the object itself, so a password you omitted from the type can still travel to the browser. This lesson shows the useful patterns first and then each of those traps with its fix.`
  ],
  summary: [
    `Omit<T, K> is T without the properties named in K. Modifiers on the others are preserved.`,
    `It is Pick over an Exclude of keys, and it accepts keys that do not exist.`,
    `Omit plus an intersection or extends replaces the type of a property.`,
    `The value is untouched, so real removal needs code.`,
    `On unions it flattens, which a small distributive conditional type repairs.`,
    `Omit follows the base as it grows, Pick does not. Choose according to which of the two you want.`
  ],
  metaTitle: `TypeScript Omit Type: Remove Properties from a Type`,
  metaDescription: `Learn the TypeScript Omit type with real cases: create inputs, replaced properties, safe removal at runtime, typo-proof keys and Omit on union types.`,
  keywords: [
    `typescript omit`,
    `omit type`,
    `omit multiple keys`,
    `remove property from type`,
    `omit vs pick`,
    `strict omit`,
    `distributive omit`,
    `override property type`
  ],
  level: `intermediate`,
  readTime: 34,
  updated: `2026-12-25`,
  versions: `TypeScript 5.0.4 (strict) · verified on Node.js 20.20.1`,
  prerequisites: [
    `Interfaces with optional and readonly properties.`,
    `Unions of string literals, since that is how you list keys.`,
    `Object destructuring and the rest pattern in JavaScript.`
  ],
  commonMistakes: [
    `Trusting Omit to keep secrets out of a response.`,
    `Overlooking a typo in a key, because the result is simply the unchanged type.`,
    `Intersecting to change a property type without omitting the old one first.`,
    `Applying Omit to a union and losing the members' own fields.`,
    `Using Omit on types with an index signature and losing all named properties.`,
    `Using Omit for a public contract, so that new fields are published by default.`,
    `Making generated fields optional in the base type when an Omit in one signature would do.`
  ],
  bestPractices: [
    `Use Omit for input types, where new required fields should be asked for automatically.`,
    `Remove the data as well as the type: destructure, or build a fresh object.`,
    `Keep a StrictOmit alias for concrete types.`,
    `Name lists of keys that belong together, for example GeneratedFields.`,
    `Prefer an interface that extends an Omit for types you mention often.`,
    `Turn to a distributive helper as soon as the base is a union.`,
    `Split a type into parts if you keep subtracting the same fields.`
  ],
  faq: [
    {
      question: `Can Omit remove a nested property?`,
      answer: `Not directly. It only sees the top-level keys. Omit the outer property and add it back with an inner Omit, for example Omit<Order, "customer"> & { customer: Omit<Customer, "email"> }.`
    },
    {
      question: `Why is there no error when I misspell a key in Omit?`,
      answer: `Because the built-in type accepts any string, number or symbol as a key. Define a strict alias with K extends keyof T if you want the check.`
    },
    {
      question: `Is there a performance difference between Omit and Pick?`,
      answer: `None at runtime, since both are erased. For the compiler Omit does one more step, which you will not notice with normal types.`
    }
  ],
  furtherReading: [
    {
      label: `TypeScript Handbook: Omit<Type, Keys>`,
      url: `https://www.typescriptlang.org/docs/handbook/utility-types.html#omittype-keys`
    },
    {
      label: `TypeScript Handbook: Mapped Types`,
      url: `https://www.typescriptlang.org/docs/handbook/2/mapped-types.html`
    },
    {
      label: `TypeScript 3.5 release notes: The Omit helper type`,
      url: `https://www.typescriptlang.org/docs/handbook/release-notes/typescript-3-5.html`
    },
    {
      label: `MDN: Destructuring`,
      url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Destructuring_assignment`
    }
  ],
  related: [
    {
      label: `Pick<Type, Keys>`,
      path: `/typescript/v1/utilityType/pickType`,
      lessonId: `pick-type`
    },
    {
      label: `Exclude<UnionType, ExcludedMembers>`,
      path: `/typescript/v1/utilityType/utExcludeType`,
      lessonId: `ut-exclude-type`
    },
    {
      label: `Creating Types from Utility Type`,
      path: `/typescript/v1/utilityType/creatingTypes`,
      lessonId: `creating-types`
    },
    {
      label: `Utility Type`,
      path: `/typescript/v1/utilityType`,
      lessonId: `utility-type`
    }
  ],
  previous: {
    label: `Required<Type>`,
    path: `/typescript/v1/utilityType/utRequiredType`,
    lessonId: `ut-required-type`
  },
  next: {
    label: `Pick<Type, Keys>`,
    path: `/typescript/v1/utilityType/pickType`,
    lessonId: `pick-type`
  },
  topics: [
    {
      heading: `1. Leaving a property out`,
      level: `beginner`,
      estimatedWords: 447,
      subtopics: [
        {
          heading: `1.1 Dropping more than one property`,
          level: `beginner`
        },
        {
          heading: `1.2 Optional and readonly stay as they were`,
          level: `beginner`
        }
      ]
    },
    {
      heading: `2. Replacing the type of a property`,
      level: `intermediate`,
      estimatedWords: 447,
      subtopics: [
        {
          heading: `2.1 Interfaces can extend an Omit`,
          level: `intermediate`
        },
        {
          heading: `2.2 A generic Replace helper`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `3. The object still has the property`,
      level: `beginner`,
      estimatedWords: 443,
      subtopics: [
        {
          heading: `3.1 A typed omit function`,
          level: `intermediate`
        },
        {
          heading: `3.2 What the rest pattern infers`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `4. How Omit is built, and why typos pass`,
      level: `intermediate`,
      estimatedWords: 485,
      subtopics: [
        {
          heading: `4.1 A strict variant`,
          level: `intermediate`
        },
        {
          heading: `4.2 Types with an index signature lose their named keys`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `5. Omit and union types`,
      level: `advanced`,
      estimatedWords: 395,
      subtopics: [
        {
          heading: `5.1 Omitting a whole member of the union`,
          level: `advanced`
        },
        {
          heading: `5.2 Omitting by value type`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `6. Omit or Pick: designing with exclusion`,
      level: `intermediate`,
      estimatedWords: 472,
      subtopics: [
        {
          heading: `6.1 Splitting the base instead of subtracting`,
          level: `intermediate`
        },
        {
          heading: `6.2 Generic functions that omit`,
          level: `advanced`
        }
      ]
    }
  ],
  miniProjectTitle: `An address book with safe exports`,
  exerciseCount: 4,
  interviewCount: 4
};
