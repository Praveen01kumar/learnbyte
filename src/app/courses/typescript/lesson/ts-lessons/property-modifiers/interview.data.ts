import { TypeScriptReviewQuestion } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptReviewQuestion[] = [
  {
    question: `Which property modifiers have an effect at runtime?`,
    answer: `static and accessor change the emitted code. static puts the field on the class, and accessor generates a getter, a setter and private storage. declare and abstract have an indirect effect, since a field marked with them is not emitted. public, protected, private, readonly and override are removed without any trace.`
  },
  {
    question: `What does declare do on a class field, and when do you need it?`,
    answer: `It gives a property a type without emitting a field. You need it when a subclass refines the type of an inherited property, or when a library creates the property at runtime. Without it, and with modern class fields, the emitted field would overwrite the existing value with undefined. TypeScript reports TS2612 for the subclass case.`
  },
  {
    question: `How does readonly differ from const and from Object.freeze?`,
    answer: `const applies to a variable binding, readonly to a property. Both only prevent reassignment. const is enforced by JavaScript, while readonly is enforced by the compiler and erased. Object.freeze works at runtime and blocks changes to the top-level properties of an object, whatever the types say.`
  },
  {
    question: `Why use override if the code works without it?`,
    answer: `It makes the compiler verify that the parent has the member. A typo or a rename in the parent then causes an error and not an unrelated extra member in the child. With noImplicitOverride the word becomes mandatory, which also catches accidental overriding.`
  }
];
