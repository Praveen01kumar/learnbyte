import { TypeScriptReviewQuestion } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptReviewQuestion[] = [
  {
    question: `What is the difference between Quiz and typeof Quiz as a type?`,
    answer: `Quiz is the type of an instance, with fields and methods. typeof Quiz is the type of the class as a value: its construct signatures, its static members and prototype. A function that is supposed to create quizzes needs the second one or a construct signature.`
  },
  {
    question: `How do you type a function that receives a class and returns an instance?`,
    answer: `Give it a type parameter for the instance and a construct signature as the parameter type. The instance type is inferred from the class. A second type parameter for the argument tuple forwards the constructor arguments.`,
    code: `function build<A extends unknown[], T>(Kind: new (...args: A) => T, ...args: A): T {
  return new Kind(...args);
}

class Lantern {
  constructor(readonly hours: number) {}
}
console.log(build(Lantern, 6).hours);`
  },
  {
    question: `What does abstract new mean in a type?`,
    answer: `It describes a constructor that must not be called directly. Abstract and concrete classes can both be assigned to it. It is suited for functions that extend a class, compare with instanceof or use it as a key, and it has existed since TypeScript 4.2.`
  },
  {
    question: `How can you enforce static members on a class?`,
    answer: `Describe the class side in an interface with a construct signature and the static members, and check the class against it: by using it where that interface is expected, by assigning it to a typed constant, or with satisfies. The implements clause does not help, since it covers instances only.`
  },
  {
    question: `Why does a mixin need any[] in its construct signature?`,
    answer: `The class returned by the mixin has to accept and forward all arguments of a base class that is not known yet. TypeScript allows extending a type parameter only if its constraint has a single rest parameter of type any[], and reports TS2545 otherwise.`
  }
];
