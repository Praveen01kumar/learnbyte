import { TypeScriptReviewQuestion } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptReviewQuestion[] = [
  {
    question: `What does the non-null assertion operator compile to?`,
    answer: `To nothing. value!.name becomes value.name. It only changes the type that the compiler assigns to the expression, by removing null and undefined. If the value is missing, the program behaves as it would in plain JavaScript.`
  },
  {
    question: `How does value! differ from value?.?`,
    answer: `Optional chaining is JavaScript and does something at runtime: it stops and returns undefined if the left side is null or undefined. The result type includes undefined. The assertion does nothing at runtime and removes undefined from the type. One handles the missing case, the other denies it.`
  },
  {
    question: `What is wrong with user?.address! at the end of a chain?`,
    answer: `The optional chain produces undefined if user is missing, and the mark removes that undefined from the type. The compiler believes there is always an address, although the code just made provision for the opposite. If the mark stands within the chain, as in user?.address!.city, the short circuit stays intact and the result still includes undefined.`
  },
  {
    question: `When would you accept a non-null assertion in a code review?`,
    answer: `If the proof stands directly beside it and nothing can change the value in between, or in tests, where a crash equals a failed test. I would ask for a comment with the reason, and check first whether a const, a default or a better type makes it unnecessary.`
  }
];
