import { TypeScriptReviewQuestion } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptReviewQuestion[] = [
  {
    question: `What value does an enum member get if you do not provide one?`,
    answer: `The value of the previous member plus one, or 0 if it is the first. The compiler does not check whether that number is already used, so a manual value in the middle can cause duplicates further down.`
  },
  {
    question: `Why can you assign a number variable to a numeric enum?`,
    answer: `The type system allows it so that computed values, above all combinations of bit flags, can be stored in enum variables. The price is that an invalid number passes unnoticed. Since TypeScript 5.0 literal values outside the enum are rejected, but variables of type number are still accepted.`
  },
  {
    question: `How do bit flags work and how do you test one?`,
    answer: `Every flag uses one bit, so its value is a power of two. You combine with |, test with (value & flag) === flag, and remove with value & ~flag. The brackets in the test are required because comparison binds tighter than the bitwise operator.`
  },
  {
    question: `How would you change a numeric enum whose values are stored in a database?`,
    answer: `Leave the existing numbers alone, write them out explicitly, and give new members numbers that were never used. Do not reuse the number of a deleted member. If the order in the enum used to carry meaning, introduce a separate rank instead of renumbering.`
  }
];
