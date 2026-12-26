import { TypeScriptReviewQuestion } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptReviewQuestion[] = [
  {
    question: `What does T extends U mean in a type parameter list?`,
    answer: `That every type argument for T has to be assignable to U. In the body you may use whatever U offers, and the caller's exact type is preserved in T. It has nothing to do with class inheritance, since assignability is structural.`
  },
  {
    question: `Why use K extends keyof T instead of a parameter of type keyof T?`,
    answer: `Because K captures which key was passed. The return type T[K] is then the type of that one property. With keyof T alone the compiler only knows that it is one of the keys, and T[keyof T] is a union of all property types.`
  },
  {
    question: `What does "could be instantiated with a different subtype of constraint" mean?`,
    answer: `You try to use a value that satisfies the constraint where the exact type T is required. The caller may have chosen a T with more members or a narrower literal, and your value would not be one. Return the received value, spell out the real result type, or let the caller pass a function that creates a T.`
  },
  {
    question: `When do you need a recursive constraint such as T extends Ranked<T>?`,
    answer: `When the type's own members have to work with values of the same type, for example a comparison method. The constraint ensures that a T can be compared with a T, not just with some general base type. Passing a comparison function is often a simpler alternative.`
  }
];
