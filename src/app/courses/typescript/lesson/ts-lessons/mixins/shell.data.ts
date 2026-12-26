import { ILessonOutline } from '../../ts-lesson/ts-lesson-outline.interface';

export const lessonPart: ILessonOutline = {
  slug: `mixins`,
  course: `TypeScript`,
  module: `Mixins`,
  order: 55,
  title: `TypeScript Mixins: Class Factories, Constrained Mixins and applyMixins`,
  subtitle: `Add the same behaviour to unrelated classes, keep the result fully typed, and know the limits before you hit them.`,
  introduction: [
    `TypeScript mixins solve a problem that single inheritance creates. An invoice, a customer record and a floor plan have nothing in common, yet all three should support tags, and two of them should support locking. A class can extend one parent only, so there is no good place to put tagging where exactly those classes get it.`,
    `A mixin is a function that takes a class and returns a new class with something added. You apply it to the classes that need it, in any combination. No syntax was invented for this. It falls out of the fact that in JavaScript the expression after extends can be any expression, including a function call.`,
    `The types are where people get stuck. Constructor types that insist on any[], intersections that collapse to never, errors about exported class expressions: you will meet each of them here with the reason behind it. You will also build the older variant, which copies methods onto a prototype and tells the compiler through interface merging, and see what it loses.`
  ],
  summary: [
    `A mixin is a function that returns a subclass of the class you pass in.`,
    `The type parameter on the base preserves constructor parameters, instance members and statics.`,
    `The constraint needs any[] for its arguments, and its instance type states what the mixin requires.`,
    `The outermost mixin answers calls first, while construction runs from the base outwards.`,
    `Hash fields prevent name clashes and survive the export of declaration files.`,
    `applyMixins with a merged interface is the older style: no fields, no super, and no safety net if you forget the copy.`
  ],
  metaTitle: `TypeScript Mixins: Class Factories and applyMixins`,
  metaDescription: `Learn TypeScript mixins: class factory functions, constructor types, constrained mixins, stacking order, applyMixins with interface merging, and their limits.`,
  keywords: [
    `typescript mixins`,
    `mixin class typescript`,
    `class factory typescript`,
    `constructor type typescript`,
    `constrained mixins`,
    `applymixins typescript`,
    `interface merging mixins`,
    `multiple inheritance typescript`
  ],
  level: `advanced`,
  readTime: 40,
  updated: `2026-12-25`,
  versions: `TypeScript 5.0.4 (strict) · verified on Node.js 20.20.1 · abstract constructor types need 4.2+`,
  prerequisites: [
    `Classes, extends and super.`,
    `Generic functions with constraints.`,
    `The idea that a class is a value you can pass to a function and return from one.`
  ],
  commonMistakes: [
    `Using unknown[] or a concrete parameter list in the constructor constraint and running into TS2545.`,
    `Applying a mixin repeatedly in functions, which creates a new class each time and breaks instanceof.`,
    `Using the same private field name in two mixins that will be combined.`,
    `Leaving out super in an overriding method and cutting off the other layers.`,
    `Merging an interface into a class and forgetting to copy the implementation.`,
    `Expecting field initialisers of a trait to run when only its prototype was copied.`,
    `Exporting mixins with private members from a library that emits declaration files.`
  ],
  bestPractices: [
    `Declare a named class on top of the mixin call, so you have one name for value and type.`,
    `Keep constraints small: the few public members the mixin reads.`,
    `Store mixin state in hash fields.`,
    `Give the inner class a name to keep stack traces readable.`,
    `Prefer class factories, and keep applyMixins for classes whose parent you cannot change.`,
    `Describe the added capability with an interface when other code needs to refer to it.`,
    `Try a field holding an object first. Move to a mixin when that turns out not to be enough.`
  ],
  faq: [
    {
      question: `Does TypeScript support multiple inheritance?`,
      answer: `No. A class can extend one class. It can implement many interfaces, which carry no code, and mixins let you stack code in a single chain. The order you stack in answers the question of which method wins.`
    },
    {
      question: `Can mixins be used in Angular 16 components?`,
      answer: `Yes, a component class can extend the result of a mixin. If the inner class uses Angular features such as inputs or lifecycle hooks, it needs a decorator of its own, usually Directive. Many teams prefer services or directives for sharing, since they fit the framework better.`
    },
    {
      question: `Why does my mixin's class show up without a name in logs?`,
      answer: `A class expression returned directly from a function has an empty name. Write return class Lockable extends BaseClass to give it one.`
    }
  ],
  furtherReading: [
    {
      label: `TypeScript Handbook: Mixins`,
      url: `https://www.typescriptlang.org/docs/handbook/mixins.html`
    },
    {
      label: `TypeScript Handbook: Declaration Merging`,
      url: `https://www.typescriptlang.org/docs/handbook/declaration-merging.html`
    },
    {
      label: `TypeScript 2.2 release notes: mixin classes`,
      url: `https://www.typescriptlang.org/docs/handbook/release-notes/typescript-2-2.html`
    },
    {
      label: `TypeScript 4.2 release notes: abstract construct signatures`,
      url: `https://www.typescriptlang.org/docs/handbook/release-notes/typescript-4-2.html`
    },
    {
      label: `MDN: extends and mix-ins`,
      url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes/extends`
    }
  ],
  related: [
    {
      label: `Composition`,
      path: `/typescript/v1/ooProgramming/composition`,
      lessonId: `composition`
    },
    {
      label: `Composition over Inheritance`,
      path: `/typescript/v1/mixins/compositionOverInheritance`,
      lessonId: `composition-over-inheritance`
    },
    {
      label: `Construct Signatures`,
      path: `/typescript/v1/advance/constructSignatures`,
      lessonId: `construct-signatures`
    },
    {
      label: `Class Decorators`,
      path: `/typescript/v1/decorators/classDecorators`,
      lessonId: `class-decorators`
    }
  ],
  previous: {
    label: `Decorator Factories`,
    path: `/typescript/v1/decorators/decoratorFactories`,
    lessonId: `decorator-factories`
  },
  next: {
    label: `Composition over Inheritance`,
    path: `/typescript/v1/mixins/compositionOverInheritance`,
    lessonId: `composition-over-inheritance`
  },
  topics: [
    {
      heading: `1. A mixin is a function from class to class`,
      level: `beginner`,
      estimatedWords: 546,
      subtopics: [
        {
          heading: `1.1 Extending the result with your own class`,
          level: `beginner`
        },
        {
          heading: `1.2 Getting a type from a class held in a const`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `2. Typing the constructor a mixin accepts`,
      level: `intermediate`,
      estimatedWords: 522,
      subtopics: [
        {
          heading: `2.1 Why any[] and nothing else`,
          level: `intermediate`
        },
        {
          heading: `2.2 Mixing into abstract classes`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `3. Constrained mixins`,
      level: `intermediate`,
      estimatedWords: 482,
      subtopics: [
        {
          heading: `3.1 Refining a method of the base`,
          level: `intermediate`
        },
        {
          heading: `3.2 Mixins that need another mixin`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `4. Stacking order, shared names and options`,
      level: `advanced`,
      estimatedWords: 477,
      subtopics: [
        {
          heading: `4.1 When two mixins use the same field`,
          level: `advanced`
        },
        {
          heading: `4.2 Mixins with settings`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `5. The applyMixins recipe with interface merging`,
      level: `advanced`,
      estimatedWords: 529,
      subtopics: [
        {
          heading: `5.1 Why getters need property descriptors`,
          level: `advanced`
        },
        {
          heading: `5.2 What copying leaves behind`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `6. Limits, detection and choosing a tool`,
      level: `advanced`,
      estimatedWords: 484,
      subtopics: [
        {
          heading: `6.1 Exporting mixins with declaration files`,
          level: `advanced`
        },
        {
          heading: `6.2 Asking whether an object has a capability`,
          level: `advanced`
        }
      ]
    }
  ],
  miniProjectTitle: `Equipment rental with stackable abilities`,
  exerciseCount: 3,
  interviewCount: 4
};
