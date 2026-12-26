import { ILessonOutline } from '../../ts-lesson/ts-lesson-outline.interface';

export const lessonPart: ILessonOutline = {
  slug: `strictnullchecks-on-type`,
  course: `TypeScript`,
  module: `Advance`,
  order: 118,
  title: `Working with strictNullChecks On: Handling null and undefined in TypeScript`,
  subtitle: `Learn which tests satisfy the compiler, which standard functions hand you undefined, and how to shape your own types so that checks stay few.`,
  introduction: [
    `With strictNullChecks on, the message you will meet most often is some version of "possibly undefined". It shows up on a Map lookup, a find, an optional property, a regular expression match. Beginners read it as the compiler being difficult. It is closer to a colleague asking, in the right place, what should happen when the thing is not there.`,
    `The flag is part of strict, so every new project has it. What nobody hands you with the project is a feel for the answers. Should this case return early, use a fallback, throw, or be impossible in the first place? Pick badly and the code fills up with question marks and exclamation marks that hide the actual logic.`,
    `This lesson is about living with the flag: how the checker reasons about absence, which tests it understands, where its memory ends, and how to design functions so that only a handful of places need a check at all. What happens without the flag, and how to switch it on in an old project, is the subject of the neighbouring lesson.`
  ],
  summary: [
    `null and undefined are ordinary members of a union once the flag is on, and narrowing removes them like any other member.`,
    `Comparisons, truthiness, ?. and ?? all count as evidence, each with its own idea of which values are absent.`,
    `find, Map.get, match and many others announce that they may come back empty, while indexed array reads do not.`,
    `Narrowing holds for const values, ends for reassigned variables in callbacks, and is too optimistic for properties that change during a call.`,
    `Most repeated checks vanish when absence is settled once at the boundary and inner types are complete.`
  ],
  metaTitle: `strictNullChecks On: Handle null and undefined Safely`,
  metaDescription: `Learn to work with strictNullChecks on: narrowing tests, optional chaining, nullish coalescing, APIs that return undefined, and types that need fewer checks.`,
  keywords: [
    `strictNullChecks`,
    `typescript null check`,
    `typescript undefined`,
    `object is possibly undefined`,
    `optional chaining`,
    `nullish coalescing`,
    `NonNullable`,
    `control flow narrowing`
  ],
  level: `intermediate`,
  readTime: 35,
  updated: `2026-12-25`,
  versions: `TypeScript 5.0.4 (strict) · verified on Node.js 20.20.1 · const conditions narrow since 4.4+`,
  prerequisites: [
    `Union types and basic narrowing with if and typeof.`,
    `Using Map, find and other built-in collection methods.`,
    `Knowing the difference between null and undefined in JavaScript.`
  ],
  commonMistakes: [
    `Testing numbers and strings for truthiness and losing 0 and the empty string.`,
    `Using || where ?? was meant.`,
    `Checking with has and then calling get.`,
    `Placing a ! wherever the compiler complains, without knowing why the value could be absent.`,
    `Letting undefined travel through many functions instead of resolving it where it enters.`,
    `Checking a let and then using it in a callback.`,
    `Mixing null and undefined for the same meaning in one model.`
  ],
  bestPractices: [
    `Handle absence at the top of the function and return early.`,
    `Store lookups in a const, then test the const.`,
    `Pick one of null and undefined for your own code and convert at the borders.`,
    `Throw with a message when absence means a bug, and use a fallback only when absence is normal.`,
    `Accept complete values in inner functions and keep optional ones at the edges.`,
    `Return empty arrays instead of undefined for lists.`,
    `Replace groups of nullable fields with a union of named states.`
  ],
  faq: [
    {
      question: `Is strictNullChecks included in strict?`,
      answer: `Yes. Setting strict to true turns it on along with the other strict checks. You can still set strictNullChecks explicitly, and that value takes precedence over strict.`
    },
    {
      question: `Does strictNullChecks catch missing array elements?`,
      answer: `No. Reading list[5] gives the element type without undefined. Turn on noUncheckedIndexedAccess if you want that covered, or use at, which returns T | undefined.`
    },
    {
      question: `Should my functions return null or undefined for not found?`,
      answer: `Either works if you are consistent. undefined fits better with what find, Map.get and optional chaining produce, so most TypeScript code settles on it.`
    }
  ],
  furtherReading: [
    {
      label: `TSConfig reference: strictNullChecks`,
      url: `https://www.typescriptlang.org/tsconfig#strictNullChecks`
    },
    {
      label: `TypeScript Handbook: Narrowing`,
      url: `https://www.typescriptlang.org/docs/handbook/2/narrowing.html`
    },
    {
      label: `TypeScript Handbook: null and undefined`,
      url: `https://www.typescriptlang.org/docs/handbook/2/everyday-types.html#null-and-undefined`
    },
    {
      label: `MDN: Optional chaining`,
      url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Optional_chaining`
    },
    {
      label: `MDN: Nullish coalescing operator`,
      url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Nullish_coalescing`
    }
  ],
  related: [
    {
      label: `strictNullChecks off Type`,
      path: `/typescript/v1/advance/strictnullchecksOffType`,
      lessonId: `strictnullchecks-off-type`
    },
    {
      label: `Non-null Assertion Operator (Postfix !) Type`,
      path: `/typescript/v1/advance/nonNullAssertion`,
      lessonId: `non-null-assertion`
    },
    {
      label: `Type Guards`,
      path: `/typescript/v1/typeGuards`,
      lessonId: `type-guards`
    },
    {
      label: `Optional and readonly properties`,
      path: `/typescript/v1/fundamentals/optional-and-readonly`,
      lessonId: `optional-and-readonly`
    }
  ],
  previous: {
    label: `Non-null Assertion Operator (Postfix !) Type`,
    path: `/typescript/v1/advance/nonNullAssertion`,
    lessonId: `non-null-assertion`
  },
  next: {
    label: `strictNullChecks off Type`,
    path: `/typescript/v1/advance/strictnullchecksOffType`,
    lessonId: `strictnullchecks-off-type`
  },
  topics: [
    {
      heading: `1. null and undefined as separate types`,
      level: `beginner`,
      estimatedWords: 517,
      subtopics: [
        {
          heading: `1.1 Declared type and current type`,
          level: `beginner`
        },
        {
          heading: `1.2 Choosing between null and undefined`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `2. Tests the compiler accepts as proof`,
      level: `beginner`,
      estimatedWords: 462,
      subtopics: [
        {
          heading: `2.1 One comparison for both: == null`,
          level: `beginner`
        },
        {
          heading: `2.2 When a truthiness test drops real values`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `3. Short operators for absent values`,
      level: `intermediate`,
      estimatedWords: 453,
      subtopics: [
        {
          heading: `3.1 ?? against || on settings`,
          level: `beginner`
        },
        {
          heading: `3.2 Calling what may not be there`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `4. Library calls that may come back empty`,
      level: `intermediate`,
      estimatedWords: 476,
      subtopics: [
        {
          heading: `4.1 One lookup instead of has and get`,
          level: `intermediate`
        },
        {
          heading: `4.2 Filtering the gaps out of a list`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `5. Where the checker forgets, or remembers too long`,
      level: `advanced`,
      estimatedWords: 524,
      subtopics: [
        {
          heading: `5.1 A property that changes behind the check`,
          level: `advanced`
        },
        {
          heading: `5.2 Checks that throw and inform the compiler`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `6. Designs that need fewer checks`,
      level: `advanced`,
      estimatedWords: 476,
      subtopics: [
        {
          heading: `6.1 Raw input type, clean inner type`,
          level: `intermediate`
        },
        {
          heading: `6.2 States instead of nullable fields`,
          level: `advanced`
        }
      ]
    }
  ],
  miniProjectTitle: `Clinic appointment board`,
  exerciseCount: 3,
  interviewCount: 4
};
