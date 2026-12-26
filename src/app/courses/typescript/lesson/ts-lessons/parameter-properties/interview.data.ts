import { TypeScriptReviewQuestion } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptReviewQuestion[] = [
  {
    question: `What is a parameter property and what does it compile to?`,
    answer: `It is a constructor parameter with an access modifier, readonly or override in front. The compiler declares a field with the same name and type and assigns the argument to it at the start of the constructor, or right after super in a subclass. In the JavaScript output you find a normal field and a normal assignment. The modifiers are gone.`
  },
  {
    question: `Why can a field initialiser fail when it reads a parameter property?`,
    answer: `With standard class fields, which are the default from target ES2022, initialisers run before the constructor body, and the parameter is assigned inside that body, so the initialiser reads undefined. TypeScript 5.0 reports TS2729 with target ESNext and misses it with ES2022. Either move the line into the constructor, use a getter, or set useDefineForClassFields to false, which restores the older order.`
  },
  {
    question: `Should a subclass repeat the modifiers of its parent's parameter properties?`,
    answer: `No. A value that belongs to the parent is taken as a plain parameter and passed to super. Repeating the modifier declares the property a second time, and for private members it is a compile error. The exception is a deliberate refinement of the type, which should be marked with override.`
  },
  {
    question: `When would you avoid parameter properties?`,
    answer: `When the value must be transformed before it is stored, when the parameter is destructured or a rest parameter, when you need a #private field, or when your toolchain only strips types. Classes with many state fields also read better with declared fields.`
  }
];
