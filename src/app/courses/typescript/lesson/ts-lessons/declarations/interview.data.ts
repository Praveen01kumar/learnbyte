import { TypeScriptReviewQuestion } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptReviewQuestion[] = [
  {
    question: `What is hoisting, and which functions are hoisted?`,
    answer: `Hoisting means that a declaration is processed before the code of its scope runs. Function declarations are hoisted with their body, so they can be called above their definition. Functions stored in const or let are not usable before their line has run, and with var the variable exists but holds undefined.`
  },
  {
    question: `When would you write a return type explicitly?`,
    answer: `On exported functions, on recursive functions, on functions with several return paths, and on never and assertion functions, where it is what makes them work. It moves errors from the callers to the function that caused them.`
  },
  {
    question: `What does a caller see of an overloaded function?`,
    answer: `Only the overload signatures. The implementation signature is not callable. The compiler picks the first matching overload from the top, and it does not verify that the body returns the right type for each of them.`
  },
  {
    question: `What is the difference between a type predicate and an assertion function?`,
    answer: `A type predicate, value is Type, returns a boolean and narrows inside the branch that tests it. An assertion function, asserts value is Type, returns nothing and throws on failure, so the narrowing applies to all code after the call.`
  }
];
