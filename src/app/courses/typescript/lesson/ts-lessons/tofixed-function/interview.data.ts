import { TypeScriptReviewQuestion } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptReviewQuestion[] = [
  {
    question: `Why does toFixed return a string instead of a number?`,
    answer: `Trailing zeros exist only in text. The numbers 2.5 and 2.50 are one and the same value, so a method that promises exactly two decimals has to return characters. In TypeScript this is visible in the declared return type, which is why assigning the result to a number fails at compile time.`
  },
  {
    question: `Why is (1.005).toFixed(2) equal to 1.00?`,
    answer: `The value 1.005 has no exact binary representation and is stored slightly below 1.005. toFixed rounds the stored value to the nearest hundredth, and that is 1.00. The rounding step is correct, the surprise was created when the literal was parsed. Working in whole cents avoids the question.`,
    code: `console.log((1.005).toFixed(20));
console.log((1.005).toFixed(2));`
  },
  {
    question: `Which toFixed problems can TypeScript not detect?`,
    answer: `Anything that depends on the value and not on the type. An argument outside 0 to 100 throws a RangeError, NaN and Infinity format as words, and a string hidden behind a wrong assertion fails with "toFixed is not a function". Range checks, Number.isFinite and validation at the edges cover these.`
  },
  {
    question: `How would you add up prices and show two decimals?`,
    answer: `Store each price as an integer number of cents, add the integers, and call toFixed(2) once on the total divided by 100. If the source gives decimals, convert each to cents with Math.round when it enters the system. Formatting never feeds back into the calculation.`
  }
];
