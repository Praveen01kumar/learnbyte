import { ILessonOutline } from '../../ts-lesson/ts-lesson-outline.interface';

export const lessonPart: ILessonOutline = {
  slug: `variables`,
  course: `TypeScript`,
  module: `Basics of TypeScript`,
  order: 10,
  title: `TypeScript Variables: let, const, var, Scope and Destructuring`,
  subtitle: `Learn how declarations behave, which names are visible where, and how the compiler uses let and const to decide what a value may become.`,
  introduction: [
    `TypeScript variables use the same three keywords as JavaScript variables: let, const and var. What changes is how much the compiler reads into your choice. Write const and it knows the name will never point at anything else. Write let and it keeps watching every assignment. Write var and it has to follow scoping rules that were odd in 1995 and have not improved with age.`,
    `Picking between them looks like a matter of style until a loop callback prints the wrong number, or a value you checked two lines earlier is "possibly undefined" again. Both problems come from the declaration, not from the line where the error shows up.`,
    `You will go from plain declarations through scope and initialisation to destructuring, and finish with the part that surprises experienced JavaScript developers: how let and const change what the checker remembers inside callbacks. The details of annotations and inference have their own lesson, so they appear here only where a declaration depends on them.`
  ],
  summary: [
    `let and const live in the nearest block, var lives in the whole function.`,
    `const fixes the binding. The contents need readonly types or Object.freeze.`,
    `A variable keeps the type it received at its declaration, and every later value has to fit.`,
    `The compiler tracks all paths and refuses reads of variables that might not have a value yet.`,
    `Destructuring declares several typed variables at once, and a colon inside the pattern renames.`,
    `Closures see the live variable, which is why let and const matter so much in loops and callbacks.`
  ],
  metaTitle: `TypeScript Variables: let, const, var and Scope`,
  metaDescription: `TypeScript variables from first principles: let vs const vs var, block scope, use before assignment, typed destructuring, and const versus readonly.`,
  keywords: [
    `typescript variables`,
    `let vs const typescript`,
    `typescript variable declaration`,
    `block scope`,
    `typescript destructuring types`,
    `const vs readonly`,
    `used before being assigned`
  ],
  level: `beginner`,
  readTime: 32,
  updated: `2026-12-25`,
  versions: `TypeScript 5.0.4 (strict) · verified on Node.js 20.20.1 · using declarations need 5.2+ and are mentioned only`,
  prerequisites: [
    `JavaScript basics: values, functions, loops and objects.`,
    `A project where npx tsc and node both work.`,
    `The introduction lesson, or a rough idea of what a type annotation is.`
  ],
  commonMistakes: [
    `Thinking const makes an object or array immutable.`,
    `Using var in a loop and getting the last value in every callback.`,
    `Redeclaring a variable with let inside a block when an assignment was intended.`,
    `Reading a colon in a destructuring pattern as a type annotation.`,
    `Silencing TS2454 with a dummy value and hiding the branch that was forgotten.`,
    `Reusing one variable for the text and the converted number.`,
    `Leaving a file without import or export, so its names collide with other scripts.`
  ],
  bestPractices: [
    `Use const by default, let when reassignment is needed, var never.`,
    `Declare a variable as close as possible to its first use, in the smallest block that works.`,
    `Give converted values a new name, such as weightText and weightKg.`,
    `Replace assign-in-every-branch code with a conditional expression, a lookup or a function.`,
    `Copy a checked let into a const before using it in a callback.`,
    `Use readonly array types for lists that should not change, and freeze only what is shared with code you do not control.`,
    `Make every file a module.`
  ],
  faq: [
    {
      question: `Should I annotate every variable?`,
      answer: `No. When the value is on the same line, inference gives the same type or a more precise one. Annotate when there is no initial value, when the variable will hold more than its first value shows, or when you want an object checked against an interface at that spot.`
    },
    {
      question: `Is const faster than let?`,
      answer: `Not in a way you should care about. Modern engines optimise both. The benefit of const is for readers and for the type checker.`
    },
    {
      question: `What is the using keyword I see in newer code?`,
      answer: `It declares a variable whose resource is released automatically at the end of the block. It arrived in TypeScript 5.2, so treat it as course only, not usable in this site's code, which compiles with 5.0.4.`
    }
  ],
  furtherReading: [
    {
      label: `TypeScript Handbook: Variable Declaration`,
      url: `https://www.typescriptlang.org/docs/handbook/variable-declarations.html`
    },
    {
      label: `TypeScript Handbook: Narrowing`,
      url: `https://www.typescriptlang.org/docs/handbook/2/narrowing.html`
    },
    {
      label: `MDN: let`,
      url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/let`
    },
    {
      label: `MDN: const`,
      url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/const`
    },
    {
      label: `MDN: Closures`,
      url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Closures`
    }
  ],
  related: [
    {
      label: `Type annotations and inference`,
      path: `/typescript/v1/fundamentals/annotations-and-inference`,
      lessonId: `annotations-and-inference`
    },
    {
      label: `Optional and readonly properties`,
      path: `/typescript/v1/fundamentals/optional-and-readonly`,
      lessonId: `optional-and-readonly`
    },
    {
      label: `Type widening and narrowing`,
      path: `/typescript/v1/typeInference/typeWideningAndNarrowing`,
      lessonId: `type-widening-and-narrowing`
    },
    {
      label: `Data types`,
      path: `/typescript/v1/dataTypes`,
      lessonId: `data-types`
    }
  ],
  previous: {
    label: `Basics of TypeScript`,
    path: `/typescript/v1/tsintro`,
    lessonId: `intro`
  },
  next: {
    label: `Data types`,
    path: `/typescript/v1/dataTypes`,
    lessonId: `data-types`
  },
  topics: [
    {
      heading: `1. Declaring variables with let and const`,
      level: `beginner`,
      estimatedWords: 514,
      subtopics: [
        {
          heading: `1.1 const protects the name, not the contents`,
          level: `beginner`
        },
        {
          heading: `1.2 The type a variable gets, and keeps`,
          level: `beginner`
        }
      ]
    },
    {
      heading: `2. Scope: where a name can be seen`,
      level: `beginner`,
      estimatedWords: 555,
      subtopics: [
        {
          heading: `2.1 Why var causes trouble`,
          level: `beginner`
        },
        {
          heading: `2.2 Shadowing: the same name twice`,
          level: `beginner`
        }
      ]
    },
    {
      heading: `3. Initialisation and use before assignment`,
      level: `beginner`,
      estimatedWords: 530,
      subtopics: [
        {
          heading: `3.1 The temporal dead zone in practice`,
          level: `intermediate`
        },
        {
          heading: `3.2 Turning a let into a const expression`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `4. Destructuring into typed variables`,
      level: `intermediate`,
      estimatedWords: 521,
      subtopics: [
        {
          heading: `4.1 Defaults and rest in object patterns`,
          level: `beginner`
        },
        {
          heading: `4.2 Arrays, tuples and swapping values`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `5. const, readonly and as const compared`,
      level: `intermediate`,
      estimatedWords: 493,
      subtopics: [
        {
          heading: `5.1 const gives a literal type, let gives a general one`,
          level: `beginner`
        },
        {
          heading: `5.2 Freezing for real`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `6. How closures and modules see your variables`,
      level: `advanced`,
      estimatedWords: 567,
      subtopics: [
        {
          heading: `6.1 Why a checked let becomes undefined again`,
          level: `advanced`
        },
        {
          heading: `6.2 Module scope and global scope`,
          level: `advanced`
        }
      ]
    }
  ],
  miniProjectTitle: `Greenhouse climate log`,
  exerciseCount: 3,
  interviewCount: 4
};
