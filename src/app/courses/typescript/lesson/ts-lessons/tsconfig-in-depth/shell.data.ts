import { ILessonOutline } from '../../ts-lesson/ts-lesson-outline.interface';

export const lessonPart: ILessonOutline = {
  slug: `tsconfig-in-depth`,
  course: `TypeScript`,
  module: `Tooling and Configuration`,
  order: 130,
  title: `tsconfig.json in Depth: File Selection, Strict Flags and Project References`,
  subtitle: `Learn how the compiler reads its configuration, so that you can explain every line of yours and fix a build by reasoning instead of by copying.`,
  introduction: [
    `Most tsconfig.json files are inherited. Somebody copied one from a blog post, a second person added three options to silence an error, and now nobody dares to touch it. It works until the day a test file ends up in the published package, or a deleted output folder refuses to come back, or the editor and the build disagree about what is an error.`,
    `This lesson looks at tsconfig in depth. You already know from the setup lesson what target, outDir and strict are for. Here the questions are about mechanics: which files does the compiler really load, what happens when two configs are merged, which options depend on each other, and what does tsc -b do that plain tsc does not.`,
    `Every statement about the compiler below was tried on TypeScript 5.0.4, the version this site uses. Many of the code samples are tiny models of what tsc does. Ten lines that reproduce a rule tend to stick better than a paragraph that states it.`
  ],
  summary: [
    `Root files come from files and include. Imports and type packages add the rest, and exclude has no say in that.`,
    `extends replaces option by option, never joins lists, and resolves paths where they were written.`,
    `target, lib and module together describe the runtime. The compiler believes whatever you tell it.`,
    `strict bundles eight flags in 5.0. Single flags override the bundle, and several useful checks live outside of it.`,
    `Emitting is separate from checking, which is why bundlers and tsc can share the work.`,
    `Project references let each part of a repository be built on its own, and declarations are the border at which changes stop.`
  ],
  metaTitle: `tsconfig.json in Depth: Options, Strict Flags, tsc -b`,
  metaDescription: `Understand tsconfig.json in depth: how files are selected, how extends merges, target and lib, every strict flag, emit options and project references.`,
  keywords: [
    `tsconfig in depth`,
    `tsconfig.json options`,
    `tsconfig extends`,
    `tsconfig include exclude`,
    `strict flags typescript`,
    `project references`,
    `tsc -b`,
    `incremental build`
  ],
  level: `advanced`,
  readTime: 40,
  updated: `2026-12-26`,
  versions: `TypeScript 5.0.4 (strict) · verified on Node.js 20.20.1 · Array form of extends and moduleResolution bundler need TypeScript 5.0+`,
  prerequisites: [
    `You have compiled a project with tsc and a tsconfig.json (see the lesson on setup and the tsc compiler).`,
    `You know the difference between ES modules and CommonJS.`,
    `You can read a compiler error with its TS number.`
  ],
  commonMistakes: [
    `Treating exclude as a ban. It is a filter for include, and an import walks right past it.`,
    `Putting outDir, include or rootDir into a shared base config. The paths then point into the folder of the base.`,
    `Overriding lib or types with one new entry and losing all the inherited ones.`,
    `Running plain tsc on a solution config in CI, which checks nothing and reports success.`,
    `Deleting dist while a .tsbuildinfo survives next to the config, then searching for the reason why tsc writes nothing.`,
    `Leaving the DOM types in a Node or worker project, so that document compiles and crashes.`,
    `Copying a config with forty options without knowing what half of them do. Defaults have been chosen with care.`
  ],
  bestPractices: [
    `Keep rules in the base config and locations in the project config.`,
    `Set types explicitly, so that installing a package cannot add global names behind your back.`,
    `Describe the real runtime with target, lib and module, and change them when the runtime changes.`,
    `Start with strict and add noUncheckedIndexedAccess, noImplicitReturns, noFallthroughCasesInSwitch and noImplicitOverride in new projects.`,
    `Write a short comment next to every option that deviates from the usual, with the reason.`,
    `Use tsc --showConfig, --explainFiles and tsc -b --verbose before you guess.`,
    `Let tsc -b --clean remove build output instead of deleting folders by hand.`
  ],
  faq: [
    {
      question: `Do I need project references for a small application?`,
      answer: `No. One config, perhaps with a second one for the build, is enough for most applications. References become interesting when several packages live in one repository, when the frontend and the server share types, or when a full check takes so long that people stop running it.`
    },
    {
      question: `Can I write comments in tsconfig.json?`,
      answer: `Yes. tsc reads it as JSON with comments and tolerates trailing commas. Other tools that parse the file with JSON.parse will fail on them, so check your build scripts before you add the first one.`
    },
    {
      question: `What happens when I misspell an option?`,
      answer: `You get TS5025 with a suggestion, for example "Did you mean 'strict'?". This is true for names inside compilerOptions. A wrong value is reported as well, with the list of the allowed ones.`
    }
  ],
  furtherReading: [
    {
      label: `TSConfig reference`,
      url: `https://www.typescriptlang.org/tsconfig`
    },
    {
      label: `What is a tsconfig.json`,
      url: `https://www.typescriptlang.org/docs/handbook/tsconfig-json.html`
    },
    {
      label: `Project references`,
      url: `https://www.typescriptlang.org/docs/handbook/project-references.html`
    },
    {
      label: `tsc CLI options`,
      url: `https://www.typescriptlang.org/docs/handbook/compiler-options.html`
    },
    {
      label: `TypeScript wiki: Performance`,
      url: `https://github.com/microsoft/TypeScript/wiki/Performance`
    }
  ],
  related: [
    {
      label: `Setup and the tsc compiler`,
      path: `/typescript/v1/fundamentals/setup-and-tsc`,
      lessonId: `setup-and-tsc`
    },
    {
      label: `Writing and publishing .d.ts files`,
      path: `/typescript/v1/tooling/declarationFiles`,
      lessonId: `declaration-files`
    },
    {
      label: `Migrating JavaScript to TypeScript`,
      path: `/typescript/v1/tooling/migratingToTypescript`,
      lessonId: `migrating-to-typescript`
    },
    {
      label: `strictNullChecks on Type`,
      path: `/typescript/v1/advance/strictnullchecksOnType`,
      lessonId: `strictnullchecks-on-type`
    }
  ],
  previous: {
    label: `Error handling patterns`,
    path: `/typescript/v1/asyncAndErrors/errorHandlingPatterns`,
    lessonId: `error-handling-patterns`
  },
  next: {
    label: `Writing and publishing .d.ts files`,
    path: `/typescript/v1/tooling/declarationFiles`,
    lessonId: `declaration-files`
  },
  topics: [
    {
      heading: `1. Which files the compiler loads`,
      level: `beginner`,
      estimatedWords: 687,
      subtopics: [
        {
          heading: `1.1 Why exclude does not keep a file out`,
          level: `beginner`
        },
        {
          heading: `1.2 Type packages that arrive uninvited`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `2. Merging configs with extends`,
      level: `intermediate`,
      estimatedWords: 549,
      subtopics: [
        {
          heading: `2.1 Paths belong to the file that wrote them`,
          level: `intermediate`
        },
        {
          heading: `2.2 One folder, several configs`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `3. Describing the runtime: target, lib and module`,
      level: `intermediate`,
      estimatedWords: 620,
      subtopics: [
        {
          heading: `3.1 What a low target costs`,
          level: `intermediate`
        },
        {
          heading: `3.2 Pairs of module and moduleResolution`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `4. Every strict flag and the extras worth adding`,
      level: `intermediate`,
      estimatedWords: 584,
      subtopics: [
        {
          heading: `4.1 Checks for the paths a function can take`,
          level: `intermediate`
        },
        {
          heading: `4.2 Naming what you override and what you guess`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `5. Controlling what is written to disk`,
      level: `advanced`,
      estimatedWords: 554,
      subtopics: [
        {
          heading: `5.1 Checking and writing as separate jobs`,
          level: `intermediate`
        },
        {
          heading: `5.2 Reading a source map by hand`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `6. Project references and tsc -b`,
      level: `advanced`,
      estimatedWords: 915,
      subtopics: [
        {
          heading: `6.1 A change that stops at the declaration`,
          level: `advanced`
        },
        {
          heading: `6.2 The tsbuildinfo file and builds that write nothing`,
          level: `advanced`
        },
        {
          heading: `6.3 Finding out why a check is slow`,
          level: `advanced`
        }
      ]
    }
  ],
  miniProjectTitle: `A checker for tsconfig files`,
  exerciseCount: 3,
  interviewCount: 4
};
