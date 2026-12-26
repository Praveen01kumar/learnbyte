import { ILessonOutline } from '../../ts-lesson/ts-lesson-outline.interface';

export const lessonPart: ILessonOutline = {
  slug: `decorators`,
  course: `TypeScript`,
  module: `Decorators`,
  order: 49,
  title: `TypeScript Decorators: How They Work, Both Systems and Evaluation Order`,
  subtitle: `Start from a function you wrap by hand, end with a clear picture of both decorator systems, every decorator kind and the order they run in.`,
  introduction: [
    `TypeScript decorators are the lines starting with an @ sign that you see above classes and methods in Angular and NestJS code. They look like annotations for the compiler. They are not. A decorator is an ordinary function, and it runs while your class is being created.`,
    `The problem they solve is repetition around methods and classes. Ten methods need a log line, five need a permission check, every service needs to be registered somewhere. You can write that by hand in each place, or you can write it once and mark the places where it applies.`,
    `There is a complication you should know about from the first minute. TypeScript contains two decorator systems that share the @ syntax and nothing else. One follows the JavaScript standard and works since TypeScript 5.0 without any flag. The other is older, sits behind the experimentalDecorators flag, and is the one Angular 16 and NestJS use. Every snippet below says which one it is written for.`
  ],
  summary: [
    `A decorator is a function called once during class definition; wrapping a function by hand shows the whole mechanism.`,
    `The standard system, TypeScript 5.0 and no flag, passes a value and a context and installs what you return.`,
    `The legacy system, behind experimentalDecorators, passes target, key and descriptor or index, and powers Angular 16 and NestJS.`,
    `Standard decorators are all evaluated first and then applied: methods, fields, class. Legacy ones go member by member.`,
    `In a stack, the decorator nearest to the member is applied first and runs last on the way in.`,
    `Decorators change runtime behaviour, never the declared type of a class.`
  ],
  metaTitle: `TypeScript Decorators: Standard vs Experimental`,
  metaDescription: `Learn TypeScript decorators from zero: wrap functions by hand, write a first decorator, compare standard and experimentalDecorators, and trace run order.`,
  keywords: [
    `typescript decorators`,
    `experimentalDecorators`,
    `standard decorators`,
    `decorator evaluation order`,
    `first decorator typescript`,
    `emitDecoratorMetadata`,
    `tc39 decorators`,
    `decorator context`
  ],
  level: `intermediate`,
  readTime: 34,
  updated: `2026-12-25`,
  versions: `TypeScript 5.0.4 (strict) · verified on Node.js 20.20.1 · standard decorators need TypeScript 5.0+`,
  prerequisites: [
    `Classes: methods, fields, static members and the this keyword.`,
    `Closures and functions that return functions.`,
    `Generic functions at reading level, because decorator signatures use them.`
  ],
  commonMistakes: [
    `Mixing the two systems: three parameters in a project without the flag, or a context parameter in a project with it.`,
    `Expecting the decorator body to run on each call. It runs once, when the class is defined.`,
    `Returning an arrow function from a method decorator and losing this.`,
    `Forgetting the parentheses of a factory, so the factory is treated as the decorator.`,
    `Stacking a cache above an access check, which lets cached answers bypass the check.`,
    `Expecting members added by a decorator to show up in the type of the class.`,
    `Enabling emitDecoratorMetadata and waiting for types at runtime without loading a metadata library.`
  ],
  bestPractices: [
    `Write down next to each shared decorator which system it targets.`,
    `Type the context as narrowly as possible, so that misuse fails at the @ line.`,
    `Preserve argument and return types with type parameters instead of falling back to any.`,
    `Keep decorators small and put the real logic into a function that you can test on its own.`,
    `Avoid I/O and heavy work in decorator bodies, because they run on import.`,
    `Name decorators after what they do for the reader, such as audited or listed.`,
    `Prefer an explicit call when the concern appears only once or twice.`
  ],
  faq: [
    {
      question: `Should I enable experimentalDecorators in a new project?`,
      answer: `Only when a framework or library needs it. Angular 16 and NestJS do. For your own code in TypeScript 5.0 or later the standard system works without a flag and has better types.`
    },
    {
      question: `Can I use decorators on plain functions?`,
      answer: `No, in neither system. They are limited to classes and class members, and TypeScript reports TS1206 elsewhere. Wrap the function by hand instead, which takes about the same number of lines.`
    },
    {
      question: `Do decorators exist in plain JavaScript?`,
      answer: `They are a TC39 proposal that has reached stage 3, which means the design is considered settled. Node 20 cannot run the syntax yet, so TypeScript translates it into ordinary function calls.`
    },
    {
      question: `Do decorators slow down my program?`,
      answer: `The decorator itself runs once per class at startup. If it returns a wrapper, every call goes through one more function, which rarely matters. What the wrapper does, such as logging or cloning, matters far more than the wrapping.`
    }
  ],
  furtherReading: [
    {
      label: `TypeScript 5.0 release notes: Decorators`,
      url: `https://www.typescriptlang.org/docs/handbook/release-notes/typescript-5-0.html`
    },
    {
      label: `TypeScript Handbook: Decorators (legacy)`,
      url: `https://www.typescriptlang.org/docs/handbook/decorators.html`
    },
    {
      label: `TSConfig reference: experimentalDecorators`,
      url: `https://www.typescriptlang.org/tsconfig#experimentalDecorators`
    },
    {
      label: `TC39 proposal: Decorators`,
      url: `https://github.com/tc39/proposal-decorators`
    }
  ],
  related: [
    {
      label: `Class Decorators`,
      path: `/typescript/v1/decorators/classDecorators`,
      lessonId: `class-decorators`
    },
    {
      label: `Method Decorators`,
      path: `/typescript/v1/decorators/methodDecorators`,
      lessonId: `method-decorators`
    },
    {
      label: `Decorator Factories`,
      path: `/typescript/v1/decorators/decoratorFactories`,
      lessonId: `decorator-factories`
    },
    {
      label: `Composition over Inheritance`,
      path: `/typescript/v1/mixins/compositionOverInheritance`,
      lessonId: `composition-over-inheritance`
    }
  ],
  previous: {
    label: `Merging Namespaces`,
    path: `/typescript/v1/namespaces/mergingNamespaces`,
    lessonId: `merging-namespaces`
  },
  next: {
    label: `Class Decorators`,
    path: `/typescript/v1/decorators/classDecorators`,
    lessonId: `class-decorators`
  },
  topics: [
    {
      heading: `1. Wrapping behaviour by hand first`,
      level: `beginner`,
      estimatedWords: 599,
      subtopics: [
        {
          heading: `1.1 Keeping parameters and return types intact`,
          level: `beginner`
        },
        {
          heading: `1.2 Why this gets awkward with class methods`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `2. Writing your first decorator`,
      level: `beginner`,
      estimatedWords: 592,
      subtopics: [
        {
          heading: `2.1 The two arguments of a standard decorator`,
          level: `beginner`
        },
        {
          heading: `2.2 Where an @ sign is allowed`,
          level: `beginner`
        }
      ]
    },
    {
      heading: `3. Two decorator systems behind one syntax`,
      level: `intermediate`,
      estimatedWords: 626,
      subtopics: [
        {
          heading: `3.1 What experimentalDecorators and emitDecoratorMetadata do`,
          level: `intermediate`
        },
        {
          heading: `3.2 When a decorator meets the wrong system`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `4. Every kind of decorator at a glance`,
      level: `intermediate`,
      estimatedWords: 499,
      subtopics: [
        {
          heading: `4.1 One decorator for several kinds`,
          level: `intermediate`
        },
        {
          heading: `4.2 A decorator with parentheses is a factory`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `5. The order in which decorators run`,
      level: `advanced`,
      estimatedWords: 555,
      subtopics: [
        {
          heading: `5.1 Stacked decorators read from the bottom`,
          level: `intermediate`
        },
        {
          heading: `5.2 The legacy system uses another sequence`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `6. What it costs and when to skip it`,
      level: `advanced`,
      estimatedWords: 523,
      subtopics: [
        {
          heading: `6.1 A decorator cannot change the visible type`,
          level: `intermediate`
        },
        {
          heading: `6.2 Choosing between a decorator and a plain function`,
          level: `advanced`
        }
      ]
    }
  ],
  miniProjectTitle: `Workshop job board`,
  exerciseCount: 3,
  interviewCount: 4
};
