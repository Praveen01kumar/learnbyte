import { ILessonOutline } from '../../ts-lesson/ts-lesson-outline.interface';

export const lessonPart: ILessonOutline = {
  slug: `method-overriding`,
  course: `TypeScript`,
  module: `Methods`,
  order: 106,
  title: `TypeScript Method Overriding: Rules, super Calls and Hidden Traps`,
  subtitle: `Replace inherited behaviour without breaking its callers, and see why constructors and class fields spoil overrides that look correct.`,
  introduction: [
    `Somebody renames a method in a base class. The build stays green, all tests of that class pass, and two weeks later you learn that the invoice mails no longer contain a discount. A subclass had replaced the old method. After the rename its version was simply a new method that nobody calls. TypeScript method overriding has a keyword against this accident, and most projects do not switch it on.`,
    `Overriding means that a subclass supplies its own version of a method that it inherits. The idea takes one minute to explain. The rules around it take longer: which parameters you may change, what may be returned, what super really refers to, and why an overridden method can run before its own object is ready.`,
    `These rules are worth knowing exactly, since the compiler enforces some of them, tolerates a known gap in others, and leaves two traps entirely to you.`
  ],
  summary: [
    `An override is found first in the prototype lookup, and the object decides which version runs.`,
    `override checks that a base member exists, and noImplicitOverride makes the keyword mandatory.`,
    `The signature must stay usable through the base type, or you see TS2416.`,
    `super starts the search one level up on the prototypes and keeps the same this.`,
    `Base constructors run before subclass fields exist, so overridden methods must not be called there.`,
    `Fields live on the object, cannot be reached through super, and hide what the prototype offers.`
  ],
  metaTitle: `TypeScript Method Overriding: Rules and super Calls`,
  metaDescription: `Master method overriding in TypeScript: the override keyword, compatible parameters and return types, super calls, constructor traps and field shadowing.`,
  keywords: [
    `typescript method overriding`,
    `override keyword typescript`,
    `noImplicitOverride`,
    `super method call`,
    `ts2416 property not assignable`,
    `call overridden method constructor`,
    `field shadowing typescript`
  ],
  level: `intermediate`,
  readTime: 35,
  updated: `2026-12-25`,
  versions: `TypeScript 5.0.4 (strict) · verified on Node.js 20.20.1`,
  prerequisites: [
    `Classes with extends, constructors and super().`,
    `The access modifiers public, protected and private.`,
    `Function types: parameters, optional parameters and return types.`
  ],
  commonMistakes: [
    `Overriding without the keyword and losing the connection at the next rename.`,
    `Forgetting super.method() where the inherited work was still needed.`,
    `Calling overridable methods from a constructor.`,
    `Narrowing a parameter type because the compiler lets it pass.`,
    `Replacing only the getter of a getter and setter pair.`,
    `Defining overridable behaviour as an arrow function in a field.`,
    `Repeating a field with a narrower type instead of using declare.`
  ],
  bestPractices: [
    `Turn on noImplicitOverride together with strict in every project that uses classes.`,
    `Keep parameter types identical or wider, and return types identical or narrower.`,
    `Offer a few protected hooks, and keep the sequence in one method of the base class.`,
    `Pass values to super() instead of fetching them from an overridden method.`,
    `Move work that needs a finished object into a start method or a factory.`,
    `Use methods for behaviour, and wrap them in an arrow function when registering callbacks.`,
    `Test subclasses through a variable of the base type, since that is how callers will use them.`
  ],
  faq: [
    {
      question: `Do I have to call super in an override?`,
      answer: `Only in constructors is a super() call required. In methods it is up to you. If the inherited behaviour must always run, design the base class so that it does not depend on the subclass remembering it.`
    },
    {
      question: `Can I forbid overriding a method?`,
      answer: `There is no final modifier. A #private method cannot be overridden, and a private one is protected by the compiler. For a public method you can only document it, or avoid inheritance and pass in the varying part as an object.`
    },
    {
      question: `Can I override a method with a different number of parameters?`,
      answer: `Yes, with fewer or with additional optional ones. The callers of the base class keep working in both cases. One more required parameter is refused.`
    }
  ],
  furtherReading: [
    {
      label: `TypeScript Handbook: Classes, Overriding Methods`,
      url: `https://www.typescriptlang.org/docs/handbook/2/classes.html#overriding-methods`
    },
    {
      label: `TypeScript 4.3 release notes: override and noImplicitOverride`,
      url: `https://www.typescriptlang.org/docs/handbook/release-notes/typescript-4-3.html`
    },
    {
      label: `TSConfig reference: noImplicitOverride`,
      url: `https://www.typescriptlang.org/tsconfig#noImplicitOverride`
    },
    {
      label: `MDN: super`,
      url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/super`
    }
  ],
  related: [
    {
      label: `Inheritance`,
      path: `/typescript/v1/classes/inheritance`,
      lessonId: `inheritance`
    },
    {
      label: `Methods`,
      path: `/typescript/v1/classes/methods`,
      lessonId: `methods`
    },
    {
      label: `Composition over Inheritance`,
      path: `/typescript/v1/mixins/compositionOverInheritance`,
      lessonId: `composition-over-inheritance`
    }
  ],
  previous: {
    label: `toExponential() Method`,
    path: `/typescript/v1/methodsM/toexponentialMethod`,
    lessonId: `toexponential-method`
  },
  next: {
    label: `Array Methods`,
    path: `/typescript/v1/methodsM/arrayMethods`,
    lessonId: `array-methods`
  },
  topics: [
    {
      heading: `1. How an override takes effect`,
      level: `beginner`,
      estimatedWords: 493,
      subtopics: [
        {
          heading: `1.1 Extending instead of replacing with super`,
          level: `beginner`
        },
        {
          heading: `1.2 What super is and what it is not`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `2. The override keyword`,
      level: `beginner`,
      estimatedWords: 423,
      subtopics: [
        {
          heading: `2.1 Making it mandatory with noImplicitOverride`,
          level: `intermediate`
        },
        {
          heading: `2.2 Implementing abstract methods`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `3. Compatible parameters and return types`,
      level: `intermediate`,
      estimatedWords: 474,
      subtopics: [
        {
          heading: `3.1 The gap with narrower parameters`,
          level: `advanced`
        },
        {
          heading: `3.2 Narrower returns, void and async`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `4. Visibility, statics and accessors`,
      level: `intermediate`,
      estimatedWords: 473,
      subtopics: [
        {
          heading: `4.1 Overriding static methods`,
          level: `intermediate`
        },
        {
          heading: `4.2 Overriding getters and setters`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `5. Overridden methods called from a constructor`,
      level: `advanced`,
      estimatedWords: 440,
      subtopics: [
        {
          heading: `5.1 Lost values: initialisers run late`,
          level: `advanced`
        },
        {
          heading: `5.2 Passing data up instead of calling down`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `6. Fields that shadow methods`,
      level: `advanced`,
      estimatedWords: 493,
      subtopics: [
        {
          heading: `6.1 Redeclaring fields: overwrite or declare`,
          level: `advanced`
        },
        {
          heading: `6.2 Designing a class for overriding`,
          level: `advanced`
        }
      ]
    }
  ],
  miniProjectTitle: `Notification pipeline with safe hooks`,
  exerciseCount: 4,
  interviewCount: 5
};
