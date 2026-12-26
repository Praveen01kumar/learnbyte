import { ILessonOutline } from '../../ts-lesson/ts-lesson-outline.interface';

export const lessonPart: ILessonOutline = {
  slug: `arrow-functions`,
  course: `TypeScript`,
  module: `Functions`,
  order: 14,
  title: `TypeScript Arrow Functions: Syntax, Types, this and Generics`,
  subtitle: `Write short callbacks that stay fully typed, know exactly what this means inside them, and spot the places where an arrow is the wrong tool.`,
  introduction: [
    `TypeScript arrow functions look like a shorthand, and for the first week you can treat them as one. (km) => km * 1000 is certainly quicker to write than the version with the word function in it. Then you hit a button handler that works, an object method that prints undefined, and a map callback that returns nothing although the code looks right. All three have to do with rules that belong to arrows alone.`,
    `The most important of those rules concerns this. An ordinary function gets a new this with every call. An arrow has none of its own and uses the one from the surrounding code. TypeScript knows both rules and can warn you about most mistakes, if you know what the messages mean.`,
    `You will start with the syntax and its two or three traps, then look at where the types come from, how this behaves, and how to write type predicates, async arrows and generic arrows. The last part lists what arrows cannot do.`
  ],
  summary: [
    `An expression body returns its value, a block body needs return, and an object literal needs parentheses.`,
    `Parameter types come from the position when a function type is expected there, and from you otherwise.`,
    `An arrow uses the this of the surrounding code, which is right in callbacks and wrong for object methods.`,
    `A type predicate as return type lets filter narrow an array.`,
    `Generic arrows put the type parameter before the parentheses, with a comma in .tsx files.`,
    `Arrows have no new, no arguments, no generator form and no overload syntax of their own.`
  ],
  metaTitle: `TypeScript Arrow Functions: Syntax, Types and this`,
  metaDescription: `Master TypeScript arrow functions: concise and block bodies, parameter and return types, lexical this, type predicates, async and generic arrows, and limits.`,
  keywords: [
    `typescript arrow functions`,
    `arrow function return type`,
    `lexical this`,
    `arrow function in class`,
    `generic arrow function`,
    `async arrow function typescript`,
    `type predicate filter`
  ],
  level: `beginner`,
  readTime: 34,
  updated: `2026-12-25`,
  versions: `TypeScript 5.0.4 (strict) · verified on Node.js 20.20.1 · inferred type predicates (5.5+) are mentioned only`,
  prerequisites: [
    `Typing parameters and return values of ordinary functions.`,
    `Array methods such as map, filter and reduce.`,
    `A basic class with a constructor and a method, for the part about this.`
  ],
  commonMistakes: [
    `Adding braces around the body and forgetting return.`,
    `Returning an object literal without parentheses.`,
    `Using an arrow as an object method and reading this inside it.`,
    `Passing a class method as a callback without an arrow around it.`,
    `Expecting filter to remove undefined from the element type without a predicate in 5.0.`,
    `Using the array from an async map without Promise.all.`,
    `Writing a bare <Item> generic arrow in a .tsx file.`
  ],
  bestPractices: [
    `Use the expression body for one thought and a block for everything else.`,
    `Let callbacks get their parameter types from the context.`,
    `Use arrows inside methods, method syntax for functions that belong to an object.`,
    `Give shared shapes a named function type and annotate the variable with it.`,
    `Always pass an initial value to reduce.`,
    `Keep predicates short, because nobody verifies them.`,
    `Prefer a function declaration for overloads, generators and assertion helpers.`
  ],
  faq: [
    {
      question: `Are arrow functions faster than normal functions?`,
      answer: `Not in a way you can feel. Engines optimise both. Choose by meaning: this, hoisting and readability.`
    },
    {
      question: `Can an arrow function have a name?`,
      answer: `It has no name in its syntax, but when you assign it to a variable or a property, JavaScript sets its name property to that name. Stack traces then show it.`
    },
    {
      question: `Should I always write a return type on arrow functions?`,
      answer: `No. Callbacks and short helpers are fine without one. Add it to exported arrows, to arrows that return object literals for a known type, and to those with a block body and several exits.`
    }
  ],
  furtherReading: [
    {
      label: `TypeScript Handbook: More on Functions`,
      url: `https://www.typescriptlang.org/docs/handbook/2/functions.html`
    },
    {
      label: `TypeScript Handbook: Classes, this at runtime`,
      url: `https://www.typescriptlang.org/docs/handbook/2/classes.html`
    },
    {
      label: `TypeScript Handbook: Type Inference, contextual typing`,
      url: `https://www.typescriptlang.org/docs/handbook/type-inference.html`
    },
    {
      label: `MDN: Arrow function expressions`,
      url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Functions/Arrow_functions`
    }
  ],
  related: [
    {
      label: `Function declarations`,
      path: `/typescript/v1/functions/declarations`,
      lessonId: `declarations`
    },
    {
      label: `Contextual typing`,
      path: `/typescript/v1/typeInference/contextualTyping`,
      lessonId: `contextual-typing`
    },
    {
      label: `Generic functions`,
      path: `/typescript/v1/generics/genericFunctions`,
      lessonId: `generic-functions`
    },
    {
      label: `User-defined type guards`,
      path: `/typescript/v1/typeGuards/userDefinedTypeGuards`,
      lessonId: `user-defined-type-guards`
    }
  ],
  previous: {
    label: `Function declarations`,
    path: `/typescript/v1/functions/declarations`,
    lessonId: `declarations`
  },
  next: {
    label: `Optional and default parameters`,
    path: `/typescript/v1/functions/parameters`,
    lessonId: `parameters`
  },
  topics: [
    {
      heading: `1. Arrow function syntax and its two kinds of body`,
      level: `beginner`,
      estimatedWords: 512,
      subtopics: [
        {
          heading: `1.1 Returning an object literal`,
          level: `beginner`
        },
        {
          heading: `1.2 Parameters: defaults, destructuring and unused ones`,
          level: `beginner`
        }
      ]
    },
    {
      heading: `2. Where the types of an arrow come from`,
      level: `beginner`,
      estimatedWords: 489,
      subtopics: [
        {
          heading: `2.1 Annotating the variable or the arrow`,
          level: `beginner`
        },
        {
          heading: `2.2 When the inferred result is too wide`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `3. this inside an arrow function`,
      level: `intermediate`,
      estimatedWords: 527,
      subtopics: [
        {
          heading: `3.1 Handing a method to somebody else`,
          level: `intermediate`
        },
        {
          heading: `3.2 Arrows as object methods are a trap`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `4. Arrow functions in everyday code`,
      level: `intermediate`,
      estimatedWords: 499,
      subtopics: [
        {
          heading: `4.1 Type predicates in filter`,
          level: `intermediate`
        },
        {
          heading: `4.2 Async arrows`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `5. Generic arrow functions`,
      level: `advanced`,
      estimatedWords: 502,
      subtopics: [
        {
          heading: `5.1 The angle bracket problem in .tsx files`,
          level: `advanced`
        },
        {
          heading: `5.2 Arrows that return arrows`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `6. What arrow functions cannot do`,
      level: `advanced`,
      estimatedWords: 463,
      subtopics: [
        {
          heading: `6.1 No arguments object, use rest parameters`,
          level: `advanced`
        },
        {
          heading: `6.2 Overloaded and constructible function types`,
          level: `advanced`
        }
      ]
    }
  ],
  miniProjectTitle: `Bike workshop queue`,
  exerciseCount: 4,
  interviewCount: 5
};
