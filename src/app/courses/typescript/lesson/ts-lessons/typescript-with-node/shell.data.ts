import { ILessonOutline } from '../../ts-lesson/ts-lesson-outline.interface';

export const lessonPart: ILessonOutline = {
  slug: `typescript-with-node`,
  course: `TypeScript`,
  module: `TypeScript in Practice`,
  order: 135,
  title: `TypeScript with Node.js: Setup, Typed Configuration, Files, Streams and HTTP`,
  subtitle: `Build a Node 20 service in TypeScript whose settings, files, streams, requests and shutdown are all described by types you can trust.`,
  introduction: [
    `Using TypeScript with Node.js looks trivial on the first day: compile, run, done. The second day is different. The compiler accepts __dirname and the program dies on it. A port number arrives as text. The JSON file that sat next to your source is missing after the build. At most one of these shows up as a type error, and all of them happen on the border between your code and the platform.`,
    `Node is written in JavaScript and C++, and TypeScript knows it only through a package of declarations. So there are two sources of truth, the declarations and the running program, and your work is to keep them in step. Where the declarations are precise you can lean on them. Where they give up and say any, you have to add the precision yourself.`,
    `You will set up a project for Node 20, read settings from the environment, work with files, events and streams, answer HTTP requests with the built-in server, and stop the process politely. Everything uses modules that ship with Node, no framework.`
  ],
  summary: [
    `@types/node is the only thing the compiler knows about Node, so its version has to match your runtime.`,
    `ES modules locate their files through import.meta.url, and after a build that means from dist.`,
    `The environment is untyped text. One function at the edge makes numbers, unions and defaults out of it.`,
    `Overloads make readFile and readdir precise, while streams, emitters and JSON.parse give you any and need an annotation or a check.`,
    `A request is a stream with optional url and method, and a handler that returns plain data is easy to test.`,
    `Exit codes, signals and source maps decide how your program behaves on a bad day, and a few lines cover all three.`
  ],
  metaTitle: `TypeScript with Node.js: Setup, Env, Files and HTTP`,
  metaDescription: `Use TypeScript with Node.js 20: project setup, @types/node, ES module paths, typed env settings, files, streams, an HTTP server, signals and source maps.`,
  keywords: [
    `typescript with node`,
    `typescript node.js setup`,
    `@types/node`,
    `typed environment variables`,
    `node streams typescript`,
    `typescript http server`,
    `import.meta.url`,
    `node source maps`,
    `process signals`
  ],
  level: `intermediate`,
  readTime: 48,
  updated: `2026-12-26`,
  versions: `TypeScript 5.0.4 (strict) · verified on Node.js 20.20.1 · import.meta.dirname needs Node 20.11+, node --env-file needs Node 20.6+`,
  prerequisites: [
    `Promises and async/await in JavaScript, and how to type them in TypeScript.`,
    `Narrowing with typeof, instanceof and the in operator.`,
    `A little Node: you have started a script and installed a package with npm.`,
    `The idea of a tsconfig.json file and what strict does.`
  ],
  commonMistakes: [
    `Compiling a server with the DOM library in scope, so that browser globals pass the check.`,
    `Upgrading @types/node to a newer major than the Node version in production.`,
    `Using __dirname in an ES module, which compiles and then throws.`,
    `Expecting tsc to copy JSON files and templates into dist.`,
    `Reading process.env in the middle of the program and asserting the value with as.`,
    `Treating a piece of a stream as a complete line, character or document.`,
    `Collecting a request body without a limit.`,
    `Catching every file error as "file not found".`
  ],
  bestPractices: [
    `Keep src and dist apart, and run the compiled program in CI at least once.`,
    `Convert the environment into one readonly settings object at start-up and pass slices of it on.`,
    `Prefer node:fs/promises in a running service and keep the Sync functions for start-up and scripts.`,
    `Annotate values that come out of streams and emitters, since their declared type is any.`,
    `Write request handlers as functions from data to data, with one thin layer that talks HTTP.`,
    `Set process.exitCode and let the process end by itself.`,
    `Handle SIGTERM and SIGINT with the same function, run it once and give it a deadline.`,
    `Start production with --enable-source-maps and deploy the map files.`
  ],
  faq: [
    {
      question: `Can Node 20 run a .ts file directly?`,
      answer: `No. Compile it first, or use a loader package. Newer Node lines, starting with 22, can strip types themselves, but they do not check them, so tsc --noEmit stays part of the build either way.`
    },
    {
      question: `Should a Node project use ES modules or CommonJS?`,
      answer: `For new code choose ES modules: "type": "module" in package.json and module NodeNext in the tsconfig. You get top-level await and the same module system as the browser. Remember the .js extension in relative imports. The Modules lesson explains how the format of each file is determined.`
    },
    {
      question: `Do I need a bundler for a Node service?`,
      answer: `Usually not. tsc writes one .js file per source file, and Node loads them quickly enough for a server that starts once. Bundling can pay off for command line tools and serverless functions, where start-up time is noticed.`
    }
  ],
  furtherReading: [
    {
      label: `Node.js documentation: File system`,
      url: `https://nodejs.org/docs/latest-v20.x/api/fs.html`
    },
    {
      label: `Node.js documentation: Stream`,
      url: `https://nodejs.org/docs/latest-v20.x/api/stream.html`
    },
    {
      label: `Node.js documentation: HTTP`,
      url: `https://nodejs.org/docs/latest-v20.x/api/http.html`
    },
    {
      label: `Node.js documentation: Process`,
      url: `https://nodejs.org/docs/latest-v20.x/api/process.html`
    },
    {
      label: `TypeScript Handbook: ES Modules in Node.js`,
      url: `https://www.typescriptlang.org/docs/handbook/esm-node.html`
    },
    {
      label: `TSConfig reference: types`,
      url: `https://www.typescriptlang.org/tsconfig#types`
    }
  ],
  related: [
    {
      label: `tsconfig in depth`,
      path: `/typescript/v1/tooling/tsconfigInDepth`,
      lessonId: `tsconfig-in-depth`
    },
    {
      label: `Typing promises and async/await`,
      path: `/typescript/v1/asyncAndErrors/asyncTyping`,
      lessonId: `async-typing`
    },
    {
      label: `Project: inventory CLI`,
      path: `/typescript/v1/projects/projectInventoryCli`,
      lessonId: `project-inventory-cli`
    },
    {
      label: `Modules`,
      path: `/typescript/v1/modules`,
      lessonId: `modules`
    }
  ],
  previous: {
    label: `DOM and event typing`,
    path: `/typescript/v1/typescriptInPractice/domAndEventTyping`,
    lessonId: `dom-and-event-typing`
  },
  next: {
    label: `TypeScript with Angular`,
    path: `/typescript/v1/typescriptInPractice/typescriptWithAngular`,
    lessonId: `typescript-with-angular`
  },
  topics: [
    {
      heading: `1. Preparing a project for Node 20`,
      level: `beginner`,
      estimatedWords: 756,
      subtopics: [
        {
          heading: `1.1 Matching the declarations to the runtime`,
          level: `beginner`
        },
        {
          heading: `1.2 Finding your own folder in an ES module`,
          level: `intermediate`
        },
        {
          heading: `1.3 What tsc leaves behind when it builds`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `2. Settings from the environment`,
      level: `beginner`,
      estimatedWords: 562,
      subtopics: [
        {
          heading: `2.1 Environment values are always text`,
          level: `beginner`
        },
        {
          heading: `2.2 Handing settings to the modules that need them`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `3. Reading and writing files`,
      level: `intermediate`,
      estimatedWords: 525,
      subtopics: [
        {
          heading: `3.1 Telling a missing file from a broken disk`,
          level: `intermediate`
        },
        {
          heading: `3.2 Listing a folder with typed entries`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `4. Streams: working on data in pieces`,
      level: `intermediate`,
      estimatedWords: 734,
      subtopics: [
        {
          heading: `4.1 Reading a file line by line`,
          level: `intermediate`
        },
        {
          heading: `4.2 Connecting streams with pipeline`,
          level: `advanced`
        },
        {
          heading: `4.3 Events with checked payloads`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `5. Answering HTTP requests with node:http`,
      level: `intermediate`,
      estimatedWords: 564,
      subtopics: [
        {
          heading: `5.1 Reading a request body with a limit`,
          level: `intermediate`
        },
        {
          heading: `5.2 Headers and a table of routes`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `6. Starting, failing and stopping a process`,
      level: `advanced`,
      estimatedWords: 612,
      subtopics: [
        {
          heading: `6.1 Shutting down when a signal arrives`,
          level: `advanced`
        },
        {
          heading: `6.2 Stack traces that point at your source`,
          level: `advanced`
        }
      ]
    }
  ],
  miniProjectTitle: `Announcement service for a planetarium`,
  exerciseCount: 4,
  interviewCount: 5
};
