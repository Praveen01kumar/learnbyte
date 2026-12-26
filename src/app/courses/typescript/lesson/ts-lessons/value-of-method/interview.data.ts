import { TypeScriptReviewQuestion } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptReviewQuestion[] = [
  {
    question: `What does Number.prototype.valueOf do?`,
    answer: `It returns the primitive number that belongs to the receiver. For a primitive that is the same value, for a Number object the content. On any other receiver it throws a TypeError. Explicit calls are only useful when wrapper objects or numeric classes are involved.`
  },
  {
    question: `Why does TypeScript reject the subtraction of two Date objects?`,
    answer: `The arithmetic operators accept number, bigint, any and enum types. Date is an object type, so TS2362 and TS2363 are reported even though JavaScript would call valueOf. Use getTime() on both dates.`,
    code: `const start = new Date(Date.UTC(2024, 0, 1));
const end = new Date(Date.UTC(2024, 0, 31));
console.log((end.getTime() - start.getTime()) / 86_400_000);`
  },
  {
    question: `In which order are valueOf and toString called?`,
    answer: `It depends on the hint. Arithmetic and comparisons ask valueOf first. String(value) and template strings ask toString first. Binary plus and == use the default hint, which means valueOf first except for Date. A method under Symbol.toPrimitive replaces both.`
  },
  {
    question: `Do two objects with the same valueOf count as equal?`,
    answer: `No. Between two objects, == and === compare identity and call nothing. Only relational operators convert both sides. Provide an equals method, or compare the results of valueOf.`
  }
];
