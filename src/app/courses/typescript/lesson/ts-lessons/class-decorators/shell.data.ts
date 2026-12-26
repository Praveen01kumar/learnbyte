import { ILessonOutline } from '../../ts-lesson/ts-lesson-outline.interface';

export const lessonPart: ILessonOutline = {
  slug: `class-decorators`,
  course: `TypeScript`,
  module: `Decorators`,
  order: 50,
  title: `TypeScript Class Decorators: Register, Extend and Replace Classes`,
  subtitle: `Use class decorators to register, freeze, extend or replace a class, in the standard system and in the legacy one that Angular and NestJS rely on.`,
  introduction: [
    `TypeScript class decorators sit directly above a class and get the finished class in their hands. Everything inside it has been built by then: methods, accessors, decorated members. That position makes them the right place for jobs that concern the class as a whole, such as adding it to a registry, locking it, or wrapping its construction.`,
    `Without them you end up with a second list somewhere. Somebody writes a new exporter class, forgets to add it to exporters.ts, and the feature is "deployed" but cannot be reached. A decorator puts the registration where the class is, so forgetting it at least becomes visible.`,
    `We start with decorators that only look at the class, go on to those that return another one, and then do the same in the legacy system that you meet in Angular 16 and NestJS. The last part deals with what replacing a class breaks: its name, its identity and a few assumptions in your own code.`
  ],
  summary: [
    `A class decorator runs once with the finished class and either leaves it alone or returns a replacement.`,
    `Observing decorators register or describe a class. They are simple, safe and by far the most common.`,
    `Replacements are mostly subclasses built on a constructor type with any[], and they must stay assignable to the original.`,
    `The legacy version gets the constructor and nothing else, which is why frameworks combine it with a metadata store.`,
    `Replacing a class affects its name and anything that stored the original, while instanceof and self references keep working.`,
    `Static fields are readable directly in the legacy system, and only from addInitializer in the standard one.`
  ],
  metaTitle: `TypeScript Class Decorators: Standard and Legacy Guide`,
  metaDescription: `See how TypeScript class decorators register, seal, extend or replace a class, how to type them, and how the legacy version stores metadata for frameworks.`,
  keywords: [
    `typescript class decorators`,
    `class decorator`,
    `ClassDecoratorContext`,
    `replace class decorator`,
    `mixin constructor type`,
    `experimentalDecorators class`,
    `decorator metadata`,
    `addInitializer`
  ],
  level: `intermediate`,
  readTime: 30,
  updated: `2026-12-25`,
  versions: `TypeScript 5.0.4 (strict) · verified on Node.js 20.20.1 · standard class decorators need TypeScript 5.0+`,
  prerequisites: [
    `The decorators lesson: the @ syntax, the two systems and the order of evaluation.`,
    `Classes with inheritance, static members and constructors.`,
    `Generic constraints with extends.`
  ],
  commonMistakes: [
    `Expecting a member added by the replacement class to be visible in the type.`,
    `Constraining the constructor with unknown[] or string[] and running into TS2545.`,
    `Reading static fields in the body of a standard class decorator and getting undefined.`,
    `Losing the class name after replacement and wondering about empty names in logs.`,
    `Stacking a registering decorator below a replacing one, so the registry keeps the original.`,
    `Registering classes in files that no other file imports.`,
    `Assuming that a subclass is decorated because its parent is.`
  ],
  bestPractices: [
    `Prefer decorators that observe or register, and replace a class only when there is no simpler way.`,
    `Constrain the class parameter to the shape you really use, so that mistakes are reported at the @ line.`,
    `Keep metadata in a WeakMap behind one read function.`,
    `Copy the original name to the replacement class.`,
    `Put the real work into a plain function and keep the decorator thin, which also makes testing easy.`,
    `Refuse duplicate registrations with an error that names both parties.`,
    `Say in a comment or in the docs which decorator system a shared decorator needs.`
  ],
  faq: [
    {
      question: `Can a class decorator change constructor parameters?`,
      answer: `Not as far as the types are concerned. A replacement can treat the arguments differently at runtime, but callers are still checked against the constructor in the source. Changing the meaning of arguments behind their back is a bad idea anyway.`
    },
    {
      question: `Does a class decorator run for every new instance?`,
      answer: `No. It runs once, when the class is defined. To do something per instance, return a subclass whose constructor contains the extra work.`
    },
    {
      question: `Can I decorate an abstract class?`,
      answer: `Yes, if the decorator accepts it. A parameter typed as abstract new (...args: any[]) => object takes both abstract and concrete classes, while the version without abstract rejects them.`
    },
    {
      question: `Is a class decorator the same as inheritance?`,
      answer: `No, although a replacing decorator uses inheritance internally. With extends the subclass author chooses a parent, and the type shows it. With a decorator the original class is swapped and its type stays as declared.`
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
      label: `TypeScript Handbook: Mixins`,
      url: `https://www.typescriptlang.org/docs/handbook/mixins.html`
    },
    {
      label: `MDN: WeakMap`,
      url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/WeakMap`
    },
    {
      label: `TC39 proposal: Decorators`,
      url: `https://github.com/tc39/proposal-decorators`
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
      label: `Mixins`,
      path: `/typescript/v1/mixins`,
      lessonId: `mixins`
    },
    {
      label: `Classes`,
      path: `/typescript/v1/classes`,
      lessonId: `classes`
    }
  ],
  previous: {
    label: `Decorators`,
    path: `/typescript/v1/decorators`,
    lessonId: `decorators`
  },
  next: {
    label: `Method Decorators`,
    path: `/typescript/v1/decorators/methodDecorators`,
    lessonId: `method-decorators`
  },
  topics: [
    {
      heading: `1. Observing a class without changing it`,
      level: `beginner`,
      estimatedWords: 549,
      subtopics: [
        {
          heading: `1.1 Requiring a shape from the decorated class`,
          level: `beginner`
        },
        {
          heading: `1.2 Static fields are not there yet`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `2. Returning a replacement class`,
      level: `intermediate`,
      estimatedWords: 582,
      subtopics: [
        {
          heading: `2.1 The constructor rule behind TS2545`,
          level: `intermediate`
        },
        {
          heading: `2.2 Replacing construction with a Proxy`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `3. Class decorators with experimentalDecorators`,
      level: `intermediate`,
      estimatedWords: 502,
      subtopics: [
        {
          heading: `3.1 Extending a class the legacy way`,
          level: `intermediate`
        },
        {
          heading: `3.2 Locking the prototype`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `4. Storing metadata about a class`,
      level: `intermediate`,
      estimatedWords: 536,
      subtopics: [
        {
          heading: `4.1 Building something from the metadata`,
          level: `intermediate`
        },
        {
          heading: `4.2 What subclasses inherit from a decorator`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `5. What a replaced class breaks`,
      level: `advanced`,
      estimatedWords: 547,
      subtopics: [
        {
          heading: `5.1 Which class does the name refer to inside`,
          level: `advanced`
        },
        {
          heading: `5.2 Applying a decorator by hand`,
          level: `advanced`
        }
      ]
    }
  ],
  miniProjectTitle: `Plugin host for a photo editor`,
  exerciseCount: 3,
  interviewCount: 4
};
