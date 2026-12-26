import { ILessonOutline } from '../../ts-lesson/ts-lesson-outline.interface';

export const lessonPart: ILessonOutline = {
  slug: `constructor-parameters-type`,
  course: `TypeScript`,
  module: `Utility Type`,
  order: 89,
  title: `ConstructorParameters<Type> in TypeScript: Reuse the Argument List of Any Class`,
  subtitle: `Get the arguments of a constructor as a tuple type, write factories that never fall out of step, and know the classes it cannot read.`,
  introduction: [
    `A class from another file takes four constructor arguments. You write a helper that creates instances of it, and the helper needs the same four arguments. So you copy the list. Two months later someone adds a fifth, your helper still compiles because the new one is optional, and nobody can set it through the helper. ConstructorParameters in TypeScript removes the copy: it reads the argument list off the class and gives it to you as a tuple type.`,
    `The name says it well. ConstructorParameters<typeof Invoice> is a tuple with one entry for each constructor parameter, in order, including which of them are optional. When the class changes, the tuple changes.`,
    `Two things confuse people at the start. One is the word typeof, which is needed almost every time. The other is a class with overloads, where you get only one of the lists. Both are easy once you have seen why, and you will.`
  ],
  summary: [
    `ConstructorParameters<typeof X> is the argument list of X as a labelled tuple, with optional and rest elements preserved.`,
    `typeof is required because the class name alone stands for the instance.`,
    `Spread the tuple into new, or use it as the type of a rest parameter to write factories that follow the class.`,
    `For overloads you get the last signature, for generic classes unknown unless you fix the type argument first.`,
    `Abstract classes can be read since 4.2, private and protected constructors cannot.`,
    `With InstanceType it types helpers for any class, and inferring the arguments directly is often simpler still.`
  ],
  metaTitle: `TypeScript ConstructorParameters: Practical Guide`,
  metaDescription: `See how the TypeScript ConstructorParameters type extracts constructor arguments as a tuple, and use it for factories, wrappers, registries and test helpers.`,
  keywords: [
    `typescript constructorparameters`,
    `constructor parameters type`,
    `tuple types`,
    `typed factory function`,
    `instancetype`,
    `utility types`,
    `infer constructor arguments`,
    `abstract constructor`
  ],
  level: `intermediate`,
  readTime: 36,
  updated: `2026-12-25`,
  versions: `TypeScript 5.0.4 (strict) · verified on Node.js 20.20.1 · abstract classes are accepted since 4.2, instantiation expressions need 4.7+`,
  prerequisites: [
    `Classes with constructors, including parameter properties.`,
    `Tuple types such as [string, number].`,
    `Rest parameters and spread arguments in JavaScript.`
  ],
  commonMistakes: [
    `Forgetting typeof in front of the class name.`,
    `Building the argument array without an annotation, so that it is inferred as an array of a union and cannot be spread.`,
    `Expecting all overloads when only the last one is extracted.`,
    `Extracting from a generic class and not noticing that its type parameter became unknown.`,
    `Reaching into a tuple by index for a class you own instead of exporting a named options type.`,
    `Trying to read a private or protected constructor.`,
    `Replacing the tuple with any[] in a wrapper, which switches off all checks for its callers.`
  ],
  bestPractices: [
    `Use the helper where an argument list travels on: factories, queues, pools, registries.`,
    `Give the tuple an alias next to the class if more than one file needs it.`,
    `Destructure tuples early, so the code talks about names and not positions.`,
    `In functions that take a class as an argument, infer A and T directly.`,
    `Keep any inside the constraint and derive arguments and result from the class type.`,
    `Prefer an options object once a constructor has more than three parameters.`,
    `Hover over the result for overloaded and built-in classes before you depend on it.`
  ],
  faq: [
    {
      question: `What is the difference between Parameters and ConstructorParameters?`,
      answer: `Parameters reads the argument list of something you call as a function. ConstructorParameters reads that of something you call with new. Use Parameters<typeof Order.fromJson> for a static factory method and ConstructorParameters<typeof Order> for the constructor.`
    },
    {
      question: `Does it work with abstract classes?`,
      answer: `Yes, since TypeScript 4.2. You can read the parameters of an abstract class although you cannot create an instance of it. That is useful for subclasses that forward arguments to super.`
    },
    {
      question: `Can I get the parameter names as strings?`,
      answer: `No. The labels of the tuple are only for display. No type operation turns them into string literals. If you need names as data, take an options object and use keyof on it.`
    }
  ],
  furtherReading: [
    {
      label: `TypeScript Handbook: ConstructorParameters`,
      url: `https://www.typescriptlang.org/docs/handbook/utility-types.html#constructorparameterstype`
    },
    {
      label: `TypeScript Handbook: InstanceType`,
      url: `https://www.typescriptlang.org/docs/handbook/utility-types.html#instancetypetype`
    },
    {
      label: `TypeScript Handbook: Tuple Types`,
      url: `https://www.typescriptlang.org/docs/handbook/2/objects.html#tuple-types`
    },
    {
      label: `TypeScript 4.2 release notes: abstract construct signatures`,
      url: `https://www.typescriptlang.org/docs/handbook/release-notes/typescript-4-2.html#abstract-construct-signatures`
    },
    {
      label: `MDN: Spread syntax`,
      url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Spread_syntax`
    }
  ],
  related: [
    {
      label: `ReturnType <Type>`,
      path: `/typescript/v1/utilityType/returntype`,
      lessonId: `returntype`
    },
    {
      label: `Construct Signatures`,
      path: `/typescript/v1/advance/constructSignatures`,
      lessonId: `construct-signatures`
    },
    {
      label: `Tuple types`,
      path: `/typescript/v1/advancedTypes/tupleTypes`,
      lessonId: `tuple-types`
    },
    {
      label: `Constructors`,
      path: `/typescript/v1/classes/constructors`,
      lessonId: `constructors`
    }
  ],
  previous: {
    label: `Lowercase <StringType>`,
    path: `/typescript/v1/utilityType/lowercaseType`,
    lessonId: `lowercase-type`
  },
  next: {
    label: `ReturnType <Type>`,
    path: `/typescript/v1/utilityType/returntype`,
    lessonId: `returntype`
  },
  topics: [
    {
      heading: `1. From a class to a tuple of its arguments`,
      level: `beginner`,
      estimatedWords: 552,
      subtopics: [
        {
          heading: `1.1 Why typeof is needed`,
          level: `beginner`
        },
        {
          heading: `1.2 Optional and rest arguments in the constructor tuple`,
          level: `beginner`
        }
      ]
    },
    {
      heading: `2. Picking single arguments out of the tuple`,
      level: `beginner`,
      estimatedWords: 449,
      subtopics: [
        {
          heading: `2.1 Supplying some arguments in advance`,
          level: `intermediate`
        },
        {
          heading: `2.2 Naming positions for readers`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `3. Factories that follow the class`,
      level: `intermediate`,
      estimatedWords: 461,
      subtopics: [
        {
          heading: `3.1 Test builders with sensible defaults`,
          level: `intermediate`
        },
        {
          heading: `3.2 Queueing work as argument lists`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `4. Overloads, generics and built-in classes`,
      level: `intermediate`,
      estimatedWords: 505,
      subtopics: [
        {
          heading: `4.1 Built-in constructors`,
          level: `intermediate`
        },
        {
          heading: `4.2 Generic classes and instantiation expressions`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `5. Helpers that work for every class`,
      level: `advanced`,
      estimatedWords: 526,
      subtopics: [
        {
          heading: `5.1 Inferring the arguments directly`,
          level: `advanced`
        },
        {
          heading: `5.2 A registry of classes under names`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `6. How it is built and what it cannot read`,
      level: `advanced`,
      estimatedWords: 465,
      subtopics: [
        {
          heading: `6.1 Arguments and instance in one type`,
          level: `advanced`
        },
        {
          heading: `6.2 Subclasses with extra arguments`,
          level: `advanced`
        }
      ]
    }
  ],
  miniProjectTitle: `An object pool for a paintball arena`,
  exerciseCount: 4,
  interviewCount: 4
};
