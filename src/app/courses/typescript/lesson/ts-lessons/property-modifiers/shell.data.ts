import { ILessonOutline } from '../../ts-lesson/ts-lesson-outline.interface';

export const lessonPart: ILessonOutline = {
  slug: `property-modifiers`,
  course: `TypeScript`,
  module: `Object Oriented Programming`,
  order: 94,
  title: `TypeScript Property Modifiers: readonly, static, abstract, override, declare and accessor`,
  subtitle: `Learn what each word in front of a class field means, which ones reach the JavaScript output, and in which order they have to be written.`,
  introduction: [
    `TypeScript property modifiers are the small words that pile up in front of a class field: protected static readonly, abstract override, private declare. Each is easy alone. Put three together and people start guessing, first about the order the compiler wants, then about what the combination does.`,
    `Guessing is expensive here, because the words work on different levels. Some only instruct the checker and are deleted. Others change the JavaScript that runs. One of them, declare, exists purely to stop a field from being emitted, and forgetting it can wipe out a value that the parent class had just set.`,
    `You will go through the modifiers one at a time, then combine them. By the end you should be able to read a line such as protected static override readonly limit = 5 and say what every word contributes.`
  ],
  summary: [
    `Modifiers answer four questions: who sees it, where it lives, whether it may change, and how it relates to a parent.`,
    `Most of them exist only for the checker. static and accessor change the emitted code, abstract and declare fields are not emitted.`,
    `readonly allows assignment at the declaration and in the constructor, and it keeps literal types.`,
    `abstract demands a member from subclasses, override confirms that a parent member is being replaced.`,
    `Child fields are initialised after the parent constructor, so a parent constructor must not depend on them.`,
    `declare protects inherited or library-made values from being overwritten by an emitted field.`,
    `The compiler enforces the order and names the offending word when you get it wrong.`
  ],
  metaTitle: `TypeScript Property Modifiers: readonly, static, override`,
  metaDescription: `Every TypeScript property modifier in one place: readonly, static, abstract, override, declare and accessor, with their order, emitted JS and errors.`,
  keywords: [
    `typescript property modifiers`,
    `typescript readonly`,
    `typescript static readonly`,
    `typescript override keyword`,
    `typescript declare field`,
    `typescript accessor keyword`,
    `abstract property typescript`,
    `modifier order typescript`
  ],
  level: `intermediate`,
  readTime: 33,
  updated: `2026-12-25`,
  versions: `TypeScript 5.0.4 (strict) · verified on Node.js 20.20.1 · override needs 4.3+, accessor needs 4.9+`,
  prerequisites: [
    `Class fields, constructors and extends.`,
    `The difference between public, protected and private.`,
    `Knowing that TypeScript types are removed when the code is compiled.`
  ],
  commonMistakes: [
    `Treating readonly as deep. It fixes the reference and says nothing about the contents of an array or object.`,
    `Redeclaring an inherited field for a better type and wiping its value because declare is missing.`,
    `Reading overridden fields in the parent constructor and getting the parent's value.`,
    `Widening the type of an inherited property in the child, which the compiler rejects with TS2416.`,
    `Using writable static fields as a hidden global store.`,
    `Annotating a readonly tag with string and losing the literal type.`,
    `Combining private with a #name. The hash already makes it private.`
  ],
  bestPractices: [
    `Make fields readonly by default and remove the word when a method has to write.`,
    `Write override on every property that replaces one from the parent.`,
    `Use static readonly for constants that belong to a class's public vocabulary, and const for the rest.`,
    `Write readonly twice for arrays: on the property and on the array type.`,
    `Combine a private field with a getter for values that others may read but not change.`,
    `Annotate a readonly field in a parent when children are supposed to replace its value.`,
    `Keep the order access, static or abstract, override, readonly, and let the linter settle the rest.`
  ],
  faq: [
    {
      question: `What is the correct order of modifiers in TypeScript?`,
      answer: `Access modifier, then static or abstract, then override, then readonly or accessor. An example that uses four of them is protected static override readonly. If you get it wrong, error TS1029 names the word that must come first.`
    },
    {
      question: `Can a property be both abstract and readonly?`,
      answer: `Yes. The subclass must supply it and may initialise it once. Strictly, the subclass can also declare it writable, because readonly in the parent only restricts access through the parent type.`
    },
    {
      question: `Should I write public explicitly?`,
      answer: `It changes nothing, since members are public by default. Choose one convention and let a lint rule enforce it. The typescript-eslint rule explicit-member-accessibility covers both preferences.`
    }
  ],
  furtherReading: [
    {
      label: `TypeScript Handbook: Classes`,
      url: `https://www.typescriptlang.org/docs/handbook/2/classes.html`
    },
    {
      label: `TypeScript 4.3 release notes: override`,
      url: `https://www.typescriptlang.org/docs/handbook/release-notes/typescript-4-3.html`
    },
    {
      label: `TypeScript 4.9 release notes: auto-accessors`,
      url: `https://www.typescriptlang.org/docs/handbook/release-notes/typescript-4-9.html`
    },
    {
      label: `TSConfig reference: useDefineForClassFields`,
      url: `https://www.typescriptlang.org/tsconfig#useDefineForClassFields`
    },
    {
      label: `MDN: Public class fields`,
      url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes/Public_class_fields`
    }
  ],
  related: [
    {
      label: `Properties`,
      path: `/typescript/v1/classes/properties`,
      lessonId: `properties`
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
    },
    {
      label: `Method Overriding`,
      path: `/typescript/v1/methodsM/methodOverriding`,
      lessonId: `method-overriding`
    }
  ],
  previous: {
    label: `Standalone Objects`,
    path: `/typescript/v1/ooProgramming/standaloneObjects`,
    lessonId: `standalone-objects`
  },
  next: {
    label: `Parameter Properties`,
    path: `/typescript/v1/ooProgramming/parameterProperties`,
    lessonId: `parameter-properties`
  },
  topics: [
    {
      heading: `1. What a modifier is and where it goes`,
      level: `beginner`,
      estimatedWords: 539,
      subtopics: [
        {
          heading: `1.1 What a bare field already means`,
          level: `beginner`
        },
        {
          heading: `1.2 Which words survive compilation`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `2. readonly: set once, then leave it alone`,
      level: `beginner`,
      estimatedWords: 498,
      subtopics: [
        {
          heading: `2.1 The container is fixed, the contents are not`,
          level: `intermediate`
        },
        {
          heading: `2.2 readonly makes the inferred type narrower`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `3. static: the property belongs to the class`,
      level: `intermediate`,
      estimatedWords: 454,
      subtopics: [
        {
          heading: `3.1 static readonly for named constants`,
          level: `beginner`
        },
        {
          heading: `3.2 private static for shared bookkeeping`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `4. abstract and override: talking to the parent class`,
      level: `intermediate`,
      estimatedWords: 553,
      subtopics: [
        {
          heading: `4.1 A more precise type in the child`,
          level: `intermediate`
        },
        {
          heading: `4.2 Child fields are assigned after the parent constructor`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `5. declare and accessor: changing what is emitted`,
      level: `advanced`,
      estimatedWords: 542,
      subtopics: [
        {
          heading: `5.1 declare for properties created by someone else`,
          level: `advanced`
        },
        {
          heading: `5.2 accessor in one line`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `6. Order and combinations`,
      level: `advanced`,
      estimatedWords: 506,
      subtopics: [
        {
          heading: `6.1 Pairs that exclude each other`,
          level: `intermediate`
        },
        {
          heading: `6.2 readonly, private and the outside view`,
          level: `advanced`
        }
      ]
    }
  ],
  miniProjectTitle: `Aquarium tank registry`,
  exerciseCount: 3,
  interviewCount: 4
};
