import { TypeScriptReviewQuestion } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptReviewQuestion[] = [
  {
    question: `What can you do with a value of type A | B without narrowing?`,
    answer: `Use everything that A and B share: common properties, whose types are joined, common methods with compatible signatures, and passing it to anything that accepts both. All else requires a check first.`
  },
  {
    question: `What is the difference between (string | number)[] and string[] | number[]?`,
    answer: `The first is an array with mixed elements. The second is an array whose elements all have the same type, although you do not know which. Pushing a string is allowed on the first and an error on the second.`
  },
  {
    question: `Why is { mode: "dark" } not assignable to a property of type "dark" | "light" after it was stored in a variable?`,
    answer: `The property could be changed later, so inference widens it to string. An annotation, as const or satisfies keeps the literal type.`
  },
  {
    question: `How do you loop over the members of a union?`,
    answer: `You cannot, because types are erased. Define an array with as const, loop over the array and derive the union from it with typeof and an index of number.`
  }
];
