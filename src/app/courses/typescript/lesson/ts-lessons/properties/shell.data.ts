import { ILessonOutline } from '../../ts-lesson/ts-lesson-outline.interface';

export const lessonPart: ILessonOutline = {
  slug: `properties`,
  course: `TypeScript`,
  module: `Classes`,
  order: 25,
  title: `TypeScript Class Properties: Optional, Readonly and Private Fields`,
  subtitle: `Everything a class field can be, from a simple initial value to #private state, and what each version turns into when tsc writes the JavaScript.`,
  introduction: [
    `TypeScript class properties look like the easy part. You write a name, a colon and a type at the top of the class, and move on. Then a list turns out to be shared between two objects, a value you marked readonly changes anyway, or an upgrade of the compile target makes a field undefined that used to be filled. Each of those has its cause in one short line at the top of a class.`,
    `A property declaration makes three statements at once: which type the field has, who may change it, and what exists at runtime. The first two are for the compiler. The third depends on how you write the line and on a compiler option most people have never opened.`,
    `You will go through initial values, optional and readonly fields and JavaScript's own #private names. After that comes the emitted code, including the setting useDefineForClassFields, and finally the ways in which other code reads your fields, such as JSON and typed keys.`
  ],
  summary: [
    `A field declaration states a type, a permission to change and a property that exists at runtime.`,
    `Initial values are evaluated per instance, but a reference to an existing object is still shared.`,
    `Optional adds undefined to the type. A union with undefined does so too, and additionally must be written out in literals.`,
    `readonly protects the reference at compile time only, and it is not compared during assignments.`,
    `Fields with # are private in JavaScript itself and are rewritten to a WeakMap for targets below ES2022.`,
    `useDefineForClassFields decides whether fields are defined or assigned, which matters for empty, redeclared and accessor-named fields.`
  ],
  metaTitle: `TypeScript Class Properties: Readonly, Optional, #private`,
  metaDescription: `A practical guide to TypeScript class properties: initial values, optional and readonly fields, #private names, emitted code and useDefineForClassFields.`,
  keywords: [
    `typescript class properties`,
    `class fields`,
    `readonly property`,
    `optional class property`,
    `private fields typescript`,
    `useDefineForClassFields`,
    `declare field`,
    `property initializer`
  ],
  level: `intermediate`,
  readTime: 32,
  updated: `2026-12-25`,
  versions: `TypeScript 5.0.4 (strict) · verified on Node.js 20.20.1 · #field in object needs 4.5+`,
  prerequisites: [
    `Writing a small class with a constructor and methods.`,
    `Optional and readonly properties on object types.`,
    `Union types that include undefined.`
  ],
  commonMistakes: [
    `Using a shared array or object as an initial value, so that all instances edit the same data.`,
    `Reading readonly items: string[] as a promise that the list cannot change.`,
    `Making fields optional to avoid thinking about their starting value.`,
    `Checking an optional number or string for truthiness and losing 0 and the empty string.`,
    `Assuming private fields stay out of JSON output.`,
    `Declaring an inherited field again without declare.`,
    `Changing the compile target without looking at useDefineForClassFields.`
  ],
  bestPractices: [
    `Make fields readonly first and loosen only those that must change.`,
    `Prefer a sensible default to an optional field.`,
    `Expose internal lists through a getter with a readonly array type.`,
    `Use # when privacy has to hold at runtime, and toJSON when the object is sent anywhere.`,
    `Calculate derived values in getters instead of storing them.`,
    `Group optional values that occur together into one optional object.`,
    `Write unions for fields with a fixed set of values.`
  ],
  faq: [
    {
      question: `Can a TypeScript class property be optional?`,
      answer: `Yes, add a question mark after its name. Its type then includes undefined, no initial value is needed, and strict mode asks you to handle the missing case wherever you read it.`
    },
    {
      question: `Why do I get "Property has no initializer"?`,
      answer: `Because strictPropertyInitialization found a field that may stay undefined although its type does not allow that. Give it a value, assign it on every path in the constructor, or admit undefined in the type.`
    },
    {
      question: `Can I change a readonly property in a method?`,
      answer: `No, only in the declaration and in the constructor of the class that declares it. If a method has to change the value, keep it in a private field and offer a getter to the outside.`
    }
  ],
  furtherReading: [
    {
      label: `TypeScript Handbook: Classes, fields`,
      url: `https://www.typescriptlang.org/docs/handbook/2/classes.html#fields`
    },
    {
      label: `TSConfig reference: useDefineForClassFields`,
      url: `https://www.typescriptlang.org/tsconfig#useDefineForClassFields`
    },
    {
      label: `TSConfig reference: exactOptionalPropertyTypes`,
      url: `https://www.typescriptlang.org/tsconfig#exactOptionalPropertyTypes`
    },
    {
      label: `MDN: Public class fields`,
      url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes/Public_class_fields`
    },
    {
      label: `MDN: Private elements`,
      url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes/Private_elements`
    }
  ],
  related: [
    {
      label: `Classes`,
      path: `/typescript/v1/classes`,
      lessonId: `classes`
    },
    {
      label: `Property Modifiers`,
      path: `/typescript/v1/ooProgramming/propertyModifiers`,
      lessonId: `property-modifiers`
    },
    {
      label: `Getters & Setters`,
      path: `/typescript/v1/ooProgramming/gettersSetters`,
      lessonId: `getters-setters`
    },
    {
      label: `Definite assignment assertions`,
      path: `/typescript/v1/typeInference/definiteAssignmentAssertions`,
      lessonId: `definite-assignment-assertions`
    }
  ],
  previous: {
    label: `Constructors`,
    path: `/typescript/v1/classes/constructors`,
    lessonId: `constructors`
  },
  next: {
    label: `Methods`,
    path: `/typescript/v1/classes/methods`,
    lessonId: `methods`
  },
  topics: [
    {
      heading: `1. Declaring fields in a class`,
      level: `beginner`,
      estimatedWords: 466,
      subtopics: [
        {
          heading: `1.1 What type a field gets without an annotation`,
          level: `beginner`
        },
        {
          heading: `1.2 Initial values run once per object`,
          level: `beginner`
        }
      ]
    },
    {
      heading: `2. Optional fields and missing values`,
      level: `beginner`,
      estimatedWords: 479,
      subtopics: [
        {
          heading: `2.1 Question mark versus an explicit undefined on a field`,
          level: `intermediate`
        },
        {
          heading: `2.2 exactOptionalPropertyTypes on class fields`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `3. Readonly fields`,
      level: `intermediate`,
      estimatedWords: 468,
      subtopics: [
        {
          heading: `3.1 Readonly arrays and objects inside a field`,
          level: `intermediate`
        },
        {
          heading: `3.2 The assignability hole in readonly`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `4. JavaScript private fields with a hash`,
      level: `intermediate`,
      estimatedWords: 513,
      subtopics: [
        {
          heading: `4.1 Checking ownership with #name in object`,
          level: `intermediate`
        },
        {
          heading: `4.2 What older targets do with # fields`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `5. How fields are emitted and useDefineForClassFields`,
      level: `advanced`,
      estimatedWords: 520,
      subtopics: [
        {
          heading: `5.1 Redeclaring a field in a subclass with declare`,
          level: `advanced`
        },
        {
          heading: `5.2 Fields and accessors with the same name`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `6. Reading fields from outside the class`,
      level: `advanced`,
      estimatedWords: 423,
      subtopics: [
        {
          heading: `6.1 Controlling the JSON form with toJSON`,
          level: `intermediate`
        },
        {
          heading: `6.2 Updating fields through typed keys`,
          level: `advanced`
        }
      ]
    }
  ],
  miniProjectTitle: `Field station weather logger`,
  exerciseCount: 3,
  interviewCount: 4
};
