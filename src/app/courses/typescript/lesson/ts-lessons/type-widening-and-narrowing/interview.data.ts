import { TypeScriptReviewQuestion } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptReviewQuestion[] = [
  {
    question: `What is the difference between type widening and type narrowing?`,
    answer: `Widening happens during inference: a literal such as "north" becomes string when it is stored somewhere changeable. Narrowing happens during control flow analysis: a union loses members after a test or an assignment. Widening is decided once at the declaration, narrowing is worked out for every position in the code.`
  },
  {
    question: `Why does const status = "open" have a different type from let status = "open"?`,
    answer: `The const can never hold another value, so the literal type "open" is accurate. The let is expected to change, so the compiler widens to string. In an object declared with const, the properties are changeable and widen as well.`
  },
  {
    question: `Why is a narrowed let not narrowed inside a callback?`,
    answer: `The callback runs at an unknown time, and the variable may have been assigned in between. The checker therefore begins with the declared type. With a const, or a parameter that is never reassigned, the value cannot change and the narrowing holds. From TypeScript 5.4 on, closures created after the last assignment keep it too.`
  },
  {
    question: `How can a variable end up with the type never after a check?`,
    answer: `If all assignments the compiler can see leave only undefined, and you then exclude undefined, nothing remains. It typically happens when the real assignment is inside a forEach callback, which the analysis of the outer function does not include.`
  }
];
