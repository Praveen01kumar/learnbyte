import { TypeScriptReviewQuestion } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptReviewQuestion[] = [
  {
    question: `Why does querySelector("#email") return Element and not HTMLInputElement?`,
    answer: `The overloads look the string up in the tag-name tables. "#email" is not a key, so the general overload applies and returns Element | null. TypeScript does not parse selectors and cannot see the HTML. You can pass a type argument, which is an unchecked claim, or test the result with instanceof, which is evidence.`
  },
  {
    question: `What is the difference between event.target and event.currentTarget, and how are they typed?`,
    answer: `target is the innermost node where the event started, currentTarget the object whose listener is currently running. Both are declared as EventTarget | null. In practice you use the variable you attached the listener to, or narrow with instanceof. For target, narrow to Element, because the user may have hit an SVG icon.`
  },
  {
    question: `How do you get type safety for custom events on both sides?`,
    answer: `Add the event name to HTMLElementEventMap inside declare global, with CustomEvent<Detail> as its type. That covers listeners. For the dispatching side write a generic emit function whose name parameter is a key of your own map and whose detail parameter is looked up from it, since dispatchEvent itself accepts any event.`
  },
  {
    question: `Is Object.fromEntries(new FormData(form)) as Order acceptable?`,
    answer: `It compiles, and it is wrong in at least three ways. All values are strings or files, so numbers and booleans in Order are fiction. Repeated names keep only the last value. Unticked checkboxes and disabled fields are missing altogether. Read each field in one function and return a typed object or a list of problems.`
  }
];
