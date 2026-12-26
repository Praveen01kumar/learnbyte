import { TypeScriptReviewQuestion } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptReviewQuestion[] = [
  {
    question: `How is Partial implemented?`,
    answer: `As a mapped type over the keys of its argument: { [P in keyof T]?: T[P] }. The loop visits each property name, the lookup keeps the value type, and the question mark makes the property optional. It is ordinary TypeScript in the standard library declarations, with no compiler magic.`
  },
  {
    question: `What does homomorphic mean for a mapped type?`,
    answer: `The mapping runs over keyof T, or over a key parameter constrained to it, so the checker can relate each new property to an original one. Optional and readonly markers are preserved, arrays and tuples map to arrays and tuples, and primitives pass through. A mapping over an unrelated union of names has none of that.`
  },
  {
    question: `Why can { ...record, ...patch } still contain undefined although its type says otherwise?`,
    answer: `An optional property may by default be present with the value undefined, and spread copies it over the good value. The checker types the result as if the property had been absent. Turn on exactOptionalPropertyTypes, strip undefined from the patch, or assign field by field with ??.`
  },
  {
    question: `Why can a generic function not return { label: "x" } as its Partial<T>?`,
    answer: `T may have been instantiated with a narrower label type than the constraint mentions, for example a union of two literals. The checker cannot rule that out and rejects the literal. An empty object, or values read from a T, are fine.`
  }
];
