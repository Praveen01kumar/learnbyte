import { TypeScriptReviewQuestion } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptReviewQuestion[] = [
  {
    question: `What is the difference between Omit and Exclude?`,
    answer: `Omit works on an object type and returns an object type without the named properties. Exclude works on a union and returns a union without the members that fit the second argument. The library builds Omit from Pick and an Exclude over the keys, which is why the two are easy to confuse.`
  },
  {
    question: `Why does ReturnType need typeof for a function?`,
    answer: `ReturnType expects a function type, and the name of a function is a value. In a type position typeof turns that value into its type. Without it the compiler reports TS2749, because you used a value where a type belongs.`
  },
  {
    question: `Which utility types are mapped types and which are conditional?`,
    answer: `Partial, Required, Readonly, Pick and Record are mapped types: they loop over keys. Exclude, Extract, ReturnType, Parameters, ConstructorParameters, InstanceType and Awaited are conditional types. Omit is a combination, a Pick over an Exclude. NonNullable has been a plain intersection since 4.8, and the four string utilities are implemented inside the compiler.`
  },
  {
    question: `When would you avoid a utility type?`,
    answer: `When the two types are not really related, when a change in one should not reach the other, or when the expression has become harder to read than the plain interface. Boundaries between systems are the classic case.`
  }
];
