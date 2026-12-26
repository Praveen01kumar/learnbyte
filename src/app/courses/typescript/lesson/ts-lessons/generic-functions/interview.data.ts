import { TypeScriptReviewQuestion } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptReviewQuestion[] = [
  {
    question: `How do you type a function that wraps another function and keeps its signature?`,
    answer: `Capture the parameter list as a tuple and the return type separately: <Args extends unknown[], Result>(work: (...args: Args) => Result) => (...args: Args) => Result. The compiler infers both from the function you pass, so the wrapper has the same parameters, optional ones included, and the same result.`
  },
  {
    question: `Why can't a generic function return an object literal that satisfies the constraint?`,
    answer: `Because T may be a more specific type than the constraint. The caller could choose a type with additional members, and your literal does not have them. Return the value you received, spread it into the new object, or describe the real result with an intersection or a separate type.`
  },
  {
    question: `Why should an async retry helper take a function instead of a promise?`,
    answer: `A promise represents work that has already started and settles once. To try again you need a way to start the work again, and that is a function returning a promise. It also lets the helper catch synchronous errors and control when the first attempt begins.`
  },
  {
    question: `What is the difference between type F<T> = (x: T) => T and type F = <T>(x: T) => T?`,
    answer: `In the first, the type is chosen when F is named, so F<string> handles strings only. In the second, the function itself is generic and must work for whatever type each call supplies. A value of the second kind can be used where the first is expected, but not the other way round.`
  }
];
