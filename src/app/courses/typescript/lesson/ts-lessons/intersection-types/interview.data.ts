import { TypeScriptReviewQuestion } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptReviewQuestion[] = [
  {
    question: `What is the type of a property that exists in both parts of an intersection?`,
    answer: `The intersection of both property types. Compatible types give the narrower one, object types are combined, and incompatible primitives give never. No side overrides the other.`
  },
  {
    question: `How does A & B differ from { ...a, ...b }?`,
    answer: `The type demands that both descriptions hold for every property. The spread writes the properties one after another, so the later value replaces the earlier one. With different types under the same name, the accurate type of the spread is Omit<A, keyof B> & B.`
  },
  {
    question: `What is a branded type?`,
    answer: `A primitive intersected with an object type that contains a marker property, for example string & { readonly brand: "Email" }. The marker does not exist at runtime. It prevents ordinary strings or other brands from being passed where checked values are expected.`
  },
  {
    question: `Is a property optional if one part marks it as optional and the other as required?`,
    answer: `It is required, because the value has to satisfy both parts. For readonly it is the other way round: if one part permits writing, the property can be written.`
  },
  {
    question: `What does T & {} do?`,
    answer: `It removes null and undefined from T and leaves everything else as it is. NonNullable<T> has been defined like this since TypeScript 4.8.`
  }
];
