import { TypeScriptReviewQuestion } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptReviewQuestion[] = [
  {
    question: `What is the difference between rest and spread?`,
    answer: `They use the same three dots in opposite directions. In a parameter list or a destructuring pattern, rest collects several values into an array or object. In a call or a literal, spread takes an array or object apart into individual values.`
  },
  {
    question: `How do you fix TS2556 for a spread argument?`,
    answer: `The function has a fixed number of parameters, and the array type does not guarantee a length. Give the array a tuple type or as const if the length is known, change the function to take a rest parameter, or pass the elements by index after a check.`
  },
  {
    question: `Why prefer rest parameters over the arguments object?`,
    answer: `Rest gives a real array with an element type, it is visible in the signature, and it works in arrow functions. arguments is only array-like, has untyped elements and hides from callers that additional arguments are accepted.`
  },
  {
    question: `What does Args extends unknown[] do in a wrapper function?`,
    answer: `It makes the compiler infer the parameter list of the wrapped function as a tuple. The wrapper can use the same tuple for its own rest parameter, so callers get exactly the checks of the original function.`
  }
];
