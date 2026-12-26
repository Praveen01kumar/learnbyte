import { ILessonOutline } from '../../ts-lesson/ts-lesson-outline.interface';

export const lessonPart: ILessonOutline = {
  slug: `arrays-and-tuples`,
  course: `TypeScript`,
  module: `Module 1: Fundamentals`,
  order: 4,
  title: `TypeScript Arrays and Tuples: Typed Lists, readonly Arrays and Fixed-Length Tuples`,
  subtitle: `Learn how TypeScript describes lists of values, why an array index can lie to you, and when a tuple is a better fit than an array or an object.`,
  introduction: [
    `Almost every program you write ends up holding a list of something: marks for a class, tracks in a playlist, seats in a hall, the three numbers that make up a colour. JavaScript gives you one tool for all of them, the array, and it never asks what is inside. That is fine until somebody pushes a string into a list of marks and the average quietly becomes NaN. TypeScript arrays and tuples exist to close that gap: an array type says "any number of items, all of this kind", and a tuple type says "exactly these items, in this order".`,
    `This lesson starts with the two ways to write an array type and what the compiler infers when you give it a literal. From there it covers the array methods you use every day and the return types they really have, arrays of objects and grids, and then tuples: fixed length, labelled members, optional and rest elements. The last topic goes into variadic tuples, variance, sparse arrays and the one compiler flag, noUncheckedIndexedAccess, that makes indexing honest. Every snippet was compiled with TypeScript 5.0.4 in strict mode and run on Node.js 20, and the error messages you see are the ones tsc printed.`,
    `One warning before you start. Tuples feel like a new kind of value, and they are not. At runtime a tuple is a plain JavaScript array, nothing more. All of the fixed-length behaviour lives in the type checker and disappears when the code is compiled, which is the reason a few well-known loopholes exist. We will point them out as we go.`
  ],
  summary: [
    `An array type, T[] or Array<T>, is a promise about every item in a list of any length. The two spellings are identical, and a union item type needs parentheses: (string | number)[].`,
    `Indexing is the weak spot. arr[10] is typed T but is undefined at runtime unless noUncheckedIndexedAccess is on. at(), find and destructuring defaults are honest about the empty case.`,
    `pop, shift and find return T | undefined. Use a type predicate such as (x): x is string with filter to remove undefined, because plain filter does not narrow in TypeScript 5.0.`,
    `sort, reverse and splice mutate. Copy with [...list] first, and remember that copies are shallow. toSorted and with need TypeScript 5.2 and lib es2023.`,
    `A tuple is an array type with a fixed length and a type for each position. It can have labels, optional elements, rest elements and a readonly modifier.`,
    `Tuples vanish at runtime. The emitted JavaScript is a plain array, which is why push on a mutable tuple compiles and silently breaks the length promise. readonly tuples close that gap.`,
    `Return multiple values from a function as an annotated tuple, use Parameters<typeof fn> to reuse an argument list, and derive unions from as const arrays so the allowed values live in one place.`,
    `Arrays are covariant, Array.isArray does not narrow readonly arrays, and sparse arrays hide holes from the type system. Variadic tuple types [...A, ...B] describe concatenation exactly.`
  ],
  metaTitle: `TypeScript Arrays and Tuples: Typed Lists Explained`,
  metaDescription: `Learn TypeScript arrays and tuples with tested examples: T[] vs Array<T>, readonly arrays, safe array methods, fixed-length tuples and variadic tuple types.`,
  keywords: [
    `typescript arrays`,
    `typescript tuples`,
    `Array<T> vs T[]`,
    `readonly array typescript`,
    `noUncheckedIndexedAccess`,
    `variadic tuple types`,
    `labelled tuple elements`,
    `as const array`,
    `typescript array methods types`
  ],
  level: `beginner`,
  readTime: 80,
  updated: `2026-12-15`,
  versions: `TypeScript 5.0.4 (strict) · verified on Node.js 20.20.1`,
  prerequisites: [
    `Primitive types in TypeScript (string, number, boolean, null and undefined)`,
    `Type annotations and type inference`,
    `JavaScript arrays: push, pop, map, filter, reduce and destructuring`
  ],
  commonMistakes: [
    `Writing string | number[] when you meant a list of strings or numbers. The type you want is (string | number)[]. Without the parentheses it means a single string, or an array of numbers.`,
    `Starting with an empty array in an object literal and then pushing into it. The property is never[] and every push fails with TS2345. Annotate the property or cast the empty literal.`,
    `Treating arr[i] as always defined. Indexing returns T for any i, so reading past the end gives undefined while the type says otherwise. Turn on noUncheckedIndexedAccess or use at(), find or a default.`,
    `Silencing T | undefined from pop, shift or find with the non-null assertion operator. It works until the list is empty, and then the crash is in your user's browser.`,
    `Expecting filter(x => x !== undefined) to give you a narrower type on TypeScript 5.0. Add a type predicate (x): x is T, or upgrade to a version that infers predicates.`,
    `Calling sort() or reverse() on an array that someone else is holding. Both mutate in place. Copy first with [...list], and give sort a numeric comparator for numbers.`,
    `Passing a number[] into a function with fixed parameters via spread. TS2556 tells you the compiler cannot prove the array is long enough. Use a rest parameter or a tuple.`,
    `Assuming an array literal is a tuple. ["Asha", 90] is (string | number)[] unless a context type or as const says otherwise.`,
    `Calling push on a mutable tuple and trusting the length afterwards. The type still says 3 while the array has 4 items. Use readonly tuples for fixed-size data.`,
    `Building a grid with new Array(3).fill([]). Every row is the same array, so writing to one row changes all of them. Use Array.from with a mapper function.`,
    `Using a tuple with five or more members. Nobody remembers what the fourth one means. Use an object with named fields.`
  ],
  bestPractices: [
    `Pick T[] for simple item types and Array<T> for long or nested ones, and keep the choice consistent in the codebase. A lint rule can enforce it.`,
    `Type function parameters that only read a list as readonly T[]. Callers can then pass mutable or readonly arrays, and the function cannot modify them.`,
    `Annotate arrays that start empty: const seats: Seat[] = []. Do not rely on the evolving any[] behaviour.`,
    `Enable noUncheckedIndexedAccess on new projects and prefer for...of, at(), find and destructuring defaults over raw index reads.`,
    `Write a small isPresent type guard and reuse it with filter whenever a list may contain undefined or null.`,
    `Copy before you sort, reverse or splice a list you do not own. Remember that a spread copy is shallow when the items are objects.`,
    `Annotate the return type of every function that returns a tuple, so callers get positional types instead of a union.`,
    `Label tuple members ([row: string, seat: number]) and keep tuples to three members. Switch to an object when the data leaves the function, the file or the network.`,
    `Derive unions from as const arrays so the allowed values are written once and checked everywhere.`,
    `Parse outside data into tuples or objects at the boundary, validating the length at runtime with a type guard, and let the rest of the code trust the narrow type.`
  ],
  faq: [
    {
      question: `What is the difference between an array and a tuple in TypeScript?`,
      answer: `An array holds any number of items of one type. A tuple holds a fixed number of items, with a possibly different type at each position. Both are plain JavaScript arrays when the program runs; only the compiler knows the difference. Use an array for a list that grows and shrinks and a tuple for a small group where each position has a meaning, such as red, green and blue.`
    },
    {
      question: `How do I make an array readonly in TypeScript?`,
      answer: `Put readonly in front of the array type, as in readonly string[], or write ReadonlyArray<string>. The compiler then rejects push, pop, splice, sort and index assignment. The same modifier works on tuples. It is a compile-time check only, so use Object.freeze if you need runtime protection.`
    },
    {
      question: `Why does TypeScript say Argument of type 'number' is not assignable to parameter of type 'never' when I push into an array?`,
      answer: `The array was created as an empty literal in a place where the compiler could not infer an item type, so it became never[], a list that can hold nothing. Annotate it, for example seats: number[] = [], or write [] as number[] when the empty array is part of an object literal.`
    },
    {
      question: `Should I turn on noUncheckedIndexedAccess?`,
      answer: `For new projects it is a good idea, because it makes every index read honest. The cost is more checks in code that loops with a numeric index. You can keep the code tidy by using for...of, entries(), at() and destructuring defaults, which avoid most of the extra checks. It is not part of strict, so you have to add it yourself.`
    }
  ],
  furtherReading: [
    {
      label: `TypeScript Handbook: Everyday Types (arrays)`,
      url: `https://www.typescriptlang.org/docs/handbook/2/everyday-types.html`
    },
    {
      label: `TypeScript Handbook: Object Types (tuple types, readonly array types)`,
      url: `https://www.typescriptlang.org/docs/handbook/2/objects.html`
    },
    {
      label: `TypeScript 4.0 release notes: variadic tuple types and labelled tuple elements`,
      url: `https://www.typescriptlang.org/docs/handbook/release-notes/typescript-4-0.html`
    },
    {
      label: `TSConfig reference: noUncheckedIndexedAccess`,
      url: `https://www.typescriptlang.org/tsconfig#noUncheckedIndexedAccess`
    },
    {
      label: `TypeScript Handbook: Utility Types (Parameters)`,
      url: `https://www.typescriptlang.org/docs/handbook/utility-types.html`
    },
    {
      label: `MDN: Array`,
      url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array`
    },
    {
      label: `MDN: Indexed collections guide`,
      url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Indexed_collections`
    },
    {
      label: `ECMAScript specification: Array objects`,
      url: `https://tc39.es/ecma262/#sec-array-objects`
    }
  ],
  related: [
    {
      label: `Type annotations and inference`,
      path: `/typescript/v1/fundamentals/annotations-and-inference`
    },
    {
      label: `Function types`,
      path: `/typescript/v1/fundamentals/function-types`
    },
    {
      label: `Object types`,
      path: `/typescript/v1/fundamentals/object-types`
    },
    {
      label: `Optional and readonly properties`,
      path: `/typescript/v1/fundamentals/optional-and-readonly`
    }
  ],
  previous: {
    label: `Primitive types`,
    path: `/typescript/v1/fundamentals/primitive-types`
  },
  next: {
    label: `any, unknown, never and void`,
    path: `/typescript/v1/fundamentals/any-unknown-never-void`
  },
  topics: [
    {
      heading: `1. Array types: T[], Array<T> and what the compiler infers`,
      level: `beginner`,
      estimatedWords: 1734,
      subtopics: [
        {
          heading: `1.1 T[] or Array<T>: same type, different readability`,
          level: `beginner`
        },
        {
          heading: `1.2 Inference from array literals and the empty array trap`,
          level: `beginner`
        },
        {
          heading: `1.3 Arrays at runtime: length, bad indexes and noUncheckedIndexedAccess`,
          level: `beginner`
        },
        {
          heading: `1.4 readonly arrays and why array covariance is unsound`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `2. Using arrays type-safely: mutators, callbacks and return types`,
      level: `beginner`,
      estimatedWords: 1628,
      subtopics: [
        {
          heading: `2.1 Asking questions: find, some, every and includes`,
          level: `beginner`
        },
        {
          heading: `2.2 Transforming: map, filter and reduce`,
          level: `beginner`
        },
        {
          heading: `2.3 Removing undefined and null with a type predicate`,
          level: `intermediate`
        },
        {
          heading: `2.4 Copies, sort and the newer library methods`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `3. Arrays of objects, unions and nested arrays`,
      level: `intermediate`,
      estimatedWords: 1489,
      subtopics: [
        {
          heading: `3.1 Arrays whose items are a union`,
          level: `intermediate`
        },
        {
          heading: `3.2 Two-dimensional grids and jagged arrays`,
          level: `intermediate`
        },
        {
          heading: `3.3 Destructuring, rest elements and spread in calls`,
          level: `intermediate`
        },
        {
          heading: `3.4 Sorting, grouping and updating without mutation`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `4. Tuples: a fixed length and a type for every position`,
      level: `intermediate`,
      estimatedWords: 1600,
      subtopics: [
        {
          heading: `4.1 Tuple or array: what an array literal infers`,
          level: `intermediate`
        },
        {
          heading: `4.2 Labelled, optional and rest elements`,
          level: `intermediate`
        },
        {
          heading: `4.3 Length as a literal type, readonly tuples and the push loophole`,
          level: `intermediate`
        },
        {
          heading: `4.4 Destructuring tuples and what the compiler emits`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `5. Tuples in practice: return values, entries, parameters and lookup tables`,
      level: `intermediate`,
      estimatedWords: 1537,
      subtopics: [
        {
          heading: `5.1 Multiple return values, Object.entries and Map entries`,
          level: `intermediate`
        },
        {
          heading: `5.2 Parameters<typeof fn> and rest parameters typed with tuples`,
          level: `intermediate`
        },
        {
          heading: `5.3 Named members and the tuple versus object decision`,
          level: `intermediate`
        },
        {
          heading: `5.4 as const arrays, derived unions and lookup tables`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `6. Advanced: variadic tuples, variance, sparse arrays and runtime costs`,
      level: `advanced`,
      estimatedWords: 1813,
      subtopics: [
        {
          heading: `6.1 Using tuple length as a safety measure`,
          level: `advanced`
        },
        {
          heading: `6.2 Covariance, contravariance and readonly arrays`,
          level: `advanced`
        },
        {
          heading: `6.3 Array.isArray, readonly arrays and unknown[] versus any[]`,
          level: `advanced`
        },
        {
          heading: `6.4 Holes, sparse arrays and noUncheckedIndexedAccess in loops`,
          level: `advanced`
        }
      ]
    }
  ],
  miniProjectTitle: `Class marks report: typed rows, student records and a printed table`,
  exerciseCount: 6,
  interviewCount: 5
};
