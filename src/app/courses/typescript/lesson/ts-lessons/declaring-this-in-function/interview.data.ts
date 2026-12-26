import { TypeScriptReviewQuestion } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptReviewQuestion[] = [
  {
    question: `What does a this parameter do, and what is left of it at runtime?`,
    answer: `It declares the type of this for a function, and callers are checked against it. It must be the first entry in the parameter list. It is not a real parameter: callers do not pass it, the length of the function does not include it, and it is removed from the emitted JavaScript.`
  },
  {
    question: `Why does TypeScript not report const f = obj.method; f() by default?`,
    answer: `A method without a this declaration can be called in any way as far as its type is concerned. The type of the method does not remember which class it came from. Declaring this on the method turns the detached call into TS2684, and a lint rule can find the cases without a declaration.`
  },
  {
    question: `What does this: void mean in a callback type?`,
    answer: `The callback will be called without an object. Functions that declare another this are refused, and a function expression written at that place cannot use this. Methods that declare nothing are still accepted.`,
    code: `type Listener = (this: void, value: number) => void;

const received: number[] = [];
const listener: Listener = (value) => received.push(value);
[3, 1, 2].forEach((value) => listener(value));
console.log(received);`
  },
  {
    question: `What is the difference between the return type this and the class name?`,
    answer: `The class name always means that class. The type this means the type of the object the method was called on, which can be a subclass. Fluent methods should return this, so that a chain on a subclass keeps the methods of the subclass.`
  },
  {
    question: `What is ThisType for?`,
    answer: `It tells the checker which type this has in the methods of an object literal, when that type is not the literal itself. It is used by helpers that merge several objects. It needs noImplicitThis, has no members and produces no code.`
  }
];
