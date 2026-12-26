import { TypeScriptReviewQuestion } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptReviewQuestion[] = [
  {
    question: `What is a mixin in TypeScript, and how does it relate to single inheritance?`,
    answer: `It is a function that takes a class and returns a subclass of it with added members. Each application adds one link to the prototype chain, so the rule of a single parent still holds. The advantage is that the same members can be added to classes that share no ancestor.`
  },
  {
    question: `Why does a mixin constraint use new (...args: any[])?`,
    answer: `The class inside the mixin passes arguments it knows nothing about to a base it does not know. TypeScript permits this only when the constraint has a single rest parameter of type any[], otherwise it reports TS2545. The resulting class keeps the parameter types of the real base, so callers are still checked.`
  },
  {
    question: `Compare class factory mixins with applyMixins.`,
    answer: `A factory creates a real subclass, so fields are initialised, super works, and the type is inferred. applyMixins copies prototype members onto an existing class and needs a merged interface for the types. It misses fields, statics and super, and the compiler cannot verify that the copy happened. It has one strength: it leaves the extends clause of the target alone.`
  },
  {
    question: `How would you check at runtime that an object has a mixin applied?`,
    answer: `Not with instanceof on the mixin, because it is a function that creates a new class for every call. Mark instances with a unique symbol, or register them in a WeakSet, and expose a type predicate that performs the test.`
  }
];
