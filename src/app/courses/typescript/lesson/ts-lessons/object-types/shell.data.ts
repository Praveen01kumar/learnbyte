import { ILessonOutline } from '../../ts-lesson/ts-lesson-outline.interface';

export const lessonPart: ILessonOutline = {
  slug: `object-types`,
  course: `TypeScript`,
  module: `Module 1: Fundamentals`,
  order: 7,
  title: `TypeScript Object Types: Shapes, Interfaces, Type Aliases and Index Signatures`,
  subtitle: `Describe what an object looks like, name that shape, and let the compiler catch the typo, the missing field and the extra property before your users do.`,
  introduction: [
    `Almost everything you pass around in a real program is an object: a user profile, a hotel booking, a row from an API. JavaScript lets you add, drop and misspell properties on any of them without a word of protest, and that is where a surprising number of production bugs come from. TypeScript object types let you write down the shape you expect, once, and every read, write and function call is then checked against it.`,
    `This lesson goes from the first inline annotation to the features you find inside library typings. You will name shapes with type aliases and interfaces and learn how to choose between them. You will see why the compiler rejects some object literals that look fine, and why it accepts others that look wrong. After that come dictionaries (index signatures, Record, Map), ways to combine and reshape types, and a final advanced topic on branding, satisfies, call signatures and recursive data. Every snippet was compiled with TypeScript 5.0.4 under strict and run on Node.js 20, and the error messages are copied from the compiler.`,
    `Two things are left for the next lesson, so we only touch them in passing: optional properties written with a question mark, and readonly. Keep going to the end of this one first, because the checks you meet here are what make those two modifiers meaningful.`
  ],
  summary: [
    `An object type lists property names and their types. It is checked structurally: anything with the required members, in any order, fits, and nothing about the type survives into the emitted JavaScript.`,
    `Reading or writing a property the type does not declare is an error (TS2339, or TS2551 with a spelling hint), and deleting a required property is refused with TS2790.`,
    `Use interface for named object shapes and type for unions, tuples and mapped types. Both vanish at runtime, and both are far easier to read in error messages than repeated inline shapes.`,
    `Excess property checking applies only to fresh object literals. A variable of the same value passes, and extra properties stay on the object at runtime, so never rely on a type to hide data.`,
    `Weak types, where every property is optional, require at least one property in common with the source (TS2559). That rule catches wrong-keys configuration objects.`,
    `Index signatures and Record describe dictionaries. Turn on noUncheckedIndexedAccess so a lookup is typed as possibly undefined, and prefer Map or Object.hasOwn when keys come from users.`,
    `extends reports conflicts at the declaration (TS2430), while & turns conflicting properties into never. Unions only expose shared properties until you narrow with a discriminant or the in operator.`,
    `Advanced tools: brands for nominal-style ids, satisfies (4.9) to validate without widening, call and construct signatures, declaration merging with declare global, recursive shapes, and type guards that validate untrusted data.`
  ],
  metaTitle: `TypeScript Object Types, Interfaces and Index Signatures`,
  metaDescription: `Learn TypeScript object types: inline shapes, interface vs type, excess property checks, index signatures, Record, satisfies and branded types, all verified.`,
  keywords: [
    `typescript object types`,
    `typescript interface vs type`,
    `typescript index signature`,
    `excess property check`,
    `typescript record`,
    `typescript satisfies`,
    `typescript structural typing`,
    `typescript weak type detection`,
    `typescript branded types`
  ],
  level: `beginner`,
  readTime: 55,
  updated: `2026-12-15`,
  versions: `TypeScript 5.0.4 (strict) · verified on Node.js 20.20.1 · satisfies needs 4.9+`,
  prerequisites: [
    `Annotations and inference (the lesson on how tsc infers types for variables and literals).`,
    `Typing functions, including parameter and return annotations.`,
    `Arrays and tuples, because several examples loop over arrays of objects.`,
    `Basic JavaScript objects, property access, spread and destructuring.`
  ],
  commonMistakes: [
    `Writing a type name where a value is expected (new Movie(), const m = Movie) and getting TS2693, because interfaces and aliases do not exist at runtime.`,
    `Silencing excess property errors with an intermediate variable or an as assertion instead of fixing the misspelled name, which turns the typo check off for exactly the code you wrote by hand.`,
    `Believing that annotating a value with a smaller type removes the extra properties. The object keeps them, and JSON.stringify sends them to the client.`,
    `Using an index signature or plain object for user-supplied keys and then reading toString, constructor or __proto__ by accident. A Map or a null-prototype object is the safer container.`,
    `Reading dictionary values without noUncheckedIndexedAccess and doing arithmetic on a value that is really undefined.`,
    `Calling Object.keys(obj) and indexing obj with the strings it returns. The result is string[], so noImplicitAny complains with TS7053 unless you cast to the key union deliberately.`,
    `Using & to merge shapes with conflicting property types, which silently produces never, instead of extending or reshaping the type.`,
    `Spreading an object to copy it and then mutating a nested property, forgetting that the nested object is shared with the original.`,
    `Using as to "validate" JSON.parse output or to create branded values everywhere, which only relabels the data and checks nothing.`,
    `Choosing between interface and type per file based on mood. Inconsistent choices make readers search for a meaning that is not there.`
  ],
  bestPractices: [
    `Name every object shape that appears in more than one place. Use interface for the domain objects and type for unions, tuples and mapped types, and write the rule down for your team.`,
    `Let inference work for local constants and annotate the shapes at boundaries: function parameters, return types and exported values.`,
    `Fix an excess property error by correcting the name or the type. Use a variable only for data that really arrived from outside your code.`,
    `Prefer Pick, Omit and small purpose-built interfaces over giant types, so each function declares only what it reads.`,
    `Keep noUncheckedIndexedAccess on for any project that uses dictionaries and arrays of lookups, and check the result of every lookup.`,
    `Use Map for runtime dictionaries with arbitrary string keys, and Object.hasOwn when you must test a plain object.`,
    `Prefer extends for public hierarchies of object types, and use & for ad-hoc combinations of types you do not own.`,
    `Use satisfies for config objects and lookup tables where you want validation without losing the literal types, and keep your own TypeScript target at 4.9 or newer.`,
    `Validate data at the boundary with a type guard or a schema library, then trust the type everywhere inside. Never assert your way across the boundary.`,
    `Build explicit public copies of objects before sending them to clients; a narrower type is not a filter.`
  ],
  faq: [
    {
      question: `Why do I get "Property does not exist on type" for a property I can see in the data?`,
      answer: `The compiler checks property access against the declared or inferred type, not against the data. If the type does not list the property, you get TS2339, even if the runtime object has it. Add the property to the type, or if the data really is open-ended, use an index signature or a Record. A misspelling usually produces TS2551 with a "Did you mean" suggestion, so read the message to the end.`
    },
    {
      question: `Is Record<string, number> the same as { [key: string]: number }?`,
      answer: `Yes. For a string key type the Record helper expands to exactly that index signature. The practical difference is readability, plus Record can take a union of literal keys, which gives you one required property per member instead of an open dictionary. With a literal union, the compiler tells you when a key is missing.`
    },
    {
      question: `How do I get the keys of an object as a union type?`,
      answer: `Use keyof on an object type, or keyof typeof on a value. For a constant such as const rates = { single: 79, double: 112 }, the type keyof typeof rates is "single" | "double". Derive the union instead of retyping it so the key list never goes out of sync with the data.`
    },
    {
      question: `Does TypeScript check object types at runtime?`,
      answer: `No. Types are erased when the code is compiled, and the emitted JavaScript contains no checks. If data comes from a network, a file or storage, you must validate it yourself with a type guard or a schema library, because the compiler cannot see what actually arrives.`
    }
  ],
  furtherReading: [
    {
      label: `TypeScript Handbook: Object Types`,
      url: `https://www.typescriptlang.org/docs/handbook/2/objects.html`
    },
    {
      label: `TypeScript Handbook: Everyday Types (type aliases and interfaces)`,
      url: `https://www.typescriptlang.org/docs/handbook/2/everyday-types.html`
    },
    {
      label: `TypeScript Handbook: Declaration Merging`,
      url: `https://www.typescriptlang.org/docs/handbook/declaration-merging.html`
    },
    {
      label: `TypeScript Handbook: Utility Types (Pick, Omit, Partial, Record)`,
      url: `https://www.typescriptlang.org/docs/handbook/utility-types.html`
    },
    {
      label: `TypeScript 4.9 release notes: the satisfies operator`,
      url: `https://www.typescriptlang.org/docs/handbook/release-notes/typescript-4-9.html`
    },
    {
      label: `TSConfig reference: noUncheckedIndexedAccess`,
      url: `https://www.typescriptlang.org/tsconfig#noUncheckedIndexedAccess`
    },
    {
      label: `MDN: Object.hasOwn()`,
      url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/hasOwn`
    },
    {
      label: `MDN: Map`,
      url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Map`
    },
    {
      label: `MDN: Spread syntax`,
      url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Spread_syntax`
    }
  ],
  related: [
    {
      label: `Arrays and tuples`,
      path: `/typescript/v1/fundamentals/arrays-and-tuples`
    },
    {
      label: `any, unknown, never and void`,
      path: `/typescript/v1/fundamentals/any-unknown-never-void`
    },
    {
      label: `Annotations and inference`,
      path: `/typescript/v1/fundamentals/annotations-and-inference`
    }
  ],
  previous: {
    label: `Typing functions`,
    path: `/typescript/v1/fundamentals/function-types`
  },
  next: {
    label: `Optional and readonly properties`,
    path: `/typescript/v1/fundamentals/optional-and-readonly`
  },
  topics: [
    {
      heading: `1. Object type basics: describing the shape of an object`,
      level: `beginner`,
      estimatedWords: 1573,
      subtopics: [
        {
          heading: `1.1 Inline annotations and nested object types`,
          level: `beginner`
        },
        {
          heading: `1.2 Methods in object types: method syntax versus function-valued properties`,
          level: `beginner`
        },
        {
          heading: `1.3 Reading and writing properties: TS2339, typos, adding and deleting`,
          level: `beginner`
        },
        {
          heading: `1.4 Structural typing: shapes, missing properties and property order`,
          level: `beginner`
        }
      ]
    },
    {
      heading: `2. Type aliases and interfaces: giving a shape a name`,
      level: `beginner`,
      estimatedWords: 1332,
      subtopics: [
        {
          heading: `2.1 Naming a shape with type and with interface`,
          level: `beginner`
        },
        {
          heading: `2.2 What only an interface can do, and what only a type can do`,
          level: `beginner`
        },
        {
          heading: `2.3 Which one should you use? Readability, error text and a house rule`,
          level: `intermediate`
        },
        {
          heading: `2.4 Classes that implement an interface, and what survives to JavaScript`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `3. Excess property checks, assignability and weak types`,
      level: `intermediate`,
      estimatedWords: 1561,
      subtopics: [
        {
          heading: `3.1 Fresh object literals and the unknown-property error`,
          level: `intermediate`
        },
        {
          heading: `3.2 Dealing with the check legitimately`,
          level: `intermediate`
        },
        {
          heading: `3.3 Weak types and the TS2559 error`,
          level: `intermediate`
        },
        {
          heading: `3.4 Width, depth and the broad types object and {}`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `4. Index signatures, Record and dictionaries`,
      level: `intermediate`,
      estimatedWords: 1611,
      subtopics: [
        {
          heading: `4.1 String and numeric index signatures, and computed keys`,
          level: `intermediate`
        },
        {
          heading: `4.2 Index signatures next to known properties`,
          level: `intermediate`
        },
        {
          heading: `4.3 Record, keyof typeof and the Object.keys quirk`,
          level: `intermediate`
        },
        {
          heading: `4.4 Safe lookups: noUncheckedIndexedAccess, prototype keys, hasOwn and Map`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `5. Extending, combining and reshaping object types`,
      level: `intermediate`,
      estimatedWords: 1508,
      subtopics: [
        {
          heading: `5.1 interface extends versus the & operator, and what a conflict does`,
          level: `intermediate`
        },
        {
          heading: `5.2 Unions of object types, the common-properties rule and discriminants`,
          level: `intermediate`
        },
        {
          heading: `5.3 Pick, Omit and Partial: a first look, and composition over giant types`,
          level: `intermediate`
        },
        {
          heading: `5.4 Destructuring with types, spread results and immutable nested updates`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `6. Advanced object typing: merging, branding, satisfies, signatures and recursion`,
      level: `advanced`,
      estimatedWords: 1525,
      subtopics: [
        {
          heading: `6.1 Structural versus nominal typing: branded types and private members`,
          level: `advanced`
        },
        {
          heading: `6.2 satisfies and typeof queries on object values`,
          level: `advanced`
        },
        {
          heading: `6.3 Call signatures, construct signatures and accessors in object types`,
          level: `advanced`
        },
        {
          heading: `6.4 Recursive object types and validating untrusted data`,
          level: `advanced`
        }
      ]
    }
  ],
  miniProjectTitle: `Mini-project: a library lending desk`,
  exerciseCount: 5,
  interviewCount: 4
};
