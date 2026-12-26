import { TypeScriptReviewQuestion } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptReviewQuestion[] = [
  {
    question: `How does toExponential differ from toPrecision?`,
    answer: `toExponential always uses exponent notation, and its argument counts the digits behind the point of the mantissa. toPrecision counts all significant digits and uses exponents only for very small values or when the integer part has more digits than requested. toExponential(2) shows as many significant digits as toPrecision(3).`,
    code: `const mass = 1234.5;
console.log(mass.toExponential(2), mass.toPrecision(3), mass.toPrecision(5));`
  },
  {
    question: `How do you get the exponent of a number?`,
    answer: `Call toExponential() without an argument, split at the e and convert the second part to a number. Math.floor(Math.log10(Math.abs(value))) is faster and can be off by one just below a power of ten. Zero and non-finite values need separate treatment.`
  },
  {
    question: `Which errors in a call to toExponential does the compiler find?`,
    answer: `Arguments of a wrong type, calls on possibly undefined values, calls on bigint, and use of the result as a number. It does not find digit counts outside 0 to 100, which throw a RangeError, nor NaN and Infinity.`
  },
  {
    question: `Why does the method return a string?`,
    answer: `Because notation is a property of text. A number in memory has no notation, 1500 and 1.5e+3 are the same value. Converting back is possible with Number, apart from the digits that rounding removed.`
  }
];
