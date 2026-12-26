import { ILessonOutline } from '../../ts-lesson/ts-lesson-outline.interface';

export const lessonPart: ILessonOutline = {
  slug: `primitive-types`,
  course: `TypeScript`,
  module: `Module 1: Fundamentals`,
  order: 3,
  title: `TypeScript Primitive Types: string, number, boolean, bigint, symbol, null and undefined`,
  subtitle: `Learn what each primitive type really holds at runtime, which mistakes the compiler catches for you, and which ones it can only catch if you ask it nicely.`,
  introduction: [
    `Every value that reaches your program from a sign-up form, a payment payload or a database row is one of a handful of primitives, and the TypeScript primitive types are the first thing the checker uses to decide whether a line of code makes sense. Get them wrong and you end up with a wallet balance of "1050" that is really text, a ticket count that quietly became NaN, or a library card holder that crashes the page because it was null. This lesson takes string, boolean, number, bigint, symbol, null and undefined one at a time and shows what each one does at runtime, not just what the editor tooltip says.`,
    `We spend real time on the places where the type system and the runtime disagree: the capital-letter wrapper types, UTF-16 string lengths, floating-point money, bigint that refuses to serialize, and the difference between a missing value and a deliberately empty one. Along the way you will meet the exact error codes people search for, such as TS2322, TS2365, TS2737, TS18047 and TS2454, plus the compiler flags that change what a primitive means, strictNullChecks above all.`,
    `The examples come from a username and password rules checker, an event ticket desk, a bank wallet and a digital library card. Every snippet was compiled with TypeScript 5.0.4 under strict mode and run on Node.js 20; features from newer compilers are tagged with the version that introduced them. Topics rise from beginner to advanced, and the last one shows how to make a plain string behave like a distinct type that cannot be mixed up with another string.`
  ],
  summary: [
    `string, number, boolean, bigint, symbol, null and undefined are written in lowercase. The capitalised String, Number, Boolean, BigInt and Symbol describe wrapper objects and almost never belong in an annotation.`,
    `Strings are immutable sequences of UTF-16 code units, so length counts code units, not what a person sees on screen. Slice, normalize and spread before you trust a number.`,
    `number is an IEEE-754 double with no separate integer type. Keep money in whole cents, check results with Number.isNaN and Number.isSafeInteger, and remember that toFixed returns a string.`,
    `bigint needs a target of ES2020 or later, never mixes with number in arithmetic (TS2365), and throws at runtime inside JSON.stringify. symbol values are unique, which makes them safe property keys and the basis of unique symbol brands.`,
    `With strictNullChecks on, null and undefined are their own types. Model absence with T | null or T | undefined, read it with ?. and ??, and use the non-null assertion only when you can prove the value exists.`,
    `Literal types and unions of literals describe a closed set of allowed values. A const keeps the literal, a let widens it, and an exhaustive switch with a never check tells you when a new member is not handled.`,
    `Types vanish at runtime. A branded string or number only stops mixing at compile time, so validate at every boundary where data enters your program and brand the value only after the check passes.`,
    `Reach for the typeof operator for runtime checks on primitives, and let the compiler narrow the union for you. It understands string, number, boolean, bigint, symbol, undefined, object and function.`
  ],
  metaTitle: `TypeScript Primitive Types: string, number, bigint, null`,
  metaDescription: `Learn every TypeScript primitive type: string, number, boolean, bigint, symbol, null and undefined, with literal types, branded values and strict-mode errors.`,
  keywords: [
    `typescript primitive types`,
    `typescript string vs String`,
    `typescript number type`,
    `typescript bigint`,
    `typescript symbol`,
    `typescript null vs undefined`,
    `strictNullChecks`,
    `typescript literal types`,
    `branded types`
  ],
  level: `beginner`,
  readTime: 48,
  updated: `2026-12-15`,
  versions: `TypeScript 5.0.4 (strict) · verified on Node.js 20.20.1`,
  prerequisites: [
    `Annotations and inference: you can put a colon and a type after a variable and you know what the compiler infers when you do not.`,
    `JavaScript data types: you have seen typeof, truthy and falsy values, and the difference between a primitive and an object.`,
    `Node.js 20 and the repository compiler (TypeScript 5.0.4) if you want to run the snippets yourself with tsc followed by node.`
  ],
  commonMistakes: [
    `Annotating with String, Number or Boolean (capital letters) because it looks more official. The checker then refuses to pass those values to functions that ask for string, number or boolean.`,
    `Writing new Boolean(false) or new String("") and then using it in an if. An object is always truthy, so the branch runs when the primitive would not.`,
    `Checking balance === NaN. NaN is not equal to anything, itself included, so the test is always false. Use Number.isNaN.`,
    `Storing money as 0.1 plus 0.2 style decimals and formatting with toFixed, which returns a string and still hides the rounding error. Store integer cents and format only for display.`,
    `Writing 10n + 5 and expecting it to work. bigint and number do not mix without an explicit conversion, and compiling for a target below ES2020 rejects bigint literals outright.`,
    `Using || for defaults when 0, an empty string or false are legitimate values. The nullish operator ?? only replaces null and undefined.`,
    `Sprinkling the non-null assertion (!) to silence TS18047 or TS2532. The assertion is erased at runtime, so the crash you silenced happens in production instead.`,
    `Declaring a let with a literal initializer and then expecting the literal type. let tier = "gold" is a plain string; use const or as const when you need the exact literal.`,
    `Trusting a branded or typed value that came from JSON.parse, an input element or a query string. The brand is erased at emit time, so the check has to be real code.`,
    `Reading a property of a value that may be null or undefined and ignoring the TS18047 or TS18048 error with a cast. Narrow the value, or handle the missing case, instead of suppressing the message.`
  ],
  bestPractices: [
    `Always use lowercase primitive types in annotations, and let the compiler infer the type of a variable when the initializer already makes it obvious.`,
    `Keep strict (and therefore strictNullChecks) on from day one. Turning it on later means fixing hundreds of errors at once.`,
    `Represent money as an integer number of the smallest unit, and convert to a display string at the edge with Intl.NumberFormat.`,
    `Prefer === and !== everywhere. The single legitimate use of == is the x == null check that covers both null and undefined, and you should leave a comment saying so.`,
    `Use ?? for defaults and ?. for optional reads. Reserve || for cases where every falsy value really should be replaced.`,
    `Model a closed set of values as a union of string literals (or an as const object) instead of a bare string, and add a never check in a default branch.`,
    `Parse text with Number(), then test with Number.isNaN or Number.isSafeInteger. Do not rely on parseInt without a radix, and do not use isNaN on values that may not be numbers.`,
    `Brand identifiers (account ids, card numbers) so two strings or two numbers cannot be swapped by accident, and create brands only in one validating function.`,
    `Convert bigint to string before it crosses JSON, and convert it back with BigInt() on the other side. Agree on this in your API contract.`,
    `Write the compiler flags and target next to the example when a behaviour depends on them, because the same line can be legal or illegal depending on target and strictNullChecks.`
  ],
  faq: [
    {
      question: `Does TypeScript have an int type?`,
      answer: `No. There is a single number type for every integer and fractional value, backed by a 64-bit double. Writing int in an annotation gives error TS2304, Cannot find name 'int'. If you need whole numbers, validate with Number.isInteger or Number.isSafeInteger at runtime, and consider a branded type such as a Cents brand so a validated integer cannot be confused with an arbitrary number. For values beyond 2 to the power 53, use bigint.`
    },
    {
      question: `Why does typeof null return "object"?`,
      answer: `It is a historical mistake in the first implementation of JavaScript that was never corrected, because fixing it would have broken existing websites. null is a primitive, not an object. Check for it with value === null, and when you need to know that something is a real object, test that it is not null as well, because typeof value === "object" is true for null. TypeScript follows the same rule and narrows null into the default branch of a typeof switch.`
    },
    {
      question: `Should I use a union of string literals or an enum?`,
      answer: `For most application code a union of string literals, or an as const object when you also need the list of values at runtime, is simpler. It has no emitted code, prints as plain text in logs and JSON, and works with narrowing and exhaustive checks. A TypeScript enum emits a runtime object, which helps when you need reverse mapping from number to name, but it adds code and sometimes surprises people with numeric enums accepting any number. Both are valid; pick one style for the project.`
    },
    {
      question: `Why do I get TS2737 when I write 10n?`,
      answer: `BigInt literals need a runtime that can parse the n suffix, so TypeScript refuses to compile them when the target is below ES2020 and reports TS2737, BigInt literals are not available when targeting lower than ES2020. Set target to ES2020 or newer in tsconfig.json, which is what most Node and modern-browser projects should do anyway. If you are truly stuck on an older target, create values with the BigInt() function and add ES2020 to the lib option, but treat that as a workaround.`
    }
  ],
  furtherReading: [
    {
      label: `TypeScript Handbook: Everyday Types`,
      url: `https://www.typescriptlang.org/docs/handbook/2/everyday-types.html`
    },
    {
      label: `TypeScript Handbook: Narrowing`,
      url: `https://www.typescriptlang.org/docs/handbook/2/narrowing.html`
    },
    {
      label: `TypeScript Handbook: Template Literal Types`,
      url: `https://www.typescriptlang.org/docs/handbook/2/template-literal-types.html`
    },
    {
      label: `TypeScript Handbook: Symbols`,
      url: `https://www.typescriptlang.org/docs/handbook/symbols.html`
    },
    {
      label: `TSConfig reference: strictNullChecks`,
      url: `https://www.typescriptlang.org/tsconfig#strictNullChecks`
    },
    {
      label: `TypeScript 3.2 release notes (bigint)`,
      url: `https://www.typescriptlang.org/docs/handbook/release-notes/typescript-3-2.html`
    },
    {
      label: `MDN: JavaScript data types and data structures`,
      url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Data_structures`
    },
    {
      label: `MDN: BigInt`,
      url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/BigInt`
    },
    {
      label: `MDN: Intl.NumberFormat`,
      url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/NumberFormat`
    },
    {
      label: `ECMAScript specification: language types`,
      url: `https://tc39.es/ecma262/#sec-ecmascript-language-types`
    }
  ],
  related: [
    {
      label: `Type annotations and type inference`,
      path: `/typescript/v1/fundamentals/annotations-and-inference`
    },
    {
      label: `any, unknown, never and void`,
      path: `/typescript/v1/fundamentals/any-unknown-never-void`
    },
    {
      label: `Optional and readonly properties`,
      path: `/typescript/v1/fundamentals/optional-and-readonly`
    },
    {
      label: `Object types`,
      path: `/typescript/v1/fundamentals/object-types`
    }
  ],
  previous: {
    label: `Type annotations and type inference`,
    path: `/typescript/v1/fundamentals/annotations-and-inference`
  },
  next: {
    label: `Arrays and tuples`,
    path: `/typescript/v1/fundamentals/arrays-and-tuples`
  },
  topics: [
    {
      heading: `1. string and boolean: text, truth values and the wrapper-object trap`,
      level: `beginner`,
      estimatedWords: 1478,
      subtopics: [
        {
          heading: `1.1 Quotes, escape sequences and multi-line text`,
          level: `beginner`
        },
        {
          heading: `1.2 Template literals and what the compiler emits per target`,
          level: `beginner`
        },
        {
          heading: `1.3 length, UTF-16 code units and why strings are immutable`,
          level: `intermediate`
        },
        {
          heading: `1.4 boolean, truthiness and accidental coercion`,
          level: `beginner`
        }
      ]
    },
    {
      heading: `2. number: one type for every whole number and every decimal`,
      level: `beginner`,
      estimatedWords: 1561,
      subtopics: [
        {
          heading: `2.1 Decimal, hexadecimal, octal, binary and exponent literals`,
          level: `beginner`
        },
        {
          heading: `2.2 Numeric separators and what each target emits`,
          level: `intermediate`
        },
        {
          heading: `2.3 NaN, Infinity and turning text into numbers safely`,
          level: `intermediate`
        },
        {
          heading: `2.4 Floating-point error, money in cents and formatting for display`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `3. bigint and symbol: the two newer primitives`,
      level: `intermediate`,
      estimatedWords: 1593,
      subtopics: [
        {
          heading: `3.1 bigint literals, the ES2020 target and the BigInt() function`,
          level: `intermediate`
        },
        {
          heading: `3.2 bigint versus BigInt, and why JSON.stringify throws`,
          level: `intermediate`
        },
        {
          heading: `3.3 Symbols: values that are only equal to themselves`,
          level: `intermediate`
        },
        {
          heading: `3.4 unique symbol and the well-known symbols`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `4. null and undefined: describing a value that is not there`,
      level: `intermediate`,
      estimatedWords: 1690,
      subtopics: [
        {
          heading: `4.1 Where undefined comes from, and what null is for`,
          level: `beginner`
        },
        {
          heading: `4.2 strictNullChecks on and off`,
          level: `intermediate`
        },
        {
          heading: `4.3 Optional chaining, nullish coalescing and the || trap`,
          level: `intermediate`
        },
        {
          heading: `4.4 Narrowing, the non-null assertion and definite assignment`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `5. Literal types and unions of primitives: closed sets of allowed values`,
      level: `intermediate`,
      estimatedWords: 1699,
      subtopics: [
        {
          heading: `5.1 String, number and boolean literal types, and widening`,
          level: `beginner`
        },
        {
          heading: `5.2 Unions as lightweight enums, as const objects and template literal types`,
          level: `intermediate`
        },
        {
          heading: `5.3 typeof narrowing across every primitive`,
          level: `intermediate`
        },
        {
          heading: `5.4 Object, object, {} and auto-boxing at runtime`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `6. Advanced primitive patterns: brands, boundaries and what survives emit`,
      level: `advanced`,
      estimatedWords: 1672,
      subtopics: [
        {
          heading: `6.1 Branded strings and numbers with constructor helpers`,
          level: `advanced`
        },
        {
          heading: `6.2 unique symbol brands for nominal typing`,
          level: `advanced`
        },
        {
          heading: `6.3 Validating at the boundary, where types stop helping`,
          level: `advanced`
        },
        {
          heading: `6.4 Safe integers, bigint on the wire, String.raw and locale-aware output`,
          level: `advanced`
        }
      ]
    }
  ],
  miniProjectTitle: `Mini-project: a typed bank wallet with a printed statement`,
  exerciseCount: 5,
  interviewCount: 5
};
