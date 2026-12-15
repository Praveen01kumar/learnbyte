import { TypeScriptReviewQuestion } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptReviewQuestion[] = [
  {
    question: `What is the difference between an interface and a type alias for an object shape, and which do you pick?`,
    answer: `For plain object shapes they overlap almost completely. Interfaces can be merged by redeclaring them, and interface extends reports property conflicts at the declaration; aliases cannot be merged, but they can name unions, tuples, primitives and mapped types. Interfaces also tend to be cheaper for the checker in large hierarchies. A good default is interface for domain objects and type for everything else, applied consistently, with a short note in the team style guide.`
  },
  {
    question: `Why does TypeScript reject an object literal with an extra property, but accept the same object when it is stored in a variable first?`,
    answer: `Assignability is structural, so a value with more properties than the target needs is fine. The excess property check is a separate rule that only runs on fresh object literals, meaning literals written directly where they are assigned or passed. Its purpose is to catch typos in hand-written literals. Once the literal is stored in a variable it is no longer fresh, so the check does not run. The extra properties still exist on the object at runtime.`
  },
  {
    question: `Why is Object.keys typed as string[] instead of an array of the object's keys, and how do you cope?`,
    answer: `Because structural typing allows an object to have more properties at runtime than its static type lists. If Object.keys returned (keyof T)[], code that loops over the keys of a wider object would index it with names the type does not know about. The standard library therefore returns string[]. When you built the object yourself and know it has no extras, cast the result to the key union. For data from outside, use Object.entries or a Map, or validate the keys.`
  },
  {
    question: `How can you make two structurally identical types, such as a member id and an ISBN, incompatible?`,
    answer: `TypeScript is structural, so identical shapes are interchangeable by default. To get nominal behaviour you add a phantom tag, for example string & { readonly __brand: "Isbn" }, and create values through a function that validates the raw input before asserting the brand. Classes with a private or #private member also become incompatible with other classes, since private members only match when they come from the same declaration. The brand exists only at compile time and costs nothing at runtime.`
  }
];
