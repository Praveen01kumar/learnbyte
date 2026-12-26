import { ILessonOutline } from '../../ts-lesson/ts-lesson-outline.interface';

export const lessonPart: ILessonOutline = {
  slug: `inheritance`,
  course: `TypeScript`,
  module: `Classes`,
  order: 27,
  title: `TypeScript Inheritance: extends, super and Abstract Classes`,
  subtitle: `Build class hierarchies the compiler can check, use abstract classes and polymorphism with purpose, and notice early when a subclass breaks its promises.`,
  introduction: [
    `TypeScript inheritance lets one class take over everything another class has and then add to it or change it. That sounds like free code. In practice every subclass also takes on obligations: it is accepted wherever the parent is accepted, so it has to behave in a way that the parent's users can live with.`,
    `JavaScript gives you extends and super and leaves the rest to discipline. Rename a method in the parent, and the child's version quietly stops being called. TypeScript adds the missing checks. It compares signatures, marks overrides, keeps certain members within the family and refuses to create objects from classes that are only meant as a foundation.`,
    `You will use all of these, starting with a simple subclass and ending with the question that matters most in real projects: whether inheritance was the right choice in the first place.`
  ],
  summary: [
    `A subclass inherits fields and methods, is accepted as the parent's type and can add to or replace behaviour.`,
    `super.method() runs the parent's version and works only with real methods, not with arrow function fields.`,
    `override and noImplicitOverride turn a silent renaming bug into a compile error.`,
    `protected opens members to subclasses, through instances of the subclass only.`,
    `Abstract classes combine shared code with members that subclasses have to supply.`,
    `Polymorphism pays off if every subclass keeps the promises of its parent, and types can check only part of that.`
  ],
  metaTitle: `TypeScript Inheritance: extends, super, abstract`,
  metaDescription: `Learn TypeScript inheritance step by step: extends, super, protected members, abstract classes, polymorphism and how to keep subclasses substitutable.`,
  keywords: [
    `typescript inheritance`,
    `extends typescript`,
    `super typescript`,
    `abstract class typescript`,
    `polymorphism`,
    `protected members`,
    `liskov substitution principle`
  ],
  level: `intermediate`,
  readTime: 32,
  updated: `2026-12-25`,
  versions: `TypeScript 5.0.4 (strict) · verified on Node.js 20.20.1 · override and noImplicitOverride need 4.3+`,
  prerequisites: [
    `Classes, constructors and methods in TypeScript.`,
    `Union types and the basics of interfaces.`,
    `Knowing that instanceof checks the prototype chain.`
  ],
  commonMistakes: [
    `Demanding additional arguments in the subclass that users of the parent do not know about.`,
    `Making an override throw "not supported".`,
    `Exposing fields as protected and thereby fixing them for all time.`,
    `Building hierarchies four levels deep, where nobody can say which method runs.`,
    `Extending a built-in class such as Array and inheriting dozens of methods that break your own rules.`,
    `Writing an abstract class without shared code where an interface would do.`
  ],
  bestPractices: [
    `Turn on noImplicitOverride in new projects.`,
    `Keep hierarchies flat. One abstract base and a row of concrete classes is usually enough.`,
    `Offer subclasses protected methods and keep the fields private.`,
    `Let the base class fix the process and the subclasses fill in single steps.`,
    `Write shared tests for the base class and run them for every subclass.`,
    `Use the base type in parameters, and avoid asking for concrete subclasses.`,
    `Ask before each extends whether a field with an instance would serve as well.`
  ],
  faq: [
    {
      question: `Can a TypeScript class extend several classes?`,
      answer: `No, exactly one. A class may implement any number of interfaces, and mixins, which are functions that return classes, can combine behaviour from several sources.`
    },
    {
      question: `Can I create an instance of an abstract class?`,
      answer: `No, the compiler reports TS2511. You create instances of a concrete subclass. In the emitted JavaScript the class is an ordinary one, so the protection exists only at compile time.`
    },
    {
      question: `Is inheritance bad practice?`,
      answer: `Not in itself. It suits real "is a kind of" relationships with shared behaviour and shallow hierarchies. If you only want to reuse code, composition ties the parts together less tightly.`
    }
  ],
  furtherReading: [
    {
      label: `TypeScript Handbook: Classes, class heritage`,
      url: `https://www.typescriptlang.org/docs/handbook/2/classes.html#class-heritage`
    },
    {
      label: `TypeScript Handbook: abstract classes and members`,
      url: `https://www.typescriptlang.org/docs/handbook/2/classes.html#abstract-classes-and-members`
    },
    {
      label: `TSConfig reference: noImplicitOverride`,
      url: `https://www.typescriptlang.org/tsconfig#noImplicitOverride`
    },
    {
      label: `TypeScript 4.3 release notes`,
      url: `https://www.typescriptlang.org/docs/handbook/release-notes/typescript-4-3.html`
    },
    {
      label: `MDN: extends`,
      url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes/extends`
    }
  ],
  related: [
    {
      label: `Method Overriding`,
      path: `/typescript/v1/methodsM/methodOverriding`,
      lessonId: `method-overriding`
    },
    {
      label: `Access modifiers`,
      path: `/typescript/v1/classes/accessModifiers`,
      lessonId: `access-modifiers`
    },
    {
      label: `Composition over Inheritance`,
      path: `/typescript/v1/mixins/compositionOverInheritance`,
      lessonId: `composition-over-inheritance`
    },
    {
      label: `Mixins`,
      path: `/typescript/v1/mixins`,
      lessonId: `mixins`
    }
  ],
  previous: {
    label: `Methods`,
    path: `/typescript/v1/classes/methods`,
    lessonId: `methods`
  },
  next: {
    label: `Access modifiers`,
    path: `/typescript/v1/classes/accessModifiers`,
    lessonId: `access-modifiers`
  },
  topics: [
    {
      heading: `1. What a subclass inherits`,
      level: `beginner`,
      estimatedWords: 484,
      subtopics: [
        {
          heading: `1.1 Subclass values in a base class variable`,
          level: `beginner`
        },
        {
          heading: `1.2 Static members are inherited too`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `2. Changing inherited behaviour with super`,
      level: `beginner`,
      estimatedWords: 510,
      subtopics: [
        {
          heading: `2.1 Extending a result step by step`,
          level: `beginner`
        },
        {
          heading: `2.2 Super and arrow function members`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `3. Sharing with subclasses through protected`,
      level: `intermediate`,
      estimatedWords: 429,
      subtopics: [
        {
          heading: `3.1 Protected access through another object`,
          level: `advanced`
        },
        {
          heading: `3.2 Opening up or closing off in the subclass`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `4. Abstract classes as a foundation`,
      level: `intermediate`,
      estimatedWords: 468,
      subtopics: [
        {
          heading: `4.1 The template method pattern`,
          level: `intermediate`
        },
        {
          heading: `4.2 Abstract properties and abstract constructors`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `5. Polymorphism and the substitution principle`,
      level: `advanced`,
      estimatedWords: 663,
      subtopics: [
        {
          heading: `5.1 Replacing a switch with subclasses`,
          level: `intermediate`
        },
        {
          heading: `5.2 Where the compiler does not protect you`,
          level: `advanced`
        },
        {
          heading: `5.3 When inheritance is the wrong tool`,
          level: `advanced`
        }
      ]
    }
  ],
  miniProjectTitle: `Course certificates from one template`,
  exerciseCount: 3,
  interviewCount: 3
};
