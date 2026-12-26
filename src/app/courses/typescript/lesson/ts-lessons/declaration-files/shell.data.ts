import { ILessonOutline } from '../../ts-lesson/ts-lesson-outline.interface';

export const lessonPart: ILessonOutline = {
  slug: `declaration-files`,
  course: `TypeScript`,
  module: `Tooling and Configuration`,
  order: 131,
  title: `Writing and Publishing TypeScript Declaration Files (.d.ts)`,
  subtitle: `Generate declaration files, write them by hand for JavaScript libraries, and publish a package whose types work for every kind of importer.`,
  introduction: [
    `TypeScript declaration files are the part of your library that its users actually read. They never open your source. Their editor opens a .d.ts file, takes the completion list from it, and checks every call against it. If that file is wrong, the library is wrong, no matter how well the JavaScript works.`,
    `Two groups of people need this lesson. The first writes a package in TypeScript and lets tsc produce the declarations. They have to know what ends up in there, because it is more than they think. The second has a JavaScript library and wants to describe it by hand. The lesson on ambient declarations covered globals, and the one about ambient modules covered packages of other people. Here the subject is your own package, from the first signature to the published result.`,
    `You will read generated files, describe a JavaScript module without lying, find the leaks in your public types, wire up package.json for both module systems, and learn which harmless-looking type changes break the builds of others.`
  ],
  summary: [
    `A .d.ts file is the contract of a module: signatures and names, no behaviour.`,
    `tsc writes what it inferred, so annotations on exports are how you stay in control of the contract.`,
    `A hand-written declaration mirrors the JavaScript, including null results and module.exports.`,
    `exports beats types in modern resolution, and each module format wants its own declaration file.`,
    `Accepting more and returning extra properties is compatible. The other directions are breaking changes.`,
    `Types need tests of their own, run against the package as it will be published.`
  ],
  metaTitle: `TypeScript Declaration Files: Write and Publish .d.ts`,
  metaDescription: `Learn to generate, read and hand-write TypeScript declaration files, set types and exports in package.json, avoid leaks and test your public types.`,
  keywords: [
    `typescript declaration files`,
    `d.ts file`,
    `publish types npm`,
    `package.json types exports`,
    `export equals`,
    `stripInternal`,
    `dual package types`,
    `definitelytyped`
  ],
  level: `advanced`,
  readTime: 44,
  updated: `2026-12-26`,
  versions: `TypeScript 5.0.4 (strict) · verified on Node.js 20.20.1`,
  prerequisites: [
    `The declare keyword and where .d.ts files are picked up (see the lesson on ambient declarations).`,
    `Named exports, default exports and the difference between ES modules and CommonJS.`,
    `A rough idea of how npm finds a package in node_modules.`
  ],
  commonMistakes: [
    `Adding an exports map and forgetting the types condition inside it.`,
    `Describing module.exports = fn with export default.`,
    `Leaving return types of exported functions to inference and publishing debugging fields by accident.`,
    `Copying the readme into types, instead of reading what the code returns in each branch.`,
    `Listing a package in devDependencies although the public types import from it.`,
    `Releasing a tightened parameter type as a patch.`,
    `Testing only against the source folder, so that nobody ever loads the package through its package.json.`
  ],
  bestPractices: [
    `Read the generated .d.ts before a release, as you would read a diff.`,
    `Annotate every exported function and give option and result types a name that you export.`,
    `Return your own small interfaces instead of classes or types from dependencies.`,
    `Put types first in each export condition, and keep main and types for older tools.`,
    `Prefer one module format. If you ship two, ship two declaration files.`,
    `Keep a consumer file with positive and negative cases and compile it in CI against the packed archive.`,
    `Write units and defaults into documentation comments, because types cannot express them.`
  ],
  faq: [
    {
      question: `Should I publish the TypeScript sources too?`,
      answer: `It is optional. With declarationMap and the sources in the package, "Go to definition" leads to readable code. Do not point types at .ts files though. Users would then compile your sources under their own settings, and skipLibCheck does not apply to them.`
    },
    {
      question: `Can one .d.ts file contain the types of the whole package?`,
      answer: `Yes, and hand-written ones often do. tsc writes one file per source. Tools exist which roll them into a single file, which is tidy and hides internal modules. An export map gives you the same protection without an additional tool.`
    },
    {
      question: `Do documentation comments cost users anything?`,
      answer: `No bytes at runtime. They are kept in the .d.ts unless removeComments is on, and editors show them on hover. It is the documentation that gets read most often, so write units, defaults and thrown errors into it.`
    }
  ],
  furtherReading: [
    {
      label: `Declaration files: introduction`,
      url: `https://www.typescriptlang.org/docs/handbook/declaration-files/introduction.html`
    },
    {
      label: `Declaration files: publishing`,
      url: `https://www.typescriptlang.org/docs/handbook/declaration-files/publishing.html`
    },
    {
      label: `Declaration files: do's and don'ts`,
      url: `https://www.typescriptlang.org/docs/handbook/declaration-files/do-s-and-don-ts.html`
    },
    {
      label: `TSConfig reference: declaration`,
      url: `https://www.typescriptlang.org/tsconfig#declaration`
    },
    {
      label: `Node.js: package entry points`,
      url: `https://nodejs.org/api/packages.html`
    },
    {
      label: `DefinitelyTyped`,
      url: `https://github.com/DefinitelyTyped/DefinitelyTyped`
    }
  ],
  related: [
    {
      label: `Ambients Declaration`,
      path: `/typescript/v1/advance/ambientsDeclaration`,
      lessonId: `ambients-declaration`
    },
    {
      label: `Declaring Ambient Modules`,
      path: `/typescript/v1/namespaces/declaringAmbientModules`,
      lessonId: `declaring-ambient-modules`
    },
    {
      label: `tsconfig in depth`,
      path: `/typescript/v1/tooling/tsconfigInDepth`,
      lessonId: `tsconfig-in-depth`
    },
    {
      label: `Modules`,
      path: `/typescript/v1/modules`,
      lessonId: `modules`
    }
  ],
  previous: {
    label: `tsconfig in depth`,
    path: `/typescript/v1/tooling/tsconfigInDepth`,
    lessonId: `tsconfig-in-depth`
  },
  next: {
    label: `Testing and linting typed code`,
    path: `/typescript/v1/tooling/testingAndLinting`,
    lessonId: `testing-and-linting`
  },
  topics: [
    {
      heading: `1. The file tsc writes next to your code`,
      level: `beginner`,
      estimatedWords: 635,
      subtopics: [
        {
          heading: `1.1 Reading a declaration you have never seen`,
          level: `beginner`
        },
        {
          heading: `1.2 Inferred types become promises`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `2. Describing a JavaScript library by hand`,
      level: `intermediate`,
      estimatedWords: 641,
      subtopics: [
        {
          heading: `2.1 When the export is the function itself`,
          level: `intermediate`
        },
        {
          heading: `2.2 Relations between input and output`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `3. What leaks into the public types`,
      level: `intermediate`,
      estimatedWords: 590,
      subtopics: [
        {
          heading: `3.1 Types of your dependencies`,
          level: `advanced`
        },
        {
          heading: `3.2 Marking parts as internal`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `4. Pointing package.json at the types`,
      level: `advanced`,
      estimatedWords: 651,
      subtopics: [
        {
          heading: `4.1 Entry points for parts of a package`,
          level: `advanced`
        },
        {
          heading: `4.2 Two module systems, two declaration files`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `5. Types that can change without breaking users`,
      level: `advanced`,
      estimatedWords: 552,
      subtopics: [
        {
          heading: `5.1 Options objects and names worth exporting`,
          level: `intermediate`
        },
        {
          heading: `5.2 Retiring a function without a shock`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `6. Testing and releasing declarations`,
      level: `advanced`,
      estimatedWords: 611,
      subtopics: [
        {
          heading: `6.1 Comparing the declaration with the module`,
          level: `advanced`
        },
        {
          heading: `6.2 What goes into the published package`,
          level: `intermediate`
        }
      ]
    }
  ],
  miniProjectTitle: `Types for a small JavaScript package`,
  exerciseCount: 3,
  interviewCount: 4
};
