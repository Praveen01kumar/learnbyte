import { TypeScriptReviewQuestion } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptReviewQuestion[] = [
  {
    question: `When should you write type arguments explicitly?`,
    answer: `If there is no value from which they can be inferred, such as with empty collections, if the first value is narrower than what is planned, or if you want the values to be checked against a certain type. In all other cases inference is preferable, as it follows changes to the data.`
  },
  {
    question: `Can you specify some type arguments and have the rest inferred?`,
    answer: `No. Once a list is written, inference is switched off for the call. Missing arguments are filled with defaults, and if there is none, it is an error. The usual workaround is a function that takes the written argument and returns a second function which infers the others.`
  },
  {
    question: `What is an instantiation expression?`,
    answer: `A generic function or class followed by type arguments but not called, for example Map<string, number> as a value. It exists since version 4.7. The value is the same function at runtime, but its type is fixed. It can be used to name specialised versions and, with typeof, to derive types.`
  },
  {
    question: `What is the difference between f<User>(x) and f(x) as User?`,
    answer: `The type argument is a requirement: x is checked against the signature with User. The assertion changes the type of the result after the event and is only checked roughly. Exception: if the type parameter appears only in the return type, the type argument is not checked against anything either.`
  }
];
