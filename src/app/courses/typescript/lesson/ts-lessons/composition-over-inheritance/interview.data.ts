import { TypeScriptReviewQuestion } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptReviewQuestion[] = [
  {
    question: `Why is composition often preferred over inheritance?`,
    answer: `A subclass is bound to one parent at compile time and receives all of its members, along with a dependency on how the parent works inside. A composed object chooses its parts at runtime, exposes only what it wants, and lets independent features be combined without a class per combination. The preference concerns code reuse. For a true is-a relation, a subclass is fine.`
  },
  {
    question: `How would you refactor a class hierarchy to composition without a big rewrite?`,
    answer: `Record current results in tests, find the methods that vary, define a type for each, and let the parent hold and call a part of that type. Turn subclasses into the parent plus a specific part, move callers to factory functions, replace instanceof checks, then delete the empty subclasses. Each step compiles by itself.`
  },
  {
    question: `What is the difference between the strategy and the decorator pattern?`,
    answer: `A strategy is used inside an object to decide one step, and has its own interface. A decorator is outside, has the same interface as what it wraps, and adds behaviour around the full call. If the change is needed in the middle of a method, wrapping does not reach it.`
  },
  {
    question: `What can go wrong when you replace a subclass with a wrapper?`,
    answer: `Internal calls on this in the wrapped object no longer reach the changed method, because this is the inner object. Identity changes as well: instanceof and === against the inner object fail. Both problems compile without errors.`
  }
];
