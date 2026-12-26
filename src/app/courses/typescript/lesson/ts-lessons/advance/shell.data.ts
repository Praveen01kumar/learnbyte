import { ILessonOutline } from '../../ts-lesson/ts-lesson-outline.interface';

export const lessonPart: ILessonOutline = {
  slug: `advance`,
  course: `TypeScript`,
  module: `Advance`,
  order: 110,
  title: `Advanced TypeScript: A Guided Tour of the Features You Meet in Real Code`,
  subtitle: `One worked example for each advanced area, a clear idea of when each tool earns its place, and the name of the lesson that takes it apart.`,
  introduction: [
    `Advanced TypeScript is less a list of clever tricks than a set of answers to awkward questions. How do you type a function that also carries a property? What stops somebody adding a sixth order status and forgetting the invoice screen? Who tells the compiler about a script that was written in 2014 and has no types at all?`,
    `You can write TypeScript for a year without asking any of those. Then you open the type definitions of a library you depend on, find new (...args), T extends keyof U and declare module on one screen, and realise there is a second half of the language.`,
    `Treat this lesson as the map of that second half. Each stop shows one realistic problem, the tool that answers it, and which lesson covers the tool properly. The aim is recognition: after the tour you should be able to look at a problem and name the feature, even if you still have to look up its syntax.`
  ],
  summary: [
    `Object types can describe callable and constructable values, along with the properties those functions carry.`,
    `Constraints say what a type parameter must offer, defaults fill it in, and explicit arguments override inference.`,
    `Under strictNullChecks absence is part of the type, and control flow analysis tracks when you have ruled it out.`,
    `Literal unions plus never turn a forgotten case into a compile error.`,
    `unknown demands proof inside the function, overloads give each call form its own result type.`,
    `Ambient declarations describe JavaScript that exists elsewhere and are only as true as their author made them.`
  ],
  metaTitle: `Advanced TypeScript Tour: Features Explained by Example`,
  metaDescription: `Tour advanced TypeScript with one real example per area: call signatures, generics, strict null checks, exhaustiveness, unknown, overloads and .d.ts files.`,
  keywords: [
    `advanced typescript`,
    `typescript advanced features`,
    `call signatures`,
    `generic constraints`,
    `strictNullChecks`,
    `exhaustiveness checking`,
    `typescript overloads`,
    `ambient declarations`,
    `unknown type`
  ],
  level: `intermediate`,
  readTime: 35,
  updated: `2026-12-25`,
  versions: `TypeScript 5.0.4 (strict) · verified on Node.js 20.20.1 · satisfies needs 4.9+`,
  prerequisites: [
    `Comfort with interfaces, type aliases, unions and basic generics.`,
    `Knowing how typeof and equality checks narrow a union.`,
    `JavaScript closures, classes and modules.`
  ],
  commonMistakes: [
    `Using an advanced type where a plain interface would do, and leaving colleagues to decode it.`,
    `Adding a postfix ! to every expression the compiler complains about instead of handling the missing value.`,
    `Writing a default branch that hides new union members.`,
    `Forgetting that an implementation signature is not callable from outside.`,
    `Trusting a hand-written declaration file without ever comparing it with the script it describes.`,
    `Letting literals widen to string and then fixing the call with as.`,
    `Expecting partial inference when only some of the required type arguments are written.`
  ],
  bestPractices: [
    `Begin with the simplest type that catches the bug you care about, and add power only when it fails you.`,
    `Give each closed set of choices a named literal union and check it exhaustively.`,
    `Accept unknown at the edges and return a precise type after validation.`,
    `Use a type parameter only when it links two places in a signature.`,
    `Prefer a discriminated union to a group of optional properties that belong together.`,
    `Keep ambient declarations small and next to the code they describe.`,
    `Hover over inferred types in the editor while learning. It is the fastest feedback you can get.`
  ],
  faq: [
    {
      question: `In which order should I learn the advanced features?`,
      answer: `Start with strictNullChecks, literal unions and exhaustiveness, because you will use them daily. Generic constraints come next. Overloads, construct signatures and ambient declarations can wait until you write a library or have to type one.`
    },
    {
      question: `Do I need advanced TypeScript to build an application?`,
      answer: `You need less of it than blog posts suggest. Application code mostly consumes advanced types that libraries wrote. Being able to read them, and to understand the errors they cause, matters more than writing them.`
    },
    {
      question: `Do advanced types slow down my program?`,
      answer: `They are erased, so the running code is unaffected. What can suffer is the compiler and the editor, mainly with huge unions and deeply recursive types.`
    }
  ],
  furtherReading: [
    {
      label: `TypeScript Handbook: More on Functions`,
      url: `https://www.typescriptlang.org/docs/handbook/2/functions.html`
    },
    {
      label: `TypeScript Handbook: Narrowing`,
      url: `https://www.typescriptlang.org/docs/handbook/2/narrowing.html`
    },
    {
      label: `TypeScript Handbook: Generics`,
      url: `https://www.typescriptlang.org/docs/handbook/2/generics.html`
    },
    {
      label: `TypeScript Handbook: Declaration Files`,
      url: `https://www.typescriptlang.org/docs/handbook/declaration-files/introduction.html`
    },
    {
      label: `TypeScript 4.9 release notes`,
      url: `https://www.typescriptlang.org/docs/handbook/release-notes/typescript-4-9.html`
    }
  ],
  related: [
    {
      label: `Call Signatures`,
      path: `/typescript/v1/advance/callSignatures`,
      lessonId: `call-signatures`
    },
    {
      label: `Generic constraints`,
      path: `/typescript/v1/generics/genericConstraints`,
      lessonId: `generic-constraints`
    },
    {
      label: `Exhaustiveness checking`,
      path: `/typescript/v1/advance/exhaustivenessChecking`,
      lessonId: `exhaustiveness-checking`
    },
    {
      label: `Ambients Declaration`,
      path: `/typescript/v1/advance/ambientsDeclaration`,
      lessonId: `ambients-declaration`
    }
  ],
  previous: {
    label: `Object Methods`,
    path: `/typescript/v1/methodsM/objectMethods`,
    lessonId: `object-methods`
  },
  next: {
    label: `Generic Object Types`,
    path: `/typescript/v1/advance/genericObjectTypes`,
    lessonId: `generic-object-types`
  },
  topics: [
    {
      heading: `1. Stop one: functions that are more than functions`,
      level: `intermediate`,
      estimatedWords: 549,
      subtopics: [
        {
          heading: `1.1 Handing over the class itself`,
          level: `intermediate`
        },
        {
          heading: `1.2 Pinning down what this is`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `2. Stop two: generics with rules attached`,
      level: `intermediate`,
      estimatedWords: 484,
      subtopics: [
        {
          heading: `2.1 A default for the usual case`,
          level: `intermediate`
        },
        {
          heading: `2.2 Naming the type argument at the call`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `3. Stop three: values that may be missing`,
      level: `intermediate`,
      estimatedWords: 507,
      subtopics: [
        {
          heading: `3.1 The exclamation mark that checks nothing`,
          level: `intermediate`
        },
        {
          heading: `3.2 Missing for a reason: use variants`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `4. Stop four: closed lists the compiler can count`,
      level: `intermediate`,
      estimatedWords: 495,
      subtopics: [
        {
          heading: `4.1 Literals that widen on the way`,
          level: `intermediate`
        },
        {
          heading: `4.2 Counting with a lookup table`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `5. Stop five: function contracts at the edges`,
      level: `advanced`,
      estimatedWords: 472,
      subtopics: [
        {
          heading: `5.1 One signature per kind of call`,
          level: `advanced`
        },
        {
          heading: `5.2 A return value nobody reads`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `6. Last stop: code the compiler cannot see`,
      level: `advanced`,
      estimatedWords: 562,
      subtopics: [
        {
          heading: `6.1 Adding to a type you do not own`,
          level: `advanced`
        },
        {
          heading: `6.2 Reading a dense library signature`,
          level: `advanced`
        }
      ]
    }
  ],
  miniProjectTitle: `Support ticket router`,
  exerciseCount: 3,
  interviewCount: 4
};
