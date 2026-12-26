import { TypeScriptReviewQuestion } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptReviewQuestion[] = [
  {
    question: `How does the type operator typeof differ from the JavaScript operator?`,
    answer: `The JavaScript operator runs and returns one of eight strings. The type operator stands in a type position, returns the static type of a variable or property, and is erased. Position alone decides which one applies.`
  },
  {
    question: `Why is as const often used together with typeof?`,
    answer: `typeof returns the stored type of a variable. Without as const, properties and array elements are widened to string or number. as const keeps the literals, so that unions can be derived from them.`
  },
  {
    question: `What is the difference between Kettle and typeof Kettle for a class?`,
    answer: `Kettle as a type is an instance. typeof Kettle is the class itself, with construct signature and static members. Functions that receive a class and create objects from it need the second.`
  },
  {
    question: `When would you not derive a type from a value?`,
    answer: `When the type is a contract others rely on, when it describes data from outside, when the value contains empty arrays or null, or when the structure is recursive. A named interface is clearer in these cases, and its changes are deliberate.`
  }
];
