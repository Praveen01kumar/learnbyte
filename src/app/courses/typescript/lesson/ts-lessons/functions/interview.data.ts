import { TypeScriptReviewQuestion } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptReviewQuestion[] = [
  {
    question: `What does TypeScript check when you call a function?`,
    answer: `It compares the number of arguments and the type of each one with the signature, and it gives the call expression the return type. It does not look into the body. The body is checked separately against the same signature.`
  },
  {
    question: `Why may a callback have fewer parameters than its type declares?`,
    answer: `Because ignoring an argument is harmless. The caller of the callback still passes everything, and JavaScript drops what is not named. A callback that requires more than it will be given is rejected, since it would receive undefined.`
  },
  {
    question: `Should return types be written or inferred?`,
    answer: `Inferred is fine for local helpers and callbacks. Write them on exported functions, on functions with several branches and on recursive ones. The annotation catches a forgotten branch in the function itself, and it keeps the public contract stable while the body changes.`
  },
  {
    question: `What does a generic function offer that unknown does not?`,
    answer: `It keeps the relation between input and output. With unknown the caller gets back something that must be checked again. With a type parameter the compiler knows that a list of strings yields a string.`
  }
];
