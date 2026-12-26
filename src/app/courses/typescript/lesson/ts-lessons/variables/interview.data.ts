import { TypeScriptReviewQuestion } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptReviewQuestion[] = [
  {
    question: `What is the difference between let, const and var?`,
    answer: `let and const are scoped to the block and cannot be read before their declaration has run. const additionally forbids reassignment and needs an initial value. var is scoped to the function, is hoisted with the value undefined, and may be declared repeatedly. In TypeScript const also produces narrower inferred types and keeps narrowing inside arrow functions.`
  },
  {
    question: `Is a const object immutable?`,
    answer: `No. Only the binding is constant. Properties can change unless the type marks them readonly, which is a compile-time rule, or the object is frozen, which is a runtime rule for its top level.`
  },
  {
    question: `What does "Variable is used before being assigned" mean?`,
    answer: `It is TS2454. The variable was declared without a value, its type does not include undefined, and there is at least one path to the read that never assigns. The right fix is to handle the missing path, not to add a meaningless initial value.`
  },
  {
    question: `Why does narrowing disappear inside a callback?`,
    answer: `Because the callback may run after the variable has changed. For a let the compiler in 5.0 goes back to the declared type inside the function. Copy the value to a const after the check and use that copy, since a const can never change.`
  }
];
