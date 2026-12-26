import { TypeScriptReviewQuestion } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptReviewQuestion[] = [
  {
    question: `Why is @types/node needed if Node runs JavaScript without it?`,
    answer: `Node needs nothing. The compiler does: its own libraries describe the language and the browser, not node:fs or process. @types/node adds those declarations, and nothing from it ends up in the output, so it is a development dependency. Its major version should match the Node version in production, because newer declarations describe functions an older runtime lacks.`
  },
  {
    question: `How do you turn process.env into safe settings?`,
    answer: `Read it once, at start-up, in a function that takes the environment as a parameter. Each value is string | undefined, so supply a default or fail, convert text into numbers and unions, and check the range. The function returns a readonly object which is passed to the modules. A wrong value stops the start with a message that names the variable.`
  },
  {
    question: `Why does __dirname compile and then fail in an ES module?`,
    answer: `The declarations contain it as a global because CommonJS modules have it, and a global declaration cannot depend on the module format of the file. At runtime the ES module loader does not provide it and you get a ReferenceError. Use import.meta.url with new URL, or import.meta.dirname from Node 20.11.`
  },
  {
    question: `What is the difference between process.exit(1) and process.exitCode = 1?`,
    answer: `process.exit ends the process at once, and pending writes or open requests are abandoned. Setting exitCode records the number and lets the event loop finish. In types, exit returns never and therefore narrows, while the assignment does not affect control flow, so you need an explicit return after it.`
  },
  {
    question: `Why should you use pipeline instead of pipe?`,
    answer: `pipe forwards data and handles a slow target, but an error in one stream does not close the others. pipeline destroys all of them, reports the first error, and the version in node:stream/promises can be awaited.`
  }
];
