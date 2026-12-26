import { ILessonOutline } from '../../ts-lesson/ts-lesson-outline.interface';

export const lessonPart: ILessonOutline = {
  slug: `export-and-import`,
  course: `TypeScript`,
  module: `Modules`,
  order: 41,
  title: `Exporting and Importing in TypeScript: Names, Types and Lazy Loading`,
  subtitle: `Share values and types between files with named exports, rename them safely, keep type imports out of your output, and load code only when it is needed.`,
  introduction: [
    `Export and import look like the easy part of TypeScript. Put a word in front of a function, name it in another file, done. Then a build tool complains that a file does not export something you can see right there on line three, or a class you imported turns out not to exist at runtime, and the easy part gets interesting.`,
    `The reason is that TypeScript moves two kinds of things through the same syntax. Values survive into JavaScript. Types do not. An import line can carry either or both, and somebody has to decide what remains of it in the output. For years the compiler guessed on your behalf. Today you can say it yourself, and you should.`,
    `You will start with TypeScript named exports and imports, learn to rename on both sides, then separate types from values with import type and verbatimModuleSyntax. The final topic is import() as a function, which loads a module on demand and still gives you full types. Default exports, namespace imports and re-exports each have a lesson of their own.`
  ],
  summary: [
    `Named exports are a contract by name, so tools can complete, check and rename them.`,
    `The word as renames on either side. An import rename is local, an export rename changes what the outside sees.`,
    `import type and inline type modifiers separate what exists only for the checker from what runs.`,
    `verbatimModuleSyntax reduces the emit to one rule: marked with type means removed, everything else stays.`,
    `import() returns a promise for the module object and is fully typed when the path is a literal.`,
    `A record of loader functions gives you lazy loading and a checked list of names.`
  ],
  metaTitle: `TypeScript Export and Import: Named, Type-Only, Dynamic`,
  metaDescription: `Learn TypeScript export and import syntax: named exports, renaming with as, import type, verbatimModuleSyntax, isolatedModules and typed dynamic import().`,
  keywords: [
    `typescript export import`,
    `named exports`,
    `import type`,
    `type-only imports`,
    `verbatimModuleSyntax`,
    `isolatedModules`,
    `dynamic import typing`,
    `rename import`
  ],
  level: `beginner`,
  readTime: 33,
  updated: `2026-12-25`,
  versions: `TypeScript 5.0.4 (strict) · verified on Node.js 20.20.1 · inline type modifiers need 4.5+, verbatimModuleSyntax needs 5.0+`,
  prerequisites: [
    `Knowing that a file with import or export is a module with its own scope.`,
    `Interfaces, type aliases and function types at a basic level.`,
    `Promises and await, for the last topic.`
  ],
  commonMistakes: [
    `Renaming an import with a colon in place of the word as.`,
    `Importing by the internal name when the export list presents another one.`,
    `Using a class that came in through import type as a value.`,
    `Exporting a function and forgetting the types in its signature.`,
    `Building the path of a dynamic import from strings, which turns the result into any.`,
    `Leaving out await in front of import() and reading exports from the promise.`,
    `Writing an inline type import for types only under verbatimModuleSyntax and loading the module without need.`
  ],
  bestPractices: [
    `Prefer named exports with specific names, and avoid renaming the same import in many files.`,
    `Mark types with the word type in every import and export.`,
    `Switch on verbatimModuleSyntax in new ES module projects.`,
    `Keep isolatedModules on whenever a tool other than tsc produces the output.`,
    `Use export type for a class when outsiders should not construct it.`,
    `Load rarely used, heavy parts with import(), and list the possible paths as literals.`,
    `Remove unused imports automatically with the linter.`
  ],
  faq: [
    {
      question: `Should I put type imports in separate lines or inline?`,
      answer: `Both are fine, choose one and let a lint rule enforce it. The rule consistent-type-imports of typescript-eslint supports either style. Under verbatimModuleSyntax, prefer the separate form when a line contains only types, since the inline form leaves an empty import behind.`
    },
    {
      question: `Do I need curly braces around a single import?`,
      answer: `For a named export, yes. Braces mean that you are asking for an export by its name. Without them you ask for the module's default export, which is something else and may not exist.`
    },
    {
      question: `Can I import something only if a condition is true?`,
      answer: `Not with the import statement, which must stand at the top level. Use await import("./file.js") inside the if block. In an ES module you can do that at the top level as well.`
    }
  ],
  furtherReading: [
    {
      label: `TypeScript Handbook: Modules`,
      url: `https://www.typescriptlang.org/docs/handbook/2/modules.html`
    },
    {
      label: `TSConfig reference: verbatimModuleSyntax`,
      url: `https://www.typescriptlang.org/tsconfig#verbatimModuleSyntax`
    },
    {
      label: `TSConfig reference: isolatedModules`,
      url: `https://www.typescriptlang.org/tsconfig#isolatedModules`
    },
    {
      label: `MDN: export`,
      url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/export`
    },
    {
      label: `MDN: dynamic import()`,
      url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/import`
    }
  ],
  related: [
    {
      label: `Modules`,
      path: `/typescript/v1/modules`,
      lessonId: `modules`
    },
    {
      label: `Default Exports`,
      path: `/typescript/v1/modules/defaultExports`,
      lessonId: `default-exports`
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
    }
  ],
  previous: {
    label: `Modules`,
    path: `/typescript/v1/modules`,
    lessonId: `modules`
  },
  next: {
    label: `Default Exports`,
    path: `/typescript/v1/modules/defaultExports`,
    lessonId: `default-exports`
  },
  topics: [
    {
      heading: `1. Named exports: what a file offers`,
      level: `beginner`,
      estimatedWords: 534,
      subtopics: [
        {
          heading: `1.1 One export list at the end`,
          level: `beginner`
        },
        {
          heading: `1.2 Exporting interfaces and type aliases`,
          level: `beginner`
        }
      ]
    },
    {
      heading: `2. Named imports and renaming`,
      level: `beginner`,
      estimatedWords: 429,
      subtopics: [
        {
          heading: `2.1 Two modules, one name`,
          level: `beginner`
        },
        {
          heading: `2.2 Exporting under another name`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `3. Type-only imports with import type`,
      level: `intermediate`,
      estimatedWords: 501,
      subtopics: [
        {
          heading: `3.1 Marking single names inside the braces`,
          level: `intermediate`
        },
        {
          heading: `3.2 Exporting a type list with export type`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `4. verbatimModuleSyntax and isolatedModules`,
      level: `intermediate`,
      estimatedWords: 501,
      subtopics: [
        {
          heading: `4.1 What a one-file compiler cannot know`,
          level: `intermediate`
        },
        {
          heading: `4.2 An inline type can leave an empty import`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `5. Loading modules on demand with import()`,
      level: `advanced`,
      estimatedWords: 495,
      subtopics: [
        {
          heading: `5.1 Naming the type of a lazy module`,
          level: `advanced`
        },
        {
          heading: `5.2 When the path is not a literal`,
          level: `advanced`
        }
      ]
    }
  ],
  miniProjectTitle: `A report tool that loads its formatters late`,
  exerciseCount: 4,
  interviewCount: 4
};
