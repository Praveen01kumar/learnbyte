import { TypeScriptReviewQuestion } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptReviewQuestion[] = [
  {
    question: `Why does Object.keys return string[] and not (keyof T)[]?`,
    answer: `Because a type describes the minimum an object has. Structural typing allows additional properties, so the real keys may go beyond keyof T, and the narrower type would be false. If you control the object, you can assert the type in a small helper.`
  },
  {
    question: `What is the difference between Object.assign and the spread syntax?`,
    answer: `Object.assign changes and returns its first argument, and its result is typed as an intersection. Spread always creates a new plain object, and its type lets later properties replace earlier ones. Both make shallow copies of own enumerable properties.`
  },
  {
    question: `How do Object.freeze and readonly differ?`,
    answer: `readonly is checked by the compiler and leaves no trace at runtime. Object.freeze is enforced by the engine, throws in strict mode when you write, and returns Readonly<T> so that the compiler helps as well. Both affect only the first level.`
  },
  {
    question: `What does Object.values return for a value typed with an interface?`,
    answer: `any[], since interfaces have no implicit index signature and the compiler picks the general overload. An object typed with an alias or an inferred literal type gives an array of the union of its value types. Spreading the value into a fresh object or using a typed helper brings the checking back for interfaces.`
  }
];
