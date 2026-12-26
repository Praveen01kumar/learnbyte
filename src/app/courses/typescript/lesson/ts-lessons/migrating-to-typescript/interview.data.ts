import { TypeScriptReviewQuestion } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptReviewQuestion[] = [
  {
    question: `How do you migrate a large JavaScript project without stopping feature work?`,
    answer: `Let the compiler read the existing files with allowJs, write new files in TypeScript, and convert old ones in small pull requests. Begin with files that many others import and that have few imports themselves. Keep the module output as it is, count the remaining errors and any types, and let CI prevent these numbers from rising.`
  },
  {
    question: `What is the difference between allowJs and checkJs?`,
    answer: `allowJs makes JavaScript files part of the program: they can be imported, their types are inferred, and they are emitted. checkJs additionally reports errors in them. A single file can opt in with @ts-check or opt out with @ts-nocheck.`
  },
  {
    question: `Why can replacing module.exports = fn with export default break the application?`,
    answer: `In CommonJS output, export default sets a property called default on the exports object. Old callers use the result of require as a function and now receive an object. Use export = to keep the old contract, or change all callers together with the file.`
  },
  {
    question: `What does esModuleInterop change?`,
    answer: `It allows a default import from CommonJS modules and makes the output wrap the require call in a helper, so that module.exports is available as default. It also makes import * as return a plain namespace object, which cannot be called. Both effects follow the behaviour of ES modules.`
  }
];
