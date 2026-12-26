import { TypeScriptReviewQuestion } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptReviewQuestion[] = [
  {
    question: `How is Omit defined?`,
    answer: `As Pick<T, Exclude<keyof T, K>> with K extends keyof any. It takes the keys of T, removes those in K and picks the rest. Because K is not limited to keyof T, unknown keys are accepted and have no effect.`
  },
  {
    question: `Does Omit remove a property from an object at runtime?`,
    answer: `No. It only changes what the compiler believes. An object with extra properties can be assigned to the omitted type, and serialising it still writes everything. Use the rest pattern or build a new object to remove data.`
  },
  {
    question: `Why does Omit break discriminated unions?`,
    answer: `keyof of a union contains only the common keys, and Omit builds one object type from them. The members' own properties disappear and the tag no longer selects anything. A distributive conditional type that applies Omit to each member keeps the union.`
  },
  {
    question: `How do you change the type of one property?`,
    answer: `Omit it and add it back: Omit<T, "key"> & { key: NewType }, or an interface that extends Omit<T, "key">. Intersecting without Omit combines both types for the property and often ends in never.`
  }
];
