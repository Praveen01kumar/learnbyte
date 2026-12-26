import { ILessonOutline } from '../../ts-lesson/ts-lesson-outline.interface';

export const lessonPart: ILessonOutline = {
  slug: `generics`,
  course: `TypeScript`,
  module: `Generics`,
  order: 29,
  title: `TypeScript Generics: One Piece of Code, Many Types, No Guessing`,
  subtitle: `Learn why generics exist, how to read them, what remains at runtime, and when a plain type would serve you better.`,
  introduction: [
    `TypeScript generics answer a question that turns up in the second week of every project. You wrote a helper that picks the last entry from a list of invoices. Now you need the same helper for a list of customers. The JavaScript is identical, only the type differs, and TypeScript makes you say which type.`,
    `You could copy the function, or widen the parameter until it accepts everything and lose track of what comes back. Generics are the third option. You leave a blank in the type, give the blank a name, and let each use of the code fill it in.`,
    `Consider this the map before the hike. You will learn what the idea is, how to read generic code written by others, what is left of it at runtime and how to decide whether you need it at all. Functions, classes, constraints, inference and defaults each have a lesson of their own, so here they only get as much room as the big picture requires.`
  ],
  summary: [
    `A type parameter is a named blank in a type, filled in separately for every use.`,
    `Its value lies in repetition: the same name in input and output tells the compiler how they are related.`,
    `Functions, interfaces, aliases and classes can all have type parameters, and the position decides who picks the type and how long the choice lasts.`,
    `Inside generic code you may only do what is legal for every type a caller could choose.`,
    `Generics are erased, so runtime decisions need a runtime value.`,
    `If the parameter connects nothing, use a plain type, a union or unknown.`
  ],
  metaTitle: `TypeScript Generics Explained: What, Why and When`,
  metaDescription: `Understand TypeScript generics from the ground up: why they exist, how to read type parameters, what erasure means, and how to decide when you need one.`,
  keywords: [
    `typescript generics`,
    `type parameters`,
    `generic types`,
    `what are generics`,
    `generics vs any`,
    `generics vs union`,
    `type erasure`,
    `generic code`
  ],
  level: `intermediate`,
  readTime: 35,
  updated: `2026-12-25`,
  versions: `TypeScript 5.0.4 (strict) · verified on Node.js 20.20.1`,
  prerequisites: [
    `Typed functions, interfaces and type aliases.`,
    `Union types and the idea that TypeScript infers types from values.`,
    `The difference between any and unknown.`
  ],
  commonMistakes: [
    `Replacing a generic with any because the error message was confusing. The error goes away together with the protection.`,
    `Adding type parameters that occur only once in the signature.`,
    `Reading properties from a bare T and then casting to silence the error, instead of asking for the property with extends.`,
    `Forgetting the type argument when annotating with a generic interface or alias.`,
    `Believing that calling load<User>() checks anything. The type argument is a claim, not a test.`,
    `Choosing T, U and V for parameters with completely different roles.`,
    `Making things generic before a second use exists.`
  ],
  bestPractices: [
    `Write the code for one concrete type first, then replace that type with a parameter once it works.`,
    `Make sure each type parameter links at least two places in the signature.`,
    `Read unfamiliar signatures in three passes: the brackets, the parameters, the return type.`,
    `Take a callback when the generic code needs to know something only the caller knows.`,
    `Give parameters descriptive names as soon as there are more than one.`,
    `Pass a runtime value, such as a class or a check function, whenever behaviour depends on the type.`,
    `Hover over the call in your editor to see what was inferred before you start debugging an error.`
  ],
  faq: [
    {
      question: `Do I have to call the parameter T?`,
      answer: `No. T is a convention from other languages. Use a descriptive name such as Row or Payload when there are several parameters or when the meaning is not obvious. Starting with a capital letter helps readers tell type parameters from values.`
    },
    {
      question: `Do generics make my JavaScript bigger or slower?`,
      answer: `No. All of it is erased during compilation, and one function or class remains regardless of how many type arguments you use. Heavy type-level code can slow down the compiler and the editor, but never the running program.`
    },
    {
      question: `Is Array<string> different from string[]?`,
      answer: `They are two spellings of the same type. Most codebases use string[] for simple elements and Array<...> when the element type is long, because the brackets at the end are easy to miss.`
    }
  ],
  furtherReading: [
    {
      label: `TypeScript Handbook: Generics`,
      url: `https://www.typescriptlang.org/docs/handbook/2/generics.html`
    },
    {
      label: `TypeScript Handbook: More on Functions`,
      url: `https://www.typescriptlang.org/docs/handbook/2/functions.html`
    },
    {
      label: `TypeScript Handbook: Object Types`,
      url: `https://www.typescriptlang.org/docs/handbook/2/objects.html`
    },
    {
      label: `MDN: Map`,
      url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Map`
    }
  ],
  related: [
    {
      label: `Generic functions`,
      path: `/typescript/v1/generics/genericFunctions`,
      lessonId: `generic-functions`
    },
    {
      label: `Generic classes`,
      path: `/typescript/v1/generics/genericClasses`,
      lessonId: `generic-classes`
    },
    {
      label: `Generic constraints`,
      path: `/typescript/v1/generics/genericConstraints`,
      lessonId: `generic-constraints`
    },
    {
      label: `Type inference with generics`,
      path: `/typescript/v1/generics/typeInferenceWithGenerics`,
      lessonId: `type-inference-with-generics`
    }
  ],
  previous: {
    label: `Access modifiers`,
    path: `/typescript/v1/classes/accessModifiers`,
    lessonId: `access-modifiers`
  },
  next: {
    label: `Generic functions`,
    path: `/typescript/v1/generics/genericFunctions`,
    lessonId: `generic-functions`
  },
  topics: [
    {
      heading: `1. The problem a type parameter solves`,
      level: `beginner`,
      estimatedWords: 572,
      subtopics: [
        {
          heading: `1.1 Why any is not a generic`,
          level: `beginner`
        },
        {
          heading: `1.2 Naming the blanks`,
          level: `beginner`
        }
      ]
    },
    {
      heading: `2. Reading generic code without fear`,
      level: `beginner`,
      estimatedWords: 522,
      subtopics: [
        {
          heading: `2.1 Templates you already use: Map and Promise`,
          level: `beginner`
        },
        {
          heading: `2.2 Saying a signature out loud`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `3. Where a type parameter can live`,
      level: `intermediate`,
      estimatedWords: 541,
      subtopics: [
        {
          heading: `3.1 Who chooses the type`,
          level: `intermediate`
        },
        {
          heading: `3.2 How long a type argument lasts`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `4. Working with a T from the inside`,
      level: `intermediate`,
      estimatedWords: 507,
      subtopics: [
        {
          heading: `4.1 Operations that are always allowed`,
          level: `intermediate`
        },
        {
          heading: `4.2 Asking for a little more`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `5. What is left at runtime`,
      level: `advanced`,
      estimatedWords: 441,
      subtopics: [
        {
          heading: `5.1 Carrying the type in a value`,
          level: `advanced`
        },
        {
          heading: `5.2 A type argument is a claim, not a check`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `6. Deciding whether to go generic`,
      level: `advanced`,
      estimatedWords: 496,
      subtopics: [
        {
          heading: `6.1 Count the occurrences`,
          level: `intermediate`
        },
        {
          heading: `6.2 Generic or union`,
          level: `advanced`
        }
      ]
    }
  ],
  miniProjectTitle: `Lost property office`,
  exerciseCount: 4,
  interviewCount: 4
};
