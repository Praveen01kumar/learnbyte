import { TypeScriptReviewQuestion } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptReviewQuestion[] = [
  {
    question: `Which strings can typeof return?`,
    answer: `Eight: "string", "number", "bigint", "boolean", "symbol", "undefined", "object" and "function". TypeScript types the expression as the union of these literals, so comparing with anything else, for instance "array" or "null", is a compile error.`
  },
  {
    question: `Why does TypeScript still complain about null after typeof x === "object"?`,
    answer: `Because typeof null is "object" in JavaScript, and the checker follows the real behaviour. The narrowed type keeps null, and you remove it with an additional x !== null.`
  },
  {
    question: `Why does const kind = typeof value; if (kind === "string") not narrow value?`,
    answer: `The compiler recognises the direct comparison and, since 4.4, a boolean condition stored in a const. A stored typeof string is neither. Store the comparison result, or write switch (typeof value).`
  },
  {
    question: `Does typeof narrow an object by the kind of one of its properties?`,
    answer: `It narrows the property reference only. In a union of objects the other properties stay as they were. Use a literal tag to discriminate, or a user-defined predicate that names the full object type.`
  }
];
