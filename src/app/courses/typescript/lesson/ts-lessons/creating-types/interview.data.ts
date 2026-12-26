import { TypeScriptReviewQuestion } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptReviewQuestion[] = [
  {
    question: `How would you make only some properties of a type optional?`,
    answer: `Take the type without those keys and add them back as optional: Omit<T, K> & Partial<Pick<T, K>>, with K extends keyof T. An intersection of T itself with the partial part does not work, because the required version wins.`
  },
  {
    question: `What does Prettify do, and does it affect type checking?`,
    answer: `It maps over the keys of a type and so produces a flat object type. Tooltips and errors become readable. Assignability stays the same. It is a convention from the community and not part of the library.`
  },
  {
    question: `Why does a naive DeepReadonly break methods?`,
    answer: `A mapped type over a function type yields an empty object type, because it has no properties to map. The call signature is lost. A conditional branch that returns functions unchanged solves this.`
  },
  {
    question: `How do you test a utility type?`,
    answer: `With code that must compile and code that must not. An Equal type checks for an exact result, and @ts-expect-error marks lines that have to fail. Both run as part of the ordinary type check.`
  }
];
