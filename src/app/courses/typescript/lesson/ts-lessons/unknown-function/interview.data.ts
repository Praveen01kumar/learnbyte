import { TypeScriptReviewQuestion } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptReviewQuestion[] = [
  {
    question: `What is the difference between a parameter of type any and one of type unknown?`,
    answer: `Callers notice none, because both accept everything. Inside the function any allows every operation without a check and passes that on to all derived values. unknown allows only operations that work for each value, until you have narrowed it. Errors are thus found in the function that makes the assumption.`
  },
  {
    question: `Why does a function with a string parameter not fit (value: unknown) => void?`,
    answer: `The type states that the function may be called with anything. A function that needs a string cannot keep that promise. Parameters are compared in the opposite direction under strictFunctionTypes. The other way round it works: a function that accepts unknown fits wherever a (value: string) => void is wanted.`
  },
  {
    question: `Why is the variable in a catch block unknown, and why can you not give it the type Error?`,
    answer: `Any value can be thrown, and types are not available at runtime for choosing a catch block. A concrete annotation would be an unchecked claim, so TypeScript allows only any and unknown. Since 4.4 strict makes unknown the default through useUnknownInCatchVariables.`
  },
  {
    question: `What is wrong with function load<T>(url: string): Promise<T>?`,
    answer: `T occurs only in the result. Nothing inside the function relates to it, therefore the call load<User>(...) is an assertion without a check. Better are Promise<unknown>, or an additional parameter that converts unknown into T, so that T is backed by code that runs.`
  },
  {
    question: `What do you know after typeof value === "function"?`,
    answer: `Only that it can be called. The narrowed type is Function, whose calls accept any arguments and return any. Number and types of the parameters and the kind of result remain unknown. You should treat the return value as unknown and check it.`
  }
];
