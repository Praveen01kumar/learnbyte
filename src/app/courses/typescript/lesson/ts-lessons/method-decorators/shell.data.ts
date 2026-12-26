import { ILessonOutline } from '../../ts-lesson/ts-lesson-outline.interface';

export const lessonPart: ILessonOutline = {
  slug: `method-decorators`,
  course: `TypeScript`,
  module: `Decorators`,
  order: 51,
  title: `TypeScript Method Decorators: Wrap, Type and Test Method Behaviour`,
  subtitle: `Wrap methods without losing their types, bind them, cache them, guard getters, and read the descriptor-based version used by NestJS.`,
  introduction: [
    `TypeScript method decorators wrap a method where it is written. Of all decorator kinds this is the one you will write yourself most often, because methods are where the repeated chores live: retry this call, check a permission, remember the last result, refuse to run twice.`,
    `Writing one is easy. Writing one that does not damage the method takes more care. A sloppy wrapper loses this, swallows the return value, turns the parameters into any, or reports success before an async method has finished. None of those mistakes is loud.`,
    `So this lesson goes through the parts in that order: what comes in, how to keep the types, how to use addInitializer for per-instance work, how getters and private methods differ, and finally the descriptor-based legacy version. Unless a snippet says legacy, it uses the standard system and needs no flag.`
  ],
  summary: [
    `A method decorator gets the method once and may hand back a function that takes its place on the prototype.`,
    `Type parameters for this, arguments and result keep the decorated method exactly as strict as before.`,
    `addInitializer runs per instance, before the fields have values, and is the tool for binding and subscribing.`,
    `Getters and setters have their own kinds, and standard decorators reach static and #private methods as well.`,
    `The legacy version works through a property descriptor, which you change or replace.`,
    `Good wrappers wait for promises, let errors through and keep state per instance.`
  ],
  metaTitle: `TypeScript Method Decorators With Typed Examples`,
  metaDescription: `Write TypeScript method decorators that keep argument and return types, bind this, handle async methods and accessors, and work with legacy descriptors.`,
  keywords: [
    `typescript method decorators`,
    `method decorator`,
    `ClassMethodDecoratorContext`,
    `PropertyDescriptor`,
    `TypedPropertyDescriptor`,
    `autobind decorator`,
    `memoize decorator`,
    `getter decorator`
  ],
  level: `intermediate`,
  readTime: 37,
  updated: `2026-12-25`,
  versions: `TypeScript 5.0.4 (strict) · verified on Node.js 20.20.1 · standard method decorators need TypeScript 5.0+`,
  prerequisites: [
    `The decorators lesson, above all the difference between the two systems.`,
    `How this is decided by the way a function is called, and what call and bind do.`,
    `Generic functions with rest parameters.`,
    `Promises and async functions for the later examples.`
  ],
  commonMistakes: [
    `Returning an arrow function as the replacement.`,
    `Forgetting to return the result of the original method.`,
    `Running the "after" part of a wrapper before an async method has finished.`,
    `Sharing one variable between all instances where each needs its own.`,
    `Reading field values inside an addInitializer callback, before the fields are set.`,
    `Reading descriptor.value inside a legacy wrapper instead of saving the original first.`,
    `Using any for arguments and result and losing the checks at every call.`
  ],
  bestPractices: [
    `Begin with the general signature of This, Args and Return, and narrow only what the wrapper really uses.`,
    `Pass this, all arguments and the result through, and let errors out with their cause.`,
    `Give each decorator one job and combine several when needed.`,
    `Put access checks above caches and logs in a stack.`,
    `Use TypedPropertyDescriptor in the legacy system.`,
    `Keep secrets and personal data out of logging decorators.`,
    `Test the wrapper once on a small class made for the purpose.`
  ],
  faq: [
    {
      question: `Can I put a method decorator on an arrow function field?`,
      answer: `No. That is a field, its decorator receives undefined instead of a function, and a method decorator is rejected with TS1240. Turn it into a method, or write a field decorator that wraps the initial value.`
    },
    {
      question: `Does an overriding method keep the decorator of the parent?`,
      answer: `No. The subclass method is a new function without the wrapper. If it calls super, the parent part still runs decorated. Repeat the decorator on the override if you need it there.`
    },
    {
      question: `Should logging be a decorator?`,
      answer: `It is a reasonable use, since it is independent of the method and repeats often. Print the method name and perhaps the duration, and be careful with arguments and results, because they may contain personal data.`
    },
    {
      question: `What is the difference between call and apply in a wrapper?`,
      answer: `None that matters for the result. call takes the arguments one by one, apply takes an array. With a spread both work, so choose one and stay with it.`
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
      label: `MDN: Object.defineProperty`,
      url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/defineProperty`
    },
    {
      label: `MDN: Function.prototype.call`,
      url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Function/call`
    }
  ],
  related: [
    {
      label: `Decorators`,
      path: `/typescript/v1/decorators`,
      lessonId: `decorators`
    },
    {
      label: `Decorator Factories`,
      path: `/typescript/v1/decorators/decoratorFactories`,
      lessonId: `decorator-factories`
    },
    {
      label: `Declaring this in a Function`,
      path: `/typescript/v1/advance/declaringThisInFunction`,
      lessonId: `declaring-this-in-function`
    },
    {
      label: `Methods`,
      path: `/typescript/v1/classes/methods`,
      lessonId: `methods`
    }
  ],
  previous: {
    label: `Class Decorators`,
    path: `/typescript/v1/decorators/classDecorators`,
    lessonId: `class-decorators`
  },
  next: {
    label: `Property Decorators`,
    path: `/typescript/v1/decorators/propertyDecorators`,
    lessonId: `property-decorators`
  },
  topics: [
    {
      heading: `1. Anatomy of a method decorator`,
      level: `beginner`,
      estimatedWords: 571,
      subtopics: [
        {
          heading: `1.1 Naming the owner with the This parameter`,
          level: `beginner`
        },
        {
          heading: `1.2 Decorating async methods`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `2. Keeping the exact signature`,
      level: `intermediate`,
      estimatedWords: 507,
      subtopics: [
        {
          heading: `2.1 Changing arguments before the call`,
          level: `intermediate`
        },
        {
          heading: `2.2 Linking the context to the method`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `3. Per-instance work with addInitializer`,
      level: `intermediate`,
      estimatedWords: 473,
      subtopics: [
        {
          heading: `3.1 Binding a method to its instance`,
          level: `intermediate`
        },
        {
          heading: `3.2 State per instance in a WeakMap`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `4. Getters, setters, static and private methods`,
      level: `intermediate`,
      estimatedWords: 435,
      subtopics: [
        {
          heading: `4.1 Checking values in a setter`,
          level: `intermediate`
        },
        {
          heading: `4.2 Private and static members`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `5. Legacy method decorators and descriptors`,
      level: `advanced`,
      estimatedWords: 485,
      subtopics: [
        {
          heading: `5.1 Returning a new descriptor`,
          level: `intermediate`
        },
        {
          heading: `5.2 Collecting routes the NestJS way`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `6. Building decorators that survive production`,
      level: `advanced`,
      estimatedWords: 449,
      subtopics: [
        {
          heading: `6.1 Caching results by argument`,
          level: `advanced`
        },
        {
          heading: `6.2 Testing a decorated method`,
          level: `advanced`
        }
      ]
    }
  ],
  miniProjectTitle: `Guarded meter readings`,
  exerciseCount: 3,
  interviewCount: 4
};
