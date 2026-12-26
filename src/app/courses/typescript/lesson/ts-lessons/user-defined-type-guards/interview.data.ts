import { TypeScriptReviewQuestion } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptReviewQuestion[] = [
  {
    question: `What does value is T mean as a return type?`,
    answer: `The function returns a boolean, and the compiler may narrow the argument named value to T when the result is true and exclude T when it is false. It has no effect at runtime and the body is not verified against it.`
  },
  {
    question: `What is the difference between value is T and asserts value is T?`,
    answer: `The first belongs to a function that returns a boolean and narrows inside conditions. The second belongs to a function that returns nothing and throws on failure, and it narrows everything after the call.`
  },
  {
    question: `Why should a predicate be true for every value of its type?`,
    answer: `Because the false branch excludes the type. If a guard for string returns false for some strings, the compiler believes that the value is not a string there, and you can end up with code that is well typed and wrong.`
  },
  {
    question: `What causes error TS2775?`,
    answer: `An assertion function was called through a name without an explicit type annotation, usually a const with an arrow function. Use a function declaration, or annotate the const with a function type that contains the asserts clause.`
  }
];
