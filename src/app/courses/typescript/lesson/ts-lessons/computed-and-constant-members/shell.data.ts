import { ILessonOutline } from '../../ts-lesson/ts-lesson-outline.interface';

export const lessonPart: ILessonOutline = {
  slug: `computed-and-constant-members`,
  course: `TypeScript`,
  module: `Enums`,
  order: 38,
  title: `TypeScript Computed and Constant Enum Members: What Runs When`,
  subtitle: `Find out which enum values the compiler calculates for you, which ones wait until the program starts, and how that changes types and errors.`,
  introduction: [
    `Computed and constant enum members look the same on the page. Both have a name, an equals sign and some expression. The difference shows up when you add a member below one of them and get TS1061, Enum member must have initializer, although the member above clearly has a value. Clear to you, that is. The compiler has to work out that value while compiling, and for some expressions it cannot.`,
    `TypeScript sorts every enum member into one of two boxes. A constant member has a value the compiler can calculate from the source text alone. A computed member has an expression that only the running program can evaluate. The box decides whether automatic counting may continue, whether a const enum accepts the member, what the emitted JavaScript contains, and how strictly literal values are checked.`,
    `Once you can tell the boxes apart at a glance, a whole family of confusing messages turns into plain statements of fact. You will also see why TypeScript 5.0 moved a good number of expressions from the second box into the first.`
  ],
  summary: [
    `Constant members are calculated by the compiler, computed members by the running program.`,
    `Literals, operators and references to other constants stay constant. Calls and property reads do not.`,
    `Since 5.0, const variables without annotation and template strings are constant expressions.`,
    `Automatic numbering needs a constant number directly above.`,
    `Computed members must be numbers, and one of them disables the literal check for the whole enum type.`,
    `const enum accepts only constant, finite numbers and strings.`
  ],
  metaTitle: `Computed vs Constant Enum Members in TypeScript`,
  metaDescription: `See how TypeScript separates constant and computed enum members, which expressions it can fold, and why TS1061, TS2474 and TS18033 appear in your enums.`,
  keywords: [
    `computed enum members`,
    `constant enum expression`,
    `typescript enum initializer`,
    `TS1061 enum member must have initializer`,
    `const enum computed`,
    `enum expression typescript`
  ],
  level: `intermediate`,
  readTime: 29,
  updated: `2026-12-25`,
  versions: `TypeScript 5.0.4 (strict) · verified on Node.js 20.20.1 · const variables and template strings in constant enum expressions need 5.0+`,
  prerequisites: [
    `Enum basics: declaring one, automatic numbers, string values.`,
    `The difference between compile time and run time.`,
    `Bit shifts help in one example, but you can follow without them.`
  ],
  commonMistakes: [
    `Placing a member without a value below a computed one.`,
    `Annotating a const with number or string and then wondering why the enum member is computed.`,
    `Calling Number, parseInt or Math functions around values that are already constants.`,
    `Referring to a member that is declared further down.`,
    `Expecting an enum member to follow a variable that changes later.`,
    `Doing work that can fail inside an initialiser.`,
    `Mixing computed members into an enum whose literal checks you rely on.`
  ],
  bestPractices: [
    `Keep members constant unless there is a clear reason.`,
    `Put computed members at the end of the declaration.`,
    `Use constant expressions to document where a number comes from.`,
    `Look at the emitted JavaScript when you are not sure how a member was classified.`,
    `Move derived or configurable numbers into an object, a const or a function.`,
    `Test that computed values are unique if the reverse lookup is used.`,
    `State the values in declaration files whenever they are known.`
  ],
  faq: [
    {
      question: `Are computed enum members slower?`,
      answer: `The expression runs once when the module loads. After that, reading a member is a property access, exactly as with constant members in a regular enum. Only an expensive initialiser is a problem, and that is a reason to move it out.`
    },
    {
      question: `Can I read an environment variable in an enum member?`,
      answer: `Only as a number, through a conversion such as Number(process.env.PORT), and it is a poor idea. The value is frozen at load time, may be NaN, and is hard to replace in tests. A validated config object is the usual solution.`
    },
    {
      question: `Does the type annotation on a const really matter?`,
      answer: `For enum initialisers, yes. An annotated const is no constant expression, so the member becomes computed. Drop the annotation and let the compiler infer the literal type.`
    }
  ],
  furtherReading: [
    {
      label: `TypeScript Handbook: Computed and constant members`,
      url: `https://www.typescriptlang.org/docs/handbook/enums.html#computed-and-constant-members`
    },
    {
      label: `TypeScript Handbook: const enums`,
      url: `https://www.typescriptlang.org/docs/handbook/enums.html#const-enums`
    },
    {
      label: `TypeScript 5.0 release notes`,
      url: `https://www.typescriptlang.org/docs/handbook/release-notes/typescript-5-0.html`
    },
    {
      label: `TSConfig reference: isolatedModules`,
      url: `https://www.typescriptlang.org/tsconfig#isolatedModules`
    },
    {
      label: `MDN: Expressions and operators`,
      url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Expressions_and_operators`
    }
  ],
  related: [
    {
      label: `Enums`,
      path: `/typescript/v1/enums`,
      lessonId: `enums`
    },
    {
      label: `Numeric enums`,
      path: `/typescript/v1/enums/numericEnums`,
      lessonId: `numeric-enums`
    },
    {
      label: `Reverse mapping`,
      path: `/typescript/v1/enums/reverseMapping`,
      lessonId: `reverse-mapping`
    },
    {
      label: `Ambients Declaration`,
      path: `/typescript/v1/advance/ambientsDeclaration`,
      lessonId: `ambients-declaration`
    }
  ],
  previous: {
    label: `String enums`,
    path: `/typescript/v1/enums/stringEnums`,
    lessonId: `string-enums`
  },
  next: {
    label: `Reverse mapping`,
    path: `/typescript/v1/enums/reverseMapping`,
    lessonId: `reverse-mapping`
  },
  topics: [
    {
      heading: `1. Two ways to arrive at a value`,
      level: `beginner`,
      estimatedWords: 499,
      subtopics: [
        {
          heading: `1.1 Members without an initializer`,
          level: `beginner`
        },
        {
          heading: `1.2 Reading the emitted code to find out`,
          level: `beginner`
        }
      ]
    },
    {
      heading: `2. What counts as a constant expression`,
      level: `intermediate`,
      estimatedWords: 507,
      subtopics: [
        {
          heading: `2.1 Building on earlier members`,
          level: `intermediate`
        },
        {
          heading: `2.2 Const variables and template strings since 5.0`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `3. Computed members at run time`,
      level: `intermediate`,
      estimatedWords: 482,
      subtopics: [
        {
          heading: `3.1 Constant and computed side by side`,
          level: `intermediate`
        },
        {
          heading: `3.2 Side effects while loading`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `4. How the two kinds are typed`,
      level: `advanced`,
      estimatedWords: 515,
      subtopics: [
        {
          heading: `4.1 Narrowing with computed members`,
          level: `advanced`
        },
        {
          heading: `4.2 One computed member is not another`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `5. Stricter rules for const enums`,
      level: `advanced`,
      estimatedWords: 463,
      subtopics: [
        {
          heading: `5.1 With isolatedModules turned on`,
          level: `advanced`
        },
        {
          heading: `5.2 Ambient enums and missing initialisers`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `6. Deciding where a value belongs`,
      level: `advanced`,
      estimatedWords: 456,
      subtopics: [
        {
          heading: `6.1 An object for derived numbers`,
          level: `intermediate`
        },
        {
          heading: `6.2 Verifying computed values at startup`,
          level: `advanced`
        }
      ]
    }
  ],
  miniProjectTitle: `Telescope exposure planner`,
  exerciseCount: 3,
  interviewCount: 4
};
