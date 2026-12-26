import { ILessonOutline } from '../../ts-lesson/ts-lesson-outline.interface';

export const lessonPart: ILessonOutline = {
  slug: `pick-type`,
  course: `TypeScript`,
  module: `Utility Type`,
  order: 85,
  title: `TypeScript Pick Type: Select Properties with Pick<Type, Keys>`,
  subtitle: `Ask only for the fields a function reads, publish only the fields you mean to, and let the compiler keep both lists honest.`,
  introduction: [
    `The TypeScript Pick type builds a smaller object type out of a bigger one by naming the properties you want to keep. A Trail in a hiking app has twenty fields. The function that prints a signpost reads two of them. Should it demand a complete Trail? Then every test has to invent eighteen values nobody looks at. Should you declare a separate type with two fields? Then it lives its own life from that day on.`,
    `Pick<Trail, "name" | "distanceKm"> is the way between. The signature states exactly what the function needs, and the types of both fields still come from Trail.`,
    `There is more to it than saving a few lines. Pick rejects keys that do not exist, it never lets a new field through by itself, and it lets generic functions return precisely the fields a caller asked for. Those three properties decide where it belongs.`
  ],
  summary: [
    `Pick<T, K> is an object type with the properties of T named in K, types and modifiers included.`,
    `Unknown keys are rejected, because K must be part of keyof T.`,
    `In parameters it reduces what callers have to supply. In results it limits what they can read.`,
    `It never removes anything from a value. A new object does that.`,
    `With an inferred K it types select queries, updates and guards precisely.`,
    `Fields that always travel together deserve a named type instead.`
  ],
  metaTitle: `TypeScript Pick Type: Select Properties from a Type`,
  metaDescription: `Master the TypeScript Pick type: small function parameters, safe public shapes, typed field lists, select-style queries and partial updates that stay checked.`,
  keywords: [
    `typescript pick`,
    `pick type`,
    `pick keys from type`,
    `pick vs omit`,
    `select properties typescript`,
    `keyof constraint`,
    `typed pick function`,
    `pick multiple properties`
  ],
  level: `intermediate`,
  readTime: 40,
  updated: `2026-12-25`,
  versions: `TypeScript 5.0.4 (strict) · verified on Node.js 20.20.1`,
  prerequisites: [
    `Object types and interfaces.`,
    `String literal unions such as "name" | "price".`,
    `keyof on a basic level: it gives you the property names of a type.`
  ],
  commonMistakes: [
    `Separating the keys with commas instead of a union.`,
    `Returning the complete object from a function that promises a Pick, and leaking the rest.`,
    `Using Pick<T, "a"> where T["a"] was meant.`,
    `Expecting optional properties to become required because they were picked.`,
    `Intersecting picks that share a property name with different types.`,
    `Tying an external message format to a database type.`,
    `Keeping a list of keys in a string[] variable and losing the literal types.`
  ],
  bestPractices: [
    `Pick the properties a function reads, and leave the rest out of its signature.`,
    `Build public objects field by field and give the function a picked return type, so that both check each other.`,
    `Give each selection you use twice a name from the domain.`,
    `Derive the key union from a constant array when the runtime needs the list as well.`,
    `In generic functions, infer the keys from the arguments and return Pick<T, K>.`,
    `Replace a Pick that keeps coming back with a type of its own.`
  ],
  faq: [
    {
      question: `Can I pick a nested property such as "address.city"?`,
      answer: `No, Pick only knows the top-level keys. Use Pick<User["address"], "city"> for the inner object and combine it with the outer one if necessary.`
    },
    {
      question: `Can I use Pick on a class?`,
      answer: `Yes. You get an object type with the chosen public members, methods included. Private and protected members are not available, since keyof does not list them.`
    },
    {
      question: `How many keys are too many?`,
      answer: `There is no limit in the compiler. For readers, about six is where a separate interface or an Omit usually becomes clearer.`
    }
  ],
  furtherReading: [
    {
      label: `TypeScript Handbook: Pick<Type, Keys>`,
      url: `https://www.typescriptlang.org/docs/handbook/utility-types.html#picktype-keys`
    },
    {
      label: `TypeScript Handbook: Mapped Types`,
      url: `https://www.typescriptlang.org/docs/handbook/2/mapped-types.html`
    },
    {
      label: `TypeScript Handbook: Indexed Access Types`,
      url: `https://www.typescriptlang.org/docs/handbook/2/indexed-access-types.html`
    },
    {
      label: `TypeScript Handbook: Keyof Type Operator`,
      url: `https://www.typescriptlang.org/docs/handbook/2/keyof-types.html`
    }
  ],
  related: [
    {
      label: `Omit<Type, Keys>`,
      path: `/typescript/v1/utilityType/omitType`,
      lessonId: `omit-type`
    },
    {
      label: `Keyof`,
      path: `/typescript/v1/advancedTypes/keyof`,
      lessonId: `keyof`
    },
    {
      label: `Index types`,
      path: `/typescript/v1/advancedTypes/indexTypes`,
      lessonId: `index-types`
    },
    {
      label: `Creating Types from Utility Type`,
      path: `/typescript/v1/utilityType/creatingTypes`,
      lessonId: `creating-types`
    }
  ],
  previous: {
    label: `Omit<Type, Keys>`,
    path: `/typescript/v1/utilityType/omitType`,
    lessonId: `omit-type`
  },
  next: {
    label: `Extract<Type, Union>`,
    path: `/typescript/v1/utilityType/utExtractType`,
    lessonId: `ut-extract-type`
  },
  topics: [
    {
      heading: `1. Keeping only the fields you name`,
      level: `beginner`,
      estimatedWords: 425,
      subtopics: [
        {
          heading: `1.1 Misspelled keys are errors`,
          level: `beginner`
        },
        {
          heading: `1.2 Optional and readonly come along`,
          level: `beginner`
        }
      ]
    },
    {
      heading: `2. Parameters that ask for less`,
      level: `beginner`,
      estimatedWords: 470,
      subtopics: [
        {
          heading: `2.1 Tests with small objects`,
          level: `beginner`
        },
        {
          heading: `2.2 Picking methods from a service`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `3. Public shapes that stay closed`,
      level: `intermediate`,
      estimatedWords: 461,
      subtopics: [
        {
          heading: `3.1 A pick function for values`,
          level: `intermediate`
        },
        {
          heading: `3.2 One field list for type and runtime`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `4. How Pick works`,
      level: `intermediate`,
      estimatedWords: 465,
      subtopics: [
        {
          heading: `4.1 Pick or indexed access`,
          level: `intermediate`
        },
        {
          heading: `4.2 Picking by value type`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `5. Combining Pick with other utilities`,
      level: `intermediate`,
      estimatedWords: 447,
      subtopics: [
        {
          heading: `5.1 Fields from two sources`,
          level: `intermediate`
        },
        {
          heading: `5.2 Selecting inside nested objects`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `6. Pick in generic signatures`,
      level: `advanced`,
      estimatedWords: 473,
      subtopics: [
        {
          heading: `6.1 Updates that reject undefined`,
          level: `advanced`
        },
        {
          heading: `6.2 Guards that make picked fields present`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `7. When Pick is the wrong tool`,
      level: `intermediate`,
      estimatedWords: 430,
      subtopics: [
        {
          heading: `7.1 Pick or Omit, the short version`,
          level: `beginner`
        },
        {
          heading: `7.2 Writing the contract by hand and checking it`,
          level: `intermediate`
        }
      ]
    }
  ],
  miniProjectTitle: `A small table component for the terminal`,
  exerciseCount: 3,
  interviewCount: 4
};
