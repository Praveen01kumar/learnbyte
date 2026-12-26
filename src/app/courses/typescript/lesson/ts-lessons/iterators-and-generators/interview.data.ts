import { TypeScriptReviewQuestion } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptReviewQuestion[] = [
  {
    question: `What is the difference between an iterable and an iterator?`,
    answer: `An iterable can start a run: it has a Symbol.iterator method. An iterator is the run: it has next and remembers the position. Arrays are iterable but not iterators. Generators are both, which is why they can be looped over, but only once.`
  },
  {
    question: `What do the three type parameters of Generator mean?`,
    answer: `The first is the type of the yielded values, the second the type of the value from return, and the third the type of what next may pass in. In TypeScript 5.0 the last two default to any and unknown. For a simple producer, Generator<T, void, undefined> is a precise annotation.`
  },
  {
    question: `Why does for...of not show the return value of a generator?`,
    answer: `The loop ends as soon as done is true and does not look at the value of that result. Spread and Array.from behave the same. You see the value if you call next yourself or if you delegate with yield*, whose result is precisely this value.`,
    code: `function* tickets(): Generator<number, string, undefined> {
  yield 101;
  return "sold out";
}

function* office(): Generator<number | string, void, undefined> {
  const message = yield* tickets();
  yield message;
}

console.log([...tickets()], [...office()]);`
  },
  {
    question: `When would you choose a generator over returning an array?`,
    answer: `When the consumer may stop early, when the input is too large to hold in memory, when the sequence has no end, or when the data arrives step by step. If the result is small and needed completely, possibly several times, an array is easier to use, has a length and can be inspected in the debugger.`
  }
];
