import { ILessonOutline } from '../../ts-lesson/ts-lesson-outline.interface';

export const lessonPart: ILessonOutline = {
  slug: `infer-type`,
  course: `TypeScript`,
  module: `Advanced Types`,
  order: 76,
  title: `TypeScript infer Keyword: Capture Types with Patterns`,
  subtitle: `Write patterns with holes for functions, tuples, strings and nested containers, and understand what happens when a name occurs twice or a pattern fails to match.`,
  introduction: [
    `The TypeScript infer keyword lets you pull a type out of another type. A library hands you a function, and you need the type of its second parameter. A framework gives you a wrapper, and you want what is inside. The information is there, the compiler knows it, yet no property leads to it that you could look up with brackets.`,
    `infer solves this with a pattern. You write down the shape you expect and put a named hole where the interesting part belongs. If the type fits the shape, the compiler fills the hole and you can use the name.`,
    `The principle is quickly explained. What takes experience is writing patterns that match what you mean, and noticing when they do not, since a failed match produces no error. This lesson goes through functions, tuples and strings, then covers repeated names, constraints and the cases in which something simpler does the job.`
  ],
  summary: [
    `infer names a part of a type that fits a pattern, and works only in the extends clause of a conditional type.`,
    `For functions, tuples from the end, type arguments and strings it is the only access.`,
    `Recursion with head and tail processes tuples and strings of any reasonable length.`,
    `Repeated names give a union for producers and an intersection for consumers.`,
    `Constraints narrow what is captured, and in templates they even turn text into numbers.`,
    `Mismatches do not raise errors, so tests are part of the work.`
  ],
  metaTitle: `TypeScript infer Keyword: Patterns, Tuples and Strings`,
  metaDescription: `Learn the TypeScript infer keyword with working examples: capture return types, tuple parts and string segments, add constraints, and avoid silent mismatches.`,
  keywords: [
    `typescript infer`,
    `infer keyword`,
    `conditional types infer`,
    `infer return type`,
    `infer tuple elements`,
    `template literal infer`,
    `union to intersection`,
    `infer extends`
  ],
  level: `advanced`,
  readTime: 39,
  updated: `2026-12-26`,
  versions: `TypeScript 5.0.4 (strict) · verified on Node.js 20.20.1 · infer with extends needs 4.7+, number inference in template literals needs 4.8+`,
  prerequisites: [
    `Conditional types: T extends U ? X : Y, and distribution over unions.`,
    `Generics, function types and tuples.`,
    `Template literal types at a basic level.`
  ],
  commonMistakes: [
    `Patterns with unknown[] as parameters, which do not match ordinary functions.`,
    `Forgetting readonly and missing all as const tuples and arrays.`,
    `Overlooking that a failed match is silent.`,
    `Expecting all overloads of a function to be considered.`,
    `Using infer for a property that an indexed access could read.`,
    `Runtime code that cuts a string differently from the pattern.`,
    `Matching strings of type string and expecting literal results.`
  ],
  bestPractices: [
    `Test each helper with an input that fits and one that does not.`,
    `Give captured types speaking names, not R and U throughout.`,
    `Use a readable text as the fallback in helpers for others.`,
    `Add extends to the hole if you know what the part must be.`,
    `Prefer ReturnType, Parameters, Awaited and InstanceType to your own versions.`,
    `In functions, first try an additional type parameter.`
  ],
  faq: [
    {
      question: `Is infer the same as type inference?`,
      answer: `It uses the same mechanism, but you trigger it yourself. General type inference finds types for variables and type arguments. infer asks for a particular part of a type and gives it a name.`
    },
    {
      question: `Can I use infer without a conditional type?`,
      answer: `No. Outside the extends clause the compiler reports TS1338. In a function signature an ordinary type parameter does the corresponding job.`
    },
    {
      question: `Why do I get unknown?`,
      answer: `The compiler had no candidate for the hole, for example because the function has fewer parameters than the pattern, or because the input was any. Look at what you pass in before you change the pattern.`
    }
  ],
  furtherReading: [
    {
      label: `TypeScript Handbook: Inferring Within Conditional Types`,
      url: `https://www.typescriptlang.org/docs/handbook/2/conditional-types.html#inferring-within-conditional-types`
    },
    {
      label: `TypeScript Handbook: Template Literal Types`,
      url: `https://www.typescriptlang.org/docs/handbook/2/template-literal-types.html`
    },
    {
      label: `TypeScript 4.7 release notes: extends constraints on infer`,
      url: `https://www.typescriptlang.org/docs/handbook/release-notes/typescript-4-7.html`
    },
    {
      label: `TypeScript 4.8 release notes: improved inference in template strings`,
      url: `https://www.typescriptlang.org/docs/handbook/release-notes/typescript-4-8.html`
    }
  ],
  related: [
    {
      label: `Conditional types`,
      path: `/typescript/v1/advancedTypes/conditionalTypes`,
      lessonId: `conditional-types`
    },
    {
      label: `Tuple types`,
      path: `/typescript/v1/advancedTypes/tupleTypes`,
      lessonId: `tuple-types`
    },
    {
      label: `ReturnType <Type>`,
      path: `/typescript/v1/utilityType/returntype`,
      lessonId: `returntype`
    },
    {
      label: `Awaited<Type>`,
      path: `/typescript/v1/utilityType/awaitedType`,
      lessonId: `awaited-type`
    }
  ],
  previous: {
    label: `Typeof`,
    path: `/typescript/v1/advancedTypes/typeof`,
    lessonId: `typeof`
  },
  next: {
    label: `Template literal types`,
    path: `/typescript/v1/advancedTypes/templateLiteralTypes`,
    lessonId: `template-literal-types`
  },
  topics: [
    {
      heading: `1. A pattern with a named hole`,
      level: `intermediate`,
      estimatedWords: 484,
      subtopics: [
        {
          heading: `1.1 Choose what a mismatch gives you`,
          level: `intermediate`
        },
        {
          heading: `1.2 Several holes in one pattern`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `2. Take functions apart`,
      level: `intermediate`,
      estimatedWords: 439,
      subtopics: [
        {
          heading: `2.1 Look inside callbacks`,
          level: `advanced`
        },
        {
          heading: `2.2 What infer sees in overloaded functions`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `3. Take tuples and containers apart`,
      level: `advanced`,
      estimatedWords: 433,
      subtopics: [
        {
          heading: `3.1 Split head and tail, then repeat`,
          level: `advanced`
        },
        {
          heading: `3.2 Unwrap your own generic classes`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `4. Read structure out of strings`,
      level: `advanced`,
      estimatedWords: 454,
      subtopics: [
        {
          heading: `4.1 Collect every match with recursion`,
          level: `advanced`
        },
        {
          heading: `4.2 Numbers out of strings`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `5. The same name twice`,
      level: `advanced`,
      estimatedWords: 460,
      subtopics: [
        {
          heading: `5.1 Turn a union into an intersection`,
          level: `advanced`
        },
        {
          heading: `5.2 Union of the results in a table`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `6. Constraints, blind spots and alternatives`,
      level: `advanced`,
      estimatedWords: 464,
      subtopics: [
        {
          heading: `6.1 When brackets are enough`,
          level: `intermediate`
        },
        {
          heading: `6.2 infer or another type parameter`,
          level: `advanced`
        }
      ]
    }
  ],
  miniProjectTitle: `Typed command line for a brewery`,
  exerciseCount: 4,
  interviewCount: 4
};
