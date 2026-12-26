import { TypeScriptReviewQuestion } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptReviewQuestion[] = [
  {
    question: `What does Lowercase<string> mean, and since when?`,
    answer: `Since TypeScript 4.8 it is a pattern type that contains all strings equal to their own lower case form. Literals are checked against it, plain string values are rejected. In earlier versions the expression was simplified to string and gave no protection.`
  },
  {
    question: `Why does toLowerCase() not return Lowercase<string>?`,
    answer: `The method is declared in the standard library as returning string, a declaration much older than the intrinsic types. You bridge the gap with a small helper that calls the method and asserts the result. Keeping it in one helper means there is one place to review.`,
    code: `function lower<T extends string>(text: T): Lowercase<T> {
  return text.toLowerCase() as Lowercase<T>;
}

const suffix: ".pdf" = lower(".PDF");
console.log(suffix);`
  },
  {
    question: `How would you type a case-insensitive lookup?`,
    answer: `Store the keys in one spelling and convert the requested name inside the function. For the signature, infer the literal T from the argument and accept it only when Lowercase<T> is a known key. The caller may write any casing, unknown names fail to compile, and dynamic strings have to go through a predicate first.`
  },
  {
    question: `What happens when two keys become equal after lower-casing?`,
    answer: `In a mapped type with an as clause the two properties merge into one whose type is the union of both value types. At runtime the last write wins. TypeScript reports nothing, so a conversion function should check for collisions itself.`
  }
];
