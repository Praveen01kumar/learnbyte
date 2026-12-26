import { TypeScriptReviewQuestion } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptReviewQuestion[] = [
  {
    question: `What is the difference between a tuple and an array type?`,
    answer: `An array type has one element type and an unknown length. A tuple has a type for each position and, unless it contains a rest element, a known length. Both are ordinary arrays at runtime.`
  },
  {
    question: `Can the length of a tuple change although the type is fixed?`,
    answer: `Yes. A mutable tuple still offers push and pop, and calling them does not change the type. Declaring the tuple readonly removes these methods.`
  },
  {
    question: `Why does a function returning [value, setter] need an annotation?`,
    answer: `An array literal is inferred as an array of the union of its elements. A return type or as const makes it a tuple, so that the caller gets the right type for each destructured variable.`
  },
  {
    question: `What are variadic tuple types used for?`,
    answer: `They spread one tuple type parameter inside another, as in [...A, ...B]. This types functions that combine or transform argument lists, such as wrappers, partial application and concat, without a list of overloads.`
  }
];
