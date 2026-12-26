import { ILessonOutline } from '../../ts-lesson/ts-lesson-outline.interface';

export const lessonPart: ILessonOutline = {
  slug: `composition-over-inheritance`,
  course: `TypeScript`,
  module: `Mixins`,
  order: 56,
  title: `Composition over Inheritance in TypeScript: Refactoring Class Hierarchies`,
  subtitle: `Take a class tree that fights back, turn it into small exchangeable pieces step by step, and learn to tell when you should leave the tree alone.`,
  introduction: [
    `Composition over inheritance in TypeScript is advice you hear in code reviews long before anybody shows you what to do with the four subclasses you already have. The slogan is right more often than not. It is useless without two things: a way to get from here to there without breaking the program, and an honest look at what you pay.`,
    `Picture a class called DiscountedPriorityOrder. Its parent is PriorityOrder, whose parent is Order. Now the shop wants discounts on normal orders as well. There is nowhere to put that without copying code, because the family tree says discounts live below priority. The feature is trivial. The structure makes it expensive.`,
    `This lesson works on existing hierarchies. You will learn the signals that a tree should be taken apart, move behaviour out in steps that keep the tests green, replace overriding with strategies and layers of subclasses with wrapping objects. Then you look at the other side: what gets worse after the change, and where a subclass is still the best answer.`
  ],
  summary: [
    `Inheritance binds at compile time to one parent. Composition binds at runtime to any part that fits the type.`,
    `Feature words in class names, throwing overrides and flags for one child are the signals to act on.`,
    `Move step by step: name what varies, inject it, empty the subclasses, replace them with factories.`,
    `Strategies change a step inside a method. Wrappers add something around a whole call.`,
    `A wrapped object's own calls do not pass through the wrapper, and that difference is invisible to the compiler.`,
    `You pay with indirection and assembly code, so keep simple hierarchies, errors and framework classes as they are.`
  ],
  metaTitle: `Composition over Inheritance in TypeScript Explained`,
  metaDescription: `Refactor TypeScript class hierarchies into composition: strategies, decorator objects, safe migration steps, honest trade-offs and when inheritance still wins.`,
  keywords: [
    `composition over inheritance typescript`,
    `refactor inheritance to composition`,
    `strategy pattern typescript`,
    `decorator pattern typescript`,
    `favor composition`,
    `subclass explosion`,
    `delegation vs inheritance`,
    `typescript design patterns`
  ],
  level: `advanced`,
  readTime: 41,
  updated: `2026-12-25`,
  versions: `TypeScript 5.0.4 (strict) · verified on Node.js 20.20.1`,
  prerequisites: [
    `Class inheritance in TypeScript, including super, override and abstract classes.`,
    `Interfaces and function types.`,
    `The Composition lesson, or practice with passing objects into constructors.`
  ],
  commonMistakes: [
    `Extending a class to get at its helper methods, and publishing its whole interface along the way.`,
    `Rewriting the entire tree at once without a record of what the old code returned.`,
    `Wrapping an object when the behaviour to change is called from inside it.`,
    `Handing the whole parent object to a strategy, which recreates the old coupling.`,
    `Forgetting instanceof checks for classes you are about to remove.`,
    `Spreading a class instance to build a wrapper and losing its methods.`,
    `Creating interfaces and parts for variation that nobody has asked for.`
  ],
  bestPractices: [
    `Let a second real use case trigger the refactoring, not a principle.`,
    `Pin the behaviour with tests, then change the structure in steps that compile.`,
    `Use a function type for a rule with one method and an interface for rules that belong together.`,
    `Assemble parts and layers in one named factory function.`,
    `Keep wrapped interfaces small enough that forwarding stays trivial.`,
    `Share stateless parts, and create a new instance for those with memory.`,
    `Leave inheritance in place for errors, framework base classes and shallow designs meant for extension.`
  ],
  faq: [
    {
      question: `Should I convert every hierarchy I find?`,
      answer: `No. Convert when a change is hard because of the tree, for example when a feature is needed on two branches. A small stable hierarchy that nobody curses can stay.`
    },
    {
      question: `Is the decorator pattern the same as TypeScript decorators?`,
      answer: `No. The pattern wraps an object at runtime with another object of the same interface. The @ syntax runs a function on a class or its members when the class is defined, and affects all instances.`
    },
    {
      question: `Does composition make code slower?`,
      answer: `Hardly ever in a way you can measure. There is one more call per part and a few more objects. Only in very hot loops with many layers is it worth looking at a profile.`
    }
  ],
  furtherReading: [
    {
      label: `TypeScript Handbook: Classes`,
      url: `https://www.typescriptlang.org/docs/handbook/2/classes.html`
    },
    {
      label: `TypeScript Handbook: More on Functions`,
      url: `https://www.typescriptlang.org/docs/handbook/2/functions.html`
    },
    {
      label: `TypeScript 4.9 release notes: satisfies`,
      url: `https://www.typescriptlang.org/docs/handbook/release-notes/typescript-4-9.html`
    },
    {
      label: `MDN: Classes reference`,
      url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes`
    },
    {
      label: `Node.js: Events`,
      url: `https://nodejs.org/docs/latest-v20.x/api/events.html`
    }
  ],
  related: [
    {
      label: `Composition`,
      path: `/typescript/v1/ooProgramming/composition`,
      lessonId: `composition`
    },
    {
      label: `Inheritance`,
      path: `/typescript/v1/classes/inheritance`,
      lessonId: `inheritance`
    },
    {
      label: `Mixins`,
      path: `/typescript/v1/mixins`,
      lessonId: `mixins`
    },
    {
      label: `Method Overriding`,
      path: `/typescript/v1/methodsM/methodOverriding`,
      lessonId: `method-overriding`
    }
  ],
  previous: {
    label: `Mixins`,
    path: `/typescript/v1/mixins`,
    lessonId: `mixins`
  },
  next: {
    label: `Contextual typing`,
    path: `/typescript/v1/typeInference/contextualTyping`,
    lessonId: `contextual-typing`
  },
  topics: [
    {
      heading: `1. What the advice is really about`,
      level: `beginner`,
      estimatedWords: 512,
      subtopics: [
        {
          heading: `1.1 Signals that a tree wants to come apart`,
          level: `beginner`
        },
        {
          heading: `1.2 What a subclass exposes without asking`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `2. Refactoring a hierarchy in safe steps`,
      level: `intermediate`,
      estimatedWords: 509,
      subtopics: [
        {
          heading: `2.1 Moving parent state to the part that uses it`,
          level: `intermediate`
        },
        {
          heading: `2.2 Keeping instanceof callers alive during the move`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `3. Strategies in place of overridden methods`,
      level: `intermediate`,
      estimatedWords: 476,
      subtopics: [
        {
          heading: `3.1 Selecting a strategy by name`,
          level: `intermediate`
        },
        {
          heading: `3.2 Strategies with several methods or memory`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `4. Wrapping objects instead of stacking subclasses`,
      level: `advanced`,
      estimatedWords: 494,
      subtopics: [
        {
          heading: `4.1 Choosing the order of the layers`,
          level: `intermediate`
        },
        {
          heading: `4.2 A wrapper that is only partly different`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `5. What the composed version costs`,
      level: `advanced`,
      estimatedWords: 479,
      subtopics: [
        {
          heading: `5.1 The lost self-call`,
          level: `advanced`
        },
        {
          heading: `5.2 Forwarding code and how much is acceptable`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `6. When inheritance is the right tool`,
      level: `advanced`,
      estimatedWords: 464,
      subtopics: [
        {
          heading: `6.1 Custom errors`,
          level: `intermediate`
        },
        {
          heading: `6.2 Frameworks that expect a base class`,
          level: `advanced`
        }
      ]
    }
  ],
  miniProjectTitle: `Festival payroll without the family tree`,
  exerciseCount: 4,
  interviewCount: 4
};
