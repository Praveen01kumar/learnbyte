import { ILessonOutline } from '../../ts-lesson/ts-lesson-outline.interface';

export const lessonPart: ILessonOutline = {
  slug: `decorator-factories`,
  course: `TypeScript`,
  module: `Decorators`,
  order: 54,
  title: `TypeScript Decorator Factories: Options, Typing and Composition`,
  subtitle: `Pass settings to decorators, let the compiler check them against the method, and combine small factories into one readable line.`,
  introduction: [
    `TypeScript decorator factories are what you write as soon as a decorator needs a setting. A plain decorator cannot take any: the runtime decides its arguments. So you write a function that takes your settings and returns the decorator. @Retry(3), @Column("Total") and @Component({...}) are all calls of such functions.`,
    `The mechanism fits into one sentence, and you have met small factories in the lessons before this one. What deserves its own lesson is everything around it. Which part runs when? How do you make the compiler reject a fallback value of the wrong type? How do you turn four decorators that always appear together into one?`,
    `We look at the standard system first and at the legacy one in its own topic, since the outer function is the same in both and only the inner one changes. The last topic is about factories that other people will use: checking options early, optional parentheses and one factory for both systems.`
  ],
  summary: [
    `A factory is a function that takes settings and returns a decorator; the parentheses after the @ show that it was called.`,
    `The three layers run at different times: settings and decoration at definition, the replacement at each call.`,
    `Type parameters used by a setting live on the outer layer, the others on the inner one, and the compiler compares the result with the decorated member.`,
    `Legacy factories differ only in the arguments of the inner function.`,
    `Composition walks the list from the end, so the first entry is the outermost, like the top line of a stack.`,
    `Public factories check their settings early, share state deliberately and keep the simple case simple.`
  ],
  metaTitle: `TypeScript Decorator Factories: Options and Types`,
  metaDescription: `Build TypeScript decorator factories with typed options and defaults, infer types from the method, compose several into one, and support both systems.`,
  keywords: [
    `typescript decorator factory`,
    `decorator factories`,
    `decorator with parameters`,
    `decorator options`,
    `compose decorators`,
    `applyDecorators`,
    `generic decorator`,
    `decorator overloads`
  ],
  level: `advanced`,
  readTime: 38,
  updated: `2026-12-25`,
  versions: `TypeScript 5.0.4 (strict) · verified on Node.js 20.20.1 · standard decorators need TypeScript 5.0+`,
  prerequisites: [
    `The decorators lesson and the method decorators lesson.`,
    `Closures, because a factory is one closure inside another.`,
    `Generics with constraints and inference from arguments.`
  ],
  commonMistakes: [
    `Forgetting the parentheses, so that the factory receives the method as its settings.`,
    `Declaring This, Args and Return on the outer function, so that a decorator stored in a constant fits almost nothing.`,
    `Keeping a counter in the settings layer and being surprised that all instances share it.`,
    `Accepting any setting and failing at the first call instead of at definition.`,
    `Combining with reduce and getting the reverse order.`,
    `Returning one mutable default object from a fallback factory to every caller.`,
    `Trying to change behaviour at runtime with a setting that was evaluated once at class definition.`
  ],
  bestPractices: [
    `Use an options object with a named interface as soon as there are two settings.`,
    `Check settings when the class is defined and name the decorated member in the error.`,
    `Let the setting fix a type and have the compiler compare it with the method.`,
    `Give frequently repeated stacks one name from your domain.`,
    `Hide shared state in a function that creates the decorators, rather than in a global.`,
    `Choose one rule about parentheses for the project and document it.`,
    `Test combined decorators for order, not only for the final result.`
  ],
  faq: [
    {
      question: `Should every decorator be a factory, for consistency?`,
      answer: `Some teams do that so nobody has to think about parentheses. Angular does it too: @Injectable() has them even without options. It is a fair rule within a project. Mixing both styles without a rule causes the typical forgotten parentheses.`
    },
    {
      question: `Can a decorator factory be async?`,
      answer: `No. The expression after the @ must yield a function at once, and a promise is not one. Load asynchronous settings before the module with the class is imported, or read them inside the wrapper of an async method.`
    },
    {
      question: `Can settings refer to the class itself?`,
      answer: `Not directly in member decorators, since the class does not exist while the expressions are evaluated. Pass an arrow function that returns the class and call it later. That is the reason for the forwardRef helpers in Angular and NestJS.`
    }
  ],
  furtherReading: [
    {
      label: `TypeScript 5.0 release notes: Decorators`,
      url: `https://www.typescriptlang.org/docs/handbook/release-notes/typescript-5-0.html`
    },
    {
      label: `TypeScript Handbook: Decorator Factories (legacy)`,
      url: `https://www.typescriptlang.org/docs/handbook/decorators.html#decorator-factories`
    },
    {
      label: `NestJS: Decorator composition`,
      url: `https://docs.nestjs.com/custom-decorators#decorator-composition`
    },
    {
      label: `MDN: Array.prototype.reduceRight`,
      url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/reduceRight`
    }
  ],
  related: [
    {
      label: `Decorators`,
      path: `/typescript/v1/decorators`,
      lessonId: `decorators`
    },
    {
      label: `Method Decorators`,
      path: `/typescript/v1/decorators/methodDecorators`,
      lessonId: `method-decorators`
    },
    {
      label: `Generic functions`,
      path: `/typescript/v1/generics/genericFunctions`,
      lessonId: `generic-functions`
    },
    {
      label: `Mixins`,
      path: `/typescript/v1/mixins`,
      lessonId: `mixins`
    }
  ],
  previous: {
    label: `Parameter Decorators`,
    path: `/typescript/v1/decorators/parameterDecorators`,
    lessonId: `parameter-decorators`
  },
  next: {
    label: `Mixins`,
    path: `/typescript/v1/mixins`,
    lessonId: `mixins`
  },
  topics: [
    {
      heading: `1. Calling a function to get a decorator`,
      level: `beginner`,
      estimatedWords: 533,
      subtopics: [
        {
          heading: `1.1 Factory settings with fallbacks`,
          level: `beginner`
        },
        {
          heading: `1.2 Which layer runs when`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `2. Letting the compiler check settings against the method`,
      level: `intermediate`,
      estimatedWords: 597,
      subtopics: [
        {
          heading: `2.1 Naming a member of the class as a setting`,
          level: `advanced`
        },
        {
          heading: `2.2 Callbacks as settings`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `3. Factories in the legacy system`,
      level: `intermediate`,
      estimatedWords: 510,
      subtopics: [
        {
          heading: `3.1 Options in the style of a component`,
          level: `intermediate`
        },
        {
          heading: `3.2 A registry behind the factory`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `4. Combining several decorators into one`,
      level: `intermediate`,
      estimatedWords: 484,
      subtopics: [
        {
          heading: `4.1 The legacy version, known as applyDecorators`,
          level: `intermediate`
        },
        {
          heading: `4.2 Switching a decorator off`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `5. Designing factories for other people`,
      level: `advanced`,
      estimatedWords: 708,
      subtopics: [
        {
          heading: `5.1 Making the parentheses optional`,
          level: `advanced`
        },
        {
          heading: `5.2 A factory that creates factories`,
          level: `advanced`
        },
        {
          heading: `5.3 One factory for both decorator systems`,
          level: `advanced`
        }
      ]
    }
  ],
  miniProjectTitle: `Feature toolkit for a ticket shop`,
  exerciseCount: 3,
  interviewCount: 4
};
