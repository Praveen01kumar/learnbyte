import { TypeScriptReviewQuestion } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptReviewQuestion[] = [
  {
    question: `What is the difference between a static method and an instance method?`,
    answer: `A static method is a property of the class and is called through it. An instance method is found through the prototype and is called on an object. In a static method this is the class, in an instance method it is the object. In TypeScript the static side has the type typeof ClassName and the instances have the type ClassName.`
  },
  {
    question: `Why can a static member not use the type parameter of its class?`,
    answer: `The type parameter is chosen per instance type, such as Shelf<string>, while there is only one class object at runtime for all of them. A static member would have to be several types at once, so TypeScript reports TS2302. Declare a type parameter on the static method.`
  },
  {
    question: `How do you make a static factory in a base class return the subclass type?`,
    answer: `Give it a generic this parameter with a construct signature, for example static create<T>(this: new () => T): T, and write new this() in the body. The compiler then infers T from the class on which the method is called.`
  },
  {
    question: `When would you avoid static methods?`,
    answer: `When the class would have only statics, a module with functions is simpler. When they rely on mutable static state, tests and server requests start to influence one another. And when a consumer should be able to swap the implementation, an instance passed in as a dependency is easier to replace.`
  }
];
