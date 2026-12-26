import { TypeScriptReviewQuestion } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptReviewQuestion[] = [
  {
    question: `Why can't static members use the type parameter of the class?`,
    answer: `Because static members belong to the constructor function, and there is only one of those regardless of how many type arguments are in use. A static field of type T would need a different type for every instantiation while being a single value. Static methods can declare their own type parameters instead.`
  },
  {
    question: `How do you create an instance of T inside a generic class?`,
    answer: `You pass the constructor as a value, typed for example as new () => T, and call new on that. T itself is erased, so new T() cannot work. The parameter also lets the compiler infer T from the class you pass.`
  },
  {
    question: `Is a container of a subtype assignable to a container of the supertype?`,
    answer: `That depends on how the class uses its parameter. If it only returns values, yes. If it takes them in through a function-typed property, strictFunctionTypes makes the relation go the other way. Method syntax is compared in both directions, so many everyday containers are accepted although writing through them would be unsafe.`
  },
  {
    question: `When is a generic function returning closures better than a generic class?`,
    answer: `When there are one or two operations, no inheritance and no need for instanceof. The state is truly private and there is no this to lose. Classes are the better choice when there are many instances, since their methods are shared on the prototype.`
  }
];
