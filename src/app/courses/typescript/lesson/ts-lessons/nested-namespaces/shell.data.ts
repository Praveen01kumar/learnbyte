import { ILessonOutline } from '../../ts-lesson/ts-lesson-outline.interface';

export const lessonPart: ILessonOutline = {
  slug: `nested-namespaces`,
  course: `TypeScript`,
  module: `Namespaces`,
  order: 46,
  title: `Nested Namespaces in TypeScript: Dotted Names, Scope and Flattening`,
  subtitle: `Put containers inside containers, understand which names each level can see, and know when the tree has grown too deep.`,
  introduction: [
    `Nested namespaces are what you get when a container grows until it needs drawers. A hospital application starts with one namespace, then billing wants its own corner, then insurance inside billing, and one day a colleague types Hospital.Billing.Insurance.Claims.submit and asks who came up with that.`,
    `The mechanics are simple: a namespace may contain other namespaces. The questions that cost time are about visibility. Does an outer block see private members of an inner one? Does the inner one see the outer? Why does new Date() suddenly fail inside a namespace that has a child called Date?`,
    `You will learn how each level is exported, how the compiler searches for a name, what the tree looks like in JavaScript, and how to take a deep tree apart again when nobody remembers why it has five storeys.`
  ],
  summary: [
    `A nested namespace is a member of its parent, and each level decides with export whether outsiders may pass.`,
    `namespace A.B.C is shorthand for three nested blocks in which B and C are exported.`,
    `Bare names are searched from the innermost block outwards, so inner declarations hide outer ones and even globals.`,
    `In JavaScript the tree is a set of nested functions filling nested objects, with type-only branches missing.`,
    `An import alias can stand for an entire branch and keeps its types reachable.`,
    `Modules, export * as and nested objects replace most trees with less ceremony.`
  ],
  metaTitle: `Nested Namespaces in TypeScript: Scope and Output`,
  metaDescription: `Learn how nested namespaces work in TypeScript: exporting each level, the dotted shorthand, name lookup, shadowed globals, emitted code and flattening.`,
  keywords: [
    `nested namespaces typescript`,
    `typescript dotted namespace`,
    `namespace scope`,
    `namespace shadowing`,
    `qualified names`,
    `export namespace`,
    `flatten namespaces`,
    `typescript namespace hierarchy`
  ],
  level: `intermediate`,
  readTime: 32,
  updated: `2026-12-25`,
  versions: `TypeScript 5.0.4 (strict) · verified on Node.js 20.20.1`,
  prerequisites: [
    `The lesson on namespaces: export visibility and the object a namespace compiles to.`,
    `Closures and variable scope in JavaScript.`,
    `Interfaces and basic function types.`
  ],
  commonMistakes: [
    `Exporting the function but not the namespace around it.`,
    `Expecting the parent to see private members of its child.`,
    `Naming a child after a built-in object and losing access to that object inside the parent.`,
    `Giving a child the same name as the root, which blocks the full path from inside.`,
    `Reading from a child above its declaration while the parent is still loading.`,
    `Using a const as an alias for a branch and then missing its types.`,
    `Building one level per department, team or folder without asking whether the level helps a caller.`
  ],
  bestPractices: [
    `Stay at one or two levels, and make each level answer the question "which part of it?".`,
    `Use the dotted header when a block fills a single leaf.`,
    `Keep helper branches unexported and let the parent speak for them.`,
    `Order sibling blocks so that each uses only those above it.`,
    `Alias a whole branch if you need both its types and its functions.`,
    `Choose child names from your domain, never from the list of JavaScript globals.`,
    `Flatten from the leaves upwards, and move before you rename.`
  ],
  faq: [
    {
      question: `How deep should nested namespaces go?`,
      answer: `Two levels cover nearly every reasonable case. A third needs a reason you can state in a sentence. If you find yourself writing aliases in every file to survive the paths, the tree is too deep.`
    },
    {
      question: `Can I nest a namespace inside a class or a function?`,
      answer: `No. Namespaces are allowed at the top of a file and inside other namespaces. For a class you can achieve the dotted look with static members, or with a namespace of the same name next to the class.`
    },
    {
      question: `Is Outer.Inner slower than a plain function call?`,
      answer: `There is an additional property read per level. Engines optimise repeated reads of stable objects very well, so in practice you will not measure it. Readability is the better argument for short paths.`
    }
  ],
  furtherReading: [
    {
      label: `TypeScript Handbook: Namespaces`,
      url: `https://www.typescriptlang.org/docs/handbook/namespaces.html`
    },
    {
      label: `TypeScript Handbook: Library Structures`,
      url: `https://www.typescriptlang.org/docs/handbook/declaration-files/library-structures.html`
    },
    {
      label: `MDN: Closures`,
      url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Closures`
    },
    {
      label: `MDN: export`,
      url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/export`
    }
  ],
  related: [
    {
      label: `Namespaces`,
      path: `/typescript/v1/namespaces`,
      lessonId: `namespaces`
    },
    {
      label: `Merging Namespaces`,
      path: `/typescript/v1/namespaces/mergingNamespaces`,
      lessonId: `merging-namespaces`
    },
    {
      label: `Re-Exporting`,
      path: `/typescript/v1/modules/reExporting`,
      lessonId: `re-exporting`
    }
  ],
  previous: {
    label: `Namespaces`,
    path: `/typescript/v1/namespaces`,
    lessonId: `namespaces`
  },
  next: {
    label: `Declaring Ambient Modules`,
    path: `/typescript/v1/namespaces/declaringAmbientModules`,
    lessonId: `declaring-ambient-modules`
  },
  topics: [
    {
      heading: `1. Putting a namespace inside a namespace`,
      level: `beginner`,
      estimatedWords: 493,
      subtopics: [
        {
          heading: `1.1 Every level needs its own export`,
          level: `beginner`
        },
        {
          heading: `1.2 The inner block sees out, the outer does not see in`,
          level: `beginner`
        }
      ]
    },
    {
      heading: `2. The dotted shorthand`,
      level: `beginner`,
      estimatedWords: 439,
      subtopics: [
        {
          heading: `2.1 Segments of a dotted name are exported for you`,
          level: `intermediate`
        },
        {
          heading: `2.2 Several leaves under one root`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `3. How the compiler looks up a name`,
      level: `intermediate`,
      estimatedWords: 424,
      subtopics: [
        {
          heading: `3.1 Reaching past a hidden name`,
          level: `intermediate`
        },
        {
          heading: `3.2 A child that hides a global`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `4. What the tree looks like in JavaScript`,
      level: `intermediate`,
      estimatedWords: 476,
      subtopics: [
        {
          heading: `4.1 Order inside the parent matters`,
          level: `intermediate`
        },
        {
          heading: `4.2 Branches that contain only types`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `5. Working with long paths`,
      level: `intermediate`,
      estimatedWords: 438,
      subtopics: [
        {
          heading: `5.1 Aliases inside the tree`,
          level: `intermediate`
        },
        {
          heading: `5.2 Nested trees in declaration files`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `6. Flattening a tree that grew too deep`,
      level: `advanced`,
      estimatedWords: 458,
      subtopics: [
        {
          heading: `6.1 Keeping the tree for callers`,
          level: `intermediate`
        },
        {
          heading: `6.2 Nested objects when you need lookup by key`,
          level: `advanced`
        }
      ]
    }
  ],
  miniProjectTitle: `Concert hall back office`,
  exerciseCount: 4,
  interviewCount: 4
};
