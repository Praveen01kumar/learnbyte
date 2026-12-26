import { ILessonOutline } from '../../ts-lesson/ts-lesson-outline.interface';

export const lessonPart: ILessonOutline = {
  slug: `static-methods`,
  course: `TypeScript`,
  module: `Object Oriented Programming`,
  order: 99,
  title: `TypeScript Static Methods: Factories, Registries, this and Inheritance`,
  subtitle: `Put functions on the class itself, type them well, and know when a plain exported function would serve you better.`,
  introduction: [
    `TypeScript static methods belong to a class and not to the objects made from it. You have used some already: Array.from, Object.keys, Number.parseInt, Date.now. In each case there is no array, number or date to call the method on yet, or the question is about no particular one.`,
    `The same situation comes up in your own classes. How do you create a Flight from a line of text? Where does the function live that compares two versions? Who keeps the list of all registered plugins? A static method gives these functions a findable home, with access to the private parts of the class.`,
    `They are also overused. A class full of statics and nothing else is a module in disguise, and static state behaves like a global variable. So besides the syntax this lesson spends time on the question of when to leave the keyword out.`
  ],
  summary: [
    `A static method lives on the class, needs no instance and survives compilation as normal JavaScript.`,
    `Its special power is access to private members, which makes it a natural place for factories and comparisons.`,
    `this in a static is the class before the dot, and it is lost when the method is detached.`,
    `Static state is shared by the whole process, so use it sparingly.`,
    `Statics are inherited, can be overridden, and must stay compatible with the parent.`,
    `typeof ClassName is the type of the class itself, and class type parameters are out of reach on that side.`
  ],
  metaTitle: `TypeScript Static Methods: Factories, this, Inheritance`,
  metaDescription: `Learn TypeScript static methods with runnable examples: factories, registries, static blocks, this in statics, inheritance and typing the static side.`,
  keywords: [
    `typescript static methods`,
    `static method typescript`,
    `static factory method`,
    `typescript static block`,
    `this in static method`,
    `typescript static inheritance`,
    `typeof class typescript`,
    `TS2576`
  ],
  level: `intermediate`,
  readTime: 36,
  updated: `2026-12-25`,
  versions: `TypeScript 5.0.4 (strict) · verified on Node.js 20.20.1 · static blocks need TypeScript 4.4+`,
  prerequisites: [
    `Classes with constructors, private members and readonly fields.`,
    `A first contact with generics such as Array<string>.`,
    `Knowing what this refers to when a method is called on an object.`
  ],
  commonMistakes: [
    `Calling a static through an instance.`,
    `Passing a static that uses this as a callback without wrapping it.`,
    `Building classes that consist of nothing but static helpers.`,
    `Storing request or user data in static fields.`,
    `Reusing a parent's static name with incompatible parameters.`,
    `Assuming that an inherited factory builds the subclass.`,
    `Mentioning the class's type parameter in a static member.`
  ],
  bestPractices: [
    `Use static methods for factories, comparisons and lookups that need private access.`,
    `Name factories after what they accept, such as parse, fromRow or empty.`,
    `Return undefined or a result union from factories that read outside data.`,
    `Refer to the class by name when the value is shared, and by this when subclasses may change it.`,
    `Keep static fields readonly, and prefer instances for anything that changes.`,
    `Check the static side with satisfies when a class has to fit a static contract.`,
    `Order static fields so that each one depends only on those above it.`
  ],
  faq: [
    {
      question: `Can a static method be overridden?`,
      answer: `Yes. A subclass can declare a static with the same name, and super reaches the parent's version. The signatures must be compatible, otherwise you get TS2417.`
    },
    {
      question: `Can static methods be private or protected?`,
      answer: `Yes, both work and are checked by the compiler. JavaScript's own static #name syntax is available as well if you need privacy at runtime.`
    },
    {
      question: `Does TypeScript support abstract static methods?`,
      answer: `No. The compiler rejects the combination. Describe the static members you need in an interface and use that interface for parameters that receive a class.`
    }
  ],
  furtherReading: [
    {
      label: `TypeScript Handbook: Static Members`,
      url: `https://www.typescriptlang.org/docs/handbook/2/classes.html#static-members`
    },
    {
      label: `TypeScript 4.4 release notes: static blocks`,
      url: `https://www.typescriptlang.org/docs/handbook/release-notes/typescript-4-4.html`
    },
    {
      label: `MDN: static`,
      url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes/static`
    },
    {
      label: `MDN: Static initialization blocks`,
      url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes/Static_initialization_blocks`
    }
  ],
  related: [
    {
      label: `Classes`,
      path: `/typescript/v1/classes`,
      lessonId: `classes`
    },
    {
      label: `Constructors`,
      path: `/typescript/v1/classes/constructors`,
      lessonId: `constructors`
    },
    {
      label: `Construct Signatures`,
      path: `/typescript/v1/advance/constructSignatures`,
      lessonId: `construct-signatures`
    },
    {
      label: `Generic classes`,
      path: `/typescript/v1/generics/genericClasses`,
      lessonId: `generic-classes`
    }
  ],
  previous: {
    label: `Getters & Setters`,
    path: `/typescript/v1/ooProgramming/gettersSetters`,
    lessonId: `getters-setters`
  },
  next: {
    label: `Index Signatures`,
    path: `/typescript/v1/ooProgramming/indexSignatures`,
    lessonId: `index-signatures`
  },
  topics: [
    {
      heading: `1. A method on the class, not on the instance`,
      level: `beginner`,
      estimatedWords: 472,
      subtopics: [
        {
          heading: `1.1 Statics and the class's private members`,
          level: `beginner`
        },
        {
          heading: `1.2 Static method or plain function?`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `2. What this means in a static method`,
      level: `beginner`,
      estimatedWords: 467,
      subtopics: [
        {
          heading: `2.1 Detached statics lose this`,
          level: `intermediate`
        },
        {
          heading: `2.2 Static and instance methods working as a pair`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `3. Static factory methods`,
      level: `intermediate`,
      estimatedWords: 473,
      subtopics: [
        {
          heading: `3.1 Parsing that can fail`,
          level: `intermediate`
        },
        {
          heading: `3.2 Async factories`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `4. Shared state, registries and static blocks`,
      level: `intermediate`,
      estimatedWords: 513,
      subtopics: [
        {
          heading: `4.1 static blocks for setup that needs statements`,
          level: `intermediate`
        },
        {
          heading: `4.2 Order of static initialisation`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `5. Static methods and inheritance`,
      level: `advanced`,
      estimatedWords: 482,
      subtopics: [
        {
          heading: `5.1 A factory that returns the class it was called on`,
          level: `advanced`
        },
        {
          heading: `5.2 Protected statics as hooks`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `6. Typing the static side`,
      level: `advanced`,
      estimatedWords: 513,
      subtopics: [
        {
          heading: `6.1 Requiring certain statics from a class`,
          level: `advanced`
        },
        {
          heading: `6.2 Functions that receive a class`,
          level: `intermediate`
        }
      ]
    }
  ],
  miniProjectTitle: `Beehive inspection log`,
  exerciseCount: 3,
  interviewCount: 4
};
