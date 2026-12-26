import { ILessonOutline } from '../../ts-lesson/ts-lesson-outline.interface';

export const lessonPart: ILessonOutline = {
  slug: `default-exports`,
  course: `TypeScript`,
  module: `Modules`,
  order: 42,
  title: `Default Exports in TypeScript: Syntax, Interop and When to Avoid Them`,
  subtitle: `Understand what export default really creates, why the importer picks the name, how CommonJS packages complicate it, and how to choose between default and named exports.`,
  introduction: [
    `A default export in TypeScript is the one thing a module hands over when you ask for it without naming anything. You have seen it a hundred times: a component per file, a configuration object, an import line without braces. It reads well, and for a file that contains exactly one idea it feels natural.`,
    `It is also the source of a surprising share of import errors. Somebody adds braces that should not be there. Somebody leaves them out. A package that worked in one project has no default export in the next, with the same version and the same import line. And six months later the same class is called four different things in four files.`,
    `All of that follows from one fact, which this lesson starts with and returns to: the default is an ordinary export whose name happens to be default. Once you see it that way, the syntax, the interop flags and the arguments for and against it fall into place.`
  ],
  summary: [
    `A default export is an export with the name default. The importer picks the local name, and the compiler does not judge it.`,
    `Functions, classes, interfaces and expressions can follow export default. const, enum and type cannot.`,
    `export default with a variable stores a snapshot. An export list with as default stays linked to the variable.`,
    `CommonJS packages have no default of their own, so esModuleInterop decides what a default import means.`,
    `In plain node, a compiled package with __esModule may need .default twice, and NodeNext typing shows you that.`,
    `Named exports are the safer everyday choice, with defaults for files that a tool loads by convention.`
  ],
  metaTitle: `TypeScript Default Exports: Syntax, Interop, Trade-offs`,
  metaDescription: `How default exports work in TypeScript: valid syntax, importing under any name, esModuleInterop, the double default in Node, and default vs named exports.`,
  keywords: [
    `typescript default export`,
    `export default`,
    `default vs named export`,
    `esModuleInterop`,
    `import default as`,
    `export equals`,
    `allowSyntheticDefaultImports`
  ],
  level: `beginner`,
  readTime: 30,
  updated: `2026-12-25`,
  versions: `TypeScript 5.0.4 (strict) · verified on Node.js 20.20.1 · satisfies needs 4.9+`,
  prerequisites: [
    `Named exports and imports, including renaming with as.`,
    `The difference between ES modules and CommonJS.`,
    `Classes and function expressions in JavaScript.`
  ],
  commonMistakes: [
    `Putting braces around a default import, or leaving them away for a named one.`,
    `Writing export default const. Declare the constant first, then export it.`,
    `Exporting a changing variable with export default and expecting importers to see updates.`,
    `Importing the same default under different names across the project.`,
    `Running code compiled for a bundler in plain node and tripping over a default inside a default.`,
    `Enabling allowSyntheticDefaultImports without esModuleInterop for code that tsc emits as CommonJS.`,
    `Exporting anonymous functions as default and reading default all over the stack trace.`
  ],
  bestPractices: [
    `Use named exports unless a tool or a clear one-thing-per-file convention asks for a default.`,
    `Give default-exported functions and classes a name, and import them under that name.`,
    `Name the file after its default export.`,
    `Check exported configuration objects with satisfies in the file where they are written.`,
    `Turn on esModuleInterop in every CommonJS project.`,
    `Export types by name, also when the file has a default.`,
    `When migrating, offer both entries for a while and remove the default at the end.`
  ],
  faq: [
    {
      question: `Can a file have two default exports?`,
      answer: `No. The compiler reports it, usually as TS2528. If two things seem equally important, export both by name.`
    },
    {
      question: `Why does my default import show as undefined at runtime?`,
      answer: `Usually the checker and the emitted code disagree about interop. Check whether allowSyntheticDefaultImports is set without esModuleInterop, and whether the moduleResolution setting matches what really loads the file. Print the imported module as a whole once, and you see where the function lives.`
    },
    {
      question: `Are default exports slower or larger?`,
      answer: `No. For a single function or class there is no difference in size or speed. A default object that bundles many functions can keep unused code in a browser build, since tools cannot always tell which properties are needed.`
    }
  ],
  furtherReading: [
    {
      label: `TypeScript Handbook: Modules`,
      url: `https://www.typescriptlang.org/docs/handbook/2/modules.html`
    },
    {
      label: `TSConfig reference: esModuleInterop`,
      url: `https://www.typescriptlang.org/tsconfig#esModuleInterop`
    },
    {
      label: `TSConfig reference: allowSyntheticDefaultImports`,
      url: `https://www.typescriptlang.org/tsconfig#allowSyntheticDefaultImports`
    },
    {
      label: `MDN: export default`,
      url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/export`
    },
    {
      label: `Node.js: Interoperability with CommonJS`,
      url: `https://nodejs.org/docs/latest-v20.x/api/esm.html`
    }
  ],
  related: [
    {
      label: `Exporting/Importing`,
      path: `/typescript/v1/modules/exportAndImport`,
      lessonId: `export-and-import`
    },
    {
      label: `Namespace Imports`,
      path: `/typescript/v1/modules/namespaceImports`,
      lessonId: `namespace-imports`
    },
    {
      label: `Re-Exporting`,
      path: `/typescript/v1/modules/reExporting`,
      lessonId: `re-exporting`
    },
    {
      label: `Modules`,
      path: `/typescript/v1/modules`,
      lessonId: `modules`
    }
  ],
  previous: {
    label: `Exporting/Importing`,
    path: `/typescript/v1/modules/exportAndImport`,
    lessonId: `export-and-import`
  },
  next: {
    label: `Namespace Imports`,
    path: `/typescript/v1/modules/namespaceImports`,
    lessonId: `namespace-imports`
  },
  topics: [
    {
      heading: `1. One main thing per file`,
      level: `beginner`,
      estimatedWords: 511,
      subtopics: [
        {
          heading: `1.1 What may follow export default`,
          level: `beginner`
        },
        {
          heading: `1.2 Default and named exports side by side`,
          level: `beginner`
        }
      ]
    },
    {
      heading: `2. The export that is named default`,
      level: `beginner`,
      estimatedWords: 480,
      subtopics: [
        {
          heading: `2.1 Exporting a type as default`,
          level: `intermediate`
        },
        {
          heading: `2.2 One name for a type and a value`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `3. What the importer actually receives`,
      level: `intermediate`,
      estimatedWords: 434,
      subtopics: [
        {
          heading: `3.1 Getting precise types for a default object`,
          level: `intermediate`
        },
        {
          heading: `3.2 Anonymous defaults lose their name`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `4. Default imports from CommonJS packages`,
      level: `intermediate`,
      estimatedWords: 570,
      subtopics: [
        {
          heading: `4.1 When the package says export =`,
          level: `intermediate`
        },
        {
          heading: `4.2 The double default in Node`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `5. Choosing between default and named`,
      level: `advanced`,
      estimatedWords: 475,
      subtopics: [
        {
          heading: `5.1 Default exports and lazy loading`,
          level: `intermediate`
        },
        {
          heading: `5.2 Moving from default to named without breaking callers`,
          level: `advanced`
        }
      ]
    }
  ],
  miniProjectTitle: `A workflow runner with one step per file`,
  exerciseCount: 3,
  interviewCount: 4
};
