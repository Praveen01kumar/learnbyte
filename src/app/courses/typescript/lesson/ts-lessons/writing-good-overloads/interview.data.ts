import { TypeScriptReviewQuestion } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptReviewQuestion[] = [
  {
    question: `How does TypeScript choose between overloads?`,
    answer: `It tries the signatures from top to bottom and uses the first one that accepts the arguments. There is no search for the best match, so specific signatures must stand above general ones. A signature with a single string literal as its parameter type is tried early wherever it stands, but nobody should rely on that. The implementation signature takes no part in it.`
  },
  {
    question: `Does the compiler check that the implementation fulfils each overload?`,
    answer: `Only roughly. Each overload must be compatible with the implementation signature, otherwise you get TS2394, and return statements are checked against the implementation's own return type. A body that returns the wrong member of the union for a given overload compiles without complaint.`
  },
  {
    question: `When would you prefer a union parameter to overloads?`,
    answer: `Whenever the return type does not depend on the form of the call. A union parameter accepts union arguments, gives shorter errors and can be passed as a callback without surprises. Overloads make sense only when a caller gains a more precise result.`
  },
  {
    question: `What does ReturnType give for an overloaded function?`,
    answer: `The return type of the last overload. Conditional types with infer cannot represent a list of signatures, so they use the final one. Put the most general signature last, or export named types so nobody has to derive them.`
  }
];
