import { ILessonOutline } from '../../ts-lesson/ts-lesson-outline.interface';

export const lessonPart: ILessonOutline = {
  slug: `index-signatures`,
  course: `TypeScript`,
  module: `Object Oriented Programming`,
  order: 98,
  title: `TypeScript Index Signatures: Typing Objects Used as Dictionaries`,
  subtitle: `Describe objects whose keys are only known at runtime, handle missing entries honestly, and know when Record or Map is the better tool.`,
  introduction: [
    `TypeScript index signatures are for objects whose property names you cannot list in advance. A word count has one key for each word in a text. A translation file has whatever keys the translator added. You know that every value is a number, or every value is a string, but the names arrive with the data.`,
    `A normal interface wants names. Leave the type out and the compiler stops you at the first dynamic lookup with TS7053, because it cannot say what counts[word] should be. An index signature fills the gap in one line: any string key, value of type number.`,
    `That line makes a promise that is a little too good, though. It claims that every key has a value, including those nobody ever stored. A good part of this lesson is about living with that, and about the alternatives when it bothers you.`
  ],
  summary: [
    `An index signature gives a type to every property of a key kind, for objects whose keys come from data.`,
    `By default a missing key is typed as if it existed, and noUncheckedIndexedAccess corrects that.`,
    `Named properties must fit the signature, so nesting the dictionary is usually cleaner than mixing.`,
    `Keys may be string, number, symbol or a template pattern, while known literal keys call for a mapped type.`,
    `Map is the stronger choice for changing data, index signatures fit plain objects and JSON.`,
    `Type aliases can stand in for dictionaries, interfaces cannot.`
  ],
  metaTitle: `TypeScript Index Signatures: Typed Dictionary Objects`,
  metaDescription: `Learn TypeScript index signatures: dictionary objects, missing keys, number, symbol and template keys, readonly maps, and when to use Record or Map.`,
  keywords: [
    `typescript index signature`,
    `typescript dictionary type`,
    `noUncheckedIndexedAccess`,
    `noPropertyAccessFromIndexSignature`,
    `record vs index signature`,
    `template literal index signature`,
    `TS7053`,
    `typescript map object`
  ],
  level: `intermediate`,
  readTime: 30,
  updated: `2026-12-25`,
  versions: `TypeScript 5.0.4 (strict) · verified on Node.js 20.20.1 · symbol and template pattern keys need 4.4+`,
  prerequisites: [
    `Interfaces and type aliases for objects.`,
    `Reading a property with square brackets, as in prices[name].`,
    `Union types and narrowing with an undefined check.`
  ],
  commonMistakes: [
    `Believing the type of a lookup without a check for undefined.`,
    `Using an index signature for a set of keys that could be written as a union.`,
    `Mixing named properties and dynamic keys in one object and widening the value type until it fits.`,
    `Adding a signature to an interface to get rid of an error, which disables typo detection.`,
    `Reading a key such as constructor from user input, which every plain object already answers to.`,
    `Relying on insertion order when keys look like numbers.`,
    `Testing for presence with a truthiness check although 0 and the empty string are valid.`
  ],
  bestPractices: [
    `Turn on noUncheckedIndexedAccess in new projects.`,
    `Name the key parameter after what it holds, such as word, zone or userId.`,
    `Keep dynamic data in its own property, separate from fixed fields.`,
    `Prefer unknown over any for values you have not checked.`,
    `Mark lookup tables and parameters readonly.`,
    `Use Object.hasOwn or a Map when keys come from outside.`,
    `Use a type alias when an object with known properties should also pass as a dictionary.`
  ],
  faq: [
    {
      question: `What is the difference between Record<string, number> and an index signature?`,
      answer: `For the key type string they describe the same thing. An index signature lets you name the key for documentation and can stand next to other properties in an interface. Record is shorter, and with a union of keys it demands all of them.`
    },
    {
      question: `Can index signature keys be a union of literals?`,
      answer: `No, the compiler rejects that with TS1337 and points you to a mapped type. Replace the colon by in and you have one: { [day in Day]: string }.`
    },
    {
      question: `Should I use an object or a Map for a dictionary?`,
      answer: `Use a Map for data that changes while the program runs or whose keys come from users. Use an object with an index signature when the data comes from or goes to JSON, or when a library expects a plain object.`
    }
  ],
  furtherReading: [
    {
      label: `TypeScript Handbook: Index Signatures`,
      url: `https://www.typescriptlang.org/docs/handbook/2/objects.html#index-signatures`
    },
    {
      label: `TypeScript 4.4 release notes: symbol and template patterns`,
      url: `https://www.typescriptlang.org/docs/handbook/release-notes/typescript-4-4.html`
    },
    {
      label: `TSConfig reference: noUncheckedIndexedAccess`,
      url: `https://www.typescriptlang.org/tsconfig#noUncheckedIndexedAccess`
    },
    {
      label: `TSConfig reference: noPropertyAccessFromIndexSignature`,
      url: `https://www.typescriptlang.org/tsconfig#noPropertyAccessFromIndexSignature`
    },
    {
      label: `MDN: Map`,
      url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Map`
    }
  ],
  related: [
    {
      label: `Record<Keys, Type>`,
      path: `/typescript/v1/utilityType/recordType`,
      lessonId: `record-type`
    },
    {
      label: `Mapped types`,
      path: `/typescript/v1/advancedTypes/mappedTypes`,
      lessonId: `mapped-types`
    },
    {
      label: `Index types`,
      path: `/typescript/v1/advancedTypes/indexTypes`,
      lessonId: `index-types`
    },
    {
      label: `Object Methods`,
      path: `/typescript/v1/methodsM/objectMethods`,
      lessonId: `object-methods`
    }
  ],
  previous: {
    label: `Static Methods`,
    path: `/typescript/v1/ooProgramming/staticMethods`,
    lessonId: `static-methods`
  },
  next: {
    label: `Composition`,
    path: `/typescript/v1/ooProgramming/composition`,
    lessonId: `composition`
  },
  topics: [
    {
      heading: `1. A type for keys you do not know yet`,
      level: `beginner`,
      estimatedWords: 497,
      subtopics: [
        {
          heading: `1.1 Values can be any type, also nested ones`,
          level: `intermediate`
        },
        {
          heading: `1.2 noUncheckedIndexedAccess in practice`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `2. Fixed properties next to an index signature`,
      level: `intermediate`,
      estimatedWords: 490,
      subtopics: [
        {
          heading: `2.1 Known fields plus unknown extras`,
          level: `intermediate`
        },
        {
          heading: `2.2 Making uncertain access visible`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `3. Number, symbol and pattern keys`,
      level: `intermediate`,
      estimatedWords: 443,
      subtopics: [
        {
          heading: `3.1 Patterns as keys`,
          level: `advanced`
        },
        {
          heading: `3.2 Symbol keys for private annotations`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `4. Index signature, Record or Map?`,
      level: `intermediate`,
      estimatedWords: 471,
      subtopics: [
        {
          heading: `4.1 Partial tables for known keys`,
          level: `beginner`
        },
        {
          heading: `4.2 Converting between object and Map`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `5. Assignability, readonly and classes`,
      level: `advanced`,
      estimatedWords: 566,
      subtopics: [
        {
          heading: `5.1 Read-only dictionaries`,
          level: `intermediate`
        },
        {
          heading: `5.2 Index signatures in classes`,
          level: `advanced`
        },
        {
          heading: `5.3 Generic helpers for dictionaries`,
          level: `advanced`
        }
      ]
    }
  ],
  miniProjectTitle: `Translation catalogue with fallback`,
  exerciseCount: 3,
  interviewCount: 4
};
