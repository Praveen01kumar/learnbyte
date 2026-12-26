import { ILessonOutline } from '../../ts-lesson/ts-lesson-outline.interface';

export const lessonPart: ILessonOutline = {
  slug: `namespaces`,
  course: `TypeScript`,
  module: `Namespaces`,
  order: 45,
  title: `TypeScript Namespaces: Syntax, Compiled Output, Multi-File Setup and Migration`,
  subtitle: `Understand the named container TypeScript had before JavaScript got modules: how to write it, what it leaves behind, and how to move away from it.`,
  introduction: [
    `TypeScript namespaces show up in two situations. You open an older codebase and find dots everywhere, App.Billing.Invoice, with hardly an import in sight. Or you read the type declarations of a library, meet a line starting with declare namespace, and wonder whether you should be writing that too.`,
    `A namespace is a named container for related code. Put a few functions, constants and types inside, choose which of them are visible, and reach them through one name. It solved a real problem in 2012, when browsers loaded a pile of script tags into one shared global scope and JavaScript had no module system.`,
    `JavaScript has modules now, and they won. So you will learn the feature in full, from the first export to a multi-file build, and also the judgement that goes with it: which uses are still good, which are habits left over from another decade, and how to convert the second kind without breaking everybody's code.`
  ],
  summary: [
    `A namespace is a named block whose exported members are reached with a dot and whose other members stay hidden.`,
    `With values inside it compiles to an object filled by an immediately invoked function. With only types inside it leaves no trace.`,
    `import Name = Space.Member gives a member a short name and keeps both its value and its type meaning.`,
    `Script files can share one namespace. Reference comments and outFile then control what is included and in which order.`,
    `Modules beat namespaces for application code thanks to explicit dependencies, own scope per file and smaller bundles.`,
    `Declaration files and type-only companions are the uses that remain, and everything else can be migrated file by file.`
  ],
  metaTitle: `TypeScript Namespaces: Syntax, Output and Migration`,
  metaDescription: `Learn how TypeScript namespaces work: export visibility, import aliases, compiled output, reference and outFile builds, and how to migrate to ES modules.`,
  keywords: [
    `typescript namespaces`,
    `typescript namespace vs module`,
    `namespace import alias`,
    `internal modules`,
    `triple slash reference`,
    `outFile`,
    `namespace compiled output`,
    `migrate namespace to module`,
    `no-namespace rule`
  ],
  level: `intermediate`,
  readTime: 38,
  updated: `2026-12-25`,
  versions: `TypeScript 5.0.4 (strict) · verified on Node.js 20.20.1 · the module keyword form is legacy, prefer namespace (1.5+)`,
  prerequisites: [
    `Functions, objects and closures in JavaScript, including immediately invoked functions.`,
    `Basic interfaces and type annotations in TypeScript.`,
    `A first idea of import and export between files.`
  ],
  commonMistakes: [
    `Leaving out export and reading the resulting error as a problem with the types.`,
    `Expecting the whole construct to be erased. Any value inside makes it real code.`,
    `Using a namespace above its declaration, which compiles and then fails with a TypeError.`,
    `Adding an export to one file of a multi-file namespace, which removes that file from the shared scope.`,
    `Leaving out reference comments and trusting the order in which files are found.`,
    `Wrapping the complete content of a module in one exported namespace.`,
    `Copying an exported let out of the namespace and expecting it to stay up to date.`
  ],
  bestPractices: [
    `Reach for a module first, and for import * as when you want the dotted style.`,
    `Keep namespaces type-only wherever you still use them.`,
    `Write namespace, never the old module keyword with an identifier.`,
    `Export functions rather than mutable variables so that state has a single owner.`,
    `Use import aliases for classes and types with long paths, one alias per line at the top of the file.`,
    `Turn on isolatedModules if any tool in your build compiles files one at a time.`,
    `Convert old namespaces file by file, starting with those that depend on nothing else.`
  ],
  faq: [
    {
      question: `Are TypeScript namespaces deprecated?`,
      answer: `No. The feature is supported and declaration files depend on it. What is discouraged is the old spelling with the module keyword, and using namespaces to organise new application code where modules do the job better.`
    },
    {
      question: `Is a TypeScript namespace the same as a C# or PHP namespace?`,
      answer: `Only the name is alike. In those languages a namespace mostly affects how names are resolved. In TypeScript a namespace with values is an object that exists while the program runs, created by code.`
    },
    {
      question: `Can I use namespaces and modules in the same project?`,
      answer: `You can. A namespace inside a module is local to that file unless exported. Files without import or export share the global scope, and their namespaces are visible to the type checker everywhere, whether or not the script was loaded. Keep that second group as small as possible.`
    }
  ],
  furtherReading: [
    {
      label: `TypeScript Handbook: Namespaces`,
      url: `https://www.typescriptlang.org/docs/handbook/namespaces.html`
    },
    {
      label: `TypeScript Handbook: Namespaces and Modules`,
      url: `https://www.typescriptlang.org/docs/handbook/namespaces-and-modules.html`
    },
    {
      label: `TypeScript Handbook: Triple-Slash Directives`,
      url: `https://www.typescriptlang.org/docs/handbook/triple-slash-directives.html`
    },
    {
      label: `TSConfig reference: isolatedModules`,
      url: `https://www.typescriptlang.org/tsconfig#isolatedModules`
    },
    {
      label: `typescript-eslint: no-namespace`,
      url: `https://typescript-eslint.io/rules/no-namespace/`
    }
  ],
  related: [
    {
      label: `Nested Namespaces`,
      path: `/typescript/v1/namespaces/nestedNamespaces`,
      lessonId: `nested-namespaces`
    },
    {
      label: `Merging Namespaces`,
      path: `/typescript/v1/namespaces/mergingNamespaces`,
      lessonId: `merging-namespaces`
    },
    {
      label: `Modules`,
      path: `/typescript/v1/modules`,
      lessonId: `modules`
    },
    {
      label: `Exporting/Importing`,
      path: `/typescript/v1/modules/exportAndImport`,
      lessonId: `export-and-import`
    }
  ],
  previous: {
    label: `Re-Exporting`,
    path: `/typescript/v1/modules/reExporting`,
    lessonId: `re-exporting`
  },
  next: {
    label: `Nested Namespaces`,
    path: `/typescript/v1/namespaces/nestedNamespaces`,
    lessonId: `nested-namespaces`
  },
  topics: [
    {
      heading: `1. A named container for related code`,
      level: `beginner`,
      estimatedWords: 517,
      subtopics: [
        {
          heading: `1.1 Visible members and hidden ones`,
          level: `beginner`
        },
        {
          heading: `1.2 Types can live inside as well`,
          level: `beginner`
        }
      ]
    },
    {
      heading: `2. The JavaScript a namespace turns into`,
      level: `intermediate`,
      estimatedWords: 608,
      subtopics: [
        {
          heading: `2.1 Type-only namespaces leave nothing behind`,
          level: `intermediate`
        },
        {
          heading: `2.2 Exported variables are properties, not copies`,
          level: `intermediate`
        },
        {
          heading: `2.3 The wrapper runs in order`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `3. Import aliases for namespace members`,
      level: `intermediate`,
      estimatedWords: 480,
      subtopics: [
        {
          heading: `3.1 You cannot assign to an alias`,
          level: `intermediate`
        },
        {
          heading: `3.2 Exporting an alias to publish a short name`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `4. One namespace in several files`,
      level: `advanced`,
      estimatedWords: 546,
      subtopics: [
        {
          heading: `4.1 Script files share one scope`,
          level: `intermediate`
        },
        {
          heading: `4.2 Reference comments decide the order`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `5. Namespaces compared with ES modules`,
      level: `intermediate`,
      estimatedWords: 562,
      subtopics: [
        {
          heading: `5.1 The old module keyword`,
          level: `intermediate`
        },
        {
          heading: `5.2 One namespace per module is one layer too many`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `6. Where a namespace still earns its place`,
      level: `advanced`,
      estimatedWords: 532,
      subtopics: [
        {
          heading: `6.1 Describing a global library`,
          level: `advanced`
        },
        {
          heading: `6.2 Tools that compile one file at a time`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `7. Migrating from namespaces to modules`,
      level: `advanced`,
      estimatedWords: 482,
      subtopics: [
        {
          heading: `7.1 Pieces that shared state`,
          level: `advanced`
        },
        {
          heading: `7.2 Replacing a namespace with a plain object`,
          level: `intermediate`
        }
      ]
    }
  ],
  miniProjectTitle: `Ski resort lift board`,
  exerciseCount: 4,
  interviewCount: 4
};
