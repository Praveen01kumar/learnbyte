import { ILessonOutline } from '../../ts-lesson/ts-lesson-outline.interface';

export const lessonPart: ILessonOutline = {
  slug: `modules`,
  course: `TypeScript`,
  module: `Modules`,
  order: 40,
  title: `TypeScript Modules: Files, Formats and How tsc Resolves Imports`,
  subtitle: `Learn what turns a file into a module, how ES modules and CommonJS differ, how the compiler finds what you import, and why two files that import each other can crash.`,
  introduction: [
    `TypeScript modules solve a problem you meet on the day your project gets its second file. Two files both declare a variable called total, and the compiler says you may not declare it twice. Or the opposite happens: you wrote a function next door, and the compiler claims it has never heard of it. Both messages have the same cause, and it is not the variable or the function. It is whether each file is a module.`,
    `A module is a file with its own private scope that says out loud what it offers and what it needs. That is the whole idea, and it takes ten minutes to learn. The part that costs people afternoons sits around it: JavaScript has two module systems, Node picks one per file, and the compiler has to predict that pick, find the file behind each import, and write output the runtime accepts.`,
    `This lesson covers that ground in order. You start with one file and its scope, split a program into several, then look at ES modules and CommonJS, resolution, emitted code, and finally what happens when two modules import each other. The syntax of exports and imports in all its forms has its own lesson, so here you only need export in front of a declaration and import with braces.`
  ],
  summary: [
    `A file with a top-level import or export is a module with its own scope. Without one, and without force, it is a script that shares the global scope.`,
    `Each module runs once, after its imports, and all importers share the same instance.`,
    `ES modules and CommonJS both start from the same TypeScript syntax. The module option, the extension and package.json decide what comes out.`,
    `tsc resolves imports to find types and never rewrites the path, which is why you write .js and why aliases fail in node.`,
    `CommonJS output reads imported names from the required object, so bindings stay live.`,
    `Cycles type-check without complaint and break at runtime when a module reads the other during loading.`
  ],
  metaTitle: `TypeScript Modules Explained: ESM, CommonJS, Resolution`,
  metaDescription: `Understand TypeScript modules from the ground up: module vs script files, ES modules vs CommonJS, how tsc resolves and emits imports, and import cycles.`,
  keywords: [
    `typescript modules`,
    `module vs script`,
    `es modules vs commonjs`,
    `module resolution`,
    `nodenext`,
    `moduleDetection`,
    `side effect import`,
    `circular imports`
  ],
  level: `beginner`,
  readTime: 35,
  updated: `2026-12-25`,
  versions: `TypeScript 5.0.4 (strict) · verified on Node.js 20.20.1 · moduleDetection needs 4.7+`,
  prerequisites: [
    `JavaScript functions, objects and const/let scope.`,
    `Being able to run tsc and then node on the result.`,
    `A first look at tsconfig.json. You do not need to know its module options yet.`
  ],
  commonMistakes: [
    `Leaving practice files without any import or export, so that they share one global scope and clash.`,
    `Dropping the .js extension in relative imports in a project that node runs directly.`,
    `Relying on paths aliases without anything that resolves them at runtime.`,
    `Mixing up the format of a file: ES module syntax in the source, CommonJS in the output, and require or __dirname in the wrong one.`,
    `Importing from the entry file and closing a loop.`,
    `Expecting a type import to run the setup code of the file it comes from.`,
    `Keeping mutable state at the top of a module and forgetting that every importer shares it.`
  ],
  bestPractices: [
    `Set moduleDetection to force, or add export {} to files that export nothing.`,
    `Use module NodeNext for code that node runs, and bundler resolution only when a bundler does the loading.`,
    `Decide on "type": "module" in package.json on the first day.`,
    `Let dependencies point one way: entry file on top, pure helper modules at the bottom.`,
    `Export as little as possible. Private names stay free to change.`,
    `Collect side-effect imports in the entry file, where a reader will look for them.`,
    `When an import cannot be found, run tsc with traceResolution before changing options at random.`
  ],
  faq: [
    {
      question: `Should a new Node project use ES modules or CommonJS?`,
      answer: `ES modules, with "type": "module" in package.json and module set to NodeNext. It is the standard of the language, it works in browsers too, and top-level await is available. Stay with CommonJS when a framework expects it or when an existing codebase would need a conversion that nobody has time for.`
    },
    {
      question: `Do I need a bundler to use modules?`,
      answer: `Not on the server. Node loads modules directly. In the browser, native modules work as well, but every file is a request and package names do not resolve on their own, so most front-end projects use one.`
    },
    {
      question: `Why does tsc not warn me about circular imports?`,
      answer: `Because many cycles are harmless, and the checker does not analyse the order in which code runs. Lint rules can report cycles if you want a hard ban, for example the no-cycle rule of the ESLint import plugin.`
    }
  ],
  furtherReading: [
    {
      label: `TypeScript Handbook: Modules`,
      url: `https://www.typescriptlang.org/docs/handbook/2/modules.html`
    },
    {
      label: `TSConfig reference: moduleResolution`,
      url: `https://www.typescriptlang.org/tsconfig#moduleResolution`
    },
    {
      label: `TSConfig reference: moduleDetection`,
      url: `https://www.typescriptlang.org/tsconfig#moduleDetection`
    },
    {
      label: `Node.js: Packages and the exports field`,
      url: `https://nodejs.org/docs/latest-v20.x/api/packages.html`
    },
    {
      label: `MDN: JavaScript modules`,
      url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules`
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
      label: `Namespaces`,
      path: `/typescript/v1/namespaces`,
      lessonId: `namespaces`
    }
  ],
  previous: {
    label: `Reverse mapping`,
    path: `/typescript/v1/enums/reverseMapping`,
    lessonId: `reverse-mapping`
  },
  next: {
    label: `Exporting/Importing`,
    path: `/typescript/v1/modules/exportAndImport`,
    lessonId: `export-and-import`
  },
  topics: [
    {
      heading: `1. Module or script: what a file is`,
      level: `beginner`,
      estimatedWords: 546,
      subtopics: [
        {
          heading: `1.1 Turning a file into a module on purpose`,
          level: `beginner`
        },
        {
          heading: `1.2 What stays private in a module`,
          level: `beginner`
        }
      ]
    },
    {
      heading: `2. Splitting a program into modules`,
      level: `beginner`,
      estimatedWords: 574,
      subtopics: [
        {
          heading: `2.1 Side-effect imports`,
          level: `beginner`
        },
        {
          heading: `2.2 When and how often a module runs`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `3. ES modules and CommonJS`,
      level: `intermediate`,
      estimatedWords: 628,
      subtopics: [
        {
          heading: `3.1 How Node and tsc pick the format of a file`,
          level: `intermediate`
        },
        {
          heading: `3.2 Crossing from one format to the other`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `4. How tsc finds the file behind an import`,
      level: `intermediate`,
      estimatedWords: 694,
      subtopics: [
        {
          heading: `4.1 Why you write .js in a .ts file`,
          level: `beginner`
        },
        {
          heading: `4.2 Path aliases do not exist at runtime`,
          level: `intermediate`
        },
        {
          heading: `4.3 Packages decide what you may import`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `5. What the compiler writes for each format`,
      level: `intermediate`,
      estimatedWords: 495,
      subtopics: [
        {
          heading: `5.1 The output stays live`,
          level: `intermediate`
        },
        {
          heading: `5.2 Imports that disappear from the output`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `6. Circular imports`,
      level: `advanced`,
      estimatedWords: 488,
      subtopics: [
        {
          heading: `6.1 Cycles that work, for now`,
          level: `intermediate`
        },
        {
          heading: `6.2 Breaking a cycle by moving or passing`,
          level: `advanced`
        }
      ]
    }
  ],
  miniProjectTitle: `A small parcel depot in four modules`,
  exerciseCount: 3,
  interviewCount: 4
};
