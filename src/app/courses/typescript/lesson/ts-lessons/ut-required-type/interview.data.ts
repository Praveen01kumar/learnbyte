import { TypeScriptReviewQuestion } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptReviewQuestion[] = [
  {
    question: `What does -? do in a mapped type?`,
    answer: `It removes the optional marker from each property the mapping produces. For properties that were optional, the undefined that belonged to the marker goes as well. Without a sign or a question mark, a mapping over keyof T keeps whatever the original had.`
  },
  {
    question: `Does Required<T> remove null?`,
    answer: `No. It concerns presence, not the set of allowed values. A property of type string | null stays that way. To exclude null, map the value type through NonNullable.`
  },
  {
    question: `How do you make only one property required?`,
    answer: `Intersect the type with the required version of that property: T & Required<Pick<T, "address">>. The property is optional in one half and required in the other, and an intersection demands both, so it is required in the result.`
  },
  {
    question: `Is Required<Partial<T>> the same as T?`,
    answer: `Only when T had no optional properties. Partial marks everything optional and forgets which ones were optional before, so Required then makes all of them compulsory. The information about the original markers is gone.`
  },
  {
    question: `When is a type predicate returning Required<T> dangerous?`,
    answer: `When its body does not test every optional property. The compiler accepts the signature without verifying it. A table typed with Record<keyof T, true> that drives the check keeps both in step.`
  }
];
