import { ILessonOutline } from '../../ts-lesson/ts-lesson-outline.interface';

export const lessonPart: ILessonOutline = {
  slug: `project-schema-validator`,
  course: `TypeScript`,
  module: `TypeScript Projects`,
  order: 138,
  title: `Project: Build a TypeScript Schema Validator with Inferred Types`,
  subtitle: `Write a small validation library in the spirit of Zod and get the runtime check and the static type out of one definition.`,
  introduction: [
    `A TypeScript schema validator closes the gap that the compiler has to leave open. Your interface says a festival entry has a title and a duration. The JSON that arrives tomorrow has never heard of your interface. You can write the checks by hand next to the interface, and then you own two descriptions of one thing, which drift apart at the first change.`,
    `Libraries such as Zod solve this by turning the order around. You write the description once, as a value that exists at runtime, and derive the static type from it. In this project you build a small library of that kind, a little over a hundred lines, piece by piece: simple values, objects, lists, optional fields, unions, error messages that say where the problem is, and finally rules and conversions.`,
    `You will probably use a finished library at work, and you should. After this project you will know what it does under the hood, why its error types look the way they do, and which of its features cost something.`
  ],
  summary: [
    `A schema is a value with a check function, and its static type can be read back with typeof and infer.`,
    `Objects, lists, unions and optional fields are functions from schemas to schemas, so they nest without special cases.`,
    `Mapped types compute the object type, and a marker on optional schemas decides which keys get a question mark.`,
    `Issues with a path beat finished strings, because forms, logs and responses present them differently.`,
    `Tags make unions precise, lazy references allow trees, and both need a little help in the types.`,
    `Refinements test, transforms convert, and with transforms the accepted type and the returned type part ways.`
  ],
  metaTitle: `TypeScript Project: Build a Schema Validator`,
  metaDescription: `Build a TypeScript schema validator from scratch: primitives, objects, arrays, unions, an Infer type, error paths, refinements, transforms and recursion.`,
  keywords: [
    `typescript schema validator`,
    `build your own zod`,
    `infer type from schema`,
    `runtime validation typescript`,
    `discriminated union validation`,
    `recursive schema`,
    `branded types`,
    `parse unknown json`
  ],
  level: `advanced`,
  readTime: 60,
  updated: `2026-12-26`,
  versions: `TypeScript 5.0.4 (strict) · verified on Node.js 20.20.1 · the in operator on unknown keys and Object.hasOwn need TypeScript 4.9+ and lib ES2022`,
  prerequisites: [
    `Generics with constraints, and mapped types over keyof.`,
    `Conditional types with infer, at least the simple form.`,
    `Discriminated unions and the type unknown.`,
    `The lessons Unknown Function and typeof, which show a parser as a plain function.`
  ],
  commonMistakes: [
    `Keeping a handwritten interface beside the schema and forgetting to change one of them.`,
    `Declaring a type parameter that no member uses, which makes schemas of different types interchangeable.`,
    `Trusting Array.isArray to check the elements. It narrows to any[].`,
    `Sharing one mutable path array among all issues.`,
    `Writing received values into error messages, where private data ends up in logs.`,
    `Expecting an optional key from a type that merely includes undefined.`,
    `Leaving a recursive schema without an annotation, which leads to TS7022.`,
    `Combining a union of tagged objects without looking at the tag, and then puzzling over the messages.`
  ],
  bestPractices: [
    `Validate once, at the border, and pass the resulting typed value inward.`,
    `Keep one small contract for all schemas. Composition comes for free as long as everything returns the same kind of object.`,
    `Return outcomes from check and add a throwing wrapper for places where a mistake is final.`,
    `Collect all issues in one pass and give each a readonly path.`,
    `Build new objects from known keys instead of returning the input.`,
    `Put each assertion directly behind the check that justifies it, and nowhere else.`,
    `Test the types too, for example by assigning a sample object to the inferred type.`,
    `Set a limit for the size and the depth of foreign data before you validate it.`
  ],
  faq: [
    {
      question: `Should I use my own validator or Zod?`,
      answer: `Use a maintained library for real projects. It handles dates, records, async rules, localisation and years of odd cases. Your own version is worth keeping where a dependency is not wanted and the needs are small, or for learning what the types do.`
    },
    {
      question: `Do I have to validate data from my own server?`,
      answer: `At the border of a program, yes, if a wrong shape would do damage. Client and server are deployed at different times, and old versions stay in browser tabs for days. Between two modules of one program the compiler does the job, and validating again is a waste.`
    },
    {
      question: `Is runtime validation slow?`,
      answer: `For ordinary requests you will not notice it. It becomes visible with lists of many thousands of objects or in hot loops. Measure first, and then check a sample or only the fields you use.`
    }
  ],
  furtherReading: [
    {
      label: `TypeScript Handbook: Mapped Types`,
      url: `https://www.typescriptlang.org/docs/handbook/2/mapped-types.html`
    },
    {
      label: `TypeScript Handbook: Conditional Types`,
      url: `https://www.typescriptlang.org/docs/handbook/2/conditional-types.html`
    },
    {
      label: `TypeScript Handbook: Narrowing`,
      url: `https://www.typescriptlang.org/docs/handbook/2/narrowing.html`
    },
    {
      label: `MDN: JSON.parse`,
      url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/JSON/parse`
    },
    {
      label: `MDN: Object.hasOwn`,
      url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/hasOwn`
    }
  ],
  related: [
    {
      label: `Unknown Function`,
      path: `/typescript/v1/advance/unknownFunction`,
      lessonId: `unknown-function`
    },
    {
      label: `Mapped types`,
      path: `/typescript/v1/advancedTypes/mappedTypes`,
      lessonId: `mapped-types`
    },
    {
      label: `Error handling patterns`,
      path: `/typescript/v1/asyncAndErrors/errorHandlingPatterns`,
      lessonId: `error-handling-patterns`
    },
    {
      label: `Project: typed REST client`,
      path: `/typescript/v1/projects/projectRestClient`,
      lessonId: `project-rest-client`
    }
  ],
  previous: {
    label: `Project: typed REST client`,
    path: `/typescript/v1/projects/projectRestClient`,
    lessonId: `project-rest-client`
  },
  next: {
    label: `Project: inventory CLI`,
    path: `/typescript/v1/projects/projectInventoryCli`,
    lessonId: `project-inventory-cli`
  },
  topics: [
    {
      heading: `1. The contract that every schema fulfils`,
      level: `intermediate`,
      estimatedWords: 664,
      subtopics: [
        {
          heading: `1.1 One factory for the simple values`,
          level: `intermediate`
        },
        {
          heading: `1.2 Fixed words and the types they keep`,
          level: `intermediate`
        },
        {
          heading: `1.3 An outcome or an exception`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `2. Getting the type out of the schema`,
      level: `intermediate`,
      estimatedWords: 502,
      subtopics: [
        {
          heading: `2.1 The type parameter has to be visible`,
          level: `advanced`
        },
        {
          heading: `2.2 One name for the schema and its type`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `3. Objects built from smaller schemas`,
      level: `intermediate`,
      estimatedWords: 751,
      subtopics: [
        {
          heading: `3.1 Lists of anything that has a schema`,
          level: `intermediate`
        },
        {
          heading: `3.2 Fields that may be absent`,
          level: `advanced`
        },
        {
          heading: `3.3 Unknown and inherited keys`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `4. Error messages that point at the place`,
      level: `intermediate`,
      estimatedWords: 496,
      subtopics: [
        {
          heading: `4.1 Turning a path into readable text`,
          level: `beginner`
        },
        {
          heading: `4.2 Saying what arrived without repeating it`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `5. Values that can take several forms`,
      level: `advanced`,
      estimatedWords: 549,
      subtopics: [
        {
          heading: `5.1 Choosing the branch by a tag`,
          level: `advanced`
        },
        {
          heading: `5.2 Schemas that contain themselves`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `6. Rules and conversions on top`,
      level: `advanced`,
      estimatedWords: 542,
      subtopics: [
        {
          heading: `6.1 A rule that leaves a mark in the type`,
          level: `advanced`
        },
        {
          heading: `6.2 Remembering the input type as well`,
          level: `advanced`
        }
      ]
    }
  ],
  miniProjectTitle: `Entry desk of a puppet theatre festival`,
  exerciseCount: 4,
  interviewCount: 4
};
