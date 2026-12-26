import { TypeScriptReviewQuestion } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptReviewQuestion[] = [
  {
    question: `In which order are fields and constructor bodies executed with inheritance?`,
    answer: `Base field initialisers, base constructor body, derived field initialisers, then the remainder of the derived constructor body after super. A method that the base constructor calls and the derived class overrides therefore runs before the derived fields exist.`
  },
  {
    question: `What does strictPropertyInitialization check?`,
    answer: `That each field without an initialiser, whose type does not include undefined, is assigned on every path through the constructor. It analyses only the constructor, so assignments in a method called from there do not count. Violations are reported as TS2564.`
  },
  {
    question: `How do constructor overloads work?`,
    answer: `You declare several constructor signatures and one implementation. Callers only see the signatures, and the implementation must be compatible with each of them and tell the cases apart at runtime. There is still a single constructor in the emitted JavaScript.`
  },
  {
    question: `Why make a constructor private?`,
    answer: `To force creation through static factories. That gives you validation that cannot be skipped, meaningful names, asynchronous set-up and the option to reuse instances. It is a compile-time rule only and leaves no trace in the JavaScript.`
  }
];
