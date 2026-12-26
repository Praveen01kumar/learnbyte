import { TypeScriptReviewQuestion } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptReviewQuestion[] = [
  {
    question: `What is a call signature and how does it differ from a function type expression?`,
    answer: `A call signature is an unnamed member of an object type with a parameter list and, after a colon, a return type. It makes values of that type callable. A function type expression with an arrow is shorthand for an object type with exactly one call signature. The long form is needed for additional properties or several signatures.`
  },
  {
    question: `How do you create a function with properties without type assertions?`,
    answer: `Either pass the function and an object to Object.assign, whose return type is the intersection of both, or assign the properties to a const function or a function declaration in the same scope, where TypeScript adds them to the inferred type. A missing property is reported in both cases.`,
    code: `interface Horn {
  (): string;
  volume: number;
}

const honk = () => "honk".repeat(honk.volume);
honk.volume = 2;

const horn: Horn = honk;
console.log(horn());`
  },
  {
    question: `In which order does TypeScript try several call signatures?`,
    answer: `In the order they are written, from top to bottom, and the first one that fits is used. Specific signatures belong above general ones. When interfaces are merged, the signatures of the later declaration come first.`
  },
  {
    question: `What is the difference between a type parameter on the interface and on the call signature?`,
    answer: `On the interface it is fixed when the type is used, and the callable handles that one type. On the signature it is chosen for each call, and the callable has to work for every type. A function with a generic signature can be used where a specific one is wanted, not the other way round.`
  }
];
