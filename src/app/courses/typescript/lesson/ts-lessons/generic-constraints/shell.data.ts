import { ILessonOutline } from '../../ts-lesson/ts-lesson-outline.interface';

export const lessonPart: ILessonOutline = {
  slug: `generic-constraints`,
  course: `TypeScript`,
  module: `Generics`,
  order: 32,
  title: `Generic Constraints in TypeScript: From extends to Recursive Bounds`,
  subtitle: `Say precisely what a type parameter must offer, link parameters to each other, and understand the errors the checker gives you when a bound is not enough.`,
  introduction: [
    `Generic constraints in TypeScript are the small print of a type parameter. Without them T can be anything, which means your code may do almost nothing with it. With them you state a minimum: whatever T turns out to be, it has an id, it is a string, it is a key of that other object.`,
    `A good constraint makes a function more useful on both sides. The body gets to use the members it needs, and callers are told at once when they pass something that would have crashed three files away. A bad one either lets nonsense through or turns away perfectly good callers.`,
    `You start with a plain extends and work up to parameters that restrict each other and bounds that mention themselves. One stop on the way deserves special attention: the message that T "could be instantiated with a different subtype", which confuses nearly everybody once and makes complete sense afterwards.`
  ],
  summary: [
    `extends sets the minimum for a type parameter, and the caller's full type is kept.`,
    `The body is checked against the constraint, the call against the constraint with the inferred type.`,
    `K extends keyof T links a key to an object, and T[K] is the type of precisely that property.`,
    `For functions use never[] as parameter list, for tuples add an empty tuple to the constraint.`,
    `A value that meets the constraint is still not a T, because callers may choose something more specific.`,
    `Constraints can mention their own parameter, which expresses "comparable with its own kind".`
  ],
  metaTitle: `Generic Constraints in TypeScript: extends and keyof`,
  metaDescription: `Master generic constraints in TypeScript: extends, keyof links between parameters, function and constructor bounds, recursive constraints and the subtype error.`,
  keywords: [
    `generic constraints typescript`,
    `extends keyof`,
    `typescript constraint`,
    `keyof typescript generics`,
    `recursive constraint`,
    `could be instantiated with a different subtype`,
    `constrain type parameter`
  ],
  level: `intermediate`,
  readTime: 38,
  updated: `2026-12-25`,
  versions: `TypeScript 5.0.4 (strict) · verified on Node.js 20.20.1`,
  prerequisites: [
    `Generic functions and the inference of type arguments.`,
    `Structural typing: a value fits if it has the required members.`,
    `A first idea of keyof and indexed access such as T[K].`
  ],
  commonMistakes: [
    `Constraining with a big domain interface while the body reads one property.`,
    `Using a type parameter with a constraint where the plain type would do, because the parameter appears nowhere else.`,
    `Typing keys as string and then casting to get at the property.`,
    `Returning a new object that only satisfies the constraint and writing as T over the error.`,
    `Giving a parameter of type T a default value.`,
    `Taking {} for "object". Numbers and strings satisfy it as well.`,
    `Demanding unknown[] as parameter list for "any function", which refuses nearly all functions.`
  ],
  bestPractices: [
    `Start without a constraint and let the errors in the body tell you what is needed.`,
    `Name recurring constraints with small interfaces and combine them with intersections.`,
    `Capture keys in their own parameter as soon as the result depends on the key.`,
    `Describe honestly what you return, with Omit and an intersection if necessary.`,
    `Ask for a callback when a constraint would force a certain shape on the caller's data.`,
    `Test constraints from the outside too: write one call that must fail and check that it does.`,
    `Read the message about a different subtype as the description of a caller, and picture that caller.`
  ],
  faq: [
    {
      question: `Can a type parameter have more than one constraint?`,
      answer: `Only one extends clause is allowed, but it can hold an intersection such as HasPrice & HasStock. The effect is the same as several constraints.`
    },
    {
      question: `Is there a way to say what T must not be?`,
      answer: `There is no direct syntax. You can work with a conditional type that maps unwanted types to never and use it for the parameter. In most cases it is clearer to describe what you accept.`
    },
    {
      question: `What is the difference between extends in a constraint and in a conditional type?`,
      answer: `A constraint is a requirement: a type that does not fit is an error. A conditional type is a question: T extends string ? A : B yields one of two results and never an error. Both use the same assignability rules.`
    }
  ],
  furtherReading: [
    {
      label: `TypeScript Handbook: Generic Constraints`,
      url: `https://www.typescriptlang.org/docs/handbook/2/generics.html#generic-constraints`
    },
    {
      label: `TypeScript Handbook: Keyof Type Operator`,
      url: `https://www.typescriptlang.org/docs/handbook/2/keyof-types.html`
    },
    {
      label: `TypeScript Handbook: Indexed Access Types`,
      url: `https://www.typescriptlang.org/docs/handbook/2/indexed-access-types.html`
    },
    {
      label: `TypeScript 5.0: const Type Parameters`,
      url: `https://www.typescriptlang.org/docs/handbook/release-notes/typescript-5-0.html#const-type-parameters`
    }
  ],
  related: [
    {
      label: `Generics`,
      path: `/typescript/v1/generics`,
      lessonId: `generics`
    },
    {
      label: `Generic functions`,
      path: `/typescript/v1/generics/genericFunctions`,
      lessonId: `generic-functions`
    },
    {
      label: `Keyof`,
      path: `/typescript/v1/advancedTypes/keyof`,
      lessonId: `keyof`
    },
    {
      label: `Conditional types`,
      path: `/typescript/v1/advancedTypes/conditionalTypes`,
      lessonId: `conditional-types`
    }
  ],
  previous: {
    label: `Generic classes`,
    path: `/typescript/v1/generics/genericClasses`,
    lessonId: `generic-classes`
  },
  next: {
    label: `Type inference with generics`,
    path: `/typescript/v1/generics/typeInferenceWithGenerics`,
    lessonId: `type-inference-with-generics`
  },
  topics: [
    {
      heading: `1. Setting a minimum with extends`,
      level: `beginner`,
      estimatedWords: 511,
      subtopics: [
        {
          heading: `1.1 Asking for exactly what you use`,
          level: `beginner`
        },
        {
          heading: `1.2 Constraints that are not objects`,
          level: `beginner`
        }
      ]
    },
    {
      heading: `2. How calls are tested against a constraint`,
      level: `beginner`,
      estimatedWords: 512,
      subtopics: [
        {
          heading: `2.1 Several requirements at once`,
          level: `intermediate`
        },
        {
          heading: `2.2 object, {} and unknown as bounds`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `3. Linking a key to its object`,
      level: `intermediate`,
      estimatedWords: 525,
      subtopics: [
        {
          heading: `3.1 Writing through a key`,
          level: `intermediate`
        },
        {
          heading: `3.2 Only keys with a certain kind of value`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `4. Bounds for functions, lists and classes`,
      level: `intermediate`,
      estimatedWords: 500,
      subtopics: [
        {
          heading: `4.1 Asking for a tuple instead of an array`,
          level: `intermediate`
        },
        {
          heading: `4.2 Demanding a class with certain instances`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `5. When the constraint is met and T is still refused`,
      level: `advanced`,
      estimatedWords: 518,
      subtopics: [
        {
          heading: `5.1 Default values for a constrained parameter`,
          level: `advanced`
        },
        {
          heading: `5.2 Three ways to return something you built`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `6. Constraints that refer to themselves`,
      level: `advanced`,
      estimatedWords: 516,
      subtopics: [
        {
          heading: `6.1 Trees with uniform nodes`,
          level: `advanced`
        },
        {
          heading: `6.2 Refusing extra properties`,
          level: `advanced`
        }
      ]
    }
  ],
  miniProjectTitle: `A typed settings form for a museum kiosk`,
  exerciseCount: 4,
  interviewCount: 4
};
