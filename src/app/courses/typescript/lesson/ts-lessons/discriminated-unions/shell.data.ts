import { ILessonOutline } from '../../ts-lesson/ts-lesson-outline.interface';

export const lessonPart: ILessonOutline = {
  slug: `discriminated-unions`,
  course: `TypeScript`,
  module: `Union and Intersection Types`,
  order: 69,
  title: `Discriminated Unions in TypeScript: Tagged Types and State Machines`,
  subtitle: `Give every variant a literal label, let one comparison reveal the rest, and make states that should not exist impossible to write.`,
  introduction: [
    `Look at a typical loading flag: { loading: boolean; data?: Report; error?: string }. Three fields, and at least eight combinations. Loading with an error. Not loading, no data, no error. Data and an error at once. The screen can only show three of these sensibly, and the others turn up in bug reports.`,
    `Discriminated unions fix this at the level of the type. You list the variants that really exist, and each one carries a literal property that says which it is. Compare that single property, and TypeScript knows all the others. The invalid combinations are not handled better, they simply cannot be written.`,
    `You need no new syntax for it, only literal types, a union and an if. What takes practice is the modelling: choosing the tag, deciding what belongs to which variant, and moving from one state to the next. This lesson goes through that step by step and ends with data that arrives from outside, where nobody promises you a correct tag.`
  ],
  summary: [
    `A literal property shared by all variants lets one comparison narrow the entire object.`,
    `Strings, numbers, booleans, null and enum members can all be tags, ranges cannot.`,
    `Destructured tags narrow their neighbours if everything is constant.`,
    `A state machine is a union with one variant per state and functions between them.`,
    `Tables of handlers and creators can be derived from the union, or the union from a map.`,
    `Outside data has to earn the union type through validation.`
  ],
  metaTitle: `Discriminated Unions in TypeScript: A Practical Guide`,
  metaDescription: `Learn TypeScript discriminated unions: choosing a tag, narrowing with switch and destructuring, modelling state machines, typed handlers and safe JSON input.`,
  keywords: [
    `discriminated unions`,
    `tagged union typescript`,
    `typescript state machine`,
    `discriminant property`,
    `narrowing by destructuring`,
    `impossible states`,
    `union switch`,
    `algebraic data types typescript`
  ],
  level: `intermediate`,
  readTime: 46,
  updated: `2026-12-25`,
  versions: `TypeScript 5.0.4 (strict) · verified on Node.js 20.20.1 · narrowing of destructured tags needs 4.6+, aliased conditions need 4.4+`,
  prerequisites: [
    `Union types of objects and literal types.`,
    `switch statements and early returns.`,
    `What narrowing means, for example after a typeof check.`
  ],
  commonMistakes: [
    `Typing the tag as string, or losing its literal type in a variable without annotation.`,
    `Keeping boolean flags beside the tag that say the same thing.`,
    `Putting properties in all variants because they exist in most of them.`,
    `Comparing the tag with a range such as >= 500 and expecting narrowing.`,
    `Destructuring with let or with a rest object and wondering why the type stays wide.`,
    `Changing only the tag of an existing object.`,
    `Asserting parsed JSON to the union without checking the tag.`
  ],
  bestPractices: [
    `Write down the states in plain words first, then what is known in each.`,
    `Use the same tag name throughout the project.`,
    `Let transition functions accept only the states they can start from.`,
    `Derive tags and variants with Union["kind"] and Extract.`,
    `Avoid default branches when all variants should be handled.`,
    `Convert external data at the edge and give unknown tags a variant of their own.`,
    `Prefer a switch until a table of handlers has a clear advantage.`
  ],
  faq: [
    {
      question: `Which name should the tag have?`,
      answer: `Any, as long as it is the same everywhere. kind and type are common for sorts of things, status or state for phases. Agree on one per project and stay with it.`
    },
    {
      question: `Discriminated union or class hierarchy?`,
      answer: `A union suits plain data and a fixed number of variants to which many functions are applied. Classes suit a growing number of variants that share a few operations. If data goes over the network, the union is usually simpler.`
    },
    {
      question: `Do discriminated unions cost anything at runtime?`,
      answer: `One short property per object and one comparison per check. The types themselves are erased.`
    }
  ],
  furtherReading: [
    {
      label: `TypeScript Handbook: Discriminated unions`,
      url: `https://www.typescriptlang.org/docs/handbook/2/narrowing.html#discriminated-unions`
    },
    {
      label: `TypeScript 4.6: destructured discriminated unions and indexed access inference`,
      url: `https://www.typescriptlang.org/docs/handbook/release-notes/typescript-4-6.html`
    },
    {
      label: `TypeScript 4.4: aliased conditions and discriminants`,
      url: `https://www.typescriptlang.org/docs/handbook/release-notes/typescript-4-4.html`
    },
    {
      label: `MDN: switch`,
      url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/switch`
    }
  ],
  related: [
    {
      label: `Union types`,
      path: `/typescript/v1/unionAndIntersectionTypes/unionTypes`,
      lessonId: `union-types`
    },
    {
      label: `Exhaustiveness checking`,
      path: `/typescript/v1/advance/exhaustivenessChecking`,
      lessonId: `exhaustiveness-checking`
    },
    {
      label: `Type Guards`,
      path: `/typescript/v1/typeGuards`,
      lessonId: `type-guards`
    },
    {
      label: `Extract<Type, Union>`,
      path: `/typescript/v1/utilityType/utExtractType`,
      lessonId: `ut-extract-type`
    }
  ],
  previous: {
    label: `Intersection types`,
    path: `/typescript/v1/unionAndIntersectionTypes/intersectionTypes`,
    lessonId: `intersection-types`
  },
  next: {
    label: `Advanced Types`,
    path: `/typescript/v1/advancedTypes`,
    lessonId: `advanced-types`
  },
  topics: [
    {
      heading: `1. The tag that tells variants apart`,
      level: `beginner`,
      estimatedWords: 516,
      subtopics: [
        {
          heading: `1.1 What can serve as a tag`,
          level: `beginner`
        },
        {
          heading: `1.2 Creating values without losing the literal`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `2. Narrowing with if and switch`,
      level: `beginner`,
      estimatedWords: 516,
      subtopics: [
        {
          heading: `2.1 null as a discriminant`,
          level: `beginner`
        },
        {
          heading: `2.2 Filtering a list by its tag`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `3. Destructuring and narrowing`,
      level: `intermediate`,
      estimatedWords: 479,
      subtopics: [
        {
          heading: `3.1 The rest object stays wide`,
          level: `intermediate`
        },
        {
          heading: `3.2 Tuples as discriminated unions`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `4. Modelling a state machine`,
      level: `intermediate`,
      estimatedWords: 487,
      subtopics: [
        {
          heading: `4.1 Transitions as functions`,
          level: `intermediate`
        },
        {
          heading: `4.2 A reducer with states and events`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `5. Deriving types from the union`,
      level: `advanced`,
      estimatedWords: 493,
      subtopics: [
        {
          heading: `5.1 Calling the right handler`,
          level: `advanced`
        },
        {
          heading: `5.2 One result type for the whole project`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `6. Limits and data from outside`,
      level: `advanced`,
      estimatedWords: 506,
      subtopics: [
        {
          heading: `6.1 Tags inside nested objects`,
          level: `intermediate`
        },
        {
          heading: `6.2 Updating a variant safely`,
          level: `advanced`
        }
      ]
    }
  ],
  miniProjectTitle: `Parcel tracking from an event log`,
  exerciseCount: 4,
  interviewCount: 5
};
