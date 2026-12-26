import { TypeScriptReviewQuestion } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptReviewQuestion[] = [
  {
    question: `What does best common type mean in TypeScript?`,
    answer: `It is the procedure for finding one type for several expressions, for example the elements of an array literal. The types of the expressions are the candidates. Those that are covered by another candidate are dropped, and the remaining ones form a union.`
  },
  {
    question: `Why does an array with two subclasses not get the type of the base class?`,
    answer: `Because only the types that actually occur are candidates. The compiler does not search for a common supertype, as there may be many. An annotation with the base class gives the desired type.`
  },
  {
    question: `What is the difference between never[] and an evolving array?`,
    answer: `Both start with an empty literal. In a local variable without annotation the type evolves with the values you add. In a property or an inferred return value there is no such observation, and the type is never[], which accepts no element.`
  },
  {
    question: `Why does a generic function report an error for mixed arguments while an array literal forms a union?`,
    answer: `For a type parameter one candidate must cover all others. If that fails, the call is rejected, because the repeated T expresses that the arguments belong together. The mixture can be allowed with an explicit type argument.`
  }
];
