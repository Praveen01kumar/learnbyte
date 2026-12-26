import { ILessonOutline } from '../../ts-lesson/ts-lesson-outline.interface';

export const lessonPart: ILessonOutline = {
  slug: `ut-exclude-type`,
  course: `TypeScript`,
  module: `Utility Type`,
  order: 92,
  title: `TypeScript Exclude<UnionType, ExcludedMembers>: Remove Members from a Union`,
  subtitle: `Learn how never makes union members vanish, why Omit is built on Exclude, and how to stop typos from being ignored without a word.`,
  introduction: [
    `TypeScript Exclude takes a union and removes the members you name. All parking zones except the one for staff, every order state except the final one, each key of an object except its id: whenever you catch yourself saying "all but", this is the utility you want.`,
    `The alternative is to write out the ones that remain. That works for three members and turns into a chore for twelve. Worse, a member added later has to be added in every one of those lists, and nobody will tell you which lists those are.`,
    `Exclude has a dark side as well, and most introductions skip it. It accepts names that are not in the union and says nothing. A typo in the second argument removes no member and raises no error, so the thing you wanted to forbid stays allowed. After looking at how the utility works inside and where it earns its keep, we will close that hole.`
  ],
  summary: [
    `Exclude keeps the union members that are not assignable to its second argument.`,
    `Its definition returns never for unwanted members, and never leaves no trace in a union.`,
    `Square brackets around the parameter turn the per-member test into a test of the whole.`,
    `Omit is Pick applied to the keys that Exclude leaves over.`,
    `Names that do not occur in the union are ignored silently unless you add a constraint.`,
    `New members flow into an excluded type automatically, which helps with tables and hurts with permissions.`
  ],
  metaTitle: `TypeScript Exclude: Remove Union Members the Safe Way`,
  metaDescription: `Use TypeScript Exclude to drop members from a union: how never and distribution work, what Omit does inside, permission lists and typo-proof variants.`,
  keywords: [
    `typescript exclude`,
    `exclude utility type`,
    `exclude from union typescript`,
    `exclude vs omit`,
    `never type union`,
    `distributive conditional types`,
    `strict exclude typescript`
  ],
  level: `intermediate`,
  readTime: 39,
  updated: `2026-12-25`,
  versions: `TypeScript 5.0.4 (strict) · verified on Node.js 20.20.1 · satisfies needs 4.9+`,
  prerequisites: [
    `Union types, literal types and discriminated unions.`,
    `Record and Pick at the level of having used them once.`,
    `No knowledge of conditional types is assumed. The second topic builds one up.`
  ],
  commonMistakes: [
    `Applying Exclude to an object type to remove a property.`,
    `Trusting it to report names that are not in the union.`,
    `Using it for access rights, where future members should be denied by default.`,
    `Trying to subtract a literal from string or number.`,
    `Setting a property to never and expecting it to vanish from the object.`,
    `Passing a tag string where an object pattern is needed.`,
    `Filtering an array without a type predicate and then casting the result.`
  ],
  bestPractices: [
    `Use a strict variant with U extends T for literal names in application code.`,
    `Decide between exclusion and an explicit list by thinking about members that do not exist yet.`,
    `Give the remaining union a name that says what it is for, such as PublicZone.`,
    `Key a Record by the result, so that additions to the source union demand an entry.`,
    `Remove data at runtime as well when the excluded property is confidential.`,
    `Keep index signatures out of types on which you want to use keyof.`
  ],
  faq: [
    {
      question: `Can I exclude several members at once?`,
      answer: `Yes. Join them in the second argument, for example Exclude<Size, "xs" | "xxl">. You can also pass a named union or a broader type such as string.`
    },
    {
      question: `Is NonNullable the same as Exclude<T, null | undefined>?`,
      answer: `For practical purposes it is. Since TypeScript 4.8 the library defines it as T & {}, which works better in generic code, and for ordinary unions both give the same members.`
    },
    {
      question: `Should I use Exclude or Extract?`,
      answer: `They can express the same subset. Choose by what should happen to members added later: with Exclude they are included automatically, with Extract and an explicit list they are not.`
    }
  ],
  furtherReading: [
    {
      label: `Utility Types: Exclude`,
      url: `https://www.typescriptlang.org/docs/handbook/utility-types.html#excludeuniontype-excludedmembers`
    },
    {
      label: `Conditional Types: Distributive Conditional Types`,
      url: `https://www.typescriptlang.org/docs/handbook/2/conditional-types.html#distributive-conditional-types`
    },
    {
      label: `Mapped Types: Key Remapping via as`,
      url: `https://www.typescriptlang.org/docs/handbook/2/mapped-types.html#key-remapping-via-as`
    },
    {
      label: `TypeScript Handbook: The never type`,
      url: `https://www.typescriptlang.org/docs/handbook/2/narrowing.html#the-never-type`
    }
  ],
  related: [
    {
      label: `Extract<Type, Union>`,
      path: `/typescript/v1/utilityType/utExtractType`,
      lessonId: `ut-extract-type`
    },
    {
      label: `Omit<Type, Keys>`,
      path: `/typescript/v1/utilityType/omitType`,
      lessonId: `omit-type`
    },
    {
      label: `Conditional types`,
      path: `/typescript/v1/advancedTypes/conditionalTypes`,
      lessonId: `conditional-types`
    },
    {
      label: `Exhaustiveness checking`,
      path: `/typescript/v1/advance/exhaustivenessChecking`,
      lessonId: `exhaustiveness-checking`
    }
  ],
  previous: {
    label: `Creating Types from Utility Type`,
    path: `/typescript/v1/utilityType/creatingTypes`,
    lessonId: `creating-types`
  },
  next: {
    label: `Uncapitalize<StringType> Template Literal Type`,
    path: `/typescript/v1/utilityType/uncapitalizeType`,
    lessonId: `uncapitalize-type`
  },
  topics: [
    {
      heading: `1. What Exclude<UnionType, ExcludedMembers> removes`,
      level: `beginner`,
      estimatedWords: 481,
      subtopics: [
        {
          heading: `1.1 Dropping null, undefined and whole families`,
          level: `beginner`
        },
        {
          heading: `1.2 Exclude is for members, Omit is for properties`,
          level: `beginner`
        }
      ]
    },
    {
      heading: `2. How Exclude works: never and distribution`,
      level: `intermediate`,
      estimatedWords: 531,
      subtopics: [
        {
          heading: `2.1 What never does in other places`,
          level: `intermediate`
        },
        {
          heading: `2.2 Switching distribution off`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `3. Exclude is the engine inside Omit`,
      level: `intermediate`,
      estimatedWords: 465,
      subtopics: [
        {
          heading: `3.1 Tables for all remaining fields`,
          level: `intermediate`
        },
        {
          heading: `3.2 An index signature swallows the known names`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `4. State subsets and leftover variants`,
      level: `intermediate`,
      estimatedWords: 486,
      subtopics: [
        {
          heading: `4.1 Transitions that never lead back to the start`,
          level: `intermediate`
        },
        {
          heading: `4.2 Members that one union has and another lacks`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `5. Permissions and roles: exclude or list?`,
      level: `intermediate`,
      estimatedWords: 534,
      subtopics: [
        {
          heading: `5.1 Narrowing a list of values to match`,
          level: `intermediate`
        },
        {
          heading: `5.2 A generic without() function`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `6. Typos that Exclude ignores`,
      level: `advanced`,
      estimatedWords: 618,
      subtopics: [
        {
          heading: `6.1 A strict version in action`,
          level: `advanced`
        },
        {
          heading: `6.2 You cannot subtract from string`,
          level: `advanced`
        },
        {
          heading: `6.3 Testing the result of a type`,
          level: `advanced`
        }
      ]
    }
  ],
  miniProjectTitle: `Shift planner for a mountain hut`,
  exerciseCount: 4,
  interviewCount: 5
};
