import { TypeScriptReviewQuestion } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptReviewQuestion[] = [
  {
    question: `What does a class declaration introduce in TypeScript?`,
    answer: `Two things under one name. A constructor function, which exists at runtime, and a type for the instances, which exists only while compiling. In a type position the name refers to the instance type. To refer to the constructor function's own type you write typeof ClassName.`
  },
  {
    question: `When is an object literal assignable to a class type?`,
    answer: `When it has all public members with compatible types and the class has no private or protected members. Classes are compared by structure. A private or protected member makes the class behave nominally, because the member must originate in the same declaration, which no literal can achieve.`
  },
  {
    question: `What is the difference between the static side and the instance side?`,
    answer: `The instance side holds what every object created with new has: fields, accessors and methods. The static side is the class value, with its construct signature and its static members. They are separate types, so static members are not reachable through an instance.`,
    code: `class Kite {
  static maker = "Windworks";
  tail = "red";
}

type KiteClass = typeof Kite;
const kiteClass: KiteClass = Kite;
const kite: Kite = new kiteClass();
console.log(kiteClass.maker, kite.tail);`
  },
  {
    question: `Why are two instances with identical fields not equal?`,
    answer: `Because === on objects compares references. Each call to new creates a separate object with its own identity. For objects that represent values, write an equals method or compare a key. For entities, compare the id.`
  }
];
