import { TypeScriptReviewQuestion } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptReviewQuestion[] = [
  {
    question: `What is the difference between an ambient module declaration and a module augmentation?`,
    answer: `Both are written as declare module with a name. In a file without a top-level import or export, the statement declares a module, and the block is its complete description. In a file that is a module itself, it extends a module that already exists, and the block is merged into it. If there is no such module, you get TS2664.`
  },
  {
    question: `In which order does the compiler look for the types of a package import?`,
    answer: `First among ambient modules with exactly that name. Then it resolves the package and uses its own types or an @types package. Then it tries ambient patterns with an asterisk, where the longest prefix wins. If only JavaScript was found, it reports TS7016 under strict, and if nothing was found TS2307.`
  },
  {
    question: `What can a module augmentation not do?`,
    answer: `It cannot remove members, change the type of existing ones, or extend a type alias. It also creates no runtime code. New methods must be implemented separately, and a new export that you only declare fails when the program runs.`
  },
  {
    question: `Why should a member added to a library's request type be optional?`,
    answer: `Because the library creates the object without it. Only the requests that passed your own code have the value. If the type says it is always there, the compiler stops asking for a check exactly where one is needed.`
  }
];
