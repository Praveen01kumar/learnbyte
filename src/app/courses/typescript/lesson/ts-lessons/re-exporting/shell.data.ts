import { ILessonOutline } from '../../ts-lesson/ts-lesson-outline.interface';

export const lessonPart: ILessonOutline = {
  slug: `re-exporting`,
  course: `TypeScript`,
  module: `Modules`,
  order: 44,
  title: `Re-Exporting in TypeScript: Barrels, export * and Their Hidden Costs`,
  subtitle: `Pass exports through a file, build a clean entry point for a folder, resolve star conflicts, forward types correctly, and know what a barrel costs at load time.`,
  introduction: [
    `A re-export in TypeScript passes something along that another file has exported. The file in the middle does not use it, it only says: you can get this from me. That is the tool behind every tidy folder with an index.ts, and behind the short import path you use when you install a package.`,
    `The benefit is real. Callers write one path, and you can move the files behind it without breaking anyone. The costs are real too, and they show up late. Two star exports carry the same name and one disappears. A type is forwarded as if it were a value and the bundler fails. A test that needs one small function loads two hundred files, since they all sit behind the same index.`,
    `You will learn all forms of the statement first, then how to use them to give a folder a public face, and at the end how to measure and limit what a barrel drags in.`
  ],
  summary: [
    `A re-export links another module's export to your own table and creates no local name.`,
    `Barrels give a folder a public side, and that boundary is worth more than the short path.`,
    `Star exports carry all names except the default, and new exports become public automatically.`,
    `Conflicting stars are TS2308. An explicit or local export takes precedence.`,
    `Types need the word type under isolatedModules, and export type * covers whole modules since 5.0.`,
    `A barrel loads everything it mentions, so keep it small, avoid cycles through it, and consider several entry points.`
  ],
  metaTitle: `TypeScript Re-Export Guide: Barrel Files and export *`,
  metaDescription: `Learn TypeScript re-exports: export from, barrel files, export * conflicts and TS2308, export type forwarding, import cycles through barrels and load costs.`,
  keywords: [
    `typescript re-export`,
    `barrel file`,
    `export * from`,
    `export type`,
    `ts2308`,
    `tree shaking barrel`,
    `index.ts exports`,
    `circular barrel import`
  ],
  level: `intermediate`,
  readTime: 38,
  updated: `2026-12-25`,
  versions: `TypeScript 5.0.4 (strict) · verified on Node.js 20.20.1 · export type * needs 5.0+`,
  prerequisites: [
    `Named, default and type-only exports.`,
    `Knowing that a module runs once, when it is first loaded.`,
    `A rough idea of what a bundler does with unused code.`
  ],
  commonMistakes: [
    `Using a re-exported name in the same file without importing it.`,
    `Forgetting that a star skips the default export.`,
    `Letting two stars bring the same name, or hiding one behind a local declaration.`,
    `Forwarding interfaces without the word type in a project that is built by a single-file compiler.`,
    `Importing through the barrel from inside the folder and creating a cycle.`,
    `Building one global barrel for the whole application.`,
    `Marking a package as free of side effects when it is not.`
  ],
  bestPractices: [
    `List names explicitly in barrels that form a public interface, and keep stars for internal use.`,
    `Use the word type for every forwarded type.`,
    `Import neighbours directly inside a folder, and use the barrel only from outside.`,
    `Offer heavy parts through a loader function or a separate entry point.`,
    `Rename at the boundary when an internal name is not good enough for the public.`,
    `Prefer export * as name when modules of equal rank share export names.`,
    `Look at the start time of your tests now and then. It is the cheapest detector for oversized barrels.`
  ],
  faq: [
    {
      question: `Should every folder have an index.ts?`,
      answer: `No. Give one to folders that form a unit with a public side, such as a feature or a package. For folders that merely group files, direct imports are clearer and load less.`
    },
    {
      question: `Does export * include the default export?`,
      answer: `No. The default has to be forwarded in a separate statement, usually as export { default as Something } from the path.`
    },
    {
      question: `Can I re-export from an npm package?`,
      answer: `Yes, the syntax is the same with a package name as the path. It makes sense when you want one place that decides which parts of a library your project uses. A small wrapper function is often better, because it also hides the library's types.`
    }
  ],
  furtherReading: [
    {
      label: `TypeScript Handbook: Modules reference`,
      url: `https://www.typescriptlang.org/docs/handbook/modules/reference.html`
    },
    {
      label: `TypeScript 5.0 release notes: export type *`,
      url: `https://www.typescriptlang.org/docs/handbook/release-notes/typescript-5-0.html`
    },
    {
      label: `MDN: export, re-exporting`,
      url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/export`
    },
    {
      label: `Node.js: Package entry points`,
      url: `https://nodejs.org/docs/latest-v20.x/api/packages.html`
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
      label: `Namespace Imports`,
      path: `/typescript/v1/modules/namespaceImports`,
      lessonId: `namespace-imports`
    },
    {
      label: `Modules`,
      path: `/typescript/v1/modules`,
      lessonId: `modules`
    }
  ],
  previous: {
    label: `Namespace Imports`,
    path: `/typescript/v1/modules/namespaceImports`,
    lessonId: `namespace-imports`
  },
  next: {
    label: `Namespaces`,
    path: `/typescript/v1/namespaces`,
    lessonId: `namespaces`
  },
  topics: [
    {
      heading: `1. Passing exports through a file`,
      level: `beginner`,
      estimatedWords: 435,
      subtopics: [
        {
          heading: `1.1 Turning a default into a named export`,
          level: `beginner`
        },
        {
          heading: `1.2 Wrapping instead of forwarding`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `2. Barrel files: one door for a folder`,
      level: `beginner`,
      estimatedWords: 435,
      subtopics: [
        {
          heading: `2.1 Folder imports need the file name`,
          level: `beginner`
        },
        {
          heading: `2.2 Moving files behind the barrel`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `3. Star exports and what they carry`,
      level: `intermediate`,
      estimatedWords: 416,
      subtopics: [
        {
          heading: `3.1 The default is left behind`,
          level: `intermediate`
        },
        {
          heading: `3.2 Grouping a module under a name`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `4. When two stars carry the same name`,
      level: `intermediate`,
      estimatedWords: 450,
      subtopics: [
        {
          heading: `4.1 A local declaration wins quietly`,
          level: `intermediate`
        },
        {
          heading: `4.2 What the engine does with an ambiguous name`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `5. Forwarding types`,
      level: `intermediate`,
      estimatedWords: 439,
      subtopics: [
        {
          heading: `5.1 Star exports for types only`,
          level: `intermediate`
        },
        {
          heading: `5.2 Hiding implementation types behind a barrel`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `6. What a barrel costs`,
      level: `advanced`,
      estimatedWords: 523,
      subtopics: [
        {
          heading: `6.1 Cycles through your own barrel`,
          level: `advanced`
        },
        {
          heading: `6.2 Several entry points in place of one barrel`,
          level: `advanced`
        }
      ]
    }
  ],
  miniProjectTitle: `A public entry for a booking module`,
  exerciseCount: 3,
  interviewCount: 4
};
