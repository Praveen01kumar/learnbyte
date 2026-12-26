import { ILessonOutline } from '../../ts-lesson/ts-lesson-outline.interface';

export const lessonPart: ILessonOutline = {
  slug: `ut-partial-type`,
  course: `TypeScript`,
  module: `Utility Type`,
  order: 80,
  title: `TypeScript Partial<Type>: How It Works and How to Use It Safely`,
  subtitle: `Build Partial by hand once, then use the built-in for updates, defaults, drafts and test data without letting undefined slip through.`,
  introduction: [
    `TypeScript Partial<Type> takes an object type and gives you a copy in which every property may be left out. You reach for it when somebody sends only the fields that changed, when options have defaults, or when a form is half filled in. The complete type would be a lie in those places, and loosening the complete type would punish all the code that relies on it.`,
    `The utility itself is one line long. We will write that line ourselves first, because every variation you meet later, such as optional except for the id or optional all the way down, is a small edit of it.`,
    `Then comes the part that costs people an evening: a property that is present with the value undefined. Partial allows it by default, spread copies it faithfully, and a good value gets wiped. You will see it happen, and you will see three ways to stop it.`
  ],
  summary: [
    `Partial loops over keyof T, copies each value type with T[K] and adds a question mark.`,
    `Because the loop runs over keyof T, readonly markers and tuple shapes are carried over.`,
    `A complete object spread first and a partial spread second gives a complete object again.`,
    `Pick and Omit around Partial decide which fields must be present and which may never be sent.`,
    `An explicit undefined overwrites on merge unless a compiler option or your own code prevents it.`,
    `Deep partials are the same mapping calling itself, with a list of types it must not open.`
  ],
  metaTitle: `TypeScript Partial<Type>: Updates, Defaults, Pitfalls`,
  metaDescription: `Learn how TypeScript Partial<Type> is built as a mapped type, then use it for updates, defaults, drafts and test builders without undefined surprises.`,
  keywords: [
    `typescript partial`,
    `partial type typescript`,
    `partial utility type`,
    `mapped type optional`,
    `deep partial typescript`,
    `partial update function`,
    `exactOptionalPropertyTypes`,
    `homomorphic mapped type`
  ],
  level: `intermediate`,
  readTime: 38,
  updated: `2026-12-25`,
  versions: `TypeScript 5.0.4 (strict) · verified on Node.js 20.20.1 · exactOptionalPropertyTypes needs 4.4+`,
  prerequisites: [
    `Interfaces with optional and readonly properties.`,
    `Object spread and the ?? operator from JavaScript.`,
    `Basic generics: a type alias or function with one type parameter.`
  ],
  commonMistakes: [
    `Maintaining a second interface by hand with the same properties marked optional.`,
    `Spreading a patch that contains an explicit undefined and wiping a good value.`,
    `Putting the defaults after the overrides, so that nothing the caller passes has any effect.`,
    `Accepting Partial of a whole record from outside, including fields nobody should edit.`,
    `Turning a draft into the complete type with as instead of checking its fields.`,
    `Letting a deep partial descend into dates and functions.`,
    `Typing long-lived state as Partial when it is complete after start-up.`
  ],
  bestPractices: [
    `Derive the loose type from the strict one, never the other way round.`,
    `Give the partial type a name that states its purpose, such as RepairChange or AccountPatch.`,
    `Convert partial input to the complete type close to where it arrives.`,
    `Keep identifiers required and protected fields out by combining Partial with Pick and Omit.`,
    `Turn on exactOptionalPropertyTypes in new projects.`,
    `Copy allowed fields by name when the patch comes from outside your program.`
  ],
  faq: [
    {
      question: `Is there a built-in DeepPartial in TypeScript?`,
      answer: `There is not. The language leaves it out because projects disagree on how arrays and class instances should behave. Define one with the rules your data needs and keep it in a shared types file.`
    },
    {
      question: `Does Partial change the object at runtime?`,
      answer: `It does not touch it. The type disappears during compilation, and an object keeps the properties you gave it. Merging with defaults is code you write yourself.`
    },
    {
      question: `What is the opposite of Partial?`,
      answer: `Required, which removes the question mark from every property. It undoes Partial for types whose properties were all required to begin with. It cannot restore which properties were optional in the original.`
    }
  ],
  furtherReading: [
    {
      label: `Utility Types: Partial`,
      url: `https://www.typescriptlang.org/docs/handbook/utility-types.html#partialtype`
    },
    {
      label: `TypeScript Handbook: Mapped Types`,
      url: `https://www.typescriptlang.org/docs/handbook/2/mapped-types.html`
    },
    {
      label: `TSConfig reference: exactOptionalPropertyTypes`,
      url: `https://www.typescriptlang.org/tsconfig#exactOptionalPropertyTypes`
    },
    {
      label: `MDN: Spread syntax`,
      url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Spread_syntax`
    }
  ],
  related: [
    {
      label: `Required<Type>`,
      path: `/typescript/v1/utilityType/utRequiredType`,
      lessonId: `ut-required-type`
    },
    {
      label: `Mapped types`,
      path: `/typescript/v1/advancedTypes/mappedTypes`,
      lessonId: `mapped-types`
    },
    {
      label: `Omit<Type, Keys>`,
      path: `/typescript/v1/utilityType/omitType`,
      lessonId: `omit-type`
    },
    {
      label: `Creating Types from Utility Type`,
      path: `/typescript/v1/utilityType/creatingTypes`,
      lessonId: `creating-types`
    }
  ],
  previous: {
    label: `Utility Type`,
    path: `/typescript/v1/utilityType`,
    lessonId: `utility-type`
  },
  next: {
    label: `Record<Keys, Type>`,
    path: `/typescript/v1/utilityType/recordType`,
    lessonId: `record-type`
  },
  topics: [
    {
      heading: `1. What Partial<Type> gives you`,
      level: `beginner`,
      estimatedWords: 483,
      subtopics: [
        {
          heading: `1.1 A hand-written optional copy drifts`,
          level: `beginner`
        },
        {
          heading: `1.2 Missing is allowed, wrong is not`,
          level: `beginner`
        }
      ]
    },
    {
      heading: `2. How Partial is built as a mapped type`,
      level: `intermediate`,
      estimatedWords: 647,
      subtopics: [
        {
          heading: `2.1 T[K] carries each value type along`,
          level: `intermediate`
        },
        {
          heading: `2.2 Why readonly survives the mapping`,
          level: `intermediate`
        },
        {
          heading: `2.3 Partial of an array or a tuple`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `3. Partial updates to stored records`,
      level: `intermediate`,
      estimatedWords: 448,
      subtopics: [
        {
          heading: `3.1 Requiring the id in a change request`,
          level: `intermediate`
        },
        {
          heading: `3.2 Keeping protected fields out of a patch`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `4. Defaults, drafts and test builders`,
      level: `intermediate`,
      estimatedWords: 449,
      subtopics: [
        {
          heading: `4.1 Drafts that grow into complete values`,
          level: `intermediate`
        },
        {
          heading: `4.2 Test builders with overrides`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `5. When undefined slips through a Partial`,
      level: `advanced`,
      estimatedWords: 462,
      subtopics: [
        {
          heading: `5.1 exactOptionalPropertyTypes closes the gap`,
          level: `advanced`
        },
        {
          heading: `5.2 Dropping undefined before the merge`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `6. Deep partial and generic code`,
      level: `advanced`,
      estimatedWords: 601,
      subtopics: [
        {
          heading: `6.1 Stopping a deep partial at dates and functions`,
          level: `advanced`
        },
        {
          heading: `6.2 Merging nested changes level by level`,
          level: `advanced`
        },
        {
          heading: `6.3 Partial<T> when T is still unknown`,
          level: `advanced`
        }
      ]
    }
  ],
  miniProjectTitle: `Greenhouse zone controller`,
  exerciseCount: 4,
  interviewCount: 4
};
