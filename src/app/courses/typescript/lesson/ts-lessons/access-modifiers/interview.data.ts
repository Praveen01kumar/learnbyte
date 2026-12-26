import { TypeScriptReviewQuestion } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptReviewQuestion[] = [
  {
    question: `What is the difference between private and #private?`,
    answer: `private is a TypeScript keyword that is checked at compile time and erased. The property remains reachable at runtime, for example with brackets or in JSON. A # field is part of JavaScript and enforced by the engine. It cannot be accessed from outside the class body and does not collide with names in subclasses.`
  },
  {
    question: `Can a method access private members of another object of the same class?`,
    answer: `Yes. The rule is tied to the class and not to the instance. That is what makes methods such as equals or merge possible without publishing the data.`
  },
  {
    question: `Why can an object literal not be assigned to a class with a private field?`,
    answer: `Because private members are compared by origin. The member has to come from the same declaration, and a literal cannot provide that. Often an interface with only the needed public members is the better parameter type.`
  },
  {
    question: `What is an invariant, and what do modifiers have to do with it?`,
    answer: `An invariant is a condition that holds for an object at all times, for example that an amount is never negative. Private state and checking methods ensure that no code outside can violate the condition, so it has to be verified in one place only.`
  }
];
