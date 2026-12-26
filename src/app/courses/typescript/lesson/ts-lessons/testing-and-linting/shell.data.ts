import { ILessonOutline } from '../../ts-lesson/ts-lesson-outline.interface';

export const lessonPart: ILessonOutline = {
  slug: `testing-and-linting`,
  course: `TypeScript`,
  module: `Tooling and Configuration`,
  order: 132,
  title: `Testing and Linting TypeScript: node:test, Typed Fakes and Lint Rules`,
  subtitle: `Write tests that use your types instead of fighting them, test the types themselves, and let lint rules catch what the compiler accepts.`,
  introduction: [
    `Testing and linting typed code raises a question early: if the compiler already checks everything, what is left to test? Quite a lot. The compiler knows that a fee is a number. It does not know that parking on Sunday should be free, that the retry never happens, or that your test passes only because it forgot to await something.`,
    `The three tools split the work. tsc proves that the pieces fit together. Tests prove that they do the right thing for examples you chose. A linter with type information looks for patterns that are legal and nearly always wrong, such as a promise nobody waits for.`,
    `We use what a plain Node project has: the built-in test runner node:test and the assertions of node:assert. Every test in this lesson was compiled and run. The part about typescript-eslint shows configuration and describes rules in words, since that tool is a separate installation. Vitest and Jest are written slightly differently, but everything about types, fakes and fixtures carries over.`
  ],
  summary: [
    `Types cover how the parts fit together, tests cover what they do, lint rules cover legal code that is likely wrong.`,
    `node:test and node:assert/strict are enough for typed tests, and the assertions narrow types.`,
    `Typed fixtures and fakes break at compile time when the model changes. That is their main benefit.`,
    `Tests for failures need assert.throws or an awaited assert.rejects.`,
    `Equal with Expect, and @ts-expect-error, turn tsc into a test runner for types.`,
    `A type-aware linter follows promises and any where the compiler has no objection.`
  ],
  metaTitle: `Testing and Linting TypeScript with node:test`,
  metaDescription: `Test typed code with node:test: table tests, fixtures, typed mocks, async failures and tests for types, plus typescript-eslint rules and a CI order.`,
  keywords: [
    `testing and linting typescript`,
    `node:test typescript`,
    `typescript unit testing`,
    `typed mocks typescript`,
    `ts-expect-error tests`,
    `typescript-eslint rules`,
    `typescript test fixtures`,
    `tsc noemit ci`
  ],
  level: `intermediate`,
  readTime: 50,
  updated: `2026-12-26`,
  versions: `TypeScript 5.0.4 (strict) · verified on Node.js 20.20.1 · node:test is stable since Node 20`,
  prerequisites: [
    `Writing and importing ES modules in TypeScript, including the .js ending in import paths.`,
    `async functions and promises, and what a rejected promise is.`,
    `Generics, Pick, and discriminated unions.`,
    `A project with a tsconfig and @types/node installed.`
  ],
  commonMistakes: [
    `Forgetting await in front of assert.rejects, which gives you a test that cannot fail.`,
    `Testing for an exception with try/catch and no failure when nothing is thrown.`,
    `Importing node:assert instead of node:assert/strict and comparing loosely.`,
    `Casting fixtures and fakes, so that they survive changes they should not survive.`,
    `Sharing a mutable object between tests.`,
    `Trusting a test runner that strips types to report type errors.`,
    `Checking a derived type with an assignment, which any passes as well.`,
    `Switching on every lint rule at once and then ignoring the output.`
  ],
  bestPractices: [
    `Include test files in the type check and leave them out of the published build.`,
    `Let functions ask for the smallest interface they need, and pass in clocks and random sources.`,
    `Write fixtures in TypeScript with satisfies, and one builder per state of a union.`,
    `See every new test fail once before you trust it.`,
    `Add type tests for helpers whose value lies in their types, with positive and negative cases.`,
    `Turn on no-floating-promises and no-misused-promises first, also for tests.`,
    `Run type check, lint, build and tests in this order, with the same script locally and in CI.`
  ],
  faq: [
    {
      question: `Should I use node:test, Vitest or Jest?`,
      answer: `For a library or a Node service without a bundler, node:test is enough and adds no dependency. If the project already uses Vite, Vitest shares its configuration. Jest is common in older projects. Whichever you use, check whether it type-checks at all; many setups only strip types and need a separate tsc --noEmit.`
    },
    {
      question: `Do I still need tsc --noEmit if my editor shows no errors?`,
      answer: `Yes. The editor checks mainly the files you have open. A change in one file can break another one that is closed, and only a run over the whole project finds that.`
    },
    {
      question: `How much coverage should typed code have?`,
      answer: `Coverage tells you what was never executed, not what is right. Look at the uncovered branches and decide for each whether it matters. Error paths deserve more attention than getters, since types say nothing about thrown errors.`
    },
    {
      question: `Can I use typescript-eslint with TypeScript 5.0?`,
      answer: `Version 8 supports it; its documentation lists 4.8.4 as the oldest version. Look up the range before you upgrade either package, because a new TypeScript release is usually supported a little later.`
    }
  ],
  furtherReading: [
    {
      label: `Node.js: Test runner`,
      url: `https://nodejs.org/docs/latest-v20.x/api/test.html`
    },
    {
      label: `Node.js: Assert`,
      url: `https://nodejs.org/docs/latest-v20.x/api/assert.html`
    },
    {
      label: `typescript-eslint: Linting with type information`,
      url: `https://typescript-eslint.io/getting-started/typed-linting`
    },
    {
      label: `typescript-eslint: Shared configs`,
      url: `https://typescript-eslint.io/users/configs`
    },
    {
      label: `TypeScript 3.9 release notes: ts-expect-error comments`,
      url: `https://www.typescriptlang.org/docs/handbook/release-notes/typescript-3-9.html`
    }
  ],
  related: [
    {
      label: `Unknown Function`,
      path: `/typescript/v1/advance/unknownFunction`,
      lessonId: `unknown-function`
    },
    {
      label: `any, unknown, never and void`,
      path: `/typescript/v1/fundamentals/any-unknown-never-void`,
      lessonId: `any-unknown-never-void`
    },
    {
      label: `Typing promises and async/await`,
      path: `/typescript/v1/asyncAndErrors/asyncTyping`,
      lessonId: `async-typing`
    },
    {
      label: `TypeScript with Angular`,
      path: `/typescript/v1/typescriptInPractice/typescriptWithAngular`,
      lessonId: `typescript-with-angular`
    }
  ],
  previous: {
    label: `Writing and publishing .d.ts files`,
    path: `/typescript/v1/tooling/declarationFiles`,
    lessonId: `declaration-files`
  },
  next: {
    label: `Migrating JavaScript to TypeScript`,
    path: `/typescript/v1/tooling/migratingToTypescript`,
    lessonId: `migrating-to-typescript`
  },
  topics: [
    {
      heading: `1. A first test file for typed code`,
      level: `beginner`,
      estimatedWords: 599,
      subtopics: [
        {
          heading: `1.1 Table tests with typed rows`,
          level: `beginner`
        },
        {
          heading: `1.2 What an assertion teaches the compiler`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `2. Fixtures that stay valid when the model changes`,
      level: `intermediate`,
      estimatedWords: 535,
      subtopics: [
        {
          heading: `2.1 Builders for the states of a union`,
          level: `intermediate`
        },
        {
          heading: `2.2 Fresh data for every test`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `3. Fakes, stubs and mocks with real types`,
      level: `intermediate`,
      estimatedWords: 548,
      subtopics: [
        {
          heading: `3.1 Recording calls with mock.fn`,
          level: `intermediate`
        },
        {
          heading: `3.2 Time as a parameter`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `4. Failures and async code`,
      level: `intermediate`,
      estimatedWords: 495,
      subtopics: [
        {
          heading: `4.1 The await that makes a test real`,
          level: `intermediate`
        },
        {
          heading: `4.2 Checking the details of an error`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `5. Tests for the types themselves`,
      level: `advanced`,
      estimatedWords: 492,
      subtopics: [
        {
          heading: `5.1 Negative tests: code that must not compile`,
          level: `advanced`
        },
        {
          heading: `5.2 Where type tests live`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `6. Linting with type information`,
      level: `intermediate`,
      estimatedWords: 728,
      subtopics: [
        {
          heading: `6.1 Rules that earn their place`,
          level: `intermediate`
        },
        {
          heading: `6.2 Keeping any from spreading`,
          level: `intermediate`
        },
        {
          heading: `6.3 The order of checks in CI`,
          level: `intermediate`
        }
      ]
    }
  ],
  miniProjectTitle: `A tested loyalty card for a coffee cart`,
  exerciseCount: 4,
  interviewCount: 4
};
