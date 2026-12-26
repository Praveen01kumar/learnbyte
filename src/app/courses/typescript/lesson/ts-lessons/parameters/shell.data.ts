import { ILessonOutline } from '../../ts-lesson/ts-lesson-outline.interface';

export const lessonPart: ILessonOutline = {
  slug: `parameters`,
  course: `TypeScript`,
  module: `Functions`,
  order: 15,
  title: `Optional and Default Parameters in TypeScript, with Options Objects`,
  subtitle: `Let callers leave things out without leaving yourself open to undefined, and pick between a question mark, a default value and an options object.`,
  introduction: [
    `Optional parameters and default parameters answer the same wish: a caller should not have to supply everything every time. JavaScript grants it to everybody, whether you like it or not. Leave an argument out and the function gets undefined. TypeScript turns that around. Every parameter is required until you say otherwise, and saying otherwise has consequences inside the function.`,
    `There are several ways to say it, and they are easy to mix up. A question mark, a default value, a union with undefined and an object full of optional properties look related. They differ in who has to do the work when a value is missing, the caller or you.`,
    `You will see each of them with its rules and its typical accident. The second half deals with what happens when such functions are passed around as values, what the compiler emits, and how to extend a signature later without breaking anybody.`
  ],
  summary: [
    `A question mark lets callers omit an argument and makes you handle undefined.`,
    `A default handles it in the signature, and the parameter keeps its plain type.`,
    `Only undefined activates a default, and defaults are evaluated at each call from left to right.`,
    `Options objects give names to optional values and grow without breaking calls.`,
    `In function types you write a question mark, never a default, and assigned functions must cope with the missing argument.`,
    `Declaration files show both forms with a question mark and leave out the default value.`
  ],
  metaTitle: `TypeScript Optional and Default Parameters Explained`,
  metaDescription: `Use TypeScript optional parameters and default parameters correctly: order rules, undefined versus null, options objects, callbacks and what gets emitted.`,
  keywords: [
    `typescript optional parameters`,
    `typescript default parameters`,
    `optional vs default parameter`,
    `options object pattern`,
    `destructured parameters default`,
    `undefined vs null parameter`,
    `TS1016`
  ],
  level: `beginner`,
  readTime: 29,
  updated: `2026-12-25`,
  versions: `TypeScript 5.0.4 (strict) · verified on Node.js 20.20.1`,
  prerequisites: [
    `Writing functions with typed parameters.`,
    `Narrowing a value with an if and knowing the operators ?? and ?.`,
    `Destructuring objects.`
  ],
  commonMistakes: [
    `Using an optional parameter without checking for undefined.`,
    `Placing an optional parameter before a required one.`,
    `Expecting null to activate the default.`,
    `Leaving out = {} and then having to pass an empty object at each call.`,
    `Using || for a fallback, which also replaces 0 and the empty string.`,
    `Giving an empty array as default without annotating the element type.`,
    `Passing a function with an optional second parameter directly to map.`
  ],
  bestPractices: [
    `Prefer a default over a question mark whenever one sensible value exists.`,
    `Keep positional parameters to two or three and switch to an options object after that.`,
    `Mark callback parameters as optional only if you sometimes call the callback without them.`,
    `Annotate defaults that stand for a closed set of values.`,
    `Document default values in JSDoc, since declaration files do not show them.`,
    `Put new parameters at the end or into the options object.`,
    `Convert null to undefined where data enters, so that defaults work.`
  ],
  faq: [
    {
      question: `Can I use a question mark and a default together?`,
      answer: `No, that is TS1015. The default already makes the parameter optional for callers.`
    },
    {
      question: `How do I skip an optional parameter in the middle?`,
      answer: `Pass undefined at that position. TypeScript has no named arguments, so if you need this often, use an options object.`
    },
    {
      question: `Can a destructured parameter be optional?`,
      answer: `Yes, by giving the whole pattern a default, as in { size = 10 }: Options = {}. A question mark after a pattern is not allowed in an implementation, because destructuring undefined would fail.`
    }
  ],
  furtherReading: [
    {
      label: `TypeScript Handbook: Optional Parameters`,
      url: `https://www.typescriptlang.org/docs/handbook/2/functions.html#optional-parameters`
    },
    {
      label: `TypeScript Handbook: Object Types`,
      url: `https://www.typescriptlang.org/docs/handbook/2/objects.html`
    },
    {
      label: `MDN: Default parameters`,
      url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Functions/Default_parameters`
    },
    {
      label: `MDN: Destructuring`,
      url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Destructuring_assignment`
    }
  ],
  related: [
    {
      label: `Functions`,
      path: `/typescript/v1/functions`,
      lessonId: `functions`
    },
    {
      label: `Rest parameters`,
      path: `/typescript/v1/functions/restParameters`,
      lessonId: `rest-parameters`
    },
    {
      label: `Optional and readonly properties`,
      path: `/typescript/v1/fundamentals/optional-and-readonly`,
      lessonId: `optional-and-readonly`
    },
    {
      label: `Writing Good Overloads`,
      path: `/typescript/v1/advance/writingGoodOverloads`,
      lessonId: `writing-good-overloads`
    }
  ],
  previous: {
    label: `Arrow functions`,
    path: `/typescript/v1/functions/arrowFunctions`,
    lessonId: `arrow-functions`
  },
  next: {
    label: `Rest parameters`,
    path: `/typescript/v1/functions/restParameters`,
    lessonId: `rest-parameters`
  },
  topics: [
    {
      heading: `1. Question mark or default value`,
      level: `beginner`,
      estimatedWords: 529,
      subtopics: [
        {
          heading: `1.1 Optional or a union with undefined`,
          level: `intermediate`
        },
        {
          heading: `1.2 Defaults that depend on other parameters`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `2. Required, optional or default: how to choose`,
      level: `beginner`,
      estimatedWords: 467,
      subtopics: [
        {
          heading: `2.1 A default in the middle`,
          level: `intermediate`
        },
        {
          heading: `2.2 Optional flags and why they pile up`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `3. Named settings: an options object as the last parameter`,
      level: `intermediate`,
      estimatedWords: 479,
      subtopics: [
        {
          heading: `3.1 Required and optional options together`,
          level: `intermediate`
        },
        {
          heading: `3.2 Nested defaults`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `4. Optional parameters in function types`,
      level: `intermediate`,
      estimatedWords: 530,
      subtopics: [
        {
          heading: `4.1 Adding a parameter later`,
          level: `intermediate`
        },
        {
          heading: `4.2 Constructors and methods`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `5. What the compiler emits and infers`,
      level: `advanced`,
      estimatedWords: 510,
      subtopics: [
        {
          heading: `5.1 How a default shapes the inferred type`,
          level: `intermediate`
        },
        {
          heading: `5.2 Defaults and generics do not mix easily`,
          level: `advanced`
        }
      ]
    }
  ],
  miniProjectTitle: `Trail report formatter`,
  exerciseCount: 4,
  interviewCount: 5
};
