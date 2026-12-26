import { TypeScriptReviewQuestion } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptReviewQuestion[] = [
  {
    question: `What is an index signature and when do you need one?`,
    answer: `It describes all properties of a certain key type at once, for example { [word: string]: number }. You need it for plain objects whose keys are only known at runtime, such as JSON dictionaries. When the keys are known, a union with a mapped type or Record is more precise.`
  },
  {
    question: `Why does reading a missing key not produce a compiler error?`,
    answer: `By default TypeScript gives every lookup the declared value type, whether or not the key exists. That is a deliberate simplification. noUncheckedIndexedAccess adds undefined to such reads, and so does writing | undefined into the value type.`
  },
  {
    question: `Why can an interface value not be passed to a parameter with an index signature?`,
    answer: `Interfaces can be extended by declaration merging, so TypeScript does not assume that all of their properties are known. Type aliases and object literals get an implicit index signature if their known properties fit. Using a type alias or spreading the value into a new object solves it.`
  },
  {
    question: `How do string and number signatures interact?`,
    answer: `JavaScript turns numeric keys into strings, so an entry reached by number is also reachable by string. The number signature's value type must therefore be assignable to the string signature's value type. Violations are reported as TS2413.`
  }
];
