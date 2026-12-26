import { TypeScriptReviewQuestion } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptReviewQuestion[] = [
  {
    question: `What is the difference between a constant and a computed enum member?`,
    answer: `The compiler can calculate a constant member from the source: literals, references to other constants and simple operators. A computed member contains an expression that must run, such as a function call. Constants are written into the output as finished values, computed members as code that is executed when the enum is created.`
  },
  {
    question: `Why does TS1061 appear on a member that comes after a function call?`,
    answer: `A member without an initialiser gets the previous value plus one. After a computed member the previous value is unknown while compiling, so automatic counting cannot continue. Give the member a value or move the computed ones to the end.`
  },
  {
    question: `Can a string enum contain computed values?`,
    answer: `Not from a function call. A computed member must be a number, otherwise TS18033 is reported. Strings may be assembled from constants with + or a template string, which counts as constant since TypeScript 5.0.`
  },
  {
    question: `Why are computed members forbidden in const enums?`,
    answer: `A const enum is inlined at every use and normally leaves no object behind. The compiler has to write the value into the code, so it must know it. That excludes anything that is only decided at run time, and results that are not finite are excluded too.`
  }
];
