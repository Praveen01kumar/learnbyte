import { TypeScriptReviewQuestion } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptReviewQuestion[] = [
  {
    question: `What is the difference between slice and substring?`,
    answer: `Both return the part between two positions with the end excluded. slice understands negative positions as counted from the end and returns an empty string if start lies behind end. substring treats negative values as zero and swaps the arguments in that case. slice is the usual choice, as it matches the array method.`
  },
  {
    question: `Why does the compiler complain about the result of match?`,
    answer: `Because match returns null when nothing matches, and strictNullChecks makes that part of the type. You have to check for null or use optional chaining. Individual groups are typed as string even if they are optional in the pattern, so for those you need care of your own or the option noUncheckedIndexedAccess.`
  },
  {
    question: `Why does toLowerCase on a literal type return string?`,
    answer: `The declaration in the lib files says that the return type is string, and the compiler does not evaluate method calls. To keep the literal you use a wrapper that returns Lowercase of the input type, or look up the result in a list of allowed values.`
  },
  {
    question: `How do you replace all occurrences of a substring?`,
    answer: `With replaceAll and a string argument, which needs lib ES2021 or later, or with replace and a regular expression that has the g flag. replace with a string changes the first occurrence only. replaceAll with a regular expression lacking the g flag throws a TypeError.`
  }
];
