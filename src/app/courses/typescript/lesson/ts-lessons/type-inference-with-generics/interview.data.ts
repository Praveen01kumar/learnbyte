import { TypeScriptReviewQuestion } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptReviewQuestion[] = [
  {
    question: `How does TypeScript infer a type argument for a call?`,
    answer: `It compares the parameter types with the argument types structurally and records a candidate at each occurrence of the type parameter. Arguments without a need for context come first, then callbacks from left to right, and the expected type of the result adds evidence of lower rank. From the candidates it chooses one type, substitutes it and checks all arguments.`
  },
  {
    question: `Why does a call with a string and a number not infer string | number?`,
    answer: `Because one type parameter used twice expresses that both values belong together. The compiler looks for a candidate that covers the others and reports an error if there is none. If you want a union, supply it explicitly or declare two type parameters.`
  },
  {
    question: `What is a context-sensitive function and why does it matter for inference?`,
    answer: `It is a function expression with at least one parameter without annotation. Its parameters are typed from the call, so it is examined only after other arguments have supplied the type. If a type parameter has no candidate at that point, it is fixed as unknown, and later callbacks cannot change it.`
  },
  {
    question: `How can you prevent a parameter from influencing inference before TypeScript 5.4?`,
    answer: `Use the intersection T & {} in that position, introduce a second type parameter bounded by the first, or wrap the type in a deferred conditional type. Each keeps the check but takes the candidate away. From 5.4 on, the built-in NoInfer<T> states the intent directly.`
  }
];
