import { TypeScriptReviewQuestion } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptReviewQuestion[] = [
  {
    question: `What is the difference between Pick and Omit?`,
    answer: `Pick lists the properties to keep, Omit the ones to drop. Pick checks the keys against the type, Omit accepts any key. When the base type grows, a Pick stays the same and an Omit grows with it, so Pick is the safer choice for data that leaves the system.`
  },
  {
    question: `How would you implement Pick yourself?`,
    answer: `As a mapped type: type MyPick<T, K extends keyof T> = { [P in K]: T[P] }. The constraint is needed for the lookup T[P], and because K comes from keyof T, optional and readonly modifiers are preserved.`
  },
  {
    question: `What does Pick return for an optional property?`,
    answer: `An optional property. Modifiers are copied. If you need the value to be there, wrap the result in Required, and make sure that the runtime value is checked as well.`
  },
  {
    question: `Does a function that returns Pick<User, "name"> filter the object?`,
    answer: `No. If the function returns the complete user, that compiles, and all fields are in the object. The type only restricts what the caller may read. For real filtering, build a new object with the chosen fields.`
  }
];
