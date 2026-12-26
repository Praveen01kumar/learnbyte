import { ILessonOutline } from '../../ts-lesson/ts-lesson-outline.interface';

export const lessonPart: ILessonOutline = {
  slug: `ambients-declaration`,
  course: `TypeScript`,
  module: `Advance`,
  order: 120,
  title: `Ambient Declarations in TypeScript: declare, .d.ts Files and Globals`,
  subtitle: `Describe code that exists outside your TypeScript files, from a global constant set by a script tag to a whole library, and keep those descriptions truthful.`,
  introduction: [
    `Ambient declarations in TypeScript answer one question: how do you use something that the compiler has never seen? A build tool injects a constant. A script tag from a payment provider creates a global function. An old JavaScript file sits next to your code and nobody will convert it this year. Everything works at runtime, and tsc says Cannot find name.`,
    `The keyword declare is the answer. It introduces a name and its type without producing any code. You are telling the checker that something exists elsewhere, and what it looks like. The checker takes your word for it. It has no way to look.`,
    `That trust is the whole subject. Used well, a dozen lines of declarations make a foreign script as comfortable as your own code. Used carelessly, they are a lie the compiler repeats back to you with great confidence. You will learn the syntax for variables, functions and classes, the files they live in, how to extend the global scope from a module, where the types of browsers and Node come from, and how to check at runtime that a declaration is true.`
  ],
  summary: [
    `declare introduces a name and a type for something defined elsewhere and emits nothing.`,
    `Variables, functions, classes, enums and namespaces can be ambient. None of them may have a body.`,
    `.d.ts files hold such descriptions. Without import or export they are global, with one they are modules.`,
    `declare global merges into the global scope from within a module, and var is needed for access through globalThis.`,
    `The types for the language, the DOM and Node are ambient declarations too, chosen with lib and types.`,
    `The compiler never verifies a declaration, so check once with typeof or a type predicate where the outside world comes in.`
  ],
  metaTitle: `TypeScript Ambient Declarations: declare and .d.ts Files`,
  metaDescription: `Learn ambient declarations in TypeScript: declare const, function and class, .d.ts files, declare global, @types packages, the lib option and safe checks.`,
  keywords: [
    `typescript ambient declarations`,
    `declare keyword`,
    `declaration files`,
    `d.ts`,
    `declare global`,
    `globalThis typing`,
    `@types packages`,
    `lib option`
  ],
  level: `intermediate`,
  readTime: 32,
  updated: `2026-12-25`,
  versions: `TypeScript 5.0.4 (strict) · verified on Node.js 20.20.1`,
  prerequisites: [
    `Interfaces, classes and function overloads.`,
    `The difference between a script file and a module file.`,
    `Basic tsconfig options such as target and strict.`
  ],
  commonMistakes: [
    `Thinking that declare creates or loads something at runtime.`,
    `Writing an implementation or an initialiser in an ambient declaration.`,
    `Adding an import to a global .d.ts file and losing all its globals.`,
    `Declaring a global with const and then looking for it on globalThis.`,
    `Leaving a declaration file out of include, so that only the editor knows it.`,
    `Letting skipLibCheck hide errors in hand-written declaration files.`,
    `Declaring something as always present although a blocked script or a missing variable can remove it.`
  ],
  bestPractices: [
    `Describe only the parts you use, and look at the real code while you write.`,
    `Include undefined in the type of anything that may be absent.`,
    `Put global declarations into one folder that include covers.`,
    `Access each foreign global through one small module that checks it.`,
    `Prefer an existing @types package to a home-made description.`,
    `Set lib to what the runtime has, and leave out dom in server code.`,
    `Avoid new methods on built-in prototypes in application code.`
  ],
  faq: [
    {
      question: `Should I write .d.ts files for my own TypeScript code?`,
      answer: `No. Export interfaces and types from normal .ts files. If you publish a package, set declaration to true and tsc generates the .d.ts files, which are then always in line with the source.`
    },
    {
      question: `What do I do when a package has no types?`,
      answer: `Look for an @types package first. If there is none, write a small declaration for the parts you use. How to describe a whole module by its name is the subject of the lesson on ambient modules.`
    },
    {
      question: `Is it bad to use declare const for environment values?`,
      answer: `No, for values injected by a build tool it is the normal way. Keep the declaration in one place, make it as narrow as possible, and include undefined if the value can be missing.`
    }
  ],
  furtherReading: [
    {
      label: `TypeScript Handbook: Declaration files introduction`,
      url: `https://www.typescriptlang.org/docs/handbook/declaration-files/introduction.html`
    },
    {
      label: `TypeScript Handbook: Declaration reference`,
      url: `https://www.typescriptlang.org/docs/handbook/declaration-files/by-example.html`
    },
    {
      label: `TypeScript Handbook: Declaration merging`,
      url: `https://www.typescriptlang.org/docs/handbook/declaration-merging.html`
    },
    {
      label: `TSConfig reference: lib`,
      url: `https://www.typescriptlang.org/tsconfig#lib`
    },
    {
      label: `DefinitelyTyped repository`,
      url: `https://github.com/DefinitelyTyped/DefinitelyTyped`
    }
  ],
  related: [
    {
      label: `Declaring Ambient Modules`,
      path: `/typescript/v1/namespaces/declaringAmbientModules`,
      lessonId: `declaring-ambient-modules`
    },
    {
      label: `Modules`,
      path: `/typescript/v1/modules`,
      lessonId: `modules`
    },
    {
      label: `Namespaces`,
      path: `/typescript/v1/namespaces`,
      lessonId: `namespaces`
    },
    {
      label: `Interfaces`,
      path: `/typescript/v1/interfaces`,
      lessonId: `interfaces`
    }
  ],
  previous: {
    label: `strictNullChecks off Type`,
    path: `/typescript/v1/advance/strictnullchecksOffType`,
    lessonId: `strictnullchecks-off-type`
  },
  next: {
    label: `Exhaustiveness checking`,
    path: `/typescript/v1/advance/exhaustivenessChecking`,
    lessonId: `exhaustiveness-checking`
  },
  topics: [
    {
      heading: `1. What the word declare does`,
      level: `beginner`,
      estimatedWords: 444,
      subtopics: [
        {
          heading: `1.1 Ambient variables: const, let or var`,
          level: `beginner`
        },
        {
          heading: `1.2 Ambient functions and overloads`,
          level: `beginner`
        }
      ]
    },
    {
      heading: `2. Ambient classes and namespaces`,
      level: `intermediate`,
      estimatedWords: 459,
      subtopics: [
        {
          heading: `2.1 A function with properties`,
          level: `intermediate`
        },
        {
          heading: `2.2 Ambient enums and their trap`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `3. Declaration files`,
      level: `intermediate`,
      estimatedWords: 531,
      subtopics: [
        {
          heading: `3.1 One import changes the whole file`,
          level: `intermediate`
        },
        {
          heading: `3.2 Types from the @types packages`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `4. Adding to the global scope from a module`,
      level: `intermediate`,
      estimatedWords: 511,
      subtopics: [
        {
          heading: `4.1 Extending interfaces that already exist`,
          level: `intermediate`
        },
        {
          heading: `4.2 Declaring an extra method on a global interface`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `5. Where the built-in types come from`,
      level: `intermediate`,
      estimatedWords: 498,
      subtopics: [
        {
          heading: `5.1 Working without the DOM`,
          level: `intermediate`
        },
        {
          heading: `5.2 Reading a lib declaration`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `6. Keeping declarations honest`,
      level: `advanced`,
      estimatedWords: 485,
      subtopics: [
        {
          heading: `6.1 Wrapping a global in a module`,
          level: `advanced`
        },
        {
          heading: `6.2 Validating the shape once`,
          level: `advanced`
        }
      ]
    }
  ],
  miniProjectTitle: `Typing a legacy ticket script`,
  exerciseCount: 3,
  interviewCount: 4
};
