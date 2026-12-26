import { TypeScriptReviewQuestion } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptReviewQuestion[] = [
  {
    question: `What happens to TypeScript types at runtime?`,
    answer: `They are erased. Annotations, interfaces and type aliases leave no trace in the emitted JavaScript, so they cost nothing and cannot be inspected while the program runs. Runtime decisions have to use things that exist in JavaScript, such as typeof, instanceof with a class, or a property check. Enums, namespaces with values, parameter properties and decorators are the features that do emit code.`
  },
  {
    question: `Is TypeScript nominally or structurally typed?`,
    answer: `Structurally. A value is assignable when it has the members the target requires, whatever the types are named. Fresh object literals get an additional excess property check that catches typos. If you need two identical shapes to be incompatible, you brand them or use classes with private members.`
  },
  {
    question: `Can a program that compiles without errors still throw a TypeError?`,
    answer: `Yes. The type system is unsound on purpose. The usual sources are any, type assertions, unvalidated data from JSON or a network, and array reads past the end. Good codebases validate at the boundary, avoid any, and turn on strict plus noUncheckedIndexedAccess.`
  }
];
