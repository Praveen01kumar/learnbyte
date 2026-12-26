import { TypeScriptReviewQuestion } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptReviewQuestion[] = [
  {
    question: `Does a type alias create a new type?`,
    answer: `No. It is a name for an existing type or for one written on the right-hand side. Two aliases with the same content are fully interchangeable. To make two equal shapes incompatible you have to add a difference to the structure, such as a unit property or a brand.`
  },
  {
    question: `What can an alias express that an interface cannot?`,
    answer: `Unions, tuples, primitives, mapped and conditional types, template literals and any other computed type. An interface describes object shapes only. In return it can be merged and extended, and always has a name in messages.`
  },
  {
    question: `When is a recursive type alias allowed?`,
    answer: `When the reference to itself is inside a structure whose content is resolved later, for example a property, an array or a tuple. A direct reference at the top level, such as in a union with itself, gives TS2456. In conditional types recursion is allowed as well, limited by a depth check that ends in TS2589.`
  },
  {
    question: `Why does an error sometimes show string and not my alias?`,
    answer: `Because an alias for a primitive has no type object of its own to attach a name to. The checker resolves it to string right away. Unions, object types, tuples and function types created in the alias declaration do keep the name.`
  }
];
