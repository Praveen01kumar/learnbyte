import { ILessonOutline } from '../../ts-lesson/ts-lesson-outline.interface';

export const lessonPart: ILessonOutline = {
  slug: `object-methods`,
  course: `TypeScript`,
  module: `Methods`,
  order: 109,
  title: `TypeScript Object Methods: keys, entries, assign, freeze and Their Types`,
  subtitle: `Use the static methods on Object to list, transform, copy, inspect and lock objects, and know where their types turn into any.`,
  introduction: [
    `TypeScript object methods are the functions that hang on the global Object: Object.keys, Object.entries, Object.assign, Object.freeze and about twenty more. You need them whenever you treat an object as data instead of as a thing with known properties. Printing every setting, renaming all keys, comparing two versions of a record and locking a configuration are typical jobs.`,
    `They are also where the type system gets a little vague. Object.keys gives you string[] and not the names you expected. Object.values on an interface gives you any[], silently, with strict turned on. Neither is a bug, and both have cost people working hours.`,
    `This lesson takes the methods in order of usefulness. For each you will see what it does at runtime, what the compiler believes about the result, and a small helper where the two are too far apart.`
  ],
  summary: [
    `keys, values and entries turn own enumerable properties into arrays, with keys typed as string.`,
    `Values and entries of an interface come back as any unless you spread the object first or use a typed helper.`,
    `entries plus fromEntries is the standard way to transform an object, and an annotation restores the lost types.`,
    `Copies made by spread and assign are shallow, and assign also changes its target.`,
    `hasOwn asks about the object itself, in follows the prototype chain and narrows unions.`,
    `freeze, seal and preventExtensions act at runtime and on one level, and only freeze is visible in the types.`,
    `Descriptors and prototypes explain why some properties never appear in a listing.`
  ],
  metaTitle: `TypeScript Object Methods Explained With Typed Examples`,
  metaDescription: `Master TypeScript object methods: Object.keys, values, entries, fromEntries, assign, hasOwn, freeze and defineProperty, with typed helpers and pitfalls.`,
  keywords: [
    `typescript object methods`,
    `object.keys typescript`,
    `object.entries typescript`,
    `object.fromentries`,
    `object.assign typescript`,
    `object.freeze typescript`,
    `object.hasown`
  ],
  level: `intermediate`,
  readTime: 35,
  updated: `2026-12-25`,
  versions: `TypeScript 5.0.4 (strict) · verified on Node.js 20.20.1 · Object.hasOwn() needs lib ES2022, Object.groupBy() needs TypeScript 5.4+`,
  prerequisites: [
    `Interfaces and type aliases for objects.`,
    `Array methods such as map, filter and reduce.`,
    `keyof and simple generic functions, for the typed helpers.`
  ],
  commonMistakes: [
    `Indexing an object with a plain string from Object.keys and silencing the error with any.`,
    `Not noticing that values or entries of an interface are any.`,
    `Changing a shared defaults object with Object.assign.`,
    `Treating a spread copy as independent when it contains arrays or objects.`,
    `Using in for a dictionary, so that inherited names such as toString count as present.`,
    `Believing that a frozen object is frozen all the way down.`,
    `Assuming that private class fields do not show up in entries or JSON.`
  ],
  bestPractices: [
    `Go through entries, change the array, and rebuild with fromEntries instead of modifying objects in a loop.`,
    `Annotate the results of fromEntries, Object.create and structuredClone, because their types are vague or any.`,
    `Put the necessary assertions into two or three tested helpers such as keysOf and mapValues.`,
    `Prefer spread for new objects and keep Object.assign for deliberate changes to an existing one.`,
    `Check presence with Object.hasOwn, and narrow unions with in or a literal tag.`,
    `Freeze module-level constants that are handed to code you do not control.`,
    `Change to a Map as soon as keys are arbitrary user input.`
  ],
  faq: [
    {
      question: `How do I loop over an object in TypeScript?`,
      answer: `Use for (const [key, value] of Object.entries(record)). The key is a string. If you need it as a key of the type, go through a helper that returns (keyof T)[], provided you know that the object has no additional properties.`
    },
    {
      question: `Should I use an object or a Map for a dictionary?`,
      answer: `A Map if entries are added and removed at runtime, if keys come from users, or if you need the size often. An object with a Record type if the keys are known, or if the data comes from or goes to JSON.`
    },
    {
      question: `Is there a built-in deep freeze or deep merge?`,
      answer: `No, neither exists in JavaScript. structuredClone makes a deep copy, but freezing and merging nested data takes a helper of your own or a library. For constants in typed code, as const is often sufficient.`
    }
  ],
  furtherReading: [
    {
      label: `MDN: Object`,
      url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object`
    },
    {
      label: `MDN: Object.fromEntries`,
      url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/fromEntries`
    },
    {
      label: `MDN: Enumerability and ownership of properties`,
      url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Enumerability_and_ownership_of_properties`
    },
    {
      label: `TypeScript Handbook: Narrowing with the in operator`,
      url: `https://www.typescriptlang.org/docs/handbook/2/narrowing.html#the-in-operator-narrowing`
    },
    {
      label: `TypeScript Handbook: Utility Types, Readonly`,
      url: `https://www.typescriptlang.org/docs/handbook/utility-types.html#readonlytype`
    },
    {
      label: `ECMAScript specification: Object objects`,
      url: `https://tc39.es/ecma262/#sec-object-objects`
    }
  ],
  related: [
    {
      label: `Methods`,
      path: `/typescript/v1/methodsM`,
      lessonId: `methods-m`
    },
    {
      label: `Array Methods`,
      path: `/typescript/v1/methodsM/arrayMethods`,
      lessonId: `array-methods`
    },
    {
      label: `Keyof`,
      path: `/typescript/v1/advancedTypes/keyof`,
      lessonId: `keyof`
    },
    {
      label: `Record<Keys, Type>`,
      path: `/typescript/v1/utilityType/recordType`,
      lessonId: `record-type`
    }
  ],
  previous: {
    label: `String Methods`,
    path: `/typescript/v1/methodsM/stringMethods`,
    lessonId: `string-methods`
  },
  next: {
    label: `Advance`,
    path: `/typescript/v1/advance`,
    lessonId: `advance`
  },
  topics: [
    {
      heading: `1. Listing what an object contains`,
      level: `beginner`,
      estimatedWords: 569,
      subtopics: [
        {
          heading: `1.1 Why Object.keys returns string[]`,
          level: `beginner`
        },
        {
          heading: `1.2 Values of an interface become any`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `2. Transforming objects through entries`,
      level: `intermediate`,
      estimatedWords: 517,
      subtopics: [
        {
          heading: `2.1 A typed mapValues helper`,
          level: `intermediate`
        },
        {
          heading: `2.2 Between objects and Maps`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `3. Copying and merging with Object.assign`,
      level: `intermediate`,
      estimatedWords: 527,
      subtopics: [
        {
          heading: `3.1 Shallow means one level`,
          level: `intermediate`
        },
        {
          heading: `3.2 Adding members to functions and instances`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `4. Asking questions about properties`,
      level: `intermediate`,
      estimatedWords: 471,
      subtopics: [
        {
          heading: `4.1 Narrowing a union with in`,
          level: `intermediate`
        },
        {
          heading: `4.2 Comparing with Object.is and by content`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `5. Locking objects at runtime`,
      level: `intermediate`,
      estimatedWords: 494,
      subtopics: [
        {
          heading: `5.1 Freezing nested data`,
          level: `advanced`
        },
        {
          heading: `5.2 Seal and preventExtensions`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `6. Descriptors, hidden properties and prototypes`,
      level: `advanced`,
      estimatedWords: 509,
      subtopics: [
        {
          heading: `6.1 Objects without a prototype`,
          level: `advanced`
        },
        {
          heading: `6.2 Looking at class instances`,
          level: `advanced`
        }
      ]
    }
  ],
  miniProjectTitle: `Settings audit for a greenhouse controller`,
  exerciseCount: 4,
  interviewCount: 4
};
