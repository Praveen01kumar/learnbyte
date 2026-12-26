import { ILessonOutline } from '../../ts-lesson/ts-lesson-outline.interface';

export const lessonPart: ILessonOutline = {
  slug: `generic-object-types`,
  course: `TypeScript`,
  module: `Advance`,
  order: 111,
  title: `Generic Object Types in TypeScript: Reusable Shapes for Changing Content`,
  subtitle: `Describe pages, load states, trees and form models once, plug in any content, and learn what variance annotations add on top.`,
  introduction: [
    `Generic object types are the vocabulary of a larger application. Somewhere there is a list with a total count, a value that is still loading, a record with an id and a creation date, a tree of categories. The content differs in each place, the frame around it hardly ever does.`,
    `Teams that do not name the frame describe it again and again. One endpoint calls it total, another count, a third forgets it. A component that could show any list then understands only one of them. Naming the frame once, with a type parameter for the content, ends that discussion.`,
    `This lesson is about types for data and not about functions or classes. You will design such frames, nest them, let them depend on their content and combine them. At the end comes variance: the question of when a frame around one type is accepted as a frame around another.`
  ],
  summary: [
    `A generic object type separates the frame, which is the same everywhere, from the content, which varies.`,
    `Interfaces suit plain frames, aliases are needed for unions, tuples and mapped types.`,
    `Unions with a literal tag describe states exactly, and the parameter appears only where there is content.`,
    `Recursive frames pass their parameter on and need a place where they can end.`,
    `Wrap content if it can be anything, add to it with an intersection if it is an object and names cannot clash.`,
    `Variance decides which frames are interchangeable, and in, out and in out state it explicitly.`
  ],
  metaTitle: `Generic Object Types in TypeScript: Shapes and Variance`,
  metaDescription: `Design generic object types in TypeScript: wrappers, paged lists, load states, trees and form models, with nesting, intersections and variance annotations.`,
  keywords: [
    `generic object types`,
    `generic interface typescript`,
    `generic type alias`,
    `typescript wrapper type`,
    `recursive generic type`,
    `variance annotations in out`,
    `paginated response type`
  ],
  level: `advanced`,
  readTime: 42,
  updated: `2026-12-25`,
  versions: `TypeScript 5.0.4 (strict) · verified on Node.js 20.20.1 · variance annotations in and out need 4.7+`,
  prerequisites: [
    `Interfaces, type aliases and discriminated unions.`,
    `Type parameters and constraints.`,
    `keyof and simple mapped types for the later topics.`
  ],
  commonMistakes: [
    `Repeating the same frame for each kind of content with slightly different member names.`,
    `Using optional members where a union of states would be exact.`,
    `Passing the array instead of the element type as argument.`,
    `Letting two members with the same name collide in an intersection.`,
    `Losing the content in a recursive type because the children have another argument.`,
    `Building types with so many parameters that every signature takes two lines.`,
    `Casting away an assignment error that describes a genuine variance problem.`
  ],
  bestPractices: [
    `Name frames after their role in the application, such as Page, Loadable or Saved.`,
    `Accompany each frame with a function that converts its content and keeps the rest.`,
    `Make content that comes from outside readonly.`,
    `Give frequent combinations an alias, and use it in signatures.`,
    `Derive input, stored and changed versions from one parameter.`,
    `Offer a read-only counterpart for frames that can be written to.`,
    `Keep constraints on frames minimal, and put them on functions that need more.`
  ],
  faq: [
    {
      question: `Should the frame's type parameter have a constraint?`,
      answer: `Only if the frame itself needs something from its content. An intersection usually requires object, a list of records with ids perhaps { id: string }. A frame that just carries the content along should accept everything.`
    },
    {
      question: `Can I use generic object types with JSON from a server?`,
      answer: `Yes, for describing it. The annotation does not check anything, though. Validate the frame and the content where the data arrives, for example with one check function for the frame that receives another one for the content.`
    },
    {
      question: `Do I need to write in and out in application code?`,
      answer: `Rarely. The compiler determines the variance itself. The annotations are worthwhile for shared state containers, for library types and for large recursive types that slow down the checker.`
    }
  ],
  furtherReading: [
    {
      label: `TypeScript Handbook: Generic Object Types`,
      url: `https://www.typescriptlang.org/docs/handbook/2/objects.html#generic-object-types`
    },
    {
      label: `TypeScript Handbook: Variance Annotations`,
      url: `https://www.typescriptlang.org/docs/handbook/2/generics.html#variance-annotations`
    },
    {
      label: `TypeScript Handbook: Mapped Types`,
      url: `https://www.typescriptlang.org/docs/handbook/2/mapped-types.html`
    },
    {
      label: `TypeScript 4.7: Optional variance annotations`,
      url: `https://www.typescriptlang.org/docs/handbook/release-notes/typescript-4-7.html`
    }
  ],
  related: [
    {
      label: `Generics`,
      path: `/typescript/v1/generics`,
      lessonId: `generics`
    },
    {
      label: `Generic classes`,
      path: `/typescript/v1/generics/genericClasses`,
      lessonId: `generic-classes`
    },
    {
      label: `Discriminated unions`,
      path: `/typescript/v1/unionAndIntersectionTypes/discriminatedUnions`,
      lessonId: `discriminated-unions`
    },
    {
      label: `Generic Parameter Defaults`,
      path: `/typescript/v1/advance/genericParameterDefaults`,
      lessonId: `generic-parameter-defaults`
    }
  ],
  previous: {
    label: `Advance`,
    path: `/typescript/v1/advance`,
    lessonId: `advance`
  },
  next: {
    label: `Call Signatures`,
    path: `/typescript/v1/advance/callSignatures`,
    lessonId: `call-signatures`
  },
  topics: [
    {
      heading: `1. A fixed frame around changing content`,
      level: `beginner`,
      estimatedWords: 523,
      subtopics: [
        {
          heading: `1.1 Interface or alias for a frame`,
          level: `beginner`
        },
        {
          heading: `1.2 Functions that respect the frame`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `2. Lists with extra information`,
      level: `intermediate`,
      estimatedWords: 449,
      subtopics: [
        {
          heading: `2.1 Converting the rows, keeping the frame`,
          level: `intermediate`
        },
        {
          heading: `2.2 A frame that carries its own query`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `3. Generic shapes made of alternatives`,
      level: `intermediate`,
      estimatedWords: 519,
      subtopics: [
        {
          heading: `3.1 Combining two states into one`,
          level: `intermediate`
        },
        {
          heading: `3.2 Members that depend on the argument`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `4. Nesting frames and shapes that contain themselves`,
      level: `advanced`,
      estimatedWords: 481,
      subtopics: [
        {
          heading: `4.1 Transforming a whole tree`,
          level: `advanced`
        },
        {
          heading: `4.2 Either one or a nested list of them`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `5. Wrapping content or adding to it`,
      level: `advanced`,
      estimatedWords: 468,
      subtopics: [
        {
          heading: `5.1 Input, stored and changed versions`,
          level: `intermediate`
        },
        {
          heading: `5.2 A frame around every member`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `6. Variance: when frames are interchangeable`,
      level: `advanced`,
      estimatedWords: 528,
      subtopics: [
        {
          heading: `6.1 When the annotation contradicts the shape`,
          level: `advanced`
        },
        {
          heading: `6.2 Invariant frames for editable data`,
          level: `advanced`
        }
      ]
    }
  ],
  miniProjectTitle: `Occupancy board for a campsite`,
  exerciseCount: 4,
  interviewCount: 4
};
