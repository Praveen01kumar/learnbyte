import { TypeScriptReviewQuestion } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptReviewQuestion[] = [
  {
    question: `What is the difference between readonly and const?`,
    answer: `const applies to a variable binding, readonly to a property. A const variable can hold an object whose properties change, and a readonly property can belong to an object held in a let. Neither makes the contents of the value immutable, and readonly has no effect at runtime.`
  },
  {
    question: `What does useDefineForClassFields change?`,
    answer: `It selects between two ways to emit fields. With true they become standard class fields that are defined on the instance, also without an initial value. With false TypeScript writes assignments in the constructor and omits fields that have no value. It defaults to true from target ES2022 on.`
  },
  {
    question: `How does a #private field differ from a private property?`,
    answer: `The # field is private at runtime: it is missing from keys and JSON, cannot be reached with bracket access, and exists only for code inside the class. The keyword private is checked by TypeScript and erased, so the property is an ordinary one in the running program.`
  },
  {
    question: `When would you use declare on a class field?`,
    answer: `When a subclass wants to give an inherited field a narrower type without creating it again. The declaration is for the type checker only and emits nothing, so the value set by the base class survives.`
  }
];
