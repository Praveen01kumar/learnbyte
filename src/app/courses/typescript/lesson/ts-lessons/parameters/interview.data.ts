import { TypeScriptReviewQuestion } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptReviewQuestion[] = [
  {
    question: `What is the difference between an optional and a default parameter?`,
    answer: `Callers may omit both. Inside the function an optional parameter has the type T | undefined and must be checked, while a parameter with a default has the type T, because the default replaces undefined. The question mark is erased at compile time, the default is real JavaScript.`
  },
  {
    question: `Does passing null trigger a default value?`,
    answer: `No. Only a missing argument or an explicit undefined does. null, 0, false and the empty string are passed through. Under strict, TypeScript rejects null for a parameter whose type does not include it.`
  },
  {
    question: `Why must optional parameters come after required ones?`,
    answer: `Arguments are matched by position, so the required one could not be reached if an earlier one were left out. TypeScript reports TS1016. A default before a required parameter is allowed, but callers then have to pass undefined to get it.`
  },
  {
    question: `When would you use param: T | undefined and not param?: T?`,
    answer: `When you want callers to state explicitly that there is no value. Omitting the argument is then an error, which protects against forgetting it.`
  },
  {
    question: `Is adding an optional parameter a breaking change?`,
    answer: `For direct calls, no. It can change behaviour when the function is passed as a callback and the caller supplies additional arguments, as map does with the index. An options object as the new parameter avoids most of these accidents.`
  }
];
