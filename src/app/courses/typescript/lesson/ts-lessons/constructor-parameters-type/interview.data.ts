import { TypeScriptReviewQuestion } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptReviewQuestion[] = [
  {
    question: `Why do you write ConstructorParameters<typeof MyClass> and not ConstructorParameters<MyClass>?`,
    answer: `MyClass in a type position means the instance type, which cannot be called with new. typeof MyClass is the type of the class itself, the constructor function with its static members. The helper is constrained to constructable types, so leaving out typeof gives TS2344.`
  },
  {
    question: `What does ConstructorParameters return for a class with overloaded constructors?`,
    answer: `The parameter list of the last overload signature. Inference from a type with several signatures always uses the last one, and the implementation signature is not visible at all. If you need another overload, write the tuple by hand or redesign the constructor.`
  },
  {
    question: `How would you write ConstructorParameters yourself?`,
    answer: `As a conditional type with infer in the argument position of a constructor type: C extends abstract new (...args: infer A) => any ? A : never. The keyword abstract makes the pattern match abstract classes as well.`,
    code: `type ArgsOf<C> = C extends abstract new (...args: infer A) => any ? A : never;

class Tent {
  constructor(readonly persons: number, readonly colour: string) {}
}

const args: ArgsOf<typeof Tent> = [2, "olive"];
console.log(new Tent(...args).colour);`
  },
  {
    question: `When is inferring the arguments directly better than ConstructorParameters?`,
    answer: `When a function receives the class as an argument. With type parameters A and T and a parameter of type new (...args: A) => T, the compiler infers both, no assertion is needed, and generic classes keep their type arguments. ConstructorParameters is the better fit in type aliases, fields and registries.`
  }
];
