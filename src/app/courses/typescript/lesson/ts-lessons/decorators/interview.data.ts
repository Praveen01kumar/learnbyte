import { TypeScriptReviewQuestion } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptReviewQuestion[] = [
  {
    question: `What is a decorator in TypeScript?`,
    answer: `A function that is called while a class is being defined and can observe or replace the class or one of its members. The @ line is syntax for that call. It runs once per decorated element, not once per instance or call. Behaviour that should happen on every call goes into the function the decorator returns or installs.`
  },
  {
    question: `How do standard decorators differ from experimentalDecorators?`,
    answer: `Standard decorators receive a value and a context object and return a replacement. They need TypeScript 5.0 and no flag. Legacy decorators receive the prototype or constructor, a property key and sometimes a descriptor or index, and they work by changing the target. Legacy ones support parameters and emitted type metadata, standard ones support private members and auto-accessors. A program uses one system or the other.`
  },
  {
    question: `In what order do several decorators on one method run?`,
    answer: `The expressions are evaluated from top to bottom. The resulting decorators are applied from bottom to top, so the lowest wraps the original method and the highest becomes the outermost layer. On a call the outermost layer runs first. This is the same in both systems.`
  },
  {
    question: `Why does a class decorator not add members to the type?`,
    answer: `The type of a class comes from its declaration, and the compiler does not follow what a decorator function does at runtime. Members added that way exist, but reading them is a compile error. If the members should be part of the type, use inheritance, a mixin or an explicit interface.`
  }
];
