import { TypeScriptReviewQuestion } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptReviewQuestion[] = [
  {
    question: `What is contextual typing?`,
    answer: `It is inference from the outside to the inside. The position of an expression has an expected type, and that type determines the parameters of a function expression and the precision of literals and tuples. Regular inference goes the other way, from the value to the variable.`
  },
  {
    question: `Why does a callback lose its parameter types when you move it into a variable?`,
    answer: `The variable declaration is checked by itself and has no expected type. The later use is not considered. Give the variable a function type, or annotate the parameters.`
  },
  {
    question: `Can a callback have fewer or more parameters than the expected function type?`,
    answer: `Fewer is allowed, because JavaScript ignores additional arguments. More required parameters are an error, since the caller would never provide them.`
  },
  {
    question: `Why can the order of properties matter in a generic call?`,
    answer: `Functions that need a context are processed from left to right. If a consumer stands before the producer that would determine the type parameter, the parameter is still unknown at that moment. Put the producer first, or make sure that it needs no context.`
  }
];
