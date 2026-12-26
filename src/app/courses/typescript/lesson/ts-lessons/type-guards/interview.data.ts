import { TypeScriptReviewQuestion } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptReviewQuestion[] = [
  {
    question: `What is a type guard in TypeScript?`,
    answer: `Any runtime check that the compiler can use to narrow a type: typeof comparisons, instanceof, in, equality, truthiness, Array.isArray, calls to functions with a predicate return type, and calls to assertion functions. The check is ordinary JavaScript. The narrowing is what the compiler concludes from it.`
  },
  {
    question: `What is the difference between a type guard and a type assertion?`,
    answer: `A guard looks at the value while the program runs, so the narrowed type rests on evidence. An assertion with as produces no code at all and the compiler takes your word for it. If the value turns out to be something else, the guard sends it to another branch, while the assertion lets it through to fail later.`
  },
  {
    question: `When would you choose an assertion function over a predicate?`,
    answer: `When a failed check means the program cannot sensibly go on. An assertion function throws and lets the following code run without nesting. A predicate returns a boolean and suits situations where both outcomes are normal and need handling.`
  },
  {
    question: `Why can narrowing be lost inside a callback?`,
    answer: `Because the callback may run after the variable was reassigned. TypeScript 5.0 does not carry the narrowing of a let variable, or of a reassigned parameter, into functions defined later. Copying the value to a const after the check fixes it, since the copy cannot change.`
  }
];
