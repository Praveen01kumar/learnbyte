import { ILessonOutline } from '../../ts-lesson/ts-lesson-outline.interface';

export const lessonPart: ILessonOutline = {
  slug: `migrating-to-typescript`,
  course: `TypeScript`,
  module: `Tooling and Configuration`,
  order: 133,
  title: `Migrating JavaScript to TypeScript: A Step-by-Step Plan That Ships`,
  subtitle: `Move a working JavaScript project to TypeScript file by file, keep releasing while you do it, and end up with strict mode on instead of any everywhere.`,
  introduction: [
    `Migrating JavaScript to TypeScript rarely fails because of the types. It fails because somebody opens a branch called typescript-migration, works on it for six weeks, and then has to merge it with everything the rest of the team did meanwhile. The project was fine. The plan was not.`,
    `The compiler was built for a different way of working. A .js file and a .ts file can live side by side, import each other and end up in the same build. That means you can convert one file on Monday, release on Tuesday, and convert the next one when you happen to work on it anyway.`,
    `This lesson walks through such a migration in the order in which you would do it. First the compiler learns to read what you have. Then types arrive as comments, files get renamed, the module system is sorted out, and the any types you had to leave behind are paid back. At the end you turn on the strict flags one by one and make sure that nobody can turn them off again by accident.`
  ],
  summary: [
    `JavaScript and TypeScript files work together in one build, so a migration can be released at every step.`,
    `JSDoc gives JavaScript files real types and is a good station on the way, or even the destination.`,
    `After a rename, most errors come from missing parameter types, growing objects, optional arguments and null.`,
    `Source syntax and output module format are separate. Convert to import first and move to ES modules later, if at all.`,
    `any is a loan. Make it visible, keep it small, and count it.`,
    `Strictness arrives in stages, and a ratchet in CI keeps what you have gained.`
  ],
  metaTitle: `Migrating JavaScript to TypeScript: Step-by-Step Plan`,
  metaDescription: `Plan migrating JavaScript to TypeScript: allowJs and checkJs, JSDoc types, renaming order, CommonJS interop, taming any and strict flags in stages.`,
  keywords: [
    `migrating javascript to typescript`,
    `convert js to ts`,
    `allowjs checkjs`,
    `jsdoc types`,
    `commonjs interop typescript`,
    `esmoduleinterop`,
    `strict mode migration`,
    `remove any`
  ],
  level: `intermediate`,
  readTime: 42,
  updated: `2026-12-26`,
  versions: `TypeScript 5.0.4 (strict) · verified on Node.js 20.20.1 · The @satisfies and @overload tags in JSDoc need TypeScript 5.0+`,
  prerequisites: [
    `You can set up a project with tsc and tsconfig.json.`,
    `You know require and module.exports as well as import and export.`,
    `Interfaces, unions and optional properties.`
  ],
  commonMistakes: [
    `Doing everything on one long-lived branch, which grows apart from the main one with each day.`,
    `Changing behaviour while adding types, so that nobody knows what caused the bug.`,
    `Trusting JSDoc after the rename. In .ts files the types in comments are ignored.`,
    `Translating module.exports = fn into export default while JavaScript callers remain.`,
    `Silencing errors with assertions that hide exactly the problems you migrated for.`,
    `Leaving loose flags in the config after the last rename and calling the migration finished.`,
    `Forgetting outDir with allowJs and running into TS5055 on the first build.`
  ],
  bestPractices: [
    `Make the first step an empty one: allowJs, outDir, a green build and a release.`,
    `Commit renames separately, so that the history of each file is kept.`,
    `Put shared types into a .ts file early and use them from JavaScript with import("./types.js").`,
    `Set esModuleInterop before you write the first default import.`,
    `Mark debt with a searchable name and give each @ts-expect-error a reason.`,
    `Isolate untyped packages behind a small typed file.`,
    `Turn flags on one by one, guard the numbers in CI, and finish with strict: true and without allowJs.`
  ],
  faq: [
    {
      question: `How long does a migration take?`,
      answer: `It depends on size, tests and discipline, so measure instead of guessing. Convert three typical files, note the hours and multiply by the lines you have. Because every step can be released, you do not depend on the estimate being right.`
    },
    {
      question: `Should I use an automatic conversion tool?`,
      answer: `Such tools rename files and insert any wherever a type is missing. This can make sense for a very large project that wants to switch all at once, since you then work off the any types in a uniform setting. For small and medium projects, conversion by hand finds more bugs and leaves better types.`
    },
    {
      question: `Do I have to convert the tests as well?`,
      answer: `Do them late. Tests that remain JavaScript prove that your conversion did not change the behaviour. Convert them once the code they test is stable, because then their types check that your public types are pleasant to use.`
    }
  ],
  furtherReading: [
    {
      label: `Migrating from JavaScript`,
      url: `https://www.typescriptlang.org/docs/handbook/migrating-from-javascript.html`
    },
    {
      label: `Type checking JavaScript files`,
      url: `https://www.typescriptlang.org/docs/handbook/type-checking-javascript-files.html`
    },
    {
      label: `JSDoc reference`,
      url: `https://www.typescriptlang.org/docs/handbook/jsdoc-supported-types.html`
    },
    {
      label: `TSConfig reference: allowJs`,
      url: `https://www.typescriptlang.org/tsconfig#allowJs`
    },
    {
      label: `TSConfig reference: esModuleInterop`,
      url: `https://www.typescriptlang.org/tsconfig#esModuleInterop`
    }
  ],
  related: [
    {
      label: `strictNullChecks off Type`,
      path: `/typescript/v1/advance/strictnullchecksOffType`,
      lessonId: `strictnullchecks-off-type`
    },
    {
      label: `tsconfig in depth`,
      path: `/typescript/v1/tooling/tsconfigInDepth`,
      lessonId: `tsconfig-in-depth`
    },
    {
      label: `Declaring Ambient Modules`,
      path: `/typescript/v1/namespaces/declaringAmbientModules`,
      lessonId: `declaring-ambient-modules`
    },
    {
      label: `any, unknown, never and void`,
      path: `/typescript/v1/fundamentals/any-unknown-never-void`,
      lessonId: `any-unknown-never-void`
    }
  ],
  previous: {
    label: `Testing and linting typed code`,
    path: `/typescript/v1/tooling/testingAndLinting`,
    lessonId: `testing-and-linting`
  },
  next: {
    label: `DOM and event typing`,
    path: `/typescript/v1/typescriptInPractice/domAndEventTyping`,
    lessonId: `dom-and-event-typing`
  },
  topics: [
    {
      heading: `1. Let the compiler read what is already there`,
      level: `beginner`,
      estimatedWords: 597,
      subtopics: [
        {
          heading: `1.1 Which file goes first`,
          level: `beginner`
        },
        {
          heading: `1.2 Checking one JavaScript file at a time`,
          level: `beginner`
        }
      ]
    },
    {
      heading: `2. Adding types as comments first`,
      level: `intermediate`,
      estimatedWords: 536,
      subtopics: [
        {
          heading: `2.1 Shapes, imported types and generics`,
          level: `intermediate`
        },
        {
          heading: `2.2 Casts and satisfies in plain JavaScript`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `3. Renaming a file and reading the first errors`,
      level: `intermediate`,
      estimatedWords: 683,
      subtopics: [
        {
          heading: `3.1 Objects that grow after they are created`,
          level: `intermediate`
        },
        {
          heading: `3.2 From constructor functions to classes`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `4. From require to import without breaking callers`,
      level: `intermediate`,
      estimatedWords: 644,
      subtopics: [
        {
          heading: `4.1 When a file exported a single function`,
          level: `intermediate`
        },
        {
          heading: `4.2 Default imports and esModuleInterop`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `5. Keeping any under control`,
      level: `intermediate`,
      estimatedWords: 569,
      subtopics: [
        {
          heading: `5.1 A placeholder you can count`,
          level: `intermediate`
        },
        {
          heading: `5.2 One wrapper per untyped package`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `6. Turning on strictness in stages`,
      level: `advanced`,
      estimatedWords: 586,
      subtopics: [
        {
          heading: `6.1 A ratchet that only turns one way`,
          level: `advanced`
        },
        {
          heading: `6.2 Rules for a team in transition`,
          level: `advanced`
        }
      ]
    }
  ],
  miniProjectTitle: `A repair shop halfway through the move`,
  exerciseCount: 3,
  interviewCount: 4
};
