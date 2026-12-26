import { ILessonOutline } from '../../ts-lesson/ts-lesson-outline.interface';

export const lessonPart: ILessonOutline = {
  slug: `declarations`,
  course: `TypeScript`,
  module: `Functions`,
  order: 13,
  title: `Function Declarations in TypeScript: Hoisting, Return Types and Overloads`,
  subtitle: `What the function statement gives you that other forms do not, from calling before the definition to overloads, never and assertion functions.`,
  introduction: [
    `A function declaration is the oldest way to write a function in JavaScript: the word function, a name, parameters, a body. A TypeScript function declaration adds types to that line and quietly gains some abilities the other forms lack. You can call it above the place where it is written, give it several signatures, and use it to teach the compiler facts about your variables.`,
    `Many developers meet arrow functions first and treat declarations as the old spelling of the same thing. Then they turn a helper into an arrow, and a file that worked yesterday dies with "Cannot access 'x' before initialization". Or they write an assertion helper as an arrow and get an error that seems to make no sense.`,
    `This lesson is about the statement itself: how it is hoisted, what a written return type does for you, how overloads look, and when another form is the better choice. Optional, default and rest parameters are left to their own lessons.`
  ],
  summary: [
    `A function declaration is a statement that creates a named, hoisted function in its scope.`,
    `Hoisting covers the function and its body, not the variables the body uses.`,
    `A written return type turns the signature into the target and catches mistakes where they are made.`,
    `Overloads describe input and output pairs in front of a single implementation, which callers cannot see.`,
    `never and asserts let a function influence what the compiler knows after the call.`,
    `Expressions and arrows win when the type should come from an alias or when this must come from outside.`
  ],
  metaTitle: `TypeScript Function Declarations: Hoisting and Overloads`,
  metaDescription: `Learn TypeScript function declarations in depth: hoisting, written return types, a first look at overloads, never and assertion functions, and when to use them.`,
  keywords: [
    `typescript function declaration`,
    `function hoisting`,
    `typescript return type`,
    `typescript function overloads`,
    `assertion functions`,
    `never return type`,
    `function declaration vs expression`
  ],
  level: `beginner`,
  readTime: 33,
  updated: `2026-12-25`,
  versions: `TypeScript 5.0.4 (strict) · verified on Node.js 20.20.1 · assertion functions need 3.7+`,
  prerequisites: [
    `Calling functions and typing simple parameters in TypeScript.`,
    `Block scope and the difference between let and const.`,
    `Reading a union type such as string | number.`
  ],
  commonMistakes: [
    `Turning a hoisted declaration into a const arrow while calls above it remain.`,
    `Calling a hoisted function before the constants it uses are initialised.`,
    `Writing two bodies under one name and expecting overloads.`,
    `Using overloads where every signature returns the same type.`,
    `Leaving never off a helper that always throws.`,
    `Writing an assertion helper as an arrow function without a type on the variable.`,
    `Skipping the return type on a recursive function and fighting TS7023.`
  ],
  bestPractices: [
    `Use declarations for the named functions of a module and arrows for callbacks.`,
    `Order files consistently, for instance the main function first and helpers below.`,
    `Write return types on exports, recursion and functions with several exits.`,
    `Prefer two clear function names or a union to an overload, unless the return type truly depends on the input.`,
    `Keep overload implementations short and test each signature.`,
    `State never and asserts explicitly, and always with the function keyword.`,
    `Keep constants above any code that runs at import time.`
  ],
  faq: [
    {
      question: `Are function declarations outdated?`,
      answer: `No. They are the only form with full hoisting and direct overload syntax, and they give good names in stack traces. Arrow functions are the better choice for callbacks and for keeping an outer this.`
    },
    {
      question: `Can I export a function declaration as default?`,
      answer: `Yes, with export default function name() {}. The name may even be omitted. Many teams prefer named exports, because the same name is then used in each file.`
    },
    {
      question: `Why does my function return void when it always throws?`,
      answer: `For a function declaration without a return type the compiler infers void in that case, even if the end is never reached. Write never explicitly to get the control flow effect.`
    }
  ],
  furtherReading: [
    {
      label: `TypeScript Handbook: More on Functions`,
      url: `https://www.typescriptlang.org/docs/handbook/2/functions.html`
    },
    {
      label: `TypeScript Handbook: Narrowing and assertion functions`,
      url: `https://www.typescriptlang.org/docs/handbook/2/narrowing.html`
    },
    {
      label: `TypeScript 3.7 release notes: Assertion Functions`,
      url: `https://www.typescriptlang.org/docs/handbook/release-notes/typescript-3-7.html`
    },
    {
      label: `MDN: function declaration`,
      url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/function`
    },
    {
      label: `MDN: Hoisting`,
      url: `https://developer.mozilla.org/en-US/docs/Glossary/Hoisting`
    }
  ],
  related: [
    {
      label: `Functions`,
      path: `/typescript/v1/functions`,
      lessonId: `functions`
    },
    {
      label: `Arrow functions`,
      path: `/typescript/v1/functions/arrowFunctions`,
      lessonId: `arrow-functions`
    },
    {
      label: `Writing Good Overloads`,
      path: `/typescript/v1/advance/writingGoodOverloads`,
      lessonId: `writing-good-overloads`
    },
    {
      label: `Declaring this in a Function`,
      path: `/typescript/v1/advance/declaringThisInFunction`,
      lessonId: `declaring-this-in-function`
    }
  ],
  previous: {
    label: `Functions`,
    path: `/typescript/v1/functions`,
    lessonId: `functions`
  },
  next: {
    label: `Arrow functions`,
    path: `/typescript/v1/functions/arrowFunctions`,
    lessonId: `arrow-functions`
  },
  topics: [
    {
      heading: `1. Anatomy of a function declaration`,
      level: `beginner`,
      estimatedWords: 468,
      subtopics: [
        {
          heading: `1.1 Declarations belong to their scope`,
          level: `beginner`
        },
        {
          heading: `1.2 One name, one function`,
          level: `beginner`
        }
      ]
    },
    {
      heading: `2. Hoisting: calling before the definition`,
      level: `beginner`,
      estimatedWords: 487,
      subtopics: [
        {
          heading: `2.1 Hoisted functions, variables that are not`,
          level: `intermediate`
        },
        {
          heading: `2.2 Declarations inside blocks`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `3. Return types: written or inferred`,
      level: `beginner`,
      estimatedWords: 498,
      subtopics: [
        {
          heading: `3.1 Recursive functions need the annotation`,
          level: `intermediate`
        },
        {
          heading: `3.2 Declarations for async and generator functions`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `4. Overload signatures: several ways to call one function`,
      level: `intermediate`,
      estimatedWords: 434,
      subtopics: [
        {
          heading: `4.1 The implementation signature is hidden`,
          level: `intermediate`
        },
        {
          heading: `4.2 The compiler does not verify the pairing`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `5. Functions that never return and functions that assert`,
      level: `intermediate`,
      estimatedWords: 502,
      subtopics: [
        {
          heading: `5.1 Writing an assertion function`,
          level: `intermediate`
        },
        {
          heading: `5.2 Why assertion helpers are declarations`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `6. Declaration, expression or arrow`,
      level: `advanced`,
      estimatedWords: 495,
      subtopics: [
        {
          heading: `6.1 this in a declared function`,
          level: `intermediate`
        },
        {
          heading: `6.2 Properties on a declared function`,
          level: `advanced`
        }
      ]
    }
  ],
  miniProjectTitle: `Parcel intake desk`,
  exerciseCount: 4,
  interviewCount: 4
};
