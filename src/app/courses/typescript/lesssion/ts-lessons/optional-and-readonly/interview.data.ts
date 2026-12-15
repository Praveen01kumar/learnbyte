import { TypeScriptReviewQuestion } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptReviewQuestion[] = [
  {
    question: `What is the difference between prop?: string and prop: string | undefined?`,
    answer: `Both read as string | undefined, but they differ when you create an object. An optional property may be left out of the literal entirely. A required property whose type includes undefined must still be written, so omitting it is error TS2741. At runtime the optional form can leave the key absent, which matters for the in operator, Object.keys and JSON.stringify. With exactOptionalPropertyTypes on, the optional form also refuses an explicit undefined unless you add it to the type.`
  },
  {
    question: `Is readonly enforced at runtime, and how do you make an object truly immutable?`,
    answer: `No. readonly is erased by the compiler, so the emitted JavaScript is the same as without it. A type assertion, a mutable alias, an any value or a plain JavaScript caller can still modify the object. For runtime protection you use Object.freeze, which makes writes throw a TypeError in strict mode and be ignored in sloppy mode. Both readonly and freeze are shallow, so nested objects and arrays need their own protection or a recursive deep freeze.`
  },
  {
    question: `Explain readonly, const, as const and Object.freeze in one go.`,
    answer: `const stops a variable from being reassigned and says nothing about the object it points at. readonly stops a property from being assigned through that type, at compile time only. as const asks the compiler to infer the narrowest readonly type for a literal, with literal element types and readonly properties all the way down, again compile time only. Object.freeze is a real runtime operation that makes an object's own properties non-writable, one level deep.`
  },
  {
    question: `What does exactOptionalPropertyTypes change and why might you turn it on?`,
    answer: `It stops an optional property from implicitly accepting undefined. With the flag, a?: string means "a string or absent", so writing a: undefined is TS2375 unless the type says string | undefined. This matches reality, because a missing key and an undefined value behave differently under in, Object.keys, spread and JSON.stringify. It needs strictNullChecks, arrived in TypeScript 4.4, and is not included in strict, so you opt in explicitly.`
  }
];
