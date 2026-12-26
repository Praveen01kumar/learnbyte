import { ILessonOutline } from '../../ts-lesson/ts-lesson-outline.interface';

export const lessonPart: ILessonOutline = {
  slug: `optional-and-readonly`,
  course: `TypeScript`,
  module: `Module 1: Fundamentals`,
  order: 8,
  title: `TypeScript Optional and readonly Properties: ?, readonly, Readonly<T> and as const`,
  subtitle: `Decide which fields may be missing, which may never change, and how the compiler enforces both, from a simple question mark to exactOptionalPropertyTypes.`,
  introduction: [
    `Real data is untidy. A signup form has a phone number only if the user typed one. A game save has an id that must never change after it is created. TypeScript optional properties and readonly properties are the two small modifiers that describe those facts in a type, so the compiler can catch the bug where somebody reads a missing field or overwrites a locked one.`,
    `The syntax takes a minute to learn: a question mark after a name, the word readonly before it. The surprises come after that. An optional property is not a property with a default. A readonly property is not frozen at runtime. A spread can quietly overwrite your defaults with undefined, and a readonly array is a different type from a readonly property. This lesson walks through all of it with error messages exactly as tsc prints them.`,
    `We go from the basics (optional fields, optional parameters, readonly properties) through readonly arrays, tuples, Maps and as const, then immutable update patterns for real models, and finish with the advanced material: exactOptionalPropertyTypes, mapped-type modifiers, variance and the boundary between typed code and untyped data. Every snippet was compiled with TypeScript 5.0.4 in strict mode and run on Node.js 20.`
  ],
  summary: [
    `A question mark makes a property optional: it may be absent, and reading it gives T | undefined, so you must narrow with !== undefined, ?. or ?? before use.`,
    `phone?: string and phone: string | undefined are not the same. The first may be left out of an object literal, the second must be written (TS2741 otherwise).`,
    `Optional parameters, optional tuple elements and destructuring defaults all trigger only for undefined. null and 0 pass through, and || is the wrong fallback operator when they are valid.`,
    `Spreading a Partial over defaults copies explicit undefined values and silently erases defaults, while the type still claims the field is present. Filter undefined before merging.`,
    `readonly guards a property from assignment (TS2540) and exists only at compile time. Assertions, aliases to mutable types and untyped callers can still write, and Object.freeze is the runtime tool.`,
    `readonly string[], ReadonlyMap, ReadonlySet and as const lock the contents of collections, and Readonly<T> is shallow, so deep data needs DeepReadonly or as const.`,
    `Immutable updates spread every level on the path to the change, share the rest, and work well with discriminated unions as a small state machine.`,
    `exactOptionalPropertyTypes (4.4) separates a missing key from an undefined value, and nothing in the type system replaces validating data that comes from outside.`
  ],
  metaTitle: `TypeScript Optional and readonly Properties Explained`,
  metaDescription: `Learn TypeScript optional properties and readonly: the ? modifier, readonly arrays, Readonly<T>, as const, exactOptionalPropertyTypes and immutable updates.`,
  keywords: [
    `typescript optional properties`,
    `typescript readonly`,
    `typescript optional parameter`,
    `Readonly<T> typescript`,
    `typescript as const`,
    `exactOptionalPropertyTypes`,
    `readonly array typescript`,
    `TS2540 cannot assign to read-only property`,
    `typescript partial required`,
    `typescript immutable data`
  ],
  level: `beginner`,
  readTime: 60,
  updated: `2026-12-15`,
  versions: `TypeScript 5.0.4 (strict) · verified on Node.js 20.20.1 · exactOptionalPropertyTypes needs 4.4+`,
  prerequisites: [
    `Object types, interfaces and type aliases (the previous lesson).`,
    `Arrays and tuples, plus basic unions such as string | undefined.`,
    `JavaScript spread, destructuring and optional chaining (?.) at a beginner level.`
  ],
  commonMistakes: [
    `Using a non-null assertion (phone!) to silence TS18048 instead of checking. The error moves from compile time to a TypeError at runtime.`,
    `Treating phone?: string as "has a default". There is no default, the key is simply absent, and reading it yields undefined.`,
    `Using || for fallbacks when 0, an empty string or false are valid values. A page size of 0 or a price of 0 gets replaced by the default.`,
    `Merging with { ...defaults, ...overrides } when overrides may contain explicit undefined values. They overwrite the defaults and the type does not warn you.`,
    `Believing readonly is enforced at runtime. It is erased in the emitted JavaScript, so casts, any-typed values and JavaScript callers can still mutate.`,
    `Expecting Readonly<T> or a readonly property to lock nested objects and arrays. Both are shallow, and the inner values stay mutable.`,
    `Declaring parameters as string[] when the function only reads them, which forces callers with readonly arrays to copy for no reason.`,
    `Making every property optional to get code compiling. The type then accepts almost any object and stops catching typos and missing data.`,
    `Turning off strictNullChecks to escape migration errors. Optional properties then lose their main safety check.`,
    `Trusting JSON.parse results and form data because the target variable has a nice interface type.`
  ],
  bestPractices: [
    `Keep a field required unless a missing value is a normal, meaningful state. Prefer a required field with a union or a default over a long list of optional fields.`,
    `Read optional values through one of three tools, !== undefined, ?. or ??, and never through !.`,
    `Prefer ?? over || for defaults, and reserve || for the rare case where all falsy values should be replaced.`,
    `Use a default parameter value or a destructuring default so the function body sees a definite type.`,
    `Mark identifiers, timestamps and configuration fields readonly in the type that models them, and mark function parameters that are only read as readonly arrays.`,
    `Use as const for static lookup tables and derive union types from them, so one list drives both runtime checks and the compiler.`,
    `Build new objects instead of mutating, spread each level on the path to the change, and return the same reference when nothing changed.`,
    `Use Object.freeze or a deep freeze at boundaries where untrusted code can reach the object, such as shared configuration.`,
    `Turn on exactOptionalPropertyTypes in new projects, and add | undefined only to properties where an explicit undefined is intended.`,
    `Validate everything that arrives from outside the program with real runtime checks, then hand your own typed object to the rest of the code.`
  ],
  faq: [
    {
      question: `How do I make only some properties of an interface optional?`,
      answer: `Combine utility types. Partial<Pick<T, K>> & Omit<T, K> keeps every property of T required except the keys in K, which become optional. Both Pick and Omit keep existing modifiers, so a readonly key stays readonly. Wrap the result in a named type alias so the intent is readable, for example type DraftProduct = Partial<Pick<Product, "title" | "price">> & Omit<Product, "title" | "price">.`
    },
    {
      question: `Why can I assign to a readonly property through a cast but not directly?`,
      answer: `The compiler only checks assignments against the type of the expression you write. A cast changes the type the compiler sees to one without the readonly modifier, so the assignment passes the check. The modifier is not part of assignability between object types either, so a readonly object can be assigned to a mutable type. Treat readonly as protection against honest mistakes, and freeze objects when you need enforcement.`
    },
    {
      question: `Does readonly make my TypeScript code slower or the bundle bigger?`,
      answer: `No. Readonly modifiers, readonly array types and as const assertions are removed during compilation, so there is nothing in the emitted JavaScript. Costs only appear if you add runtime work yourself, such as Object.freeze calls or copying arrays on every update.`
    },
    {
      question: `How do I remove readonly from a type?`,
      answer: `Use a mapped type with the minus prefix: type Mutable<T> = { -readonly [K in keyof T]: T[K] }. It removes the modifier from the top-level properties. For nested data you need a recursive version. Spreading a readonly object into a new literal also gives you a mutable copy, which is often enough for a draft.`
    }
  ],
  furtherReading: [
    {
      label: `TypeScript Handbook: Object Types (optional and readonly properties)`,
      url: `https://www.typescriptlang.org/docs/handbook/2/objects.html`
    },
    {
      label: `TypeScript Handbook: Utility Types (Partial, Required, Readonly, Pick, Omit)`,
      url: `https://www.typescriptlang.org/docs/handbook/utility-types.html`
    },
    {
      label: `TypeScript Handbook: Mapped Types and modifiers`,
      url: `https://www.typescriptlang.org/docs/handbook/2/mapped-types.html`
    },
    {
      label: `TSConfig reference: exactOptionalPropertyTypes`,
      url: `https://www.typescriptlang.org/tsconfig#exactOptionalPropertyTypes`
    },
    {
      label: `TypeScript 4.4 release notes (exact optional property types)`,
      url: `https://www.typescriptlang.org/docs/handbook/release-notes/typescript-4-4.html`
    },
    {
      label: `TypeScript 5.0 release notes (const type parameters)`,
      url: `https://www.typescriptlang.org/docs/handbook/release-notes/typescript-5-0.html`
    },
    {
      label: `MDN: Object.freeze()`,
      url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/freeze`
    },
    {
      label: `MDN: structuredClone()`,
      url: `https://developer.mozilla.org/en-US/docs/Web/API/structuredClone`
    },
    {
      label: `MDN: Optional chaining (?.)`,
      url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Optional_chaining`
    }
  ],
  related: [
    {
      label: `Object types`,
      path: `/typescript/v1/fundamentals/object-types`
    },
    {
      label: `Arrays and tuples`,
      path: `/typescript/v1/fundamentals/arrays-and-tuples`
    },
    {
      label: `Function types`,
      path: `/typescript/v1/fundamentals/function-types`
    }
  ],
  previous: {
    label: `Object types`,
    path: `/typescript/v1/fundamentals/object-types`
  },
  next: {
    label: `Basics of TypeScript`,
    path: `/typescript/v1/tsintro`,
    lessonId: `intro`
  },
  topics: [
    {
      heading: `1. Optional properties with ?`,
      level: `beginner`,
      estimatedWords: 1410,
      subtopics: [
        {
          heading: `1.1 Reading an optional property safely`,
          level: `beginner`
        },
        {
          heading: `1.2 Optional property or T | undefined`,
          level: `beginner`
        },
        {
          heading: `1.3 in versus === undefined`,
          level: `intermediate`
        },
        {
          heading: `1.4 Optional methods and what the emitted JavaScript looks like`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `2. Optional parameters, tuple elements and destructuring defaults`,
      level: `intermediate`,
      estimatedWords: 1389,
      subtopics: [
        {
          heading: `2.1 A question mark or a default value`,
          level: `beginner`
        },
        {
          heading: `2.2 Optional tuple elements and destructuring with defaults`,
          level: `intermediate`
        },
        {
          heading: `2.3 Not provided, undefined and null`,
          level: `intermediate`
        },
        {
          heading: `2.4 Merging defaults with spread, and the undefined trap`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `3. readonly properties`,
      level: `intermediate`,
      estimatedWords: 1387,
      subtopics: [
        {
          heading: `3.1 readonly versus const`,
          level: `beginner`
        },
        {
          heading: `3.2 readonly in classes and parameter properties`,
          level: `intermediate`
        },
        {
          heading: `3.3 readonly is a compile-time promise`,
          level: `intermediate`
        },
        {
          heading: `3.4 Readonly<T>, shallow readonly and -readonly`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `4. readonly arrays, tuples, Maps, Sets and as const`,
      level: `intermediate`,
      estimatedWords: 1279,
      subtopics: [
        {
          heading: `4.1 Readonly array parameters and converting back`,
          level: `beginner`
        },
        {
          heading: `4.2 as const, readonly tuples and union types from a list`,
          level: `intermediate`
        },
        {
          heading: `4.3 as const on objects: deep readonly configuration`,
          level: `intermediate`
        },
        {
          heading: `4.4 ReadonlyMap, ReadonlySet and the typing of Object.freeze`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `5. Immutable data patterns in real models`,
      level: `intermediate`,
      estimatedWords: 1518,
      subtopics: [
        {
          heading: `5.1 Updating nested readonly state and PATCH payloads`,
          level: `intermediate`
        },
        {
          heading: `5.2 structuredClone and when to copy deeply`,
          level: `intermediate`
        },
        {
          heading: `5.3 Building a DeepReadonly type step by step`,
          level: `advanced`
        },
        {
          heading: `5.4 Readonly state machines with discriminated unions`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `6. Advanced: exactOptionalPropertyTypes, mapped modifiers, variance and the runtime boundary`,
      level: `advanced`,
      estimatedWords: 1574,
      subtopics: [
        {
          heading: `6.1 exactOptionalPropertyTypes (TypeScript 4.4)`,
          level: `advanced`
        },
        {
          heading: `6.2 Missing keys, undefined values and the boundary`,
          level: `advanced`
        },
        {
          heading: `6.3 Mapped types keep modifiers: Pick, Omit, Partial, Required, Readonly`,
          level: `advanced`
        },
        {
          heading: `6.4 Variance, readonly arrays and const type parameters (TypeScript 5.0)`,
          level: `advanced`
        }
      ]
    }
  ],
  miniProjectTitle: `App settings manager with typed defaults, safe updates and frozen snapshots`,
  exerciseCount: 5,
  interviewCount: 4
};
