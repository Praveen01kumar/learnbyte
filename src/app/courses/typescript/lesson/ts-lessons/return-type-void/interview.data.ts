import { TypeScriptReviewQuestion } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptReviewQuestion[] = [
  {
    question: `What is the difference between void and undefined as a return type?`,
    answer: `undefined is a concrete value that callers may rely on. void says that the result carries no meaning and must not be used. undefined can be assigned to void, but a void result cannot be assigned to undefined. On TypeScript 5.0 a function declared to return undefined also needs a return statement.`
  },
  {
    question: `Why can you assign () => 5 to a variable of type () => void?`,
    answer: `Because for function types, a void return means that the caller ignores the result. A function that returns something can be used that way without harm, so the checker skips the return type comparison. If you annotate the function itself with : void, the body is checked and returning 5 is an error.`
  },
  {
    question: `What goes wrong if you pass an async function to forEach?`,
    answer: `forEach expects a callback returning void, so the promise is accepted and dropped. The loop ends before the work is done, and rejections are not handled by any surrounding try/catch. Use for...of with await, or Promise.all with map.`
  },
  {
    question: `When do you need Promise<void> explicitly?`,
    answer: `When you create a promise by hand and call resolve without an argument. Without a type argument or a contextual type, T is inferred as unknown and resolve() is reported as TS2794. For async functions the annotation is optional but useful on exported ones.`
  }
];
