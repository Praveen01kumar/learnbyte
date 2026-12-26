import { ILessonOutline } from '../../ts-lesson/ts-lesson-outline.interface';

export const lessonPart: ILessonOutline = {
  slug: `declaring-ambient-modules`,
  course: `TypeScript`,
  module: `Namespaces`,
  order: 47,
  title: `Declaring Ambient Modules in TypeScript: Untyped Packages, Wildcards and Augmentation`,
  subtitle: `Give types to modules that have none, describe imports of images and virtual files with wildcards, and extend the types of packages you did not write.`,
  introduction: [
    `An ambient module declaration in TypeScript describes a module by its name instead of by its file. You need one the day you install a small package that ships plain JavaScript, or import a logo in a file that a bundler handles, or read a value that a framework puts on every request. The program would run. The compiler stops you, because it cannot find out what the import contains.`,
    `The syntax is one line: declare module, a name in quotes, and a block with the exports. What makes the topic tricky is that the same words mean two different things. In one kind of file they create a module out of nothing. In another they add to a module that already exists. Choose the wrong kind and you get an error that seems to have no relation to what you typed, or no error at all and missing types.`,
    `This lesson separates the two. You will describe an untyped package, handle whole families of imports with a wildcard, extend existing types safely, and learn which of these tools to reach for first.`
  ],
  summary: [
    `declare module with a name describes a module without a file, for untyped packages and virtual modules.`,
    `In a file with a top-level import or export, the same statement extends an existing module.`,
    `The shorthand form makes everything any and should be temporary.`,
    `One asterisk in the name covers a family of imports. Exact names win, then the longest prefix.`,
    `Augmentation adds members to interfaces and never produces code.`,
    `A hand-written description hides the types a package may bring later, so check it after updates.`
  ],
  metaTitle: `TypeScript declare module: Ambient Modules Explained`,
  metaDescription: `Learn to declare ambient modules in TypeScript: type untyped npm packages, use wildcard modules for assets, and add members with module augmentation.`,
  keywords: [
    `typescript declare module`,
    `ambient modules`,
    `module augmentation`,
    `wildcard module declaration`,
    `untyped npm package`,
    `ts7016`,
    `ts2307`,
    `extend third party types`
  ],
  level: `advanced`,
  readTime: 36,
  updated: `2026-12-25`,
  versions: `TypeScript 5.0.4 (strict) · verified on Node.js 20.20.1`,
  prerequisites: [
    `The declare keyword and .d.ts files for global names.`,
    `Named and default exports, and how tsc finds a module.`,
    `Interface merging: two interfaces with one name become one.`
  ],
  commonMistakes: [
    `Writing an import at the top of a .d.ts that should create a module.`,
    `Leaving out the import in a .d.ts that should extend one, and replacing the package's types by accident.`,
    `Stopping at the shorthand form and working with any from then on.`,
    `Declaring what the readme promises and not what the code does.`,
    `Keeping a home-made description after the package has brought its own types.`,
    `Adding a method by augmentation without implementing it.`,
    `Expecting a wildcard to notice a missing file.`
  ],
  bestPractices: [
    `Look for official or @types declarations before you write any.`,
    `Keep one file per package and note the version you described.`,
    `Declare few functions, and declare them precisely, with undefined where it can occur.`,
    `Put imports that a declaration needs inside the module block.`,
    `Keep an augmentation next to the code that gives it meaning.`,
    `Make added members optional when somebody else creates the objects.`,
    `Cover hand-written declarations with a small runtime test.`
  ],
  faq: [
    {
      question: `Where do I put the files with declare module?`,
      answer: `In a folder such as types that is covered by include in tsconfig.json, one file per package. The name of the file has no effect, but naming it after the package helps everyone who searches.`
    },
    {
      question: `Can I give my declaration back to the community?`,
      answer: `Yes. DefinitelyTyped accepts contributions, and many maintainers accept a pull request with types for their own package. Both are better than a private file, because updates and types then come from the same place or at least from many eyes.`
    },
    {
      question: `Do I still need a wildcard for JSON files?`,
      answer: `No. Set resolveJsonModule to true and the compiler reads the file and derives an exact type from its content. A wildcard would replace that with something less precise.`
    }
  ],
  furtherReading: [
    {
      label: `TypeScript Handbook: Modules reference, ambient modules`,
      url: `https://www.typescriptlang.org/docs/handbook/modules/reference.html`
    },
    {
      label: `TypeScript Handbook: Declaration merging, module augmentation`,
      url: `https://www.typescriptlang.org/docs/handbook/declaration-merging.html`
    },
    {
      label: `TypeScript Handbook: Declaration file templates`,
      url: `https://www.typescriptlang.org/docs/handbook/declaration-files/templates/module-d-ts.html`
    },
    {
      label: `DefinitelyTyped repository`,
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
      label: `Merging Namespaces`,
      path: `/typescript/v1/namespaces/mergingNamespaces`,
      lessonId: `merging-namespaces`
    }
  ],
  previous: {
    label: `Nested Namespaces`,
    path: `/typescript/v1/namespaces/nestedNamespaces`,
    lessonId: `nested-namespaces`
  },
  next: {
    label: `Merging Namespaces`,
    path: `/typescript/v1/namespaces/mergingNamespaces`,
    lessonId: `merging-namespaces`
  },
  topics: [
    {
      heading: `1. A module described by its name`,
      level: `beginner`,
      estimatedWords: 535,
      subtopics: [
        {
          heading: `1.1 The one-line version and its price`,
          level: `beginner`
        },
        {
          heading: `1.2 Packages that export a single function`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `2. Writing a declaration worth trusting`,
      level: `intermediate`,
      estimatedWords: 520,
      subtopics: [
        {
          heading: `2.1 Imports belong inside the block`,
          level: `intermediate`
        },
        {
          heading: `2.2 Your description can hide better types`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `3. Wildcard modules`,
      level: `intermediate`,
      estimatedWords: 443,
      subtopics: [
        {
          heading: `3.1 Typing data files with a pattern`,
          level: `intermediate`
        },
        {
          heading: `3.2 Patterns, prefixes and which one wins`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `4. Module augmentation: adding to types that exist`,
      level: `advanced`,
      estimatedWords: 645,
      subtopics: [
        {
          heading: `4.1 Extending a package you installed`,
          level: `advanced`
        },
        {
          heading: `4.2 New behaviour needs new code`,
          level: `advanced`
        },
        {
          heading: `4.3 When the name of the module does not match`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `5. Designing for extension and choosing the right tool`,
      level: `advanced`,
      estimatedWords: 513,
      subtopics: [
        {
          heading: `5.1 Which kind of declaration do you need`,
          level: `intermediate`
        },
        {
          heading: `5.2 Testing a declaration against the real package`,
          level: `advanced`
        }
      ]
    }
  ],
  miniProjectTitle: `A greenhouse monitor with three kinds of foreign modules`,
  exerciseCount: 3,
  interviewCount: 4
};
