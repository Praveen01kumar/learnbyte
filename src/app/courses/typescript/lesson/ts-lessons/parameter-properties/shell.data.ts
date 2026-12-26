import { ILessonOutline } from '../../ts-lesson/ts-lesson-outline.interface';

export const lessonPart: ILessonOutline = {
  slug: `parameter-properties`,
  course: `TypeScript`,
  module: `Object Oriented Programming`,
  order: 97,
  title: `TypeScript Parameter Properties: Declare and Assign Fields in the Constructor`,
  subtitle: `Turn constructor parameters into fields with one keyword, and learn when the shorthand helps, when it hurts and what it compiles to.`,
  introduction: [
    `TypeScript parameter properties remove a small annoyance that you meet in almost every class. You list a field, you list a constructor parameter with the same name and type, and then you write a line that copies one to the other. For five dependencies that is fifteen lines, and all of them say the same thing.`,
    `Put an access modifier or readonly in front of the constructor parameter and the compiler does the rest. It declares the field, gives it the type, and assigns the argument. Angular and NestJS code relies on this so heavily that you will see it on your first day in such a project.`,
    `The shorthand is one of the few pieces of TypeScript that generate JavaScript, so it has details worth knowing: when the assignment happens, how it behaves with extends, and a trap with field initialisers that shows up when a project moves to a newer target.`
  ],
  summary: [
    `A modifier in front of a constructor parameter declares a field and assigns it.`,
    `The emitted JavaScript contains a normal field, so private values stay visible at runtime.`,
    `Plain parameters are for values you use once, the shorthand is for values you keep as they are.`,
    `In a subclass the assignments happen right after super, and inherited values are passed on without a modifier.`,
    `Standard class fields are initialised before parameter properties are assigned, older TypeScript output did it the other way round.`,
    `Destructuring, rest parameters, #private names and overload signatures are outside the feature's reach.`
  ],
  metaTitle: `TypeScript Parameter Properties: Constructor Shorthand`,
  metaDescription: `Learn TypeScript parameter properties: the constructor shorthand for fields, the JavaScript it emits, inheritance rules, initialisation order and limits.`,
  keywords: [
    `typescript parameter properties`,
    `constructor shorthand typescript`,
    `private readonly constructor`,
    `typescript constructor assignment`,
    `dependency injection typescript`,
    `parameter property order`,
    `TS2729`,
    `typescript class fields`
  ],
  level: `intermediate`,
  readTime: 35,
  updated: `2026-12-25`,
  versions: `TypeScript 5.0.4 (strict) · verified on Node.js 20.20.1`,
  prerequisites: [
    `Writing a class with fields and a constructor.`,
    `The meaning of public, protected, private and readonly.`,
    `Calling super in the constructor of a subclass.`
  ],
  commonMistakes: [
    `Leaving out the modifier and wondering why this.name does not exist.`,
    `Adding a modifier to a parameter that is used only inside the constructor.`,
    `Changing the parameter in the body and expecting the field to follow.`,
    `Repeating private readonly in a subclass for a value that goes to super.`,
    `Reading a parameter property in a field initialiser with ES2022 class fields.`,
    `Expecting readonly alone to hide the property.`,
    `Marking collaborators public for the sake of tests.`
  ],
  bestPractices: [
    `Use private readonly for collaborators and settings that the class keeps for life.`,
    `Write one parameter per line as soon as there are more than two.`,
    `Validate in the constructor body, and switch to a declared field when the value must be transformed.`,
    `Type collaborators with small interfaces so that object literals can stand in for them.`,
    `Prefer an options object when several parameters share a type.`,
    `Turn on noUnusedLocals to find private parameter properties nobody reads.`,
    `Put initialisation that depends on a parameter into the constructor body, where it works under every setting.`
  ],
  faq: [
    {
      question: `Is readonly alone enough to create a property?`,
      answer: `Yes. Any of public, protected, private or readonly turns the parameter into a property. With readonly alone the property is public.`
    },
    {
      question: `Do parameter properties exist in JavaScript?`,
      answer: `No. They are a TypeScript feature that generates ordinary JavaScript. A tool that only removes type annotations cannot process them, so they need a real compile step.`
    },
    {
      question: `Can I use parameter properties together with normal fields?`,
      answer: `Yes, and most classes do. Use the shorthand for what is passed in and kept unchanged, and normal fields for state that the class creates.`
    }
  ],
  furtherReading: [
    {
      label: `TypeScript Handbook: Parameter Properties`,
      url: `https://www.typescriptlang.org/docs/handbook/2/classes.html#parameter-properties`
    },
    {
      label: `TSConfig reference: useDefineForClassFields`,
      url: `https://www.typescriptlang.org/tsconfig#useDefineForClassFields`
    },
    {
      label: `TypeScript 4.6 release notes: code before super`,
      url: `https://www.typescriptlang.org/docs/handbook/release-notes/typescript-4-6.html`
    },
    {
      label: `Angular 16: Dependency injection`,
      url: `https://v16.angular.io/guide/dependency-injection`
    },
    {
      label: `Node.js: TypeScript support`,
      url: `https://nodejs.org/api/typescript.html`
    }
  ],
  related: [
    {
      label: `Constructors`,
      path: `/typescript/v1/classes/constructors`,
      lessonId: `constructors`
    },
    {
      label: `Property Modifiers`,
      path: `/typescript/v1/ooProgramming/propertyModifiers`,
      lessonId: `property-modifiers`
    },
    {
      label: `Access modifiers`,
      path: `/typescript/v1/classes/accessModifiers`,
      lessonId: `access-modifiers`
    },
    {
      label: `Inheritance`,
      path: `/typescript/v1/classes/inheritance`,
      lessonId: `inheritance`
    }
  ],
  previous: {
    label: `Property Modifiers`,
    path: `/typescript/v1/ooProgramming/propertyModifiers`,
    lessonId: `property-modifiers`
  },
  next: {
    label: `Getters & Setters`,
    path: `/typescript/v1/ooProgramming/gettersSetters`,
    lessonId: `getters-setters`
  },
  topics: [
    {
      heading: `1. One keyword replaces three lines`,
      level: `beginner`,
      estimatedWords: 463,
      subtopics: [
        {
          heading: `1.1 Picking the right modifier`,
          level: `beginner`
        },
        {
          heading: `1.2 What the compiler writes for you`,
          level: `beginner`
        }
      ]
    },
    {
      heading: `2. Mixing the shorthand with ordinary parameters and fields`,
      level: `beginner`,
      estimatedWords: 481,
      subtopics: [
        {
          heading: `2.1 Defaults and optional values`,
          level: `intermediate`
        },
        {
          heading: `2.2 When the value has to be checked or changed first`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `3. Collaborators: where the shorthand shines`,
      level: `intermediate`,
      estimatedWords: 490,
      subtopics: [
        {
          heading: `3.1 How Angular and NestJS use it`,
          level: `intermediate`
        },
        {
          heading: `3.2 Fakes in tests stay simple`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `4. Parameter properties and inheritance`,
      level: `intermediate`,
      estimatedWords: 482,
      subtopics: [
        {
          heading: `4.1 super comes before the assignments`,
          level: `intermediate`
        },
        {
          heading: `4.2 override on a parameter property`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `5. Initialisation order and the ES2022 trap`,
      level: `advanced`,
      estimatedWords: 549,
      subtopics: [
        {
          heading: `5.1 The older order, still used by Angular`,
          level: `advanced`
        },
        {
          heading: `5.2 Arrow function fields are safe`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `6. Limits, and when to write it out`,
      level: `advanced`,
      estimatedWords: 493,
      subtopics: [
        {
          heading: `6.1 One options object as a parameter property`,
          level: `intermediate`
        },
        {
          heading: `6.2 Tiny value classes and unused fields`,
          level: `advanced`
        }
      ]
    }
  ],
  miniProjectTitle: `Greenhouse watering controller`,
  exerciseCount: 3,
  interviewCount: 4
};
