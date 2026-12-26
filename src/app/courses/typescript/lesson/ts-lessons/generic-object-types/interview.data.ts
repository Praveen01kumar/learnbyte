import { TypeScriptReviewQuestion } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptReviewQuestion[] = [
  {
    question: `When would you use a generic union instead of a generic interface?`,
    answer: `When the frame has several states with different members, such as loading, loaded and failed. The union gives each state only the members it has, and a literal field lets the compiler narrow. An interface with optional members permits combinations that do not exist and forces readers to check everywhere.`
  },
  {
    question: `What is the difference between wrapping a type parameter and intersecting with it?`,
    answer: `Wrapping places the content into its own member, works with every type and avoids name clashes. Intersecting puts additional members on the same level, is more convenient to read, needs an object type and produces never for contradictory members of the same name.`
  },
  {
    question: `What do the variance annotations in and out do?`,
    answer: `They state how a type parameter is used: out for delivering, in for consuming, in out for both. The compiler verifies that the structure agrees and compares instantiations accordingly. They add no abilities to the type, but can make checks stricter than the lenient rule for methods, and can speed up checking large types.`
  },
  {
    question: `How can a generic type refer to itself without being infinite?`,
    answer: `The reference is only resolved when a member is accessed. The data needs a natural end, such as an empty array, an optional member or a union with a simple value. Without this you could describe the type but never create an object of it.`
  }
];
