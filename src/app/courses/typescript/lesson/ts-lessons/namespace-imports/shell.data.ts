import { ILessonOutline } from '../../ts-lesson/ts-lesson-outline.interface';

export const lessonPart: ILessonOutline = {
  slug: `namespace-imports`,
  course: `TypeScript`,
  module: `Modules`,
  order: 43,
  title: `Namespace Imports in TypeScript: import * as Explained`,
  subtitle: `Pull a whole module in under one name, know what that object is at runtime, derive types from it, and recognise the cases where named imports do the job better.`,
  introduction: [
    `A namespace import in TypeScript takes everything a module exports and hangs it on one name. Instead of a line with nine names in braces you write import * as geometry, and each use then says geometry.area. The place where a function comes from is visible at every call.`,
    `That convenience raises questions which a list of names never does. What is this object? Can you change it, loop over it, pass it around? Why does the compiler claim that a module which exports a single function cannot be called? And does the star drag code into your bundle that you never use?`,
    `The answers are short once you know that the star does not copy anything. This lesson explains the object you get, the types you can derive from it, and the habits that keep it cheap. One warning about words: the TypeScript keyword namespace is a different, older feature with its own lesson. Here namespace only means the object that represents a module.`
  ],
  summary: [
    `import * as binds a whole module to one name. Values are properties, types are reachable in type positions.`,
    `The object is sorted, closed, without a prototype, and its members are live and read-only.`,
    `typeof on the namespace describes the module, and keyof typeof lists its export names.`,
    `import type * as is erased completely. A default export sits under the key default.`,
    `A namespace is never callable. Use a default import for packages that export one function.`,
    `Fixed member access keeps bundles small. Dynamic access keeps everything.`
  ],
  metaTitle: `TypeScript Namespace Imports: import * as in Practice`,
  metaDescription: `Learn how import * as works in TypeScript: the module namespace object, live read-only members, keyof typeof on a module, type-only forms and interop traps.`,
  keywords: [
    `typescript namespace import`,
    `import * as`,
    `module namespace object`,
    `typeof module`,
    `keyof typeof`,
    `import type * as`,
    `tree shaking namespace import`
  ],
  level: `beginner`,
  readTime: 31,
  updated: `2026-12-25`,
  versions: `TypeScript 5.0.4 (strict) · verified on Node.js 20.20.1`,
  prerequisites: [
    `Named and default exports.`,
    `The keyof and typeof type operators at a basic level, for the third topic.`,
    `How objects and Object.keys work in JavaScript.`
  ],
  commonMistakes: [
    `Calling or constructing a namespace import in place of using the default import.`,
    `Assigning to a member to change the state of a module or to stub it in a test.`,
    `Calling hasOwnProperty or toString on a namespace, which has no prototype.`,
    `Indexing with an arbitrary string and silencing the error with a cast.`,
    `Looping over a module and later adding an export of a different kind to it.`,
    `Relying on the order in which the exports were written.`,
    `Forgetting that a default export appears under the key default.`
  ],
  bestPractices: [
    `Choose a namespace import for families of short-named functions, named imports for everything else.`,
    `Give the namespace a full, telling name, and use the same one across the project.`,
    `Access members with fixed names, so that tools can remove what is unused.`,
    `Derive name unions with keyof typeof and leave no second list to maintain.`,
    `Guard outside strings with Object.hasOwn before you index a module.`,
    `Use import type * as for modules that contain only types.`,
    `Check exchangeable modules against an interface at the place where you register them.`
  ],
  faq: [
    {
      question: `Is import * as the same as the namespace keyword?`,
      answer: `No. The namespace keyword creates a named group inside a file and is a TypeScript feature that emits code. A namespace import is standard JavaScript and gives you an object for a whole module. New code organises itself with modules and rarely needs the keyword.`
    },
    {
      question: `Can I destructure a namespace import?`,
      answer: `Yes. const { add } = money works, since it is an object. You get a constant with the value at that moment, not a live link. If you know the names in advance, a named import is shorter and stays live.`
    },
    {
      question: `Why are the keys of my module in a strange order?`,
      answer: `The specification sorts the export names of a module namespace. The order in which you wrote the exports is not kept. Export an array if you need a particular sequence.`
    }
  ],
  furtherReading: [
    {
      label: `TypeScript Handbook: Modules`,
      url: `https://www.typescriptlang.org/docs/handbook/2/modules.html`
    },
    {
      label: `MDN: import, namespace import`,
      url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/import`
    },
    {
      label: `ECMAScript: Module Namespace Exotic Objects`,
      url: `https://tc39.es/ecma262/#sec-module-namespace-exotic-objects`
    },
    {
      label: `TypeScript Handbook: Keyof Type Operator`,
      url: `https://www.typescriptlang.org/docs/handbook/2/keyof-types.html`
    }
  ],
  related: [
    {
      label: `Exporting/Importing`,
      path: `/typescript/v1/modules/exportAndImport`,
      lessonId: `export-and-import`
    },
    {
      label: `Default Exports`,
      path: `/typescript/v1/modules/defaultExports`,
      lessonId: `default-exports`
    },
    {
      label: `Re-Exporting`,
      path: `/typescript/v1/modules/reExporting`,
      lessonId: `re-exporting`
    },
    {
      label: `Keyof`,
      path: `/typescript/v1/advancedTypes/keyof`,
      lessonId: `keyof`
    }
  ],
  previous: {
    label: `Default Exports`,
    path: `/typescript/v1/modules/defaultExports`,
    lessonId: `default-exports`
  },
  next: {
    label: `Re-Exporting`,
    path: `/typescript/v1/modules/reExporting`,
    lessonId: `re-exporting`
  },
  topics: [
    {
      heading: `1. One name for a whole module`,
      level: `beginner`,
      estimatedWords: 476,
      subtopics: [
        {
          heading: `1.1 Avoiding name collisions`,
          level: `beginner`
        },
        {
          heading: `1.2 Types come along under the same name`,
          level: `beginner`
        }
      ]
    },
    {
      heading: `2. The object behind the name`,
      level: `intermediate`,
      estimatedWords: 476,
      subtopics: [
        {
          heading: `2.1 Members are live but read-only`,
          level: `intermediate`
        },
        {
          heading: `2.2 Looping over everything a module exports`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `3. Deriving types from a module`,
      level: `intermediate`,
      estimatedWords: 452,
      subtopics: [
        {
          heading: `3.1 Looking up an export by a string`,
          level: `intermediate`
        },
        {
          heading: `3.2 Checking a module against an interface`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `4. Type-only and default members`,
      level: `intermediate`,
      estimatedWords: 455,
      subtopics: [
        {
          heading: `4.1 Reaching the default export`,
          level: `intermediate`
        },
        {
          heading: `4.2 A namespace as a type parameter`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `5. Interop, bundles and a rule for choosing`,
      level: `advanced`,
      estimatedWords: 501,
      subtopics: [
        {
          heading: `5.1 A namespace cannot be called`,
          level: `intermediate`
        },
        {
          heading: `5.2 Namespace, named or default`,
          level: `intermediate`
        }
      ]
    }
  ],
  miniProjectTitle: `A command line for a plant diary`,
  exerciseCount: 3,
  interviewCount: 4
};
