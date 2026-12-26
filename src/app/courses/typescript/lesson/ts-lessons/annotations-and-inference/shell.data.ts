import { ILessonOutline } from '../../ts-lesson/ts-lesson-outline.interface';

export const lessonPart: ILessonOutline = {
  slug: `annotations-and-inference`,
  course: `TypeScript`,
  module: `Module 1: Fundamentals`,
  order: 2,
  title: `TypeScript Type Annotations and Type Inference Explained`,
  subtitle: `Learn what you have to tell the compiler, what it works out on its own, and how to decide between the two without cluttering your code.`,
  introduction: [
    `Open any TypeScript file written by someone experienced and you will notice something odd: some values carry a type written next to them and many do not. Both styles are correct. The difference comes from two mechanisms that work together. A type annotation is the colon and type you write yourself, and type inference is the compiler working the type out from the code around it. Knowing which one is doing the work at any given moment is most of what separates a beginner who fights the compiler from a developer who barely notices it.`,
    `This lesson builds that skill from the ground up. You will start with the plain syntax of annotations on variables, parameters, return types and destructured values. Then you will watch the checker infer types from initialisers, default values and return statements, and learn how to ask it what it decided. After that come the guidelines for deciding what to annotate, the way types widen and narrow, contextual typing in callbacks, and finally the sharp corners: assertions, definite assignment, generic inference and the places where inference gives up.`,
    `Every snippet in the lesson was compiled with TypeScript 5.0.4 under the strict flag and executed on Node.js 20, so the error messages you see are the ones tsc really prints. Features that arrived after 5.0 are labelled with their version and marked as course-only, because this site's Angular 16 code base cannot use them yet. The examples stay in three small worlds: a coffee shop taking orders, a shopping cart adding up totals, and a delivery service pricing its trips.`
  ],
  summary: [
    `An annotation is the type you write after a colon, and an inferred type is the one the checker computes from the code. Both are equally strict, and both disappear completely from the emitted JavaScript.`,
    `Annotate where inference has nothing to work with or where a contract matters: parameters, return types of exported functions, class fields, exported constants and empty initialisers. Let inference handle the local variables in between.`,
    `A const keeps the literal type of its initialiser and a let widens it, so a let that must hold one of a few strings needs the union written out. Object properties widen as well, unless you add as const.`,
    `The declared type limits what you may assign, while the narrowed type, produced by assignments and checks such as typeof, decides what you may do right now. satisfies checks a value against a type without replacing the type the value already has.`,
    `Contextual typing gives callback parameters, object-literal methods and literals their types from where they sit. Pull the function out of that position and you get TS7006 until you annotate it.`,
    `noImplicitAny is what makes inference failures visible. Learn its error codes: TS7006 for parameters, TS7005 and TS7034 for variables, TS7022 and TS7023 for circular inference.`,
    `Assertions (as, angle brackets, the non-null operator and the definite assignment operator) are unchecked promises. They compile away, so a wrong one fails at runtime, not in the compiler.`,
    `You can inspect inferred types with an editor hover, a never-typed probe, tsc --declaration, typeof and ReturnType. Use them instead of guessing.`
  ],
  metaTitle: `TypeScript Type Annotations and Inference Explained`,
  metaDescription: `Learn TypeScript type annotations and type inference: when to annotate, widening, contextual typing, satisfies, assertions and TS7006 fixes with examples.`,
  keywords: [
    `typescript type annotations`,
    `typescript type inference`,
    `typescript contextual typing`,
    `typescript satisfies operator`,
    `typescript noImplicitAny`,
    `typescript widening and narrowing`,
    `typescript as const`,
    `typescript type assertion`,
    `TS7006 implicitly has an any type`
  ],
  level: `beginner`,
  readTime: 70,
  updated: `2026-12-15`,
  versions: `TypeScript 5.0.4 (strict) · verified on Node.js 20.20.1 · satisfies needs 4.9+`,
  prerequisites: [
    `The previous lesson, Setup and the tsc compiler: you can create a .ts file, run tsc and read its error output.`,
    `JavaScript variables: the difference between let and const, and how scope works.`,
    `JavaScript functions, arrow functions and the array methods map, filter and reduce.`,
    `Comfort with object and array literals and with reading console.log output.`
  ],
  commonMistakes: [
    `Annotating every local variable. It repeats the initialiser, hides the annotations that matter and gives you more lines to keep in sync when the code changes.`,
    `Leaving function parameters unannotated and then silencing TS7006 with any. The error was pointing at a boundary that needed a real type.`,
    `Expecting let x = 'north' to be typed "north". Only const keeps the literal; a let widens it to string, which then fails against a union parameter.`,
    `Writing { drink: string } inside a destructuring pattern. The colon renames the property instead of typing it, and you get TS7031 and missing names.`,
    `Using an empty array or object in an object literal (items: []) and being surprised by never[]. Write the type on the variable or the property.`,
    `Extracting an arrow function out of a map or filter call and losing its context. The parameter becomes an implicit any until you annotate it.`,
    `Treating as and the non-null operator as ways to make errors go away. They change what the compiler believes and leave the data as it was.`,
    `Leaving the return type of a recursive function to inference. The checker cannot break the loop and reports TS7023.`,
    `Annotating a const with string when you meant the literal union. The annotation replaces the more precise inferred type.`,
    `Assuming an annotation checks data at runtime. A value from JSON, a form or an HTTP response can still break the declared type.`
  ],
  bestPractices: [
    `Annotate function parameters, the return types of exported functions, class fields and exported constants. Leave local variables to inference.`,
    `Keep noImplicitAny (through strict) switched on from day one. Turning it on later in a large project is a painful migration.`,
    `Add a return annotation to every recursive function and to every function whose result is part of a public API.`,
    `Use const by default so that literals stay precise, and annotate a let with a union when it must hold specific values.`,
    `Prefer satisfies over a wide annotation when you want a value checked but also want to keep its detailed type.`,
    `Prefer narrowing (typeof, ===, in, a null check) over an assertion. If you must assert, leave a comment that explains why the compiler cannot prove it.`,
    `Write the shape of a value once and derive types from it with typeof and ReturnType instead of copying the same fields into a second type.`,
    `When a type surprises you, look at it: hover in the editor, assign it to a never variable as a probe, or run tsc with the declaration flag.`,
    `Put the type on a typed handler or callback alias once and let every caller pass a bare arrow function that receives its context.`,
    `Give exported object types of significant size a name and an annotation. It keeps declaration files readable and shortens type checking.`
  ],
  faq: [
    {
      question: `Do TypeScript type annotations make my JavaScript bigger or slower?`,
      answer: `No. The compiler removes every annotation when it writes JavaScript, so the output contains exactly the code you would have written without types. Annotations affect only compile-time checking and editor help. The two exceptions you will meet later are enums and decorators, which are real language features that produce code of their own.`
    },
    {
      question: `Is it bad style to annotate every variable in TypeScript?`,
      answer: `It is not wrong, but it is noisy. Annotations on local variables usually repeat the initialiser and make the important ones, on parameters and public return types, harder to see. A common convention is to annotate function boundaries and empty initialisers and let inference handle the rest. Some teams add lint rules for both the cases they require and the cases they forbid.`
    },
    {
      question: `Why does TypeScript say a parameter "implicitly has an 'any' type"?`,
      answer: `The compiler found a parameter with no annotation, no default value and no context that could supply a type, so the only type left was any. With noImplicitAny on, which strict mode enables, that is reported as TS7006 rather than allowed silently. Add a type annotation to the parameter, or place the function where a context gives it one.`
    },
    {
      question: `What is the difference between type inference and type assertion?`,
      answer: `Inference is the compiler working out a type from the code, and the result is checked like any other type. An assertion is you telling the compiler to use a different type than the one it worked out. Inference can never be wrong about what the code allows, while an assertion can, because the compiler takes your word for it and the check disappears when the code is compiled.`
    }
  ],
  furtherReading: [
    {
      label: `TypeScript Handbook: Everyday Types (annotations)`,
      url: `https://www.typescriptlang.org/docs/handbook/2/everyday-types.html`
    },
    {
      label: `TypeScript Handbook: Type Inference`,
      url: `https://www.typescriptlang.org/docs/handbook/type-inference.html`
    },
    {
      label: `TypeScript Handbook: Narrowing`,
      url: `https://www.typescriptlang.org/docs/handbook/2/narrowing.html`
    },
    {
      label: `TypeScript Handbook: Typeof Type Operator`,
      url: `https://www.typescriptlang.org/docs/handbook/2/typeof-types.html`
    },
    {
      label: `TypeScript 4.9 release notes (the satisfies operator)`,
      url: `https://www.typescriptlang.org/docs/handbook/release-notes/typescript-4-9.html`
    },
    {
      label: `TypeScript 5.0 release notes (const type parameters)`,
      url: `https://www.typescriptlang.org/docs/handbook/release-notes/typescript-5-0.html`
    },
    {
      label: `TypeScript 5.4 release notes (NoInfer and closure narrowing)`,
      url: `https://www.typescriptlang.org/docs/handbook/release-notes/typescript-5-4.html`
    },
    {
      label: `TSConfig reference: noImplicitAny`,
      url: `https://www.typescriptlang.org/tsconfig#noImplicitAny`
    },
    {
      label: `TSConfig reference: strictPropertyInitialization`,
      url: `https://www.typescriptlang.org/tsconfig#strictPropertyInitialization`
    },
    {
      label: `MDN: const`,
      url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/const`
    },
    {
      label: `MDN: Destructuring assignment`,
      url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Destructuring_assignment`
    }
  ],
  related: [
    {
      label: `any, unknown, never and void`,
      path: `/typescript/v1/fundamentals/any-unknown-never-void`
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
    label: `Setup and the tsc compiler`,
    path: `/typescript/v1/fundamentals/setup-and-tsc`
  },
  next: {
    label: `Primitive types`,
    path: `/typescript/v1/fundamentals/primitive-types`
  },
  topics: [
    {
      heading: `1. Type annotations: saying what a name may hold`,
      level: `beginner`,
      estimatedWords: 1412,
      subtopics: [
        {
          heading: `1.1 Annotating variables, arrays and unions`,
          level: `beginner`
        },
        {
          heading: `1.2 Annotating parameters and return types`,
          level: `beginner`
        },
        {
          heading: `1.3 Annotating destructured bindings`,
          level: `beginner`
        },
        {
          heading: `1.4 Annotation, assertion and satisfies side by side`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `2. Type inference: what the compiler works out by itself`,
      level: `beginner`,
      estimatedWords: 1457,
      subtopics: [
        {
          heading: `2.1 Inference from initialisers and default parameters`,
          level: `beginner`
        },
        {
          heading: `2.2 Seeing what was inferred: hover, probes and declaration files`,
          level: `beginner`
        },
        {
          heading: `2.3 Inferred return types, unions of returns and recursion`,
          level: `intermediate`
        },
        {
          heading: `2.4 Arrays, object literals and the best common type`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `3. When to annotate and when to let TypeScript infer`,
      level: `intermediate`,
      estimatedWords: 1447,
      subtopics: [
        {
          heading: `3.1 Annotating parameters, exported constants and public return types`,
          level: `intermediate`
        },
        {
          heading: `3.2 Empty containers: [], {} and null initialisers`,
          level: `intermediate`
        },
        {
          heading: `3.3 Uninitialised let, evolving types and TS7034`,
          level: `intermediate`
        },
        {
          heading: `3.4 Over-annotation, widening by annotation and declaration emit`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `4. Widening, narrowing and literal types`,
      level: `intermediate`,
      estimatedWords: 1480,
      subtopics: [
        {
          heading: `4.1 const versus let, fresh literals and widening copies`,
          level: `intermediate`
        },
        {
          heading: `4.2 Object properties, as const and readonly results`,
          level: `intermediate`
        },
        {
          heading: `4.3 Declared type versus narrowed type, null and typeof checks`,
          level: `intermediate`
        },
        {
          heading: `4.4 satisfies versus annotation versus as const`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `5. Contextual typing: types that come from where the code sits`,
      level: `intermediate`,
      estimatedWords: 1384,
      subtopics: [
        {
          heading: `5.1 Callbacks, array methods and event-style handlers`,
          level: `intermediate`
        },
        {
          heading: `5.2 Typed targets: object-literal methods, return positions and this`,
          level: `intermediate`
        },
        {
          heading: `5.3 When the context is lost: extracted callbacks and TS7006`,
          level: `intermediate`
        },
        {
          heading: `5.4 Contextual typing of literals, unions and tuples`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `6. Advanced inference: generics, assertions and the limits of the checker`,
      level: `advanced`,
      estimatedWords: 1694,
      subtopics: [
        {
          heading: `6.1 Type assertions: as, angle brackets, double assertions and the non-null operator`,
          level: `advanced`
        },
        {
          heading: `6.2 Definite assignment assertions and strictPropertyInitialization`,
          level: `advanced`
        },
        {
          heading: `6.3 Reusing inferred types: typeof, ReturnType and const type parameters`,
          level: `advanced`
        },
        {
          heading: `6.4 Where inference gives up: circular references, TS7022 and cost`,
          level: `advanced`
        }
      ]
    }
  ],
  miniProjectTitle: `Coffee shop receipt calculator`,
  exerciseCount: 5,
  interviewCount: 5
};
