import { TypeScriptReviewQuestion } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptReviewQuestion[] = [
  {
    question: `How can Angular report type errors in an HTML template?`,
    answer: `For each component the Angular compiler generates a hidden TypeScript function, the type-check block, which contains every binding as a normal expression. TypeScript checks it, and Angular maps the errors back to the template. How precise the block is depends on strictTemplates. Private members are out of reach because the block is not part of the class.`
  },
  {
    question: `Why can you not inject an interface, and what do you do instead?`,
    answer: `The injector looks up a token at runtime, and interfaces are erased. Used as a constructor parameter, an interface causes NG2003; passed to inject, it causes TS2693. Create an InjectionToken<TheInterface> and inject that, or use an abstract class, which exists as a value and as a type.`
  },
  {
    question: `What does http.get<Order>() guarantee about the response?`,
    answer: `Nothing. The type argument only sets the return type. The JSON is parsed and passed on without a comparison. To make the type true, request unknown and convert it in map with a function that checks the shape and throws if it does not match.`
  },
  {
    question: `Why is form.value a Partial, and why can a control be null?`,
    answer: `Disabled controls are left out of value, and any control can be disabled at runtime, so each property may be missing. A control can be null because reset() without an argument sets it to null. getRawValue returns all fields, and nonNullable makes reset return to the initial value, so together they give you the plain model type.`
  },
  {
    question: `How is the type argument of a generic component determined?`,
    answer: `By inference from its bound inputs, as in a call to a generic function. With [items]="canoes", T becomes the element type, and outputs and callbacks that use T follow. You cannot write the argument in the template, and it falls back to any without strict templates.`
  }
];
