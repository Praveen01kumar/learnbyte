import { TypeScriptReviewQuestion } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptReviewQuestion[] = [
  {
    question: `When do you choose an abstract class over an interface?`,
    answer: `When the subclasses share real code or state, or when a base class should fix a sequence of steps. An interface suffices if you only need a contract. It emits nothing, and a class can implement several of them but extend only one class.`
  },
  {
    question: `What does the Liskov substitution principle demand?`,
    answer: `Every object of a subclass must be usable where the base class is expected, without surprising the calling code. TypeScript checks signatures, but not whether an override throws unexpectedly, ignores calls or requires more than the parent did.`
  },
  {
    question: `What is the difference between private and protected?`,
    answer: `A private member can be used only in the class that declares it. A protected one can also be used in subclasses, though only through instances of that subclass. Both are compile-time rules.`
  }
];
