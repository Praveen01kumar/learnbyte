import { TypeScriptReviewQuestion } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptReviewQuestion[] = [
  {
    question: `What does import type guarantee that a normal import does not?`,
    answer: `That the import is erased from the output completely and that the names cannot be used as values. A normal import of something that is only used as a type is also dropped by tsc by default, but that depends on analysis and on compiler options. import type is explicit, works for tools that compile one file at a time, and cannot cause a runtime import cycle.`
  },
  {
    question: `How do verbatimModuleSyntax and isolatedModules differ?`,
    answer: `isolatedModules reports constructs that a single-file compiler could translate wrongly, such as exporting an imported interface without the word type. verbatimModuleSyntax changes the emit rule itself: imports and exports without the word type are kept as written, those with it are removed. It needs TypeScript 5.0 and replaces two older options.`
  },
  {
    question: `What is the type of the value returned by import("./file.js")?`,
    answer: `A promise of the module object, whose properties are the exports of the file. With a string literal path the compiler resolves the module and gives you exact types. With a path held in a variable the result is a promise of any, so checks are lost.`
  },
  {
    question: `Can you rename an export without breaking the files that use it?`,
    answer: `Yes. Export the declaration under the new and the old name with an export list, mark the old one as deprecated, move the callers over, then remove it. If the project is one repository, the rename command of the editor updates all imports in one step.`
  }
];
