import { TypeScriptReviewQuestion } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptReviewQuestion[] = [
  {
    question: `What does a generic give you that any does not?`,
    answer: `Both accept many types, but a generic keeps the connection between them. If a function takes T[] and returns T, the caller gets back the exact element type and all later checks still work. With any the connection is lost, and every value derived from the result is unchecked too.`
  },
  {
    question: `What is the difference between a type parameter and a type argument?`,
    answer: `The parameter is the placeholder in the declaration, such as Product in interface Shelf<Product>. The argument is the concrete type supplied when it is used, such as string in Shelf<string>. For function calls the compiler usually infers the argument. In annotations of generic types you have to write it unless the declaration has a default.`
  },
  {
    question: `Can you check at runtime which type was used for T?`,
    answer: `No. Type parameters are erased, and the JavaScript contains no trace of them. If you need a runtime decision, pass a value that carries the information, for example a class to use with instanceof, a type predicate function, or a discriminating string. T can then be inferred from that value.`
  },
  {
    question: `When should you not use a generic?`,
    answer: `When the type parameter appears only once in the signature, or when the result type does not depend on the input type. In those cases a concrete type, a union or unknown says the same with less machinery.`
  }
];
