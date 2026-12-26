import { TypeScriptReviewQuestion } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptReviewQuestion[] = [
  {
    question: `What does Awaited<Promise<Promise<string>>> evaluate to, and why?`,
    answer: `To string. The type is recursive, so it keeps unwrapping until there is no then method left. That matches the runtime, where a promise never fulfils with another promise.`
  },
  {
    question: `Why combine Awaited with ReturnType?`,
    answer: `ReturnType of an async function is a promise type. Awaited removes the promise, so you get the type of the value that callers see after await. The usual form is Awaited<ReturnType<typeof fn>>.`
  },
  {
    question: `How does Awaited recognise a promise?`,
    answer: `Structurally. It checks for an object with a then method and takes the type of the first argument of its first callback. The class name does not matter, which is why PromiseLike and library-specific thenables work.`
  },
  {
    question: `Why does TypeScript say that T is not assignable to Awaited<T>?`,
    answer: `Because T might be a promise, and in that case a T is still wrapped while Awaited<T> is not. Await the value first, or change the signature so that T stands for the finished value and the parameter is a Promise<T>.`
  }
];
