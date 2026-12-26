import { TypeScriptReviewQuestion } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptReviewQuestion[] = [
  {
    question: `What arguments does a method decorator receive in the two systems?`,
    answer: `The standard one gets the method function and a ClassMethodDecoratorContext. The legacy one gets the prototype, or the constructor for static methods, then the member name and the property descriptor. The first returns a replacement function, the second changes or returns a descriptor.`
  },
  {
    question: `Why must the replacement be a regular function?`,
    answer: `Because it has to receive this from the call. An arrow function takes this from where it was created, which is the decorator body, and there is no instance there. The wrapper then passes this on with call or apply.`
  },
  {
    question: `How do you keep state per instance in a method decorator?`,
    answer: `Create a WeakMap or WeakSet in the decorator body and use this as the key inside the wrapper. A plain variable would be shared by all instances, because the decorator runs once per class. The weak collections also avoid keeping dead instances in memory.`
  },
  {
    question: `What is special about decorating an async method?`,
    answer: `The wrapper gets a promise back at once. To react to the result or to an error, the wrapper must be async and await the original call. Typing the method as returning Promise<Value> keeps the decorator away from synchronous methods.`
  }
];
