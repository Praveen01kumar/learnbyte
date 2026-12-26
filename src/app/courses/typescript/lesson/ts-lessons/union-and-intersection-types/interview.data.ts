import { TypeScriptReviewQuestion } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptReviewQuestion[] = [
  {
    question: `Why does an intersection of object types have more properties than each part?`,
    answer: `An intersection contains the values that belong to both types. An object belongs to both only if it meets both descriptions, and so it has the properties of both. The set of values gets smaller while the list of required properties gets longer.`
  },
  {
    question: `What is the type of string & number, and of { a: string } & { a: number }?`,
    answer: `The first is never. The second is an object type whose property a has the type never. It can be written and used in signatures, but no value can be created for it. If the conflicting properties are literal types, the entire object is reduced to never.`
  },
  {
    question: `Why does a union of functions require an intersection of the arguments?`,
    answer: `Because the caller does not know which of the functions is present. The argument must be acceptable to each, and a type acceptable to each is the intersection of the parameter types.`
  },
  {
    question: `When would you use extends in place of &?`,
    answer: `For fixed object types without unions. extends reports conflicting properties at the declaration, gives shorter error messages and is easier on the checker. & is needed for unions, type parameters and for types that you combine on the spot.`
  }
];
