import { TypeScriptReviewQuestion } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptReviewQuestion[] = [
  {
    question: `Why can a callback typed () => void return a value, while a function declared with a void return type cannot?`,
    answer: `A function type with a void result says the caller will ignore the return value, so any function is allowed to fill that slot. This keeps patterns like forEach with a one-line arrow that calls push working. A function you declare yourself with : void is checked directly, so a return with a value is TS2322. If you want to forbid values entirely, the type to use is () => undefined, which rejects a function returning a number.`
  },
  {
    question: `How does TypeScript choose between overloads, and why can the implementation signature not be called?`,
    answer: `The compiler tries each overload signature from top to bottom, first by argument count and then by argument types, and uses the first one that fits. If none matches you get TS2769 with a note on each candidate. The implementation signature is not part of the public type: it exists to hold the body and must be compatible with every overload. Specific overloads must therefore be listed before general ones.`
  },
  {
    question: `What does strictFunctionTypes change, and where does it not apply?`,
    answer: `With the flag on, function parameters are compared contravariantly: a function that accepts a narrower type cannot be assigned where a broader parameter type is supplied, because the caller could pass something it cannot handle. The check covers function type expressions and properties declared with function types. Members declared with method syntax, and constructors, stay bivariant, which is why an interface with handle(n: Notice): void accepts a handler for a narrower type.`
  },
  {
    question: `How would you type a generic retry helper for async work?`,
    answer: `Write async function retry<T>(task: () => Promise<T>, attempts: number): Promise<T>. The type parameter ties the resolved value of the task to the resolved value of the helper, so callers need no cast. Inside the catch block the error is unknown, so narrow it with instanceof Error before reading its message, and rethrow the last error once the attempts run out.`
  }
];
