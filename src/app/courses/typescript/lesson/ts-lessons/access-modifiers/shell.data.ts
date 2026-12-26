import { ILessonOutline } from '../../ts-lesson/ts-lesson-outline.interface';

export const lessonPart: ILessonOutline = {
  slug: `access-modifiers`,
  course: `TypeScript`,
  module: `Classes`,
  order: 28,
  title: `TypeScript Access Modifiers: public, private, protected and #private`,
  subtitle: `Decide who may touch which part of a class, know what the compiler enforces and what it does not, and use private members to keep objects valid.`,
  introduction: [
    `TypeScript access modifiers answer one question for each member of a class: who is allowed to use it? Without an answer everybody may use everything. Then one day you want to rename a counter and find it used in eleven files, two of which set it to minus one.`,
    `There are three keywords, public, private and protected, and JavaScript adds its own form with a hash. The keywords are quick to learn. What takes longer is to see where their limits are, since they exist only while compiling, and to develop a feeling for what belongs behind the door in the first place.`,
    `So we go from the rules to the reasons. First what each modifier permits, then the difference between private and #private, then encapsulation as a way of designing classes, and at the end a side effect that surprises almost everyone: a private member changes which types are compatible.`
  ],
  summary: [
    `public is the default, protected adds subclasses to the circle, private restricts use to the class body.`,
    `The modifiers are checked by the compiler and erased. # names are enforced by JavaScript itself.`,
    `Privacy applies per class, so instances of one class can see each other's private members.`,
    `Encapsulation means that an object protects its own rules. The modifiers are the means to that end.`,
    `References to internal arrays and objects undermine private fields unless you copy or restrict them.`,
    `A private, protected or # member makes a class nominal, and keyof ignores such members.`
  ],
  metaTitle: `TypeScript Access Modifiers: public, private, protected`,
  metaDescription: `Understand TypeScript access modifiers: public, private and protected, how #private differs, how to design encapsulation, and why private affects types.`,
  keywords: [
    `typescript access modifiers`,
    `private typescript`,
    `protected typescript`,
    `public modifier`,
    `hash private fields`,
    `encapsulation typescript`,
    `information hiding`,
    `nominal typing private`
  ],
  level: `intermediate`,
  readTime: 34,
  updated: `2026-12-25`,
  versions: `TypeScript 5.0.4 (strict) · verified on Node.js 20.20.1`,
  prerequisites: [
    `Classes with fields, methods and constructors.`,
    `Basic inheritance with extends.`,
    `Knowing that TypeScript compares types by structure.`
  ],
  commonMistakes: [
    `Making everything public and trying to restrict it once other code depends on it.`,
    `Taking private for a security feature.`,
    `Returning internal arrays or dates from a class whose fields are carefully private.`,
    `Generating a getter and a setter for every field.`,
    `Using protected fields as shared variables of a whole hierarchy.`,
    `Making members public only so that a test can see them.`,
    `Using a class with private state as a parameter type where an interface would do.`
  ],
  bestPractices: [
    `Start with private and open up a member when there is a real user for it.`,
    `Name public methods after what they do in the domain, not after the fields they change.`,
    `Write down the invariants of a class and check that no public path breaks them.`,
    `Copy arrays and dates at the border, or hand them out with a readonly type.`,
    `Agree in the team on private or #, and use one of the two consistently.`,
    `Offer subclasses protected methods, never raw state.`,
    `Test through the public methods, and move complicated private logic into its own unit.`
  ],
  faq: [
    {
      question: `Are class members public by default in TypeScript?`,
      answer: `Yes. Without a modifier a member is public. You can write public explicitly, but it changes nothing except in front of constructor parameters, where it creates a field.`
    },
    {
      question: `Are private members really private at runtime?`,
      answer: `Members marked with the keyword are not. They are ordinary properties in the emitted JavaScript. If you need privacy at runtime, use a name with #.`
    },
    {
      question: `Does TypeScript have an internal modifier?`,
      answer: `No. There is the comment tag @internal together with the option stripInternal, which removes such members from generated declaration files. Within a module, not exporting something is the simplest protection.`
    }
  ],
  furtherReading: [
    {
      label: `TypeScript Handbook: member visibility`,
      url: `https://www.typescriptlang.org/docs/handbook/2/classes.html#member-visibility`
    },
    {
      label: `TypeScript Handbook: private and protected in type compatibility`,
      url: `https://www.typescriptlang.org/docs/handbook/type-compatibility.html#private-and-protected-members-in-classes`
    },
    {
      label: `MDN: Private elements`,
      url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes/Private_elements`
    },
    {
      label: `typescript-eslint: explicit-member-accessibility`,
      url: `https://typescript-eslint.io/rules/explicit-member-accessibility/`
    },
    {
      label: `TSConfig reference: stripInternal`,
      url: `https://www.typescriptlang.org/tsconfig#stripInternal`
    }
  ],
  related: [
    {
      label: `Properties`,
      path: `/typescript/v1/classes/properties`,
      lessonId: `properties`
    },
    {
      label: `Inheritance`,
      path: `/typescript/v1/classes/inheritance`,
      lessonId: `inheritance`
    },
    {
      label: `Parameter Properties`,
      path: `/typescript/v1/ooProgramming/parameterProperties`,
      lessonId: `parameter-properties`
    },
    {
      label: `Getters & Setters`,
      path: `/typescript/v1/ooProgramming/gettersSetters`,
      lessonId: `getters-setters`
    }
  ],
  previous: {
    label: `Inheritance`,
    path: `/typescript/v1/classes/inheritance`,
    lessonId: `inheritance`
  },
  next: {
    label: `Generics`,
    path: `/typescript/v1/generics`,
    lessonId: `generics`
  },
  topics: [
    {
      heading: `1. The three levels of access`,
      level: `beginner`,
      estimatedWords: 446,
      subtopics: [
        {
          heading: `1.1 Writing public or leaving it out`,
          level: `beginner`
        },
        {
          heading: `1.2 Where modifiers are not allowed`,
          level: `beginner`
        }
      ]
    },
    {
      heading: `2. private in daily use`,
      level: `beginner`,
      estimatedWords: 412,
      subtopics: [
        {
          heading: `2.1 Private helper methods`,
          level: `beginner`
        },
        {
          heading: `2.2 Private means per class, not per object`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `3. protected and the view from a subclass`,
      level: `intermediate`,
      estimatedWords: 447,
      subtopics: [
        {
          heading: `3.1 Name clashes with private members of the base class`,
          level: `intermediate`
        },
        {
          heading: `3.2 A protected constructor`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `4. private or #private`,
      level: `intermediate`,
      estimatedWords: 462,
      subtopics: [
        {
          heading: `4.1 The bracket loophole`,
          level: `intermediate`
        },
        {
          heading: `4.2 Private methods and accessors with a hash`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `5. Encapsulation as a design decision`,
      level: `intermediate`,
      estimatedWords: 590,
      subtopics: [
        {
          heading: `5.1 Telling objects what to do`,
          level: `intermediate`
        },
        {
          heading: `5.2 Leaks through shared references`,
          level: `advanced`
        },
        {
          heading: `5.3 Testing a class with private state`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `6. How private members change type compatibility`,
      level: `advanced`,
      estimatedWords: 454,
      subtopics: [
        {
          heading: `6.1 Interfaces instead of classes in parameters`,
          level: `intermediate`
        },
        {
          heading: `6.2 What keyof and mapped types see`,
          level: `advanced`
        }
      ]
    }
  ],
  miniProjectTitle: `A pantry that cannot go wrong`,
  exerciseCount: 3,
  interviewCount: 4
};
