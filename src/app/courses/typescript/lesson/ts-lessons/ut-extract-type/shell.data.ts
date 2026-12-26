import { ILessonOutline } from '../../ts-lesson/ts-lesson-outline.interface';

export const lessonPart: ILessonOutline = {
  slug: `ut-extract-type`,
  course: `TypeScript`,
  module: `Utility Type`,
  order: 86,
  title: `TypeScript Extract<Type, Union>: Pull the Members You Need from a Union`,
  subtitle: `Understand the one-line conditional behind Extract, then use it on tagged unions, API descriptions, object keys and string patterns.`,
  introduction: [
    `TypeScript Extract<Type, Union> goes through the members of a union and keeps those that fit a second type. Give it all events of a lift and ask for the ones about doors, and you get a smaller union with only the door events. You wrote no second list, so there is no second list to maintain.`,
    `The need shows up as soon as a union grows. One big Event or Endpoint type describes everything, which is good for the central switch. A function that handles a single case, however, wants the exact shape of that case. Copying it by hand works until somebody adds a field to the original and not to the copy.`,
    `Extract is also a friendly first encounter with conditional types. Its definition is one short line, and once you know how that line runs through a union you can predict its results, including the irritating one: an empty type called never where you expected a match.`
  ],
  summary: [
    `Extract keeps the union members that are assignable to its second argument.`,
    `It is a distributive conditional type, evaluated once per member, with never for the ones that fail.`,
    `A pattern with only the tag returns the complete variant of a discriminated union.`,
    `Event subscriptions and API clients use it to turn a name into the matching payload or reply type.`,
    `Applied to keyof T it selects string keys or keys that follow a naming pattern.`,
    `An unmatched pattern is silent, so constrain the tag or the literals wherever you can.`
  ],
  metaTitle: `TypeScript Extract<Type, Union> with Real Examples`,
  metaDescription: `How TypeScript Extract<Type, Union> filters unions: the distributive conditional inside, tagged union members, event maps, API methods and key patterns.`,
  keywords: [
    `typescript extract`,
    `extract utility type`,
    `extract from union typescript`,
    `distributive conditional types`,
    `discriminated union extract`,
    `extract keyof string`,
    `template literal types filter`
  ],
  level: `intermediate`,
  readTime: 39,
  updated: `2026-12-25`,
  versions: `TypeScript 5.0.4 (strict) · verified on Node.js 20.20.1 · template literal types need 4.1+`,
  prerequisites: [
    `Union types and literal types.`,
    `Discriminated unions with a tag property such as type or kind.`,
    `keyof at a basic level. Conditional types are explained here from the start.`
  ],
  commonMistakes: [
    `Swapping source and pattern and getting never for object types.`,
    `Passing a bare tag string when the members are objects.`,
    `Assuming that a misspelled literal in the second argument is reported.`,
    `Expecting Extract to split a variant whose tag is a union of values.`,
    `Trying to extract a literal from the type string.`,
    `Writing the conditional directly on a union and wondering why it does not filter.`,
    `Copying variant shapes by hand although the central union already contains them.`
  ],
  bestPractices: [
    `Keep one union as the source and derive the smaller types from it.`,
    `Wrap tag lookups in a helper with a constrained parameter.`,
    `Pair an extracted type with a type predicate when values have to be filtered as well.`,
    `Name the result after its role, such as MarketDay or ActiveTicket.`,
    `Use Exclude instead when the list of unwanted members is the shorter one.`,
    `When something turns out to be never, fix the pattern and leave assertions out of it.`
  ],
  faq: [
    {
      question: `Should I use Extract or Pick?`,
      answer: `Extract filters the members of a union, Pick selects properties of an object type. The two meet when you extract some keys from keyof T and pass them on to Pick.`
    },
    {
      question: `Why is my extracted type never?`,
      answer: `No member was assignable to the second argument. Check the spelling of the tag, make sure you passed an object pattern for object members, and look for variants whose tag covers several values or is typed as string.`
    },
    {
      question: `Does Extract filter an array at runtime?`,
      answer: `No, it only exists during type checking. For values you write a filter with a type predicate, and Extract supplies the type for that predicate.`
    }
  ],
  furtherReading: [
    {
      label: `Utility Types: Extract`,
      url: `https://www.typescriptlang.org/docs/handbook/utility-types.html#extracttype-union`
    },
    {
      label: `TypeScript Handbook: Conditional Types`,
      url: `https://www.typescriptlang.org/docs/handbook/2/conditional-types.html`
    },
    {
      label: `TypeScript Handbook: Template Literal Types`,
      url: `https://www.typescriptlang.org/docs/handbook/2/template-literal-types.html`
    },
    {
      label: `Narrowing: Discriminated unions`,
      url: `https://www.typescriptlang.org/docs/handbook/2/narrowing.html#discriminated-unions`
    }
  ],
  related: [
    {
      label: `Exclude<UnionType, ExcludedMembers>`,
      path: `/typescript/v1/utilityType/utExcludeType`,
      lessonId: `ut-exclude-type`
    },
    {
      label: `Discriminated unions`,
      path: `/typescript/v1/unionAndIntersectionTypes/discriminatedUnions`,
      lessonId: `discriminated-unions`
    },
    {
      label: `Conditional types`,
      path: `/typescript/v1/advancedTypes/conditionalTypes`,
      lessonId: `conditional-types`
    },
    {
      label: `Pick<Type, Keys>`,
      path: `/typescript/v1/utilityType/pickType`,
      lessonId: `pick-type`
    }
  ],
  previous: {
    label: `Pick<Type, Keys>`,
    path: `/typescript/v1/utilityType/pickType`,
    lessonId: `pick-type`
  },
  next: {
    label: `Capitalize <StringType>`,
    path: `/typescript/v1/utilityType/capitalizeType`,
    lessonId: `capitalize-type`
  },
  topics: [
    {
      heading: `1. What Extract<Type, Union> selects`,
      level: `beginner`,
      estimatedWords: 482,
      subtopics: [
        {
          heading: `1.1 Sorting out a union of different kinds`,
          level: `beginner`
        },
        {
          heading: `1.2 The test is assignability, not equality`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `2. The conditional type behind Extract`,
      level: `intermediate`,
      estimatedWords: 499,
      subtopics: [
        {
          heading: `2.1 Distribution needs a bare type parameter`,
          level: `intermediate`
        },
        {
          heading: `2.2 Taking part of the match with infer`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `3. One member of a discriminated union`,
      level: `intermediate`,
      estimatedWords: 479,
      subtopics: [
        {
          heading: `3.1 A lookup helper with a checked tag`,
          level: `intermediate`
        },
        {
          heading: `3.2 Filtering an array down to one variant`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `4. Event maps and API descriptions`,
      level: `intermediate`,
      estimatedWords: 495,
      subtopics: [
        {
          heading: `4.1 Endpoints selected by HTTP method`,
          level: `intermediate`
        },
        {
          heading: `4.2 Groups of variants for one component`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `5. Filtering keys and string patterns`,
      level: `advanced`,
      estimatedWords: 477,
      subtopics: [
        {
          heading: `5.1 Keys that follow a naming scheme`,
          level: `advanced`
        },
        {
          heading: `5.2 Namespaced strings`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `6. When Extract gives you never or too much`,
      level: `advanced`,
      estimatedWords: 524,
      subtopics: [
        {
          heading: `6.1 A strict version that rejects typos`,
          level: `advanced`
        },
        {
          heading: `6.2 Extract inside a generic function`,
          level: `advanced`
        }
      ]
    }
  ],
  miniProjectTitle: `Smart home activity log`,
  exerciseCount: 4,
  interviewCount: 4
};
