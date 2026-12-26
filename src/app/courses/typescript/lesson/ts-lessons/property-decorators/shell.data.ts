import { ILessonOutline } from '../../ts-lesson/ts-lesson-outline.interface';

export const lessonPart: ILessonOutline = {
  slug: `property-decorators`,
  course: `TypeScript`,
  module: `Decorators`,
  order: 52,
  title: `TypeScript Property Decorators: Fields, Accessors and the Legacy Trap`,
  subtitle: `Learn what a decorator on a field can really do, when you need an accessor instead, and why legacy property decorators suddenly stop working.`,
  introduction: [
    `TypeScript property decorators look like the simplest kind. A field, an @ sign in front, done. Then you write your first one, try to check every value that is assigned, and nothing happens on the second assignment. The decorator is not broken. A field gives it much less to work with than you would think.`,
    `The reason is timing. When the decorator runs, the class exists and no object does. There is no value to look at and no assignment to watch, only a name and the promise of a value later. Every design in this lesson is a way of dealing with that.`,
    `You will see the three honest options: change the initial value, switch to an accessor field if you need to watch writes, or write the name down and let other code do the work. After that comes the legacy system, where Angular's @Input and most validation libraries live, including a compiler option that can disable such decorators without a word.`
  ],
  summary: [
    `A field decorator runs before any object exists, so it can only shape the initial value or take notes.`,
    `The accessor keyword gives a decorator control over get, set and init, and therefore over every write.`,
    `Markers combined with access.get or a list per class drive exports, masking and validation without changing the data.`,
    `Legacy property decorators get the prototype and a name, nothing else, and their return value is ignored.`,
    `useDefineForClassFields decides whether legacy accessors on the prototype work at all.`,
    `design:type gives a rough runtime picture of declared types and falls back to Object for interfaces.`
  ],
  metaTitle: `TypeScript Property Decorators and Accessor Fields`,
  metaDescription: `Understand TypeScript property decorators: change initial values, watch writes with accessor fields, collect validation rules and avoid the define-fields trap.`,
  keywords: [
    `typescript property decorators`,
    `field decorator`,
    `ClassFieldDecoratorContext`,
    `accessor decorator`,
    `ClassAccessorDecoratorTarget`,
    `useDefineForClassFields decorators`,
    `validation decorator`,
    `design:type metadata`
  ],
  level: `intermediate`,
  readTime: 31,
  updated: `2026-12-25`,
  versions: `TypeScript 5.0.4 (strict) · verified on Node.js 20.20.1 · standard field and accessor decorators need TypeScript 5.0+, the accessor keyword 4.9+`,
  prerequisites: [
    `The decorators lesson with its overview of both systems.`,
    `Class fields and when their initial values are assigned.`,
    `Getters and setters, and what an object literal with get and set looks like.`
  ],
  commonMistakes: [
    `Expecting a decorator on a plain field to notice later assignments.`,
    `Checking values in set and forgetting the initial value, which only init sees.`,
    `Writing to this.name inside the set of the same accessor, which never ends.`,
    `Reading the value of a property from the target in a legacy decorator.`,
    `Keeping one shared value in the closure of a legacy accessor, so all objects show the same content.`,
    `Overlooking useDefineForClassFields when a legacy property decorator has no effect.`,
    `Relying on emitted type metadata for interfaces and unions, which arrive as Object.`
  ],
  bestPractices: [
    `Decide first whether anything must happen after construction. Only then choose between field and accessor.`,
    `Let markers store names or access functions, and keep the work in one separate reader.`,
    `Share one check function between init and set.`,
    `Keep per-instance values in the accessor's own storage or in a WeakMap.`,
    `Validate at the border of your system with an explicit call, whatever the decorators look like.`,
    `Annotate decorated properties explicitly if a framework reads design:type.`,
    `Prefer union types and readonly where a compile-time rule is enough.`
  ],
  faq: [
    {
      question: `Is there a difference between a field and a property decorator?`,
      answer: `Only in the wording. The standard says field, the older TypeScript documentation says property, and the compiler messages also say property. Both mean a decorator on a class field.`
    },
    {
      question: `Can a decorator make a field readonly?`,
      answer: `Not for the type checker. An accessor decorator can throw in set, which stops writes at runtime. Use the readonly modifier for the compile-time side, or both when outside code is involved.`
    },
    {
      question: `Do accessor fields work with JSON.stringify?`,
      answer: `Not by themselves. The getter lives on the prototype and JSON.stringify only looks at own properties. Add a toJSON method that returns what you want to export.`
    },
    {
      question: `Are Angular's @Input and @ViewChild property decorators?`,
      answer: `Yes, in Angular 16 they are legacy property decorators. They store metadata that the Angular compiler and runtime read. They do not intercept your assignments on their own.`
    }
  ],
  furtherReading: [
    {
      label: `TypeScript 5.0 release notes: Decorators`,
      url: `https://www.typescriptlang.org/docs/handbook/release-notes/typescript-5-0.html`
    },
    {
      label: `TypeScript 4.9 release notes: Auto-Accessors in Classes`,
      url: `https://www.typescriptlang.org/docs/handbook/release-notes/typescript-4-9.html`
    },
    {
      label: `TypeScript Handbook: Decorators (legacy)`,
      url: `https://www.typescriptlang.org/docs/handbook/decorators.html`
    },
    {
      label: `TSConfig reference: useDefineForClassFields`,
      url: `https://www.typescriptlang.org/tsconfig#useDefineForClassFields`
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
      label: `Properties`,
      path: `/typescript/v1/classes/properties`,
      lessonId: `properties`
    },
    {
      label: `Getters & Setters`,
      path: `/typescript/v1/ooProgramming/gettersSetters`,
      lessonId: `getters-setters`
    },
    {
      label: `Parameter Decorators`,
      path: `/typescript/v1/decorators/parameterDecorators`,
      lessonId: `parameter-decorators`
    }
  ],
  previous: {
    label: `Method Decorators`,
    path: `/typescript/v1/decorators/methodDecorators`,
    lessonId: `method-decorators`
  },
  next: {
    label: `Parameter Decorators`,
    path: `/typescript/v1/decorators/parameterDecorators`,
    lessonId: `parameter-decorators`
  },
  topics: [
    {
      heading: `1. What a field decorator can see and return`,
      level: `beginner`,
      estimatedWords: 483,
      subtopics: [
        {
          heading: `1.1 Accepting only certain field types`,
          level: `beginner`
        },
        {
          heading: `1.2 Several initialisers on one field`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `2. Watching writes with accessor fields`,
      level: `intermediate`,
      estimatedWords: 478,
      subtopics: [
        {
          heading: `2.1 Including the initial value with init`,
          level: `intermediate`
        },
        {
          heading: `2.2 Notifying others about a change`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `3. Marking fields for other code to read`,
      level: `intermediate`,
      estimatedWords: 503,
      subtopics: [
        {
          heading: `3.1 One list per class`,
          level: `intermediate`
        },
        {
          heading: `3.2 Decorating a #private field`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `4. Legacy property decorators get a name only`,
      level: `intermediate`,
      estimatedWords: 542,
      subtopics: [
        {
          heading: `4.1 Validation rules in the style of class-validator`,
          level: `intermediate`
        },
        {
          heading: `4.2 When class fields hide your accessor`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `5. Choosing a tool and moving between systems`,
      level: `advanced`,
      estimatedWords: 521,
      subtopics: [
        {
          heading: `5.1 The declared type at runtime with design:type`,
          level: `advanced`
        },
        {
          heading: `5.2 Rewriting a legacy marker as a standard one`,
          level: `advanced`
        }
      ]
    }
  ],
  miniProjectTitle: `Settings panel with tracked fields`,
  exerciseCount: 3,
  interviewCount: 4
};
