import { TypeScriptReviewQuestion } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptReviewQuestion[] = [
  {
    question: `What is the difference between toFixed(2) and toPrecision(2)?`,
    answer: `toFixed(2) gives two digits after the decimal point, however large the number is. toPrecision(2) gives two significant digits in total and may use exponent notation. For 1234.5 the results are 1234.50 and 1.2e+3.`,
    code: `const amount = 1234.5;
console.log(amount.toFixed(2), amount.toPrecision(2));`
  },
  {
    question: `When does toPrecision return exponent notation?`,
    answer: `When the power of ten of the leading digit is below -6, or when it is equal to or greater than the precision. In practice: when the integer part has more digits than you asked for, or when the value is smaller than one millionth. Rounding is applied before the test, so 999.6 with three digits also ends up in exponent form.`
  },
  {
    question: `Why is toPrecision(15) used to clean up results such as 0.1 + 0.2?`,
    answer: `Doubles preserve any decimal with up to fifteen significant digits. Errors from a few operations sit behind that, so rounding to fifteen digits and converting back to number gives the expected decimal. It is not suitable for integers with sixteen digits, which it would alter.`
  },
  {
    question: `What does TypeScript check about the call?`,
    answer: `That the receiver is a number, that the argument is a number or undefined, and that you treat the result as a string. The range from 1 to 100 is not part of the type. You can narrow it yourself with a union of literals or a check at the edge.`
  }
];
