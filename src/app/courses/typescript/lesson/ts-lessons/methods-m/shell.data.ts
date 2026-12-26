import { ILessonOutline } from '../../ts-lesson/ts-lesson-outline.interface';

export const lessonPart: ILessonOutline = {
  slug: `methods-m`,
  course: `TypeScript`,
  module: `Methods`,
  order: 102,
  title: `TypeScript Methods: How Built-in Methods Are Typed and Called`,
  subtitle: `Learn to read the declarations behind every built-in method, follow types through a chain, and spot the calls the compiler lets slip.`,
  introduction: [
    `Type a dot after a value and the editor offers thirty names. Some change the value, some return a new one, some give you undefined on a bad day. TypeScript methods all come with a written description of which is which, and most developers never open it. They guess from the name, and sort() quietly reorders the array they were still using.`,
    `Where do those descriptions come from? Not from the engine. They sit in ordinary declaration files that ship with the compiler, and you can read them like any other code. Once you can, a large share of "why does this not compile" questions answer themselves in one hover.`,
    `This lesson looks at built-in methods in general: how they are declared, how a call on a plain string can work at all, how types travel through a chain, and what happens when you detach a method from its object. The lessons that follow take single methods and method families in detail.`
  ],
  summary: [
    `Built-in methods are described in declaration files, and the checker treats them like any other property.`,
    `Methods on primitives come from wrapper interfaces and never change the value.`,
    `Number and string methods are free of side effects, array methods are not all, and objects are handled by static functions.`,
    `In a chain, the type after each call decides what may follow.`,
    `Detaching a method loses this, which the compiler only reports with a declared this parameter.`,
    `Method signatures are compared more loosely than function properties, so handlers belong in the property form.`
  ],
  metaTitle: `TypeScript Methods: Signatures, Chaining and this`,
  metaDescription: `See how TypeScript types built-in methods: reading lib.d.ts signatures, calls on primitives, chaining, lost this, and why method shorthand is bivariant.`,
  keywords: [
    `typescript methods`,
    `built-in methods typescript`,
    `lib.d.ts`,
    `method chaining typescript`,
    `method shorthand vs property`,
    `strictFunctionTypes`,
    `method bivariance`,
    `typescript this callback`
  ],
  level: `intermediate`,
  readTime: 30,
  updated: `2026-12-25`,
  versions: `TypeScript 5.0.4 (strict) · verified on Node.js 20.20.1`,
  prerequisites: [
    `Functions, parameters and return types in TypeScript.`,
    `Arrays, objects and template strings.`,
    `A first look at interfaces and generics. You only need to read them here.`
  ],
  commonMistakes: [
    `Ignoring the return value of a string method and wondering why nothing changed.`,
    `Treating sort or reverse as if they returned a copy.`,
    `Testing the result of indexOf for truthiness.`,
    `Passing object.method as a callback and losing this.`,
    `Handing parseInt directly to map.`,
    `Annotating with String, Number or Boolean in uppercase.`,
    `Raising lib to silence an error although the target environment lacks the method.`
  ],
  bestPractices: [
    `Hover over a method before using it for the first time, and read the return type to the end.`,
    `Accept arrays as readonly parameters unless the function is meant to change them.`,
    `Pass callbacks as arrow functions when the function has optional parameters or uses this.`,
    `Write callback members of your own interfaces in the property form.`,
    `Break chains into named steps when a reader would need a comment.`,
    `Keep lib and target in line with the oldest runtime you support.`,
    `Return this as a type for chainable methods in classes meant for extension.`
  ],
  faq: [
    {
      question: `Where can I see all methods of a type?`,
      answer: `Type a dot after a value in your editor, or jump to the definition of any method and read the interface around it. The files are in node_modules/typescript/lib and are named after the ECMAScript versions. MDN explains the behaviour, the declaration files show the types.`
    },
    {
      question: `Is a method slower than a function?`,
      answer: `Not in a way you would notice. Finding the property is highly optimised. Choose by design: a method if the behaviour belongs to the data, a function if it combines several things.`
    },
    {
      question: `Should I extend String or Array with my own methods?`,
      answer: `Not in shared code. A global change affects every file and every dependency, and a future ECMAScript version may add a method of the same name. Write a function that takes the value as its first argument.`
    }
  ],
  furtherReading: [
    {
      label: `TypeScript Handbook: More on Functions`,
      url: `https://www.typescriptlang.org/docs/handbook/2/functions.html`
    },
    {
      label: `TSConfig reference: strictFunctionTypes`,
      url: `https://www.typescriptlang.org/tsconfig#strictFunctionTypes`
    },
    {
      label: `TSConfig reference: lib`,
      url: `https://www.typescriptlang.org/tsconfig#lib`
    },
    {
      label: `MDN: JavaScript standard built-in objects`,
      url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects`
    },
    {
      label: `MDN: this`,
      url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/this`
    }
  ],
  related: [
    {
      label: `Array Methods`,
      path: `/typescript/v1/methodsM/arrayMethods`,
      lessonId: `array-methods`
    },
    {
      label: `String Methods`,
      path: `/typescript/v1/methodsM/stringMethods`,
      lessonId: `string-methods`
    },
    {
      label: `Object Methods`,
      path: `/typescript/v1/methodsM/objectMethods`,
      lessonId: `object-methods`
    },
    {
      label: `Declaring this in a Function`,
      path: `/typescript/v1/advance/declaringThisInFunction`,
      lessonId: `declaring-this-in-function`
    }
  ],
  previous: {
    label: `Composition`,
    path: `/typescript/v1/ooProgramming/composition`,
    lessonId: `composition`
  },
  next: {
    label: `Number valueOf() Method`,
    path: `/typescript/v1/methodsM/valueOfMethod`,
    lessonId: `value-of-method`
  },
  topics: [
    {
      heading: `1. What TypeScript knows about a method`,
      level: `beginner`,
      estimatedWords: 528,
      subtopics: [
        {
          heading: `1.1 Reading a signature from left to right`,
          level: `beginner`
        },
        {
          heading: `1.2 The lib setting decides which methods exist`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `2. Calling methods on primitive values`,
      level: `beginner`,
      estimatedWords: 465,
      subtopics: [
        {
          heading: `2.1 string and String are different types`,
          level: `beginner`
        },
        {
          heading: `2.2 Values without methods`,
          level: `beginner`
        }
      ]
    },
    {
      heading: `3. The four method families`,
      level: `intermediate`,
      estimatedWords: 509,
      subtopics: [
        {
          heading: `3.1 Methods that change the receiver`,
          level: `intermediate`
        },
        {
          heading: `3.2 How a method says "not found"`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `4. Chaining: types flow from call to call`,
      level: `intermediate`,
      estimatedWords: 452,
      subtopics: [
        {
          heading: `4.1 Calls that end a chain`,
          level: `beginner`
        },
        {
          heading: `4.2 Building chainable methods with this`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `5. Detached methods and the lost this`,
      level: `intermediate`,
      estimatedWords: 465,
      subtopics: [
        {
          heading: `5.1 Declaring what this must be`,
          level: `intermediate`
        },
        {
          heading: `5.2 Built-in methods as callbacks`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `6. Method shorthand and function properties`,
      level: `advanced`,
      estimatedWords: 500,
      subtopics: [
        {
          heading: `6.1 Why arrays rely on the loose rule`,
          level: `advanced`
        },
        {
          heading: `6.2 Adding a method to a built-in type`,
          level: `advanced`
        }
      ]
    }
  ],
  miniProjectTitle: `Radio schedule parser`,
  exerciseCount: 4,
  interviewCount: 4
};
