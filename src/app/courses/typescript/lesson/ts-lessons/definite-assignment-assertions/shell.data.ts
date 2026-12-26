import { ILessonOutline } from '../../ts-lesson/ts-lesson-outline.interface';

export const lessonPart: ILessonOutline = {
  slug: `definite-assignment-assertions`,
  course: `TypeScript`,
  module: `Type Inference`,
  order: 61,
  title: `Definite Assignment Assertions in TypeScript: let x!: T and Class Fields With !`,
  subtitle: `Tell the compiler that a variable will have a value in time, know what you are signing, and see when a different design makes the signature unnecessary.`,
  introduction: [
    `Definite assignment assertions are the exclamation marks you see in declarations such as let session!: Session or name!: string inside a class. They look like a typo and are easily confused with the exclamation mark behind an expression. Sooner or later you copy one from a tutorial because a red line went away.`,
    `The compiler checks that nobody reads a variable before it has a value. In most code that check is right and useful. Yet there are programs in which the value does arrive in time, only along a road the compiler does not follow: a helper function, a framework, a test hook. The exclamation mark is your statement that this is such a case.`,
    `It is a promise with no proof attached. So you need to know what is being checked, when the promise is justified, what JavaScript comes out of it, and which small changes of design let you do without. All of that follows, including one trap in class hierarchies that silently deletes data.`
  ],
  summary: [
    `TypeScript checks that let variables are assigned before reads (TS2454) and that class fields are set by the end of the constructor (TS2564).`,
    `An exclamation mark after the name switches the check off for that declaration and produces no code.`,
    `It is justified when the assignment happens in a place the compiler does not follow, such as a helper, a hook or a framework.`,
    `On modern targets a class field with a mark still creates a property holding undefined, which can wipe data set by a base class. declare avoids that.`,
    `Constructor parameters, async factories, lazy getters and honest unions with undefined remove the need in most designs.`,
    `When the promise has to stay, a getter that throws turns a vague crash into a clear message.`
  ],
  metaTitle: `Definite Assignment Assertions in TypeScript (let x!)`,
  metaDescription: `Learn how definite assignment assertions work in TypeScript, when let x!: T or a class field with ! is justified, what it emits, and safer alternatives.`,
  keywords: [
    `definite assignment assertion`,
    `typescript exclamation mark after variable`,
    `strictPropertyInitialization`,
    `TS2564`,
    `TS2454 used before being assigned`,
    `class field exclamation mark`,
    `declare field typescript`,
    `uninitialized property`
  ],
  level: `intermediate`,
  readTime: 30,
  updated: `2026-12-25`,
  versions: `TypeScript 5.0.4 (strict) · verified on Node.js 20.20.1 · definite assignment assertions need 2.7+, declare fields need 3.7+`,
  prerequisites: [
    `Variables with let and const, and strict mode.`,
    `Classes with fields and constructors.`,
    `Union types with undefined, and closures.`
  ],
  commonMistakes: [
    `Writing the mark as a reflex when TS2454 or TS2564 appears, without looking for the missing branch.`,
    `Using it for values that may stay missing, where a union with undefined would be the truth.`,
    `Expecting a runtime check. A broken promise gives you undefined with a misleading type.`,
    `Declaring columns with a mark in a subclass whose base constructor has already filled them.`,
    `Reading a late field in a field initialiser or in the constructor.`,
    `Relying on an init method that callers have to remember.`,
    `Keeping the mark after the field got an initial value, which is an error of its own.`
  ],
  bestPractices: [
    `Prefer constructor parameters, initial values and returned results.`,
    `Reserve the mark for life cycles you do not control, and name the responsible hook in a comment.`,
    `Use declare for properties that a base class or library creates.`,
    `Build objects with asynchronous needs through a static async factory.`,
    `Put a throwing getter in front of a late value if a mistake would be hard to trace.`,
    `Leave strictPropertyInitialization on, and search for !: during reviews.`,
    `Check useDefineForClassFields and the target before you reason about uninitialised fields.`
  ],
  faq: [
    {
      question: `Is it bad practice to use the exclamation mark on Angular inputs?`,
      answer: `It is accepted, since Angular sets inputs after construction and strict mode leaves you few other options. In Angular 16 mark the input as required too, so that a missing binding is reported by the template compiler. For inputs that may be absent use a default value or a union with undefined.`
    },
    {
      question: `Should I turn off strictPropertyInitialization to avoid all the marks?`,
      answer: `No. A mark shows the exact fields whose value comes late. With the option off, every forgotten field in every class becomes invisible.`
    },
    {
      question: `Why does TypeScript not see that my init method assigns the field?`,
      answer: `The analysis looks at each function separately. Following calls would be expensive, and it could not be certain, because a subclass may override the method. The compiler therefore considers only what stands in the constructor itself.`
    }
  ],
  furtherReading: [
    {
      label: `TypeScript 2.7 release notes: definite assignment assertions`,
      url: `https://www.typescriptlang.org/docs/handbook/release-notes/typescript-2-7.html`
    },
    {
      label: `TypeScript Handbook: Classes, strictPropertyInitialization`,
      url: `https://www.typescriptlang.org/docs/handbook/2/classes.html`
    },
    {
      label: `TSConfig reference: strictPropertyInitialization`,
      url: `https://www.typescriptlang.org/tsconfig#strictPropertyInitialization`
    },
    {
      label: `TSConfig reference: useDefineForClassFields`,
      url: `https://www.typescriptlang.org/tsconfig#useDefineForClassFields`
    },
    {
      label: `MDN: Public class fields`,
      url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes/Public_class_fields`
    }
  ],
  related: [
    {
      label: `Non-null Assertion Operator (Postfix !) Type`,
      path: `/typescript/v1/advance/nonNullAssertion`,
      lessonId: `non-null-assertion`
    },
    {
      label: `Constructors`,
      path: `/typescript/v1/classes/constructors`,
      lessonId: `constructors`
    },
    {
      label: `Type widening and narrowing`,
      path: `/typescript/v1/typeInference/typeWideningAndNarrowing`,
      lessonId: `type-widening-and-narrowing`
    },
    {
      label: `Variables`,
      path: `/typescript/v1/tsintro/variables`,
      lessonId: `variables`
    }
  ],
  previous: {
    label: `Type widening and narrowing`,
    path: `/typescript/v1/typeInference/typeWideningAndNarrowing`,
    lessonId: `type-widening-and-narrowing`
  },
  next: {
    label: `Type Guards`,
    path: `/typescript/v1/typeGuards`,
    lessonId: `type-guards`
  },
  topics: [
    {
      heading: `1. The check that asks for a value first`,
      level: `beginner`,
      estimatedWords: 441,
      subtopics: [
        {
          heading: `1.1 A type that allows undefined is exempt`,
          level: `beginner`
        },
        {
          heading: `1.2 Paths through try and catch`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `2. The assertion on a variable`,
      level: `intermediate`,
      estimatedWords: 487,
      subtopics: [
        {
          heading: `2.1 When the promise is broken`,
          level: `intermediate`
        },
        {
          heading: `2.2 Where the mark is allowed`,
          level: `beginner`
        }
      ]
    },
    {
      heading: `3. The assertion on a class field`,
      level: `intermediate`,
      estimatedWords: 542,
      subtopics: [
        {
          heading: `3.1 Fields filled by a helper method`,
          level: `intermediate`
        },
        {
          heading: `3.2 Fields filled by a framework`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `4. What ends up in the JavaScript`,
      level: `advanced`,
      estimatedWords: 487,
      subtopics: [
        {
          heading: `4.1 A subclass field that wipes data`,
          level: `advanced`
        },
        {
          heading: `4.2 Choosing between declare and the mark`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `5. Designs that do not need a promise`,
      level: `intermediate`,
      estimatedWords: 425,
      subtopics: [
        {
          heading: `5.1 An asynchronous factory`,
          level: `intermediate`
        },
        {
          heading: `5.2 Creating the value on first use`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `6. Making an unavoidable promise safe`,
      level: `advanced`,
      estimatedWords: 442,
      subtopics: [
        {
          heading: `6.1 Set-up hooks in tests`,
          level: `intermediate`
        },
        {
          heading: `6.2 Checking a whole phase at once`,
          level: `advanced`
        }
      ]
    }
  ],
  miniProjectTitle: `Weather buoy with three kinds of late values`,
  exerciseCount: 4,
  interviewCount: 4
};
