import { TypeScriptReviewQuestion } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptReviewQuestion[] = [
  {
    question: `When is the default of a type parameter used in a function call?`,
    answer: `Only if you did not write the argument and nothing could be inferred, neither from the values passed nor from the expected type of the result. A second case is a partially written list: as soon as you write one type argument, all missing ones are filled from their defaults without inference.`
  },
  {
    question: `Why must type parameters with defaults come last?`,
    answer: `Because arguments are assigned by position and there is no way to skip one. A required parameter after an optional one could never be given without the optional one, so the compiler refuses the declaration with TS2706.`
  },
  {
    question: `How does a default help with backwards compatibility?`,
    answer: `You can turn a fixed part of a public type into a parameter and set the old type as default. All existing annotations without the argument remain valid and mean the same as before, while new code can set something else.`
  },
  {
    question: `Should the default be unknown or any if you do not know the content?`,
    answer: `unknown. Those who omit the argument can store and pass the value but must check it before use, and are thereby reminded of the parameter. any switches off checking silently and spreads to everything derived from it.`
  }
];
