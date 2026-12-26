import { TypeScriptReviewQuestion } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptReviewQuestion[] = [
  {
    question: `When is an object literal or a factory better than a class?`,
    answer: `If there is only one object, a literal is sufficient. If you want private state without this, or methods that can be passed on freely, a factory fits well. A class is the better choice for many instances with shared methods, for instanceof checks and for frameworks that expect classes.`
  },
  {
    question: `What does as const do to an object?`,
    answer: `It makes all properties readonly at every level, turns arrays into readonly tuples and keeps literal types instead of widening them. This happens only in the type system. For protection at runtime you need Object.freeze.`
  },
  {
    question: `How do you get a singleton in TypeScript?`,
    answer: `Export an object from a module. A module is evaluated once, so all importing files share the same object. A class with a private constructor and a static instance is rarely necessary.`
  },
  {
    question: `What does Object.create return for the type checker?`,
    answer: `any. The result is therefore unchecked. Annotate it, or place the call in a function with a declared return type, so that the rest of the program works with a real type.`
  }
];
