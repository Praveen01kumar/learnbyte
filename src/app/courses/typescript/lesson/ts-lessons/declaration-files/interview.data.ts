import { TypeScriptReviewQuestion } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptReviewQuestion[] = [
  {
    question: `When should you write a .d.ts file by hand?`,
    answer: `When the implementation is JavaScript and stays JavaScript. For TypeScript sources, let tsc generate the file with the declaration option, since a handwritten copy goes out of date. If the JavaScript is yours, JSDoc types plus generated declarations are a third way that keeps both in one place.`
  },
  {
    question: `Why does a package with a types field still give TS7016 for some users?`,
    answer: `Because it also has an exports field. Under node16, nodenext and bundler resolution, exports takes precedence and the top-level types field is not used. The entry in the export map needs its own types condition, or a .d.ts file with the same name next to the JavaScript file.`
  },
  {
    question: `What is the difference between export = and export default in a declaration?`,
    answer: `export = says that the module itself is this value, which matches module.exports = value. export default says that the module object has a property named default. Mixing them up leads to calls that compile and fail, or to calls that are rejected although they would work.`
  },
  {
    question: `Is adding a value to a returned union a breaking change?`,
    answer: `For users who handle all the members exhaustively, yes: their never check stops compiling, and their code really has no branch for the new value. Treat it as a major change, or announce from the start that the union will grow. Adding a member to a union that you only accept is harmless.`
  }
];
