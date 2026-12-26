import { ILessonOutline } from '../../ts-lesson/ts-lesson-outline.interface';

export const lessonPart: ILessonOutline = {
  slug: `merging-namespaces`,
  course: `TypeScript`,
  module: `Namespaces`,
  order: 48,
  title: `Merging Namespaces in TypeScript: Functions, Classes, Enums and Interfaces`,
  subtitle: `Find out what happens when a namespace shares its name with another declaration, which pairs are allowed, and how to use the ones that help.`,
  introduction: [
    `Merging namespaces sounds like an accident waiting to happen: two declarations with the same name in one program, and the compiler shrugs. In most languages that is an error. In TypeScript it is a feature with rules, and you have probably used it without noticing, because the typings of many popular libraries rely on it.`,
    `The need behind it is an old JavaScript habit. A function can carry properties. You call a library as a function and also read version or defaults from it. A single function declaration cannot describe both, but a function plus a namespace of the same name can.`,
    `The rules decide everything here. Which pairs may share a name, which one has to come first, what each half can see of the other, and what breaks at runtime although the compiler was happy. Those are the questions this lesson answers.`
  ],
  summary: [
    `Blocks with the same namespace name join, and only exported members cross from one block to the other.`,
    `A namespace can add properties to a function, static members and types to a class, and helpers to an enum.`,
    `The function or class has to come first and in the same file, unless the namespace holds only types.`,
    `Every declaration creates a type, a value, a namespace or a mix, and collisions come from two values without a merging rule.`,
    `Merged exports travel under one name, so both halves need the same export status.`,
    `With declare global you can extend typings that a library keeps in a global namespace, adding types but no behaviour.`
  ],
  metaTitle: `Merging Namespaces in TypeScript With Classes and Enums`,
  metaDescription: `Learn how merging namespaces works in TypeScript: combining blocks, adding members to functions, classes and enums, order rules, conflicts and typings.`,
  keywords: [
    `merging namespaces`,
    `typescript declaration merging`,
    `namespace and class same name`,
    `namespace and function`,
    `enum with functions`,
    `function properties typescript`,
    `companion namespace`,
    `declare global namespace`
  ],
  level: `advanced`,
  readTime: 34,
  updated: `2026-12-25`,
  versions: `TypeScript 5.0.4 (strict) · verified on Node.js 20.20.1`,
  prerequisites: [
    `Namespaces: the export keyword inside a block and the object a namespace compiles to.`,
    `Classes with static members, and enums.`,
    `Interfaces, including the fact that two interfaces with one name combine.`
  ],
  commonMistakes: [
    `Placing the namespace above the class or function it extends.`,
    `Expecting private members of one block to be visible in the other.`,
    `Trying to override an exported member by declaring it a second time.`,
    `Exporting a constant called name or length into the namespace of a function or class.`,
    `Looping over an enum that has helper functions attached.`,
    `Exporting only one half of a merged pair.`,
    `Extending a library's namespace from a module without declare global, which creates an unrelated local namespace.`
  ],
  bestPractices: [
    `Use a merged namespace mainly for types, and static members or modules for values.`,
    `Keep both halves next to each other in the file, main declaration first.`,
    `Prefer a union type with a const object of the same name to an enum with a namespace in new code.`,
    `Attach function properties by direct assignment if no types are involved.`,
    `Make properties you add to foreign interfaces optional.`,
    `Collect all global additions in one file that is easy to find.`,
    `Ask which of type, value and namespace a declaration creates when a name collides.`
  ],
  faq: [
    {
      question: `Is merging a namespace with a class still good style?`,
      answer: `For types that belong to the class it is acceptable, and some codebases like it a lot. For values, static members are clearer. In a module you can also export the type under its own name, which is what most new code does.`
    },
    {
      question: `Can I merge declarations from two different modules?`,
      answer: `Not with a plain namespace, because each module has its own scope. For that you use module augmentation, a declare module block with the name of the module, which has its own lesson under declaring ambient modules.`
    },
    {
      question: `Do these merges work with esbuild or Babel?`,
      answer: `Pairs within one file are generally handled, since the tool sees both halves. Namespaces spread over several script files are the problem. Check your tool's notes on TypeScript support, and prefer type-only namespaces to be safe.`
    }
  ],
  furtherReading: [
    {
      label: `TypeScript Handbook: Declaration Merging`,
      url: `https://www.typescriptlang.org/docs/handbook/declaration-merging.html`
    },
    {
      label: `TypeScript Handbook: Declaration files by example`,
      url: `https://www.typescriptlang.org/docs/handbook/declaration-files/by-example.html`
    },
    {
      label: `TypeScript 3.1 release notes: properties on functions`,
      url: `https://www.typescriptlang.org/docs/handbook/release-notes/typescript-3-1.html`
    },
    {
      label: `MDN: Function name property`,
      url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Function/name`
    }
  ],
  related: [
    {
      label: `Namespaces`,
      path: `/typescript/v1/namespaces`,
      lessonId: `namespaces`
    },
    {
      label: `Nested Namespaces`,
      path: `/typescript/v1/namespaces/nestedNamespaces`,
      lessonId: `nested-namespaces`
    },
    {
      label: `Declaring Ambient Modules`,
      path: `/typescript/v1/namespaces/declaringAmbientModules`,
      lessonId: `declaring-ambient-modules`
    },
    {
      label: `Enums`,
      path: `/typescript/v1/enums`,
      lessonId: `enums`
    }
  ],
  previous: {
    label: `Declaring Ambient Modules`,
    path: `/typescript/v1/namespaces/declaringAmbientModules`,
    lessonId: `declaring-ambient-modules`
  },
  next: {
    label: `Decorators`,
    path: `/typescript/v1/decorators`,
    lessonId: `decorators`
  },
  topics: [
    {
      heading: `1. Two blocks, one namespace`,
      level: `beginner`,
      estimatedWords: 456,
      subtopics: [
        {
          heading: `1.1 Private members stay in their own block`,
          level: `intermediate`
        },
        {
          heading: `1.2 What happens when both blocks use one name`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `2. Giving a function properties`,
      level: `intermediate`,
      estimatedWords: 544,
      subtopics: [
        {
          heading: `2.1 The function has to come first`,
          level: `intermediate`
        },
        {
          heading: `2.2 Assigning properties directly`,
          level: `intermediate`
        },
        {
          heading: `2.3 Property names a function already has`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `3. Adding to a class`,
      level: `intermediate`,
      estimatedWords: 443,
      subtopics: [
        {
          heading: `3.1 Static member or namespace member`,
          level: `intermediate`
        },
        {
          heading: `3.2 Helper classes that belong to a class`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `4. Adding functions to an enum`,
      level: `intermediate`,
      estimatedWords: 419,
      subtopics: [
        {
          heading: `4.1 Loops over a merged enum`,
          level: `intermediate`
        },
        {
          heading: `4.2 A literal union with a companion`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `5. Which declarations may share a name`,
      level: `advanced`,
      estimatedWords: 497,
      subtopics: [
        {
          heading: `5.1 An interface with a value companion`,
          level: `intermediate`
        },
        {
          heading: `5.2 Exporting a merged pair`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `6. Merging into a namespace you do not own`,
      level: `advanced`,
      estimatedWords: 449,
      subtopics: [
        {
          heading: `6.1 Environment variables with proper names`,
          level: `intermediate`
        },
        {
          heading: `6.2 An addition can conflict`,
          level: `advanced`
        }
      ]
    }
  ],
  miniProjectTitle: `Recipe scaler with a companion`,
  exerciseCount: 4,
  interviewCount: 4
};
