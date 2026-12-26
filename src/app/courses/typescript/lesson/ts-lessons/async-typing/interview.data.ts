import { TypeScriptReviewQuestion } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptReviewQuestion[] = [
  {
    question: `What is a floating promise, and does the TypeScript compiler find it?`,
    answer: `A promise whose result nobody awaits, returns or handles. Following code runs too early, and a rejection has no handler, which ends a Node process by default. The compiler accepts such a line without comment. The typescript-eslint rule no-floating-promises reports it.`
  },
  {
    question: `How do you run asynchronous work in parallel but limited to n at a time?`,
    answer: `Start n workers that take the next item from a shared index in a loop, and wait for all workers with Promise.all. Results go into an array at the index of the item, so the order is kept. The counter needs no lock, as nothing can run between reading and increasing it.`
  },
  {
    question: `How does cancellation work with promises?`,
    answer: `Cooperatively. The caller creates an AbortController and passes its signal along. The working function checks signal.aborted or calls throwIfAborted between steps and listens for the abort event while waiting. It then rejects with signal.reason. A function that ignores the signal cannot be stopped.`
  },
  {
    question: `When would you pick Promise.any over Promise.race?`,
    answer: `When several sources can give the same answer and only success counts. any skips failures and rejects with an AggregateError only if all fail. race settles with the first outcome, even if that is an error, and so fits things like watching for a deadline.`
  },
  {
    question: `Why does an async callback in filter keep every element?`,
    answer: `filter calls the callback synchronously and tests its return value for truthiness. An async callback returns a promise, and an object is always truthy. The callback type allows any return value, so there is no compile error. Await all answers first and filter with the booleans.`
  }
];
