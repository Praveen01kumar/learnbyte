import { TypeScriptReviewQuestion } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptReviewQuestion[] = [
  {
    question: `What JavaScript does an enum produce?`,
    answer: `A regular enum compiles to a variable and a function that runs immediately and fills an object. String members produce one entry each, numeric members produce two: name to number and number to name. A const enum produces nothing at the declaration, and its members are inlined where they are used, unless isolatedModules or preserveConstEnums is on.`
  },
  {
    question: `Why is a member of one enum not assignable to another with the same values?`,
    answer: `Each enum declaration creates its own type, and the checker compares enums by declaration instead of by shape. It is one of the few nominal corners of TypeScript. The benefit is that you cannot mix up two sets of constants that happen to use the same numbers.`
  },
  {
    question: `When would you prefer a union of string literals?`,
    answer: `When the values are only needed by the type checker, when callers should be able to pass plain strings, or when the code has to work with tools that strip types without generating code. If you need a runtime list too, derive the union from an object or array with as const.`
  },
  {
    question: `How do you make sure every enum member is handled?`,
    answer: `Use a switch in a function with an explicit return type and no default branch, or a Record keyed by the enum. Both fail to compile when a member is missing, so adding a member shows you every place that needs attention.`
  }
];
