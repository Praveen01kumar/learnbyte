import { ILessonOutline } from '../../ts-lesson/ts-lesson-outline.interface';

export const lessonPart: ILessonOutline = {
  slug: `union-and-intersection-types`,
  course: `TypeScript`,
  module: `Union and Intersection Types`,
  order: 66,
  title: `Union and Intersection Types in TypeScript: Combining Types with | and &`,
  subtitle: `Learn the two operators side by side, why their names seem backwards at first, and how to use them together in one model.`,
  introduction: [
    `Real data rarely fits one flat object type. A cinema seat is booked or free. A staff member is a person and also an employee with a badge. The words "or" and "and" in those sentences are exactly what union and intersection types express: A | B is a value that is an A or a B, and A & B is a value that is both at the same time.`,
    `Learning them separately works, but learning them together works better, because each is the mirror image of the other. What one makes easy, the other makes hard. A union is easy to create and hard to use, an intersection is easy to use and demanding to create. Once that sentence feels obvious, most of the related compiler errors explain themselves.`,
    `This lesson keeps the two next to each other all the way: how they are read, how they combine, when they collapse into never, and how to decide which one a problem needs. The three lessons after it go deeper into each operator and into tagged unions.`
  ],
  summary: [
    `A union accepts a value from any of its members, an intersection demands all of them at once.`,
    `On a union you read what is shared, on an intersection you read everything.`,
    `& binds more tightly than |, and an intersection distributes over a union.`,
    `Contradictions give never, either for the whole type or silently for one property.`,
    `In parameter positions and under keyof the two operators change places.`,
    `Good models use a union for the variants and an intersection for what they share.`
  ],
  metaTitle: `TypeScript Union and Intersection Types Explained`,
  metaDescription: `Understand TypeScript union and intersection types together: sets of values, what you can read, when a type collapses to never, and how to combine both.`,
  keywords: [
    `union and intersection types`,
    `typescript union`,
    `typescript intersection`,
    `union vs intersection`,
    `never type`,
    `combine types typescript`,
    `keyof union`,
    `typescript ampersand`
  ],
  level: `intermediate`,
  readTime: 37,
  updated: `2026-12-25`,
  versions: `TypeScript 5.0.4 (strict) · verified on Node.js 20.20.1`,
  prerequisites: [
    `Object types, interfaces and type aliases.`,
    `Literal types such as "small" | "large".`,
    `Simple narrowing with typeof or a property check.`
  ],
  commonMistakes: [
    `Expecting A & B to contain just the common properties.`,
    `Forgetting the parentheses in Common & (A | B).`,
    `Using an intersection for alternatives, which nobody can then create.`,
    `Overwriting a property type with & and getting never.`,
    `Describing a merge with A & B although properties of the same name have different types.`,
    `Adding string to a union of literals and losing them.`,
    `Modelling variants with a pile of optional properties.`
  ],
  bestPractices: [
    `Say "or" and "and" aloud and translate them into | and &.`,
    `Write shared properties once and combine them with the union in parentheses.`,
    `Give each variant a literal property, so that narrowing is simple.`,
    `Prefer interface extends for fixed object types.`,
    `Use Omit before an intersection that changes the type of a property.`,
    `Look for conflicts first when a type shows up as never.`,
    `Keep both unions and intersections small enough to read in a hover box.`
  ],
  faq: [
    {
      question: `Can a type be a union and an intersection at the same time?`,
      answer: `Yes, and it is common: Common & (A | B). TypeScript distributes the intersection and treats the result as a union of combinations, each of which has the shared properties.`
    },
    {
      question: `Does the order of the members matter?`,
      answer: `Not for a union of object types or literals. For intersections of functions it does, since they behave like overloads and are tried in the order in which they are written.`
    },
    {
      question: `Why has my literal union become string?`,
      answer: `Because string is one of its members. A literal is part of string, so the union is simplified. Remove string, or use string & {} if you only want the suggestions in the editor.`
    }
  ],
  furtherReading: [
    {
      label: `TypeScript Handbook: Union types`,
      url: `https://www.typescriptlang.org/docs/handbook/2/everyday-types.html#union-types`
    },
    {
      label: `TypeScript Handbook: Intersection types`,
      url: `https://www.typescriptlang.org/docs/handbook/2/objects.html#intersection-types`
    },
    {
      label: `TypeScript Handbook: Interfaces and intersections`,
      url: `https://www.typescriptlang.org/docs/handbook/2/objects.html#interface-extension-vs-intersection`
    },
    {
      label: `TypeScript wiki: Performance, preferring interfaces over intersections`,
      url: `https://github.com/microsoft/TypeScript/wiki/Performance`
    }
  ],
  related: [
    {
      label: `Union types`,
      path: `/typescript/v1/unionAndIntersectionTypes/unionTypes`,
      lessonId: `union-types`
    },
    {
      label: `Intersection types`,
      path: `/typescript/v1/unionAndIntersectionTypes/intersectionTypes`,
      lessonId: `intersection-types`
    },
    {
      label: `Discriminated unions`,
      path: `/typescript/v1/unionAndIntersectionTypes/discriminatedUnions`,
      lessonId: `discriminated-unions`
    },
    {
      label: `Extending interfaces`,
      path: `/typescript/v1/interfaces/extendingInterfaces`,
      lessonId: `extending-interfaces`
    }
  ],
  previous: {
    label: `User-defined type guards`,
    path: `/typescript/v1/typeGuards/userDefinedTypeGuards`,
    lessonId: `user-defined-type-guards`
  },
  next: {
    label: `Union types`,
    path: `/typescript/v1/unionAndIntersectionTypes/unionTypes`,
    lessonId: `union-types`
  },
  topics: [
    {
      heading: `1. Two operators, two questions`,
      level: `beginner`,
      estimatedWords: 517,
      subtopics: [
        {
          heading: `1.1 Union: one of several`,
          level: `beginner`
        },
        {
          heading: `1.2 Intersection: all at once`,
          level: `beginner`
        }
      ]
    },
    {
      heading: `2. What you can read and what you must supply`,
      level: `beginner`,
      estimatedWords: 542,
      subtopics: [
        {
          heading: `2.1 Shared properties with different types`,
          level: `beginner`
        },
        {
          heading: `2.2 Assigning in both directions`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `3. Using both operators in one type`,
      level: `intermediate`,
      estimatedWords: 460,
      subtopics: [
        {
          heading: `3.1 Precedence and parentheses`,
          level: `beginner`
        },
        {
          heading: `3.2 Layout for long definitions`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `4. When a combination collapses`,
      level: `intermediate`,
      estimatedWords: 527,
      subtopics: [
        {
          heading: `4.1 never, unknown and any in combinations`,
          level: `intermediate`
        },
        {
          heading: `4.2 Conflicts that hide until later`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `5. The mirror: functions and keyof`,
      level: `advanced`,
      estimatedWords: 527,
      subtopics: [
        {
          heading: `5.1 keyof turns one into the other`,
          level: `intermediate`
        },
        {
          heading: `5.2 Merging objects with a generic function`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `6. Choosing the right combination`,
      level: `advanced`,
      estimatedWords: 524,
      subtopics: [
        {
          heading: `6.1 Intersection or extends`,
          level: `intermediate`
        },
        {
          heading: `6.2 From a union to an intersection`,
          level: `advanced`
        }
      ]
    }
  ],
  miniProjectTitle: `Equipment hire for an outdoor club`,
  exerciseCount: 4,
  interviewCount: 4
};
