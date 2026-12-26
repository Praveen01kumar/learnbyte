import { ILessonOutline } from '../../ts-lesson/ts-lesson-outline.interface';

export const lessonPart: ILessonOutline = {
  slug: `classes`,
  course: `TypeScript`,
  module: `Classes`,
  order: 23,
  title: `TypeScript Classes and Objects: Syntax, Types and Identity`,
  subtitle: `Learn what a class declaration creates, how its members are typed, how objects keep their identity, and why the class and its instances have different types.`,
  introduction: [
    `TypeScript classes look almost exactly like JavaScript classes, and that is what trips people up. The syntax is familiar, so you type a class the way you always did, and the compiler answers with errors about properties that do not exist and fields that were never assigned. In JavaScript an object can grow a new property at any moment. In TypeScript a class has to say up front what its objects will hold.`,
    `That demand pays for itself quickly. Once the class lists its fields, every place that touches an instance is checked: a misspelled property, a missing constructor argument, a method called with text where a number belongs. You also get something plain object types cannot offer, a name that works both as a type and as a value you can use at runtime.`,
    `Here you will write small classes, look at the JavaScript that comes out, and separate ideas that many developers blur for years: a class and its objects, two equal objects and one shared object, the type of an instance and the type of the class itself. Constructors, fields, methods, inheritance and access modifiers each have a lesson of their own after this one, so this lesson stays with the whole picture.`
  ],
  summary: [
    `One class declaration gives you a runtime constructor and a compile-time instance type.`,
    `Fields have to be declared, and strict mode checks that each one receives a value.`,
    `Methods are stored once on the prototype, while fields are stored per instance.`,
    `Every object has its own identity, and assignment shares an object instead of copying it.`,
    `ClassName is the instance type and typeof ClassName is the type of the class itself.`,
    `Instances are compared by structure until a private or protected member ties the type to one declaration.`
  ],
  metaTitle: `TypeScript Classes Explained: Fields, Objects, Static Side`,
  metaDescription: `Learn TypeScript classes from the ground up: typed fields, methods, instance and static sides, object identity, structural matching and domain modelling.`,
  keywords: [
    `typescript classes`,
    `typescript class syntax`,
    `classes and objects typescript`,
    `object identity`,
    `static members`,
    `instance type`,
    `typeof class`,
    `class expressions`
  ],
  level: `beginner`,
  readTime: 36,
  updated: `2026-12-25`,
  versions: `TypeScript 5.0.4 (strict) · verified on Node.js 20.20.1`,
  prerequisites: [
    `JavaScript classes at a basic level: class, constructor, new and this.`,
    `Object types and function types in TypeScript.`,
    `Knowing that types are erased when tsc writes JavaScript.`
  ],
  commonMistakes: [
    `Assigning to a property in the constructor without declaring it as a field first.`,
    `Leaving a field without a value and silencing TS2564 instead of deciding what the starting value should be.`,
    `Forgetting new, or forgetting this inside a method.`,
    `Annotating with the class name when the class value is meant. That needs typeof ClassName.`,
    `Treating the result of JSON.parse as an instance. It has the data and none of the methods.`,
    `Comparing instances with === when equal contents were meant.`,
    `Believing that an assignment made a copy, and then editing both by accident.`
  ],
  bestPractices: [
    `List all fields at the top of the class so that a reader sees the state first.`,
    `Let initial values define simple field types, and annotate arrays and unions.`,
    `Mark fields readonly unless something has to change them.`,
    `Keep the rules for a piece of data in methods of the class that owns it.`,
    `Decide for every class whether it is an entity with an id or a value compared by content.`,
    `Use static members for facts about the whole class, and avoid mutable static state.`,
    `Start with an interface and a literal, and move to a class when rules or state appear.`
  ],
  faq: [
    {
      question: `Are TypeScript classes different from JavaScript classes?`,
      answer: `At runtime they are the same. TypeScript adds type annotations, access modifiers such as private, abstract classes, implements and parameter properties, and turns all of it into an ordinary JavaScript class.`
    },
    {
      question: `Do I have to use classes in TypeScript?`,
      answer: `No. Plenty of TypeScript code consists of functions, modules and object literals. Classes make sense when state and behaviour belong together, and in frameworks built around them, such as Angular and NestJS.`
    },
    {
      question: `What is the difference between a class and an object?`,
      answer: `The class is the definition you write once. An object is one concrete thing made from it at runtime, with its own field values. Objects can also exist without any class, as literals or as results of factory functions.`
    }
  ],
  furtherReading: [
    {
      label: `TypeScript Handbook: Classes`,
      url: `https://www.typescriptlang.org/docs/handbook/2/classes.html`
    },
    {
      label: `TypeScript Handbook: Type Compatibility`,
      url: `https://www.typescriptlang.org/docs/handbook/type-compatibility.html`
    },
    {
      label: `MDN: Classes`,
      url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes`
    },
    {
      label: `MDN: Equality comparisons and sameness`,
      url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Equality_comparisons_and_sameness`
    },
    {
      label: `TSConfig reference: strictPropertyInitialization`,
      url: `https://www.typescriptlang.org/tsconfig#strictPropertyInitialization`
    }
  ],
  related: [
    {
      label: `Constructors`,
      path: `/typescript/v1/classes/constructors`,
      lessonId: `constructors`
    },
    {
      label: `Properties`,
      path: `/typescript/v1/classes/properties`,
      lessonId: `properties`
    },
    {
      label: `Methods`,
      path: `/typescript/v1/classes/methods`,
      lessonId: `methods`
    },
    {
      label: `Standalone Objects`,
      path: `/typescript/v1/ooProgramming/standaloneObjects`,
      lessonId: `standalone-objects`
    }
  ],
  previous: {
    label: `Interface vs. type alias`,
    path: `/typescript/v1/interfaces/interfaceVsTypeAlias`,
    lessonId: `interface-vs-type-alias`
  },
  next: {
    label: `Constructors`,
    path: `/typescript/v1/classes/constructors`,
    lessonId: `constructors`
  },
  topics: [
    {
      heading: `1. What a class declaration creates`,
      level: `beginner`,
      estimatedWords: 562,
      subtopics: [
        {
          heading: `1.1 Creating instances with new`,
          level: `beginner`
        },
        {
          heading: `1.2 Using the class name as a type`,
          level: `beginner`
        }
      ]
    },
    {
      heading: `2. Typing the data an instance holds`,
      level: `beginner`,
      estimatedWords: 555,
      subtopics: [
        {
          heading: `2.1 Letting TypeScript infer field types`,
          level: `beginner`
        },
        {
          heading: `2.2 Fields that are allowed to be empty`,
          level: `beginner`
        }
      ]
    },
    {
      heading: `3. Behaviour that travels with the data`,
      level: `beginner`,
      estimatedWords: 495,
      subtopics: [
        {
          heading: `3.1 Computed values with get`,
          level: `beginner`
        },
        {
          heading: `3.2 Testing for a class at runtime`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `4. Classes versus objects, and what identity means`,
      level: `intermediate`,
      estimatedWords: 561,
      subtopics: [
        {
          heading: `4.1 When a literal is enough`,
          level: `beginner`
        },
        {
          heading: `4.2 Entities and value objects`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `5. The instance side and the static side`,
      level: `intermediate`,
      estimatedWords: 642,
      subtopics: [
        {
          heading: `5.1 Static members for things that belong to the class`,
          level: `intermediate`
        },
        {
          heading: `5.2 typeof ClassName and constructor types`,
          level: `intermediate`
        },
        {
          heading: `5.3 Class expressions`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `6. How TypeScript compares classes`,
      level: `advanced`,
      estimatedWords: 487,
      subtopics: [
        {
          heading: `6.1 Promising a shape with implements`,
          level: `beginner`
        },
        {
          heading: `6.2 Replacing a class with a literal in tests`,
          level: `advanced`
        }
      ]
    }
  ],
  miniProjectTitle: `Community tool library`,
  exerciseCount: 4,
  interviewCount: 4
};
