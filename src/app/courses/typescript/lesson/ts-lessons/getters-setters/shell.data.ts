import { ILessonOutline } from '../../ts-lesson/ts-lesson-outline.interface';

export const lessonPart: ILessonOutline = {
  slug: `getters-setters`,
  course: `TypeScript`,
  module: `Object Oriented Programming`,
  order: 98,
  title: `TypeScript Getters and Setters: Accessor Properties and the accessor Keyword`,
  subtitle: `Run code behind a plain property read or write, type both directions correctly, and generate the pair with accessor when you need no logic.`,
  introduction: [
    `TypeScript getters and setters solve a problem that arrives late. A class has had a public field volume for a year, forty places in the code read or write it, and now the value has to stay between 0 and 100. With a method you would touch all forty places. With a setter you change one class, and player.volume = 130 keeps its syntax while the check runs behind it.`,
    `An accessor property looks like a field and behaves like a method. That is its strength and also the source of the surprises. A read may calculate something, a write may throw, and the property may be missing when you convert the object to JSON.`,
    `You will see the everyday uses first, then the typing rules, then the places where accessors differ from fields. The last topic covers accessor, the keyword added in TypeScript 4.9 that writes a simple getter and setter for you.`
  ],
  summary: [
    `get and set make a property that runs code while callers keep the field syntax.`,
    `A lone getter is readonly to the type system and throws on writes at runtime.`,
    `Setters may accept a wider type than getters return, and in 5.0 the getter type must fit into the setter type.`,
    `Class accessors sit on the prototype, so keys, spread and JSON do not include them.`,
    `get and set are overridden as one unit, and forgetting one half breaks inherited code at runtime.`,
    `accessor generates private storage plus a pair, mostly for decorators and overriding.`
  ],
  metaTitle: `TypeScript Getters and Setters with accessor Keyword`,
  metaDescription: `Learn TypeScript getters and setters: computed properties, validation, typing rules, inheritance traps, JSON output and the accessor keyword from 4.9.`,
  keywords: [
    `typescript getters and setters`,
    `typescript getter`,
    `typescript setter validation`,
    `accessor keyword typescript`,
    `auto-accessors`,
    `readonly getter typescript`,
    `override getter typescript`,
    `accessor decorator`
  ],
  level: `intermediate`,
  readTime: 35,
  updated: `2026-12-25`,
  versions: `TypeScript 5.0.4 (strict) · verified on Node.js 20.20.1 · accessor needs 4.9+, standard accessor decorators need 5.0+`,
  prerequisites: [
    `Classes with private and readonly fields.`,
    `How this works inside a method.`,
    `Basic use of extends and override.`
  ],
  commonMistakes: [
    `Using the accessor's own name inside its body, which recurses until a RangeError.`,
    `Hiding slow work or side effects behind a property read.`,
    `Overriding a getter in a subclass and forgetting the setter.`,
    `Expecting accessors to show up in spread copies and JSON.`,
    `Writing empty pass-through pairs around every private field.`,
    `Assigning the backing field in the constructor and skipping the validation in the setter.`,
    `Offering a setter without a getter, so that reads give undefined.`
  ],
  bestPractices: [
    `Start with a field, and switch to an accessor when a rule or a calculation appears.`,
    `Annotate the return type of getters.`,
    `Keep getters pure and quick, and cache or rename them when they are not.`,
    `Validate before you assign, so that a failed write leaves the old value intact.`,
    `Write toJSON on classes with accessors that cross a network.`,
    `Copy the value of an unpredictable getter into a const before narrowing it.`,
    `Reserve accessor for decorated properties and for properties that subclasses override.`
  ],
  faq: [
    {
      question: `Should every private field have a getter and a setter?`,
      answer: `No. That habit comes from languages in which a field cannot become an accessor later without breaking callers. In TypeScript it can. Start with a readonly or private field and add an accessor when there is something for it to do.`
    },
    {
      question: `Why is my getter missing from JSON.stringify?`,
      answer: `Class accessors live on the prototype and are not enumerable, and JSON.stringify looks only at an object's own enumerable properties. Add a toJSON method or build a plain object before serialising. Getters in object literals are own properties and do appear.`
    },
    {
      question: `Can a getter be async?`,
      answer: `There is no async getter syntax. A getter can return a promise, but callers will not expect a network request behind a property. A method such as loadProfile makes the waiting visible.`
    }
  ],
  furtherReading: [
    {
      label: `TypeScript Handbook: Getters and Setters`,
      url: `https://www.typescriptlang.org/docs/handbook/2/classes.html#getters--setters`
    },
    {
      label: `TypeScript 4.3 release notes: separate write types`,
      url: `https://www.typescriptlang.org/docs/handbook/release-notes/typescript-4-3.html`
    },
    {
      label: `TypeScript 4.9 release notes: auto-accessors`,
      url: `https://www.typescriptlang.org/docs/handbook/release-notes/typescript-4-9.html`
    },
    {
      label: `MDN: getter`,
      url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Functions/get`
    },
    {
      label: `MDN: setter`,
      url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Functions/set`
    }
  ],
  related: [
    {
      label: `Properties`,
      path: `/typescript/v1/classes/properties`,
      lessonId: `properties`
    },
    {
      label: `Property Modifiers`,
      path: `/typescript/v1/ooProgramming/propertyModifiers`,
      lessonId: `property-modifiers`
    },
    {
      label: `Decorators`,
      path: `/typescript/v1/decorators`,
      lessonId: `decorators`
    },
    {
      label: `Access modifiers`,
      path: `/typescript/v1/classes/accessModifiers`,
      lessonId: `access-modifiers`
    }
  ],
  previous: {
    label: `Parameter Properties`,
    path: `/typescript/v1/ooProgramming/parameterProperties`,
    lessonId: `parameter-properties`
  },
  next: {
    label: `Static Methods`,
    path: `/typescript/v1/ooProgramming/staticMethods`,
    lessonId: `static-methods`
  },
  topics: [
    {
      heading: `1. A property that runs code`,
      level: `beginner`,
      estimatedWords: 487,
      subtopics: [
        {
          heading: `1.1 Getters for values you can calculate`,
          level: `beginner`
        },
        {
          heading: `1.2 Setters that check or tidy up`,
          level: `beginner`
        }
      ]
    },
    {
      heading: `2. How TypeScript types the pair`,
      level: `beginner`,
      estimatedWords: 533,
      subtopics: [
        {
          heading: `2.1 Public to read, private to write`,
          level: `intermediate`
        },
        {
          heading: `2.2 A setter may accept more than the getter returns`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `3. Accessors outside classes`,
      level: `intermediate`,
      estimatedWords: 464,
      subtopics: [
        {
          heading: `3.1 get and set in interfaces`,
          level: `intermediate`
        },
        {
          heading: `3.2 Narrowing trusts the getter`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `4. Where accessors live, and what gets lost`,
      level: `intermediate`,
      estimatedWords: 466,
      subtopics: [
        {
          heading: `4.1 toJSON decides what is sent`,
          level: `intermediate`
        },
        {
          heading: `4.2 Calculate once, then remember`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `5. Accessors and inheritance`,
      level: `advanced`,
      estimatedWords: 460,
      subtopics: [
        {
          heading: `5.1 A field cannot replace an accessor`,
          level: `advanced`
        },
        {
          heading: `5.2 Extending the parent's getter`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `6. The accessor keyword: a pair without the typing`,
      level: `advanced`,
      estimatedWords: 502,
      subtopics: [
        {
          heading: `6.1 What accessor turns into`,
          level: `advanced`
        },
        {
          heading: `6.2 Decorating an auto-accessor`,
          level: `advanced`
        }
      ]
    }
  ],
  miniProjectTitle: `Workout session tracker`,
  exerciseCount: 3,
  interviewCount: 4
};
