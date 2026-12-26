import { TypeScriptReviewQuestion } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptReviewQuestion[] = [
  {
    question: `What is a homomorphic mapped type?`,
    answer: `One that loops over keyof T, or over a key parameter constrained to keyof T, so the compiler can relate each new property to an original one. It copies readonly and optional modifiers, maps arrays and tuples element by element, distributes over unions and leaves primitives alone.`
  },
  {
    question: `How do you remove properties in a mapped type?`,
    answer: `Use an as clause that yields never for the keys you want to drop, for example as K extends "id" ? never : K. The test can look at the key or at the property type T[K].`
  },
  {
    question: `Why does Object.keys return string[] and not keyof T?`,
    answer: `Types are open: a value may have more properties than its type mentions. Returning keyof T would promise something the compiler cannot verify. Asserting is fine for objects you just created.`
  },
  {
    question: `What is the difference between Record<K, V> and a mapped type?`,
    answer: `Record is a mapped type, with the same value type for all keys. Write your own when the value type depends on the key, when modifiers have to be copied or changed, or when names are remapped.`
  }
];
