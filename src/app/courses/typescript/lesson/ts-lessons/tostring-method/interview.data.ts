import { TypeScriptReviewQuestion } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptReviewQuestion[] = [
  {
    question: `What does Array.prototype.toString do internally?`,
    answer: `It looks up join on the receiver and calls it without arguments. That yields the elements separated by commas. If there is no callable join, it falls back to Object.prototype.toString. null and undefined elements become empty text.`
  },
  {
    question: `Why does TypeScript not warn about [object Object]?`,
    answer: `Every object type has a toString method that returns a string, so the conversion is correct as far as types go. Whether the text is useful is not a question of types. The lint rule no-base-to-string from typescript-eslint covers the case.`
  },
  {
    question: `When is comparing arrays with toString acceptable?`,
    answer: `At most for flat arrays of numbers. Strings may contain commas, null and the empty string look alike, and nesting disappears. A comparison of length and elements is just as short and always right.`,
    code: `const first = [null, "a"];
const second = ["", "a"];
console.log(first.toString() === second.toString(), first[0] === second[0]);`
  },
  {
    question: `What is the difference between toString, join and JSON.stringify for arrays?`,
    answer: `toString is join with the default comma. join lets you choose the separator, and both lose types and nesting. JSON.stringify keeps the structure and can be parsed again, within the limits of JSON.`
  }
];
