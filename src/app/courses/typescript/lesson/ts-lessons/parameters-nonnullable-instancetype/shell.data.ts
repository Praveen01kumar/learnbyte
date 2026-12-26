import { ILessonOutline } from '../../ts-lesson/ts-lesson-outline.interface';

export const lessonPart: ILessonOutline = {
  slug: `parameters-nonnullable-instancetype`,
  course: `TypeScript`,
  module: `Utility Type`,
  order: 93,
  title: `Parameters, NonNullable and InstanceType in TypeScript, with the this Helpers`,
  subtitle: `Read argument lists, strip null, name the objects a class creates, and know exactly where each of these built-in types stops helping.`,
  introduction: [
    `Parameters, NonNullable and InstanceType are three small built-in types that answer three everyday questions. What does this function accept? What is left of this type once null and undefined are gone? What kind of object does this class produce? You could write the answers by hand, and in a small project that is often the better choice. The trouble starts when the original changes and your handwritten copy does not.`,
    `The other utility types have lessons of their own. This one collects those that work on functions, on missing values and on classes, together with their relatives for the this parameter: ThisParameterType, OmitThisParameter and ThisType.`,
    `Their happy path takes one line each. The interesting part is around it: overloaded functions, optional callbacks, generic functions that turn into unknown, private constructors. You will see what comes out in each of these cases, and which one-line repair gets you back on track.`
  ],
  summary: [
    `Parameters turns a parameter list into a tuple with labels, optional elements and rest elements.`,
    `NonNullable is T & {}: it takes null and undefined off the outside of a type and leaves falsy values alone.`,
    `InstanceType names the objects of a class that you only have as a value.`,
    `ThisParameterType and OmitThisParameter read and remove a declared this. ThisType only steers the checker inside object literals.`,
    `Overloads are reduced to the last signature, and open type parameters to their constraint or unknown.`,
    `All of them are erased. Checks, binding and construction remain the job of your code.`
  ],
  metaTitle: `TypeScript Parameters, NonNullable and InstanceType`,
  metaDescription: `Use TypeScript Parameters, NonNullable and InstanceType in real code: typed wrappers, optional callbacks, class factories, OmitThisParameter and ThisType.`,
  keywords: [
    `typescript parameters`,
    `parameters utility type`,
    `nonnullable typescript`,
    `instancetype typescript`,
    `thisparametertype`,
    `omitthisparameter`,
    `thistype`,
    `noinfer`
  ],
  level: `intermediate`,
  readTime: 44,
  updated: `2026-12-26`,
  versions: `TypeScript 5.0.4 (strict) · verified on Node.js 20.20.1 · Parameters needs 3.1+, OmitThisParameter 3.3+, InstanceType of abstract classes 4.2+, NoInfer 5.4+ (mentioned only)`,
  prerequisites: [
    `Function types, optional parameters and rest parameters.`,
    `Generic functions and the typeof operator in type positions.`,
    `Classes, and the difference between a class and its instances.`,
    `strictNullChecks turned on, which strict does for you.`
  ],
  commonMistakes: [
    `Leaving out typeof in Parameters or InstanceType. Both want the type of a value.`,
    `Applying Parameters to an optional callback without removing undefined first.`,
    `Trusting the result for overloaded functions, although only the last signature is used.`,
    `Believing that NonNullable cleans arrays or nested properties. It affects the outermost type only.`,
    `Expecting any of these types to check, bind or create something at runtime.`,
    `Deriving the types of a generic function without naming the type argument, and working with unknown from there on.`,
    `Wrapping a method as if it were a function and losing this.`
  ],
  bestPractices: [
    `Export a named type for options and callbacks in your own code. Keep the derived version for code you cannot change.`,
    `For wrappers, prefer type parameters for arguments and result. Use Parameters when all you have is a function type.`,
    `Compare loosely with null in generic functions that return NonNullable, and throw an error with a useful message if nothing is left.`,
    `Use the class name as the type wherever there is one.`,
    `Attach functions with this once, keep the bound versions, and type them with OmitThisParameter.`,
    `Test your own helper types with an optional last parameter, an overload and a union.`
  ],
  faq: [
    {
      question: `Is there an argument count utility?`,
      answer: `Not as a separate type, but Parameters<F>["length"] gives it. For a function with two required parameters it is 2. An optional parameter turns it into a union such as 1 | 2, and a rest parameter makes it number.`
    },
    {
      question: `Should I use NonNullable or Exclude to remove undefined?`,
      answer: `If null and undefined should both go, NonNullable is shorter and also works well in generic code. If only undefined should go and null has a meaning in your model, use Exclude with undefined.`
    },
    {
      question: `Can I use NoInfer in an Angular 16 project?`,
      answer: `No. It came with TypeScript 5.4, and Angular 16 supports versions below 5.2. A second type parameter that extends the first one gives you the same check today.`
    }
  ],
  furtherReading: [
    {
      label: `TypeScript Handbook: Utility Types`,
      url: `https://www.typescriptlang.org/docs/handbook/utility-types.html`
    },
    {
      label: `TypeScript Handbook: this parameters`,
      url: `https://www.typescriptlang.org/docs/handbook/2/functions.html#declaring-this-in-a-function`
    },
    {
      label: `TypeScript 4.7 release notes: instantiation expressions`,
      url: `https://www.typescriptlang.org/docs/handbook/release-notes/typescript-4-7.html`
    },
    {
      label: `TypeScript 4.8 release notes: NonNullable and {}`,
      url: `https://www.typescriptlang.org/docs/handbook/release-notes/typescript-4-8.html`
    },
    {
      label: `MDN: Function.prototype.bind`,
      url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Function/bind`
    }
  ],
  related: [
    {
      label: `ConstructorParameters<Type>`,
      path: `/typescript/v1/utilityType/constructorParametersType`,
      lessonId: `constructor-parameters-type`
    },
    {
      label: `ReturnType <Type>`,
      path: `/typescript/v1/utilityType/returntype`,
      lessonId: `returntype`
    },
    {
      label: `Declaring this in a Function`,
      path: `/typescript/v1/advance/declaringThisInFunction`,
      lessonId: `declaring-this-in-function`
    },
    {
      label: `Utility Type`,
      path: `/typescript/v1/utilityType`,
      lessonId: `utility-type`
    }
  ],
  previous: {
    label: `Uncapitalize<StringType> Template Literal Type`,
    path: `/typescript/v1/utilityType/uncapitalizeType`,
    lessonId: `uncapitalize-type`
  },
  next: {
    label: `Object Oriented Programming`,
    path: `/typescript/v1/ooProgramming`,
    lessonId: `oo-programming`
  },
  topics: [
    {
      heading: `1. Parameters: the argument list as a type`,
      level: `beginner`,
      estimatedWords: 566,
      subtopics: [
        {
          heading: `1.1 Picking one argument by its position`,
          level: `beginner`
        },
        {
          heading: `1.2 Overloaded and generic functions`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `2. Wrappers that follow the wrapped function`,
      level: `intermediate`,
      estimatedWords: 578,
      subtopics: [
        {
          heading: `2.1 Parameters<F> or a type parameter for the list`,
          level: `advanced`
        },
        {
          heading: `2.2 Taking the first argument away`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `3. NonNullable: a type without null and undefined`,
      level: `beginner`,
      estimatedWords: 614,
      subtopics: [
        {
          heading: `3.1 It works on the outside only`,
          level: `intermediate`
        },
        {
          heading: `3.2 In generic functions`,
          level: `intermediate`
        },
        {
          heading: `3.3 Optional callbacks need it first`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `4. InstanceType: from the class to its objects`,
      level: `intermediate`,
      estimatedWords: 560,
      subtopics: [
        {
          heading: `4.1 A list of classes in, a list of objects out`,
          level: `advanced`
        },
        {
          heading: `4.2 Abstract, private and generic classes`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `5. The helpers for this`,
      level: `advanced`,
      estimatedWords: 640,
      subtopics: [
        {
          heading: `5.1 Finding out which functions need an object`,
          level: `advanced`
        },
        {
          heading: `5.2 Overloads and type parameters get lost`,
          level: `advanced`
        },
        {
          heading: `5.3 ThisType is a hint, not a transformation`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `6. How the definitions work, and writing your own`,
      level: `advanced`,
      estimatedWords: 581,
      subtopics: [
        {
          heading: `6.1 Unusual inputs and what comes out`,
          level: `advanced`
        },
        {
          heading: `6.2 Keeping an argument out of the inference`,
          level: `advanced`
        }
      ]
    }
  ],
  miniProjectTitle: `A workbench that runs stations`,
  exerciseCount: 4,
  interviewCount: 4
};
