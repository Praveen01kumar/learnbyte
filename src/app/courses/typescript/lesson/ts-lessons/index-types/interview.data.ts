import { TypeScriptReviewQuestion } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptReviewQuestion[] = [
  {
    question: `What is the difference between obj[key] and T[K]?`,
    answer: `The first is an expression that reads a value while the program runs. The second is a type that the compiler resolves and then erases. They mirror each other: if obj has type T and key has type K, then obj[key] has type T[K].`
  },
  {
    question: `How do you get the element type of an array type?`,
    answer: `Index it with number, as in Order["lines"][number]. If the array is optional, remove undefined first with NonNullable. For a tuple, [number] gives the union of all positions and a literal such as [0] gives one of them.`
  },
  {
    question: `Why does assigning through a key of type keyof T produce an error about never?`,
    answer: `The key could be any property, so a safe value would have to fit all of them. TypeScript asks for the intersection of the property types, and for unrelated types this is never. A type parameter K for the key, with T[K] for the value, solves it.`
  },
  {
    question: `When would you prefer a named interface to an indexed access type?`,
    answer: `When you own the source type. Declaring the inner type by name and using it in the outer one is easier to read and to document. Lookups are best for types from libraries or generators, and in generic signatures.`
  }
];
