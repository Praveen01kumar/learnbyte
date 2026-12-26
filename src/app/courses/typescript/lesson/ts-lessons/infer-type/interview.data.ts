import { TypeScriptReviewQuestion } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptReviewQuestion[] = [
  {
    question: `What does infer do, and where may it be used?`,
    answer: `It introduces a type name in the extends clause of a conditional type. The compiler determines a type for the name so that the checked type fits the pattern, and the name can be used in the true branch.`
  },
  {
    question: `How would you implement ReturnType yourself?`,
    answer: `With a pattern for functions: F extends (...args: never[]) => infer R ? R : never. The library uses any for the parameters. unknown[] would be wrong, because under strictFunctionTypes functions with specific parameters would not match.`
  },
  {
    question: `What happens if the same infer name occurs several times?`,
    answer: `The candidates are combined. In producing positions such as properties and return types the result is a union, in parameter positions an intersection. The conversion of a union to an intersection is based on this.`
  },
  {
    question: `Why can a helper with infer be wrong although everything compiles?`,
    answer: `If the pattern does not match, the false branch is taken silently. A typing mistake or a missing readonly turns the result into never or into the fallback. That is why such types need tests with values that must fit and values that must not.`
  }
];
