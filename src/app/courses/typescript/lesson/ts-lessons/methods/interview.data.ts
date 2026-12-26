import { TypeScriptReviewQuestion } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptReviewQuestion[] = [
  {
    question: `What is the difference between a method and an arrow function field?`,
    answer: `A method lives on the prototype, is shared by all instances and gets this from the call. An arrow function in a field is created per instance and keeps the this of the object it belongs to, so it can be passed as a callback. It costs memory per object and cannot be reached with super.`
  },
  {
    question: `What does the return type this mean?`,
    answer: `It stands for the type of the object on which the method was called. In a subclass it is the subclass, so chained calls keep all methods. The class name as a return type would reduce the result to the base class.`
  },
  {
    question: `When should a method have overloads?`,
    answer: `When the result type depends on the arguments in a way that a union cannot express for the caller. If all variants return the same type, a union parameter or an optional parameter is simpler and accepts more calls.`
  },
  {
    question: `Why does TypeScript not report a method that is passed without its object?`,
    answer: `Because the type of a method does not record that it needs this, unless you declare a this parameter. Assigning it to a callback type is therefore valid. A this parameter combined with this: void on the callback, or the lint rule unbound-method, finds the mistake.`
  }
];
