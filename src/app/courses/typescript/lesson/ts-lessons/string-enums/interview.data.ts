import { TypeScriptReviewQuestion } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptReviewQuestion[] = [
  {
    question: `Why does TypeScript reject "vip" where a string enum with that value is expected?`,
    answer: `Because the enum type is opaque towards strings. It guarantees that the value comes from the declaration, so that a later change of the value reaches every use. A member is assignable to string, a string is not assignable to the enum. Accepting raw text requires a check, an assertion, or a parameter typed with a template literal over the enum.`
  },
  {
    question: `How do you convert a string to a string enum safely?`,
    answer: `Search Object.values of the enum for the text and return the found member, or undefined or an error if there is none. An assertion with as compiles too but performs no check. Remember to use the values and not the names, unless your input really contains the names.`
  },
  {
    question: `Do string enums have a reverse mapping?`,
    answer: `No. The generated object only maps names to values. If you need the name for a value, search Object.entries or build your own map.`
  },
  {
    question: `What does a template literal type over a string enum give you?`,
    answer: `It turns a string enum into the union of its values as literal types. You can use it for parameters that should accept both raw text and members, or as a building block for longer literal types such as event names.`
  }
];
