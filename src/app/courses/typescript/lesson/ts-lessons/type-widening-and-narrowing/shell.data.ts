import { ILessonOutline } from '../../ts-lesson/ts-lesson-outline.interface';

export const lessonPart: ILessonOutline = {
  slug: `type-widening-and-narrowing`,
  course: `TypeScript`,
  module: `Type Inference`,
  order: 59,
  title: `Type Widening and Narrowing in TypeScript: Why a Type Changes From Line to Line`,
  subtitle: `Learn when TypeScript turns "open" into string, when it turns string | undefined back into string, and why that knowledge vanishes inside a callback.`,
  introduction: [
    `Type widening and narrowing are two halves of one question: what type does this variable have right here? Not at its declaration, but on this very line. Hover over the same name in two places of a function and your editor may show two different types. That is not a glitch.`,
    `Widening goes from the specific to the general. You write "open", and TypeScript decides you probably meant string. Narrowing goes the other way. You test for undefined, and for the rest of the block the undefined is gone. Most confusing errors in everyday TypeScript come from one of the two happening when you did not expect it, or not happening when you did.`,
    `The aim here is the mechanism. The individual checks, typeof, in, instanceof and your own guard functions, have lessons of their own. What you get below is the model behind them, so that you can predict what the compiler knows at any point and why it sometimes forgets.`
  ],
  summary: [
    `Fresh literals keep their precise type in a const and widen in a let, a property or an array.`,
    `An annotation or an expected type prevents widening, and an annotated literal stays narrow in copies.`,
    `Untyped let variables and empty arrays take their type from later assignments, as long as no nested function is involved.`,
    `Narrowing follows the control flow: tests, assignments, early exits and joined branches decide the type at each position.`,
    `Closures start from the declared type of a let, and assignments inside callbacks are invisible outside.`,
    `A const copy of the value is the general cure for lost narrowing.`
  ],
  metaTitle: `Type Widening and Narrowing in TypeScript Explained`,
  metaDescription: `See how type widening and narrowing work in TypeScript: literal types, let and const, control flow analysis, and why narrowing is lost inside closures.`,
  keywords: [
    `type widening`,
    `type narrowing`,
    `literal widening typescript`,
    `control flow analysis`,
    `let vs const type`,
    `narrowing lost in callback`,
    `evolving let`,
    `typescript never after foreach`
  ],
  level: `intermediate`,
  readTime: 33,
  updated: `2026-12-25`,
  versions: `TypeScript 5.0.4 (strict) · verified on Node.js 20.20.1 · aliased conditions need 4.4+, closures after the last assignment improve in 5.4 (course only)`,
  prerequisites: [
    `Basic inference: you know that let count = 3 gives count the type number.`,
    `Union types such as string | undefined and simple typeof checks.`,
    `Closures and callbacks in JavaScript.`
  ],
  commonMistakes: [
    `Storing a literal in a let and passing it to a parameter with a union of literals.`,
    `Believing that const on an object keeps its property types literal.`,
    `Fixing a widened property with an assertion on the whole object.`,
    `Using a let that was checked outside inside a callback.`,
    `Setting an outer variable in forEach and being confronted with never.`,
    `Checking an element by a variable key and reading it a second time in place of storing it.`,
    `Testing numbers for truthiness and losing the zero.`
  ],
  bestPractices: [
    `Default to const. It keeps literal types and lets narrowing survive in closures.`,
    `Annotate objects at the point of creation if they are meant for a specific function.`,
    `Read a property once into a local constant, then test and use that.`,
    `Leave a function early in the bad case and keep the good case unindented.`,
    `Write return types on exported functions so that they do not change by accident.`,
    `Give null, undefined and [] starting values a full type.`,
    `When an error looks wrong, hover over the variable on that line, not on the declaration.`
  ],
  faq: [
    {
      question: `Does narrowing cost anything at runtime?`,
      answer: `No. The compiler only draws conclusions from checks you wrote anyway. It adds no checks and removes none.`
    },
    {
      question: `Should I annotate every let to avoid widening?`,
      answer: `Only if the general type is wrong for your purpose. let count = 0 as a number is what you want. Annotate when the variable holds one of a few allowed values, or starts with null, undefined or an empty array.`
    },
    {
      question: `Why does my check work in an if but not after I moved it to a helper function?`,
      answer: `A function that returns boolean tells the compiler nothing about its arguments. It needs a return type such as value is string. That is a user-defined type guard, which has its own lesson.`
    }
  ],
  furtherReading: [
    {
      label: `TypeScript Handbook: Narrowing`,
      url: `https://www.typescriptlang.org/docs/handbook/2/narrowing.html`
    },
    {
      label: `TypeScript Handbook: Everyday Types, literal types`,
      url: `https://www.typescriptlang.org/docs/handbook/2/everyday-types.html#literal-types`
    },
    {
      label: `TypeScript 2.1 release notes: improved any inference`,
      url: `https://www.typescriptlang.org/docs/handbook/release-notes/typescript-2-1.html`
    },
    {
      label: `TypeScript 4.4 release notes: aliased conditions`,
      url: `https://www.typescriptlang.org/docs/handbook/release-notes/typescript-4-4.html`
    },
    {
      label: `TypeScript 5.4 release notes: narrowing in closures`,
      url: `https://www.typescriptlang.org/docs/handbook/release-notes/typescript-5-4.html`
    }
  ],
  related: [
    {
      label: `Type Guards`,
      path: `/typescript/v1/typeGuards`,
      lessonId: `type-guards`
    },
    {
      label: `Literal Inference Type`,
      path: `/typescript/v1/advance/literalInferenceType`,
      lessonId: `literal-inference-type`
    },
    {
      label: `Type annotations and inference`,
      path: `/typescript/v1/fundamentals/annotations-and-inference`,
      lessonId: `annotations-and-inference`
    },
    {
      label: `Non-null Assertion Operator (Postfix !) Type`,
      path: `/typescript/v1/advance/nonNullAssertion`,
      lessonId: `non-null-assertion`
    }
  ],
  previous: {
    label: `Best common type`,
    path: `/typescript/v1/typeInference/bestCommonType`,
    lessonId: `best-common-type`
  },
  next: {
    label: `Definite assignment assertions`,
    path: `/typescript/v1/typeInference/definiteAssignmentAssertions`,
    lessonId: `definite-assignment-assertions`
  },
  topics: [
    {
      heading: `1. Literal types and the moment they widen`,
      level: `beginner`,
      estimatedWords: 506,
      subtopics: [
        {
          heading: `1.1 Copying a const into a let`,
          level: `beginner`
        },
        {
          heading: `1.2 Numbers, booleans and enum members`,
          level: `beginner`
        }
      ]
    },
    {
      heading: `2. Widening in objects, arrays and return values`,
      level: `intermediate`,
      estimatedWords: 447,
      subtopics: [
        {
          heading: `2.1 Arrays widen their elements`,
          level: `intermediate`
        },
        {
          heading: `2.2 What a function returns`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `3. Variables that start without a type`,
      level: `intermediate`,
      estimatedWords: 463,
      subtopics: [
        {
          heading: `3.1 Empty arrays that grow`,
          level: `intermediate`
        },
        {
          heading: `3.2 Starting with null`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `4. Control flow and narrowing`,
      level: `intermediate`,
      estimatedWords: 486,
      subtopics: [
        {
          heading: `4.1 Assignments narrow as well`,
          level: `intermediate`
        },
        {
          heading: `4.2 Where branches meet again`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `5. Where narrowing gets lost`,
      level: `advanced`,
      estimatedWords: 636,
      subtopics: [
        {
          heading: `5.1 Assignments inside callbacks go unnoticed`,
          level: `advanced`
        },
        {
          heading: `5.2 Function calls are trusted too much`,
          level: `advanced`
        },
        {
          heading: `5.3 Access with a changing key`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `6. Steering the compiler on purpose`,
      level: `advanced`,
      estimatedWords: 433,
      subtopics: [
        {
          heading: `6.1 Choosing a wider type deliberately`,
          level: `intermediate`
        },
        {
          heading: `6.2 Narrowing without leaving the expression`,
          level: `advanced`
        }
      ]
    }
  ],
  miniProjectTitle: `Night train sleeper assignment`,
  exerciseCount: 4,
  interviewCount: 4
};
