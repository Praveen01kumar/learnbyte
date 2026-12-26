import { TypeScriptReviewQuestion } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptReviewQuestion[] = [
  {
    question: `What does Parameters return for an overloaded function?`,
    answer: `The parameter list of the last overload in the source. The other signatures are ignored without a message. If you need another one, write the tuple by hand or split the function. The same applies to ReturnType and to bind, since all of them match the function type against a single signature.`
  },
  {
    question: `What is the difference between NonNullable and the exclamation mark?`,
    answer: `NonNullable is a type that you use in annotations and in other types. The postfix exclamation mark is an operator on a value that tells the compiler to drop null and undefined at that point. Neither does anything at runtime. The type is honest as long as you let the compiler demand a check, while the operator skips the check.`
  },
  {
    question: `When do you need InstanceType if the class name is already a type?`,
    answer: `When only the class value is known: a class returned by a function, a class in a table, or a generic parameter that stands for a class. In these situations there is no name that could be used as an instance type. For a class you can name directly, its name is the shorter and better choice.`,
    code: `const makers = { early: Date, unique: Set };
type Product<Name extends keyof typeof makers> = InstanceType<(typeof makers)[Name]>;

const epoch: Product<"early"> = new makers.early(0);
console.log(epoch.toISOString());`
  },
  {
    question: `Why does ThisParameterType return unknown for a class method?`,
    answer: `Because an ordinary method does not declare this. The function type of a method contains only its parameters and its return type, with no trace of the class it came from. If the method has a this parameter, the helper finds it.`
  }
];
