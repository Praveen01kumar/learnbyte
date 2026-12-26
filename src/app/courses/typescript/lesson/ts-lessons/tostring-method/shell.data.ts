import { ILessonOutline } from '../../ts-lesson/ts-lesson-outline.interface';

export const lessonPart: ILessonOutline = {
  slug: `tostring-method`,
  course: `TypeScript`,
  module: `Methods`,
  order: 104,
  title: `TypeScript Array toString(): What It Prints and When to Avoid It`,
  subtitle: `Learn how an array turns into comma separated text, who triggers it silently, and which information is gone afterwards.`,
  introduction: [
    `A log line says "moved piece to ,," and nobody on the team can explain it. Somewhere an array was put into a message, and the array contained nothing printable. The Array toString() method produced that text, although no one had written toString anywhere.`,
    `The method itself is tiny: it turns an array into one string with commas between the elements. TypeScript describes it as toString(): string and has nothing further to say. The trouble is in the details, namely what happens to null, to nested arrays, to objects, and to elements that contain commas of their own.`,
    `After this lesson you can predict the output for any array, find the places where the conversion happens by itself, and decide between toString, join and JSON.stringify without trying all three.`
  ],
  summary: [
    `Array toString returns the elements separated by bare commas, exactly like join without an argument.`,
    `null, undefined and holes become empty text, nested arrays are flattened, plain objects show [object Object].`,
    `Template strings, text concatenation and String() call it without asking.`,
    `TypeScript blocks arguments, array plus array and arrays as keys, but not useless output.`,
    `Types and structure are lost, so the text is not a storage format.`,
    `join is the better choice for display, JSON for data, and a class can supply its own toString.`
  ],
  metaTitle: `TypeScript Array toString(): Output, Pitfalls and join`,
  metaDescription: `How Array toString() works in TypeScript: comma output, null and nested items, hidden calls in templates and keys, data loss, and better typed choices.`,
  keywords: [
    `typescript array tostring`,
    `array to string typescript`,
    `tostring vs join`,
    `object object array`,
    `array to comma separated string`,
    `convert array to string`,
    `nested array tostring`
  ],
  level: `beginner`,
  readTime: 27,
  updated: `2026-12-25`,
  versions: `TypeScript 5.0.4 (strict) · verified on Node.js 20.20.1`,
  prerequisites: [
    `Arrays and their element types, such as string[] and number[].`,
    `Template strings and the plus operator on text.`,
    `Basic knowledge of classes for the later topics.`
  ],
  commonMistakes: [
    `Passing a separator to toString instead of using join.`,
    `Putting an array of objects into a template string.`,
    `Storing or sending the text and hoping to recover the array from it.`,
    `Comparing arrays by their text although elements may contain commas.`,
    `Overlooking that null and undefined vanish.`,
    `Forgetting that split returns strings, even if the original held numbers.`,
    `Sorting numbers without a comparison function, which orders them as text.`
  ],
  bestPractices: [
    `Write join with an explicit separator whenever a person will read the result.`,
    `Map objects to text first, or give the class a toString of its own.`,
    `Use JSON.stringify for storage, and validate after JSON.parse.`,
    `Pass arrays to console.log as a separate argument, not inside a string.`,
    `Handle the empty array before building a sentence.`,
    `Build composite keys with a function and a separator that cannot occur in the data.`,
    `Turn on the lint rule no-base-to-string in larger projects.`
  ],
  faq: [
    {
      question: `How do I convert an array to a string without commas?`,
      answer: `Use join with an empty separator: letters.join(""). With another separator you control what stands between the elements. toString itself cannot be configured.`
    },
    {
      question: `How do I turn an array into a comma separated string with spaces?`,
      answer: `Call join(", "). If the elements are objects, map them to the property you want to show first.`
    },
    {
      question: `Why do I see empty places between commas?`,
      answer: `The array contains null, undefined, a hole, an empty string or an empty nested array at that position. Print it with JSON.stringify to find out more, as most of them look different there.`
    }
  ],
  furtherReading: [
    {
      label: `MDN: Array.prototype.toString()`,
      url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/toString`
    },
    {
      label: `MDN: Array.prototype.join()`,
      url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/join`
    },
    {
      label: `ECMAScript specification: Array.prototype.toString`,
      url: `https://tc39.es/ecma262/#sec-array.prototype.tostring`
    },
    {
      label: `typescript-eslint: no-base-to-string`,
      url: `https://typescript-eslint.io/rules/no-base-to-string/`
    }
  ],
  related: [
    {
      label: `Array Methods`,
      path: `/typescript/v1/methodsM/arrayMethods`,
      lessonId: `array-methods`
    },
    {
      label: `Number valueOf() Method`,
      path: `/typescript/v1/methodsM/valueOfMethod`,
      lessonId: `value-of-method`
    },
    {
      label: `Arrays and tuples`,
      path: `/typescript/v1/fundamentals/arrays-and-tuples`,
      lessonId: `arrays-and-tuples`
    },
    {
      label: `String Methods`,
      path: `/typescript/v1/methodsM/stringMethods`,
      lessonId: `string-methods`
    }
  ],
  previous: {
    label: `Number valueOf() Method`,
    path: `/typescript/v1/methodsM/valueOfMethod`,
    lessonId: `value-of-method`
  },
  next: {
    label: `toExponential() Method`,
    path: `/typescript/v1/methodsM/toexponentialMethod`,
    lessonId: `toexponential-method`
  },
  topics: [
    {
      heading: `1. What an array looks like as text`,
      level: `beginner`,
      estimatedWords: 417,
      subtopics: [
        {
          heading: `1.1 toString or join`,
          level: `beginner`
        },
        {
          heading: `1.2 Empty arrays and single elements`,
          level: `beginner`
        }
      ]
    },
    {
      heading: `2. How single elements are converted`,
      level: `beginner`,
      estimatedWords: 416,
      subtopics: [
        {
          heading: `2.1 Nested arrays lose their structure`,
          level: `intermediate`
        },
        {
          heading: `2.2 Objects turn into [object Object]`,
          level: `beginner`
        }
      ]
    },
    {
      heading: `3. Calls you did not write`,
      level: `intermediate`,
      estimatedWords: 456,
      subtopics: [
        {
          heading: `3.1 Arrays as object keys`,
          level: `intermediate`
        },
        {
          heading: `3.2 Default sorting compares text`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `4. Information that gets lost`,
      level: `intermediate`,
      estimatedWords: 395,
      subtopics: [
        {
          heading: `4.1 Getting back to an array`,
          level: `beginner`
        },
        {
          heading: `4.2 Comparing arrays through their text`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `5. Elements with their own toString`,
      level: `intermediate`,
      estimatedWords: 399,
      subtopics: [
        {
          heading: `5.1 Readonly arrays, tuples and typed arrays`,
          level: `intermediate`
        },
        {
          heading: `5.2 A printable constraint for generic functions`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `6. Under the hood and at the edges`,
      level: `advanced`,
      estimatedWords: 462,
      subtopics: [
        {
          heading: `6.1 Cycles and symbols`,
          level: `advanced`
        },
        {
          heading: `6.2 Better ways to log an array`,
          level: `intermediate`
        }
      ]
    }
  ],
  miniProjectTitle: `Chess move list exporter`,
  exerciseCount: 4,
  interviewCount: 4
};
