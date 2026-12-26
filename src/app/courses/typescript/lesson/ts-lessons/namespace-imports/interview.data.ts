import { TypeScriptReviewQuestion } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptReviewQuestion[] = [
  {
    question: `What do you get from import * as ns?`,
    answer: `An object that represents the module, with one property per exported value. In ES modules it is created by the engine: keys are sorted, there is no prototype, it cannot be extended, and its properties are live, read-only links to the module's variables. Exported types are reachable through the same name, but only in type positions.`
  },
  {
    question: `Why can a namespace import not be called, even if the package exports a function?`,
    answer: `Because the namespace is an object that contains the exports. The function is, at most, its default property. Old CommonJS interop without esModuleInterop returned module.exports itself, so calling it worked, and many old snippets still show it. Use a default import instead.`
  },
  {
    question: `How do you get a union type of all names a module exports?`,
    answer: `Import the module as a namespace and write keyof typeof ns. typeof gives the object type of the module, keyof its property names. Only values are included. If the module has a default export, the union also contains "default".`
  },
  {
    question: `Does import * as prevent tree shaking?`,
    answer: `Not by itself. When members are accessed with fixed names, bundlers can see what is used and drop the rest. Passing the namespace on, indexing it with a variable or looping over it forces them to keep all exports.`
  }
];
