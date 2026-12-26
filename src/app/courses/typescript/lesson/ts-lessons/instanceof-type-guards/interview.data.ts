import { TypeScriptReviewQuestion } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptReviewQuestion[] = [
  {
    question: `How does instanceof work at runtime?`,
    answer: `It takes the prototype property of the right operand and searches for that object in the prototype chain of the left operand. Primitives give false. If the right operand defines Symbol.hasInstance, that method decides instead.`
  },
  {
    question: `Why can you not use instanceof with an interface?`,
    answer: `Interfaces are erased during compilation, so there is no object to compare prototypes with. TypeScript reports TS2693. Use a class, a tag property, or a user-defined predicate.`
  },
  {
    question: `A value typed as a class fails instanceof. How can that be?`,
    answer: `Type compatibility is structural, so an object literal or parsed JSON asserted to the class type is accepted without ever passing through the constructor. Other causes are a second copy of the class, another realm, or a custom error compiled to ES5.`
  },
  {
    question: `When do you prefer a discriminated union over instanceof?`,
    answer: `When the alternatives are plain data, cross a serialisation boundary, or should be checked for completeness in a switch. Classes and instanceof fit objects with behaviour and private state, and errors.`
  }
];
