import { TypeScriptReviewQuestion } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptReviewQuestion[] = [
  {
    question: `What is the difference between export { x } from "./a.js" and importing x and exporting it?`,
    answer: `For importers there is none. Inside the file there is: the combined form creates no local binding, so you cannot use x there. It also shows the intention and leaves no import that a linter would call unused.`
  },
  {
    question: `What happens when two export * statements provide the same name?`,
    answer: `TypeScript reports TS2308 in the file with the stars. In plain ES modules the name is left out of the exports, and importing it is a SyntaxError. In CommonJS output, the first star wins. You resolve it with an explicit export for that name, which takes precedence over stars.`
  },
  {
    question: `Why can a barrel file slow an application down?`,
    answer: `Because loading it loads every module it refers to. Node and test runners cannot skip any. Production bundlers can remove unused modules if they are free of side effects, development servers often do not. Large barrels also make import cycles more likely and give the type checker longer chains to follow.`
  },
  {
    question: `How do you re-export a type correctly when isolatedModules is on?`,
    answer: `Use export type { Name } from the path, or mark the name with type inside a mixed list. Without the word, tsc reports TS1205. For everything in a module at once, TypeScript 5.0 offers export type * from.`
  }
];
