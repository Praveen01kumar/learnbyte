import { TypeScriptReviewQuestion } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptReviewQuestion[] = [
  {
    question: `What are the four pillars of OO, and how does TypeScript support each one?`,
    answer: `Encapsulation comes from private, protected and #private members. Abstraction comes from interfaces and abstract classes. Inheritance uses extends. Polymorphism works through overriding and through structural typing, so objects can share a type without sharing a parent. Apart from #private and the prototype chain created by extends, these checks exist only at compile time.`
  },
  {
    question: `Why can an instance of one class be assigned to a variable of another class type?`,
    answer: `TypeScript compares the members, not the names. When the public members are compatible and no private or protected members are involved, the two classes are interchangeable. Adding one private member to a class makes it accept only instances from its own declaration.`
  },
  {
    question: `When would you prefer composition over inheritance?`,
    answer: `When variants differ in more than one independent way, when behaviour should be chosen at runtime, or when a subclass would have to disable something its parent offers. Composition passes parts in through the constructor, so each part can be replaced or faked. Inheritance fits when every parent method makes sense on the subclass.`
  },
  {
    question: `What is the difference between an entity and a value object?`,
    answer: `An entity has an identity that outlives changes to its fields, so you compare it by id. A value object is defined by its contents, should be immutable, and is compared field by field. A customer is an entity, an amount of money is a value.`
  }
];
