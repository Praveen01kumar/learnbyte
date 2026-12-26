import { ILessonOutline } from '../../ts-lesson/ts-lesson-outline.interface';

export const lessonPart: ILessonOutline = {
  slug: `utility-type`,
  course: `TypeScript`,
  module: `Utility Type`,
  order: 78,
  title: `TypeScript Utility Types: The Built-in Toolbox and How to Choose`,
  subtitle: `Tour every utility type that ships with the compiler, learn which question each one answers, and stop writing near-identical types by hand.`,
  introduction: [
    `TypeScript utility types are small generic types that ship with the compiler and turn one type into another. They exist because of a chore you will recognise. You have a type for a plant in a nursery catalogue. Then the edit form needs the same fields, all optional. The price list needs three of the fields. The import script needs everything except the id. Four hand-written types later, someone renames a field and only two of them get updated.`,
    `A utility type lets you say "the same thing, but optional" or "the same thing, minus the id" and have the compiler work it out. Change the original and everything derived from it follows.`,
    `This lesson is the map. You will see what families the utilities fall into, what question each one answers, how they are built, and where they quietly fail to help. Most of them also have a lesson of their own, and you will know which one to open when you need the details.`
  ],
  summary: [
    `A utility type is a generic alias that takes a type and returns a changed copy at compile time.`,
    `Partial, Required and Readonly alter modifiers. Pick, Omit and Record decide which properties exist.`,
    `Exclude, Extract and NonNullable filter unions, member by member.`,
    `Parameters, ReturnType, InstanceType, ConstructorParameters and Awaited read types out of code you already have.`,
    `Object utilities are shallow, and none of them touches a value at runtime.`,
    `Choose by asking what you have and what should change, and write a plain type when no real relationship exists.`
  ],
  metaTitle: `TypeScript Utility Types: Overview and How to Choose`,
  metaDescription: `Learn what each built-in TypeScript utility type does, from Partial and Pick to ReturnType and Awaited, and how to choose the right one for the job.`,
  keywords: [
    `typescript utility types`,
    `built-in utility types`,
    `partial pick omit record`,
    `readonly type`,
    `nonnullable`,
    `returntype parameters`,
    `exclude extract`,
    `choose utility type`
  ],
  level: `intermediate`,
  readTime: 36,
  updated: `2026-12-26`,
  versions: `TypeScript 5.0.4 (strict) · verified on Node.js 20.20.1 · Awaited needs 4.5+, NoInfer needs 5.4+`,
  prerequisites: [
    `Object types with optional and readonly properties.`,
    `Union types and string literal types.`,
    `Reading a generic type such as Array<string>.`
  ],
  commonMistakes: [
    `Treating Omit as if it deleted data. The object still has the property until your code removes it.`,
    `Using Exclude on an object type and wondering why nothing changed.`,
    `Applying Partial to an entire domain model, after which every function has to deal with undefined.`,
    `Misspelling a key in Omit or Exclude, which neither of them reports.`,
    `Assuming Readonly or Partial reach into nested objects. They change the top level only.`,
    `Running Omit over a union of object types and losing the properties that were not shared.`,
    `Leaving out typeof in ReturnType and Parameters.`
  ],
  bestPractices: [
    `Keep one complete source type per concept and derive the views from it.`,
    `Prefer Pick for data that leaves your system, so new fields stay private until somebody lists them.`,
    `Use Record with a literal union whenever each member needs exactly one entry.`,
    `Name the result of a combination after its purpose, such as BookingPatch, and not after its construction.`,
    `Apply defaults once and return a Required type, instead of repeating fallbacks.`,
    `Write separate interfaces where two systems meet, even when they look the same today.`,
    `Write out return types for exported functions, and use ReturnType inside a module.`
  ],
  faq: [
    {
      question: `Do I have to import utility types?`,
      answer: `No. They are declared globally in the library files that come with TypeScript, so they are available in every file as long as you have not switched the standard library off with noLib.`
    },
    {
      question: `Do utility types slow down my program?`,
      answer: `Not at runtime, because they are erased. They cost the compiler a little work, which only becomes noticeable with deeply nested or recursive types over very large unions.`
    },
    {
      question: `Can I create my own utility types?`,
      answer: `Yes, and the built-in ones are good examples to copy from. A utility is just a generic type alias. Common additions are a recursive Readonly and a version of Omit that rejects unknown keys.`
    },
    {
      question: `Should I memorise all of them?`,
      answer: `Learn Partial, Pick, Omit, Record and ReturnType first. Those cover most daily work. For the others it is enough to know that they exist and to look them up when the situation appears.`
    }
  ],
  furtherReading: [
    {
      label: `TypeScript Handbook: Utility Types`,
      url: `https://www.typescriptlang.org/docs/handbook/utility-types.html`
    },
    {
      label: `TypeScript Handbook: Mapped Types`,
      url: `https://www.typescriptlang.org/docs/handbook/2/mapped-types.html`
    },
    {
      label: `TypeScript Handbook: Conditional Types`,
      url: `https://www.typescriptlang.org/docs/handbook/2/conditional-types.html`
    },
    {
      label: `TypeScript 4.5 release notes: Awaited`,
      url: `https://www.typescriptlang.org/docs/handbook/release-notes/typescript-4-5.html`
    }
  ],
  related: [
    {
      label: `Record<Keys, Type>`,
      path: `/typescript/v1/utilityType/recordType`,
      lessonId: `record-type`
    },
    {
      label: `Pick<Type, Keys>`,
      path: `/typescript/v1/utilityType/pickType`,
      lessonId: `pick-type`
    },
    {
      label: `Creating Types from Utility Type`,
      path: `/typescript/v1/utilityType/creatingTypes`,
      lessonId: `creating-types`
    },
    {
      label: `Mapped types`,
      path: `/typescript/v1/advancedTypes/mappedTypes`,
      lessonId: `mapped-types`
    }
  ],
  previous: {
    label: `Template literal types`,
    path: `/typescript/v1/advancedTypes/templateLiteralTypes`,
    lessonId: `template-literal-types`
  },
  next: {
    label: `Partial<Type>`,
    path: `/typescript/v1/utilityType/utPartialType`,
    lessonId: `ut-partial-type`
  },
  topics: [
    {
      heading: `1. What a utility type is`,
      level: `beginner`,
      estimatedWords: 556,
      subtopics: [
        {
          heading: `1.1 One source type, several views`,
          level: `beginner`
        },
        {
          heading: `1.2 Reading the definitions yourself`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `2. Utilities that change property modifiers`,
      level: `beginner`,
      estimatedWords: 504,
      subtopics: [
        {
          heading: `2.1 Partial for changes, Required for finished objects`,
          level: `beginner`
        },
        {
          heading: `2.2 Readonly stops at the first level`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `3. Utilities that choose or build properties`,
      level: `beginner`,
      estimatedWords: 515,
      subtopics: [
        {
          heading: `3.1 Record for a complete table`,
          level: `beginner`
        },
        {
          heading: `3.2 Unions of objects need care with Pick and Omit`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `4. Utilities that filter unions`,
      level: `intermediate`,
      estimatedWords: 484,
      subtopics: [
        {
          heading: `4.1 NonNullable after a check`,
          level: `beginner`
        },
        {
          heading: `4.2 Extract to find a member by its tag`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `5. Utilities that read functions, classes and promises`,
      level: `intermediate`,
      estimatedWords: 413,
      subtopics: [
        {
          heading: `5.1 Parameters for wrappers`,
          level: `intermediate`
        },
        {
          heading: `5.2 Stacking Awaited on ReturnType`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `6. Choosing the right one, and knowing when not to`,
      level: `advanced`,
      estimatedWords: 481,
      subtopics: [
        {
          heading: `6.1 Combining utilities in readable steps`,
          level: `intermediate`
        },
        {
          heading: `6.2 When a plain type or a generic is better`,
          level: `advanced`
        }
      ]
    }
  ],
  miniProjectTitle: `A tool library that lends drills and ladders`,
  exerciseCount: 4,
  interviewCount: 4
};
