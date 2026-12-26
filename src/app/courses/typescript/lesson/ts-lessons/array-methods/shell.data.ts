import { ILessonOutline } from '../../ts-lesson/ts-lesson-outline.interface';

export const lessonPart: ILessonOutline = {
  slug: `array-methods`,
  course: `TypeScript`,
  module: `Methods`,
  order: 107,
  title: `TypeScript Array Methods: map, filter, reduce and Friends with Types`,
  subtitle: `Pick the right array method, read the type it returns, and avoid the callbacks that compile and still do the wrong thing.`,
  introduction: [
    `A farm shop exports its orders, and some rows have no weight. You filter out the empty ones, add up the rest, and the compiler insists that a weight may still be undefined. You just removed them! TypeScript array methods are full of such moments, in which the code is right and the types do not follow, or the types are fine and the code is wrong.`,
    `Both problems have the same cure: know what each method promises. map promises one result per element. find promises an element or undefined. filter promises fewer elements and, unless you say more, the same element type as before.`,
    `The lesson goes through the methods by the question they answer: transform, search, combine, rearrange, build. The last topic covers tuples, asynchronous callbacks and the cost of long chains, where experienced developers get caught as well.`
  ],
  summary: [
    `map keeps the length and may change the element type, filter keeps the type unless a predicate narrows it.`,
    `find may return undefined, findIndex returns -1, and every is true for an empty list.`,
    `reduce takes its type from the initial value, so empty objects and arrays need a type argument.`,
    `sort, splice and their relatives work in place, and readonly arrays do not have them.`,
    `flatMap transforms and drops elements in one step, Array.from builds lists from a rule.`,
    `Tuples lose their length in map, and async callbacks need Promise.all.`
  ],
  metaTitle: `TypeScript Array Methods: map, filter, reduce, sort`,
  metaDescription: `Learn TypeScript array methods with real types: map, filter with type predicates, find, reduce, sort, flatMap, Array.from, tuples and async callbacks.`,
  keywords: [
    `typescript array methods`,
    `typescript map filter reduce`,
    `filter type predicate`,
    `typescript reduce initial value`,
    `typescript sort array`,
    `flatmap typescript`,
    `array find undefined`,
    `async map promise all`
  ],
  level: `intermediate`,
  readTime: 33,
  updated: `2026-12-25`,
  versions: `TypeScript 5.0.4 (strict) · verified on Node.js 20.20.1`,
  prerequisites: [
    `Array types such as string[], and the difference between an array and a tuple.`,
    `Arrow functions and callbacks.`,
    `Union types and narrowing with typeof. A little practice with generics helps in the later topics.`
  ],
  commonMistakes: [
    `Forgetting return in a callback with braces.`,
    `Sorting or reversing an array that others still use.`,
    `Returning a boolean from a comparison function.`,
    `Calling reduce on a possibly empty array without an initial value.`,
    `Filling an array with one shared object.`,
    `Using an async callback in filter, some, every or forEach.`,
    `Silencing find with an exclamation mark instead of handling the missing element.`
  ],
  bestPractices: [
    `Take arrays as readonly parameters and return new ones.`,
    `Let the callback parameters be inferred, and annotate the result where it matters.`,
    `Write reusable type predicates such as isDefined for filters.`,
    `Prefer flatMap to map followed by a filter for undefined.`,
    `Give reduce an explicit type argument when the result is an object or a Map.`,
    `Build a Map or Set before searching repeatedly.`,
    `Choose a plain loop when a reduce callback grows beyond a few lines.`
  ],
  faq: [
    {
      question: `What is the difference between map and forEach?`,
      answer: `map returns a new array with the results, forEach returns nothing. Use map to create data and forEach, or better for...of, to do something. A for...of loop also supports break and await.`
    },
    {
      question: `How do I remove duplicates from an array in TypeScript?`,
      answer: `For primitives, [...new Set(values)] keeps the first occurrence of each and the element type. For objects you need a key: put them into a Map under that key and take its values.`
    },
    {
      question: `Can I leave a map or forEach early?`,
      answer: `No, both visit every element. some, every, find and findIndex stop early, and so does a for...of loop with break.`
    }
  ],
  furtherReading: [
    {
      label: `MDN: Array`,
      url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array`
    },
    {
      label: `TypeScript Handbook: Everyday Types, Arrays`,
      url: `https://www.typescriptlang.org/docs/handbook/2/everyday-types.html#arrays`
    },
    {
      label: `TypeScript Handbook: Narrowing, using type predicates`,
      url: `https://www.typescriptlang.org/docs/handbook/2/narrowing.html#using-type-predicates`
    },
    {
      label: `MDN: Array.prototype.reduce()`,
      url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/reduce`
    },
    {
      label: `typescript-eslint: no-misused-promises`,
      url: `https://typescript-eslint.io/rules/no-misused-promises/`
    }
  ],
  related: [
    {
      label: `Arrays and tuples`,
      path: `/typescript/v1/fundamentals/arrays-and-tuples`,
      lessonId: `arrays-and-tuples`
    },
    {
      label: `Methods`,
      path: `/typescript/v1/methodsM`,
      lessonId: `methods-m`
    },
    {
      label: `Array toString() Method`,
      path: `/typescript/v1/methodsM/tostringMethod`,
      lessonId: `tostring-method`
    },
    {
      label: `User-defined type guards`,
      path: `/typescript/v1/typeGuards/userDefinedTypeGuards`,
      lessonId: `user-defined-type-guards`
    }
  ],
  previous: {
    label: `Method Overriding`,
    path: `/typescript/v1/methodsM/methodOverriding`,
    lessonId: `method-overriding`
  },
  next: {
    label: `String Methods`,
    path: `/typescript/v1/methodsM/stringMethods`,
    lessonId: `string-methods`
  },
  topics: [
    {
      heading: `1. Transforming and selecting`,
      level: `beginner`,
      estimatedWords: 487,
      subtopics: [
        {
          heading: `1.1 Copying objects inside map`,
          level: `beginner`
        },
        {
          heading: `1.2 Filtering with a type predicate`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `2. Searching and testing`,
      level: `beginner`,
      estimatedWords: 417,
      subtopics: [
        {
          heading: `2.1 every on an empty list`,
          level: `beginner`
        },
        {
          heading: `2.2 includes and literal types`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `3. Combining elements with reduce`,
      level: `intermediate`,
      estimatedWords: 483,
      subtopics: [
        {
          heading: `3.1 Empty arrays and the initial value`,
          level: `beginner`
        },
        {
          heading: `3.2 Grouping into a Map`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `4. Rearranging: sort, splice and reverse`,
      level: `intermediate`,
      estimatedWords: 431,
      subtopics: [
        {
          heading: `4.1 Writing comparison functions`,
          level: `intermediate`
        },
        {
          heading: `4.2 slice and splice`,
          level: `beginner`
        }
      ]
    },
    {
      heading: `5. Building and flattening arrays`,
      level: `intermediate`,
      estimatedWords: 448,
      subtopics: [
        {
          heading: `5.1 Creating arrays with Array.from`,
          level: `intermediate`
        },
        {
          heading: `5.2 fill and shared references`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `6. Where types and callbacks need help`,
      level: `advanced`,
      estimatedWords: 547,
      subtopics: [
        {
          heading: `6.1 Tuples lose their length`,
          level: `advanced`
        },
        {
          heading: `6.2 Asynchronous callbacks`,
          level: `advanced`
        },
        {
          heading: `6.3 Chains, loops and cost`,
          level: `intermediate`
        }
      ]
    }
  ],
  miniProjectTitle: `Weekly box planner for a farm shop`,
  exerciseCount: 4,
  interviewCount: 4
};
