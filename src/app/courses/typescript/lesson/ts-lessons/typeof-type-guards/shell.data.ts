import { ILessonOutline } from '../../ts-lesson/ts-lesson-outline.interface';

export const lessonPart: ILessonOutline = {
  slug: `typeof-type-guards`,
  course: `TypeScript`,
  module: `Type Guards`,
  order: 63,
  title: `typeof Type Guards in TypeScript: Narrowing Primitives the Right Way`,
  subtitle: `One JavaScript operator, eight possible answers, and the exact conclusions TypeScript draws from each of them.`,
  introduction: [
    `Command line arguments are strings, settings files mix numbers with words, and a function that started with one parameter type tends to collect two more over the years. The typeof type guard is the first check you reach for in all those cases. It is short, it is fast, and TypeScript knows precisely what it means.`,
    `It also has a few quirks that date back to the first version of JavaScript. typeof null is "object". Arrays answer "object" as well. NaN proudly claims to be a number. TypeScript models each of these correctly, which means that an error message will sometimes tell you something about JavaScript that you had forgotten.`,
    `We will go from the plain two-way check to switch statements, unknown input and generic functions, and finish with the cases where typeof looks right but does not narrow. One thing to keep apart from the start: this lesson is about the operator in runtime code. The typeof you can write inside a type, as in type Config = typeof defaults, is a different feature with its own lesson.`
  ],
  summary: [
    `typeof returns one of eight strings, and TypeScript rejects comparisons with any other.`,
    `Both branches narrow: the true branch keeps the matching members, the false branch keeps the rest.`,
    `"object" includes null, arrays, dates and maps, so it is always a first step and never the last.`,
    `On unknown the check builds up a type, one level at a time.`,
    `Testing a property narrows that property, and a generic check yields an intersection with T.`,
    `typeof is safe on undeclared names, which makes it the tool for environment checks.`
  ],
  metaTitle: `typeof Type Guards in TypeScript: Complete Guide`,
  metaDescription: `Master the TypeScript typeof type guard: all eight results, switch on typeof, the null and array traps, unknown input, generics, and where narrowing stops.`,
  keywords: [
    `typescript typeof`,
    `typeof type guard`,
    `typeof null`,
    `switch typeof`,
    `narrow unknown`,
    `typeof function`,
    `typeof generic`,
    `typeof array`
  ],
  level: `intermediate`,
  readTime: 33,
  updated: `2026-12-25`,
  versions: `TypeScript 5.0.4 (strict) · verified on Node.js 20.20.1 · stored conditions need 4.4+, in on unlisted properties needs 4.9+`,
  prerequisites: [
    `Union types and the basic idea of narrowing.`,
    `The JavaScript primitives: string, number, bigint, boolean, symbol, undefined and null.`,
    `strict mode, because half of the traps here involve null.`
  ],
  commonMistakes: [
    `Forgetting null after a check for "object".`,
    `Comparing with "array", "null" or "integer", none of which JavaScript returns.`,
    `Treating "number" as proof of a usable quantity, when NaN passes as well.`,
    `Storing typeof value in a variable and expecting the original to narrow.`,
    `Assuming the parent object narrows when only a property was tested.`,
    `Asserting the rest of a parsed object after a single check on the outside.`,
    `Reading window or document in shared code without a typeof check.`
  ],
  bestPractices: [
    `Deal with primitives first, then null, then arrays, then objects.`,
    `Use switch (typeof value) from three kinds upwards.`,
    `Combine the number check with Number.isFinite for converted input.`,
    `Prefer literal words over string in unions with numbers, so typos are caught.`,
    `Wrap repeated checks in a predicate such as isText and reuse it with filter and every.`,
    `Keep environment detection in one module.`
  ],
  faq: [
    {
      question: `What is the difference between typeof in a type and typeof in code?`,
      answer: `In code it is the JavaScript operator and returns a string at runtime. In a type position, such as let copy: typeof original, it asks the compiler for the static type of a variable and leaves nothing in the output.`
    },
    {
      question: `Can typeof check for an interface?`,
      answer: `No. Interfaces do not exist at runtime and every plain object answers "object". Check for the properties you need, or compare a tag.`
    },
    {
      question: `Should I use typeof value === "undefined" or value === undefined?`,
      answer: `For declared variables and parameters both behave the same and the second is shorter. Use typeof for globals that might not be declared in the current environment.`
    }
  ],
  furtherReading: [
    {
      label: `TypeScript Handbook: typeof type guards`,
      url: `https://www.typescriptlang.org/docs/handbook/2/narrowing.html#typeof-type-guards`
    },
    {
      label: `TypeScript 4.9: improvements to unknown and in narrowing`,
      url: `https://www.typescriptlang.org/docs/handbook/release-notes/typescript-4-9.html`
    },
    {
      label: `MDN: typeof`,
      url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/typeof`
    },
    {
      label: `MDN: Number.isFinite()`,
      url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number/isFinite`
    },
    {
      label: `ECMAScript specification: the typeof operator`,
      url: `https://tc39.es/ecma262/#sec-typeof-operator`
    }
  ],
  related: [
    {
      label: `Type Guards`,
      path: `/typescript/v1/typeGuards`,
      lessonId: `type-guards`
    },
    {
      label: `instanceof type guards`,
      path: `/typescript/v1/typeGuards/instanceofTypeGuards`,
      lessonId: `instanceof-type-guards`
    },
    {
      label: `Typeof`,
      path: `/typescript/v1/advancedTypes/typeof`,
      lessonId: `typeof`
    },
    {
      label: `Primitive types`,
      path: `/typescript/v1/fundamentals/primitive-types`,
      lessonId: `primitive-types`
    }
  ],
  previous: {
    label: `Type Guards`,
    path: `/typescript/v1/typeGuards`,
    lessonId: `type-guards`
  },
  next: {
    label: `instanceof type guards`,
    path: `/typescript/v1/typeGuards/instanceofTypeGuards`,
    lessonId: `instanceof-type-guards`
  },
  topics: [
    {
      heading: `1. How typeof narrows a union`,
      level: `beginner`,
      estimatedWords: 472,
      subtopics: [
        {
          heading: `1.1 The eight possible answers`,
          level: `beginner`
        },
        {
          heading: `1.2 typeof in a switch statement`,
          level: `beginner`
        }
      ]
    },
    {
      heading: `2. What is left in the other branch`,
      level: `beginner`,
      estimatedWords: 489,
      subtopics: [
        {
          heading: `2.1 Literal members next to a wider type`,
          level: `beginner`
        },
        {
          heading: `2.2 Value or function that makes the value`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `3. The object trap: null, arrays and dates`,
      level: `intermediate`,
      estimatedWords: 438,
      subtopics: [
        {
          heading: `3.1 Telling lists from single values`,
          level: `beginner`
        },
        {
          heading: `3.2 Objects that are callable`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `4. Using typeof on unknown input`,
      level: `intermediate`,
      estimatedWords: 456,
      subtopics: [
        {
          heading: `4.1 Numbers that are not numbers`,
          level: `beginner`
        },
        {
          heading: `4.2 Caught values in a catch clause`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `5. Properties, stored results and generics`,
      level: `advanced`,
      estimatedWords: 505,
      subtopics: [
        {
          heading: `5.1 Saving the typeof result first`,
          level: `intermediate`
        },
        {
          heading: `5.2 Narrowing a generic parameter`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `6. Environment checks and other special uses`,
      level: `advanced`,
      estimatedWords: 471,
      subtopics: [
        {
          heading: `6.1 A table keyed by typeof`,
          level: `intermediate`
        },
        {
          heading: `6.2 Checking a whole array of one kind`,
          level: `advanced`
        }
      ]
    }
  ],
  miniProjectTitle: `A settings reader for a command line tool`,
  exerciseCount: 4,
  interviewCount: 4
};
