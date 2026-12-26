import { ILessonOutline } from '../../ts-lesson/ts-lesson-outline.interface';

export const lessonPart: ILessonOutline = {
  slug: `setup-and-tsc`,
  course: `TypeScript`,
  module: `Module 1: Fundamentals`,
  order: 1,
  title: `Getting Started with TypeScript: Setup, the tsc Compiler and tsconfig.json`,
  subtitle: `Install a pinned TypeScript, compile your first file, read compiler errors without panic, and learn what each tsconfig.json option really controls.`,
  introduction: [
    `A good TypeScript setup saves you more grief than any clever type you will ever write. Most of the confusing moments in a beginner's first week have nothing to do with types: the tsc command is not found, the .js file lands in the wrong folder, an error shows up in the terminal that the editor never mentioned, or one line in tsconfig.json quietly changes what your code means. This lesson is about the machinery around the language, namely installing TypeScript, running the compiler and teaching it the rules of your project.`,
    `The path is simple. First you will see what TypeScript is and, just as important, what it refuses to be. Then you install a pinned version, compile a first file, tour the tsc command line, go through tsconfig.json option by option, switch strict mode on flag by flag, and finish with the daily workflow: watch mode, source maps, declaration files, moving a JavaScript file over and choosing between CommonJS and ES module output. Every shell session and every compiler message quoted here came from really running TypeScript 5.0.4 on Node.js 20.`,
    `The examples all come from three small programs: a weather-station reading logger, a kilometres-to-miles converter and a temperature alert script. The logger grows into the mini-project at the end, with the folder layout, package.json scripts and tsconfig.json you can copy for your own first project.`
  ],
  summary: [
    `TypeScript is JavaScript plus a checker. The compiler verifies types, then erases them, and what runs is plain JavaScript with no trace of your interfaces or annotations.`,
    `Install the compiler per project with npm install --save-dev --save-exact typescript, run it through npx tsc or package.json scripts, and read npx tsc --version before you debug anything strange.`,
    `Passing file names to tsc ignores tsconfig.json. Use project mode (plain tsc or tsc -p) for real work, and --noEmit for a check-only CI step.`,
    `An error line reads file(line,column): error TSnnnn: message. By default tsc still writes JavaScript after errors, so use noEmitOnError or a separate typecheck script, and trust the exit code.`,
    `target sets the syntax of the output, lib sets what the checker knows about built-ins, module sets the output module system and moduleResolution decides how imports are found. TS2550 and TS2583 mean target and lib disagree with your code.`,
    `strict is a bundle of eight flags. Start new projects with it on, and migrate old ones by relaxing individual flags and fixing them one by one. noUncheckedIndexedAccess, exactOptionalPropertyTypes, noImplicitReturns, noUnusedLocals and noImplicitOverride are worth adding separately.`,
    `Use source maps for debugging, @types packages or your own declaration files for untyped JavaScript, // @ts-expect-error instead of // @ts-ignore, and NodeNext when you ship to Node with ES modules.`,
    `Speed comes from skipLibCheck, a narrow include and types list, incremental builds and, for large codebases, project references built with tsc -b.`
  ],
  metaTitle: `TypeScript Setup, tsc and tsconfig.json for Beginners`,
  metaDescription: `Install TypeScript 5, compile your first file with tsc, read compiler errors and set up tsconfig.json and strict mode step by step, with real command output.`,
  keywords: [
    `typescript setup`,
    `tsc compiler`,
    `tsconfig.json`,
    `install typescript`,
    `typescript strict mode`,
    `tsc --init`,
    `typescript source maps`,
    `typescript declaration files`,
    `typescript for beginners`
  ],
  level: `beginner`,
  readTime: 55,
  updated: `2026-12-15`,
  versions: `TypeScript 5.0.4 (strict) · verified on Node.js 20.20.1 · any current Node LTS works`,
  prerequisites: [
    `Basic JavaScript: variables, functions, arrays and objects (see the JavaScript variables and data types lessons).`,
    `Node.js (any current LTS release) and npm installed, and a terminal you are comfortable opening.`,
    `A code editor with TypeScript support, such as Visual Studio Code.`
  ],
  commonMistakes: [
    `Installing TypeScript globally and letting each machine compile with a different version. Install it per project and pin it.`,
    `Running tsc src/index.ts and expecting tsconfig.json to apply. Passing file names switches the config off.`,
    `Assuming that a type error stops the build. Without noEmitOnError, tsc still writes the JavaScript and exits with code 2.`,
    `Setting lib to ES2022 for a Node project, losing console, and then adding "DOM" instead of installing @types/node.`,
    `Raising target and forgetting that the runtime must support the new syntax. The compiler does not check your Node or browser version.`,
    `Turning strict off to get rid of errors instead of fixing them or relaxing one flag at a time.`,
    `Using @ts-ignore everywhere in a migration, so that errors disappear permanently, rather than @ts-expect-error, which complains when it is stale.`,
    `Mixing module systems: emitting CommonJS into a package that says "type": "module", or leaving the .js extension out of relative imports under NodeNext.`,
    `Committing dist and tsconfig.tsbuildinfo to version control.`,
    `Trusting the editor over the terminal, or the other way round, without checking that both use the same TypeScript version.`
  ],
  bestPractices: [
    `Pin the compiler with --save-exact and commit the lock file, so upgrades are a deliberate pull request.`,
    `Put build, typecheck and start scripts in package.json, and let CI run typecheck on every push.`,
    `Start new projects with strict on and add noUncheckedIndexedAccess, noImplicitReturns and noImplicitOverride early, when they are cheap to satisfy.`,
    `Set rootDir and outDir explicitly so the folder layout of the output never changes by accident.`,
    `Check unfamiliar behaviour with --showConfig, --listFiles or --explainFiles before changing options at random.`,
    `Keep lib and target aligned with your real runtime. For Node, choose the target that matches the oldest Node version you support.`,
    `Prefer @types packages that match the major version of the runtime they describe, such as @types/node@20 for Node 20.`,
    `Use sourceMap in development and run node with --enable-source-maps when you need readable stack traces.`,
    `Add skipLibCheck for applications. For a library you publish, also run one build without it.`,
    `Write a one-line reason after every @ts-expect-error, so the next reader knows what to wait for.`
  ],
  faq: [
    {
      question: `Do I need to install TypeScript globally?`,
      answer: `No. Install it as a devDependency of each project with npm install --save-dev --save-exact typescript, then run it with npx tsc or through npm scripts. A local install makes everyone on the team and your CI server use the same compiler version, which a global install cannot guarantee.`
    },
    {
      question: `What does tsc --init create?`,
      answer: `It writes a tsconfig.json in the current folder with a few active options (in TypeScript 5.0 these are target es2016, module commonjs, strict, esModuleInterop, skipLibCheck and forceConsistentCasingInFileNames) and many commented-out options with one-line descriptions. Treat it as a menu, change the target and add rootDir, outDir and include for your project.`
    },
    {
      question: `Why does tsc ignore my tsconfig.json when I pass a file name?`,
      answer: `When files are listed on the command line, tsc compiles only those files with default options and does not read tsconfig.json. Run tsc with no file names, or use tsc -p path-to-config, to use the project settings. Newer compilers refuse this mix with error TS5112 unless you add --ignoreConfig.`
    },
    {
      question: `Can Node.js run TypeScript files without compiling?`,
      answer: `Recent Node.js releases can strip type annotations and run simple .ts files directly, but they do not type check and do not support features that need generated code, such as enums. This course compiles with tsc and runs the JavaScript output with node, and keeps a separate typecheck step.`
    }
  ],
  furtherReading: [
    {
      label: `TypeScript Handbook: The TypeScript Handbook`,
      url: `https://www.typescriptlang.org/docs/handbook/intro.html`
    },
    {
      label: `TypeScript: TSConfig Reference`,
      url: `https://www.typescriptlang.org/tsconfig`
    },
    {
      label: `TypeScript Handbook: tsc CLI Options`,
      url: `https://www.typescriptlang.org/docs/handbook/compiler-options.html`
    },
    {
      label: `TypeScript Handbook: What is a tsconfig.json`,
      url: `https://www.typescriptlang.org/docs/handbook/tsconfig-json.html`
    },
    {
      label: `TypeScript Handbook: Project References`,
      url: `https://www.typescriptlang.org/docs/handbook/project-references.html`
    },
    {
      label: `TypeScript Handbook: Modules Reference`,
      url: `https://www.typescriptlang.org/docs/handbook/modules/reference.html`
    },
    {
      label: `TypeScript 5.0 release notes`,
      url: `https://www.typescriptlang.org/docs/handbook/release-notes/typescript-5-0.html`
    },
    {
      label: `MDN: JavaScript modules`,
      url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules`
    },
    {
      label: `Node.js documentation: Running TypeScript natively`,
      url: `https://nodejs.org/api/typescript.html`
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
      label: `Primitive types`,
      path: `/typescript/v1/fundamentals/primitive-types`
    }
  ],
  next: {
    label: `Type annotations and type inference`,
    path: `/typescript/v1/fundamentals/annotations-and-inference`
  },
  topics: [
    {
      heading: `1. What TypeScript is and what it is not`,
      level: `beginner`,
      estimatedWords: 1482,
      subtopics: [
        {
          heading: `1.1 A superset of JavaScript, checked gradually and structurally`,
          level: `beginner`
        },
        {
          heading: `1.2 Compile time versus run time: type erasure`,
          level: `beginner`
        },
        {
          heading: `1.3 What TypeScript does not do for you`,
          level: `beginner`
        },
        {
          heading: `1.4 What it catches, and tsc versus the language service`,
          level: `beginner`
        }
      ]
    },
    {
      heading: `2. Installing TypeScript and running your first compile`,
      level: `beginner`,
      estimatedWords: 1305,
      subtopics: [
        {
          heading: `2.1 Local install, global install and version pinning`,
          level: `beginner`
        },
        {
          heading: `2.2 npm scripts: build, typecheck and start`,
          level: `beginner`
        },
        {
          heading: `2.3 Compiling a first file and finding the output`,
          level: `beginner`
        },
        {
          heading: `2.4 ts-node, tsx and Node's own type stripping`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `3. The tsc command line`,
      level: `beginner`,
      estimatedWords: 1510,
      subtopics: [
        {
          heading: `3.1 Single-file mode versus project mode`,
          level: `beginner`
        },
        {
          heading: `3.2 The flags you will use every week`,
          level: `beginner`
        },
        {
          heading: `3.3 Seeing what the compiler sees: showConfig, listFiles, explainFiles and diagnostics`,
          level: `intermediate`
        },
        {
          heading: `3.4 Reading an error, exit codes, and emit-despite-errors`,
          level: `beginner`
        }
      ]
    },
    {
      heading: `4. tsconfig.json from top to bottom`,
      level: `intermediate`,
      estimatedWords: 1796,
      subtopics: [
        {
          heading: `4.1 target, lib, module and moduleResolution`,
          level: `intermediate`
        },
        {
          heading: `4.2 Choosing the files: files, include, exclude, rootDir, outDir and extends`,
          level: `intermediate`
        },
        {
          heading: `4.3 Output and interop flags: sourceMap, declaration, skipLibCheck, esModuleInterop, resolveJsonModule and isolatedModules`,
          level: `intermediate`
        },
        {
          heading: `4.4 Baseline configs and how tsc finds a tsconfig`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `5. Strict mode and the flags around it`,
      level: `intermediate`,
      estimatedWords: 1567,
      subtopics: [
        {
          heading: `5.1 noImplicitAny and strictNullChecks`,
          level: `beginner`
        },
        {
          heading: `5.2 Classes and this: strictPropertyInitialization and noImplicitThis`,
          level: `intermediate`
        },
        {
          heading: `5.3 strictFunctionTypes, strictBindCallApply, useUnknownInCatchVariables and alwaysStrict`,
          level: `intermediate`
        },
        {
          heading: `5.4 Useful flags that strict does not turn on`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `6. Daily workflow: debugging, declarations, migration and bigger builds`,
      level: `advanced`,
      estimatedWords: 1640,
      subtopics: [
        {
          heading: `6.1 Source maps, debugging and what the editor does for you`,
          level: `intermediate`
        },
        {
          heading: `6.2 Declaration files and @types packages`,
          level: `advanced`
        },
        {
          heading: `6.3 Moving a JavaScript file over: allowJs, checkJs and the suppression comments`,
          level: `advanced`
        },
        {
          heading: `6.4 CommonJS or ES modules, and keeping builds fast`,
          level: `advanced`
        }
      ]
    }
  ],
  miniProjectTitle: `Weather-log CLI module with a typed alert threshold`,
  exerciseCount: 5,
  interviewCount: 4
};
