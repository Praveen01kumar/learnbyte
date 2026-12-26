import { TypeScriptReviewQuestion } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptReviewQuestion[] = [
  {
    question: `What does T extends U ? X : Y evaluate, and when?`,
    answer: `It checks whether T is assignable to U and picks X or Y. If T is concrete, that happens as soon as the type is used. If it still depends on an open type parameter, the whole expression stays deferred until a type argument is known.`
  },
  {
    question: `What makes a conditional type distributive?`,
    answer: `The type on the left of extends must be a bare type parameter and the argument must be a union. Each member is then checked separately and the results are united. Wrapping the parameter, usually as [T] extends [U], turns it off.`
  },
  {
    question: `Why does T extends never ? true : false return never for never?`,
    answer: `never is the empty union. Distribution runs once per member, there are no members, and joining zero results gives never. Use [T] extends [never] to test for it.`
  },
  {
    question: `Why can you not return a value directly from a function with a conditional return type?`,
    answer: `Narrowing the parameter's value does not narrow the type parameter, so the return type remains unresolved and nothing can be shown to be assignable to it. Use a single assertion, overloads, or an indexed lookup type, which the checker can follow better.`
  }
];
