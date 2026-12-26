import { ILessonOutline } from '../../ts-lesson/ts-lesson-outline.interface';

export const lessonPart: ILessonOutline = {
  slug: `project-inventory-cli`,
  course: `TypeScript`,
  module: `TypeScript Projects`,
  order: 139,
  title: `Project: Build a TypeScript CLI for Inventory with Node.js`,
  subtitle: `Program a stock keeper for a letterpress workshop, from the domain model to typed arguments, a JSON file, exit codes and tests.`,
  introduction: [
    `A TypeScript CLI is a grateful project. There is no browser and no framework, the feedback is immediate, and the finished tool is something you use the next day. It also contains a difficulty that larger programs hide better: everything that comes in is text, typed by a person in a hurry.`,
    `You will build stock, a command line tool for a letterpress workshop. It knows how many tins of ink and reams of paper are on the shelf, books deliveries and use, lists what has to be ordered, and keeps it all in a JSON file. The commands look like stock add ink-red --count 6 and stock list --low.`,
    `The order of construction is from the inside to the outside. First the rules of a stock, without any idea of a terminal. Around it come arguments, commands, storage and output, and in the end the tests. Each layer only knows the one further inside, and that is what keeps the tool easy to change.`
  ],
  summary: [
    `The core of the tool is a set of functions from a stock to an outcome, and nothing in it knows about Node.`,
    `parseArgs separates and names the arguments, and small readers turn the text into counts and fixed words.`,
    `A table checked with satisfies gives you dispatch, help text and a union of names from one definition.`,
    `A generic helper keeps option types precise inside each command and hides them from the table.`,
    `The JSON file is checked on every start and replaced in one step on every save.`,
    `With arguments, store and output as parameters, tests need neither a terminal nor your real stock.`
  ],
  metaTitle: `TypeScript CLI Project: Inventory Tool with Node`,
  metaDescription: `Build a TypeScript CLI step by step: a stock domain model, typed argument parsing with parseArgs, a command table, JSON storage, exit codes and node:test.`,
  keywords: [
    `typescript cli`,
    `typescript command line tool`,
    `node parseargs typescript`,
    `inventory cli project`,
    `typed command table`,
    `json file storage node`,
    `exit codes`,
    `node test cli`
  ],
  level: `advanced`,
  readTime: 51,
  updated: `2026-12-26`,
  versions: `TypeScript 5.0.4 (strict) · verified on Node.js 20.20.1 · util.parseArgs is stable since Node 20.0, satisfies needs TypeScript 4.9+`,
  prerequisites: [
    `Discriminated unions with a switch, and mapped types.`,
    `Generics whose type arguments are inferred from an object.`,
    `Reading and writing files with node:fs/promises.`,
    `The lesson TypeScript with Node.js, for project set-up and process basics.`
  ],
  commonMistakes: [
    `Mixing rules, printing and file access in one handler, which can then only be tested by hand.`,
    `Using Number() as a check. It accepts empty text, hexadecimal and exponents.`,
    `Looking up commands with the in operator and finding constructor.`,
    `Saving a Map with JSON.stringify and reading back an empty object.`,
    `Treating every read error as "no file yet" and overwriting a damaged stock with an empty one.`,
    `Printing remarks on standard output, where they end up in somebody's JSON.`,
    `Returning exit code 0 after a refused booking, so that a script carries on.`,
    `Calling process.exit inside the commands, which ends the test runner too.`
  ],
  bestPractices: [
    `Write the rules first, without a terminal in mind, and return outcomes instead of sentences.`,
    `Declare options per command, so that a wrong combination is refused.`,
    `Generate the help text from the command table.`,
    `Convert text to numbers with a pattern and a range, and name the option in the message.`,
    `Give the file a version number on the first day and check every item when reading.`,
    `Save by writing a draft and renaming it.`,
    `Keep results on standard output and remarks on standard error, and offer --json for scripts.`,
    `Pass the store and the output into main, and set process.exitCode only in the entry file.`
  ],
  faq: [
    {
      question: `How do I turn the compiled file into a command called stock?`,
      answer: `Put #!/usr/bin/env node in the first line of the entry file, which tsc keeps, and add a bin field to package.json: "bin": { "stock": "dist/main.js" }. npm link makes the command available on your own machine, and npm install -g does it for others. On Windows npm creates the matching .cmd file.`
    },
    {
      question: `Should I use a library such as commander or yargs?`,
      answer: `For nested subcommands, shell completion and generated manuals, yes. For a handful of commands parseArgs is enough and brings no dependency. The structure of this project remains the same, only the layer that reads arguments is exchanged.`
    },
    {
      question: `Where should the tool keep its file?`,
      answer: `Accept a --file option or an environment variable, and fall back to a file in the current folder or in the home directory from os.homedir(). Print on the error channel which file is in use, for this is the first thing people ask when the stock looks wrong.`
    }
  ],
  furtherReading: [
    {
      label: `Node.js documentation: util.parseArgs`,
      url: `https://nodejs.org/docs/latest-v20.x/api/util.html#utilparseargsconfig`
    },
    {
      label: `Node.js documentation: File system promises`,
      url: `https://nodejs.org/docs/latest-v20.x/api/fs.html#promises-api`
    },
    {
      label: `Node.js documentation: Test runner`,
      url: `https://nodejs.org/docs/latest-v20.x/api/test.html`
    },
    {
      label: `Node.js documentation: Process exit codes`,
      url: `https://nodejs.org/docs/latest-v20.x/api/process.html#exit-codes`
    },
    {
      label: `TypeScript 4.9 release notes: satisfies`,
      url: `https://www.typescriptlang.org/docs/handbook/release-notes/typescript-4-9.html`
    }
  ],
  related: [
    {
      label: `TypeScript with Node.js`,
      path: `/typescript/v1/typescriptInPractice/typescriptWithNode`,
      lessonId: `typescript-with-node`
    },
    {
      label: `Project: schema validator`,
      path: `/typescript/v1/projects/projectSchemaValidator`,
      lessonId: `project-schema-validator`
    },
    {
      label: `Testing and linting typed code`,
      path: `/typescript/v1/tooling/testingAndLinting`,
      lessonId: `testing-and-linting`
    },
    {
      label: `Exhaustiveness checking`,
      path: `/typescript/v1/advance/exhaustivenessChecking`,
      lessonId: `exhaustiveness-checking`
    }
  ],
  previous: {
    label: `Project: schema validator`,
    path: `/typescript/v1/projects/projectSchemaValidator`,
    lessonId: `project-schema-validator`
  },
  topics: [
    {
      heading: `1. A stock without a terminal`,
      level: `beginner`,
      estimatedWords: 510,
      subtopics: [
        {
          heading: `1.1 A booking creates a new stock`,
          level: `beginner`
        },
        {
          heading: `1.2 Every booking has an outcome`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `2. Turning arguments into typed values`,
      level: `intermediate`,
      estimatedWords: 493,
      subtopics: [
        {
          heading: `2.1 From text to a count`,
          level: `intermediate`
        },
        {
          heading: `2.2 When the parser itself refuses`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `3. Commands in a table`,
      level: `intermediate`,
      estimatedWords: 531,
      subtopics: [
        {
          heading: `3.1 Options that belong to one command`,
          level: `advanced`
        },
        {
          heading: `3.2 Help text that cannot be outdated`,
          level: `beginner`
        }
      ]
    },
    {
      heading: `4. Keeping the stock in a JSON file`,
      level: `intermediate`,
      estimatedWords: 526,
      subtopics: [
        {
          heading: `4.1 The first run has no file yet`,
          level: `beginner`
        },
        {
          heading: `4.2 Saving without a half-written file`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `5. Output for people and for programs`,
      level: `intermediate`,
      estimatedWords: 517,
      subtopics: [
        {
          heading: `5.1 Two channels: results and remarks`,
          level: `intermediate`
        },
        {
          heading: `5.2 Exit codes as a small union`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `6. Testing the tool from the inside out`,
      level: `advanced`,
      estimatedWords: 505,
      subtopics: [
        {
          heading: `6.1 Real files in a folder of their own`,
          level: `intermediate`
        },
        {
          heading: `6.2 One test through the front door`,
          level: `advanced`
        }
      ]
    }
  ],
  miniProjectTitle: `The finished stock tool`,
  exerciseCount: 4,
  interviewCount: 4
};
