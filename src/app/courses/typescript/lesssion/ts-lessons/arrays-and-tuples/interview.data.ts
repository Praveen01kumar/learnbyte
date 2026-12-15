import { TypeScriptReviewQuestion } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptReviewQuestion[] = [
  {
    question: `Is there any difference between string[] and Array<string>?`,
    answer: `No. They are two spellings of the same type, and the compiler treats them identically, so the emitted JavaScript is the same too. The choice is about readability: brackets for simple item types, and the generic form when the item type is long or itself an array. The one thing to watch is unions, where the brackets bind tighter than the pipe, so you need (string | number)[] for a mixed list.`
  },
  {
    question: `Why does arr[10] have type number when the array only has three items, and how do you fix that?`,
    answer: `The compiler does not track array lengths, so an index read is typed as the item type, while JavaScript returns undefined for a missing index. The compiler option noUncheckedIndexedAccess changes every index read to T | undefined, which forces a check. Without the flag you can use at(), find, or destructuring with a default value, which all describe the empty case honestly.`
  },
  {
    question: `What is the difference between an array type and a tuple type, and what does a tuple look like at runtime?`,
    answer: `An array type describes a list of any length whose items share one type. A tuple type fixes the length and gives each position its own type, so [string, number] is a name followed by a score. At runtime there is no difference: a tuple is an ordinary JavaScript array and the emitted code contains no trace of the tuple type. That is why push on a mutable tuple compiles, and why readonly tuples are safer.`,
    code: `const loose = ["Asha", 90];
const strict: [string, number] = ["Asha", 90];
const frozen = ["Asha", 90] as const;
console.log(loose.length, strict.length, frozen.length);`
  },
  {
    question: `Why is assigning a string[] to a (string | number)[] allowed, and what can go wrong?`,
    answer: `TypeScript treats arrays as covariant, meaning a list of a narrower type is accepted where a list of a wider type is expected. That is convenient, but it is not strictly sound: through the wider name you can push a number into what the narrow name still believes is a string[]. The compiler allows it by design. To share a list safely, expose it as a readonly array of the wider type, since a read-only view cannot be used to insert anything.`
  },
  {
    question: `How do you remove undefined from an array so the result type is narrower?`,
    answer: `Call filter with a type predicate, a function whose return type is written as value is T, for instance (t): t is string => t !== undefined. The filter overload that accepts a predicate returns T[], so the result is string[]. A plain callback that returns boolean does not narrow on TypeScript 5.0. TypeScript 5.5 can infer the predicate for simple checks, but on this site's compiler you still write it by hand, usually as a small reusable isPresent helper.`
  }
];
