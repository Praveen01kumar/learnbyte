import { ILessonOutline } from '../../ts-lesson/ts-lesson-outline.interface';

export const lessonPart: ILessonOutline = {
  slug: `strictnullchecks-off-type`,
  course: `TypeScript`,
  module: `Advance`,
  order: 119,
  title: `strictNullChecks Off: What TypeScript Misses and How to Migrate`,
  subtitle: `See the crashes and wrong numbers that compile cleanly when the flag is off, then move a legacy code base to the safe setting in small steps.`,
  introduction: [
    `With strictNullChecks off, this line compiles: const seats: number = null. So does a function that promises a string and returns undefined on Tuesdays. The compiler is not broken. It has been told that null and undefined belong to every type, and it dutifully says nothing.`,
    `You will not choose this setting for a new project, but you may well inherit it. Code bases that started before 2016, when TypeScript 2.0 brought the flag, and quick ports from JavaScript often run without it. The types look reassuring and the error tracker is full of "Cannot read properties of undefined".`,
    `First you will see exactly what goes unnoticed, because the list is longer than null pointer crashes. Then comes the part that pays the bills: preparing the code, switching the flag on for some files at a time, and recognising the handful of errors that make up most of the work. How to write comfortable code once the flag is on belongs to the lesson next door.`
  ],
  summary: [
    `With the flag off, every type silently includes null and undefined, and annotations about absence have no effect.`,
    `The results are crashes, NaN totals, the word undefined in texts, and missing entries counted as zero.`,
    `Type-level code, boolean discriminants and generated declaration files also give different answers in the loose mode.`,
    `Honest annotations and guards work in both modes, so preparation can start long before the switch.`,
    `A second tsconfig with a growing file list lets a team migrate without halting other work.`,
    `Most errors fall into a few codes with standard repairs, and the best repair is often in a declaration.`
  ],
  metaTitle: `strictNullChecks Off: Hidden Bugs and How to Migrate`,
  metaDescription: `See what TypeScript silently accepts with strictNullChecks off: crashes, NaN totals, misleading declarations. Then migrate a legacy project file by file.`,
  keywords: [
    `strictNullChecks false`,
    `typescript strictNullChecks off`,
    `enable strictNullChecks`,
    `migrate to strict typescript`,
    `legacy typescript`,
    `TS2564`,
    `TS5052`,
    `never[] error`
  ],
  level: `intermediate`,
  readTime: 36,
  updated: `2026-12-25`,
  versions: `TypeScript 5.0.4 (strict) · verified on Node.js 20.20.1`,
  prerequisites: [
    `Reading a tsconfig.json and knowing what the strict option does.`,
    `Union types and narrowing with if.`,
    `Helpful: some experience with an older code base that was not written in strict mode.`
  ],
  commonMistakes: [
    `Taking a missing flag for the strict default. Without strict or strictNullChecks in the config, it is off.`,
    `Dropping | undefined from annotations because the loose compiler ignores it.`,
    `Replacing each error with ?? 0 or ?? "" and turning crashes into wrong data.`,
    `Converting files from the top of the import tree.`,
    `Using @ts-ignore or unmarked ! to reach zero errors quickly.`,
    `Publishing a library from a loose project with inferred return types.`,
    `Enabling strictPropertyInitialization by itself and being surprised by TS5052.`
  ],
  bestPractices: [
    `Find out which mode each project uses before you trust its types.`,
    `Write honest annotations now, whatever the current setting.`,
    `Guard lookups and outside data first, since most missing values come from there.`,
    `Compare boolean discriminants with === true or === false in loose projects.`,
    `Migrate leaf modules first and let CI protect the finished list.`,
    `Fix the declaration behind a cluster of errors before the individual uses.`,
    `Finish the job: replace the separate flags with strict: true and delete the second config.`
  ],
  faq: [
    {
      question: `Is there ever a good reason to keep strictNullChecks off?`,
      answer: `Only as a temporary state during a port from JavaScript or while a migration is under way. For new code there is none. The checks you would skip are for failures that still happen.`
    },
    {
      question: `Does turning the flag on change the compiled JavaScript?`,
      answer: `No. It affects checking and the generated declaration files. Runtime behaviour changes only through the edits you make to fix the errors.`
    },
    {
      question: `Can I turn it on for a single file?`,
      answer: `There is no comment or per-file switch for it. A second tsconfig with a files list is the usual way, keeping in mind that imported files are checked too.`
    }
  ],
  furtherReading: [
    {
      label: `TSConfig reference: strictNullChecks`,
      url: `https://www.typescriptlang.org/tsconfig#strictNullChecks`
    },
    {
      label: `TSConfig reference: strictPropertyInitialization`,
      url: `https://www.typescriptlang.org/tsconfig#strictPropertyInitialization`
    },
    {
      label: `TypeScript 2.0 release notes`,
      url: `https://www.typescriptlang.org/docs/handbook/release-notes/typescript-2-0.html`
    },
    {
      label: `TypeScript Handbook: Migrating from JavaScript`,
      url: `https://www.typescriptlang.org/docs/handbook/migrating-from-javascript.html`
    },
    {
      label: `MDN: NaN`,
      url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/NaN`
    }
  ],
  related: [
    {
      label: `strictNullChecks on Type`,
      path: `/typescript/v1/advance/strictnullchecksOnType`,
      lessonId: `strictnullchecks-on-type`
    },
    {
      label: `Non-null Assertion Operator (Postfix !) Type`,
      path: `/typescript/v1/advance/nonNullAssertion`,
      lessonId: `non-null-assertion`
    },
    {
      label: `Definite assignment assertions`,
      path: `/typescript/v1/typeInference/definiteAssignmentAssertions`,
      lessonId: `definite-assignment-assertions`
    },
    {
      label: `Setup and the tsc compiler`,
      path: `/typescript/v1/fundamentals/setup-and-tsc`,
      lessonId: `setup-and-tsc`
    }
  ],
  previous: {
    label: `strictNullChecks on Type`,
    path: `/typescript/v1/advance/strictnullchecksOnType`,
    lessonId: `strictnullchecks-on-type`
  },
  next: {
    label: `Ambients Declaration`,
    path: `/typescript/v1/advance/ambientsDeclaration`,
    lessonId: `ambients-declaration`
  },
  topics: [
    {
      heading: `1. A type system with a hole in every type`,
      level: `beginner`,
      estimatedWords: 554,
      subtopics: [
        {
          heading: `1.1 Unions that quietly collapse`,
          level: `beginner`
        },
        {
          heading: `1.2 null turns into any`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `2. Failures nobody warned you about`,
      level: `beginner`,
      estimatedWords: 494,
      subtopics: [
        {
          heading: `2.1 Totals that become NaN`,
          level: `beginner`
        },
        {
          heading: `2.2 Optional parameters used as if required`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `3. Types that turn misleading`,
      level: `advanced`,
      estimatedWords: 524,
      subtopics: [
        {
          heading: `3.1 A result type that will not narrow`,
          level: `intermediate`
        },
        {
          heading: `3.2 Declaration files that export the lie`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `4. Preparing while the flag is still off`,
      level: `intermediate`,
      estimatedWords: 526,
      subtopics: [
        {
          heading: `4.1 One helper for "this must exist"`,
          level: `intermediate`
        },
        {
          heading: `4.2 Cleaning values at the border`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `5. Turning the flag on without stopping the team`,
      level: `intermediate`,
      estimatedWords: 529,
      subtopics: [
        {
          heading: `5.1 Flags that depend on this one`,
          level: `beginner`
        },
        {
          heading: `5.2 Temporary marks you can count`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `6. The errors that make up most of the work`,
      level: `advanced`,
      estimatedWords: 577,
      subtopics: [
        {
          heading: `6.1 The never[] surprise`,
          level: `intermediate`
        },
        {
          heading: `6.2 Class fields filled in later`,
          level: `advanced`
        }
      ]
    }
  ],
  miniProjectTitle: `Marina rental after the switch`,
  exerciseCount: 3,
  interviewCount: 4
};
