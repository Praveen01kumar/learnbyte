import { TypeScriptReviewQuestion } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptReviewQuestion[] = [
  {
    question: `What does strictNullChecks change in the type system?`,
    answer: `It makes null and undefined types of their own that are no longer part of every other type. A value that can be absent needs a union with null or undefined, and you must narrow that union before using the value. Optional properties and parameters get undefined added to their type automatically.`
  },
  {
    question: `Why does narrowing disappear inside a callback?`,
    answer: `The callback may run later, after the variable was reassigned. For a let that is assigned somewhere else, the checker therefore uses the declared type inside the callback. A const cannot be reassigned, so its narrowed type is kept. Copying the checked value into a const is the standard fix on TypeScript 5.0.`
  },
  {
    question: `When is value == null better than value === undefined?`,
    answer: `When null and undefined should be treated alike, for instance for data from an API where either may turn up. The loose comparison matches exactly those two values and nothing else, and the checker narrows both away. If the two mean different things in your model, compare strictly.`
  },
  {
    question: `Why does map.has(key) not remove undefined from map.get(key)?`,
    answer: `They are separate method calls with no link in their types. The declaration of get always returns V | undefined, and the checker does not model what has has established. Call get once, store the result in a const and test that.`
  }
];
