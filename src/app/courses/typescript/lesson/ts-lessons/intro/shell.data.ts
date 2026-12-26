import { ILessonOutline } from '../../ts-lesson/ts-lesson-outline.interface';

export const lessonPart: ILessonOutline = {
  slug: `intro`,
  course: `TypeScript`,
  module: `Basics of TypeScript`,
  order: 9,
  title: `Introduction to TypeScript: What It Is, How It Works and Why Teams Use It`,
  subtitle: `See what TypeScript adds to JavaScript, what disappears when it compiles, and how to read your first compiler errors without panic.`,
  introduction: [
    `This TypeScript introduction starts from a bug you have probably shipped. A function expects a number, a form hands it a string, and "20" + 5 quietly becomes "205" on somebody's invoice. JavaScript ran the code exactly as written. Nobody told you the two halves of your program disagreed about what the value was.`,
    `TypeScript is JavaScript plus a way to write those expectations down, and a compiler that reads them before the code runs. You keep the language, the libraries and the runtime you already know. What changes is when you hear about mistakes: while typing, not after a customer calls.`,
    `By the end you will know what the compiler does with your file, which parts of it survive into the JavaScript, how TypeScript decides that two types match, and where it stops protecting you. That last part matters more than most beginners expect.`
  ],
  summary: [
    `TypeScript is JavaScript with type descriptions and a compiler that looks for contradictions before the code runs.`,
    `Checking and emitting are separate jobs, so tsc can report errors and still write JavaScript.`,
    `Types are erased, which makes them free at runtime and invisible at runtime.`,
    `Compatibility depends on shape. Names of types do not matter, and object literals get one extra check for unknown properties.`,
    `strict belongs in every new project, with any kept as a last resort and unknown as the honest alternative.`,
    `Assertions, outside data and unchecked array reads are the gaps, so put runtime checks at the edges.`
  ],
  metaTitle: `TypeScript Introduction for Beginners: How It Works`,
  metaDescription: `New to TypeScript? Learn what it adds to JavaScript, how the compiler checks and erases types, how structural typing works, and where its limits are.`,
  keywords: [
    `typescript introduction`,
    `what is typescript`,
    `typescript for beginners`,
    `typescript vs javascript`,
    `type erasure`,
    `structural typing`,
    `typescript compiler`,
    `gradual typing`
  ],
  level: `beginner`,
  readTime: 27,
  updated: `2026-12-25`,
  versions: `TypeScript 5.0.4 (strict) · verified on Node.js 20.20.1`,
  prerequisites: [
    `JavaScript basics: variables, functions, objects and arrays.`,
    `Knowing how to run a file with node from a terminal.`,
    `No earlier experience with a typed language is needed.`
  ],
  commonMistakes: [
    `Expecting an annotation to convert or validate a value. It only describes what you claim.`,
    `Using instanceof or typeof with an interface name. Interfaces are gone at runtime.`,
    `Silencing errors with any or as, which moves the failure from your editor to production.`,
    `Starting a project without strict and collecting hidden null bugs from the first day.`,
    `Trusting JSON because the variable that receives it has a nice type.`,
    `Annotating every local variable. It adds noise and sometimes hides a more precise inferred type.`,
    `Reading only the first line of a long compiler error. The indented lines below it usually name the exact property that does not fit.`
  ],
  bestPractices: [
    `Turn on strict in every new project and leave it on.`,
    `Annotate function parameters and exported return types, and let inference handle the rest.`,
    `Validate external data once, at the point where it enters, and pass typed values inward.`,
    `Prefer unknown over any whenever you truly do not know what you have.`,
    `Run tsc --noEmit in CI, because some build tools strip types without checking them.`,
    `Read the error code. Searching for TS2345 gets you further than searching for the full sentence.`,
    `Convert existing JavaScript in small steps, starting with the modules most files import.`
  ],
  faq: [
    {
      question: `Do I need to know JavaScript before learning TypeScript?`,
      answer: `Yes, at least the basics. TypeScript changes nothing about how the code behaves when it runs, so questions about closures, promises or the this keyword are JavaScript questions. You can learn both side by side as long as you know which layer a given problem belongs to.`
    },
    {
      question: `Does TypeScript make my application slower?`,
      answer: `No. Types are removed at compile time and the output is ordinary JavaScript. What you pay for is a build step, and on very large projects the time the checker needs.`
    },
    {
      question: `Can I use JavaScript libraries from npm in TypeScript?`,
      answer: `Yes. Many packages include type declarations, and for a large number of the others the community publishes them under the @types scope, for example @types/express. Without either, you can still use the package, but you have to describe it yourself or accept untyped values.`
    }
  ],
  furtherReading: [
    {
      label: `TypeScript for the New Programmer`,
      url: `https://www.typescriptlang.org/docs/handbook/typescript-from-scratch.html`
    },
    {
      label: `TypeScript for JavaScript Programmers`,
      url: `https://www.typescriptlang.org/docs/handbook/typescript-in-5-minutes.html`
    },
    {
      label: `TypeScript Handbook: The Basics`,
      url: `https://www.typescriptlang.org/docs/handbook/2/basic-types.html`
    },
    {
      label: `TypeScript Handbook: Type Compatibility`,
      url: `https://www.typescriptlang.org/docs/handbook/type-compatibility.html`
    },
    {
      label: `TSConfig reference: strict`,
      url: `https://www.typescriptlang.org/tsconfig#strict`
    }
  ],
  related: [
    {
      label: `Setup and the tsc compiler`,
      path: `/typescript/v1/fundamentals/setup-and-tsc`,
      lessonId: `setup-and-tsc`
    },
    {
      label: `Type annotations and inference`,
      path: `/typescript/v1/fundamentals/annotations-and-inference`,
      lessonId: `annotations-and-inference`
    },
    {
      label: `Type Guards`,
      path: `/typescript/v1/typeGuards`,
      lessonId: `type-guards`
    }
  ],
  previous: {
    label: `Optional and readonly properties`,
    path: `/typescript/v1/fundamentals/optional-and-readonly`,
    lessonId: `optional-and-readonly`
  },
  next: {
    label: `Variables`,
    path: `/typescript/v1/tsintro/variables`,
    lessonId: `variables`
  },
  topics: [
    {
      heading: `1. What TypeScript adds to JavaScript`,
      level: `beginner`,
      estimatedWords: 637,
      subtopics: [
        {
          heading: `1.1 Annotations and the types TypeScript works out alone`,
          level: `beginner`
        },
        {
          heading: `1.2 Editor help you get for free`,
          level: `beginner`
        }
      ]
    },
    {
      heading: `2. What the compiler does with your file`,
      level: `beginner`,
      estimatedWords: 515,
      subtopics: [
        {
          heading: `2.1 Interfaces cannot be checked at runtime`,
          level: `beginner`
        },
        {
          heading: `2.2 Same source, older target`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `3. Structural typing: shape decides`,
      level: `beginner`,
      estimatedWords: 503,
      subtopics: [
        {
          heading: `3.1 The extra check on object literals`,
          level: `beginner`
        },
        {
          heading: `3.2 When equal shapes are a problem`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `4. Strictness and gradual adoption`,
      level: `intermediate`,
      estimatedWords: 466,
      subtopics: [
        {
          heading: `4.1 any switches the checker off`,
          level: `beginner`
        },
        {
          heading: `4.2 Checking JavaScript before converting it`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `5. Where TypeScript stops protecting you`,
      level: `advanced`,
      estimatedWords: 495,
      subtopics: [
        {
          heading: `5.1 Reading past the end of an array`,
          level: `intermediate`
        },
        {
          heading: `5.2 Assertions can lie, checks cannot`,
          level: `advanced`
        }
      ]
    }
  ],
  miniProjectTitle: `Library checkout desk`,
  exerciseCount: 3,
  interviewCount: 3
};
