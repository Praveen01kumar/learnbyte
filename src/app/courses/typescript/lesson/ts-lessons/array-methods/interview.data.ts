import { TypeScriptReviewQuestion } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptReviewQuestion[] = [
  {
    question: `Why does filter not remove undefined from the type?`,
    answer: `In TypeScript 5.0 the ordinary version of filter returns T[], and a callback with a boolean result carries no type information. A callback with a type predicate such as value is number selects the other version, which returns the narrower array. Since 5.5 the compiler can infer simple predicates.`
  },
  {
    question: `Which array methods change the array?`,
    answer: `push, pop, shift, unshift, splice, sort, reverse, fill and copyWithin. All of them are missing on ReadonlyArray, so a readonly parameter prevents their use at compile time. map, filter, slice, concat, flat and flatMap create new arrays.`
  },
  {
    question: `How does TypeScript determine the type of a reduce call?`,
    answer: `From the initial value, or from an explicit type argument. Without an initial value the accumulator has the element type. An empty object or an empty array as a start needs a type argument, as nothing useful can be inferred from it.`,
    code: `const spans = [4, 9, 2];
const doubled = spans.reduce<number[]>((list, span) => {
  list.push(span * 2);
  return list;
}, []);
console.log(doubled.join(" "));`
  },
  {
    question: `What is wrong with an async callback in filter?`,
    answer: `The callback returns a promise, and every promise is truthy, so all elements are kept. Resolve the checks first with Promise.all and map, and then filter synchronously by the results.`
  }
];
