import { TypeScriptReviewQuestion } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptReviewQuestion[] = [
  {
    question: `What does an ambient declaration compile to?`,
    answer: `To nothing. It gives the checker a name and a type for something that exists elsewhere. If the real value is missing at runtime, using it throws a ReferenceError. The exception in appearance is declare const enum, whose member values are written into the places that use them.`
  },
  {
    question: `Why do the globals in a .d.ts file disappear when you add an import?`,
    answer: `Because a top-level import or export makes the file a module, and declarations in a module are local to it. Wrap the global parts in declare global, or avoid the import statement by writing import("package").Name inside the type.`
  },
  {
    question: `Why must you use var in declare global to access a name on globalThis?`,
    answer: `Because in JavaScript only var and function declarations in scripts become properties of the global object, let and const do not. TypeScript follows this. A name declared with const in the global block can be used directly, but it is not a member of typeof globalThis.`
  },
  {
    question: `What is the difference between target and lib?`,
    answer: `target sets the JavaScript version of the emitted syntax and, as a default, a matching set of library types. lib replaces that set of types. Neither adds missing functions at runtime. For that you need a polyfill or a newer environment.`
  }
];
