import { TypeScriptReviewQuestion } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptReviewQuestion[] = [
  {
    question: `How would you derive a union type from an array of values, and why bother?`,
    answer: `Declare the array with as const and index its type with number: (typeof roles)[number]. The array remains available at runtime for loops and validation, and the union follows it automatically. Without as const the element type is widened to string and the union is lost.`
  },
  {
    question: `What does the pattern of a mapped type followed by [keyof T] do?`,
    answer: `The mapped type creates one property per key, each holding whatever you computed for that key. Indexing the result with all the keys returns the union of those property types. It is the standard way to turn a map of shapes into a discriminated union.`
  },
  {
    question: `When does a conditional type distribute, and how do you stop it?`,
    answer: `It distributes when the checked type is a bare type parameter and the argument is a union. The condition is then evaluated for each member and the results are joined. Wrapping both sides in a one-element tuple, [T] extends [U], prevents it.`
  },
  {
    question: `How do you decide that a type has become too clever?`,
    answer: `Look at what its users see. If a simple mistake produces an unreadable error, if the editor becomes sluggish, or if nobody on the team can change the type without its author, write the result out by hand or move the check to runtime. Derived types earn their place when the source changes often and the derivation fits on a few lines.`
  }
];
