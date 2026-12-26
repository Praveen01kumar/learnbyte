import { ILessonOutline } from '../../ts-lesson/ts-lesson-outline.interface';

export const lessonPart: ILessonOutline = {
  slug: `index-types`,
  course: `TypeScript`,
  module: `Advanced Types`,
  order: 73,
  title: `TypeScript Indexed Access Types: Look Up a Type with T[K]`,
  subtitle: `Read property types, nested paths and array elements out of existing types, and pair them with keyof to write functions whose types follow the key.`,
  introduction: [
    `Indexed access types answer a small question that comes up all day: what is the type of that property over there? A generated API client gives you one large interface with everything nested inside it. You write a function for a small part, a delivery slot perhaps, and that part has no name of its own.`,
    `You could copy its shape. Then the API changes, your copy does not, and the compiler complains somewhere far from the cause, or not at all. With an indexed access you point at the original instead: ApiOrder["delivery"]["slot"]. The brackets look like JavaScript property access because the idea is the same, one level up.`,
    `Older articles call them index types or lookup types. This lesson covers single properties, nested paths with optional parts, arrays and tuples, the pairing with keyof that makes generic functions precise, and the traps that come with writing through a key.`
  ],
  summary: [
    `T["key"] gives the type of a property and stays in step with the original.`,
    `Chains reach nested types. NonNullable gets you past optional levels, Awaited past promises.`,
    `[number] is the element type of an array, and tuples can be read position by position.`,
    `K extends keyof T together with T[K] makes a result or a parameter follow the key.`,
    `Reading through a union of keys gives a union, writing demands an intersection.`,
    `In generic code T[K] is opaque unless the constraint says more.`
  ],
  metaTitle: `TypeScript Indexed Access Types (T[K]) in Practice`,
  metaDescription: `Learn TypeScript indexed access types: read a property type with T[K], follow nested paths, get array element types with number, and write keyof based helpers.`,
  keywords: [
    `typescript indexed access types`,
    `index types typescript`,
    `T[K]`,
    `array element type`,
    `nested property type`,
    `keyof indexed access`,
    `noUncheckedIndexedAccess`,
    `lookup types`
  ],
  level: `intermediate`,
  readTime: 35,
  updated: `2026-12-25`,
  versions: `TypeScript 5.0.4 (strict) · verified on Node.js 20.20.1`,
  prerequisites: [
    `Interfaces, type aliases and union types.`,
    `Arrays, tuples and index signatures at a basic level.`,
    `Generic functions with one or two type parameters.`
  ],
  commonMistakes: [
    `Copying a nested shape by hand instead of pointing at it.`,
    `Forgetting that an optional level adds undefined and blocks the next step of the path.`,
    `Using keyof T for key and value separately, which loses the connection between them.`,
    `Putting a variable name in the brackets where a type is expected.`,
    `Reading [0] as "the element type" on a const array or tuple.`,
    `Leaving out Awaited when the path goes through an async function.`,
    `Assuming that an entry type proves that the entry exists.`
  ],
  bestPractices: [
    `Export an alias for a looked-up type and give it a name from your own domain.`,
    `Use a type parameter for the key whenever a value depends on it.`,
    `State what you need in the constraint, for instance Record<K, number>, before you consider an assertion.`,
    `Declare inner types by name if the outer type is yours.`,
    `Write [number] for arrays and literal positions only for tuples.`,
    `Check derived literal unions once with a value that must be rejected.`
  ],
  faq: [
    {
      question: `Are index types and index signatures the same thing?`,
      answer: `No. An index signature, [key: string]: number, declares that an object may have arbitrary keys. An indexed access type, T["key"], reads a type out of another type. You can use the second on a type that has the first.`
    },
    {
      question: `Can I use a dot instead of brackets?`,
      answer: `Not for property types. The dot in a type refers to something inside a namespace, for example Intl.NumberFormat.`
    },
    {
      question: `Does Prices[string] include undefined?`,
      answer: `Only if the index signature says so. The option noUncheckedIndexedAccess affects reading values in expressions and leaves the type lookup as it is.`
    }
  ],
  furtherReading: [
    {
      label: `TypeScript Handbook: Indexed Access Types`,
      url: `https://www.typescriptlang.org/docs/handbook/2/indexed-access-types.html`
    },
    {
      label: `TypeScript Handbook: Keyof Type Operator`,
      url: `https://www.typescriptlang.org/docs/handbook/2/keyof-types.html`
    },
    {
      label: `TSConfig reference: noUncheckedIndexedAccess`,
      url: `https://www.typescriptlang.org/tsconfig#noUncheckedIndexedAccess`
    },
    {
      label: `TypeScript 2.1 release notes: keyof and lookup types`,
      url: `https://www.typescriptlang.org/docs/handbook/release-notes/typescript-2-1.html`
    }
  ],
  related: [
    {
      label: `Keyof`,
      path: `/typescript/v1/advancedTypes/keyof`,
      lessonId: `keyof`
    },
    {
      label: `Typeof`,
      path: `/typescript/v1/advancedTypes/typeof`,
      lessonId: `typeof`
    },
    {
      label: `Index Signatures`,
      path: `/typescript/v1/ooProgramming/indexSignatures`,
      lessonId: `index-signatures`
    },
    {
      label: `Generic constraints`,
      path: `/typescript/v1/generics/genericConstraints`,
      lessonId: `generic-constraints`
    }
  ],
  previous: {
    label: `Mapped types`,
    path: `/typescript/v1/advancedTypes/mappedTypes`,
    lessonId: `mapped-types`
  },
  next: {
    label: `Tuple types`,
    path: `/typescript/v1/advancedTypes/tupleTypes`,
    lessonId: `tuple-types`
  },
  topics: [
    {
      heading: `1. Ask a type for one of its properties`,
      level: `beginner`,
      estimatedWords: 451,
      subtopics: [
        {
          heading: `1.1 Several keys at once`,
          level: `beginner`
        },
        {
          heading: `1.2 The key is a type, not a variable`,
          level: `beginner`
        }
      ]
    },
    {
      heading: `2. Follow a path into nested types`,
      level: `intermediate`,
      estimatedWords: 459,
      subtopics: [
        {
          heading: `2.1 Paths with optional parts`,
          level: `intermediate`
        },
        {
          heading: `2.2 One lookup for the shape, another for the function`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `3. Element types of arrays and tuples`,
      level: `intermediate`,
      estimatedWords: 431,
      subtopics: [
        {
          heading: `3.1 Positions and length of a tuple`,
          level: `intermediate`
        },
        {
          heading: `3.2 A union of ids from a table of objects`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `4. Pair keyof with T[K]`,
      level: `intermediate`,
      estimatedWords: 515,
      subtopics: [
        {
          heading: `4.1 Writing through a union of keys`,
          level: `advanced`
        },
        {
          heading: `4.2 One lookup for each key in a list`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `5. Index signatures and records`,
      level: `advanced`,
      estimatedWords: 419,
      subtopics: [
        {
          heading: `5.1 Lookups and noUncheckedIndexedAccess`,
          level: `advanced`
        },
        {
          heading: `5.2 All values of an object type`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `6. Lookups in generic code`,
      level: `advanced`,
      estimatedWords: 469,
      subtopics: [
        {
          heading: `6.1 Typed paths with a fixed number of steps`,
          level: `advanced`
        },
        {
          heading: `6.2 Lookups on unions of objects`,
          level: `advanced`
        }
      ]
    }
  ],
  miniProjectTitle: `Race results table`,
  exerciseCount: 4,
  interviewCount: 4
};
