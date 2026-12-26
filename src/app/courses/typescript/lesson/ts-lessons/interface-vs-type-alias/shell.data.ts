import { ILessonOutline } from '../../ts-lesson/ts-lesson-outline.interface';

export const lessonPart: ILessonOutline = {
  slug: `interface-vs-type-alias`,
  course: `TypeScript`,
  module: `Interfaces`,
  order: 22,
  title: `Interface vs. Type Alias in TypeScript: Real Differences and a Rule That Works`,
  subtitle: `Compare the two feature by feature, see the handful of cases where the choice changes behaviour, and settle on a convention you can explain.`,
  introduction: [
    `Interface vs. type alias is the question every TypeScript team argues about once, usually in a code review that was supposed to be about something else. For a plain object shape the two are so close that either answer works, and that is precisely why the discussion never ends. People trade opinions about the ninety percent where nothing depends on it.`,
    `This lesson is about the other ten percent. There are things only an alias can name, things only an interface can do, and three situations where both compile but behave differently: conflicting members, index signatures and error messages. Know those and the choice becomes boring, as it should be.`,
    `You will not find a verdict that one of them is obsolete. What you will find at the end is a default you can write into a style guide in one sentence, along with the exceptions and the reason for each.`
  ],
  summary: [
    `For plain object shapes the two forms are interchangeable, and values flow freely between them.`,
    `Unions, tuples, primitives and computed types need an alias.`,
    `Merging and the this type need an interface.`,
    `extends checks conflicts at the declaration; & accepts them and may produce never.`,
    `Only aliases are implicitly compatible with index signatures, a consequence of interfaces being open.`,
    `Pick a default, automate it, and deviate only for one of the reasons above.`
  ],
  metaTitle: `Interface vs Type Alias in TypeScript: Which to Use?`,
  metaDescription: `Interface vs type alias in TypeScript: what each one alone can do, how extends differs from &, the index signature surprise, and a simple rule to choose.`,
  keywords: [
    `interface vs type`,
    `typescript type alias`,
    `interface vs type alias`,
    `extends vs intersection`,
    `implicit index signature`,
    `when to use interface typescript`,
    `declaration merging`
  ],
  level: `intermediate`,
  readTime: 37,
  updated: `2026-12-25`,
  versions: `TypeScript 5.0.4 (strict) · verified on Node.js 20.20.1`,
  prerequisites: [
    `Interfaces, including extends and implements.`,
    `Union types and literal types at a basic level.`,
    `Generic types such as Record<string, number> when you see them in use.`
  ],
  commonMistakes: [
    `Using & to override a property and ending up with never.`,
    `Exporting an alias from a package that users are supposed to augment.`,
    `Working around the index signature error with a wide index signature on the interface.`,
    `Treating an alias for a primitive, such as Cents, as if it prevented mix-ups.`,
    `Claiming that aliases cannot be generic, recursive or implemented by classes.`,
    `Reusing a global name for an interface in a script file, where it merges instead of failing.`,
    `Spending review time on the keyword instead of on the shape.`
  ],
  bestPractices: [
    `Write one sentence into your style guide, for example: interface for objects, type for everything else.`,
    `Enforce it with the consistent-type-definitions lint rule, so that nobody has to comment on it.`,
    `Prefer extends for building object types, because it reports conflicts immediately.`,
    `Name the variants of a union as interfaces and the union itself as an alias.`,
    `Keep exported extension points open as interfaces and results closed as aliases.`,
    `Compile after every conversion and pay attention to calls that take a Record.`,
    `Use Omit when a combined type has to replace a member.`
  ],
  faq: [
    {
      question: `Is type or interface better for React or Angular component data?`,
      answer: `Both work. Follow the convention of the project. For unions of allowed inputs you will need an alias anyway, and for a plain model such as a user or a product many teams prefer an interface.`
    },
    {
      question: `Is interface faster than type?`,
      answer: `At runtime there is no difference, because neither exists there. While compiling, extends is cheaper to check than large intersections. For ordinary object types without deep composition the difference is not measurable.`
    },
    {
      question: `Should I convert my existing types to one form?`,
      answer: `Only when you touch the file anyway, or with an automatic lint fix that you review. Run the compiler afterwards, as merged declarations and index signatures are the places where a conversion changes behaviour.`
    }
  ],
  furtherReading: [
    {
      label: `TypeScript Handbook: Differences Between Type Aliases and Interfaces`,
      url: `https://www.typescriptlang.org/docs/handbook/2/everyday-types.html#differences-between-type-aliases-and-interfaces`
    },
    {
      label: `TypeScript Handbook: Interfaces vs. Intersections`,
      url: `https://www.typescriptlang.org/docs/handbook/2/objects.html#interface-extension-vs-intersection`
    },
    {
      label: `TypeScript Handbook: Declaration Merging`,
      url: `https://www.typescriptlang.org/docs/handbook/declaration-merging.html`
    },
    {
      label: `TypeScript wiki: Preferring interfaces over intersections`,
      url: `https://github.com/microsoft/TypeScript/wiki/Performance#preferring-interfaces-over-intersections`
    },
    {
      label: `typescript-eslint: consistent-type-definitions`,
      url: `https://typescript-eslint.io/rules/consistent-type-definitions/`
    }
  ],
  related: [
    {
      label: `Interfaces`,
      path: `/typescript/v1/interfaces`,
      lessonId: `interfaces`
    },
    {
      label: `Extending interfaces`,
      path: `/typescript/v1/interfaces/extendingInterfaces`,
      lessonId: `extending-interfaces`
    },
    {
      label: `Aliases Type`,
      path: `/typescript/v1/advance/aliasesType`,
      lessonId: `aliases-type`
    },
    {
      label: `Object types`,
      path: `/typescript/v1/fundamentals/object-types`,
      lessonId: `object-types`
    }
  ],
  previous: {
    label: `Extending interfaces`,
    path: `/typescript/v1/interfaces/extendingInterfaces`,
    lessonId: `extending-interfaces`
  },
  next: {
    label: `Classes`,
    path: `/typescript/v1/classes`,
    lessonId: `classes`
  },
  topics: [
    {
      heading: `1. Two ways to name the same object`,
      level: `beginner`,
      estimatedWords: 550,
      subtopics: [
        {
          heading: `1.1 What both of them support`,
          level: `beginner`
        },
        {
          heading: `1.2 Neither of them creates a distinct type`,
          level: `beginner`
        }
      ]
    },
    {
      heading: `2. What only a type alias can name`,
      level: `beginner`,
      estimatedWords: 538,
      subtopics: [
        {
          heading: `2.1 Unions of object shapes`,
          level: `intermediate`
        },
        {
          heading: `2.2 Types computed from other types`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `3. What only an interface can do`,
      level: `intermediate`,
      estimatedWords: 512,
      subtopics: [
        {
          heading: `3.1 Public types that others can augment`,
          level: `intermediate`
        },
        {
          heading: `3.2 The polymorphic this type`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `4. Combining shapes: extends against the ampersand`,
      level: `intermediate`,
      estimatedWords: 496,
      subtopics: [
        {
          heading: `4.1 Same conflict, two moments`,
          level: `intermediate`
        },
        {
          heading: `4.2 Mixing both forms in one declaration`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `5. Where the same shape behaves differently`,
      level: `advanced`,
      estimatedWords: 556,
      subtopics: [
        {
          heading: `5.1 Ways around the missing index signature`,
          level: `advanced`
        },
        {
          heading: `5.2 Names in error messages and hovers`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `6. Choosing, converting and staying consistent`,
      level: `advanced`,
      estimatedWords: 537,
      subtopics: [
        {
          heading: `6.1 Converting one form into the other`,
          level: `intermediate`
        },
        {
          heading: `6.2 Deciding for a published package`,
          level: `advanced`
        }
      ]
    }
  ],
  miniProjectTitle: `Festival programme board`,
  exerciseCount: 3,
  interviewCount: 4
};
